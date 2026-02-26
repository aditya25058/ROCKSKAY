package com.rockskay.auth.repository;

import com.rockskay.auth.entity.UserJobInteraction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserJobInteractionRepository extends JpaRepository<UserJobInteraction, Long> {
    List<UserJobInteraction> findByUser_Id(Long userId);

    List<UserJobInteraction> findByUser_IdAndJob_Id(Long userId, Long jobId);
}
