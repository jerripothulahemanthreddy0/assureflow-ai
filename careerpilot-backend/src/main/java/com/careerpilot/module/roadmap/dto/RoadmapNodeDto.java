package com.careerpilot.module.roadmap.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoadmapNodeDto {
    private UUID id;
    private String skillName;
    private String category;
    private String status;
    private int orderIndex;
    private int estimatedWeeks;
    private String prerequisiteSkills;
    private String recommendedProject;
}
