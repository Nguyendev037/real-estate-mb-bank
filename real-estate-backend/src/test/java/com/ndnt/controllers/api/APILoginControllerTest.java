package com.ndnt.controllers.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ndnt.controllers.api.auth.AuthApiController;
import com.ndnt.controllers.api.auth.OAuthApiController;
import com.ndnt.controllers.api.auth.PasswordResetApiController;
import com.ndnt.model.dto.UserDTO;
import com.ndnt.model.dto.UserInfoDTO;
import com.ndnt.model.dto.request.ForgotPasswordRequest;
import com.ndnt.model.dto.request.ResetPasswordRequest;
import com.ndnt.model.dto.request.VerifyOtpRequest;
import com.ndnt.model.entity.UserEntity;
import com.ndnt.services.interfaces.mail.EmailService;
import com.ndnt.services.interfaces.auth.OAuthLoginService;
import com.ndnt.services.interfaces.auth.OtpService;
import com.ndnt.services.interfaces.user.UserService;
import com.ndnt.utils.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class APILoginControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @Mock
    private UserService userService;

    @Mock
    private JwtUtils jwtUtils;

    @Mock
    private EmailService emailService;

    @Mock
    private OtpService otpService;

    @Mock
    private OAuthLoginService oauthLoginService;

    @BeforeEach
    void setUp() {
        AuthApiController authController = new AuthApiController(userService, jwtUtils);
        PasswordResetApiController passwordResetController = new PasswordResetApiController(
                userService, emailService, otpService);
        mockMvc = MockMvcBuilders.standaloneSetup(authController, passwordResetController)
                .setControllerAdvice(
                        new com.ndnt.controlleradvices.AuthExceptionHandler(),
                        new com.ndnt.controlleradvices.DuplicateDataExceptionHandler(),
                        new com.ndnt.controlleradvices.InvalidDataExceptionHandler())
                .build();
        objectMapper = new ObjectMapper();
        lenient().when(emailService.isAvailable()).thenReturn(true);
    }

    @Test
    @DisplayName("POST /api/auth/login - Đăng nhập thành công trả về JWT token")
    void login_Success() throws Exception {
        UserDTO loginRequest = new UserDTO();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("password123");

        UserDTO fullUser = new UserDTO();
        fullUser.setId(1);
        fullUser.setUsername("testuser");

        when(userService.findByUsername("testuser")).thenReturn(fullUser);
        when(userService.authenticate("testuser", "password123")).thenReturn(true);
        when(jwtUtils.generateToken(fullUser)).thenReturn("mocked-jwt-token");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"testuser\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mocked-jwt-token"));

        verify(userService, times(1)).findByUsername("testuser");
        verify(userService, times(1)).authenticate("testuser", "password123");
        verify(jwtUtils, times(1)).generateToken(fullUser);
    }

    @Test
    @DisplayName("POST /api/auth/login - Tài khoản không tồn tại trả về 404")
    void login_UserNotFound() throws Exception {
        UserDTO loginRequest = new UserDTO();
        loginRequest.setUsername("nonexistent");
        loginRequest.setPassword("password123");

        when(userService.findByUsername("nonexistent")).thenReturn(null);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"nonexistent\",\"password\":\"password123\"}"))
                .andExpect(status().isNotFound())
                .andExpect(result -> {
                    String content = result.getResponse().getContentAsString();
                    assertNotNull(content);
                    assertFalse(content.isEmpty());
                });

        verify(userService, times(1)).findByUsername("nonexistent");
        verify(userService, never()).authenticate(any(), any());
    }

    @Test
    @DisplayName("POST /api/auth/login - Sai mật khẩu trả về 401")
    void login_WrongPassword() throws Exception {
        UserDTO loginRequest = new UserDTO();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("wrongpassword");

        UserDTO fullUser = new UserDTO();
        fullUser.setId(1);
        fullUser.setUsername("testuser");

        when(userService.findByUsername("testuser")).thenReturn(fullUser);
        when(userService.authenticate("testuser", "wrongpassword")).thenReturn(false);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"testuser\",\"password\":\"wrongpassword\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(result -> {
                    String content = result.getResponse().getContentAsString();
                    assertNotNull(content);
                    assertFalse(content.isEmpty());
                });

        verify(userService, times(1)).findByUsername("testuser");
        verify(userService, times(1)).authenticate("testuser", "wrongpassword");
    }

    @Test
    @DisplayName("POST /api/auth/register - Đăng ký tài khoản thành công")
    void register_Success() throws Exception {
        UserInfoDTO registerRequest = new UserInfoDTO();
        registerRequest.setUsername("newuser");
        registerRequest.setPassword("password123");
        registerRequest.setEmail("newuser@gmail.com");
        registerRequest.setPhone("0987654321");
        registerRequest.setFullname("New User");

        doNothing().when(userService).createOrUpdateUser(any(UserInfoDTO.class));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Register Success"));

        verify(userService, times(1)).createOrUpdateUser(any(UserInfoDTO.class));
    }

    @Test
    @DisplayName("POST /api/auth/register - Bỏ qua id, vai trò, trạng thái do client gửi")
    void register_IgnoresClientControlledFields() throws Exception {
        register_IgnoresClientControlledFields_Assert();
    }

    private void register_IgnoresClientControlledFields_Assert() throws Exception {
        org.mockito.ArgumentCaptor<UserInfoDTO> captor = org.mockito.ArgumentCaptor.forClass(UserInfoDTO.class);
        String body = "{\"id\":99,\"username\":\"newuser\",\"password\":\"password123\","
                + "\"email\":\"newuser@gmail.com\",\"phone\":\"0987654321\",\"fullname\":\"New User\","
                + "\"roleId\":1,\"roleCode\":\"ROLE_ADMIN\",\"roleName\":\"Admin\",\"status\":0}";
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Register Success"));

        verify(userService, times(1)).createOrUpdateUser(captor.capture());
        UserInfoDTO sent = captor.getValue();
        org.junit.jupiter.api.Assertions.assertNull(sent.getId());
        org.junit.jupiter.api.Assertions.assertNull(sent.getRoleId());
        org.junit.jupiter.api.Assertions.assertNull(sent.getRoleCode());
        org.junit.jupiter.api.Assertions.assertNull(sent.getRoleName());
        org.junit.jupiter.api.Assertions.assertEquals(1, sent.getStatus());
        org.junit.jupiter.api.Assertions.assertEquals("password123", sent.getPassword());
    }

    @Test
    @DisplayName("POST /api/auth/forgot-password - Tài khoản đã có email -> Gửi OTP thành công")
    void forgotPassword_WithExistingEmail_Success() throws Exception {
        ForgotPasswordRequest request = ForgotPasswordRequest.builder()
                .identifier("testuser")
                .build();

        UserEntity user = new UserEntity();
        user.setUsername("testuser");
        user.setEmail("user@gmail.com");
        user.setFullname("Nguyen Van A");

        when(userService.findEntityByIdentifier("testuser")).thenReturn(user);
        when(otpService.generateOtp("testuser", "user@gmail.com")).thenReturn("123456");
        doNothing().when(emailService).sendOtpEmail(eq("user@gmail.com"), eq("123456"), eq("Nguyen Van A"));

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OTP_SENT"))
                .andExpect(jsonPath("$.hasEmail").value(true))
                .andExpect(jsonPath("$.maskedEmail").value("email của bạn"));

        verify(otpService, times(1)).generateOtp("testuser", "user@gmail.com");
        verify(emailService, times(1)).sendOtpEmail(eq("user@gmail.com"), eq("123456"), eq("Nguyen Van A"));
    }

    @Test
    @DisplayName("Forgot password does not reveal accounts without email")
    void forgotPassword_NoEmail_ReturnsGenericOtpSent() throws Exception {
        ForgotPasswordRequest request = ForgotPasswordRequest.builder()
                .identifier("0987654321")
                .build();

        UserEntity user = new UserEntity();
        user.setUsername("phoneuser");
        user.setPhone("0987654321");
        user.setEmail(null);

        when(userService.findEntityByIdentifier("0987654321")).thenReturn(user);

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OTP_SENT"))
                .andExpect(jsonPath("$.hasEmail").value(true))
                .andExpect(jsonPath("$.maskedEmail").value("email của bạn"));

        verify(otpService, never()).generateOtp(any(), any());
        verify(emailService, never()).sendOtpEmail(any(), any(), any());
    }

    @Test
    @DisplayName("Forgot password does not reveal whether the account exists")
    void forgotPassword_UnknownAccount_ReturnsSameGenericResponse() throws Exception {
        ForgotPasswordRequest request = ForgotPasswordRequest.builder()
                .identifier("missing-user")
                .build();

        when(userService.findEntityByIdentifier("missing-user")).thenReturn(null);

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OTP_SENT"))
                .andExpect(jsonPath("$.hasEmail").value(true))
                .andExpect(jsonPath("$.maskedEmail").value("email của bạn"));

        verify(otpService, never()).generateOtp(any(), any());
        verify(emailService, never()).sendOtpEmail(any(), any(), any());
    }

    @Test
    @DisplayName("Gửi thư lỗi thì câu trả lời giống hệt tài khoản không tồn tại")
    void forgotPassword_WhenMailFails_DoesNotRevealTheAccount() throws Exception {
        UserEntity user = new UserEntity();
        user.setEmail("owner@example.invalid");
        when(userService.findEntityByIdentifier("testuser")).thenReturn(user);
        when(otpService.generateOtp("testuser", "owner@example.invalid")).thenReturn("123456");
        doThrow(new IllegalStateException("Resend HTTP 429"))
                .when(emailService).sendOtpEmail("owner@example.invalid", "123456", null);

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"testuser\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OTP_SENT"));
    }

    @Test
    @DisplayName("Chưa cấu hình gửi thư thì mọi tài khoản đều nhận 503, không tra cứu tài khoản")
    void forgotPassword_WithoutMailService_FailsForEveryone() throws Exception {
        when(emailService.isAvailable()).thenReturn(false);

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"anyone\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value("EMAIL_UNAVAILABLE"));
        verify(userService, never()).findEntityByIdentifier(any());
    }

    @Test
    @DisplayName("Đăng ký: không mượn được email hay số điện thoại của người khác làm tên đăng nhập")
    void register_RejectsUsernameThatLooksLikeSomeoneElsesContact() throws Exception {
        for (String username : java.util.List.of("victim@example.invalid", "0911222333"))
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"username\":\"" + username + "\",\"password\":\"secret-123\",\"phone\":\"0900000001\",\"email\":\"me@example.invalid\"}"))
                    .andExpect(status().isBadRequest());
        verify(userService, never()).createOrUpdateUser(any(com.ndnt.model.dto.UserInfoDTO.class));
    }

    @Test
    @DisplayName("Đăng ký: thiếu mật khẩu hoặc dài quá 72 byte trả lỗi 400, không phải 500")
    void register_RejectsMissingOrOversizedPassword() throws Exception {
        for (String password : java.util.List.of("", "\"password\":\"" + "a".repeat(73) + "\",", "\"password\":\"" + "ậ".repeat(30) + "\","))
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{" + password + "\"username\":\"newuser\",\"phone\":\"0900000001\"}"))
                    .andExpect(status().isBadRequest());
        verify(userService, never()).createOrUpdateUser(any(com.ndnt.model.dto.UserInfoDTO.class));
    }

    @Test
    @DisplayName("POST /api/auth/verify-otp - Xác thực OTP thành công -> Trả về resetToken")
    void verifyOtp_Success() throws Exception {
        VerifyOtpRequest request = VerifyOtpRequest.builder()
                .identifier("testuser")
                .otp("123456")
                .build();

        when(otpService.validateOtp("testuser", "123456")).thenReturn(true);
        when(otpService.getResetToken("testuser")).thenReturn("mock-reset-token-uuid");

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.resetToken").value("mock-reset-token-uuid"));
    }

    @Test
    @DisplayName("POST /api/auth/verify-otp - Nhập sai OTP -> Trả về 400 Bad Request")
    void verifyOtp_WrongOtp() throws Exception {
        VerifyOtpRequest request = VerifyOtpRequest.builder()
                .identifier("testuser")
                .otp("999999")
                .build();

        when(otpService.validateOtp("testuser", "999999")).thenReturn(false);

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("FAIL"));
    }

    @Test
    @DisplayName("POST /api/auth/reset-password - Đặt lại mật khẩu thành công")
    void resetPassword_Success() throws Exception {
        ResetPasswordRequest request = ResetPasswordRequest.builder()
                .identifier("testuser")
                .resetToken("valid-token")
                .newPassword("newPass1234")
                .build();

        when(otpService.validateResetToken("testuser", "valid-token")).thenReturn(true);
        when(otpService.getTargetEmail("testuser")).thenReturn("owner@example.invalid");
        doNothing().when(userService).resetPassword("testuser", "newPass1234", "owner@example.invalid");
        doNothing().when(otpService).clear("testuser");

        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"));

        verify(userService, times(1)).resetPassword("testuser", "newPass1234", "owner@example.invalid");
        verify(otpService, times(1)).clear("testuser");
    }

    @Test
    @DisplayName("POST /api/auth/clerk - Không trả mật khẩu trong JSON")
    void clerk_DoesNotExposePasswordHash() throws Exception {
        UserDTO user = new UserDTO();
        user.setId(1);
        user.setUsername("clerkuser");
        user.setPassword("$2a$10$hash");
        when(oauthLoginService.authenticate("clerk", "token")).thenReturn(java.util.Map.of(
                "status", "SUCCESS", "token", "jwt", "user", user));
        MockMvc oauthMvc = org.springframework.test.web.servlet.setup.MockMvcBuilders
                .standaloneSetup(new OAuthApiController(oauthLoginService)).build();

        oauthMvc.perform(post("/api/auth/clerk")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"token\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("clerkuser"))
                .andExpect(jsonPath("$.user.password").doesNotExist());
    }
}
