package com.careerpilot.module.application.repository;

import com.careerpilot.module.application.entity.ApplicationStatus;
import com.careerpilot.module.application.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, UUID> {

    List<JobApplication> findByUserIdOrderByAppliedDateDesc(UUID userId);

    List<JobApplication> findByUserIdAndStatusOrderByAppliedDateDesc(UUID userId, ApplicationStatus status);

    Optional<JobApplication> findByIdAndUserId(UUID id, UUID userId);

    long countByUserId(UUID userId);

    long countByUserIdAndStatus(UUID userId, ApplicationStatus status);

    @Query("SELECT a FROM JobApplication a JOIN a.job j WHERE a.user.id = :userId AND " +
           "(LOWER(j.companyName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(j.title) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<JobApplication> searchApplications(@Param("userId") UUID userId, @Param("query") String query);
}
