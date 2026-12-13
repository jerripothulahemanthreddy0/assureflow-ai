package com.assureflow.repository;

import com.assureflow.entity.AuditEvidence;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AuditEvidenceRepository extends JpaRepository<AuditEvidence, Long> {

    Optional<AuditEvidence> findBySourceKey(String sourceKey);

    @EntityGraph(attributePaths = "aiSystem")
    Optional<AuditEvidence> findWithAiSystemById(Long id);

    @EntityGraph(attributePaths = "aiSystem")
    List<AuditEvidence> findAllByOrderByCollectedAtDesc();

    @EntityGraph(attributePaths = "aiSystem")
    @Query("SELECT a FROM AuditEvidence a WHERE " +
           "(:evidenceType IS NULL OR UPPER(a.evidenceType) = UPPER(:evidenceType)) AND " +
           "(:status IS NULL OR UPPER(a.evidenceStatus) = UPPER(:status)) AND " +
           "(:repository IS NULL OR LOWER(CONCAT(a.repositoryOwner, '/', a.repositoryName)) LIKE LOWER(CONCAT('%', :repository, '%'))) " +
           "ORDER BY a.collectedAt DESC")
    List<AuditEvidence> searchEvidence(
            @Param("evidenceType") String evidenceType,
            @Param("repository") String repository,
            @Param("status") String status);

    @Query("SELECT a.evidenceType, COUNT(a) FROM AuditEvidence a GROUP BY a.evidenceType")
    List<Object[]> countGroupedByType();

    @Query("SELECT a.evidenceStatus, COUNT(a) FROM AuditEvidence a GROUP BY a.evidenceStatus")
    List<Object[]> countGroupedByStatus();
}
