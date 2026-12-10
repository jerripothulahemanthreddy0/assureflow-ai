package com.careerpilot.module.roadmap.service;

import com.careerpilot.module.roadmap.dto.CareerRoadmapDto;

import java.util.UUID;

public interface RoadmapService {
    CareerRoadmapDto getUserRoadmap(UUID userId);
    CareerRoadmapDto generateRoadmap(UUID userId, String targetRole);
    CareerRoadmapDto updateNodeStatus(UUID userId, UUID roadmapId, UUID nodeId, String newStatus);
}
