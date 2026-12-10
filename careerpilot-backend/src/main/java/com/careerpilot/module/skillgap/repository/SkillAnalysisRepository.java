package com.careerpilot.module.skillgap.repository;

import com.careerpilot.module.skillgap.entity.SkillAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SkillAnalysisRepository extends JpaRepository<SkillAnalysis, UUID> {
    List<SkillAnalysis> findByUserIdOrderByAnalyzedAtDesc(UUID userId);
    Optional<SkillAnalysis> findByIdAndUserId(UUID id, UUID userId);
    Optional<SkillAnalysis> findTopByUserIdAndApplicationIdOrderByAnalyzedAtDesc(UUID userId, UUID applicationId);
}
