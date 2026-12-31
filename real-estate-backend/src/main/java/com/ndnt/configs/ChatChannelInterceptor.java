package com.ndnt.configs;

import com.ndnt.model.entity.PropertyEntity;
import com.ndnt.repositories.InteractionRepository;
import com.ndnt.repositories.PropertyRepository;
import com.ndnt.utils.JwtUtils;
import com.nimbusds.jwt.JWTClaimsSet;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** The live-chat queue is private even when legacy mobile topics are still enabled. */
@Component
@RequiredArgsConstructor
public class ChatChannelInterceptor implements ChannelInterceptor {
    private static final Pattern USER_TOPIC = Pattern.compile("/topic/user/(\\d+)");
    private static final Pattern CHAT_TOPIC = Pattern.compile("/topic/chat/(\\d+)");
    private static final String SESSION_EXPIRES = "chatExpires";
    private static final String SESSION_USER_ID = "chatUserId";

    private final JwtUtils jwtUtils;

    @Autowired
    PropertyRepository propertyRepository;

    @Autowired
    InteractionRepository interactionRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) return message;
        StompCommand command = accessor.getCommand();
        if (StompCommand.CONNECT.equals(command)) {
            authenticate(accessor);
            return message;
        }
        String destination = accessor.getDestination();
        if (StompCommand.SUBSCRIBE.equals(command)) {
            requireAuthenticated(accessor);
            authorizeSubscribe(accessor, destination);
            return message;
        }
        if (StompCommand.SEND.equals(command)) {
            requireAuthenticated(accessor);
            if (!"/app/chat".equals(destination) && !"/app/chat/accept".equals(destination)) {
                throw new IllegalArgumentException("Send destination denied");
            }
            return message;
        }
        if (destination != null && destination.contains("live-chat")) {
            throw new IllegalArgumentException("Private chat destination denied");
        }
        return message;
    }

    private void authenticate(StompHeaderAccessor accessor) {
        String header = accessor.getFirstNativeHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Authentication required");
        }
        String token = header.substring(7).trim();
        if (token.isEmpty()) {
            throw new IllegalArgumentException("Authentication required");
        }
        JWTClaimsSet claims = jwtUtils.validateTokenAndGetClaims(token);
        if (claims == null || claims.getSubject() == null || claims.getExpirationTime() == null
                || claims.getExpirationTime().getTime() <= System.currentTimeMillis()) {
            throw new IllegalArgumentException("Authentication required");
        }
        Integer userId = claimUserId(claims);
        accessor.setUser(() -> claims.getSubject());
        Map<String, Object> attributes = accessor.getSessionAttributes();
        if (attributes == null) {
            attributes = new HashMap<>();
            accessor.setSessionAttributes(attributes);
        }
        attributes.put(SESSION_EXPIRES, claims.getExpirationTime().getTime());
        attributes.put(SESSION_USER_ID, userId);
    }

    private void requireAuthenticated(StompHeaderAccessor accessor) {
        if (accessor.getUser() == null || accessor.getUser().getName() == null) {
            throw new IllegalArgumentException("Authentication required");
        }
        Map<String, Object> attributes = accessor.getSessionAttributes();
        Object expires = attributes == null ? null : attributes.get(SESSION_EXPIRES);
        if (!(expires instanceof Long) || (Long) expires <= System.currentTimeMillis()) {
            throw new IllegalArgumentException("Session expired");
        }
    }

    private void authorizeSubscribe(StompHeaderAccessor accessor, String destination) {
        if (destination == null) {
            throw new IllegalArgumentException("Subscription destination denied");
        }
        if ("/user/queue/live-chat".equals(destination) || "/user/queue/messages".equals(destination)) {
            return;
        }
        Integer userId = sessionUserId(accessor);
        if (userId == null) {
            throw new IllegalArgumentException("Subscription destination denied");
        }
        Matcher userTopic = USER_TOPIC.matcher(destination);
        if (userTopic.matches()) {
            if (!userId.equals(parseInteger(userTopic.group(1)))) {
                throw new IllegalArgumentException("Subscription destination denied");
            }
            return;
        }
        Matcher chatTopic = CHAT_TOPIC.matcher(destination);
        if (chatTopic.matches()) {
            Integer propertyId = parseInteger(chatTopic.group(1));
            if (propertyId == null || !canAccessPropertyChat(propertyId, userId)) {
                throw new IllegalArgumentException("Subscription destination denied");
            }
            return;
        }
        throw new IllegalArgumentException("Subscription destination denied");
    }

    private boolean canAccessPropertyChat(Integer propertyId, Integer userId) {
        if (propertyRepository != null) {
            PropertyEntity property = propertyRepository.findById(propertyId).orElse(null);
            if (property != null && property.getUser() != null && userId.equals(property.getUser().getId())) {
                return true;
            }
        }
        if (interactionRepository == null) {
            return false;
        }
        return interactionRepository.existsByProperty_IdAndSender_Id(propertyId, userId)
                || interactionRepository.existsByProperty_IdAndReceiver_Id(propertyId, userId);
    }

    private Integer sessionUserId(StompHeaderAccessor accessor) {
        Map<String, Object> attributes = accessor.getSessionAttributes();
        Object value = attributes == null ? null : attributes.get(SESSION_USER_ID);
        return value instanceof Integer ? (Integer) value : null;
    }

    private static Integer claimUserId(JWTClaimsSet claims) {
        Object id = claims.getClaim("id");
        if (id instanceof Number number) {
            return number.intValue();
        }
        if (id instanceof String text) {
            return parseInteger(text);
        }
        return null;
    }

    private static Integer parseInteger(String value) {
        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException ex) {
            return null;
        }
    }
}
