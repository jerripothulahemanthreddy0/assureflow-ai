package com.careerpilot.module.roadmap.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CareerRoadmapDto {
    private UUID id;
    private UUID userId;
    private String targetRole;
    private String description;
    private int completionPercentage;
    private int completedNodes;
    private int totalNodes;
    private List<RoadmapNodeDto> nodes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
