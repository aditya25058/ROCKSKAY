package com.rockskay.auth.controller;

import com.rockskay.auth.dto.AuthDtos.AuthResponse;
import com.rockskay.auth.dto.AuthDtos.RegistrationRequest;
import com.rockskay.auth.dto.AuthDtos.LoginRequest;
import com.rockskay.auth.dto.AuthDtos.OtpVerificationRequest;
import com.rockskay.auth.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegistrationRequest request) {
        AuthResponse response = authService.register(request);
        if (!response.isSuccess()) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<AuthResponse> resendOtp(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        AuthResponse response = authService.resendOtp(email);
        if (!response.isSuccess()) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<AuthResponse> verifyOtp(@RequestBody OtpVerificationRequest request) {
        return ResponseEntity.ok(authService.verifyOtp(request));
    }

    @PostMapping("/verify-mobile-otp")
    public ResponseEntity<AuthResponse> verifyMobileOtp(@RequestBody OtpVerificationRequest request) {
        return ResponseEntity.ok(authService.verifyMobileOtp(request));
    }

    @PostMapping("/send-mobile-otp")
    public ResponseEntity<AuthResponse> sendMobileOtp(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        AuthResponse response = authService.sendMobileOtp(email);
        if (!response.isSuccess()) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/2fa/setup")
    public ResponseEntity<?> setup2fa(@RequestBody java.util.Map<String, String> request) {
        try {
            String email = request.get("email");
            System.out.println("📩 Received 2FA setup request for email: " + email);
            if (email == null || email.isBlank()) {
                System.err.println("⚠️ Email is missing in setup2fa request");
                return ResponseEntity.badRequest().body(java.util.Map.of("message", "Email is required"));
            }
            String qrUri = authService.setupTwoFactor(email);
            return ResponseEntity.ok(java.util.Map.of("qrCodeUri", qrUri));
        } catch (Exception e) {
            System.err.println("❌ Critical Error in 2fa/setup: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body(java.util.Map.of("message", "Server Error: " + e.getMessage()));
        }
    }

    @PostMapping("/2fa/verify")
    public ResponseEntity<AuthResponse> verify2fa(@RequestBody java.util.Map<String, String> request) {
        try {
            return ResponseEntity.ok(authService.verifyAndEnable2fa(request.get("email"), request.get("code")));
        } catch (Exception e) {
            System.err.println("❌ Critical Error in 2fa/verify: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body(AuthResponse.builder().message(e.getMessage()).success(false).build());
        }
    }

    @PostMapping("/login/verify-2fa")
    public ResponseEntity<AuthResponse> loginVerify2fa(@RequestBody java.util.Map<String, String> request) {
        return ResponseEntity.ok(authService.loginStep2(request.get("email"), request.get("code")));
    }

    @PostMapping("/initiate-password-reset")
    public ResponseEntity<AuthResponse> initiatePasswordReset(
            @RequestBody com.rockskay.auth.dto.AuthDtos.PasswordResetRequest request) {
        return ResponseEntity.ok(authService.initiatePasswordReset(request.getEmail()));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<AuthResponse> resetPassword(
            @RequestBody com.rockskay.auth.dto.AuthDtos.PasswordResetConfirmRequest request) {
        return ResponseEntity.ok(authService.resetPassword(request.getToken(), request.getNewPassword()));
    }
}
