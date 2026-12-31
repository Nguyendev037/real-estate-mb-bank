package com.ndnt.configs;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

class CorsAndWebSocketOriginTest {

    @Test
    @DisplayName("CORS chỉ cho phép origin cấu hình, không dùng wildcard")
    void corsRejectsUnknownOrigin() {
        ApiSecurityConfig config = new ApiSecurityConfig();
        CorsConfigurationSource source = config.corsConfigurationSource();
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRequestURI("/api/properties");
        CorsConfiguration cors = source.getCorsConfiguration(request);
        assertNotNull(cors);
        assertFalse(cors.getAllowedOrigins().contains("*"));
        assertNull(cors.checkOrigin("https://evil.example"));
        assertEquals("https://nhtr.id.vn", cors.checkOrigin("https://nhtr.id.vn"));
        assertEquals("http://localhost:5173", cors.checkOrigin("http://localhost:5173"));
    }

    @Test
    @DisplayName("Danh sách origin đọc từ cấu hình app.cors.allowed-origins")
    void originsComeFromConfiguration() {
        ApiSecurityConfig apiConfig = new ApiSecurityConfig();
        ReflectionTestUtils.setField(apiConfig, "allowedOriginsProperty", "https://a.example, https://b.example");
        assertTrue(apiConfig.allowedOrigins().contains("https://a.example"));
        assertTrue(apiConfig.allowedOrigins().contains("https://b.example"));

        WebSocketConfig wsConfig = new WebSocketConfig(mock(ChatChannelInterceptor.class));
        assertFalse(wsConfig.allowedOrigins().contains("*"));
        assertTrue(wsConfig.allowedOrigins().contains("https://nhtr.id.vn"));
        ReflectionTestUtils.setField(wsConfig, "allowedOriginsProperty", "https://a.example, https://b.example");
        assertEquals(2, wsConfig.allowedOrigins().size());
    }
}
