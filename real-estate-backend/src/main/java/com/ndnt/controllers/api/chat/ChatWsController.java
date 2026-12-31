package com.ndnt.controllers.api.chat;

import com.ndnt.model.dto.ChatMessageDTO;
import com.ndnt.services.interfaces.chat.ChatMessagingService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatWsController {
    private final ChatMessagingService chatMessagingService;

    @MessageMapping("/chat")
    public void processMessage(@Payload ChatMessageDTO messageDTO, Principal principal) {
        if (principal == null || principal.getName() == null) {
            throw new IllegalArgumentException("Authentication required");
        }
        chatMessagingService.dispatchChatMessage(principal.getName(), messageDTO);
    }

    @MessageMapping("/chat/accept")
    public void processAcceptance(@Payload ChatMessageDTO messageDTO, Principal principal) {
        if (principal == null || principal.getName() == null) {
            throw new IllegalArgumentException("Authentication required");
        }
        chatMessagingService.dispatchAcceptance(principal.getName(), messageDTO);
    }
}
