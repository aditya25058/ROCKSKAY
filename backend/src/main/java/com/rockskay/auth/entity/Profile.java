package com.rockskay.auth.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "profiles")
public class Profile {
    @Id
    private Long userId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    private String name;
    private String headline;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(columnDefinition = "TEXT")
    private String experience;

    @Column(columnDefinition = "TEXT")
    private String education;

    @Column(columnDefinition = "TEXT")
    private String certifications;

    @Column(columnDefinition = "TEXT")
    private String customSections;

    @Column(name = "onboarding_done")
    private Boolean onboardingDone = false;

    @Column(columnDefinition = "TEXT")
    private String preferredJobTitles;
    @Column(columnDefinition = "TEXT")
    private String preferredLocations;
    private String currentOrg;
    private String city;
    private String country;
    @Column(columnDefinition = "LONGTEXT")
    private String profilePic;

    @Column(columnDefinition = "LONGTEXT")
    private String bannerUrl;
    @Column(columnDefinition = "TEXT")
    private String languages;
    private String dob;
    private Integer age;
    @Column(columnDefinition = "TEXT")
    private String interestedDomain;
    @Column(columnDefinition = "TEXT")
    private String interestedCompanies;

    @Enumerated(EnumType.STRING)
    private ProfessionalStatus status;

    @Enumerated(EnumType.STRING)
    private PrivacySetting namePrivacy = PrivacySetting.PUBLIC;

    @Enumerated(EnumType.STRING)
    private PrivacySetting contactPrivacy = PrivacySetting.CONNECTIONS_ONLY;

    @Enumerated(EnumType.STRING)
    private PrivacySetting resumePrivacy = PrivacySetting.PRIVATE;

    public Profile() {
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getHeadline() {
        return headline;
    }

    public void setHeadline(String headline) {
        this.headline = headline;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getExperience() {
        return experience;
    }

    public void setExperience(String experience) {
        this.experience = experience;
    }

    public String getEducation() {
        return education;
    }

    public void setEducation(String education) {
        this.education = education;
    }

    public String getCertifications() {
        return certifications;
    }

    public void setCertifications(String certifications) {
        this.certifications = certifications;
    }

    public String getCustomSections() {
        return customSections;
    }

    public void setCustomSections(String customSections) {
        this.customSections = customSections;
    }

    public boolean isOnboardingDone() {
        return onboardingDone != null && onboardingDone;
    }

    public void setOnboardingDone(Boolean onboardingDone) {
        this.onboardingDone = onboardingDone;
    }

    public String getPreferredJobTitles() {
        return preferredJobTitles;
    }

    public void setPreferredJobTitles(String preferredJobTitles) {
        this.preferredJobTitles = preferredJobTitles;
    }

    public String getPreferredLocations() {
        return preferredLocations;
    }

    public void setPreferredLocations(String preferredLocations) {
        this.preferredLocations = preferredLocations;
    }

    public String getCurrentOrg() {
        return currentOrg;
    }

    public void setCurrentOrg(String currentOrg) {
        this.currentOrg = currentOrg;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getProfilePic() {
        return profilePic;
    }

    public void setProfilePic(String profilePic) {
        this.profilePic = profilePic;
    }

    public String getBannerUrl() {
        return bannerUrl;
    }

    public void setBannerUrl(String bannerUrl) {
        this.bannerUrl = bannerUrl;
    }

    public String getLanguages() {
        return languages;
    }

    public void setLanguages(String languages) {
        this.languages = languages;
    }

    public String getDob() {
        return dob;
    }

    public void setDob(String dob) {
        this.dob = dob;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getInterestedDomain() {
        return interestedDomain;
    }

    public void setInterestedDomain(String interestedDomain) {
        this.interestedDomain = interestedDomain;
    }

    public String getInterestedCompanies() {
        return interestedCompanies;
    }

    public void setInterestedCompanies(String interestedCompanies) {
        this.interestedCompanies = interestedCompanies;
    }

    public ProfessionalStatus getStatus() {
        return status;
    }

    public void setStatus(ProfessionalStatus status) {
        this.status = status;
    }

    public PrivacySetting getNamePrivacy() {
        return namePrivacy;
    }

    public void setNamePrivacy(PrivacySetting namePrivacy) {
        this.namePrivacy = namePrivacy;
    }

    public PrivacySetting getContactPrivacy() {
        return contactPrivacy;
    }

    public void setContactPrivacy(PrivacySetting contactPrivacy) {
        this.contactPrivacy = contactPrivacy;
    }

    public PrivacySetting getResumePrivacy() {
        return resumePrivacy;
    }

    public void setResumePrivacy(PrivacySetting resumePrivacy) {
        this.resumePrivacy = resumePrivacy;
    }

    public enum PrivacySetting {
        PUBLIC,
        CONNECTIONS_ONLY,
        PRIVATE
    }
}
