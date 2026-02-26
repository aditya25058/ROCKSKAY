package com.rockskay.auth.controller;

import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.UserRepository;
import com.rockskay.auth.service.JobRecommendationService;
import com.rockskay.auth.service.JobMatcherService.SynergyScore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    @Autowired
    private JobRecommendationService recommendationService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<SynergyScore>> getRecommendations(
            Authentication authentication,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        List<SynergyScore> recommendations = recommendationService.getRecommendedJobs(user.getId(), keyword, location);
        return ResponseEntity.ok(recommendations);
    }
}
