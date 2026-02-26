package com.rockskay.auth.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class ResumeParserService {

    private final PiiSanitizerService piiSanitizerService;

    public ResumeParserService(PiiSanitizerService piiSanitizerService) {
        this.piiSanitizerService = piiSanitizerService;
    }

    /**
     * Securely extracts text from a resume file entirely in memory.
     * It then immediately sanitizes the text to remove PII.
     */
    public String extractAndSanitizeText(MultipartFile file) throws IOException {
        String mimeType = file.getContentType();
        String rawText = "";

        if ("application/pdf".equalsIgnoreCase(mimeType)) {
            rawText = extractTextFromPdf(file.getBytes());
        } else if ("application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                .equalsIgnoreCase(mimeType)) {
            // Placeholder: Typically uses Apache POI or Tika Parsers for DOCX.
            // For MVP strictness, we'll gracefully advise AI it's a DOCX if we don't have
            // POI loaded.
            rawText = "[DOCX Parsing requires Apache POI expansion. Extracting minimal metadata...]\nFilename: "
                    + file.getOriginalFilename();
        } else {
            throw new IllegalArgumentException("Unsupported file type for parsing.");
        }

        System.out.println("PARSER: Raw text length: " + rawText.length());

        // Zero-Trust: Immediately strip PII before returning the buffer
        String sanitized = piiSanitizerService.sanitizeMemoryBuffer(rawText);
        System.out.println("PARSER: Sanitized text length: " + sanitized.length());
        return sanitized;
    }

    private String extractTextFromPdf(byte[] pdfBytes) throws IOException {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            PDFTextStripper pdfStripper = new PDFTextStripper();
            return pdfStripper.getText(document);
        }
    }
}
