package com.ndnt.services.interfaces.mail;

public interface EmailService {
    void sendOtpEmail(String toEmail, String otp, String recipientName);

    /** Đã cấu hình dịch vụ gửi thư hay chưa. */
    boolean isAvailable();
}
