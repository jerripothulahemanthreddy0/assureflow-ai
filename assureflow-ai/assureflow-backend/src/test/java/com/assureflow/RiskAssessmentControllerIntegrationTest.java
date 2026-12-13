package com.assureflow;

import com.assureflow.entity.AiSystem;
import com.assureflow.repository.AiSystemRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class RiskAssessmentControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AiSystemRepository aiSystemRepository;

    private AiSystem createSampleAiSystem() {
        AiSystem sys = new AiSystem();
        sys.setSystemName("Enterprise Support Copilot");
        sys.setName("Enterprise Support Copilot");
        sys.setProvider("Google Gemini");
        sys.setBusinessPurpose("Drafts customer support replies for agent review");
        sys.setBusinessOwner("Customer Operations");
        sys.setOwnerDepartment("Customer Operations");
        sys.setDataClassification("INTERNAL");
        sys.setRiskCategory("MEDIUM");
        sys.setRiskTier("MEDIUM");
        sys.setHumanOversight("HUMAN_IN_THE_LOOP");
        sys.setDeploymentStatus("PILOT");
        sys.setComplianceStatus("NOT_ASSESSED");
        return aiSystemRepository.save(sys);
    }

    @Test
    void fullAssessmentLifecycleWithServerScoringAndHumanReview() throws Exception {
        AiSystem system = createSampleAiSystem();

        // (4/5*25) + (4/5*25) + (3/5*20) + (3/5*20) + (2/5*10) = 20 + 20 + 12 + 12 + 4 = 68.00 (CRITICAL)
        String createJson = String.format("""
                {
                  "aiSystemId": %d,
                  "assessmentTitle": "Q4 Pre-Production Risk Review",
                  "privacyScore": 4,
                  "securityScore": 4,
                  "biasScore": 3,
                  "hallucinationScore": 3,
                  "thirdPartyScore": 2,
                  "privacyNotes": "Contains customer ticket text",
                  "securityNotes": "Protected behind SSO"
                }
                """, system.getId());

        MvcResult createResult = mockMvc.perform(post("/api/risk-assessments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.aiSystemId").value(system.getId()))
                .andExpect(jsonPath("$.totalRiskScore").value(68.0))
                .andExpect(jsonPath("$.riskSeverity").value("CRITICAL"))
                .andExpect(jsonPath("$.assessmentStatus").value("PENDING_REVIEW"))
                .andExpect(jsonPath("$.categoryBreakdown.length()").value(5))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long assessmentId = created.get("id").asLong();

        // Retrieval endpoints
        mockMvc.perform(get("/api/risk-assessments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(get("/api/risk-assessments/" + assessmentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assessmentTitle").value("Q4 Pre-Production Risk Review"));

        mockMvc.perform(get("/api/risk-assessments/ai-system/" + system.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Health endpoint reflects real assessment count and latest severity
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.metrics.riskAssessments").value(1))
                .andExpect(jsonPath("$.latestRiskSeverity").value("CRITICAL"));

        // Human review: REQUIRES_CHANGES
        String reviewChangesJson = """
                {
                  "reviewedBy": "Alice Smith (GRC Lead)",
                  "decision": "REQUIRES_CHANGES",
                  "reviewerComments": "Add PII redaction before pilot launch."
                }
                """;

        mockMvc.perform(patch("/api/risk-assessments/" + assessmentId + "/review")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(reviewChangesJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assessmentStatus").value("REQUIRES_CHANGES"))
                .andExpect(jsonPath("$.reviewedBy").value("Alice Smith (GRC Lead)"))
                .andExpect(jsonPath("$.reviewedAt").isNotEmpty());

        // Update assessment with lower risk scores -> (2/5*25)+(2/5*25)+(2/5*20)+(2/5*20)+(1/5*10) = 38.00 (MEDIUM)
        String updateJson = String.format("""
                {
                  "aiSystemId": %d,
                  "assessmentTitle": "Q4 Post-Mitigation Risk Review",
                  "privacyScore": 2,
                  "securityScore": 2,
                  "biasScore": 2,
                  "hallucinationScore": 2,
                  "thirdPartyScore": 1,
                  "privacyNotes": "PII redaction pipeline enabled"
                }
                """, system.getId());

        mockMvc.perform(put("/api/risk-assessments/" + assessmentId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRiskScore").value(38.0))
                .andExpect(jsonPath("$.riskSeverity").value("MEDIUM"))
                .andExpect(jsonPath("$.assessmentStatus").value("PENDING_REVIEW"));

        // Human review: APPROVED
        String reviewApproveJson = """
                {
                  "reviewedBy": "Alice Smith (GRC Lead)",
                  "decision": "APPROVED",
                  "reviewerComments": "Controls verified and acceptable for pilot."
                }
                """;

        mockMvc.perform(patch("/api/risk-assessments/" + assessmentId + "/review")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(reviewApproveJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assessmentStatus").value("APPROVED"));
    }

    @Test
    void rejectsInvalidScoresAndMissingAiSystem() throws Exception {
        AiSystem system = createSampleAiSystem();

        String outOfRangeJson = String.format("""
                {
                  "aiSystemId": %d,
                  "privacyScore": 0,
                  "securityScore": 6,
                  "biasScore": 3,
                  "hallucinationScore": 3,
                  "thirdPartyScore": 3
                }
                """, system.getId());

        mockMvc.perform(post("/api/risk-assessments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(outOfRangeJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.privacyScore").exists())
                .andExpect(jsonPath("$.errors.securityScore").exists());

        String missingSystemJson = """
                {
                  "aiSystemId": 999999,
                  "privacyScore": 3,
                  "securityScore": 3,
                  "biasScore": 3,
                  "hallucinationScore": 3,
                  "thirdPartyScore": 3
                }
                """;

        mockMvc.perform(post("/api/risk-assessments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(missingSystemJson))
                .andExpect(status().isNotFound());
    }
}
