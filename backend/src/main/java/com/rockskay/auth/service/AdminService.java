package com.rockskay.auth.service;

import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.ArrayList;

import com.rockskay.auth.entity.AccountStatus;
import com.rockskay.auth.entity.AuditLog;
import com.rockskay.auth.entity.SystemActivityLog;
import com.rockskay.auth.repository.AuditLogRepository;
import com.rockskay.auth.repository.SystemActivityLogRepository;
import com.rockskay.auth.dto.DatabaseMetadataDto;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final OtpService otpService;
    private final AuditLogService auditLogService;
    private final SystemActivityLogRepository systemActivityLogRepository;
    private final AuditLogRepository auditLogRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public AdminService(UserRepository userRepository, OtpService otpService, AuditLogService auditLogService,
            SystemActivityLogRepository systemActivityLogRepository, AuditLogRepository auditLogRepository) {
        this.userRepository = userRepository;
        this.otpService = otpService;
        this.auditLogService = auditLogService;
        this.systemActivityLogRepository = systemActivityLogRepository;
        this.auditLogRepository = auditLogRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<SystemActivityLog> getActivityStream() {
        return systemActivityLogRepository.findTop100ByOrderByTimestampDesc();
    }

    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findAll();
    }

    public void requestOtp(String adminEmail) {
        otpService.generateOtp(adminEmail, false, OtpService.OtpPurpose.ADMIN_ACTION);
    }

    public void suspendUser(Long userId, String adminEmail, String otp) {
        if (!otpService.verifyOtp(adminEmail, otp, OtpService.OtpPurpose.ADMIN_ACTION)) {
            throw new RuntimeException("Invalid or expired OTP for High-Risk action.");
        }

        User admin = userRepository.findByEmail(adminEmail).orElseThrow();
        User targetUser = userRepository.findById(userId).orElseThrow();

        if (targetUser.getRole() == User.Role.ADMIN) {
            throw new RuntimeException("Cannot suspend another Admin.");
        }

        targetUser.setStatus(AccountStatus.SUSPENDED);
        targetUser.setEnabled(false);
        userRepository.save(targetUser);

        auditLogService.logAdminAction(admin.getId(), "SUSPEND_USER", userId);
    }

    public void deleteUser(Long userId, String adminEmail, String otp) {
        if (!otpService.verifyOtp(adminEmail, otp, OtpService.OtpPurpose.ADMIN_ACTION)) {
            throw new RuntimeException("Invalid or expired OTP for High-Risk action.");
        }

        User admin = userRepository.findByEmail(adminEmail).orElseThrow();
        User targetUser = userRepository.findById(userId).orElseThrow();

        if (targetUser.getRole() == User.Role.ADMIN) {
            throw new RuntimeException("Cannot delete another Admin.");
        }

        userRepository.deleteById(userId);

        auditLogService.logAdminAction(admin.getId(), "DELETE_USER", userId);
    }

    @Transactional(readOnly = true)
    public List<DatabaseMetadataDto> getDatabaseMetadata() {
        List<DatabaseMetadataDto> metadataList = new ArrayList<>();

        try {
            // 1. Get all tables excluding system schemas
            Query tableQuery = entityManager.createNativeQuery(
                    "SELECT table_name, table_schema FROM information_schema.tables " +
                            "WHERE table_schema NOT IN ('information_schema', 'pg_catalog', 'SYSTEM_LOBS') " +
                            "AND table_type = 'BASE TABLE'");
            @SuppressWarnings("unchecked")
            List<Object[]> results = tableQuery.getResultList();

            for (Object[] result : results) {
                String tableName = (String) result[0];
                String tableSchema = (String) result[1];

                // 2. Get column names for this table
                Query columnQuery = entityManager.createNativeQuery(
                        "SELECT column_name FROM information_schema.columns " +
                                "WHERE table_schema = :tableSchema AND table_name = :tableName");
                columnQuery.setParameter("tableSchema", tableSchema);
                columnQuery.setParameter("tableName", tableName);
                @SuppressWarnings("unchecked")
                List<String> columns = columnQuery.getResultList();

                // 3. Get row count - careful with table name (quoted for safety against
                // reserved keywords)
                String qualifiedName;
                if (tableSchema != null
                        && (tableSchema.equalsIgnoreCase("public") || tableSchema.equalsIgnoreCase("PUBLIC"))) {
                    qualifiedName = "\"" + tableName + "\"";
                } else if (tableSchema != null) {
                    qualifiedName = "\"" + tableSchema + "\".\"" + tableName + "\"";
                } else {
                    qualifiedName = "\"" + tableName + "\"";
                }

                try {
                    Query countQuery = entityManager.createNativeQuery("SELECT COUNT(*) FROM " + qualifiedName);
                    Long count = ((Number) countQuery.getResultList().get(0)).longValue();
                    metadataList.add(new DatabaseMetadataDto(tableName, columns, count));
                } catch (Exception qe) {
                    System.err.println("Failed to count rows for " + qualifiedName + ": " + qe.getMessage());
                    metadataList.add(new DatabaseMetadataDto(tableName, columns, -1L));
                }
            }
        } catch (Throwable e) {
            System.err.println("Database metadata extraction fatal failure: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("DB discovery failed: " + e.getMessage(), e);
        }

        return metadataList;
    }
}
