package com.assureflow.service;

import com.assureflow.dto.AiSystemRequest;
import com.assureflow.dto.AiSystemResponse;

import java.util.List;

public interface AiSystemService {
    List<AiSystemResponse> getAllSystems(String query, String riskCategory);
    AiSystemResponse getSystemById(Long id);
    AiSystemResponse createSystem(AiSystemRequest request);
    AiSystemResponse updateSystem(Long id, AiSystemRequest request);
    void deleteSystem(Long id);
}
