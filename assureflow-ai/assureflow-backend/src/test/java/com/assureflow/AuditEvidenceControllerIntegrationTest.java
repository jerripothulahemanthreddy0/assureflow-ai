package com.assureflow;

import com.assureflow.exception.GitHubIntegrationException;
import com.assureflow.service.GitHubClientService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuditEvidenceControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private GitHubClientService gitHubClientService;

    @Test
    void syncsDeduplicatesAndSummarizesGitHubEvidence() throws Exception {
        JsonNode pr = objectMapper.readTree("""
                {
                  "number": 12,
                  "title": "Enforce prompt validation",
                  "state": "open",
                  "merged_at": null,
                  "created_at": "2026-12-01T10:00:00Z",
                  "updated_at": "2026-12-02T12:00:00Z",
                  "user": {"login": "dev1"},
                  "html_url": "https://github.com/acme/ai-app/pull/12"
                }
                """);
        JsonNode review = objectMapper.readTree("""
                {
                  "id": 888,
                  "state": "CHANGES_REQUESTED",
                  "submitted_at": "2026-12-02T11:30:00Z",
                  "user": {"login": "sec-reviewer"},
                  "html_url": "https://github.com/acme/ai-app/pull/12#pullrequestreview-888"
                }
                """);
        JsonNode run = objectMapper.readTree("""
                {
                  "id": 4444,
                  "name": "Maven CI",
                  "head_branch": "feature/validation",
                  "head_sha": "deadbeef",
                  "event": "pull_request",
                  "status": "completed",
                  "conclusion": "success",
                  "created_at": "2026-12-02T11:00:00Z",
                  "updated_at": "2026-12-02T11:05:00Z",
                  "html_url": "https://github.com/acme/ai-app/actions/runs/4444"
                }
                """);

        when(gitHubClientService.fetchPullRequests("acme", "ai-app")).thenReturn(List.of(pr));
        when(gitHubClientService.fetchPullRequestReviews("acme", "ai-app", 12)).thenReturn(List.of(review));
        when(gitHubClientService.fetchWorkflowRuns("acme", "ai-app")).thenReturn(List.of(run));

        String syncBody = """
                {
                  "owner": "acme",
                  "repo": "ai-app"
                }
                """;

        // First sync creates 3 distinct evidence rows
        mockMvc.perform(post("/api/audit-evidence/github/sync")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(syncBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pullRequestsSynced").value(1))
                .andExpect(jsonPath("$.reviewsSynced").value(1))
                .andExpect(jsonPath("$.workflowRunsSynced").value(1))
                .andExpect(jsonPath("$.createdCount").value(3))
                .andExpect(jsonPath("$.updatedCount").value(0));

        // Second sync updates existing rows instead of duplicating
        mockMvc.perform(post("/api/audit-evidence/github/sync")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(syncBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdCount").value(0))
                .andExpect(jsonPath("$.updatedCount").value(3));

        // Retrieval & filtering
        MvcResult listResult = mockMvc.perform(get("/api/audit-evidence"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andReturn();

        JsonNode list = objectMapper.readTree(listResult.getResponse().getContentAsString());
        long firstId = list.get(0).get("id").asLong();

        mockMvc.perform(get("/api/audit-evidence/" + firstId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.repositoryOwner").value("acme"));

        mockMvc.perform(get("/api/audit-evidence")
                        .param("evidenceType", "CODE_REVIEW")
                        .param("status", "CHANGES_REQUESTED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].evidenceStatus").value("CHANGES_REQUESTED"));

        // Summary endpoint
        mockMvc.perform(get("/api/audit-evidence/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEvidence").value(3))
                .andExpect(jsonPath("$.byType.PULL_REQUEST").value(1))
                .andExpect(jsonPath("$.byType.CODE_REVIEW").value(1))
                .andExpect(jsonPath("$.byType.WORKFLOW_RUN").value(1))
                .andExpect(jsonPath("$.byStatus.CHANGES_REQUESTED").value(1));
    }

    @Test
    void rejectsInvalidSyncInputsAndPropagatesGitHubErrors() throws Exception {
        mockMvc.perform(post("/api/audit-evidence/github/sync")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"owner\": \"\", \"repo\": \"bad repo\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.owner").exists())
                .andExpect(jsonPath("$.errors.repo").exists());

        when(gitHubClientService.fetchPullRequests("unknown", "missing"))
                .thenThrow(new GitHubIntegrationException(HttpStatus.NOT_FOUND, "Repository not found"));

        mockMvc.perform(post("/api/audit-evidence/github/sync")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"owner\": \"unknown\", \"repo\": \"missing\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Repository not found"));
    }
}
