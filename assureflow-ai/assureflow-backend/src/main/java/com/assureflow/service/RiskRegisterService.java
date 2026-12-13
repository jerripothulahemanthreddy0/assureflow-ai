package com.assureflow.service;

import com.assureflow.dto.RiskRegisterRequest;
import com.assureflow.dto.RiskRegisterResponse;

import java.util.List;

public interface RiskRegisterService {

    List<RiskRegisterResponse> getAllRisks(String query, String severity, String status, String riskCategory);

    RiskRegisterResponse getRiskById(Long id);

    RiskRegisterResponse createRisk(RiskRegisterRequest request);

    RiskRegisterResponse updateRisk(Long id, RiskRegisterRequest request);

    void deleteRisk(Long id);
}
