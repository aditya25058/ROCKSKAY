package com.rockskay.auth.repository;

import com.rockskay.auth.entity.Profile;
import com.rockskay.auth.entity.ProfileView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProfileViewRepository extends JpaRepository<ProfileView, Long> {
    Long countByProfile(Profile profile);

    @Query("SELECT pv FROM ProfileView pv WHERE pv.profile = :profile ORDER BY pv.viewedAt DESC")
    List<ProfileView> findRecentViewers(@Param("profile") Profile profile);
}
