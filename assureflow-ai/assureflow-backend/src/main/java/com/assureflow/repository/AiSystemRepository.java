package com.assureflow.repository;

import com.assureflow.entity.AiSystem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiSystemRepository extends JpaRepository<AiSystem, Long> {

    List<AiSystem> findAllByOrderByUpdatedAtDesc();

    @Query("SELECT a FROM AiSystem a WHERE " +
           "(:query IS NULL OR LOWER(a.systemName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           " OR LOWER(a.provider) LIKE LOWER(CONCAT('%', :query, '%')) " +
           " OR LOWER(a.businessOwner) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:riskCategory IS NULL OR LOWER(a.riskCategory) = LOWER(:riskCategory)) " +
           "ORDER BY a.updatedAt DESC")
    List<AiSystem> searchSystems(@Param("query") String query,
                                 @Param("riskCategory") String riskCategory);
}
