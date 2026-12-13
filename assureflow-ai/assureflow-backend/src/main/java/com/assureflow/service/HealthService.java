package com.assureflow.service;

import com.assureflow.dto.HealthResponseDto;

public interface HealthService {
    HealthResponseDto getHealthStatus();
}
