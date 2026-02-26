package com.rockskay.auth.dto;

import java.util.List;

public class ResumeParsedDataDto {
    private String fullName;
    private String summary;
    private List<String> skills;
    private Integer yearsOfExperience;
    private List<String> recentJobTitles;
    private List<String> domains;
    private List<ExperienceEntryDto> experience;
    private List<EducationEntryDto> education;
    private List<CustomSectionDto> customSections;
    private String error;

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public static class ExperienceEntryDto {
        public String title;
        public String company;
        public String startMonth;
        public String startYear;
        public String endMonth;
        public String endYear;
        public String description;
        public boolean isCurrentlyWorking;
        public String logo;

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getCompany() {
            return company;
        }

        public void setCompany(String company) {
            this.company = company;
        }

        public String getStartMonth() {
            return startMonth;
        }

        public void setStartMonth(String startMonth) {
            this.startMonth = startMonth;
        }

        public String getStartYear() {
            return startYear;
        }

        public void setStartYear(String startYear) {
            this.startYear = startYear;
        }

        public String getEndMonth() {
            return endMonth;
        }

        public void setEndMonth(String endMonth) {
            this.endMonth = endMonth;
        }

        public String getEndYear() {
            return endYear;
        }

        public void setEndYear(String endYear) {
            this.endYear = endYear;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public boolean isCurrentlyWorking() {
            return isCurrentlyWorking;
        }

        public void setCurrentlyWorking(boolean currentlyWorking) {
            isCurrentlyWorking = currentlyWorking;
        }
    }

    public static class EducationEntryDto {
        public String institution;
        public String degree;
        public String fieldOfStudy;
        public String startYear;
        public String endYear;
        public String description;
        public String logo;

        public String getInstitution() {
            return institution;
        }

        public void setInstitution(String institution) {
            this.institution = institution;
        }

        public String getDegree() {
            return degree;
        }

        public void setDegree(String degree) {
            this.degree = degree;
        }

        public String getFieldOfStudy() {
            return fieldOfStudy;
        }

        public void setFieldOfStudy(String fieldOfStudy) {
            this.fieldOfStudy = fieldOfStudy;
        }

        public String getStartYear() {
            return startYear;
        }

        public void setStartYear(String startYear) {
            this.startYear = startYear;
        }

        public String getEndYear() {
            return endYear;
        }

        public void setEndYear(String endYear) {
            this.endYear = endYear;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }
    }

    public static class CustomSectionDto {
        public String sectionTitle;
        public List<String> items;

        public String getSectionTitle() {
            return sectionTitle;
        }

        public void setSectionTitle(String sectionTitle) {
            this.sectionTitle = sectionTitle;
        }

        public List<String> getItems() {
            return items;
        }

        public void setItems(List<String> items) {
            this.items = items;
        }
    }

    public List<CustomSectionDto> getCustomSections() {
        return customSections;
    }

    public void setCustomSections(List<CustomSectionDto> customSections) {
        this.customSections = customSections;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }

    public Integer getYearsOfExperience() {
        return yearsOfExperience;
    }

    public void setYearsOfExperience(Integer yearsOfExperience) {
        this.yearsOfExperience = yearsOfExperience;
    }

    public List<String> getRecentJobTitles() {
        return recentJobTitles;
    }

    public void setRecentJobTitles(List<String> recentJobTitles) {
        this.recentJobTitles = recentJobTitles;
    }

    public List<String> getDomains() {
        return domains;
    }

    public void setDomains(List<String> domains) {
        this.domains = domains;
    }

    public List<ExperienceEntryDto> getExperience() {
        return experience;
    }

    public void setExperience(List<ExperienceEntryDto> experience) {
        this.experience = experience;
    }

    public List<EducationEntryDto> getEducation() {
        return education;
    }

    public void setEducation(List<EducationEntryDto> education) {
        this.education = education;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
