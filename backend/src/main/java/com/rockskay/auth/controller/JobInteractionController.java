package com.rockskay.auth.controller;

import com.rockskay.auth.entity.Job;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.entity.UserJobInteraction;
import com.rockskay.auth.repository.JobRepository;
import com.rockskay.auth.repository.UserJobInteractionRepository;
import com.rockskay.auth.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/jobs")
public class JobInteractionController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserJobInteractionRepository interactionRepository;

    @PostMapping("/{jobId}/interaction")
    public ResponseEntity<?> logInteraction(
            Authentication authentication,
            @PathVariable Long jobId,
            @RequestParam UserJobInteraction.InteractionType type) {

        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Job job = jobRepository.findById(jobId).orElseThrow();

        UserJobInteraction interaction = new UserJobInteraction(user, job, type);
        interactionRepository.save(interaction);

        return ResponseEntity.ok().build();
    }
}
