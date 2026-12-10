package com.careerpilot.module.application.dto;

import com.careerpilot.module.application.entity.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationHistoryResponse {
    private UUID id;
    private ApplicationStatus fromStatus;
    private ApplicationStatus toStatus;
    private String remarks;
    private LocalDateTime changedAt;
}
