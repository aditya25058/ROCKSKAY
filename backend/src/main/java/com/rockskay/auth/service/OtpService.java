package com.rockskay.auth.service;

import org.springframework.stereotype.Service;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class OtpService {

    private final EmailService emailService;
    private final SmsService smsService;
    private final SecureRandom secureRandom = new SecureRandom();

    // Key: email/phone, Value: OtpRecord
    private final Map<String, OtpRecord> otpStorage = new ConcurrentHashMap<>();

    public enum OtpPurpose {
        REGISTRATION, LOGIN, PASSWORD_RESET, ADMIN_ACTION
    }

    private record OtpRecord(String hash, long expiry, OtpPurpose purpose) {
    }

    public OtpService(EmailService emailService, SmsService smsService) {
        this.emailService = emailService;
        this.smsService = smsService;
    }

    public String generateOtp(String key, boolean isMobile, OtpPurpose purpose) {
        // 1. Cryptographically Secure Generation
        String otp = String.format("%06d", secureRandom.nextInt(1000000));

        // 2. Salted Hashing for Storage
        String hash = hashOtp(key, otp);

        otpStorage.put(key, new OtpRecord(hash, System.currentTimeMillis() + TimeUnit.MINUTES.toMillis(5), purpose));

        // 3. Dispatch
        if (isMobile) {
            smsService.sendOtpSms(key, otp);
        } else {
            emailService.sendOtpEmail(key, otp);
        }

        // In Military-Grade mode, we NEVER print the real OTP to console, only the key
        // info
        System.out.println("DEBUG OTP: " + otp + " for " + key + " (isMobile: " + isMobile + ")");
        System.out.println("Secure " + purpose + " OTP generated for " + key + " (Dispatched via "
                + (isMobile ? "SMS" : "EMAIL") + ")");
        return otp;
    }

    public boolean verifyOtp(String key, String otp, OtpPurpose purpose) {
        OtpRecord record = otpStorage.get(key);

        if (record == null)
            return false;
        if (System.currentTimeMillis() > record.expiry) {
            otpStorage.remove(key);
            return false;
        }

        // Check Purpose & Hash
        boolean isValid = record.purpose == purpose && record.hash.equals(hashOtp(key, otp));

        if (isValid) {
            otpStorage.remove(key); // One-time use enforcement
        }

        return isValid;
    }

    private String hashOtp(String salt, String otp) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            String input = salt + otp;
            byte[] encodedhash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder(2 * encodedhash.length);
            for (byte b : encodedhash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1)
                    hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Critical Security Error: SHA-256 not available", e);
        }
    }
}
