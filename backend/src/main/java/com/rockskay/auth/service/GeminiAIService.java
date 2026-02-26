package com.rockskay.auth.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rockskay.auth.dto.ResumeParsedDataDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiAIService {

    @Value("${gemini.api.key:}") // Provide an empty string as default if not found, or a placeholder key
    private String geminiApiKey;

    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=";
    private final ObjectMapper objectMapper;

    public GeminiAIService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @SuppressWarnings("unchecked")
    public ResumeParsedDataDto parseResumeText(String sanitizedText) throws Exception {
        if (geminiApiKey == null || geminiApiKey.isEmpty()) {
            System.err.println("WARNING: Gemini API Key is missing. Falling back to mock Empty Parsing.");
            ResumeParsedDataDto errorDto = new ResumeParsedDataDto();
            errorDto.setError("Gemini API Key is missing in server configuration.");
            return errorDto;
        }

        String prompt = "You are a precise, strict Resume Parsing AI. " +
                "Extract the following information from the provided resume text. " +
                "You must return ONLY a valid JSON object matching this exact schema: \n" +
                "{ \n" +
                "  \"fullName\": \"string\", \n" +
                "  \"summary\": \"string\", \n" +
                "  \"skills\": [\"string\"], \n" +
                "  \"yearsOfExperience\": number, \n" +
                "  \"recentJobTitles\": [\"string\"], \n" +
                "  \"domains\": [\"string\"], \n" +
                "  \"experience\": [ { \"title\": \"string\", \"company\": \"string\", \"startMonth\": \"string\", \"startYear\": \"string\", \"endMonth\": \"string\", \"endYear\": \"string\", \"description\": \"string\", \"isCurrentlyWorking\": boolean, \"logo\": \"string\" } ], \n"
                +
                "  \"education\": [ { \"institution\": \"string\", \"degree\": \"string\", \"fieldOfStudy\": \"string\", \"startYear\": \"string\", \"endYear\": \"string\", \"description\": \"string\", \"logo\": \"string\" } ], \n"
                +
                "  \"customSections\": [ { \"sectionTitle\": \"string\", \"items\": [\"string\"] } ] \n"
                +
                "}\n" +
                "CRITICAL INSTRUCTIONS:\n" +
                "1. If a professional summary is not explicitly provided in the text, synthesize a brief, professional summary (2-3 sentences) based on the overall content.\n"
                +
                "2. Calculate `yearsOfExperience` accurately by summing up the total duration of all jobs. If there is no experience on the resume, you MUST set `yearsOfExperience` to exactly 0. Do not invent experience.\n"
                +
                "3. If there is no professional experience, return `null` for the `experience` field instead of an empty array or an empty object. Same for `education`.\n"
                +
                "4. If there are any other distinct sections in the resume (e.g. Projects, Certifications, Publications, Hobbies, Volunteer Work, Awards, Languages), extract them into `customSections`. Format the content of those sections into an array of readable strings in `items`. Return `[]` if none exist.\n"
                +
                "4. Extract the full name of the candidate into `fullName`.\n"
                +
                "5. STRICT RULE: Do NOT put Projects, Certifications, or Academic Assignments into the `experience` array. The `experience` array is EXCLUSIVELY for actual paid jobs or formal internships. All other projects MUST go into `customSections`.\n"
                +
                "6. If information is missing for other fields, return null for that field. Format dates clearly (e.g. 'January', '2020'). Do not invent skills.\n"
                +
                "7. Do not include markdown formatting like ```json in your response, just the raw JSON object.\n"
                +
                "8. CRITICAL: Ensure your output is STRICTLY valid standard JSON. Pay very close attention to commas separating field declarations and items inside arrays (e.g., [\"A\", \"B\", \"C\"]). Missing commas will crash the system.\n\n"
                +
                "9. LOGO SYNTHESIS: For each entry in `experience` and `education`, synthesize a `logo` URL using Clearbit Logo API: `https://logo.clearbit.com/[domain]`. Guess the company/institution domain based on their name (e.g., Google -> google.com, Stanford -> stanford.edu). If you cannot guess a domain, set `logo` to null.\n\n"
                +
                "RESUME TEXT:\n" + sanitizedText;

        Map<String, Object> partsNode = new HashMap<>();
        partsNode.put("text", prompt);

        Map<String, Object> contentsNode = new HashMap<>();
        contentsNode.put("parts", List.of(partsNode));

        Map<String, Object> requestBodyMap = new HashMap<>();
        requestBodyMap.put("contents", List.of(contentsNode));

        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("responseMimeType", "application/json");
        requestBodyMap.put("generationConfig", generationConfig);

        String requestBody = objectMapper.writeValueAsString(requestBodyMap);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(GEMINI_API_URL + geminiApiKey))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        HttpClient client = HttpClient.newHttpClient();
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        // Improved Upstream Error Handling
        com.fasterxml.jackson.databind.JsonNode root = objectMapper.readTree(response.body());

        if (response.statusCode() != 200) {
            String errorMessage = root.has("error") ? root.path("error").path("message").asText()
                    : "HTTP Error " + response.statusCode();
            System.err.println("Gemini HTTP Error (" + response.statusCode() + "): " + response.body());

            ResumeParsedDataDto errorDto = new ResumeParsedDataDto();
            errorDto.setError("AI Parsing failed: " + errorMessage);
            return errorDto;
        }

        if (root.has("error")) {
            String msg = root.path("error").path("message").asText();
            ResumeParsedDataDto errorDto = new ResumeParsedDataDto();
            errorDto.setError("AI Parsing error: " + msg);
            return errorDto;
        }

        if (!root.has("candidates")) {
            ResumeParsedDataDto errorDto = new ResumeParsedDataDto();
            errorDto.setError("Invalid Gemini response structure: missing candidates.");
            return errorDto;
        }

        List<Map<String, Object>> candidates = objectMapper.convertValue(root.get("candidates"), List.class);
        if (candidates == null || candidates.isEmpty()) {
            ResumeParsedDataDto errorDto = new ResumeParsedDataDto();
            errorDto.setError("No parsing candidates returned from AI.");
            return errorDto;
        }

        Map<String, Object> firstCandidate = candidates.get(0);
        Map<String, Object> contentNode = (Map<String, Object>) firstCandidate.get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) contentNode.get("parts");
        String extractedJsonText = (String) parts.get(0).get("text");

        // Clean up markdown markers if Gemini ignores the mime_type instruction
        extractedJsonText = extractedJsonText.replace("```json", "").replace("```", "").trim();

        System.out.println("GEMINI EXTRACTED JSON: " + extractedJsonText);

        return objectMapper.readValue(extractedJsonText, ResumeParsedDataDto.class);
    }
}
