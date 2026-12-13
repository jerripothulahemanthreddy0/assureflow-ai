package com.assureflow.dto;

import java.time.Instant;
import java.util.Map;

public class HealthResponseDto {

    private String status;
    private String service;
    private String phase;
    private String database;
    private String databaseProduct;
    private Instant timestamp;
    private Map<String, Long> metrics;
    private String latestRiskSeverity;

    public HealthResponseDto() {
    }

    public HealthResponseDto(String status, String service, String phase, String database,
                             String databaseProduct, Instant timestamp, Map<String, Long> metrics) {
        this.status = status;
        this.service = service;
        this.phase = phase;
        this.database = database;
        this.databaseProduct = databaseProduct;
        this.timestamp = timestamp;
        this.metrics = metrics;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getService() { return service; }
    public void setService(String service) { this.service = service; }

    public String getPhase() { return phase; }
    public void setPhase(String phase) { this.phase = phase; }

    public String getDatabase() { return database; }
    public void setDatabase(String database) { this.database = database; }

    public String getDatabaseProduct() { return databaseProduct; }
    public void setDatabaseProduct(String databaseProduct) { this.databaseProduct = databaseProduct; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }

    public Map<String, Long> getMetrics() { return metrics; }
    public void setMetrics(Map<String, Long> metrics) { this.metrics = metrics; }

    public String getLatestRiskSeverity() { return latestRiskSeverity; }
    public void setLatestRiskSeverity(String latestRiskSeverity) { this.latestRiskSeverity = latestRiskSeverity; }
}
