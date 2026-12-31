package com.ndnt.controlleradvices;

import com.ndnt.model.dto.response.ResponseDTO;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

/** Lỗi nhập liệu ở khu quản trị: trả đúng ô bị sai để form báo ngay tại chỗ. */
@RestControllerAdvice(basePackages = "com.ndnt.controllers.api.admin")
@Order(Ordered.HIGHEST_PRECEDENCE)
public class AdminApiProblemHandler {
    @ExceptionHandler(BindException.class)
    ResponseEntity<ResponseDTO> invalid(BindException error) {
        ResponseDTO body = new ResponseDTO();
        body.setMessage("Hãy kiểm tra lại các ô được đánh dấu.");
        body.setDetail("VALIDATION_ERROR");
        body.setData(error.getFieldErrors().stream().collect(Collectors.toMap(FieldError::getField,
                field -> field.isBindingFailure() ? "Giá trị chưa đúng định dạng." : String.valueOf(field.getDefaultMessage()), (first, second) -> first)));
        return ResponseEntity.badRequest().body(body);
    }

    /** Khóa ngoại hoặc mã trùng: thường gặp nhất là xóa danh mục khi còn tin đang dùng. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ResponseDTO> inUse(DataIntegrityViolationException error, HttpServletRequest request) {
        ResponseDTO body = new ResponseDTO();
        body.setMessage("DELETE".equals(request.getMethod()) ? "Mục này đang được dùng nên không xóa được." : "Mã hoặc tên này đã có, hoặc dữ liệu liên quan không còn.");
        body.setDetail("DATA_CONFLICT");
        return ResponseEntity.status(409).body(body);
    }
}
