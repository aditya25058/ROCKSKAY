package com.rockskay.auth.service;

import org.springframework.stereotype.Service;
import java.util.regex.Pattern;

@Service
public class PiiSanitizerService {

    // Regex patterns for sensitive data
    private static final Pattern PHONE_PATTERN = Pattern
            .compile("(?:\\+?\\d{1,3}[-.\\s]?)?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}\\b");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,6}");
    private static final Pattern URL_PATTERN = Pattern.compile(
            "https?://(www\\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)");
    private static final Pattern SSN_PATTERN = Pattern.compile("\\b\\d{3}-\\d{2}-\\d{4}\\b");

    // Simplistic address pattern - real world would use NLP like Stanford CoreNLP
    // or Apache OpenNLP
    // We remove words like Street, Ave, Blvd, Apt, etc.
    private static final Pattern ADDRESS_PATTERN = Pattern.compile(
            "\\b\\d{1,5}\\s+(?:[a-zA-Z]+\\s+){1,5}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Apt|Unit)\\b",
            Pattern.CASE_INSENSITIVE);

    /**
     * Sanitizes raw resume text by stripping out known PII patterns.
     * This ensures Data Minimization before dispatching to the LLM.
     */
    public String sanitizeMemoryBuffer(String rawText) {
        if (rawText == null || rawText.isEmpty()) {
            return rawText;
        }

        String safeText = rawText;
        safeText = EMAIL_PATTERN.matcher(safeText).replaceAll("[REDACTED_EMAIL]");
        safeText = PHONE_PATTERN.matcher(safeText).replaceAll("[REDACTED_PHONE]");
        safeText = URL_PATTERN.matcher(safeText).replaceAll("[REDACTED_URL]");
        safeText = SSN_PATTERN.matcher(safeText).replaceAll("[REDACTED_SSN]");
        safeText = ADDRESS_PATTERN.matcher(safeText).replaceAll("[REDACTED_ADDRESS]");

        return safeText;
    }
}
