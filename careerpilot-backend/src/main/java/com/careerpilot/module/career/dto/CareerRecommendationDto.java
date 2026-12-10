package com.careerpilot.module.career.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CareerRecommendationDto {
    private String roleTitle;
    private int matchScore;
    private List<String> matchedSkills;
    private List<String> skillsToAcquire;
    private String salaryBenchmark;
    private String growthOutlook;
    private List<String> recommendedActionSteps;
}
