package com.rockskay.auth.service;

import com.rockskay.auth.entity.AuditLog;
import com.rockskay.auth.repository.AuditLogRepository;
import com.rockskay.auth.util.CryptoUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final CryptoUtils cryptoUtils;

    public AuditLogService(AuditLogRepository auditLogRepository, CryptoUtils cryptoUtils) {
        this.auditLogRepository = auditLogRepository;
        this.cryptoUtils = cryptoUtils;
    }

    /**
     * Appends a new tamper-evident log to the private blockchain.
     * Requires Propagation.REQUIRES_NEW to ensure the log is saved even if the
     * parent transaction rolls back.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logAdminAction(Long actorId, String action, Long targetId) {
        try {
            LocalDateTime now = LocalDateTime.now();

            // 1. Get the previous hash
            String previousHash = auditLogRepository.findTopByOrderByIdDesc()
                    .map(AuditLog::getCurrentHash)
                    .orElse("GENESIS_BLOCK_000000000000000000000000000000000000000000000000");

            // 2. Prepare the payload string for hashing
            String payloadToHash = previousHash + actorId + action + targetId + now.toString();

            // 3. Calculate current Hash
            String currentHash = cryptoUtils.calculateSHA256(payloadToHash.getBytes());

            // 4. Save the Immutable Block
            AuditLog newLog = AuditLog.builder()
                    .actorId(actorId)
                    .action(action)
                    .targetId(targetId)
                    .timestamp(now)
                    .previousHash(previousHash)
                    .currentHash(currentHash)
                    .build();

            auditLogRepository.save(newLog);

        } catch (Exception e) {
            // Critical security failure - if we can't write an audit log, we should
            // realistically halt the system
            e.printStackTrace();
            throw new RuntimeException("CRITICAL: Failed to append tamper-evident audit log block.");
        }
    }
}
