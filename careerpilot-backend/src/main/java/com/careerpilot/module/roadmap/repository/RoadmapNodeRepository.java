package com.careerpilot.module.roadmap.repository;

import com.careerpilot.module.roadmap.entity.RoadmapNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoadmapNodeRepository extends JpaRepository<RoadmapNode, UUID> {
    Optional<RoadmapNode> findByIdAndRoadmapId(UUID id, UUID roadmapId);
}
