package com.rockskay.auth.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resumes")
public class Resume {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private String originalFileName;

    @Column(nullable = false)
    private String mimeType;

    @Column(nullable = false, unique = true)
    private String storagePath;

    @Column(nullable = false)
    private Long fileSize;

    @Column(nullable = false)
    private String sha256Hash;

    private LocalDateTime uploadedAt;

    public Resume() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public void setOriginalFileName(String originalFileName) {
        this.originalFileName = originalFileName;
    }

    public String getMimeType() {
        return mimeType;
    }

    public void setMimeType(String mimeType) {
        this.mimeType = mimeType;
    }

    public String getStoragePath() {
        return storagePath;
    }

    public void setStoragePath(String storagePath) {
        this.storagePath = storagePath;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getSha256Hash() {
        return sha256Hash;
    }

    public void setSha256Hash(String sha256Hash) {
        this.sha256Hash = sha256Hash;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

    public static ResumeBuilder builder() {
        return new ResumeBuilder();
    }

    public static class ResumeBuilder {
        private User user;
        private String originalFileName;
        private String mimeType;
        private String storagePath;
        private Long fileSize;
        private String sha256Hash;
        private LocalDateTime uploadedAt;

        public ResumeBuilder user(User user) {
            this.user = user;
            return this;
        }

        public ResumeBuilder originalFileName(String originalFileName) {
            this.originalFileName = originalFileName;
            return this;
        }

        public ResumeBuilder mimeType(String mimeType) {
            this.mimeType = mimeType;
            return this;
        }

        public ResumeBuilder storagePath(String storagePath) {
            this.storagePath = storagePath;
            return this;
        }

        public ResumeBuilder fileSize(Long fileSize) {
            this.fileSize = fileSize;
            return this;
        }

        public ResumeBuilder sha256Hash(String sha256Hash) {
            this.sha256Hash = sha256Hash;
            return this;
        }

        public ResumeBuilder uploadedAt(LocalDateTime uploadedAt) {
            this.uploadedAt = uploadedAt;
            return this;
        }

        public Resume build() {
            Resume r = new Resume();
            r.setUser(user);
            r.setOriginalFileName(originalFileName);
            r.setMimeType(mimeType);
            r.setStoragePath(storagePath);
            r.setFileSize(fileSize);
            r.setSha256Hash(sha256Hash);
            r.setUploadedAt(uploadedAt);
            return r;
        }
    }
}
