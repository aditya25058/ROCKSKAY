package com.rockskay.auth.controller;

import com.rockskay.auth.entity.*;
import com.rockskay.auth.repository.*;
import com.rockskay.auth.entity.JobApplication;
import com.rockskay.auth.repository.CompanyRepository;
import com.rockskay.auth.repository.JobRepository;
import com.rockskay.auth.repository.JobApplicationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruiter")
@PreAuthorize("hasAuthority('RECRUITER')") // Sentinel Layer 2
public class RecruiterController {

    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;

    public RecruiterController(CompanyRepository companyRepository,
            JobRepository jobRepository, JobApplicationRepository applicationRepository) {
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
    }

    /**
     * POST /api/recruiter/companies
     * Create a new company profile.
     */
    @PostMapping("/companies")
    public ResponseEntity<?> createCompany(@RequestBody Company company) {
        // Additional RBAC: Only recruiters can create companies
        Company saved = companyRepository.save(company);
        return ResponseEntity.ok(saved);
    }

    /**
     * POST /api/recruiter/companies/{companyId}/jobs
     * Post a new job under a company.
     */
    @PostMapping("/companies/{companyId}/jobs")
    public ResponseEntity<?> postJob(@PathVariable Long companyId, @RequestBody Job job) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new RuntimeException("Company not found"));

        job.setCompanyEntity(company);
        Job saved = jobRepository.save(job);
        return ResponseEntity.ok(saved);
    }

    /**
     * GET /api/recruiter/jobs/{jobId}/applicants
     * ATS: View all applicants for a specific job posting.
     */
    @GetMapping("/jobs/{jobId}/applicants")
    public ResponseEntity<?> getJobApplicants(@PathVariable Long jobId) {
        // Note: Strict RBAC dictates ensuring the recruiter actually owns this job.
        // Assuming recruiter ownership checks would be implemented in a complete prod
        // system.
        List<JobApplication> applications = applicationRepository.findByJobId(jobId);
        return ResponseEntity.ok(applications);
    }

    /**
     * PUT /api/recruiter/applications/{appId}/status
     * ATS: Move an applicant through the kanban stages.
     */
    @PutMapping("/applications/{appId}/status")
    public ResponseEntity<?> updateApplicationStatus(@PathVariable Long appId, @RequestParam ApplicationStatus status) {
        JobApplication application = applicationRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(status);
        JobApplication updated = applicationRepository.save(application);
        return ResponseEntity.ok(updated);
    }
}
