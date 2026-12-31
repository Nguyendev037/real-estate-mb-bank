package com.ndnt.services.impl.chat;

import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.model.dto.ChatMessageDTO;
import com.ndnt.model.dto.UserDTO;
import com.ndnt.model.entity.InteractionEntity;
import com.ndnt.model.entity.PropertyEntity;
import com.ndnt.model.entity.UserEntity;
import com.ndnt.repositories.InteractionRepository;
import com.ndnt.repositories.PropertyRepository;
import com.ndnt.repositories.ViewingAppointmentRepository;
import com.ndnt.converter.ViewingAppointmentConverter;
import com.ndnt.model.dto.ViewingAppointmentDTO;
import com.ndnt.services.interfaces.chat.ChatMessagingService;
import com.ndnt.services.interfaces.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ChatMessagingServiceImpl implements ChatMessagingService {
    private final SimpMessagingTemplate messagingTemplate;
    private final InteractionRepository interactionRepository;
    private final UserService userService;
    private final ViewingAppointmentRepository appointments;
    private final ViewingAppointmentConverter appointmentConverter;
    private final PropertyRepository propertyRepository;

    @Override
    @Transactional(readOnly = true)
    public void dispatchChatMessage(String username, ChatMessageDTO messageDTO) {
        ChatMessageDTO normalized = authorizeAndNormalize(username, messageDTO);
        if (normalized.getPropertyId() != null) {
            messagingTemplate.convertAndSend("/topic/chat/" + normalized.getPropertyId(), normalized);
        }
        if (normalized.getReceiverId() != null) {
            messagingTemplate.convertAndSend("/topic/user/" + normalized.getReceiverId(), normalized);
            messagingTemplate.convertAndSendToUser(
                    String.valueOf(normalized.getReceiverId()),
                    "/queue/messages",
                    normalized
            );
        }
    }

    @Override
    @Transactional(readOnly = true)
    public void dispatchAcceptance(String username, ChatMessageDTO messageDTO) {
        ChatMessageDTO normalized = authorizeAndNormalize(username, messageDTO);
        if (normalized.getPropertyId() != null) {
            messagingTemplate.convertAndSend("/topic/chat/" + normalized.getPropertyId(), normalized);
        }
        if (normalized.getReceiverId() != null) {
            messagingTemplate.convertAndSend("/topic/user/" + normalized.getReceiverId(), normalized);
        }
    }

    private ChatMessageDTO authorizeAndNormalize(String username, ChatMessageDTO messageDTO) {
        UserDTO current = requireUser(username);
        if (messageDTO == null || messageDTO.getPropertyId() == null) {
            throw PropertyProblem.invalid("propertyId", "Thiếu mã bất động sản.");
        }
        PropertyEntity property = propertyRepository.findById(messageDTO.getPropertyId())
                .orElseThrow(PropertyProblem::missing);
        if (property.getUser() == null || property.getUser().getId() == null) {
            throw PropertyProblem.missing();
        }
        Integer ownerId = property.getUser().getId();
        Integer receiverId;
        if (current.getId().equals(ownerId)) {
            Integer partnerId = messageDTO.getReceiverId() != null && !messageDTO.getReceiverId().equals(current.getId())
                    ? messageDTO.getReceiverId()
                    : (messageDTO.getSenderId() != null && !messageDTO.getSenderId().equals(current.getId())
                    ? messageDTO.getSenderId() : null);
            if (partnerId == null) {
                throw PropertyProblem.invalid("receiverId", "Không xác định được người nhận.");
            }
            receiverId = partnerId;
        } else {
            receiverId = ownerId;
        }
        messageDTO.setSenderId(current.getId());
        messageDTO.setSenderName(current.getFullname() != null && !current.getFullname().isBlank()
                ? current.getFullname() : current.getUsername());
        messageDTO.setReceiverId(receiverId);
        return messageDTO;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ConversationSummary> listConversations(String username) {
        UserDTO currentUser = requireUser(username);
        List<InteractionEntity> rows = interactionRepository.findDetailedChatMessagesByUser(currentUser.getId());

        Map<String, ConversationSummary> conversations = new LinkedHashMap<>();
        for (InteractionEntity row : rows) {
            PropertyEntity prop = row.getProperty();
            UserEntity partner = Objects.equals(row.getSender().getId(), currentUser.getId())
                    ? row.getReceiver() : row.getSender();
            if (prop == null || partner == null) {
                continue;
            }
            String key = prop.getId() + ":" + partner.getId();
            conversations.computeIfAbsent(key, k -> new ConversationSummary(
                    prop.getId(),
                    prop.getTitle(),
                    partner.getId(),
                    partner.getUsername(),
                    partner.getFullname() != null && !partner.getFullname().isBlank()
                            ? partner.getFullname() : partner.getUsername(),
                    partner.getAvatar(),
                    row.getMessage(),
                    row.getCreatedDate(),
                    row.getId(),
                    row.getSender().getId()
            ));
        }
        return List.copyOf(conversations.values());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChatMessageDTO> getConversationMessages(String username, Integer propertyId, Integer partnerId) {
        UserDTO currentUser = requireUser(username);
        List<InteractionEntity> rows = interactionRepository.findConversationMessages(propertyId, currentUser.getId(), partnerId);
        Map<Integer, ViewingAppointmentDTO> attached = new LinkedHashMap<>();
        if (!rows.isEmpty()) appointments.findByMessage_IdIn(rows.stream().map(InteractionEntity::getId).toList())
                .forEach(row -> attached.put(row.getMessage().getId(), appointmentConverter.toDTO(row)));
        return rows.stream()
                .map(row -> {
                    ChatMessageDTO dto = new ChatMessageDTO();
                    dto.setId(row.getId());
                    dto.setCreatedDate(row.getCreatedDate());
                    dto.setPropertyId(row.getProperty().getId());
                    dto.setSenderId(row.getSender().getId());
                    dto.setSenderName(row.getSender().getFullname() != null && !row.getSender().getFullname().isBlank()
                            ? row.getSender().getFullname() : row.getSender().getUsername());
                    dto.setReceiverId(row.getReceiver().getId());
                    dto.setMessage(row.getMessage());
                    dto.setAppointment(attached.get(row.getId()));
                    if (row.getCreatedDate() != null) {
                        dto.setTimestamp(row.getCreatedDate().toInstant().toString());
                    }
                    return dto;
                })
                .toList();
    }

    private UserDTO requireUser(String username) {
        if (username == null || username.isBlank()) {
            throw PropertyProblem.forbidden();
        }
        UserDTO user = userService.findByUsername(username);
        if (user == null || user.getId() == null) {
            throw PropertyProblem.forbidden();
        }
        return user;
    }
}
