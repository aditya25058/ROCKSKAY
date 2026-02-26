package com.rockskay.auth.dto;

public class AuthDtos {

    public static class RegistrationRequest {
        private String email;
        private String password;
        private String phoneNumber;
        private String role;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getPhoneNumber() {
            return phoneNumber;
        }

        public void setPhoneNumber(String phoneNumber) {
            this.phoneNumber = phoneNumber;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }
    }

    public static class LoginRequest {
        private String email;
        private String password;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    public static class OtpVerificationRequest {
        private String email;
        private String otp;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getOtp() {
            return otp;
        }

        public void setOtp(String otp) {
            this.otp = otp;
        }
    }

    public static class AuthResponse {
        private String token;
        private String message;
        private boolean success;
        private boolean mfaRequired;
        private boolean onboardingDone;

        public AuthResponse() {
        }

        public AuthResponse(String message, boolean success) {
            this.message = message;
            this.success = success;
        }

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }

        public boolean isSuccess() {
            return success;
        }

        public void setSuccess(boolean success) {
            this.success = success;
        }

        public boolean isMfaRequired() {
            return mfaRequired;
        }

        public void setMfaRequired(boolean mfaRequired) {
            this.mfaRequired = mfaRequired;
        }

        public boolean isOnboardingDone() {
            return onboardingDone;
        }

        public void setOnboardingDone(boolean onboardingDone) {
            this.onboardingDone = onboardingDone;
        }

        public static AuthResponseBuilder builder() {
            return new AuthResponseBuilder();
        }

        public static class AuthResponseBuilder {
            private String token;
            private String message;
            private boolean success;
            private boolean mfaRequired;
            private boolean onboardingDone;

            public AuthResponseBuilder token(String token) {
                this.token = token;
                return this;
            }

            public AuthResponseBuilder message(String message) {
                this.message = message;
                return this;
            }

            public AuthResponseBuilder success(boolean success) {
                this.success = success;
                return this;
            }

            public AuthResponseBuilder mfaRequired(boolean mfaRequired) {
                this.mfaRequired = mfaRequired;
                return this;
            }

            public AuthResponseBuilder onboardingDone(boolean onboardingDone) {
                this.onboardingDone = onboardingDone;
                return this;
            }

            public AuthResponse build() {
                AuthResponse r = new AuthResponse();
                r.setToken(this.token);
                r.setMessage(this.message);
                r.setSuccess(this.success);
                r.setMfaRequired(this.mfaRequired);
                r.setOnboardingDone(this.onboardingDone);
                return r;
            }
        }
    }

    public static class PasswordResetRequest {
        private String email;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }
    }

    public static class PasswordResetConfirmRequest {
        private String token;
        private String newPassword;

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}
