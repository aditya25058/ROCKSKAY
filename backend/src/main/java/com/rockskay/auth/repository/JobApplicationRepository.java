package com.rockskay.auth.repository;

import com.rockskay.auth.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByJobId(Long jobId);

    List<JobApplication> findByApplicantId(Long applicantId);

    Optional<JobApplication> findByApplicantIdAndJobId(Long applicantId, Long jobId);
}
