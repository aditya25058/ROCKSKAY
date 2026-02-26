package com.rockskay.auth.service;

import com.rockskay.auth.entity.*;
import com.rockskay.auth.repository.ConnectionRepository;
import com.rockskay.auth.repository.ProfilePrivacyRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class PrivacyService {

    private final ConnectionRepository connectionRepository;
    private final ProfilePrivacyRepository profilePrivacyRepository;

    public PrivacyService(ConnectionRepository connectionRepository,
            ProfilePrivacyRepository profilePrivacyRepository) {
        this.connectionRepository = connectionRepository;
        this.profilePrivacyRepository = profilePrivacyRepository;
    }

    public boolean canViewField(Profile profile, User viewer, ProfileField field) {
        // Owner can always view their own fields
        if (viewer != null && profile.getUser().getId().equals(viewer.getId())) {
            return true;
        }

        // Get visibility setting for the field
        Profile.PrivacySetting visibility = getVisibilityForField(profile, field);

        if (visibility == Profile.PrivacySetting.PUBLIC) {
            return true;
        }

        if (visibility == Profile.PrivacySetting.CONNECTIONS_ONLY) {
            if (viewer == null)
                return false;
            return isConnected(profile.getUser(), viewer);
        }

        // Must be PRIVATE
        return false;
    }

    private Profile.PrivacySetting getVisibilityForField(Profile profile, ProfileField field) {
        return profilePrivacyRepository.findByProfileAndField(profile, field)
                .map(ProfilePrivacy::getVisibility)
                .orElse(getDefaultVisibility(field));
    }

    private Profile.PrivacySetting getDefaultVisibility(ProfileField field) {
        // Default settings if none specified
        switch (field) {
            case BIO:
            case HEADLINE:
            case CURRENT_ORG:
            case LOCATION:
                return Profile.PrivacySetting.PUBLIC;
            case EXPERIENCE:
            case EDUCATION:
            case SKILLS:
            case CONTACT_INFO:
                return Profile.PrivacySetting.CONNECTIONS_ONLY;
            default:
                return Profile.PrivacySetting.PRIVATE;
        }
    }

    private boolean isConnected(User u1, User u2) {
        Optional<Connection> connection = connectionRepository.findAnyConnectionBetween(u1, u2);
        return connection.isPresent() && connection.get().getStatus() == ConnectionStatus.ACCEPTED;
    }
}
