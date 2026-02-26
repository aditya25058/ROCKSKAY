package com.rockskay.auth.controller;

import com.rockskay.auth.dto.ResumeUploadResponseDto;
import com.rockskay.auth.entity.Resume;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.ResumeRepository;
import com.rockskay.auth.repository.UserRepository;
import com.rockskay.auth.service.ResumeService;
import com.rockskay.auth.util.CryptoUtils;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final CryptoUtils cryptoUtils;

    public ResumeController(ResumeService resumeService, ResumeRepository resumeRepository,
            UserRepository userRepository, CryptoUtils cryptoUtils) {
        this.resumeService = resumeService;
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.cryptoUtils = cryptoUtils;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(Authentication authentication, @RequestParam("file") MultipartFile file) {
        try {
            User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
            ResumeUploadResponseDto saved = resumeService.uploadResume(user, file);
            return ResponseEntity.ok(saved);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            System.err.println("CRITICAL ERROR: Resume Upload Failed!");
            System.err.println("Exception type: " + e.getClass().getName());
            System.err.println("Message: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body("An error occurred during secure upload: " + e.getMessage());
        }
    }

    @GetMapping("/my-resumes")
    public ResponseEntity<List<Resume>> getMyResumes(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(resumeService.getUserResumes(user.getId()));
    }

    // Layer 5 & 6: Zero-Trust Access Control & In-Memory Decryption
    @GetMapping("/download/{resumeId}")
    public ResponseEntity<?> downloadResume(Authentication authentication, @PathVariable Long resumeId) {
        try {
            User requester = userRepository.findByEmail(authentication.getName()).orElseThrow();
            Resume resume = resumeRepository.findById(resumeId)
                    .orElseThrow(() -> new IllegalArgumentException("Resume not found"));

            // Layer 5: ABAC Validation
            boolean isOwner = resume.getUser().getId().equals(requester.getId());
            boolean isAdmin = requester.getRole() != null && requester.getRole().name().equals("ADMIN");
            // TODO: Add Recruiter relationship check here (e.g. valid job application
            // exists)

            if (!isOwner && !isAdmin) {
                // Log unauthorized access attempt here
                return ResponseEntity.status(403).body("Forbidden: You do not have permission to view this resume.");
            }

            // Layer 6: Read from disk, decrypt in memory, stream
            File file = new File(resume.getStoragePath());
            if (!file.exists()) {
                return ResponseEntity.notFound().build();
            }

            byte[] encryptedBytes = Files.readAllBytes(file.toPath());

            // Layer 7: SHA-256 Integrity Verification
            String currentHash = cryptoUtils.calculateSHA256(encryptedBytes);
            if (!currentHash.equals(resume.getSha256Hash())) {
                // Log critical security event here
                return ResponseEntity.status(500)
                        .body("CRITICAL ERROR: File integrity verification failed. Potential tampering detected.");
            }

            byte[] decryptedBytes = cryptoUtils.decrypt(encryptedBytes);

            ByteArrayResource resource = new ByteArrayResource(decryptedBytes);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\"" + resume.getOriginalFileName() + "\"")
                    .contentType(MediaType.parseMediaType(resume.getMimeType()))
                    .contentLength(decryptedBytes.length)
                    .body(resource);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error securely retrieving the resume.");
        }
    }
}
