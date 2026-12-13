package com.assureflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class GitHubSyncRequest {

    @NotBlank(message = "Repository owner is required")
    @Size(max = 100, message = "Repository owner must not exceed 100 characters")
    @Pattern(regexp = "^[A-Za-z0-9_.-]+$", message = "Invalid GitHub owner format")
    private String owner;

    @NotBlank(message = "Repository name is required")
    @Size(max = 100, message = "Repository name must not exceed 100 characters")
    @Pattern(regexp = "^[A-Za-z0-9_.-]+$", message = "Invalid GitHub repository name format")
    private String repo;

    private Long aiSystemId;

    public String getOwner() { return owner; }
    public void setOwner(String owner) { this.owner = owner; }

    public String getRepo() { return repo; }
    public void setRepo(String repo) { this.repo = repo; }

    public Long getAiSystemId() { return aiSystemId; }
    public void setAiSystemId(Long aiSystemId) { this.aiSystemId = aiSystemId; }
}
