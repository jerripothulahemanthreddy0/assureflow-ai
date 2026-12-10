package com.careerpilot.module.analytics.dto;

import com.careerpilot.module.application.entity.ApplicationStatus;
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
public class DashboardMetricsResponse {

    private long totalApplications;
    private long totalInterviews;
    private long totalOffers;
    private long totalRejected;
    private int profileReadiness;
    private double interviewConversionRate;
    private double offerConversionRate;

    private Map<ApplicationStatus, Long> statusDistribution;
    private List<SkillFrequencyDto> topMissingSkills;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillFrequencyDto {
        private String skill;
        private long count;
    }
}
