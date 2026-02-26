package com.rockskay.auth.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "system_activity_logs")
public class SystemActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String eventType; // e.g., "USER_REGISTERED", "SUCCESSFUL_LOGIN", "FAILED_LOGIN"

    @Column(nullable = true)
    private Long userId; // Nullable if failed login for non-existent user

    @Column(nullable = true)
    private String ipAddress;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(length = 500)
    private String details;

    public SystemActivityLog() {
    }

    public SystemActivityLog(String eventType, Long userId, String ipAddress, String details) {
        this.eventType = eventType;
        this.userId = userId;
        this.ipAddress = ipAddress;
        this.timestamp = LocalDateTime.now();
        this.details = details;
    }

    public Long getId() {
        return id;
    }

    public String getEventType() {
        return eventType;
    }

    public Long getUserId() {
        return userId;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public String getDetails() {
        return details;
    }
}
