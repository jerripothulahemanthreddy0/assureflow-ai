package com.careerpilot.module.hrinterview.repository;

import com.careerpilot.module.hrinterview.entity.HrInterviewEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface HrInterviewEvaluationRepository extends JpaRepository<HrInterviewEvaluation, UUID> {

    List<HrInterviewEvaluation> findByInterviewId(UUID interviewId);

    boolean existsByInterviewId(UUID interviewId);
}