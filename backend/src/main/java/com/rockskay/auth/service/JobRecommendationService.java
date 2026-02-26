package com.rockskay.auth.service;

import com.rockskay.auth.entity.Job;
import com.rockskay.auth.entity.Profile;
import com.rockskay.auth.repository.JobRepository;
import com.rockskay.auth.repository.ProfileRepository;
import com.rockskay.auth.repository.CompanyRepository;
import com.rockskay.auth.entity.Company;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import com.rockskay.auth.client.LinkedInJobClient;
import com.rockskay.auth.repository.UserJobInteractionRepository;
import com.rockskay.auth.entity.UserJobInteraction;
import com.rockskay.auth.service.JobMatcherService.SynergyScore;
import com.rockskay.auth.dto.ProfileDto;

@Service
public class JobRecommendationService {

        @Autowired
        private JobRepository jobRepository;

        @Autowired
        private ProfileRepository profileRepository;

        @Autowired
        private LinkedInJobClient linkedInJobClient;

        @Autowired
        private UserJobInteractionRepository interactionRepository;

        @Autowired
        private CompanyRepository companyRepository;

        @Autowired
        private JobMatcherService jobMatcherService;

        @Autowired
        private ProfileService profileService;

        public List<SynergyScore> getRecommendedJobs(Long userId, String keyword, String location) {
                Profile profile = profileRepository.findById(userId).orElse(null);
                ProfileDto profileDto = (userId != null) ? profileService.getProfileDto(userId) : null;

                // Get user interactions for memory
                List<Long> dislikedJobIds = new ArrayList<>();
                List<String> memoryKeywords = new ArrayList<>();

                if (userId != null) {
                        List<UserJobInteraction> interactions = interactionRepository.findByUser_Id(userId);
                        dislikedJobIds = interactions.stream()
                                        .filter(i -> i.getType() == UserJobInteraction.InteractionType.DISLIKE)
                                        .map(i -> i.getJob().getId())
                                        .collect(Collectors.toList());

                        memoryKeywords = interactions.stream()
                                        .filter(i -> i.getType() == UserJobInteraction.InteractionType.LIKE
                                                        || i.getType() == UserJobInteraction.InteractionType.APPLIED)
                                        .map(i -> i.getJob().getTitle())
                                        .flatMap(title -> Arrays.stream(title.split(" ")))
                                        .map(word -> word.replaceAll("[^a-zA-Z]", "").toLowerCase())
                                        .filter(word -> word.length() > 3)
                                        .distinct()
                                        .collect(Collectors.toList());
                }

                String preferredTitles = profile != null ? profile.getPreferredJobTitles() : null;
                String preferredLocations = profile != null ? profile.getPreferredLocations() : null;

                // Determine query parameters: Manual search takes precedence
                String queryTitle = (keyword != null && !keyword.isEmpty()) ? keyword
                                : (preferredTitles != null && !preferredTitles.isEmpty() ? preferredTitles.split(",")[0]
                                                : (!memoryKeywords.isEmpty() ? memoryKeywords.get(0)
                                                                : "Software Engineer"));

                String queryLocation = (location != null && !location.isEmpty()) ? location
                                : (preferredLocations != null && !preferredLocations.isEmpty()
                                                ? preferredLocations.split(",")[0]
                                                : "Worldwide");

                // Try to fetch live jobs first
                List<Job> liveJobs = linkedInJobClient.searchJobs(queryTitle, queryLocation);
                if (!liveJobs.isEmpty()) {
                        final List<Long> finalDisliked = dislikedJobIds;
                        return liveJobs.stream()
                                        .filter(job -> !finalDisliked.contains(job.getId()))
                                        .map(j -> {
                                                SynergyScore s = new SynergyScore();
                                                s.job = j;
                                                s.finalScore = 50;
                                                s.confidence = "LinkedIn Live";
                                                return s;
                                        })
                                        .collect(Collectors.toList());
                }

                // Fallback to internal jobs with Deterministic AI Synergy Scoring
                List<Job> allJobs = jobRepository.findAll();
                final List<Long> finalDislikedFallback = dislikedJobIds;

                List<SynergyScore> recommendations = allJobs.stream()
                                .filter(job -> !finalDislikedFallback.contains(job.getId()))
                                .filter(job -> filterByKeywordAndLocation(job, keyword, location))
                                .map(job -> {
                                        if (profileDto != null) {
                                                return jobMatcherService.calculateSynergy(profileDto, job);
                                        } else {
                                                SynergyScore s = new SynergyScore();
                                                s.job = job;
                                                s.finalScore = 0;
                                                s.confidence = "No Profile";
                                                return s;
                                        }
                                })
                                .filter(score -> score.finalScore > 0 || profile == null
                                                || matches(score.job, preferredTitles,
                                                                preferredLocations, profile.getSkills()))
                                .sorted((s1, s2) -> Integer.compare(s2.finalScore, s1.finalScore))
                                .limit(20)
                                .collect(Collectors.toList());

                // Ultimate Fallback
                if (recommendations.isEmpty()) {
                        return allJobs.stream()
                                        .filter(job -> !finalDislikedFallback.contains(job.getId()))
                                        .filter(job -> filterByKeywordAndLocation(job, keyword, location))
                                        .limit(10)
                                        .map(j -> {
                                                SynergyScore s = new SynergyScore();
                                                s.job = j;
                                                s.finalScore = 0;
                                                return s;
                                        })
                                        .collect(Collectors.toList());
                }

                return recommendations;
        }

        private boolean filterByKeywordAndLocation(Job job, String keyword, String location) {
                boolean matchesKeyword = keyword == null || keyword.isEmpty() ||
                                job.getTitle().toLowerCase().contains(keyword.toLowerCase()) ||
                                job.getCompany().toLowerCase().contains(keyword.toLowerCase()) ||
                                (job.getRequiredSkills() != null && job.getRequiredSkills().toLowerCase()
                                                .contains(keyword.toLowerCase()));

                boolean matchesLocation = location == null || location.isEmpty() ||
                                job.getLocation().toLowerCase().contains(location.toLowerCase());

                return matchesKeyword && matchesLocation;
        }

        private boolean matches(Job job, String titles, String locations, String skills) {
                boolean titleMatch = titles == null || titles.isEmpty() || Arrays.stream(titles.split(","))
                                .anyMatch(t -> job.getTitle().toLowerCase().contains(t.trim().toLowerCase()));

                boolean locationMatch = locations == null || locations.isEmpty() || Arrays.stream(locations.split(","))
                                .anyMatch(l -> job.getLocation().toLowerCase().contains(l.trim().toLowerCase()));

                // Simple skill matching logic
                boolean skillMatch = true; // Default to true if no skills provided
                if (skills != null && !skills.isEmpty()) {
                        skillMatch = Arrays.stream(skills.split(","))
                                        .anyMatch(s -> job.getRequiredSkills().toLowerCase()
                                                        .contains(s.trim().toLowerCase()));
                }

                return titleMatch || locationMatch || skillMatch;
        }

}
