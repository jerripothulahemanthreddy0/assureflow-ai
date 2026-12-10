package com.careerpilot.module.interview.repository;

import com.careerpilot.module.interview.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, UUID> {
    List<Interview> findByUserIdOrderByScheduledTimeAsc(UUID userId);
    List<Interview> findByUserIdAndScheduledTimeAfterOrderByScheduledTimeAsc(UUID userId, LocalDateTime time);
    List<Interview> findByApplicationIdOrderByScheduledTimeAsc(UUID applicationId);
    Optional<Interview> findByIdAndUserId(UUID id, UUID userId);
    long countByUserId(UUID userId);
}
