package com.ndnt.services.impl.customer;

import com.ndnt.converter.InteractionConverter;
import com.ndnt.model.dto.InteractionDTO;
import com.ndnt.model.entity.InteractionEntity;
import com.ndnt.model.entity.InteractionTypeEntity;
import com.ndnt.model.entity.PropertyEntity;
import com.ndnt.model.entity.UserEntity;
import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.repositories.InteractionRepository;
import com.ndnt.repositories.InteractionTypeRepository;
import com.ndnt.repositories.PropertyRepository;
import com.ndnt.repositories.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class InteractionServiceImplTest {

    @Mock
    private InteractionRepository interactionRepository;

    @Mock
    private InteractionConverter interactionConverter;

    @Mock
    private PropertyRepository propertyRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private InteractionTypeRepository interactionTypeRepository;
    @Mock private com.ndnt.repositories.ViewingAppointmentRepository appointments;

    @InjectMocks
    private InteractionServiceImpl interactionService;

    @Test
    @DisplayName("getInteractionOfSender - Lấy tương tác của người gửi")
    void getInteractionOfSender_Success() {
        InteractionEntity entity = new InteractionEntity();
        entity.setId(1);
        InteractionDTO dto = new InteractionDTO();
        dto.setId(1);

        when(interactionRepository.findByProperty_IdAndSender_Id(10, 5)).thenReturn(List.of(entity));
        when(interactionConverter.toInteractionDTO(entity)).thenReturn(dto);

        List<InteractionDTO> result = interactionService.getInteractionOfSender(10, 5);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(1, result.get(0).getId());
        verify(interactionRepository, times(1)).findByProperty_IdAndSender_Id(10, 5);
    }

    @Test
    @DisplayName("getInteractionsOfReiver - Lấy tương tác của người nhận")
    void getInteractionsOfReceiver_Success() {
        InteractionEntity entity = new InteractionEntity();
        entity.setId(2);
        InteractionDTO dto = new InteractionDTO();
        dto.setId(2);

        when(interactionRepository.findByReceiver_IdOrderByIdDesc(6)).thenReturn(List.of(entity));
        when(interactionConverter.toInteractionDTO(entity)).thenReturn(dto);

        List<InteractionDTO> result = interactionService.getInteractionsOfReiver(6);

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(interactionRepository, times(1)).findByReceiver_IdOrderByIdDesc(6);
    }

    @Test
    @DisplayName("viewingCompleted - Đánh dấu xem nhà hoàn thành")
    void viewingCompleted_Success() {
        InteractionDTO dto = new InteractionDTO();
        dto.setPropertyId(10);
        dto.setSenderId(1);
        dto.setReceiverId(2);

        InteractionTypeEntity type1 = new InteractionTypeEntity();
        type1.setId(1);
        type1.setCode("MESSAGE");

        InteractionTypeEntity type2 = new InteractionTypeEntity();
        type2.setId(2);
        type2.setCode("VIEWING");

        when(interactionTypeRepository.findByCodeIn(Arrays.asList("MESSAGE", "VIEWING"))).thenReturn(List.of(type1, type2));

        interactionService.viewingCompleted(List.of(dto));

        verify(interactionRepository, times(1)).updateStatusToZeroForSpecificTypes(10, 1, 2, List.of(1, 2));
    }

    @Test
    @DisplayName("createInteractionForUser - Người gửi lấy từ phiên và người nhận suy ra từ chủ tin")
    void createInteractionForUser_DerivesSenderAndReceiver() {
        UserEntity buyer = new UserEntity();
        buyer.setId(2);
        buyer.setUsername("buyer");
        buyer.setStatus(1);
        UserEntity owner = new UserEntity();
        owner.setId(10);
        owner.setUsername("owner");
        owner.setStatus(1);
        PropertyEntity property = new PropertyEntity();
        property.setId(5);
        property.setUser(owner);
        property.setStatus(com.ndnt.model.enums.StatusProperty.PUBLISHED.getStatus());
        InteractionTypeEntity type = new InteractionTypeEntity();
        type.setId(3);
        type.setCode("CALL");
        type.setName("Gọi điện");

        when(userRepository.findByUsernameAndStatus("buyer", 1)).thenReturn(buyer);
        when(propertyRepository.findById(5)).thenReturn(Optional.of(property));
        when(interactionTypeRepository.findFirstByCode("CALL")).thenReturn(type);

        InteractionDTO request = new InteractionDTO();
        request.setPropertyId(5);
        request.setSenderId(999);
        request.setReceiverId(888);
        request.setInteractionTypeCode("CALL");
        request.setMessage("Xin chào");

        interactionService.createInteractionForUser("buyer", request);

        org.mockito.ArgumentCaptor<InteractionEntity> captor = org.mockito.ArgumentCaptor.forClass(InteractionEntity.class);
        verify(interactionRepository, times(1)).save(captor.capture());
        InteractionEntity saved = captor.getValue();
        assertEquals(2, saved.getSender().getId());
        assertEquals(10, saved.getReceiver().getId());
        assertEquals("Xin chào", saved.getMessage());
        assertEquals(1, saved.getStatus());
    }

    @Test
    @DisplayName("createInteractionForUser - Từ chối sửa tương tác của người khác")
    void createInteractionForUser_RejectsOtherUsersInteraction() {
        UserEntity attacker = new UserEntity();
        attacker.setId(3);
        attacker.setUsername("attacker");
        attacker.setStatus(1);
        UserEntity victim = new UserEntity();
        victim.setId(7);
        victim.setStatus(1);
        UserEntity owner = new UserEntity();
        owner.setId(10);
        owner.setStatus(1);
        PropertyEntity property = new PropertyEntity();
        property.setId(5);
        property.setUser(owner);
        InteractionEntity victimInteraction = new InteractionEntity();
        victimInteraction.setId(42);
        victimInteraction.setProperty(property);
        victimInteraction.setSender(victim);
        victimInteraction.setReceiver(owner);
        victimInteraction.setMessage("original");

        when(userRepository.findByUsernameAndStatus("attacker", 1)).thenReturn(attacker);
        when(interactionRepository.findById(42)).thenReturn(Optional.of(victimInteraction));

        InteractionDTO request = new InteractionDTO();
        request.setId(42);
        request.setPropertyId(5);
        request.setMessage("hacked");

        assertThrows(PropertyProblem.class, () -> interactionService.createInteractionForUser("attacker", request));
        verify(interactionRepository, never()).save(any());
        assertEquals("original", victimInteraction.getMessage());
    }

    @Test
    @DisplayName("createInteractionForUser - Người nhận chỉ đổi được trạng thái, không sửa lời nhắn hay đứng tên người gửi")
    void createInteractionForUser_ReceiverCannotRewriteMessage() {
        UserEntity sender = new UserEntity(); sender.setId(2);
        UserEntity owner = new UserEntity(); owner.setId(10); owner.setStatus(1);
        InteractionEntity existing = new InteractionEntity();
        existing.setId(99); existing.setSender(sender); existing.setReceiver(owner); existing.setMessage("Lời khách"); existing.setStatus(1);
        when(userRepository.findByUsernameAndStatus("owner", 1)).thenReturn(owner);
        when(interactionRepository.findById(99)).thenReturn(Optional.of(existing));
        InteractionDTO request = new InteractionDTO();
        request.setId(99); request.setPropertyId(7); request.setMessage("Lời bị sửa"); request.setStatus(0);

        interactionService.createInteractionForUser("owner", request);

        verify(interactionRepository).save(existing);
        assertEquals("Lời khách", existing.getMessage());
        assertEquals(2, existing.getSender().getId());
        assertEquals(0, existing.getStatus());
    }

    @Test
    @DisplayName("createInteractionForUser - Chủ tin gửi thì người nhận là bên kia cuộc trò chuyện")
    void createInteractionForUser_OwnerSendsToPartner() {
        UserEntity owner = new UserEntity();
        owner.setId(10);
        owner.setUsername("owner");
        owner.setStatus(1);
        UserEntity buyer = new UserEntity();
        buyer.setId(2);
        buyer.setUsername("buyer");
        buyer.setStatus(1);
        PropertyEntity property = new PropertyEntity();
        property.setId(5);
        property.setUser(owner);
        InteractionTypeEntity type = new InteractionTypeEntity();
        type.setId(2);
        type.setCode("MESSAGE");
        type.setName("Tin nhắn");

        when(userRepository.findByUsernameAndStatus("owner", 1)).thenReturn(owner);
        when(propertyRepository.findById(5)).thenReturn(Optional.of(property));
        when(userRepository.findById(2)).thenReturn(Optional.of(buyer));
        when(interactionTypeRepository.findFirstByCode("MESSAGE")).thenReturn(type);
        when(interactionRepository.findByProperty_IdAndSender_Id(5, 2)).thenReturn(java.util.List.of(new InteractionEntity()));

        InteractionDTO request = new InteractionDTO();
        request.setPropertyId(5);
        request.setSenderId(2);
        request.setReceiverId(10);
        request.setInteractionTypeCode("MESSAGE");
        request.setMessage("Trả lời");

        interactionService.createInteractionForUser("owner", request);

        org.mockito.ArgumentCaptor<InteractionEntity> captor = org.mockito.ArgumentCaptor.forClass(InteractionEntity.class);
        verify(interactionRepository, times(1)).save(captor.capture());
        InteractionEntity saved = captor.getValue();
        assertEquals(10, saved.getSender().getId());
        assertEquals(2, saved.getReceiver().getId());
    }

    @Test
    @DisplayName("createInteractionForUser - Chủ tin không nhắn được cho người chưa từng liên hệ, tin chưa đăng không nhận liên hệ mới")
    void createInteractionForUser_NeedsAnExistingConversationOrAPublishedListing() {
        UserEntity owner = new UserEntity(); owner.setId(10); owner.setStatus(1);
        UserEntity stranger = new UserEntity(); stranger.setId(2); stranger.setStatus(1);
        PropertyEntity property = new PropertyEntity(); property.setId(5); property.setUser(owner);
        property.setStatus(com.ndnt.model.enums.StatusProperty.PENDING.getStatus());
        when(userRepository.findByUsernameAndStatus("owner", 1)).thenReturn(owner);
        when(userRepository.findByUsernameAndStatus("stranger", 1)).thenReturn(stranger);
        when(userRepository.findById(2)).thenReturn(Optional.of(stranger));
        when(propertyRepository.findById(5)).thenReturn(Optional.of(property));
        when(interactionRepository.findByProperty_IdAndSender_Id(5, 2)).thenReturn(java.util.List.of());
        InteractionDTO request = new InteractionDTO();
        request.setPropertyId(5); request.setReceiverId(2); request.setMessage("Xin chào");

        assertThrows(PropertyProblem.class, () -> interactionService.createInteractionForUser("owner", request));
        assertThrows(PropertyProblem.class, () -> interactionService.createInteractionForUser("stranger", request));
        verify(interactionRepository, never()).save(any());
    }

    @Test
    @DisplayName("deleteInteraction - Xóa mềm tương tác (status = 0)")
    void deleteInteraction_Success() {
        InteractionEntity interactionEntity = new InteractionEntity();
        interactionEntity.setId(1);
        interactionEntity.setStatus(1);

        when(interactionRepository.findById(1)).thenReturn(Optional.of(interactionEntity));
        when(interactionRepository.save(interactionEntity)).thenReturn(interactionEntity);

        interactionService.deleteInteraction(1);

        assertEquals(0, interactionEntity.getStatus());
        verify(interactionRepository, times(1)).findById(1);
        verify(interactionRepository, times(1)).save(interactionEntity);
    }
}
