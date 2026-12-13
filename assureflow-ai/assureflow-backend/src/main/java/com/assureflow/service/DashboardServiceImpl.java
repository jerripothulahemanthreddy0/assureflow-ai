package com.assureflow.service;

import com.assureflow.dto.DashboardSummaryResponse;
import com.assureflow.dto.DashboardSummaryResponse.DashboardKpis;
import com.assureflow.dto.DashboardSummaryResponse.RecentActivityItem;
import com.assureflow.entity.*;
import com.assureflow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class DashboardServiceImpl implements DashboardService {

    private static final List<String> SEVERITY_ORDER = List.of("CRITICAL", "HIGH", "MEDIUM", "LOW");

    private final AiSystemRepository aiSystemRepository;
    private final RiskAssessmentRepository riskAssessmentRepository;
    private final RiskRegisterRepository riskRegisterRepository;
    private final AuditEvidenceRepository auditEvidenceRepository;
    private final PolicyRepository policyRepository;

    public DashboardServiceImpl(
            AiSystemRepository aiSystemRepository,
            RiskAssessmentRepository riskAssessmentRepository,
            RiskRegisterRepository riskRegisterRepository,
            AuditEvidenceRepository auditEvidenceRepository,
            PolicyRepository policyRepository) {
        this.aiSystemRepository = aiSystemRepository;
        this.riskAssessmentRepository = riskAssessmentRepository;
        this.riskRegisterRepository = riskRegisterRepository;
        this.auditEvidenceRepository = auditEvidenceRepository;
        this.policyRepository = policyRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryResponse getExecutiveSummary() {
        List<AiSystem> aiSystems = aiSystemRepository.findAllByOrderByUpdatedAtDesc();
        List<RiskAssessment> assessments = riskAssessmentRepository.findAllByOrderByAssessedAtDesc();
        List<RiskRegisterItem> riskItems = riskRegisterRepository.findAllByOrderByUpdatedAtDesc();
        List<AuditEvidence> evidenceList = auditEvidenceRepository.findAllByOrderByCollectedAtDesc();
        List<PolicyDocument> policies = policyRepository.findAllByOrderByUploadedAtDesc();

        DashboardKpis kpis = new DashboardKpis();
        kpis.setTotalAiSystems(aiSystems.size());
        kpis.setTotalRiskAssessments(assessments.size());
        kpis.setCriticalAndHighRiskAssessments(
                assessments.stream()
                        .filter(a -> "CRITICAL".equalsIgnoreCase(a.getRiskSeverity()) || "HIGH".equalsIgnoreCase(a.getRiskSeverity()))
                        .count()
        );
        kpis.setTotalRisks(riskItems.size());
        kpis.setOpenRisks(riskItems.stream().filter(r -> "OPEN".equalsIgnoreCase(r.getStatus())).count());
        kpis.setMitigatedRisks(riskItems.stream().filter(r -> "MITIGATED".equalsIgnoreCase(r.getStatus())).count());
        kpis.setTotalAuditEvidence(evidenceList.size());
        kpis.setTotalPolicies(policies.size());
        kpis.setPoliciesPendingReview(
                policies.stream().filter(p -> "PENDING_REVIEW".equalsIgnoreCase(p.getReviewStatus())).count()
        );

        Map<String, Long> aiDist = initSeverityMap();
        for (AiSystem sys : aiSystems) {
            String tier = StringUtils.hasText(sys.getRiskCategory()) ? sys.getRiskCategory() : sys.getRiskTier();
            incrementIfKnown(aiDist, tier);
        }

        Map<String, Long> riskDist = initSeverityMap();
        for (RiskRegisterItem item : riskItems) {
            incrementIfKnown(riskDist, item.getSeverity());
        }

        List<RecentActivityItem> activity = new ArrayList<>();
        assessments.stream().limit(5).forEach(a -> {
            LocalDateTime ts = a.getReviewedAt() != null ? a.getReviewedAt() : a.getAssessedAt();
            String sysName = a.getAiSystem() != null
                    ? (StringUtils.hasText(a.getAiSystem().getSystemName()) ? a.getAiSystem().getSystemName() : a.getAiSystem().getName())
                    : "AI System";
            activity.add(new RecentActivityItem(
                    "RISK_ASSESSMENT",
                    "assessments",
                    a.getAssessmentTitle(),
                    sysName + " · Score " + (a.getTotalRiskScore() != null ? a.getTotalRiskScore() : a.getRiskScore()) + " (" + a.getRiskSeverity() + ")",
                    a.getAssessmentStatus(),
                    ts
            ));
        });

        evidenceList.stream().limit(5).forEach(e -> activity.add(new RecentActivityItem(
                "AUDIT_EVIDENCE",
                "evidence",
                e.getEvidenceTitle(),
                e.getRepositoryOwner() + "/" + e.getRepositoryName() + " · " + e.getEvidenceType(),
                e.getEvidenceStatus(),
                e.getCollectedAt()
        )));

        riskItems.stream().limit(5).forEach(r -> activity.add(new RecentActivityItem(
                "RISK_REGISTER",
                "register",
                r.getRiskTitle(),
                "Owner: " + r.getOwner() + " · Severity: " + r.getSeverity(),
                r.getStatus(),
                r.getUpdatedAt() != null ? r.getUpdatedAt() : r.getCreatedAt()
        )));

        policies.stream().limit(5).forEach(p -> {
            LocalDateTime ts = p.getReviewedAt() != null ? p.getReviewedAt()
                    : (p.getAnalyzedAt() != null ? p.getAnalyzedAt() : p.getUploadedAt());
            activity.add(new RecentActivityItem(
                    "POLICY",
                    "policies",
                    p.getPolicyTitle(),
                    "Analysis: " + p.getAnalysisStatus() + (p.getReviewedBy() != null ? " · Reviewer: " + p.getReviewedBy() : ""),
                    p.getReviewStatus(),
                    ts
            ));
        });

        activity.sort(Comparator.comparing(
                RecentActivityItem::getTimestamp,
                Comparator.nullsLast(Comparator.reverseOrder())
        ));
        List<RecentActivityItem> limitedActivity = activity.size() > 12 ? activity.subList(0, 12) : activity;

        DashboardSummaryResponse response = new DashboardSummaryResponse();
        response.setKpis(kpis);
        response.setAiSystemRiskDistribution(aiDist);
        response.setRiskRegisterSeverityDistribution(riskDist);
        response.setRecentActivity(limitedActivity);
        response.setGeneratedAt(LocalDateTime.now());
        return response;
    }

    private Map<String, Long> initSeverityMap() {
        Map<String, Long> map = new LinkedHashMap<>();
        for (String key : SEVERITY_ORDER) {
            map.put(key, 0L);
        }
        return map;
    }

    private void incrementIfKnown(Map<String, Long> map, String rawKey) {
        if (!StringUtils.hasText(rawKey)) return;
        String key = rawKey.trim().toUpperCase(Locale.ROOT);
        if (map.containsKey(key)) {
            map.put(key, map.get(key) + 1L);
        }
    }
}
