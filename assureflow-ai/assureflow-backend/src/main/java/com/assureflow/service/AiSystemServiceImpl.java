package com.assureflow.service;

import com.assureflow.dto.AiSystemRequest;
import com.assureflow.dto.AiSystemResponse;
import com.assureflow.entity.AiSystem;
import com.assureflow.exception.ResourceNotFoundException;
import com.assureflow.repository.AiSystemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AiSystemServiceImpl implements AiSystemService {

    private final AiSystemRepository aiSystemRepository;

    public AiSystemServiceImpl(AiSystemRepository aiSystemRepository) {
        this.aiSystemRepository = aiSystemRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AiSystemResponse> getAllSystems(String query, String riskCategory) {
        String cleanQuery = StringUtils.hasText(query) ? query.trim() : null;
        String cleanRisk = StringUtils.hasText(riskCategory) && !"ALL".equalsIgnoreCase(riskCategory.trim())
                ? riskCategory.trim()
                : null;

        List<AiSystem> systems = (cleanQuery == null && cleanRisk == null)
                ? aiSystemRepository.findAllByOrderByUpdatedAtDesc()
                : aiSystemRepository.searchSystems(cleanQuery, cleanRisk);

        return systems.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AiSystemResponse getSystemById(Long id) {
        AiSystem system = aiSystemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AI System not found with id: " + id));
        return mapToResponse(system);
    }

    @Override
    @Transactional
    public AiSystemResponse createSystem(AiSystemRequest request) {
        AiSystem system = new AiSystem();
        applyRequest(system, request);
        AiSystem saved = aiSystemRepository.save(system);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public AiSystemResponse updateSystem(Long id, AiSystemRequest request) {
        AiSystem system = aiSystemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AI System not found with id: " + id));
        applyRequest(system, request);
        AiSystem updated = aiSystemRepository.save(system);
        return mapToResponse(updated);
    }

    @Override
    @Transactional
    public void deleteSystem(Long id) {
        AiSystem system = aiSystemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AI System not found with id: " + id));
        aiSystemRepository.delete(system);
    }

    private void applyRequest(AiSystem system, AiSystemRequest request) {
        String cleanSystemName = request.getSystemName().trim();
        String cleanBusinessOwner = request.getBusinessOwner().trim();
        String cleanRiskCategory = request.getRiskCategory().trim().toUpperCase();

        system.setSystemName(cleanSystemName);
        system.setName(cleanSystemName);
        system.setProvider(request.getProvider().trim());
        system.setBusinessPurpose(request.getBusinessPurpose().trim());
        system.setBusinessOwner(cleanBusinessOwner);
        system.setOwnerDepartment(cleanBusinessOwner);
        system.setDataClassification(request.getDataClassification().trim().toUpperCase());
        system.setDataProcessed(StringUtils.hasText(request.getDataProcessed()) ? request.getDataProcessed().trim() : null);
        system.setRiskCategory(cleanRiskCategory);
        system.setRiskTier(cleanRiskCategory);
        system.setHumanOversight(request.getHumanOversight().trim().toUpperCase());
        system.setDeploymentStatus(request.getDeploymentStatus().trim().toUpperCase());
        if (StringUtils.hasText(request.getComplianceStatus())) {
            system.setComplianceStatus(request.getComplianceStatus().trim().toUpperCase());
        } else if (!StringUtils.hasText(system.getComplianceStatus())) {
            system.setComplianceStatus("NOT_ASSESSED");
        }
        system.setLastReviewDate(request.getLastReviewDate());
    }

    private AiSystemResponse mapToResponse(AiSystem s) {
        AiSystemResponse dto = new AiSystemResponse();
        dto.setId(s.getId());
        dto.setSystemName(StringUtils.hasText(s.getSystemName()) ? s.getSystemName() : s.getName());
        dto.setProvider(s.getProvider());
        dto.setBusinessPurpose(s.getBusinessPurpose());
        dto.setBusinessOwner(StringUtils.hasText(s.getBusinessOwner()) ? s.getBusinessOwner() : s.getOwnerDepartment());
        dto.setDataClassification(s.getDataClassification());
        dto.setDataProcessed(s.getDataProcessed());
        dto.setRiskCategory(StringUtils.hasText(s.getRiskCategory()) ? s.getRiskCategory() : s.getRiskTier());
        dto.setHumanOversight(s.getHumanOversight());
        dto.setDeploymentStatus(s.getDeploymentStatus());
        dto.setComplianceStatus(s.getComplianceStatus());
        dto.setLastReviewDate(s.getLastReviewDate());
        dto.setCreatedAt(s.getCreatedAt());
        dto.setUpdatedAt(s.getUpdatedAt());
        return dto;
    }
}
