package com.rockskay.auth.repository;

import com.rockskay.auth.entity.Connection;
import com.rockskay.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConnectionRepository extends JpaRepository<Connection, Long> {

    Optional<Connection> findBySenderAndReceiver(User sender, User receiver);

    @Query("SELECT c FROM Connection c WHERE (c.sender = :user OR c.receiver = :user) AND c.status = 'ACCEPTED'")
    List<Connection> findAllAcceptedConnections(@Param("user") User user);

    @Query("SELECT c FROM Connection c WHERE c.receiver = :user AND c.status = 'PENDING'")
    List<Connection> findPendingRequests(@Param("user") User user);

    @Query("SELECT COUNT(c) FROM Connection c WHERE c.sender = :user AND c.status = 'ACCEPTED'")
    Long countFollowing(@Param("user") User user);

    @Query("SELECT COUNT(c) FROM Connection c WHERE c.receiver = :user AND c.status = 'ACCEPTED'")
    Long countFollowers(@Param("user") User user);

    @Query("SELECT c FROM Connection c WHERE (c.sender = :u1 AND c.receiver = :u2) OR (c.sender = :u2 AND c.receiver = :u1)")
    Optional<Connection> findAnyConnectionBetween(@Param("u1") User u1, @Param("u2") User u2);
}
