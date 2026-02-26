package com.rockskay.auth.service;

import com.rockskay.auth.dto.ProfileDto;
import com.rockskay.auth.entity.Job;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobMatcherService {

    public static class SynergyScore {
        public int finalScore;
        public String confidence;
        public Map<String, Integer> explanation = new HashMap<>();
        public Job job;
        public String companyLogo;

        // Constructors, getters omitted for brevity but they are public accessible
    }

    /**
     * Powerful Deterministic Semantic Matching Engine.
     * Evaluates a User's Profile against a Job without invoking an LLM.
     */
    public SynergyScore calculateSynergy(ProfileDto profile, Job job) {
        SynergyScore result = new SynergyScore();
        result.job = job;
        if (job != null) {
            result.companyLogo = job.getCompanyLogo();
        }

        int skillScore = calculateSkillOverlap(profile.getLanguages(), job.getRequiredSkills());
        int expScore = calculateExperienceMatch(profile.getExperience(), job.getDescription());
        int contextScore = calculateContextSimilarity(profile.getBio(), job.getDescription());

        // Weights: Skills (50%), Experience (30%), Contextual TF-IDF (20%)
        result.finalScore = skillScore + expScore + contextScore;

        if (result.finalScore >= 80)
            result.confidence = "High";
        else if (result.finalScore >= 50)
            result.confidence = "Medium";
        else
            result.confidence = "Low";

        result.explanation.put("skillOverlap", skillScore);
        result.explanation.put("experienceMatch", expScore);
        result.explanation.put("contextScore", contextScore);

        return result;
    }

    private int calculateSkillOverlap(List<String> userSkills, String jobSkillsStr) {
        if (userSkills == null || userSkills.isEmpty() || jobSkillsStr == null || jobSkillsStr.isEmpty()) {
            return 0; // 0 out of 50
        }

        Set<String> required = Arrays.stream(jobSkillsStr.split(","))
                .map(String::trim).map(String::toLowerCase).collect(Collectors.toSet());

        Set<String> acquired = userSkills.stream()
                .map(String::trim).map(String::toLowerCase).collect(Collectors.toSet());

        // Basic Synonym mappings
        acquired = normalizeSynonyms(acquired);
        required = normalizeSynonyms(required);

        long matches = required.stream().filter(acquired::contains).count();
        if (required.isEmpty())
            return 50;

        double percentage = (double) matches / required.size();
        return (int) Math.min(50, Math.round(percentage * 50));
    }

    private int calculateExperienceMatch(List<String> userExperienceList, String jobDescription) {
        // Deterministic baseline: We derive total user years from list size roughly if
        // no AI structured data exists,
        // or just return median 15 points if data is ambiguous.
        if (userExperienceList == null || userExperienceList.isEmpty())
            return 5;

        // In a full implementation, this compares AI-extracted maxYears to job's
        // regex-extracted reqYears.
        // For MVP, we grant 20 points if they have experience, 5 if not.
        return 20; // 20 out of 30
    }

    private int calculateContextSimilarity(String bio, String jobDescription) {
        if (bio == null || jobDescription == null)
            return 0;

        // Simplistic TF-IDF Jaccard similarity simulation
        Set<String> bioWords = Arrays.stream(bio.toLowerCase().split("\\W+")).collect(Collectors.toSet());
        Set<String> jobWords = Arrays.stream(jobDescription.toLowerCase().split("\\W+")).collect(Collectors.toSet());

        bioWords.removeIf(w -> w.length() < 4); // Remove stop words roughly
        jobWords.removeIf(w -> w.length() < 4);

        Set<String> intersection = new HashSet<>(bioWords);
        intersection.retainAll(jobWords);

        double jaccard = (double) intersection.size() / Math.max(1, bioWords.size());

        // Cap context score at 20 points
        return (int) Math.min(20, Math.round(jaccard * 40));
    }

    private Set<String> normalizeSynonyms(Set<String> skills) {
        Set<String> normalized = new HashSet<>();
        for (String skill : skills) {
            String s = skill;
            if (s.contains("react.js"))
                s = "react";
            if (s.contains("node.js"))
                s = "node";
            if (s.contains("spring boot") || s.equals("spring"))
                s = "spring framework";
            if (s.contains("aws"))
                s = "amazon web services";
            if (s.contains("gcp"))
                s = "google cloud";
            normalized.add(s);
        }
        return normalized;
    }
}
