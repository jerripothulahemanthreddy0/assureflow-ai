package com.assureflow.controller;

import com.assureflow.dto.RiskRegisterRequest;
import com.assureflow.dto.RiskRegisterResponse;
import com.assureflow.service.RiskRegisterService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/risk-register")
public class RiskRegisterController {

    private final RiskRegisterService riskRegisterService;

    public RiskRegisterController(RiskRegisterService riskRegisterService) {
        this.riskRegisterService = riskRegisterService;
    }

    @GetMapping
    public ResponseEntity<List<RiskRegisterResponse>> getAllRisks(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String riskCategory) {
        return ResponseEntity.ok(riskRegisterService.getAllRisks(query, severity, status, riskCategory));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RiskRegisterResponse> getRiskById(@PathVariable Long id) {
        return ResponseEntity.ok(riskRegisterService.getRiskById(id));
    }

    @PostMapping
    public ResponseEntity<RiskRegisterResponse> createRisk(@Valid @RequestBody RiskRegisterRequest request) {
        RiskRegisterResponse created = riskRegisterService.createRisk(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<RiskRegisterResponse> updateRisk(
            @PathVariable Long id,
            @Valid @RequestBody RiskRegisterRequest request) {
        return ResponseEntity.ok(riskRegisterService.updateRisk(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRisk(@PathVariable Long id) {
        riskRegisterService.deleteRisk(id);
        return ResponseEntity.noContent().build();
    }
}
