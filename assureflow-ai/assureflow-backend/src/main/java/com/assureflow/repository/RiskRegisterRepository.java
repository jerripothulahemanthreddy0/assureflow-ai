package com.assureflow.repository;

import com.assureflow.entity.RiskRegisterItem;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RiskRegisterRepository extends JpaRepository<RiskRegisterItem, Long> {

    @EntityGraph(attributePaths = "aiSystem")
    List<RiskRegisterItem> findAllByOrderByUpdatedAtDesc();

    @EntityGraph(attributePaths = "aiSystem")
    Optional<RiskRegisterItem> findWithAiSystemById(Long id);

    @EntityGraph(attributePaths = "aiSystem")
    @Query("SELECT r FROM RiskRegisterItem r WHERE " +
           "(:query IS NULL OR LOWER(r.riskTitle) LIKE LOWER(CONCAT('%', :query, '%')) " +
           " OR LOWER(COALESCE(r.description, '')) LIKE LOWER(CONCAT('%', :query, '%')) " +
           " OR LOWER(r.owner) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:severity IS NULL OR UPPER(r.severity) = UPPER(:severity)) AND " +
           "(:status IS NULL OR UPPER(r.status) = UPPER(:status)) AND " +
           "(:riskCategory IS NULL OR UPPER(r.riskCategory) = UPPER(:riskCategory)) " +
           "ORDER BY r.updatedAt DESC")
    List<RiskRegisterItem> searchRisks(
            @Param("query") String query,
            @Param("severity") String severity,
            @Param("status") String status,
            @Param("riskCategory") String riskCategory);
}
