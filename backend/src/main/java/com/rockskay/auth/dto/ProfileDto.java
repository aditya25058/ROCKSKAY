package com.rockskay.auth.dto;

import java.util.List;

public class ProfileDto {
    private Long id;
    private String fullName;
    private String email;
    private String mobileNumber;
    private boolean twoFactorEnabled;
    private String profilePic;
    private String title;
    private String bio;
    private String currentOrg;
    private String city;
    private String country;
    private List<String> languages;
    private String status;
    private List<String> experience;
    private List<String> education;
    private List<String> certifications;
    private List<String> customSections;
    private boolean onboardingDone;
    private String preferredJobTitles;
    private String preferredLocations;
    private String dob;
    private Integer age;
    private String interestedDomain;
    private String interestedCompanies;
    private String bannerUrl;
    private Long followersCount;
    private Long followingCount;
    private String connectionStatus; // PENDING, ACCEPTED, NONE, etc.
    private Integer mutualConnectionsCount;
    private String role;

    public ProfileDto() {
    }

    public ProfileDto(Long id, String fullName, String email, String mobileNumber, boolean twoFactorEnabled,
            String profilePic,
            String title, String bio, String currentOrg, String city, String country, List<String> languages,
            String status, List<String> experience, List<String> education, List<String> certifications,
            List<String> customSections,
            boolean onboardingDone, String preferredJobTitles, String preferredLocations,
            String dob, Integer age, String interestedDomain, String interestedCompanies, String bannerUrl,
            Long followersCount, Long followingCount, String connectionStatus, String role) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.mobileNumber = mobileNumber;
        this.twoFactorEnabled = twoFactorEnabled;
        this.profilePic = profilePic;
        this.title = title;
        this.bio = bio;
        this.currentOrg = currentOrg;
        this.city = city;
        this.country = country;
        this.languages = languages;
        this.status = status;
        this.experience = experience;
        this.education = education;
        this.certifications = certifications;
        this.customSections = customSections;
        this.onboardingDone = onboardingDone;
        this.preferredJobTitles = preferredJobTitles;
        this.preferredLocations = preferredLocations;
        this.dob = dob;
        this.age = age;
        this.interestedDomain = interestedDomain;
        this.interestedCompanies = interestedCompanies;
        this.bannerUrl = bannerUrl;
        this.followersCount = followersCount;
        this.followingCount = followingCount;
        this.connectionStatus = connectionStatus;
        this.role = role;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBannerUrl() {
        return bannerUrl;
    }

    public void setBannerUrl(String bannerUrl) {
        this.bannerUrl = bannerUrl;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }

    public boolean isTwoFactorEnabled() {
        return twoFactorEnabled;
    }

    public void setTwoFactorEnabled(boolean twoFactorEnabled) {
        this.twoFactorEnabled = twoFactorEnabled;
    }

    public String getProfilePic() {
        return profilePic;
    }

    public void setProfilePic(String profilePic) {
        this.profilePic = profilePic;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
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

    public List<String> getLanguages() {
        return languages;
    }

    public void setLanguages(List<String> languages) {
        this.languages = languages;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<String> getExperience() {
        return experience;
    }

    public void setExperience(List<String> experience) {
        this.experience = experience;
    }

    public List<String> getEducation() {
        return education;
    }

    public void setEducation(List<String> education) {
        this.education = education;
    }

    public List<String> getCertifications() {
        return certifications;
    }

    public void setCertifications(List<String> certifications) {
        this.certifications = certifications;
    }

    public List<String> getCustomSections() {
        return customSections;
    }

    public void setCustomSections(List<String> customSections) {
        this.customSections = customSections;
    }

    public boolean isOnboardingDone() {
        return onboardingDone;
    }

    public void setOnboardingDone(boolean onboardingDone) {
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

    public Long getFollowersCount() {
        return followersCount;
    }

    public void setFollowersCount(Long followersCount) {
        this.followersCount = followersCount;
    }

    public Long getFollowingCount() {
        return followingCount;
    }

    public void setFollowingCount(Long followingCount) {
        this.followingCount = followingCount;
    }

    public String getConnectionStatus() {
        return connectionStatus;
    }

    public void setConnectionStatus(String connectionStatus) {
        this.connectionStatus = connectionStatus;
    }

    public Integer getMutualConnectionsCount() {
        return mutualConnectionsCount;
    }

    public void setMutualConnectionsCount(Integer mutualConnectionsCount) {
        this.mutualConnectionsCount = mutualConnectionsCount;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
