package com.ndnt.services.impl.customer;

import com.ndnt.model.enums.StatusProperty;
import com.ndnt.converter.InteractionConverter;
import com.ndnt.model.dto.InteractionDTO;
import com.ndnt.model.dto.request.InteractionRequestDTO;
import com.ndnt.model.entity.InteractionEntity;
import com.ndnt.model.entity.InteractionTypeEntity;
import com.ndnt.model.entity.PropertyEntity;
import com.ndnt.model.entity.UserEntity;
import com.ndnt.repositories.InteractionRepository;
import com.ndnt.repositories.InteractionTypeRepository;
import com.ndnt.repositories.PropertyRepository;
import com.ndnt.repositories.UserRepository;
import com.ndnt.repositories.ViewingAppointmentRepository;
import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.services.interfaces.customer.InteractionService;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class InteractionServiceImpl implements InteractionService {
    @Autowired
    private InteractionRepository interactionRepository;
    @Autowired
    private InteractionConverter interactionConverter;
    @Autowired
    private PropertyRepository propertyRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private InteractionTypeRepository interactionTypeRepository;
    @Autowired
    private ViewingAppointmentRepository appointments;

    private void requireOrdinaryInteraction(Integer id) {
        if (id != null && appointments.existsByMessage_Id(id))
            throw new PropertyProblem(409, "APPOINTMENT_CONFLICT", "Lịch hẹn chỉ được cập nhật qua chức năng lịch hẹn và hoàn tất hỗ trợ.");
    }

    @Override
    public Page<InteractionDTO> getInteractions(InteractionRequestDTO searchDTO, Pageable pageable) {
        Specification<InteractionEntity> spec = (root, query, builder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (searchDTO != null) {
                if (searchDTO.getUsername() != null && !searchDTO.getUsername().trim().isEmpty()) {
                    String usernamePattern = "%" + searchDTO.getUsername().trim() + "%";
                    Predicate usernameInSender = builder.like(root.join("sender").get("username"), usernamePattern);
                    Predicate usernameInReceiver = builder.like(root.join("receiver").get("username"), usernamePattern);
                    predicates.add(builder.or(usernameInSender, usernameInReceiver));
                }
                if (searchDTO.getTitle() != null && !searchDTO.getTitle().trim().isEmpty()) {
                    predicates.add(builder.like(builder.lower(root.get("property").get("title")), "%" + searchDTO.getTitle().trim().toLowerCase() + "%"));
                }
                if (searchDTO.getInteractionTypeId() != null) {
                    predicates.add(builder.equal(root.join("interactionType").get("id"), searchDTO.getInteractionTypeId()));
                }
                if (searchDTO.getStaffId() != null) {
                    predicates.add(builder.equal(root.join("assignmentInteractions").join("staff").get("id"), searchDTO.getStaffId()));
                }
            }

            return builder.and(predicates.toArray(new Predicate[0]));
        };

        return this.interactionRepository.findAll(spec, pageable).map(iEntity -> {
            InteractionDTO iDTO = this.interactionConverter.toInteractionDTO(iEntity);
            iDTO.setPropertyTitle(iEntity.getProperty().getTitle());
            iDTO.setReceiverUsername(iEntity.getReceiver().getUsername());
            iDTO.setSenderUsername(iEntity.getSender().getUsername());
            iDTO.setInteractionTypeName(iEntity.getInteractionType().getCode());
            return iDTO;
        });
    }


    @Override
    public InteractionDTO findById(Integer id) {
        return this.interactionConverter.toInteractionDTO(this.interactionRepository.findById(id).get());
    }

    @Override
    public void createOrUpdateInteraction(InteractionDTO interactionDTO) {
        requireOrdinaryInteraction(interactionDTO.getId());
        InteractionEntity interactionEntity = new InteractionEntity();

        if (interactionDTO.getId() != null) {
            interactionEntity = this.interactionRepository.findById(interactionDTO.getId()).orElse(new InteractionEntity());
        }

        if (interactionDTO.getPropertyId() != null) {
            PropertyEntity property = this.propertyRepository.findById(interactionDTO.getPropertyId()).orElse(null);
            interactionEntity.setProperty(property);
        }

        if (interactionDTO.getSenderId() != null) {
            UserEntity sender = this.userRepository.findById(interactionDTO.getSenderId()).orElse(null);
            interactionEntity.setSender(sender);
        }

        if (interactionDTO.getReceiverId() != null) {
            UserEntity receiver = this.userRepository.findById(interactionDTO.getReceiverId()).orElse(null);
            interactionEntity.setReceiver(receiver);
        }

        InteractionTypeEntity iTypeEntity = null;
        if (interactionDTO.getInteractionTypeCode() != null && !interactionDTO.getInteractionTypeCode().isEmpty()) {
            iTypeEntity = this.interactionTypeRepository.findFirstByCode(interactionDTO.getInteractionTypeCode());
        }
        if (iTypeEntity == null && interactionDTO.getInteractionTypeId() != null) {
            iTypeEntity = this.interactionTypeRepository.findById(interactionDTO.getInteractionTypeId()).orElse(null);
        }
        if (iTypeEntity == null) {
            iTypeEntity = this.interactionTypeRepository.findById(1).orElse(null);
        }
        interactionEntity.setInteractionType(iTypeEntity);

        if (interactionDTO.getMessage() != null && !interactionDTO.getMessage().isEmpty()) {
            interactionEntity.setMessage(interactionDTO.getMessage());
        } else if (iTypeEntity != null) {
            interactionEntity.setMessage(iTypeEntity.getName());
        }

        if (interactionDTO.getStatus() != null) {
            interactionEntity.setStatus(interactionDTO.getStatus());
        }

        this.interactionRepository.save(interactionEntity);
    }

    /** Người gửi luôn lấy từ phiên đăng nhập, không tin senderId do client gửi lên. */
    @Override
    public void createInteractionForUser(String username, InteractionDTO request) {
        UserEntity current = username == null ? null : this.userRepository.findByUsernameAndStatus(username, 1);
        if (current == null) throw PropertyProblem.forbidden();
        if (request.getId() != null) updateOwnInteraction(current, request);
        else sendInteraction(current, request);
    }

    /** Hai bên và tin đăng không đổi được. Người nhận chỉ đổi được trạng thái, lời nhắn thuộc về người gửi. */
    private void updateOwnInteraction(UserEntity current, InteractionDTO request) {
        requireOrdinaryInteraction(request.getId());
        InteractionEntity existing = this.interactionRepository.findById(request.getId()).orElseThrow(PropertyProblem::missing);
        boolean isSender = existing.getSender() != null && current.getId().equals(existing.getSender().getId());
        boolean isReceiver = existing.getReceiver() != null && current.getId().equals(existing.getReceiver().getId());
        if (!isSender && !isReceiver) throw PropertyProblem.forbidden();
        if (isSender && request.getMessage() != null && !request.getMessage().isBlank()) existing.setMessage(request.getMessage());
        if (request.getStatus() != null) existing.setStatus(request.getStatus());
        this.interactionRepository.save(existing);
    }

    private boolean neverContacted(PropertyEntity property, UserEntity customer) {
        return this.interactionRepository.findByProperty_IdAndSender_Id(property.getId(), customer.getId()).isEmpty();
    }

    private void sendInteraction(UserEntity current, InteractionDTO request) {
        if (request.getPropertyId() == null) throw PropertyProblem.invalid("propertyId", "Thiếu mã bất động sản.");
        PropertyEntity property = this.propertyRepository.findById(request.getPropertyId()).orElseThrow(PropertyProblem::missing);
        UserEntity receiver = property.getUser();
        if (current.getId().equals(receiver.getId())) {
            // Chủ tin nhắn cho khách. App cũ có thể gửi đảo hai bên, nên lấy bên không phải là mình.
            Integer partnerId = current.getId().equals(request.getReceiverId()) ? request.getSenderId() : request.getReceiverId();
            if (partnerId == null) throw PropertyProblem.invalid("receiverId", "Không xác định được người nhận.");
            receiver = this.userRepository.findById(partnerId)
                    .orElseThrow(() -> PropertyProblem.invalid("receiverId", "Tài khoản người nhận không tồn tại."));
            if (neverContacted(property, receiver)) throw PropertyProblem.forbidden();
        } else if (!StatusProperty.PUBLISHED.getStatus().equals(property.getStatus()) && neverContacted(property, current)) {
            throw PropertyProblem.forbidden();
        }
        if (!Integer.valueOf(1).equals(receiver.getStatus()) || receiver.getId().equals(current.getId()))
            throw PropertyProblem.invalid("receiverId", "Tài khoản người nhận không hợp lệ.");

        InteractionTypeEntity type = null;
        if (request.getInteractionTypeCode() != null && !request.getInteractionTypeCode().isEmpty())
            type = this.interactionTypeRepository.findFirstByCode(request.getInteractionTypeCode());
        if (type == null) type = this.interactionTypeRepository.findById(request.getInteractionTypeId() == null ? 1 : request.getInteractionTypeId()).orElse(null);

        InteractionEntity interaction = new InteractionEntity();
        interaction.setProperty(property);
        interaction.setSender(current);
        interaction.setReceiver(receiver);
        interaction.setInteractionType(type);
        interaction.setMessage(request.getMessage() != null && !request.getMessage().isEmpty() ? request.getMessage() : type == null ? null : type.getName());
        interaction.setStatus(1);
        this.interactionRepository.save(interaction);
    }

    @Override
    public void deleteInteraction(Integer id) {
        requireOrdinaryInteraction(id);
        InteractionEntity interactionEntity = this.interactionRepository.findById(id).get();
        interactionEntity.setStatus(0);
        this.interactionRepository.save(interactionEntity);
    }

    @Override
    public List<InteractionDTO> getInteractionOfSender(Integer propertyId, Integer senderId) {
        List<InteractionEntity> interactionEntities = this.interactionRepository.findByProperty_IdAndSender_Id(propertyId, senderId);

        List<InteractionDTO> interactionDTOs = new ArrayList<>();
        for (InteractionEntity interactionEntity : interactionEntities) {
            interactionDTOs.add(this.interactionConverter.toInteractionDTO(interactionEntity));
        }
        return interactionDTOs;
    }

    @Override
    public List<InteractionDTO> getInteractionsOfReiver(Integer receiverId) {
        List<InteractionEntity> interactionEntities = this.interactionRepository.findByReceiver_IdOrderByIdDesc(receiverId);

        List<InteractionDTO> interactionDTOs = new ArrayList<>();
        for (InteractionEntity interactionEntity : interactionEntities) {
            interactionDTOs.add(this.interactionConverter.toInteractionDTO(interactionEntity));
        }
        return interactionDTOs;
    }

    @Override
    public void viewingCompleted(List<InteractionDTO> interactionDTOs) {
        List<InteractionTypeEntity> types = this.interactionTypeRepository.findByCodeIn(Arrays.asList("MESSAGE", "VIEWING"));

        List<Integer> targetTypeIds = types.stream()
                .map(InteractionTypeEntity::getId)
                .collect(Collectors.toList());

        for (InteractionDTO dto : interactionDTOs) {
            this.interactionRepository.updateStatusToZeroForSpecificTypes(
                    dto.getPropertyId(),
                    dto.getSenderId(),
                    dto.getReceiverId(),
                    targetTypeIds
            );
        }
    }
}
