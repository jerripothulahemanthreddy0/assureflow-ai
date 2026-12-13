package com.assureflow;

import com.assureflow.dto.GitHubHealthResponse;
import com.assureflow.exception.GitHubIntegrationException;
import com.assureflow.service.GitHubClientService;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class GitHubClientServiceTest {

    private MockRestServiceServer server;
    private GitHubClientService clientService;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        clientService = new GitHubClientService(builder, "https://api.github.com", "");
    }

    @Test
    void fetchesPullRequestsReviewsAndWorkflowRuns() {
        server.expect(requestTo("https://api.github.com/repos/octocat/hello-world/pulls?state=all&sort=updated&direction=desc&per_page=20"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("""
                        [{"number": 7, "title": "Add guardrails", "state": "closed", "merged_at": "2026-12-01T10:00:00Z", "user": {"login": "octocat"}, "html_url": "https://github.com/octocat/hello-world/pull/7"}]
                        """, MediaType.APPLICATION_JSON));

        server.expect(requestTo("https://api.github.com/repos/octocat/hello-world/pulls/7/reviews?per_page=50"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("""
                        [{"id": 501, "state": "APPROVED", "submitted_at": "2026-12-01T09:30:00Z", "user": {"login": "reviewer1"}}]
                        """, MediaType.APPLICATION_JSON));

        server.expect(requestTo("https://api.github.com/repos/octocat/hello-world/actions/runs?per_page=20"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess("""
                        {"workflow_runs": [{"id": 9001, "name": "CI Build", "head_branch": "main", "head_sha": "abc123", "event": "push", "status": "completed", "conclusion": "success", "html_url": "https://github.com/octocat/hello-world/actions/runs/9001"}]}
                        """, MediaType.APPLICATION_JSON));

        List<JsonNode> prs = clientService.fetchPullRequests("octocat", "hello-world");
        assertEquals(1, prs.size());
        assertEquals(7, prs.get(0).path("number").asInt());

        List<JsonNode> reviews = clientService.fetchPullRequestReviews("octocat", "hello-world", 7);
        assertEquals(1, reviews.size());
        assertEquals("APPROVED", reviews.get(0).path("state").asText());

        List<JsonNode> runs = clientService.fetchWorkflowRuns("octocat", "hello-world");
        assertEquals(1, runs.size());
        assertEquals(9001L, runs.get(0).path("id").asLong());
        server.verify();
    }

    @Test
    void handlesInvalidRepositoryAndRateLimitErrors() {
        server.expect(requestTo("https://api.github.com/repos/missing/repo/pulls?state=all&sort=updated&direction=desc&per_page=20"))
                .andRespond(withResourceNotFound());

        server.expect(requestTo("https://api.github.com/repos/octocat/rate-limited/pulls?state=all&sort=updated&direction=desc&per_page=20"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

        GitHubIntegrationException notFoundEx = assertThrows(
                GitHubIntegrationException.class,
                () -> clientService.fetchPullRequests("missing", "repo")
        );
        assertEquals(HttpStatus.NOT_FOUND, notFoundEx.getStatus());

        GitHubIntegrationException rateEx = assertThrows(
                GitHubIntegrationException.class,
                () -> clientService.fetchPullRequests("octocat", "rate-limited")
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, rateEx.getStatus());
        server.verify();
    }

    @Test
    void checksGitHubHealthStatus() {
        server.expect(requestTo("https://api.github.com/rate_limit"))
                .andRespond(withSuccess("""
                        {"resources": {"core": {"limit": 60, "remaining": 55}}}
                        """, MediaType.APPLICATION_JSON));

        GitHubHealthResponse health = clientService.checkHealth();
        assertEquals("UP", health.getStatus());
        assertFalse(health.isAuthenticated());
        assertEquals(60, health.getRateLimit());
        assertEquals(55, health.getRemainingRequests());
        server.verify();
    }
}
