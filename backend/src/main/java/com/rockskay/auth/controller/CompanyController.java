package com.rockskay.auth.controller;

import com.rockskay.auth.entity.Company;
import com.rockskay.auth.entity.Job;
import com.rockskay.auth.repository.CompanyRepository;
import com.rockskay.auth.repository.JobRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;

    public CompanyController(CompanyRepository companyRepository, JobRepository jobRepository) {
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
    }

    @GetMapping
    public List<Company> getAllCompanies() {
        return companyRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Company> getCompanyById(@PathVariable Long id) {
        return companyRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/jobs")
    public ResponseEntity<List<Job>> getCompanyJobs(@PathVariable Long id) {
        return companyRepository.findById(id)
                .map(company -> {
                    List<Job> jobs = jobRepository.findByCompanyEntity(company);
                    return ResponseEntity.ok(jobs);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/lookup")
    public ResponseEntity<Long> lookupByCompanyName(@RequestParam String name) {
        return companyRepository.findByNameIgnoreCase(name)
                .map(Company::getId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
