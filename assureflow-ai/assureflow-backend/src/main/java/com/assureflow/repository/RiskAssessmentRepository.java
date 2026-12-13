package com.assureflow.repository;

import com.assureflow.entity.RiskAssessment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RiskAssessmentRepository extends JpaRepository<RiskAssessment, Long> {

    @EntityGraph(attributePaths = "aiSystem")
    List<RiskAssessment> findAllByOrderByAssessedAtDesc();

    @EntityGraph(attributePaths = "aiSystem")
    List<RiskAssessment> findByAiSystemIdOrderByAssessedAtDesc(Long aiSystemId);

    @EntityGraph(attributePaths = "aiSystem")
    Optional<RiskAssessment> findWithAiSystemById(Long id);

    Optional<RiskAssessment> findTopByOrderByAssessedAtDesc();
}
