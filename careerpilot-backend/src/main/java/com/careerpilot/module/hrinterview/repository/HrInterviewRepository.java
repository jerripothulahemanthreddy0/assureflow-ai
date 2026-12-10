package com.careerpilot.module.hrinterview.repository;

import com.careerpilot.module.hrinterview.entity.HrInterview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface HrInterviewRepository extends JpaRepository<HrInterview, UUID> {

    List<HrInterview> findByCandidateUserIdOrderByScheduledAtDesc(UUID candidateUserId);

    List<HrInterview> findByRecruiterUserIdOrderByScheduledAtDesc(UUID recruiterUserId);

    Optional<HrInterview> findByIdAndCandidateUserId(UUID id, UUID candidateUserId);

    Optional<HrInterview> findByIdAndRecruiterUserId(UUID id, UUID recruiterUserId);
}