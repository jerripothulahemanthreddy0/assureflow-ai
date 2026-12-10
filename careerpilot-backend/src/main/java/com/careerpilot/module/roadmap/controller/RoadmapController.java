package com.careerpilot.module.roadmap.controller;

import com.careerpilot.common.ApiResponse;
import com.careerpilot.module.roadmap.dto.CareerRoadmapDto;
import com.careerpilot.module.roadmap.service.RoadmapService;
import com.careerpilot.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/roadmaps")
@RequiredArgsConstructor
public class RoadmapController {

    private final RoadmapService roadmapService;

    @GetMapping
    public ResponseEntity<ApiResponse<CareerRoadmapDto>> getMyRoadmap(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        CareerRoadmapDto roadmap = roadmapService.getUserRoadmap(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(roadmap));
    }

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<CareerRoadmapDto>> generateRoadmap(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @RequestParam(required = false) String targetRole) {
        CareerRoadmapDto roadmap = roadmapService.generateRoadmap(currentUser.getId(), targetRole);
        return ResponseEntity.ok(ApiResponse.success("Career roadmap generated", roadmap));
    }

    @PatchMapping("/{roadmapId}/nodes/{nodeId}")
    public ResponseEntity<ApiResponse<CareerRoadmapDto>> updateNodeStatus(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable UUID roadmapId,
            @PathVariable UUID nodeId,
            @RequestParam String status) {
        CareerRoadmapDto roadmap = roadmapService.updateNodeStatus(currentUser.getId(), roadmapId, nodeId, status);
        return ResponseEntity.ok(ApiResponse.success("Roadmap progress updated", roadmap));
    }
}
