package com.careerpilot.module.application.service;

import com.careerpilot.module.application.dto.ApplicationHistoryResponse;
import com.careerpilot.module.application.dto.ApplicationResponse;
import com.careerpilot.module.application.dto.CreateApplicationRequest;
import com.careerpilot.module.application.dto.UpdateStatusRequest;
import com.careerpilot.module.application.entity.ApplicationStatus;

import java.util.List;
import java.util.UUID;

public interface ApplicationService {
    ApplicationResponse createApplication(UUID userId, CreateApplicationRequest request);
    List<ApplicationResponse> getApplications(UUID userId, ApplicationStatus status, String query);
    ApplicationResponse getApplicationById(UUID userId, UUID applicationId);
    ApplicationResponse updateStatus(UUID userId, UUID applicationId, UpdateStatusRequest request);
    void deleteApplication(UUID userId, UUID applicationId);
    List<ApplicationHistoryResponse> getApplicationHistory(UUID userId, UUID applicationId);
}
