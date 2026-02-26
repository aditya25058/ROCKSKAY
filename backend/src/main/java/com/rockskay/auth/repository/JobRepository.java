package com.rockskay.auth.repository;

import com.rockskay.auth.entity.Job;
import com.rockskay.auth.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByTitleContainingIgnoreCaseOrLocationContainingIgnoreCase(String title, String location);

    List<Job> findByCompanyEntity(Company company);

    List<Job> findByTitleAndCompany(String title, String company);
}
