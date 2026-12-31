package com.ndnt.controllers.api.auth;

import java.util.Map;
import com.ndnt.controlleradvices.exceptions.ApiValidationException;
import com.ndnt.controlleradvices.exceptions.AuthApiException;
import com.ndnt.model.dto.UserDTO;
import com.ndnt.model.dto.UserInfoDTO;
import com.ndnt.model.dto.response.ResponseDTO;
import com.ndnt.services.interfaces.user.UserService;
import com.ndnt.utils.JwtUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthApiController {
    private final UserService userService;
    private final JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UserDTO userDTO) {
        UserDTO fullUserDTO = this.userService.findByUsername(userDTO.getUsername());
        if (fullUserDTO == null) {
            throw AuthApiException.plainText(HttpStatus.NOT_FOUND,
                    "Tài khoản không tồn tại! Vui lòng đăng ký để thực hiện đăng nhập!");
        }

        if (!this.userService.authenticate(userDTO.getUsername(), userDTO.getPassword())) {
            throw AuthApiException.plainText(HttpStatus.UNAUTHORIZED, "Sai thông tin đăng nhập");
        }

        try {
            String token = this.jwtUtils.generateToken(fullUserDTO);
            return ResponseEntity.ok(Collections.singletonMap("token", token));
        } catch (Exception e) {
            throw AuthApiException.plainText(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi khi tạo token");
        }
    }

    @PostMapping(path = "/register", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserInfoDTO infoDTO, BindingResult bindingResult) {
        ApiValidationException.checkFieldMap(bindingResult);

        infoDTO.setId(null);
        infoDTO.setRoleId(null);
        infoDTO.setRoleName(null);
        infoDTO.setRoleCode(null);
        infoDTO.setStatus(1);
        infoDTO.setAvatar(null);
        requireOwnUsername(infoDTO);

        try {
            this.userService.createOrUpdateUser(infoDTO);
            ResponseDTO responseDTO = new ResponseDTO();
            responseDTO.setMessage("Register Success");
            return ResponseEntity.ok(responseDTO);
        } catch (RuntimeException ex) {
            throw ex;
        } catch (Exception e) {
            ResponseDTO errorDto = new ResponseDTO();
            errorDto.setMessage(e.getMessage());
            throw AuthApiException.payload(HttpStatus.INTERNAL_SERVER_ERROR, errorDto, e.getMessage());
        }
    }

    /** Đăng nhập và quên mật khẩu nhận cả tên, email, số điện thoại, nên tên không được trùng dạng email hay số của người khác. */
    private static void requireOwnUsername(UserInfoDTO account) {
        String username = account.getUsername().trim();
        boolean looksLikeContact = username.contains("@") || username.matches("0\\d{9}");
        if (looksLikeContact && !username.equalsIgnoreCase(account.getEmail()) && !username.equals(account.getPhone())) {
            throw AuthApiException.payload(HttpStatus.BAD_REQUEST,
                    Map.of("username", "Tên đăng nhập dạng email hoặc số điện thoại phải là của chính bạn!"), "INVALID_USERNAME");
        }
    }
}
