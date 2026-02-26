package com.rockskay.auth.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SmsService {

    @Value("${twilio.account-sid}")
    private String accountSid;

    @Value("${twilio.auth-token}")
    private String authToken;

    @Value("${twilio.from-number}")
    private String fromNumber;

    @PostConstruct
    public void init() {
        if (!accountSid.startsWith("ACXXX")) {
            Twilio.init(accountSid, authToken);
        }
    }

    public void sendOtpSms(String phoneNumber, String otp) {
        if (accountSid.startsWith("ACXXX") || accountSid.equals("YOUR_TWILIO_SID")) {
            System.out.println("Twilio Placeholder: Would send OTP " + otp + " to " + phoneNumber);
            return;
        }

        try {
            String normalizedPhone = normalizePhoneNumber(phoneNumber);
            Message message = Message.creator(
                    new PhoneNumber(normalizedPhone),
                    new PhoneNumber(fromNumber),
                    "Your Verification Code is: " + otp)
                    .create();
            System.out.println("✅ Twilio SMS sent: " + message.getSid() + " to " + normalizedPhone);
        } catch (Exception e) {
            System.err.println("❌ Twilio failure for " + phoneNumber + ": " + e.getMessage());
            throw new RuntimeException("Failed to send SMS via Twilio: " + e.getMessage());
        }
    }

    private String normalizePhoneNumber(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.isBlank()) {
            return phoneNumber;
        }

        // Remove all non-numeric characters except +
        String cleaned = phoneNumber.replaceAll("[^0-9+]", "");

        // Remove all non-numeric for digit counting
        String digits = cleaned.replaceAll("[^0-9]", "");

        if (digits.length() == 10) {
            return "+91" + digits;
        } else if (digits.length() == 11 && digits.startsWith("0")) {
            return "+91" + digits.substring(1);
        } else if (digits.length() == 12 && digits.startsWith("91")) {
            return "+" + digits;
        }

        return cleaned.startsWith("+") ? cleaned : "+" + cleaned;
    }
}
