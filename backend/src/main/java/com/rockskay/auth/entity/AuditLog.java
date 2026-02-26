package com.rockskay.auth.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long actorId; // The ID of the Admin/Recruiter performing the action

    @Column(nullable = false)
    private String action; // e.g., "SUSPEND_USER", "DELETE_JOB"

    @Column(nullable = true)
    private Long targetId; // The ID of the affected entity

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(nullable = true, length = 64)
    private String previousHash; // Hash of the immediately preceding log

    @Column(nullable = false, length = 64)
    private String currentHash; // SHA-256(previousHash + actorId + action + targetId + timestamp)

    public AuditLog() {
    }

    public static AuditLogBuilder builder() {
        return new AuditLogBuilder();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getActorId() {
        return actorId;
    }

    public void setActorId(Long actorId) {
        this.actorId = actorId;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public Long getTargetId() {
        return targetId;
    }

    public void setTargetId(Long targetId) {
        this.targetId = targetId;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getPreviousHash() {
        return previousHash;
    }

    public void setPreviousHash(String previousHash) {
        this.previousHash = previousHash;
    }

    public String getCurrentHash() {
        return currentHash;
    }

    public void setCurrentHash(String currentHash) {
        this.currentHash = currentHash;
    }

    public static class AuditLogBuilder {
        private Long actorId;
        private String action;
        private Long targetId;
        private LocalDateTime timestamp;
        private String previousHash;
        private String currentHash;

        public AuditLogBuilder actorId(Long actorId) {
            this.actorId = actorId;
            return this;
        }

        public AuditLogBuilder action(String action) {
            this.action = action;
            return this;
        }

        public AuditLogBuilder targetId(Long targetId) {
            this.targetId = targetId;
            return this;
        }

        public AuditLogBuilder timestamp(LocalDateTime timestamp) {
            this.timestamp = timestamp;
            return this;
        }

        public AuditLogBuilder previousHash(String previousHash) {
            this.previousHash = previousHash;
            return this;
        }

        public AuditLogBuilder currentHash(String currentHash) {
            this.currentHash = currentHash;
            return this;
        }

        public AuditLog build() {
            AuditLog auditLog = new AuditLog();
            auditLog.setActorId(actorId);
            auditLog.setAction(action);
            auditLog.setTargetId(targetId);
            auditLog.setTimestamp(timestamp != null ? timestamp : LocalDateTime.now());
            auditLog.setPreviousHash(previousHash);
            auditLog.setCurrentHash(currentHash);
            return auditLog;
        }
    }
}
