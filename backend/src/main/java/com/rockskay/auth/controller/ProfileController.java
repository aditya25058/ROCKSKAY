package com.rockskay.auth.controller;

import com.rockskay.auth.entity.Profile;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.UserRepository;
import com.rockskay.auth.service.ProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;
    private final UserRepository userRepository;

    public ProfileController(ProfileService profileService, UserRepository userRepository) {
        this.profileService = profileService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<com.rockskay.auth.dto.ProfileDto> getMyProfile(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).build();
        }
        var userOpt = userRepository.findByEmail(authentication.getName());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(profileService.getProfileDto(userOpt.get().getId()));
    }

    @PutMapping
    public ResponseEntity<com.rockskay.auth.dto.ProfileDto> updateProfile(Authentication authentication,
            @RequestBody Profile profile) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(profileService.updateProfileDto(user.getId(), profile));
    }

    @PutMapping("/onboarding")
    public ResponseEntity<com.rockskay.auth.dto.ProfileDto> completeOnboarding(Authentication authentication,
            @RequestBody Profile profile) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        profile.setOnboardingDone(true);
        return ResponseEntity.ok(profileService.updateProfileDto(user.getId(), profile));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<com.rockskay.auth.dto.ProfileDto> getPublicProfile(Authentication authentication,
            @PathVariable Long userId) {
        User viewer = userRepository.findByEmail(authentication.getName()).orElse(null);
        return ResponseEntity.ok(profileService.getProfileDto(userId, viewer != null ? viewer.getId() : null));
    }

    @GetMapping("/all")
    public ResponseEntity<List<com.rockskay.auth.dto.ProfileDto>> getAllProfiles() {
        return ResponseEntity.ok(profileService.getAllProfileDtos());
    }

    @GetMapping("/search")
    public ResponseEntity<List<com.rockskay.auth.dto.ProfileDto>> searchProfiles(@RequestParam String query) {
        return ResponseEntity.ok(profileService.searchProfiles(query));
    }
}
