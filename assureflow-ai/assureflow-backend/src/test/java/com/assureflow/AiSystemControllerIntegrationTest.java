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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AiSystemControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AiSystemRepository aiSystemRepository;

    @Test
    void fullCrudAndHealthCountFlow() throws Exception {
        String createJson = """
                {
                  "systemName": "Candidate Screening Assistant",
                  "provider": "OpenAI",
                  "businessPurpose": "Assists HR with initial resume keyword triage",
                  "businessOwner": "People Operations",
                  "dataClassification": "CONFIDENTIAL",
                  "dataProcessed": "Applicant resumes and job descriptions",
                  "riskCategory": "HIGH",
                  "humanOversight": "HUMAN_IN_THE_LOOP",
                  "deploymentStatus": "PILOT",
                  "lastReviewDate": "2026-12-01"
                }
                """;

        MvcResult createResult = mockMvc.perform(post("/api/ai-systems")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.systemName").value("Candidate Screening Assistant"))
                .andExpect(jsonPath("$.riskCategory").value("HIGH"))
                .andExpect(jsonPath("$.complianceStatus").value("NOT_ASSESSED"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long id = created.get("id").asLong();

        // Verify legacy columns, compliance_status, and timestamps in persisted entity
        AiSystem persisted = aiSystemRepository.findById(id).orElseThrow();
        assertEquals("Candidate Screening Assistant", persisted.getName());
        assertEquals("Candidate Screening Assistant", persisted.getSystemName());
        assertEquals("People Operations", persisted.getOwnerDepartment());
        assertEquals("People Operations", persisted.getBusinessOwner());
        assertEquals("HIGH", persisted.getRiskTier());
        assertEquals("HIGH", persisted.getRiskCategory());
        assertEquals("NOT_ASSESSED", persisted.getComplianceStatus());
        assertNotNull(persisted.getCreatedAt());
        assertNotNull(persisted.getUpdatedAt());

        // Read by ID
        mockMvc.perform(get("/api/ai-systems/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.provider").value("OpenAI"));

        // Search & filter
        mockMvc.perform(get("/api/ai-systems")
                        .param("query", "Screening")
                        .param("riskCategory", "HIGH"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Health reflects actual DB count = 1
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.metrics.aiSystems").value(1));

        // Update
        String updateJson = """
                {
                  "systemName": "Candidate Screening Assistant v2",
                  "provider": "Azure OpenAI",
                  "businessPurpose": "Assists HR with resume triage under human review",
                  "businessOwner": "Talent Acquisition",
                  "dataClassification": "CONFIDENTIAL",
                  "dataProcessed": "Applicant resumes",
                  "riskCategory": "MEDIUM",
                  "humanOversight": "HUMAN_IN_THE_LOOP",
                  "deploymentStatus": "PRODUCTION",
                  "lastReviewDate": "2026-12-10"
                }
                """;

        mockMvc.perform(put("/api/ai-systems/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.systemName").value("Candidate Screening Assistant v2"))
                .andExpect(jsonPath("$.riskCategory").value("MEDIUM"))
                .andExpect(jsonPath("$.deploymentStatus").value("PRODUCTION"));

        AiSystem updated = aiSystemRepository.findById(id).orElseThrow();
        assertEquals("Candidate Screening Assistant v2", updated.getName());
        assertEquals("Talent Acquisition", updated.getOwnerDepartment());
        assertEquals("MEDIUM", updated.getRiskTier());
        assertEquals("NOT_ASSESSED", updated.getComplianceStatus());

        // Delete
        mockMvc.perform(delete("/api/ai-systems/" + id))
                .andExpect(status().isNoContent());

        // Verify 404 after delete
        mockMvc.perform(get("/api/ai-systems/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    void validationRejectsBlankRequiredFields() throws Exception {
        String invalidJson = """
                {
                  "systemName": "",
                  "provider": ""
                }
                """;

        mockMvc.perform(post("/api/ai-systems")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.systemName").exists())
                .andExpect(jsonPath("$.errors.provider").exists());
    }
}
