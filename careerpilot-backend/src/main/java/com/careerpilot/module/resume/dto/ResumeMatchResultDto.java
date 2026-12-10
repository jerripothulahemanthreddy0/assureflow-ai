package com.careerpilot.module.resume.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeMatchResultDto {
    private int overallScore; // 0-100
    private double skillsMatchPercentage;
    private int matchedSkillCount;
    private int totalRequiredSkillCount;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private List<String> detectedKeywords;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<String> actionableRecommendations;
    private String roleAlignment; // HIGH, MODERATE, LOW
}
