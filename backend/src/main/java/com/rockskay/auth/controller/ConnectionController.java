package com.rockskay.auth.controller;

import com.rockskay.auth.dto.ProfileDto;
import com.rockskay.auth.entity.Connection;
import com.rockskay.auth.entity.User;
import com.rockskay.auth.repository.UserRepository;
import com.rockskay.auth.service.ConnectionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionService connectionService;
    private final UserRepository userRepository;

    public ConnectionController(ConnectionService connectionService, UserRepository userRepository) {
        this.connectionService = connectionService;
        this.userRepository = userRepository;
    }

    @PostMapping("/request/{userId}")
    public ResponseEntity<Connection> sendRequest(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long userId) {
        User sender = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(connectionService.sendRequest(sender.getId(), userId));
    }

    @PostMapping("/accept/{requestId}")
    public ResponseEntity<Connection> acceptRequest(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long requestId) {
        User receiver = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(connectionService.acceptRequest(requestId, receiver.getId()));
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<ProfileDto>> getSuggestions(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(connectionService.getSuggestions(user.getId()));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<ProfileDto>> getPending(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(connectionService.getPendingRequests(user.getId()));
    }

    @GetMapping
    public ResponseEntity<List<ProfileDto>> getMyNetwork(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(connectionService.getMyNetwork(user.getId()));
    }

    @GetMapping("/mutual/{otherId}")
    public ResponseEntity<List<ProfileDto>> getMutualConnections(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long otherId) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(connectionService.getMutualConnections(user.getId(), otherId));
    }
}
