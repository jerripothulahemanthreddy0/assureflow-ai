package com.assureflow.service;

import com.assureflow.dto.RiskRegisterRequest;
import com.assureflow.dto.RiskRegisterResponse;
import com.assureflow.entity.AiSystem;
import com.assureflow.entity.RiskRegisterItem;
import com.assureflow.exception.ResourceNotFoundException;
import com.assureflow.repository.AiSystemRepository;
import com.assureflow.repository.RiskRegisterRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RiskRegisterServiceImpl implements RiskRegisterService {

    private final RiskRegisterRepository riskRegisterRepository;
    private final AiSystemRepository aiSystemRepository;

    public RiskRegisterServiceImpl(
            RiskRegisterRepository riskRegisterRepository,
            AiSystemRepository aiSystemRepository) {
        this.riskRegisterRepository = riskRegisterRepository;
        this.aiSystemRepository = aiSystemRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<RiskRegisterResponse> getAllRisks(String query, String severity, String status, String riskCategory) {
        String cleanQuery = StringUtils.hasText(query) ? query.trim() : null;
        String cleanSeverity = cleanFilter(severity);
        String cleanStatus = cleanFilter(status);
        String cleanCategory = cleanFilter(riskCategory);

        List<RiskRegisterItem> items = (cleanQuery == null && cleanSeverity == null && cleanStatus == null && cleanCategory == null)
                ? riskRegisterRepository.findAllByOrderByUpdatedAtDesc()
                : riskRegisterRepository.searchRisks(cleanQuery, cleanSeverity, cleanStatus, cleanCategory);

        return items.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public RiskRegisterResponse getRiskById(Long id) {
        RiskRegisterItem item = riskRegisterRepository.findWithAiSystemById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Risk register item not found with id: " + id));
        return mapToResponse(item);
    }

    @Override
    @Transactional
    public RiskRegisterResponse createRisk(RiskRegisterRequest request) {
        RiskRegisterItem item = new RiskRegisterItem();
        applyRequest(item, request);
        RiskRegisterItem saved = riskRegisterRepository.save(item);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public RiskRegisterResponse updateRisk(Long id, RiskRegisterRequest request) {
        RiskRegisterItem item = riskRegisterRepository.findWithAiSystemById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Risk register item not found with id: " + id));
        applyRequest(item, request);
        RiskRegisterItem updated = riskRegisterRepository.save(item);
        return mapToResponse(updated);
    }

    @Override
    @Transactional
    public void deleteRisk(Long id) {
        RiskRegisterItem item = riskRegisterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Risk register item not found with id: " + id));
        riskRegisterRepository.delete(item);
    }

    private void applyRequest(RiskRegisterItem item, RiskRegisterRequest request) {
        if (request.getIdentifiedDate() != null && request.getDueDate() != null
                && request.getDueDate().isBefore(request.getIdentifiedDate())) {
            throw new IllegalArgumentException("Due date cannot be earlier than identified date");
        }

        if (request.getAiSystemId() != null) {
            AiSystem system = aiSystemRepository.findById(request.getAiSystemId())
                    .orElseThrow(() -> new ResourceNotFoundException("AI System not found with id: " + request.getAiSystemId()));
            item.setAiSystem(system);
        } else {
            item.setAiSystem(null);
        }

        item.setRiskTitle(request.getRiskTitle().trim());
        item.setDescription(trimOrNull(request.getDescription()));
        item.setRiskCategory(request.getRiskCategory().trim().toUpperCase());
        item.setSeverity(request.getSeverity().trim().toUpperCase());
        item.setOwner(request.getOwner().trim());
        item.setMitigationPlan(trimOrNull(request.getMitigationPlan()));
        item.setStatus(request.getStatus().trim().toUpperCase());
        item.setIdentifiedDate(request.getIdentifiedDate());
        item.setDueDate(request.getDueDate());
    }

    private RiskRegisterResponse mapToResponse(RiskRegisterItem r) {
        RiskRegisterResponse dto = new RiskRegisterResponse();
        dto.setId(r.getId());
        dto.setRiskTitle(r.getRiskTitle());
        dto.setDescription(r.getDescription());
        if (r.getAiSystem() != null) {
            dto.setAiSystemId(r.getAiSystem().getId());
            dto.setAiSystemName(StringUtils.hasText(r.getAiSystem().getSystemName())
                    ? r.getAiSystem().getSystemName()
                    : r.getAiSystem().getName());
        }
        dto.setRiskCategory(r.getRiskCategory());
        dto.setSeverity(r.getSeverity());
        dto.setOwner(r.getOwner());
        dto.setMitigationPlan(r.getMitigationPlan());
        dto.setStatus(r.getStatus());
        dto.setIdentifiedDate(r.getIdentifiedDate());
        dto.setDueDate(r.getDueDate());
        dto.setCreatedAt(r.getCreatedAt());
        dto.setUpdatedAt(r.getUpdatedAt());
        return dto;
    }

    private String cleanFilter(String value) {
        return StringUtils.hasText(value) && !"ALL".equalsIgnoreCase(value.trim()) ? value.trim() : null;
    }

    private String trimOrNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
