package com.ndnt.configs;

import com.nimbusds.jwt.JWTClaimsSet;
import com.ndnt.model.entity.PropertyEntity;
import com.ndnt.model.entity.UserEntity;
import com.ndnt.repositories.InteractionRepository;
import com.ndnt.repositories.PropertyRepository;
import com.ndnt.utils.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.messaging.support.MessageHeaderAccessor;

import java.security.Principal;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChatChannelInterceptorTest {

    @Mock
    private JwtUtils jwtUtils;
    @Mock
    private PropertyRepository propertyRepository;
    @Mock
    private InteractionRepository interactionRepository;

    private ChatChannelInterceptor interceptor;
    private MessageChannel channel;

    @BeforeEach
    void setUp() {
        interceptor = new ChatChannelInterceptor(jwtUtils);
        interceptor.propertyRepository = propertyRepository;
        interceptor.interactionRepository = interactionRepository;
        channel = mock(MessageChannel.class);
    }

    private static JWTClaimsSet claimsFor(String username, int id) {
        return new JWTClaimsSet.Builder()
                .subject(username)
                .claim("id", id)
                .expirationTime(new Date(System.currentTimeMillis() + 60_000))
                .build();
    }

    private static Message<byte[]> frame(StompCommand command, String destination, String authorization,
                                         Map<String, Object> attributes, Principal user) {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(command);
        accessor.setLeaveMutable(true);
        if (destination != null) {
            accessor.setDestination(destination);
        }
        if (authorization != null) {
            accessor.setNativeHeader("Authorization", authorization);
        }
        if (attributes != null) {
            accessor.setSessionAttributes(new HashMap<>(attributes));
        }
        if (user != null) {
            accessor.setUser(user);
        }
        return MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());
    }

    private Map<String, Object> sessionAttributes() {
        Map<String, Object> attributes = new HashMap<>();
        attributes.put("chatExpires", System.currentTimeMillis() + 60_000);
        attributes.put("chatUserId", 2);
        return attributes;
    }

    @Test
    @DisplayName("CONNECT thiếu hoặc sai JWT bị từ chối")
    void connectRequiresValidJwt() {
        assertThrows(IllegalArgumentException.class, () ->
                interceptor.preSend(frame(StompCommand.CONNECT, null, null, new HashMap<>(), null), channel));
        when(jwtUtils.validateTokenAndGetClaims("bad")).thenReturn(null);
        assertThrows(IllegalArgumentException.class, () ->
                interceptor.preSend(frame(StompCommand.CONNECT, null, "Bearer bad", new HashMap<>(), null), channel));
    }

    @Test
    @DisplayName("CONNECT với JWT hợp lệ gắn danh tính phiên")
    void connectWithValidJwtSetsPrincipal() {
        when(jwtUtils.validateTokenAndGetClaims("good")).thenReturn(claimsFor("alice", 2));
        Message<?> result = interceptor.preSend(
                frame(StompCommand.CONNECT, null, "Bearer good", new HashMap<>(), null), channel);
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(result, StompHeaderAccessor.class);
        assertNotNull(accessor);
        assertNotNull(accessor.getUser());
        assertEquals("alice", accessor.getUser().getName());
        assertEquals(2, accessor.getSessionAttributes().get("chatUserId"));
    }

    @Test
    @DisplayName("SUBSCRIBE topic người dùng khác bị từ chối")
    void subscribeOtherUserTopicDenied() {
        Principal alice = () -> "alice";
        assertDoesNotThrow(() -> interceptor.preSend(
                frame(StompCommand.SUBSCRIBE, "/topic/user/2", null, sessionAttributes(), alice), channel));
        assertThrows(IllegalArgumentException.class, () -> interceptor.preSend(
                frame(StompCommand.SUBSCRIBE, "/topic/user/3", null, sessionAttributes(), alice), channel));
    }

    @Test
    @DisplayName("SUBSCRIBE topic hội thoại tin phải là chủ tin hoặc người đã tương tác")
    void subscribePropertyChatRequiresParty() {
        Principal alice = () -> "alice";
        UserEntity owner = new UserEntity();
        owner.setId(9);
        PropertyEntity property = new PropertyEntity();
        property.setId(5);
        property.setUser(owner);
        when(propertyRepository.findById(5)).thenReturn(Optional.of(property));
        when(interactionRepository.existsByProperty_IdAndSender_Id(5, 2)).thenReturn(false);
        when(interactionRepository.existsByProperty_IdAndReceiver_Id(5, 2)).thenReturn(false);

        assertThrows(IllegalArgumentException.class, () -> interceptor.preSend(
                frame(StompCommand.SUBSCRIBE, "/topic/chat/5", null, sessionAttributes(), alice), channel));

        assertDoesNotThrow(() -> interceptor.preSend(
                frame(StompCommand.SUBSCRIBE, "/user/queue/live-chat", null, sessionAttributes(), alice), channel));

        when(interactionRepository.existsByProperty_IdAndSender_Id(5, 2)).thenReturn(true);
        assertDoesNotThrow(() -> interceptor.preSend(
                frame(StompCommand.SUBSCRIBE, "/topic/chat/5", null, sessionAttributes(), alice), channel));
    }

    @Test
    @DisplayName("SEND chỉ được phép tới đích ứng dụng và cần phiên hợp lệ")
    void sendRequiresAuthenticatedSessionAndAllowedDestination() {
        Principal alice = () -> "alice";
        assertDoesNotThrow(() -> interceptor.preSend(
                frame(StompCommand.SEND, "/app/chat", null, sessionAttributes(), alice), channel));
        assertThrows(IllegalArgumentException.class, () -> interceptor.preSend(
                frame(StompCommand.SEND, "/topic/chat/5", null, sessionAttributes(), alice), channel));
        assertThrows(IllegalArgumentException.class, () -> interceptor.preSend(
                frame(StompCommand.SEND, "/app/chat", null, sessionAttributes(), null), channel));
    }
}
