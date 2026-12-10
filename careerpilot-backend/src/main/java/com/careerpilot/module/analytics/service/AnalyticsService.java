package com.careerpilot.module.analytics.service;

import com.careerpilot.module.analytics.dto.DashboardMetricsResponse;

import java.util.UUID;

public interface AnalyticsService {
    DashboardMetricsResponse getDashboardMetrics(UUID userId);
}
