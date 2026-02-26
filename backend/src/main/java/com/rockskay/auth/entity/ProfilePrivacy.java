package com.rockskay.auth.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "profile_privacy")
public class ProfilePrivacy {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "profile_id", nullable = false)
    private Profile profile;

    @Enumerated(EnumType.STRING)
    @Column(name = "field_name", nullable = false)
    private ProfileField field;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Profile.PrivacySetting visibility;

    private LocalDateTime updatedAt;

    public ProfilePrivacy() {
    }

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Profile getProfile() {
        return profile;
    }

    public void setProfile(Profile profile) {
        this.profile = profile;
    }

    public ProfileField getField() {
        return field;
    }

    public void setField(ProfileField field) {
        this.field = field;
    }

    public Profile.PrivacySetting getVisibility() {
        return visibility;
    }

    public void setVisibility(Profile.PrivacySetting visibility) {
        this.visibility = visibility;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
