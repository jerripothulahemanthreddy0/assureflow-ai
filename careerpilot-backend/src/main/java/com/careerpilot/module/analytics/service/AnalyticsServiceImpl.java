package com.careerpilot.module.analytics.service;

import com.careerpilot.module.analytics.dto.DashboardMetricsResponse;
import com.careerpilot.module.application.entity.ApplicationStatus;
import com.careerpilot.module.application.repository.JobApplicationRepository;
import com.careerpilot.module.interview.repository.InterviewRepository;
import com.careerpilot.module.skillgap.entity.SkillAnalysis;
import com.careerpilot.module.skillgap.repository.SkillAnalysisRepository;
import com.careerpilot.module.user.entity.User;
import com.careerpilot.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsServiceImpl implements AnalyticsService {

    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final SkillAnalysisRepository analysisRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardMetricsResponse getDashboardMetrics(UUID userId) {
        long totalApps = applicationRepository.countByUserId(userId);
        long interviewsCount = interviewRepository.countByUserId(userId);
        long offersCount = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.OFFER);
        long rejectedCount = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED);

        // Status distribution map
        Map<ApplicationStatus, Long> statusMap = new EnumMap<>(ApplicationStatus.class);
        for (ApplicationStatus status : ApplicationStatus.values()) {
            statusMap.put(status, applicationRepository.countByUserIdAndStatus(userId, status));
        }

        // Conversion rates
        double interviewConversion = totalApps > 0
                ? Math.round((interviewsCount * 100.0 / totalApps) * 10.0) / 10.0
                : 0.0;

        double offerConversion = totalApps > 0
                ? Math.round((offersCount * 100.0 / totalApps) * 10.0) / 10.0
                : 0.0;

        // Profile readiness score (0-100%)
        int readiness = calculateProfileReadiness(userId);

        // Frequently missing skills across all job analyses
        List<SkillAnalysis> analyses = analysisRepository.findByUserIdOrderByAnalyzedAtDesc(userId);
        Map<String, Long> missingCount = analyses.stream()
                .filter(a -> a.getMissingSkills() != null)
                .flatMap(a -> a.getMissingSkills().stream())
                .collect(Collectors.groupingBy(s -> s, Collectors.counting()));

        List<DashboardMetricsResponse.SkillFrequencyDto> topMissing = missingCount.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(8)
                .map(e -> DashboardMetricsResponse.SkillFrequencyDto.builder()
                        .skill(e.getKey())
                        .count(e.getValue())
                        .build())
                .collect(Collectors.toList());

        return DashboardMetricsResponse.builder()
                .totalApplications(totalApps)
                .totalInterviews(interviewsCount)
                .totalOffers(offersCount)
                .totalRejected(rejectedCount)
                .profileReadiness(readiness)
                .interviewConversionRate(interviewConversion)
                .offerConversionRate(offerConversion)
                .statusDistribution(statusMap)
                .topMissingSkills(topMissing)
                .build();
    }

    private int calculateProfileReadiness(UUID userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) return 0;

        User user = userOpt.get();
        int score = 20; // baseline for created account

        if (user.getFullName() != null && !user.getFullName().isBlank()) score += 15;
        if (user.getHeadline() != null && !user.getHeadline().isBlank()) score += 15;
        if (user.getPhone() != null && !user.getPhone().isBlank()) score += 10;

        int skillCount = user.getSkills() != null ? user.getSkills().size() : 0;
        if (skillCount >= 10) {
            score += 40;
        } else if (skillCount >= 5) {
            score += 30;
        } else if (skillCount >= 1) {
            score += 15;
        }

        return Math.min(score, 100);
    }
}
