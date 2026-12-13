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
class RiskRegisterControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AiSystemRepository aiSystemRepository;

    private AiSystem createSampleSystem() {
        AiSystem sys = new AiSystem();
        sys.setSystemName("Fraud Scoring Model");
        sys.setName("Fraud Scoring Model");
        sys.setProvider("Internal ML");
        sys.setBusinessPurpose("Scores payment transactions for fraud");
        sys.setBusinessOwner("Risk & Fraud");
        sys.setOwnerDepartment("Risk & Fraud");
        sys.setDataClassification("RESTRICTED");
        sys.setRiskCategory("HIGH");
        sys.setRiskTier("HIGH");
        sys.setHumanOversight("HUMAN_ON_THE_LOOP");
        sys.setDeploymentStatus("PRODUCTION");
        sys.setComplianceStatus("NOT_ASSESSED");
        return aiSystemRepository.save(sys);
    }

    @Test
    void fullCrudSearchAndHealthCountFlow() throws Exception {
        AiSystem system = createSampleSystem();

        String createJson = String.format("""
                {
                  "riskTitle": "Model Drift on International Cards",
                  "description": "False-positive rate increased for cross-border transactions",
                  "aiSystemId": %d,
                  "riskCategory": "BIAS_FAIRNESS",
                  "severity": "CRITICAL",
                  "owner": "ML Governance Lead",
                  "mitigationPlan": "Retrain quarterly with stratified regional sampling",
                  "status": "OPEN",
                  "identifiedDate": "2026-12-01",
                  "dueDate": "2026-12-30"
                }
                """, system.getId());

        MvcResult createResult = mockMvc.perform(post("/api/risk-register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.riskTitle").value("Model Drift on International Cards"))
                .andExpect(jsonPath("$.severity").value("CRITICAL"))
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.aiSystemName").value("Fraud Scoring Model"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long id = created.get("id").asLong();

        // Get by ID
        mockMvc.perform(get("/api/risk-register/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.owner").value("ML Governance Lead"));

        // Search & filter
        mockMvc.perform(get("/api/risk-register")
                        .param("query", "International")
                        .param("severity", "CRITICAL")
                        .param("status", "OPEN")
                        .param("riskCategory", "BIAS_FAIRNESS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Health count reflects live DB count
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.metrics.riskRegisterItems").value(1));

        // Update
        String updateJson = String.format("""
                {
                  "riskTitle": "Model Drift on International Cards",
                  "description": "Mitigated via stratified retraining",
                  "aiSystemId": %d,
                  "riskCategory": "BIAS_FAIRNESS",
                  "severity": "MEDIUM",
                  "owner": "ML Governance Lead",
                  "mitigationPlan": "Automated drift alerts enabled",
                  "status": "MITIGATED",
                  "identifiedDate": "2026-12-01",
                  "dueDate": "2026-12-30"
                }
                """, system.getId());

        mockMvc.perform(put("/api/risk-register/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.severity").value("MEDIUM"))
                .andExpect(jsonPath("$.status").value("MITIGATED"));

        // Delete
        mockMvc.perform(delete("/api/risk-register/" + id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/risk-register/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    void validationRejectsInvalidSeverityStatusAndDates() throws Exception {
        String invalidJson = """
                {
                  "riskTitle": "",
                  "riskCategory": "SECURITY",
                  "severity": "EXTREME",
                  "owner": "",
                  "status": "UNKNOWN"
                }
                """;

        mockMvc.perform(post("/api/risk-register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.riskTitle").exists())
                .andExpect(jsonPath("$.errors.severity").exists())
                .andExpect(jsonPath("$.errors.owner").exists())
                .andExpect(jsonPath("$.errors.status").exists());

        String badDatesJson = """
                {
                  "riskTitle": "Date Ordering Test",
                  "riskCategory": "SECURITY",
                  "severity": "LOW",
                  "owner": "Security Lead",
                  "status": "OPEN",
                  "identifiedDate": "2026-12-15",
                  "dueDate": "2026-12-01"
                }
                """;

        mockMvc.perform(post("/api/risk-register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badDatesJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Due date cannot be earlier than identified date"));
    }
}
