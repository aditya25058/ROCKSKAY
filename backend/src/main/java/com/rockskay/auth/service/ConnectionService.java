package com.rockskay.auth.service;

import com.rockskay.auth.dto.ProfileDto;
import com.rockskay.auth.entity.*;
import com.rockskay.auth.repository.ConnectionRepository;
import com.rockskay.auth.repository.ProfileRepository;
import com.rockskay.auth.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ConnectionService {

    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final ProfileService profileService;

    public ConnectionService(ConnectionRepository connectionRepository, UserRepository userRepository,
            ProfileRepository profileRepository, ProfileService profileService) {
        this.connectionRepository = connectionRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.profileService = profileService;
    }

    @Transactional
    public Connection sendRequest(Long senderId, Long receiverId) {
        if (senderId.equals(receiverId)) {
            throw new RuntimeException("Cannot connect with yourself");
        }

        User sender = userRepository.findById(senderId).orElseThrow();
        User receiver = userRepository.findById(receiverId).orElseThrow();

        if (connectionRepository.findAnyConnectionBetween(sender, receiver).isPresent()) {
            throw new RuntimeException("Connection request already exists or established");
        }

        Connection connection = new Connection();
        connection.setSender(sender);
        connection.setReceiver(receiver);
        connection.setStatus(ConnectionStatus.PENDING);

        return connectionRepository.save(connection);
    }

    @Transactional
    public Connection acceptRequest(Long requestId, Long userId) {
        Connection connection = connectionRepository.findById(requestId).orElseThrow();
        if (!connection.getReceiver().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to accept this request");
        }

        connection.setStatus(ConnectionStatus.ACCEPTED);
        return connectionRepository.save(connection);
    }

    public List<ProfileDto> getPendingRequests(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return connectionRepository.findPendingRequests(user).stream()
                .map(c -> {
                    ProfileDto dto = profileService.getProfileDto(c.getSender().getId(), userId);
                    dto.setStatus(c.getId().toString()); // Reuse status field to pass request ID for easier frontend
                                                         // handling
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public List<ProfileDto> getSuggestions(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        Profile profile = profileRepository.findById(userId).orElseThrow();

        List<User> allUsers = userRepository.findAll();

        // Exclude current user and already connected/pending users
        return allUsers.stream()
                .filter(u -> !u.getId().equals(userId))
                .filter(u -> connectionRepository.findAnyConnectionBetween(user, u).isEmpty())
                .map(u -> profileService.getProfileDto(u.getId(), userId))
                .sorted((p1, p2) -> {
                    int score1 = calculateRelevance(p1, profile);
                    int score2 = calculateRelevance(p2, profile);
                    return Integer.compare(score2, score1);
                })
                .limit(10)
                .collect(Collectors.toList());
    }

    public List<ProfileDto> getMyNetwork(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return connectionRepository.findAllAcceptedConnections(user).stream()
                .map(c -> {
                    User other = c.getSender().getId().equals(userId) ? c.getReceiver() : c.getSender();
                    return profileService.getProfileDto(other.getId(), userId);
                })
                .collect(Collectors.toList());
    }

    public List<ProfileDto> getMutualConnections(Long userId, Long otherId) {
        User user = userRepository.findById(userId).orElseThrow();
        User other = userRepository.findById(otherId).orElseThrow();

        List<User> userFriends = connectionRepository.findAllAcceptedConnections(user).stream()
                .map(c -> c.getSender().getId().equals(userId) ? c.getReceiver() : c.getSender())
                .collect(Collectors.toList());

        List<User> otherFriends = connectionRepository.findAllAcceptedConnections(other).stream()
                .map(c -> c.getSender().getId().equals(otherId) ? c.getReceiver() : c.getSender())
                .collect(Collectors.toList());

        return userFriends.stream()
                .filter(uf -> otherFriends.stream().anyMatch(of -> of.getId().equals(uf.getId())))
                .map(u -> profileService.getProfileDto(u.getId(), userId))
                .collect(Collectors.toList());
    }

    private int calculateRelevance(ProfileDto other, Profile me) {
        int score = 0;
        if (me.getCity() != null && me.getCity().equalsIgnoreCase(other.getCity()))
            score += 5;
        if (me.getCountry() != null && me.getCountry().equalsIgnoreCase(other.getCountry()))
            score += 2;
        if (me.getCurrentOrg() != null && me.getCurrentOrg().equalsIgnoreCase(other.getCurrentOrg()))
            score += 10;

        // Simple education match
        if (me.getEducation() != null && other.getEducation() != null) {
            for (String edu : other.getEducation()) {
                if (me.getEducation().toLowerCase().contains(edu.toLowerCase())) {
                    score += 8;
                    break;
                }
            }
        }
        return score;
    }
}
