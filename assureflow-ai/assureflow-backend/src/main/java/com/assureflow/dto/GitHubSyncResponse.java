package com.assureflow.dto;

import java.time.LocalDateTime;

public class GitHubSyncResponse {

    private String owner;
    private String repo;
    private int pullRequestsSynced;
    private int reviewsSynced;
    private int workflowRunsSynced;
    private int createdCount;
    private int updatedCount;
    private LocalDateTime syncedAt;
    private String note;

    public String getOwner() { return owner; }
    public void setOwner(String owner) { this.owner = owner; }

    public String getRepo() { return repo; }
    public void setRepo(String repo) { this.repo = repo; }

    public int getPullRequestsSynced() { return pullRequestsSynced; }
    public void setPullRequestsSynced(int pullRequestsSynced) { this.pullRequestsSynced = pullRequestsSynced; }

    public int getReviewsSynced() { return reviewsSynced; }
    public void setReviewsSynced(int reviewsSynced) { this.reviewsSynced = reviewsSynced; }

    public int getWorkflowRunsSynced() { return workflowRunsSynced; }
    public void setWorkflowRunsSynced(int workflowRunsSynced) { this.workflowRunsSynced = workflowRunsSynced; }

    public int getCreatedCount() { return createdCount; }
    public void setCreatedCount(int createdCount) { this.createdCount = createdCount; }

    public int getUpdatedCount() { return updatedCount; }
    public void setUpdatedCount(int updatedCount) { this.updatedCount = updatedCount; }

    public LocalDateTime getSyncedAt() { return syncedAt; }
    public void setSyncedAt(LocalDateTime syncedAt) { this.syncedAt = syncedAt; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
