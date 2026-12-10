package com.careerpilot.module.application.dto;

import com.careerpilot.module.application.entity.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {
    private UUID id;
    private JobDto job;
    private ApplicationStatus status;
    private String resumeVersion;
    private String notes;
    private LocalDateTime appliedDate;
    private LocalDateTime updatedAt;
    private List<ApplicationHistoryResponse> history;
    private boolean stagnant;
    private long daysInCurrentStatus;
}
