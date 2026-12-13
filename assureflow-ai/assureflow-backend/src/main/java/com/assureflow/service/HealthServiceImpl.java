package com.assureflow.service;

import com.assureflow.dto.HealthResponseDto;
import com.assureflow.repository.AiSystemRepository;
import com.assureflow.repository.AuditEvidenceRepository;
import com.assureflow.repository.RiskAssessmentRepository;
import com.assureflow.repository.RiskRegisterRepository;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class HealthServiceImpl implements HealthService {

    private final DataSource dataSource;
    private final AiSystemRepository aiSystemRepository;
    private final RiskAssessmentRepository riskAssessmentRepository;
    private final AuditEvidenceRepository auditEvidenceRepository;
    private final RiskRegisterRepository riskRegisterRepository;

    public HealthServiceImpl(DataSource dataSource,
                             AiSystemRepository aiSystemRepository,
                             RiskAssessmentRepository riskAssessmentRepository,
                             AuditEvidenceRepository auditEvidenceRepository,
                             RiskRegisterRepository riskRegisterRepository) {
        this.dataSource = dataSource;
        this.aiSystemRepository = aiSystemRepository;
        this.riskAssessmentRepository = riskAssessmentRepository;
        this.auditEvidenceRepository = auditEvidenceRepository;
        this.riskRegisterRepository = riskRegisterRepository;
    }

    @Override
    public HealthResponseDto getHealthStatus() {
        String dbStatus = "DISCONNECTED";
        String dbProduct = "Unavailable";
        Map<String, Long> metrics = new LinkedHashMap<>();
        String latestRiskSeverity = null;

        try (Connection connection = dataSource.getConnection()) {
            if (connection.isValid(2)) {
                dbStatus = "CONNECTED";
                dbProduct = connection.getMetaData().getDatabaseProductName()
                        + " " + connection.getMetaData().getDatabaseProductVersion();
                metrics.put("aiSystems", aiSystemRepository.count());
                metrics.put("riskAssessments", riskAssessmentRepository.count());
                metrics.put("auditEvidence", auditEvidenceRepository.count());
                metrics.put("riskRegisterItems", riskRegisterRepository.count());
                latestRiskSeverity = riskAssessmentRepository.findTopByOrderByAssessedAtDesc()
                        .map(a -> a.getRiskSeverity())
                        .orElse(null);
            }
        } catch (Exception ex) {
            metrics.put("aiSystems", 0L);
            metrics.put("riskAssessments", 0L);
            metrics.put("auditEvidence", 0L);
            metrics.put("riskRegisterItems", 0L);
        }

        String overallStatus = "CONNECTED".equals(dbStatus) ? "UP" : "DEGRADED";

        HealthResponseDto response = new HealthResponseDto(
                overallStatus,
                "AssureFlow AI Backend",
                "Phase 1 — Foundation",
                dbStatus,
                dbProduct,
                Instant.now(),
                metrics
        );
        response.setLatestRiskSeverity(latestRiskSeverity);
        return response;
    }
}
