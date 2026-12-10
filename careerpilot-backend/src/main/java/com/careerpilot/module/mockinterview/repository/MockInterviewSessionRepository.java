package com.careerpilot.module.mockinterview.repository;

import com.careerpilot.module.mockinterview.entity.MockInterviewSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MockInterviewSessionRepository extends JpaRepository<MockInterviewSession, UUID> {
    List<MockInterviewSession> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<MockInterviewSession> findByIdAndUserId(UUID id, UUID userId);
}
