package com.rockskay.auth.service;

import com.rockskay.auth.dto.AuthDtos.AuthResponse;
import com.rockskay.auth.dto.AuthDtos.RegistrationRequest;
import com.rockskay.auth.dto.AuthDtos.LoginRequest;
import com.rockskay.auth.dto.AuthDtos.OtpVerificationRequest;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.entity.Profile;
import com.rockskay.auth.repository.ProfileRepository;
import com.rockskay.auth.repository.UserRepository;
import com.rockskay.auth.security.JwtService;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class AuthService {

        private final UserRepository repository;
        private final PasswordEncoder passwordEncoder;
        private final JwtService jwtService;
        private final OtpService otpService;
        private final TwoFactorService twoFactorService;
        private final ProfileRepository profileRepository;
        private final EmailService emailService;
        private final com.rockskay.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository;

        public AuthService(UserRepository repository, PasswordEncoder passwordEncoder, JwtService jwtService,
                        OtpService otpService, TwoFactorService twoFactorService, ProfileRepository profileRepository,
                        EmailService emailService,
                        com.rockskay.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository) {
                this.repository = repository;
                this.passwordEncoder = passwordEncoder;
                this.jwtService = jwtService;
                this.otpService = otpService;
                this.twoFactorService = twoFactorService;
                this.profileRepository = profileRepository;
                this.emailService = emailService;
                this.passwordResetTokenRepository = passwordResetTokenRepository;
        }

        public AuthResponse register(RegistrationRequest request) {
                System.out.println("⚡ Registration Request: " + request.getEmail() + " | Phone: "
                                + request.getPhoneNumber());
                try {
                        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : null;
                        request.setEmail(email);

                        if (email == null || email.isBlank()) {
                                return AuthResponse.builder().message("Email is required").success(false).build();
                        }

                        var existingUser = repository.findByEmail(request.getEmail());
                        if (existingUser.isPresent()) {
                                if (!existingUser.get().isEnabled()) {
                                        // Allow "re-registering" to trigger a new OTP for unverified accounts
                                        otpService.generateOtp(request.getEmail(), false,
                                                        OtpService.OtpPurpose.REGISTRATION);
                                        return AuthResponse.builder()
                                                        .message("An account with this email already exists but is not verified. A new OTP has been sent to your email.")
                                                        .success(true)
                                                        .build();
                                }
                                return AuthResponse.builder()
                                                .message("This email is already associated with an account. Please login.")
                                                .success(false)
                                                .build();
                        }

                        // Robust Indian Phone Normalization (E.164)
                        String normalizedPhone = normalizePhoneNumber(request.getPhoneNumber());

                        if (normalizedPhone != null && !normalizedPhone.isBlank()
                                        && repository.findByPhoneNumber(normalizedPhone).isPresent()) {
                                return AuthResponse.builder()
                                                .message("This phone number is already associated with another account. Please use a different number or login.")
                                                .success(false)
                                                .build();
                        }

                        String roleStr = (request.getRole() != null) ? request.getRole() : "REGULAR_USER";
                        User.Role userRole = User.Role.REGULAR_USER;
                        try {
                                userRole = User.Role.valueOf(roleStr);
                        } catch (Exception e) {
                                // Default to REGULAR_USER if invalid role provided
                        }

                        User user = new User();
                        user.setEmail(request.getEmail());
                        user.setPassword(passwordEncoder.encode(request.getPassword()));
                        user.setPhoneNumber(normalizedPhone);
                        user.setRole(userRole);
                        user.setEnabled(false); // Wait for OTP

                        repository.save(user);
                        System.out.println("✅ User saved to database: " + user.getEmail());

                        otpService.generateOtp(user.getEmail(), false, OtpService.OtpPurpose.REGISTRATION);

                        return AuthResponse.builder()
                                        .message("User registered successfully. Please verify your OTP.")
                                        .success(true)
                                        .build();
                } catch (Exception e) {
                        System.err.println("❌ Registration Fatal Failure: " + e.getMessage());
                        e.printStackTrace();
                        return AuthResponse.builder()
                                        .message("Internal Server Error: " + e.getMessage())
                                        .success(false)
                                        .build();
                }
        }

        public AuthResponse resendOtp(String email) {
                var existingUser = repository.findByEmail(email);
                if (existingUser.isPresent()) {
                        if (!existingUser.get().isEnabled()) {
                                otpService.generateOtp(email, false, OtpService.OtpPurpose.REGISTRATION);
                                return AuthResponse.builder()
                                                .message("A new OTP has been sent to your email.")
                                                .success(true)
                                                .build();
                        }
                        return AuthResponse.builder()
                                        .message("Account is already verified. Please login.")
                                        .success(false)
                                        .build();
                }
                return AuthResponse.builder()
                                .message("Account not found. Please register first.")
                                .success(false)
                                .build();
        }

        public AuthResponse verifyOtp(OtpVerificationRequest request) {
                boolean isValid = otpService.verifyOtp(request.getEmail(), request.getOtp(),
                                OtpService.OtpPurpose.REGISTRATION);
                if (isValid) {
                        var user = repository.findByEmail(request.getEmail()).orElseThrow();
                        // Email verified, now prepare for mobile OTP if phoneNumber exists
                        if (user.getPhoneNumber() != null) {
                                return AuthResponse.builder()
                                                .message("Email verified. Please request Mobile OTP.")
                                                .success(true)
                                                .build();
                        }

                        user.setEnabled(true);
                        repository.save(user);

                        var userDetails = new org.springframework.security.core.userdetails.User(
                                        user.getEmail(), user.getPassword(),
                                        Collections.singletonList(new SimpleGrantedAuthority(
                                                        user.getRole() != null ? user.getRole().name()
                                                                        : "REGULAR_USER")));

                        var jwtToken = jwtService.generateToken(userDetails);
                        boolean onboardingDone = profileRepository.findById(user.getId())
                                        .map(Profile::isOnboardingDone)
                                        .orElse(false);

                        return AuthResponse.builder()
                                        .message("Email verified successfully. Account activated.")
                                        .token(jwtToken)
                                        .success(true)
                                        .onboardingDone(onboardingDone)
                                        .build();
                }
                return AuthResponse.builder()
                                .message("Invalid or expired OTP")
                                .success(false)
                                .build();
        }

        public AuthResponse sendMobileOtp(String email) {
                var user = repository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                if (user.getPhoneNumber() == null || user.getPhoneNumber().isBlank()) {
                        return AuthResponse.builder().message("No phone number associated with this account")
                                        .success(false).build();
                }

                otpService.generateOtp(user.getPhoneNumber(), true, OtpService.OtpPurpose.REGISTRATION);

                return AuthResponse.builder()
                                .message("Mobile OTP sent successfully to " + user.getPhoneNumber())
                                .success(true)
                                .build();
        }

        public AuthResponse verifyMobileOtp(OtpVerificationRequest request) {
                var user = repository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new RuntimeException("User not found"));

                boolean isValid = otpService.verifyOtp(user.getPhoneNumber(), request.getOtp(),
                                OtpService.OtpPurpose.REGISTRATION);

                if (isValid) {
                        user.setEnabled(true);
                        repository.save(user);

                        var userDetails = new org.springframework.security.core.userdetails.User(
                                        user.getEmail(), user.getPassword(),
                                        Collections.singletonList(new SimpleGrantedAuthority(
                                                        user.getRole() != null ? user.getRole().name()
                                                                        : "REGULAR_USER")));

                        var jwtToken = jwtService.generateToken(userDetails);
                        boolean onboardingDone = profileRepository.findById(user.getId())
                                        .map(Profile::isOnboardingDone)
                                        .orElse(false);

                        return AuthResponse.builder()
                                        .message("Mobile verified successfully via Twilio")
                                        .token(jwtToken)
                                        .success(true)
                                        .onboardingDone(onboardingDone)
                                        .build();
                }

                return AuthResponse.builder()
                                .message("Invalid or expired Mobile OTP")
                                .success(false)
                                .build();
        }

        public AuthResponse login(LoginRequest request) {
                String identifier = request.getEmail();
                if (identifier != null)
                        identifier = identifier.trim().toLowerCase();

                // If it doesn't look like an email, try to normalize it as a phone number
                if (identifier != null && !identifier.contains("@")) {
                        identifier = normalizePhoneNumber(identifier);
                }

                final String finalId = identifier;
                var userOpt = repository.findByEmail(finalId)
                                .or(() -> repository.findByPhoneNumber(finalId));

                if (userOpt.isEmpty()) {
                        return AuthResponse.builder().message("Invalid credentials").success(false).build();
                }

                var user = userOpt.get();

                if (user.getStatus() != com.rockskay.auth.entity.AccountStatus.ACTIVE) {
                        throw new org.springframework.security.authentication.DisabledException("Account suspended");
                }

                if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                        return AuthResponse.builder().message("Invalid credentials").success(false).build();
                }

                if (!user.isEnabled()) {
                        otpService.generateOtp(user.getEmail(), false, OtpService.OtpPurpose.REGISTRATION);
                        return AuthResponse.builder().message("Account not verified. OTP sent.").success(false).build();
                }

                if (user.isTwoFactorEnabled()) {
                        boolean onboardingDone = profileRepository.findById(user.getId())
                                        .map(Profile::isOnboardingDone)
                                        .orElse(false);
                        return AuthResponse.builder()
                                        .message("MFA Required")
                                        .success(true)
                                        .mfaRequired(true)
                                        .onboardingDone(onboardingDone)
                                        .build();
                }

                var userDetails = new org.springframework.security.core.userdetails.User(
                                user.getEmail(), user.getPassword(),
                                Collections.singletonList(new SimpleGrantedAuthority(
                                                user.getRole() != null ? user.getRole().name() : "REGULAR_USER")));

                var jwtToken = jwtService.generateToken(userDetails);
                boolean onboardingDone = profileRepository.findById(user.getId())
                                .map(Profile::isOnboardingDone)
                                .orElse(false);

                return AuthResponse.builder()
                                .token(jwtToken)
                                .success(true)
                                .onboardingDone(onboardingDone)
                                .build();
        }

        public String setupTwoFactor(String email) {
                System.out.println("🔐 Initiating 2FA setup for: " + email);
                var user = repository.findByEmail(email).orElseThrow(() -> {
                        System.err.println("❌ User not found for email: " + email);
                        return new RuntimeException("User not found: " + email);
                });
                String secret = twoFactorService.generateNewSecret();
                user.setTwoFactorSecret(secret);
                repository.save(user);
                String qrUri = twoFactorService.getQrCodeUri(secret, email);
                System.out.println("✅ 2FA Setup successful, QR URI generated");
                return qrUri;
        }

        public AuthResponse verifyAndEnable2fa(String email, String code) {
                var user = repository.findByEmail(email).orElseThrow();
                if (twoFactorService.isCodeValid(user.getTwoFactorSecret(), code)) {
                        user.setTwoFactorEnabled(true);
                        repository.save(user);
                        return AuthResponse.builder().message("2FA enabled successfully").success(true).build();
                }
                return AuthResponse.builder().message("Invalid 2FA code").success(false).build();
        }

        public AuthResponse loginStep2(String email, String code) {
                var user = repository.findByEmail(email).orElseThrow();
                if (twoFactorService.isCodeValid(user.getTwoFactorSecret(), code)) {
                        var userDetails = new org.springframework.security.core.userdetails.User(
                                        user.getEmail(), user.getPassword(),
                                        Collections.singletonList(new SimpleGrantedAuthority(
                                                        user.getRole() != null ? user.getRole().name()
                                                                        : "REGULAR_USER")));
                        var jwtToken = jwtService.generateToken(userDetails);
                        boolean onboardingDone = profileRepository.findById(user.getId())
                                        .map(Profile::isOnboardingDone)
                                        .orElse(false);
                        return AuthResponse.builder().token(jwtToken).success(true).onboardingDone(onboardingDone)
                                        .build();
                }
                return AuthResponse.builder().message("Invalid 2FA code").success(false).build();
        }

        private String normalizePhoneNumber(String phoneNumber) {
                if (phoneNumber == null || phoneNumber.isBlank()) {
                        return null;
                }

                // Step 1: Remove all non-numeric characters
                String digitsOnly = phoneNumber.replaceAll("[^0-9]", "");

                // Step 2: Handle Indian formats
                if (digitsOnly.length() == 10) {
                        // Standard 10 digits
                        return "+91" + digitsOnly;
                } else if (digitsOnly.length() == 11 && digitsOnly.startsWith("0")) {
                        // 11 digits starting with 0
                        return "+91" + digitsOnly.substring(1);
                } else if (digitsOnly.length() == 12 && digitsOnly.startsWith("91")) {
                        // 12 digits starting with 91
                        return "+" + digitsOnly;
                } else if (digitsOnly.length() == 13 && digitsOnly.startsWith("91")) {
                        // 13 digits starting with 91
                        return "+" + digitsOnly;
                }

                // Fallback for non-standard or already correct E.164 (roughly)
                return phoneNumber.startsWith("+") ? phoneNumber : "+" + phoneNumber;
        }

        @org.springframework.transaction.annotation.Transactional
        public AuthResponse initiatePasswordReset(String email) {
                if (email == null || email.isBlank()) {
                        return AuthResponse.builder().success(false).message("Email is required.").build();
                }
                var userOpt = repository.findByEmail(email.trim().toLowerCase());
                if (userOpt.isEmpty()) {
                        // For security, don't reveal if user exists
                        return AuthResponse.builder().success(true)
                                        .message("If an account exists with this email, a reset link has been sent.")
                                        .build();
                }

                User user = userOpt.get();

                // 2. Generate new token
                String rawToken = java.util.UUID.randomUUID().toString();
                String tokenHash = hashToken(rawToken);

                // 3. Save or Update token
                var existingToken = passwordResetTokenRepository.findByUser(user);
                com.rockskay.auth.entity.PasswordResetToken token;

                if (existingToken.isPresent()) {
                        token = existingToken.get();
                        token.setTokenHash(tokenHash);
                        token.setExpiryDate(java.time.LocalDateTime.now().plusMinutes(15));
                } else {
                        token = new com.rockskay.auth.entity.PasswordResetToken(tokenHash, user, 15);
                }

                passwordResetTokenRepository.save(token);

                // 4. Send email
                emailService.sendPasswordResetEmail(user.getEmail(), rawToken);

                return AuthResponse.builder().success(true).message("Reset link sent successfully.").build();
        }

        @org.springframework.transaction.annotation.Transactional
        public AuthResponse resetPassword(String rawToken, String newPassword) {
                String tokenHash = hashToken(rawToken);
                var tokenOpt = passwordResetTokenRepository.findByTokenHash(tokenHash);

                if (tokenOpt.isEmpty() || tokenOpt.get().isExpired()) {
                        return AuthResponse.builder().success(false).message("Invalid or expired token.").build();
                }

                com.rockskay.auth.entity.PasswordResetToken token = tokenOpt.get();
                User user = token.getUser();

                // Update password
                user.setPassword(passwordEncoder.encode(newPassword));
                repository.save(user);

                // Delete token
                passwordResetTokenRepository.delete(token);

                return AuthResponse.builder().success(true).message("Password updated successfully. You can now login.")
                                .build();
        }

        private String hashToken(String token) {
                try {
                        java.security.MessageDigest digest = java.security.MessageDigest.getInstance("SHA-256");
                        byte[] hash = digest.digest(token.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                        return java.util.HexFormat.of().formatHex(hash);
                } catch (java.security.NoSuchAlgorithmException e) {
                        throw new RuntimeException("SHA-256 algorithm not found", e);
                }
        }
}
