package com.rockskay.auth.controller;

import com.rockskay.auth.dto.ProfileDto;
import com.rockskay.auth.entity.Profile;
import com.rockskay.auth.entity.ProfileView;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.ProfileRepository;
import com.rockskay.auth.repository.ProfileViewRepository;
import com.rockskay.auth.repository.UserRepository;
import com.rockskay.auth.service.ProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/profile/analytics")
public class ProfileAnalyticsController {

    private final ProfileViewRepository profileViewRepository;
    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final ProfileService profileService;

    public ProfileAnalyticsController(ProfileViewRepository profileViewRepository,
            ProfileRepository profileRepository,
            UserRepository userRepository,
            ProfileService profileService) {
        this.profileViewRepository = profileViewRepository;
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.profileService = profileService;
    }

    @PostMapping("/view/{profileId}")
    public ResponseEntity<Void> recordView(Authentication authentication, @PathVariable Long profileId) {
        Profile profile = profileRepository.findById(profileId).orElseThrow();
        User viewer = authentication != null ? userRepository.findByEmail(authentication.getName()).orElse(null) : null;

        // Don't record own views
        if (viewer != null && profile.getUser().getId().equals(viewer.getId())) {
            return ResponseEntity.ok().build();
        }

        ProfileView view = new ProfileView();
        view.setProfile(profile);
        view.setViewer(viewer);
        profileViewRepository.save(view);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/viewers")
    public ResponseEntity<List<ProfileDto>> getRecentViewers(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Profile profile = profileRepository.findById(user.getId()).orElseThrow();

        List<ProfileDto> viewers = profileViewRepository.findRecentViewers(profile).stream()
                .filter(pv -> pv.getViewer() != null)
                .map(pv -> profileService.getProfileDto(pv.getViewer().getId(), user.getId()))
                .distinct()
                .limit(10)
                .collect(Collectors.toList());

        return ResponseEntity.ok(viewers);
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getViewCount(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Profile profile = profileRepository.findById(user.getId()).orElseThrow();
        return ResponseEntity.ok(profileViewRepository.countByProfile(profile));
    }
}
