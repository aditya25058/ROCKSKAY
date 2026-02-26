package com.rockskay.auth.client;

import com.rockskay.auth.entity.Job;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class LinkedInJobClient {

    @Value("${rapidapi.key}")
    private String apiKey;

    @Value("${rapidapi.host}")
    private String apiHost;

    private final RestTemplate restTemplate = new RestTemplate();

    public List<Job> searchJobs(String keyword, String location) {
        if ("YOUR_RAPIDAPI_KEY_HERE".equals(apiKey)) {
            return new ArrayList<>(); // Return empty if not configured
        }

        // Fresh LinkedIn Scraper API uses GET with query params
        String url = String.format("https://%s/api/v1/job/search?title=%s&location=%s&limit=10", apiHost, keyword,
                location);

        HttpHeaders headers = new HttpHeaders();
        headers.set("X-RapidAPI-Key", apiKey);
        headers.set("X-RapidAPI-Host", apiHost);

        HttpEntity<String> entity = new HttpEntity<>(headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    entity,
                    new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {
                    });

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Object data = response.getBody().get("data");
                if (data instanceof List) {
                    return mapToInternalJobs((List<Map<String, Object>>) data);
                }
            }
        } catch (Exception e) {
            System.err.println("Error calling Fresh LinkedIn API: " + e.getMessage());
        }

        return new ArrayList<>();
    }

    private List<Job> mapToInternalJobs(List<Map<String, Object>> externalJobs) {
        List<Job> jobs = new ArrayList<>();
        for (Map<String, Object> ext : externalJobs) {
            Job job = new Job();
            // Fresh LinkedIn Scraper mapping
            job.setTitle((String) ext.get("job_title"));
            job.setCompany((String) ext.get("company_name"));
            job.setLocation((String) ext.get("location"));
            job.setSalary(ext.get("salary_range") != null ? (String) ext.get("salary_range") : "Competitive");
            job.setDescription((String) ext.get("job_description"));
            jobs.add(job);
        }
        return jobs;
    }
}
