package com.careerpilot.module.skillgap.dto;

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
public class SkillGapReportResponse {
    private UUID id;
    private UUID applicationId;
    private String jobTitle;
    private String companyName;
    private double matchPercentage;
    private int matchedCount;
    private int totalRequiredCount;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private List<String> totalExtractedSkills;
    private LocalDateTime analyzedAt;
}
