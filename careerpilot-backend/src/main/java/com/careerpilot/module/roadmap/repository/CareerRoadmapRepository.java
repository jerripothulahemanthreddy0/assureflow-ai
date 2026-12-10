package com.careerpilot.module.roadmap.repository;

import com.careerpilot.module.roadmap.entity.CareerRoadmap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CareerRoadmapRepository extends JpaRepository<CareerRoadmap, UUID> {
    List<CareerRoadmap> findByUserIdOrderByUpdatedAtDesc(UUID userId);
    Optional<CareerRoadmap> findFirstByUserIdOrderByUpdatedAtDesc(UUID userId);
    Optional<CareerRoadmap> findByIdAndUserId(UUID id, UUID userId);
}
