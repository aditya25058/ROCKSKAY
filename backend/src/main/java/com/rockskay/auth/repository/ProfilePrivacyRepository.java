package com.rockskay.auth.repository;

import com.rockskay.auth.entity.Profile;
import com.rockskay.auth.entity.ProfilePrivacy;
import com.rockskay.auth.entity.ProfileField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProfilePrivacyRepository extends JpaRepository<ProfilePrivacy, Long> {
    List<ProfilePrivacy> findByProfile(Profile profile);

    Optional<ProfilePrivacy> findByProfileAndField(Profile profile, ProfileField field);
}
