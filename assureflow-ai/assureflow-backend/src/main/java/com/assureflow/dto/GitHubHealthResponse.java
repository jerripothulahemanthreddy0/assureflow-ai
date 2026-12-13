package com.assureflow.dto;

public class GitHubHealthResponse {

    private String status;
    private boolean authenticated;
    private Integer rateLimit;
    private Integer remainingRequests;
    private String message;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public boolean isAuthenticated() { return authenticated; }
    public void setAuthenticated(boolean authenticated) { this.authenticated = authenticated; }

    public Integer getRateLimit() { return rateLimit; }
    public void setRateLimit(Integer rateLimit) { this.rateLimit = rateLimit; }

    public Integer getRemainingRequests() { return remainingRequests; }
    public void setRemainingRequests(Integer remainingRequests) { this.remainingRequests = remainingRequests; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
