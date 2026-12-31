package com.ndnt.controllers.api;

import com.ndnt.controllers.api.chat.ChatWsController;
import com.ndnt.model.dto.ChatMessageDTO;
import com.ndnt.model.dto.UserDTO;
import com.ndnt.model.entity.PropertyEntity;
import com.ndnt.model.entity.UserEntity;
import com.ndnt.repositories.InteractionRepository;
import com.ndnt.repositories.PropertyRepository;
import com.ndnt.services.interfaces.chat.ChatMessagingService;
import com.ndnt.services.impl.chat.ChatMessagingServiceImpl;
import com.ndnt.services.interfaces.user.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class APIChatControllerTest {

    @Mock
    private SimpMessagingTemplate messagingTemplate;
    @Mock
    private InteractionRepository interactionRepository;
    @Mock
    private UserService userService;
    @Mock private com.ndnt.repositories.ViewingAppointmentRepository appointments;
    @Mock private PropertyRepository propertyRepository;

    private ChatWsController apiChatController;

    @BeforeEach
    void setUp() {
        ChatMessagingService chatMessagingService = new ChatMessagingServiceImpl(
                messagingTemplate, interactionRepository, userService, appointments,
                new com.ndnt.converter.ViewingAppointmentConverter(), propertyRepository);
        apiChatController = new ChatWsController(chatMessagingService);
    }

    private void stubBuyerAndProperty() {
        UserDTO buyer = new UserDTO();
        buyer.setId(1);
        buyer.setUsername("buyer");
        buyer.setFullname("Buyer");
        when(userService.findByUsername("buyer")).thenReturn(buyer);
        UserEntity owner = new UserEntity();
        owner.setId(2);
        owner.setUsername("owner");
        owner.setStatus(1);
        PropertyEntity property = new PropertyEntity();
        property.setId(1);
        property.setUser(owner);
        when(propertyRepository.findById(1)).thenReturn(Optional.of(property));
    }

    @Test
    @DisplayName("processMessage - Danh tính người gửi lấy từ phiên, không tin payload")
    void processMessage_UsesSessionIdentity() {
        stubBuyerAndProperty();
        ChatMessageDTO messageDTO = new ChatMessageDTO();
        messageDTO.setPropertyId(1);
        messageDTO.setSenderId(999);
        messageDTO.setSenderName("Forged");
        messageDTO.setReceiverId(888);
        messageDTO.setMessage("Xin chào!");

        apiChatController.processMessage(messageDTO, () -> "buyer");

        assertEquals(1, messageDTO.getSenderId());
        assertEquals("Buyer", messageDTO.getSenderName());
        assertEquals(2, messageDTO.getReceiverId());
        verify(messagingTemplate, times(1)).convertAndSend("/topic/chat/1", messageDTO);
        verify(messagingTemplate, times(1)).convertAndSend("/topic/user/2", messageDTO);
        verify(messagingTemplate, times(1)).convertAndSendToUser("2", "/queue/messages", messageDTO);
    }

    @Test
    @DisplayName("processAcceptance - Danh tính người gửi lấy từ phiên")
    void processAcceptance_UsesSessionIdentity() {
        stubBuyerAndProperty();
        ChatMessageDTO messageDTO = new ChatMessageDTO();
        messageDTO.setPropertyId(1);
        messageDTO.setReceiverId(2);

        apiChatController.processAcceptance(messageDTO, () -> "buyer");

        assertEquals(1, messageDTO.getSenderId());
        assertEquals("Buyer", messageDTO.getSenderName());
        verify(messagingTemplate, times(1)).convertAndSend("/topic/chat/1", messageDTO);
        verify(messagingTemplate, times(1)).convertAndSend("/topic/user/2", messageDTO);
    }
}
