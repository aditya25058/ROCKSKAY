package com.rockskay.auth.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${rockskay.mail.security}")
    private String securityEmail;

    @Value("${rockskay.mail.support}")
    private String supportEmail;

    @Value("${rockskay.mail.admin}")
    private String adminEmail;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public enum EmailType {
        SECURITY, SUPPORT, SYSTEM_NOTIFICATION
    }

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendOtpEmail(String to, String otp) {
        sendEmail(to, "Your Secure OTP Verification Code - Rockskay Security",
                "Welcome to Rockskay.\n\n" +
                        "Your one-time password (OTP) is: " + otp + "\n\n" +
                        "This code will expire in 5 minutes. Please do not share this code with anyone.\n\n" +
                        "Best regards,\n" +
                        "Rockskay Security Team",
                EmailType.SECURITY);
    }

    public void sendSupportAcknowledgment(String to, String ticketId) {
        sendEmail(to, "Support Ticket Received - #" + ticketId,
                "Hello,\n\n" +
                        "We have received your support request. Our team will get back to you shortly.\n\n" +
                        "Ticket ID: " + ticketId + "\n\n" +
                        "Best regards,\n" +
                        "Rockskay Support Team",
                EmailType.SUPPORT);
    }

    public void sendPasswordResetEmail(String to, String token) {
        String resetLink = "http://localhost:3000/?mode=reset-password&token=" + token; // Adjust port/domain if needed
        sendEmail(to, "Password Reset Request - Rockskay Security",
                "Hello,\n\n" +
                        "We received a request to reset your password. If you didn't make this request, you can safely ignore this email.\n\n"
                        +
                        "To reset your password, click the link below:\n" +
                        resetLink + "\n\n" +
                        "This link will expire in 15 minutes.\n\n" +
                        "Best regards,\n" +
                        "Rockskay Security Team",
                EmailType.SECURITY);
    }

    private void sendEmail(String to, String subject, String body, EmailType type) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);
        message.setReplyTo(adminEmail);

        // Gmail strictly requires the 'From' to be the authenticated email
        String displayName = "Rockskay";
        if (type == EmailType.SECURITY) {
            displayName = "Rockskay Security";
        } else if (type == EmailType.SUPPORT) {
            displayName = "Rockskay Support";
        }

        message.setFrom(displayName + " <" + senderEmail + ">");

        try {
            mailSender.send(message);
            System.out.println("Real [" + type + "] email sent to " + to + " (Reply-To: " + adminEmail + ")");
        } catch (Exception e) {
            System.err.println("FATAL ERROR: Failed to send email to " + to);
            e.printStackTrace();
            // Do not throw exception here to avoid 500 error during registration
            System.err.println("Continuing registration flow without email dispatch.");
        }
    }
}
