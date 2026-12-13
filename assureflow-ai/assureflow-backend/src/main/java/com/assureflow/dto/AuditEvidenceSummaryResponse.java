package com.assureflow.dto;

import java.util.Map;

public class AuditEvidenceSummaryResponse {

    private long totalEvidence;
    private Map<String, Long> byType;
    private Map<String, Long> byStatus;

    public long getTotalEvidence() { return totalEvidence; }
    public void setTotalEvidence(long totalEvidence) { this.totalEvidence = totalEvidence; }

    public Map<String, Long> getByType() { return byType; }
    public void setByType(Map<String, Long> byType) { this.byType = byType; }

    public Map<String, Long> getByStatus() { return byStatus; }
    public void setByStatus(Map<String, Long> byStatus) { this.byStatus = byStatus; }
}
