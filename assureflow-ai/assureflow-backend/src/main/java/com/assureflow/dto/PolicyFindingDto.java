package com.assureflow.dto;

import java.util.List;

public class PolicyFindingDto {

    private String topicKey;
    private String topicName;
    private String status; // FOUND, PARTIAL, MISSING
    private String severity; // LOW, MEDIUM, HIGH
    private String source; // RULE_BASED or AI_GENERATED
    private List<String> evidenceSnippets;
    private String recommendation;

    public PolicyFindingDto() {
    }

    public PolicyFindingDto(
            String topicKey,
            String topicName,
            String status,
            String severity,
            String source,
            List<String> evidenceSnippets,
            String recommendation) {
        this.topicKey = topicKey;
        this.topicName = topicName;
        this.status = status;
        this.severity = severity;
        this.source = source;
        this.evidenceSnippets = evidenceSnippets;
        this.recommendation = recommendation;
    }

    public String getTopicKey() { return topicKey; }
    public void setTopicKey(String topicKey) { this.topicKey = topicKey; }

    public String getTopicName() { return topicName; }
    public void setTopicName(String topicName) { this.topicName = topicName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public List<String> getEvidenceSnippets() { return evidenceSnippets; }
    public void setEvidenceSnippets(List<String> evidenceSnippets) { this.evidenceSnippets = evidenceSnippets; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }
}
