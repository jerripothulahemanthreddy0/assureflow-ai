package com.careerpilot.module.analytics.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.analytics.dto.DashboardMetricsResponse;
import com.careerpilot.module.analytics.service.AnalyticsService;
import com.careerpilot.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardMetricsResponse>> getDashboardMetrics(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        DashboardMetricsResponse metrics = analyticsService.getDashboardMetrics(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(metrics));
    }
}
