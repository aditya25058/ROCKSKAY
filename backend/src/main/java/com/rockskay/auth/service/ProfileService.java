package com.rockskay.auth.service;

import com.rockskay.auth.dto.ProfileDto;
import com.rockskay.auth.entity.Profile;
import com.rockskay.auth.entity.ProfileField;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.ProfileRepository;
import com.rockskay.auth.repository.UserRepository;
import com.rockskay.auth.repository.ConnectionRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final ConnectionRepository connectionRepository;
    private final PrivacyService privacyService;

    public ProfileService(ProfileRepository profileRepository, UserRepository userRepository,
            ConnectionRepository connectionRepository, PrivacyService privacyService) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.connectionRepository = connectionRepository;
        this.privacyService = privacyService;
    }

    public Profile getProfile(Long userId) {
        return profileRepository.findById(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new RuntimeException("User not found for profile: " + userId));
                    Profile p = new Profile();
                    p.setUser(user);
                    return profileRepository.save(p);
                });
    }

    public ProfileDto getProfileDto(Long userId) {
        Profile profile = getProfile(userId);
        return mapToDto(profile, profile.getUser()); // Owner viewing own profile
    }

    public ProfileDto updateProfileDto(Long userId, Profile profileDetails) {
        Profile profile = updateProfile(userId, profileDetails);
        return mapToDto(profile, profile.getUser());
    }

    private ProfileDto mapToDto(Profile profile, User viewer) {
        User user = profile.getUser();

        // Apply Privacy Filtering
        String name = privacyService.canViewField(profile, viewer, ProfileField.CONTACT_INFO)
                ? (profile.getName() != null && !profile.getName().isBlank() ? profile.getName()
                        : user.getEmail().split("@")[0])
                : "LinkedIn Member";

        String headline = privacyService.canViewField(profile, viewer, ProfileField.HEADLINE)
                ? (profile.getHeadline() != null ? profile.getHeadline() : "Professional")
                : "Professional at " + (profile.getCurrentOrg() != null ? profile.getCurrentOrg() : "confidential");

        String bio = privacyService.canViewField(profile, viewer, ProfileField.BIO) ? profile.getBio() : null;

        String currentOrg = privacyService.canViewField(profile, viewer, ProfileField.CURRENT_ORG)
                ? (profile.getCurrentOrg() != null ? profile.getCurrentOrg() : "Not specified")
                : null;

        String city = privacyService.canViewField(profile, viewer, ProfileField.LOCATION)
                ? (profile.getCity() != null ? profile.getCity() : "Not specified")
                : null;

        String country = privacyService.canViewField(profile, viewer, ProfileField.LOCATION)
                ? (profile.getCountry() != null ? profile.getCountry() : "Not specified")
                : null;

        List<String> exp = new ArrayList<>();
        if (privacyService.canViewField(profile, viewer, ProfileField.EXPERIENCE) && profile.getExperience() != null)
            exp.add(profile.getExperience());

        List<String> edu = new ArrayList<>();
        if (privacyService.canViewField(profile, viewer, ProfileField.EDUCATION) && profile.getEducation() != null)
            edu.add(profile.getEducation());

        List<String> certifications = new ArrayList<>();
        if (privacyService.canViewField(profile, viewer, ProfileField.CONTACT_INFO)
                && profile.getCertifications() != null)
            certifications.add(profile.getCertifications());

        List<String> customSections = new ArrayList<>();
        if (privacyService.canViewField(profile, viewer, ProfileField.BIO) && profile.getCustomSections() != null)
            customSections.add(profile.getCustomSections());

        Long followers = connectionRepository.countFollowers(user);
        Long following = connectionRepository.countFollowing(user);

        String email = privacyService.canViewField(profile, viewer, ProfileField.CONTACT_INFO) ? user.getEmail() : null;
        String phone = privacyService.canViewField(profile, viewer, ProfileField.CONTACT_INFO) ? user.getPhoneNumber()
                : null;

        ProfileDto dto = new ProfileDto(
                user.getId(),
                name,
                email,
                phone,
                user.isTwoFactorEnabled(),
                profile.getProfilePic(),
                headline,
                bio,
                currentOrg,
                city,
                country,
                profile.getLanguages() != null ? List.of(profile.getLanguages().split(",")) : List.of("English"),
                profile.getStatus() != null ? profile.getStatus().name().replace("_", " ") : "None",
                exp,
                edu,
                certifications,
                customSections,
                profile.isOnboardingDone(),
                profile.getPreferredJobTitles(),
                profile.getPreferredLocations(),
                profile.getDob(),
                profile.getAge(),
                profile.getInterestedDomain(),
                profile.getInterestedCompanies(),
                profile.getBannerUrl(),
                followers,
                following,
                "NONE",
                user.getRole() != null ? user.getRole().name() : "USER");

        dto.setMutualConnectionsCount(calculateMutualConnectionsCount(profile.getUser(), viewer));
        return dto;
    }

    private Integer calculateMutualConnectionsCount(User target, User viewer) {
        if (viewer == null || target.getId().equals(viewer.getId()))
            return 0;

        List<com.rockskay.auth.entity.Connection> targetConns = connectionRepository.findAllAcceptedConnections(target);
        List<com.rockskay.auth.entity.Connection> viewerConns = connectionRepository.findAllAcceptedConnections(viewer);

        java.util.Set<Long> targetFriendIds = targetConns.stream()
                .map(c -> c.getSender().getId().equals(target.getId()) ? c.getReceiver().getId()
                        : c.getSender().getId())
                .collect(java.util.stream.Collectors.toSet());

        return (int) viewerConns.stream()
                .map(c -> c.getSender().getId().equals(viewer.getId()) ? c.getReceiver().getId()
                        : c.getSender().getId())
                .filter(targetFriendIds::contains)
                .count();
    }

    public ProfileDto getProfileDto(Long userId, Long viewerId) {
        User viewer = viewerId != null ? userRepository.findById(viewerId).orElse(null) : null;
        Profile profile = getProfile(userId);
        ProfileDto dto = mapToDto(profile, viewer);

        if (viewer != null && !userId.equals(viewerId)) {
            User profileOwner = profile.getUser();
            connectionRepository.findAnyConnectionBetween(profileOwner, viewer).ifPresent(c -> {
                dto.setConnectionStatus(c.getStatus().name());
            });
        }
        return dto;
    }

    public Profile updateProfile(Long userId, Profile profileDetails) {
        Profile profile = getProfile(userId);

        // Update User entity fields (contact info)
        if (profileDetails.getUser() != null) {
            User existingUser = userRepository.findById(userId).orElseThrow();
            if (profileDetails.getUser().getPhoneNumber() != null) {
                existingUser.setPhoneNumber(profileDetails.getUser().getPhoneNumber());
            }
            if (profileDetails.getUser().getEmail() != null) {
                existingUser.setEmail(profileDetails.getUser().getEmail());
            }
            userRepository.save(existingUser);
            profile.setUser(existingUser);
        }

        profile.setName(profileDetails.getName());
        profile.setHeadline(profileDetails.getHeadline());
        profile.setBio(profileDetails.getBio());
        profile.setSkills(profileDetails.getSkills());
        profile.setExperience(profileDetails.getExperience());
        profile.setEducation(profileDetails.getEducation());
        profile.setCertifications(profileDetails.getCertifications());
        profile.setCustomSections(profileDetails.getCustomSections());
        profile.setPreferredJobTitles(profileDetails.getPreferredJobTitles());
        profile.setPreferredLocations(profileDetails.getPreferredLocations());
        profile.setCurrentOrg(profileDetails.getCurrentOrg());
        profile.setCity(profileDetails.getCity());
        profile.setCountry(profileDetails.getCountry());
        profile.setProfilePic(profileDetails.getProfilePic());
        profile.setLanguages(profileDetails.getLanguages());
        profile.setOnboardingDone(profileDetails.isOnboardingDone());
        profile.setDob(profileDetails.getDob());
        profile.setAge(profileDetails.getAge());
        profile.setStatus(profileDetails.getStatus());
        profile.setInterestedDomain(profileDetails.getInterestedDomain());
        profile.setInterestedCompanies(profileDetails.getInterestedCompanies());
        profile.setBannerUrl(profileDetails.getBannerUrl());
        return profileRepository.save(profile);
    }

    public List<ProfileDto> getAllProfileDtos() {
        return profileRepository.findAll().stream()
                .map(profile -> mapToDto(profile, profile.getUser()))
                .collect(java.util.stream.Collectors.toList());
    }

    public List<ProfileDto> searchProfiles(String query) {
        return profileRepository.findAll().stream()
                .filter(p -> (p.getName() != null && p.getName().toLowerCase().contains(query.toLowerCase())) ||
                        (p.getHeadline() != null && p.getHeadline().toLowerCase().contains(query.toLowerCase())))
                .map(profile -> mapToDto(profile, profile.getUser()))
                .collect(java.util.stream.Collectors.toList());
    }
}
