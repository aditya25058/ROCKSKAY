package com.rockskay.auth.service;

import com.rockskay.auth.dto.ResumeUploadResponseDto;
import com.rockskay.auth.dto.ResumeParsedDataDto;
import com.rockskay.auth.entity.Resume;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.ResumeRepository;
import com.rockskay.auth.util.CryptoUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final CryptoUtils cryptoUtils;
    private final ResumeParserService resumeParserService;
    private final GeminiAIService geminiAiService;

    // Layer 4: Secure Storage Location
    private static final String SECURE_STORAGE_DIR = "/var/lib/secure-resumes/";

    public ResumeService(ResumeRepository resumeRepository, CryptoUtils cryptoUtils,
            ResumeParserService resumeParserService, GeminiAIService geminiAiService) {
        this.resumeRepository = resumeRepository;
        this.cryptoUtils = cryptoUtils;
        this.resumeParserService = resumeParserService;
        this.geminiAiService = geminiAiService;

        // Ensure storage directory exists
        try {
            Path path = Paths.get(SECURE_STORAGE_DIR);
            if (!Files.exists(path)) {
                // In a real Linux environment running as root/service, this creates the
                // protected dir
                // For Windows testing, this creates C:\var\lib\secure-resumes\
                Files.createDirectories(path);
            }
        } catch (Exception e) {
            System.err.println("Could not create secure storage directory");
        }
    }

    // LAYER 1: Strict File Validation
    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        if (file.getSize() > 5 * 1024 * 1024) { // 5MB limit
            throw new IllegalArgumentException("File exceeds 5MB limit");
        }

        String mimeType = file.getContentType();
        if (mimeType == null || (!mimeType.equals("application/pdf") &&
                !mimeType.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document"))) {
            throw new IllegalArgumentException("Invalid file type. Only PDF and DOCX are allowed.");
        }

        // Note: Strict Magic Number validation would read the first bytes of
        // file.getBytes() here.
        // For PDF: %PDF- (25 50 44 46 2D)
        // For DOCX: PK (50 4B)
    }

    public ResumeUploadResponseDto uploadResume(User user, MultipartFile file) throws Exception {
        // Layer 1
        validateFile(file);

        // Phase 1: AI Precision Extraction & Consent Setup (Occurs before encryption)
        String sanitizedText = resumeParserService.extractAndSanitizeText(file);
        ResumeParsedDataDto parsedData = geminiAiService.parseResumeText(sanitizedText);

        byte[] fileBytes = file.getBytes();

        // Layer 2: Local Malware Scanning (Placeholder for ClamAV integration)
        // scanWithClamAv(fileBytes);

        // Layer 3: AES-256 File Encryption
        byte[] encryptedBytes = cryptoUtils.encrypt(fileBytes);

        // Layer 7: SHA-256 Integrity Hash
        String sha256Hash = cryptoUtils.calculateSHA256(encryptedBytes);

        // Save to disk
        String uniqueFileName = UUID.randomUUID().toString() + ".enc";
        String storagePath = SECURE_STORAGE_DIR + uniqueFileName;

        try (FileOutputStream fos = new FileOutputStream(new File(storagePath))) {
            fos.write(encryptedBytes);
        }

        // Save Metadata to DB
        Resume resume = Resume.builder()
                .user(user)
                .originalFileName(file.getOriginalFilename())
                .mimeType(file.getContentType())
                .storagePath(storagePath)
                .fileSize((long) encryptedBytes.length)
                .sha256Hash(sha256Hash)
                .uploadedAt(java.time.LocalDateTime.now())
                .build();

        resume = resumeRepository.save(resume);

        // Return both the saved ticket and the AI parsed fields for Frontend Consent UI
        return new ResumeUploadResponseDto(resume, parsedData);
    }

    public List<Resume> getUserResumes(Long userId) {
        return resumeRepository.findByUserId(userId);
    }
}
