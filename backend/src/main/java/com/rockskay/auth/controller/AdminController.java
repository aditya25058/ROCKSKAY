package com.rockskay.auth.controller;

import com.rockskay.auth.entity.User;
import com.rockskay.auth.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

import com.rockskay.auth.entity.AuditLog;
import com.rockskay.auth.entity.SystemActivityLog;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/activity-stream")
    public ResponseEntity<List<SystemActivityLog>> getActivityStream() {
        return ResponseEntity.ok(adminService.getActivityStream());
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLog>> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }

    @PostMapping("/request-otp")
    public ResponseEntity<?> requestAdminOtp(
            @AuthenticationPrincipal org.springframework.security.core.userdetails.User adminDetails) {
        adminService.requestOtp(adminDetails.getUsername());
        return ResponseEntity.ok(Map.of("message", "OTP sent to admin email for high-risk action."));
    }

    @PutMapping("/users/{id}/suspend")
    public ResponseEntity<?> suspendUser(@PathVariable Long id,
            @RequestHeader("X-Admin-OTP") String otp,
            @AuthenticationPrincipal org.springframework.security.core.userdetails.User adminDetails) {
        try {
            adminService.suspendUser(id, adminDetails.getUsername(), otp);
            return ResponseEntity.ok(Map.of("message", "User suspended. Tamper-evident log created."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id,
            @RequestHeader("X-Admin-OTP") String otp,
            @AuthenticationPrincipal org.springframework.security.core.userdetails.User adminDetails) {
        try {
            adminService.deleteUser(id, adminDetails.getUsername(), otp);
            return ResponseEntity.ok(Map.of("message", "User deleted. Tamper-evident log created."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/database-metadata")
    public ResponseEntity<?> getDatabaseMetadata() {
        try {
            return ResponseEntity.ok(adminService.getDatabaseMetadata());
        } catch (Throwable t) {
            t.printStackTrace();
            java.util.Map<String, Object> errorBody = new java.util.HashMap<>();
            errorBody.put("error", "Architectural discovery failed");
            errorBody.put("reason", t.getMessage() != null ? t.getMessage() : t.toString());
            errorBody.put("type", t.getClass().getName());
            return ResponseEntity.status(500).body(errorBody);
        }
    }
}
