package com.assureflow;

import com.assureflow.entity.*;
import com.assureflow.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class DashboardControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AiSystemRepository aiSystemRepository;

    @Autowired
    private RiskAssessmentRepository riskAssessmentRepository;

    @Autowired
    private RiskRegisterRepository riskRegisterRepository;

    @Autowired
    private AuditEvidenceRepository auditEvidenceRepository;

    @Autowired
    private PolicyRepository policyRepository;

    @Test
    void returnsZeroCountsWhenDatabaseIsEmpty() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.totalAiSystems").value(0))
                .andExpect(jsonPath("$.kpis.criticalAndHighRiskAssessments").value(0))
                .andExpect(jsonPath("$.kpis.openRisks").value(0))
                .andExpect(jsonPath("$.kpis.mitigatedRisks").value(0))
                .andExpect(jsonPath("$.kpis.totalAuditEvidence").value(0))
                .andExpect(jsonPath("$.kpis.policiesPendingReview").value(0))
                .andExpect(jsonPath("$.recentActivity.length()").value(0));
    }

    @Test
    void aggregatesRealKpisDistributionsAndActivityAcrossAllModules() throws Exception {
        AiSystem sys = new AiSystem();
        sys.setSystemName("Loan Underwriting AI");
        sys.setName("Loan Underwriting AI");
        sys.setProvider("Internal");
        sys.setBusinessPurpose("Evaluates credit applications");
        sys.setBusinessOwner("Credit Risk");
        sys.setOwnerDepartment("Credit Risk");
        sys.setDataClassification("CONFIDENTIAL");
        sys.setRiskCategory("CRITICAL");
        sys.setRiskTier("CRITICAL");
        sys.setHumanOversight("HUMAN_IN_THE_LOOP");
        sys.setDeploymentStatus("PRODUCTION");
        sys.setComplianceStatus("NOT_ASSESSED");
        sys = aiSystemRepository.save(sys);

        RiskAssessment assessment = new RiskAssessment();
        assessment.setAiSystem(sys);
        assessment.setAssessmentTitle("Credit AI Initial Assessment");
        assessment.setPrivacyScore(4);
        assessment.setSecurityScore(4);
        assessment.setBiasScore(5);
        assessment.setHallucinationScore(3);
        assessment.setThirdPartyScore(2);
        assessment.setTotalRiskScore(72.0);
        assessment.setRiskScore(72);
        assessment.setRiskSeverity("CRITICAL");
        assessment.setAssessmentStatus("PENDING_REVIEW");
        riskAssessmentRepository.save(assessment);

        RiskRegisterItem openRisk = new RiskRegisterItem();
        openRisk.setAiSystem(sys);
        openRisk.setRiskTitle("Fairness Drift");
        openRisk.setRiskCategory("BIAS_FAIRNESS");
        openRisk.setSeverity("HIGH");
        openRisk.setOwner("Risk Lead");
        openRisk.setStatus("OPEN");
        riskRegisterRepository.save(openRisk);

        RiskRegisterItem mitigatedRisk = new RiskRegisterItem();
        mitigatedRisk.setAiSystem(sys);
        mitigatedRisk.setRiskTitle("Missing TLS Pinning");
        mitigatedRisk.setRiskCategory("SECURITY");
        mitigatedRisk.setSeverity("LOW");
        mitigatedRisk.setOwner("SecOps");
        mitigatedRisk.setStatus("MITIGATED");
        riskRegisterRepository.save(mitigatedRisk);

        AuditEvidence ev = new AuditEvidence();
        ev.setAiSystem(sys);
        ev.setControlCode("GH-PR");
        ev.setEvidenceTitle("PR #10: Add bias tests");
        ev.setEvidenceType("PULL_REQUEST");
        ev.setSourceKey("github:acme/loan-ai:pr:10");
        ev.setRepositoryOwner("acme");
        ev.setRepositoryName("loan-ai");
        ev.setSourceReference("PR #10");
        ev.setEvidenceStatus("MERGED");
        ev.setVerificationStatus("MERGED");
        ev.setSourceUrl("https://github.com/acme/loan-ai/pull/10");
        auditEvidenceRepository.save(ev);

        PolicyDocument policy = new PolicyDocument();
        policy.setPolicyTitle("AI Credit Policy");
        policy.setOriginalFileName("credit-policy.pdf");
        policy.setStoredFileName("uuid-credit-policy.pdf");
        policy.setStoragePath("./target/test-uploads/policies/uuid-credit-policy.pdf");
        policy.setContentType("application/pdf");
        policy.setFileSizeBytes(1024L);
        policy.setPageCount(2);
        policy.setOcrRequired(false);
        policy.setAnalysisStatus("ANALYZED");
        policy.setAnalysisMode("RULE_BASED");
        policy.setReviewStatus("PENDING_REVIEW");
        policyRepository.save(policy);

        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.totalAiSystems").value(1))
                .andExpect(jsonPath("$.kpis.criticalAndHighRiskAssessments").value(1))
                .andExpect(jsonPath("$.kpis.openRisks").value(1))
                .andExpect(jsonPath("$.kpis.mitigatedRisks").value(1))
                .andExpect(jsonPath("$.kpis.totalAuditEvidence").value(1))
                .andExpect(jsonPath("$.kpis.policiesPendingReview").value(1))
                .andExpect(jsonPath("$.aiSystemRiskDistribution.CRITICAL").value(1))
                .andExpect(jsonPath("$.riskRegisterSeverityDistribution.HIGH").value(1))
                .andExpect(jsonPath("$.riskRegisterSeverityDistribution.LOW").value(1))
                .andExpect(jsonPath("$.recentActivity.length()").value(5));
    }
}
