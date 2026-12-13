package com.assureflow.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class DashboardSummaryResponse {

    private DashboardKpis kpis;
    private Map<String, Long> aiSystemRiskDistribution;
    private Map<String, Long> riskRegisterSeverityDistribution;
    private List<RecentActivityItem> recentActivity;
    private LocalDateTime generatedAt;

    public static class DashboardKpis {
        private long totalAiSystems;
        private long criticalAndHighRiskAssessments;
        private long totalRiskAssessments;
        private long openRisks;
        private long mitigatedRisks;
        private long totalRisks;
        private long totalAuditEvidence;
        private long policiesPendingReview;
        private long totalPolicies;

        public long getTotalAiSystems() { return totalAiSystems; }
        public void setTotalAiSystems(long totalAiSystems) { this.totalAiSystems = totalAiSystems; }

        public long getCriticalAndHighRiskAssessments() { return criticalAndHighRiskAssessments; }
        public void setCriticalAndHighRiskAssessments(long criticalAndHighRiskAssessments) { this.criticalAndHighRiskAssessments = criticalAndHighRiskAssessments; }

        public long getTotalRiskAssessments() { return totalRiskAssessments; }
        public void setTotalRiskAssessments(long totalRiskAssessments) { this.totalRiskAssessments = totalRiskAssessments; }

        public long getOpenRisks() { return openRisks; }
        public void setOpenRisks(long openRisks) { this.openRisks = openRisks; }

        public long getMitigatedRisks() { return mitigatedRisks; }
        public void setMitigatedRisks(long mitigatedRisks) { this.mitigatedRisks = mitigatedRisks; }

        public long getTotalRisks() { return totalRisks; }
        public void setTotalRisks(long totalRisks) { this.totalRisks = totalRisks; }

        public long getTotalAuditEvidence() { return totalAuditEvidence; }
        public void setTotalAuditEvidence(long totalAuditEvidence) { this.totalAuditEvidence = totalAuditEvidence; }

        public long getPoliciesPendingReview() { return policiesPendingReview; }
        public void setPoliciesPendingReview(long policiesPendingReview) { this.policiesPendingReview = policiesPendingReview; }

        public long getTotalPolicies() { return totalPolicies; }
        public void setTotalPolicies(long totalPolicies) { this.totalPolicies = totalPolicies; }
    }

    public static class RecentActivityItem {
        private String category; // RISK_ASSESSMENT, AUDIT_EVIDENCE, RISK_REGISTER, POLICY
        private String moduleSection; // assessments, evidence, register, policies
        private String title;
        private String detail;
        private String status;
        private LocalDateTime timestamp;

        public RecentActivityItem() {
        }

        public RecentActivityItem(
                String category,
                String moduleSection,
                String title,
                String detail,
                String status,
                LocalDateTime timestamp) {
            this.category = category;
            this.moduleSection = moduleSection;
            this.title = title;
            this.detail = detail;
            this.status = status;
            this.timestamp = timestamp;
        }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public String getModuleSection() { return moduleSection; }
        public void setModuleSection(String moduleSection) { this.moduleSection = moduleSection; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDetail() { return detail; }
        public void setDetail(String detail) { this.detail = detail; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    }

    public DashboardKpis getKpis() { return kpis; }
    public void setKpis(DashboardKpis kpis) { this.kpis = kpis; }

    public Map<String, Long> getAiSystemRiskDistribution() { return aiSystemRiskDistribution; }
    public void setAiSystemRiskDistribution(Map<String, Long> aiSystemRiskDistribution) { this.aiSystemRiskDistribution = aiSystemRiskDistribution; }

    public Map<String, Long> getRiskRegisterSeverityDistribution() { return riskRegisterSeverityDistribution; }
    public void setRiskRegisterSeverityDistribution(Map<String, Long> riskRegisterSeverityDistribution) { this.riskRegisterSeverityDistribution = riskRegisterSeverityDistribution; }

    public List<RecentActivityItem> getRecentActivity() { return recentActivity; }
    public void setRecentActivity(List<RecentActivityItem> recentActivity) { this.recentActivity = recentActivity; }

    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }
}
