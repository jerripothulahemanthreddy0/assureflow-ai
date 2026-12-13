package com.assureflow.service;

import com.assureflow.dto.GitHubHealthResponse;
import com.assureflow.exception.GitHubIntegrationException;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;

@Service
public class GitHubClientService {

    private final RestClient restClient;
    private final String githubToken;

    public GitHubClientService(
            RestClient.Builder restClientBuilder,
            @Value("${github.api.base-url:https://api.github.com}") String baseUrl,
            @Value("${github.api.token:}") String githubToken) {
        this.githubToken = githubToken != null ? githubToken.trim() : "";
        RestClient.Builder configured = restClientBuilder
                .baseUrl(baseUrl)
                .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .defaultHeader(HttpHeaders.USER_AGENT, "AssureFlow-AI-GRC");
        if (StringUtils.hasText(this.githubToken)) {
            configured.defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + this.githubToken);
        }
        this.restClient = configured.build();
    }

    public GitHubHealthResponse checkHealth() {
        GitHubHealthResponse health = new GitHubHealthResponse();
        health.setAuthenticated(StringUtils.hasText(githubToken));
        try {
            JsonNode root = restClient.get()
                    .uri("/rate_limit")
                    .retrieve()
                    .body(JsonNode.class);
            JsonNode core = root != null ? root.path("resources").path("core") : null;
            health.setStatus("UP");
            if (core != null && !core.isMissingNode()) {
                health.setRateLimit(core.path("limit").asInt(60));
                health.setRemainingRequests(core.path("remaining").asInt(0));
            }
            health.setMessage("GitHub REST API reachable" + (health.isAuthenticated() ? " (authenticated)" : " (public unauthenticated)"));
        } catch (HttpClientErrorException ex) {
            health.setStatus("DEGRADED");
            health.setMessage("GitHub API error: HTTP " + ex.getStatusCode().value());
        } catch (Exception ex) {
            health.setStatus("DOWN");
            health.setMessage("Unable to reach GitHub REST API: " + ex.getMessage());
        }
        return health;
    }

    public List<JsonNode> fetchPullRequests(String owner, String repo) {
        JsonNode array = getJson(
                "/repos/{owner}/{repo}/pulls?state=all&sort=updated&direction=desc&per_page=20",
                owner,
                repo
        );
        return toNodeList(array);
    }

    public List<JsonNode> fetchPullRequestReviews(String owner, String repo, int prNumber) {
        JsonNode array = getJson(
                "/repos/{owner}/{repo}/pulls/{number}/reviews?per_page=50",
                owner,
                repo,
                prNumber
        );
        return toNodeList(array);
    }

    public List<JsonNode> fetchWorkflowRuns(String owner, String repo) {
        JsonNode root = getJson(
                "/repos/{owner}/{repo}/actions/runs?per_page=20",
                owner,
                repo
        );
        if (root == null || !root.has("workflow_runs")) {
            return List.of();
        }
        return toNodeList(root.get("workflow_runs"));
    }

    private JsonNode getJson(String uriTemplate, Object... uriVars) {
        try {
            return restClient.get()
                    .uri(uriTemplate, uriVars)
                    .retrieve()
                    .body(JsonNode.class);
        } catch (HttpClientErrorException.NotFound ex) {
            throw new GitHubIntegrationException(
                    HttpStatus.NOT_FOUND,
                    "GitHub repository or resource not found. Verify owner/repo or configure GITHUB_TOKEN for private repositories."
            );
        } catch (HttpClientErrorException.Unauthorized ex) {
            throw new GitHubIntegrationException(
                    HttpStatus.BAD_GATEWAY,
                    "GitHub API authentication failed. Verify the configured GITHUB_TOKEN."
            );
        } catch (HttpClientErrorException.Forbidden | HttpClientErrorException.TooManyRequests ex) {
            throw new GitHubIntegrationException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "GitHub API rate limit exceeded or access forbidden. Configure GITHUB_TOKEN or retry later."
            );
        } catch (HttpClientErrorException | HttpServerErrorException ex) {
            throw new GitHubIntegrationException(
                    HttpStatus.BAD_GATEWAY,
                    "GitHub API returned HTTP " + ex.getStatusCode().value()
            );
        } catch (ResourceAccessException ex) {
            throw new GitHubIntegrationException(
                    HttpStatus.BAD_GATEWAY,
                    "Network error while contacting GitHub API: " + ex.getMessage()
            );
        }
    }

    private List<JsonNode> toNodeList(JsonNode arrayNode) {
        List<JsonNode> list = new ArrayList<>();
        if (arrayNode != null && arrayNode.isArray()) {
            arrayNode.forEach(list::add);
        }
        return list;
    }
}
