package com.assureflow.service;

import com.assureflow.dto.PolicyDocumentResponse;
import com.assureflow.dto.PolicyFindingDto;
import com.assureflow.dto.PolicyReviewRequest;
import com.assureflow.entity.PolicyDocument;
import com.assureflow.exception.ResourceNotFoundException;
import com.assureflow.repository.PolicyRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PolicyAnalysisServiceImpl implements PolicyAnalysisService {

    private record TopicRule(
            String key,
            String name,
            boolean highCriticality,
            List<String> keywords,
            String recommendation
    ) {}

    private static final List<TopicRule> GOVERNANCE_RULES = List.of(
            new TopicRule(
                    "PURPOSE_SCOPE",
                    "AI System Purpose and Scope",
                    false,
                    List.of("purpose", "scope", "intended use", "objective", "applicability", "use case"),
                    "Define intended AI use cases, organizational scope, prohibited uses, and system boundaries."
            ),
            new TopicRule(
                    "DATA_PRIVACY",
                    "Data Privacy and Protection",
                    true,
                    List.of("privacy", "personal data", "pii", "data protection", "consent", "data minimization", "retention", "gdpr"),
                    "Document PII handling, data minimization, retention schedules, consent requirements, and privacy impact reviews."
            ),
            new TopicRule(
                    "INFO_SECURITY",
                    "Information Security",
                    true,
                    List.of("security", "encryption", "access control", "authentication", "authorization", "vulnerability", "cybersecurity"),
                    "Specify access controls, encryption in transit/at rest, secure model hosting, and periodic vulnerability testing."
            ),
            new TopicRule(
                    "HUMAN_OVERSIGHT",
                    "Human Oversight",
                    true,
                    List.of("human oversight", "human-in-the-loop", "human review", "manual review", "override", "accountability", "approval"),
                    "Define human-in-the-loop checkpoints, override authority, and escalation paths for high-impact AI outputs."
            ),
            new TopicRule(
                    "BIAS_FAIRNESS",
                    "Bias and Fairness",
                    true,
                    List.of("bias", "fairness", "discrimination", "equitable", "disparate impact", "protected class", "demographic"),
                    "Establish pre-deployment fairness testing, dataset representativeness checks, and ongoing bias monitoring."
            ),
            new TopicRule(
                    "TRANSPARENCY",
                    "Transparency and Explainability",
                    false,
                    List.of("transparency", "explainability", "interpretable", "disclosure", "notice", "documentation", "model card"),
                    "Require user disclosure when interacting with AI and maintain plain-language documentation of model behavior."
            ),
            new TopicRule(
                    "MONITORING_INCIDENT",
                    "Monitoring and Incident Management",
                    true,
                    List.of("monitoring", "incident", "drift", "logging", "audit trail", "escalation", "remediation", "alert"),
                    "Define continuous performance/drift monitoring, audit logging, and AI incident response and reporting procedures."
            ),
            new TopicRule(
                    "THIRD_PARTY",
                    "Third-Party / Vendor Risk",
                    false,
                    List.of("third-party", "third party", "vendor", "supplier", "sub-processor", "external provider", "sla", "dpa"),
                    "Include vendor due diligence, data processing agreements (DPAs), and third-party model risk assessment requirements."
            )
    );

    private final PolicyRepository policyRepository;
    private final PdfExtractionService pdfExtractionService;
    private final PolicyAiEnhancer policyAiEnhancer;
    private final ObjectMapper objectMapper;

    public PolicyAnalysisServiceImpl(
            PolicyRepository policyRepository,
            PdfExtractionService pdfExtractionService,
            PolicyAiEnhancer policyAiEnhancer,
            ObjectMapper objectMapper) {
        this.policyRepository = policyRepository;
        this.pdfExtractionService = pdfExtractionService;
        this.policyAiEnhancer = policyAiEnhancer;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<PolicyDocumentResponse> getAllPolicies() {
        return policyRepository.findAllByOrderByUploadedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PolicyDocumentResponse getPolicyById(Long id) {
        PolicyDocument doc = policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Policy document not found with id: " + id));
        return mapToResponse(doc);
    }

    @Override
    @Transactional
    public PolicyDocumentResponse uploadPolicy(MultipartFile file, String policyTitle) {
        PdfExtractionService.PdfProcessResult processed = pdfExtractionService.validateStoreAndExtract(file);

        String resolvedTitle = StringUtils.hasText(policyTitle)
                ? policyTitle.trim()
                : processed.originalFileName().replaceFirst("(?i)\\.pdf$", "");
        if (resolvedTitle.length() > 200) {
            resolvedTitle = resolvedTitle.substring(0, 200);
        }

        PolicyDocument doc = new PolicyDocument();
        doc.setPolicyTitle(resolvedTitle);
        doc.setOriginalFileName(processed.originalFileName());
        doc.setStoredFileName(processed.storedFileName());
        doc.setStoragePath(processed.storagePath());
        doc.setContentType(processed.contentType());
        doc.setFileSizeBytes(processed.fileSizeBytes());
        doc.setPageCount(processed.pageCount());
        doc.setOcrRequired(processed.ocrRequired());
        doc.setExtractedText(processed.extractedText());
        doc.setAnalysisStatus(processed.ocrRequired() ? "OCR_REQUIRED" : "UPLOADED");
        doc.setAnalysisMode("RULE_BASED");
        doc.setReviewStatus("PENDING_REVIEW");

        if (processed.ocrRequired()) {
            doc.setAnalysisSummary("Scanned or image-only PDF detected (no extractable text). OCR preprocessing is required before automated analysis.");
        }

        PolicyDocument saved = policyRepository.save(doc);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public PolicyDocumentResponse analyzePolicy(Long id) {
        PolicyDocument doc = policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Policy document not found with id: " + id));

        if (Boolean.TRUE.equals(doc.getOcrRequired()) || !StringUtils.hasText(doc.getExtractedText())) {
            doc.setOcrRequired(true);
            doc.setAnalysisStatus("OCR_REQUIRED");
            doc.setAnalysisMode("RULE_BASED");
            doc.setAnalysisSummary("OCR required: this PDF contains no extractable text (likely scanned images). Automated keyword analysis was skipped to avoid fabricated findings.");
            doc.setFindingsJson("[]");
            doc.setMissingControlsCount(null);
            doc.setAnalyzedAt(LocalDateTime.now());
            return mapToResponse(policyRepository.save(doc));
        }

        String text = doc.getExtractedText();
        List<String> sentences = splitIntoSegments(text);
        List<PolicyFindingDto> findings = new ArrayList<>();
        int missingCount = 0;

        for (TopicRule rule : GOVERNANCE_RULES) {
            List<String> matchedSnippets = new ArrayList<>();
            int keywordHits = 0;
            String lowerFull = text.toLowerCase(Locale.ROOT);

            for (String kw : rule.keywords()) {
                if (lowerFull.contains(kw)) {
                    keywordHits++;
                }
            }

            for (String seg : sentences) {
                String lowerSeg = seg.toLowerCase(Locale.ROOT);
                boolean matches = rule.keywords().stream().anyMatch(lowerSeg::contains);
                if (matches && matchedSnippets.size() < 2) {
                    matchedSnippets.add(seg.length() > 240 ? seg.substring(0, 240) + "..." : seg);
                }
            }

            String status;
            String severity;
            if (keywordHits >= 2) {
                status = "FOUND";
                severity = "LOW";
            } else if (keywordHits == 1) {
                status = "PARTIAL";
                severity = "MEDIUM";
            } else {
                status = "MISSING";
                severity = rule.highCriticality() ? "HIGH" : "MEDIUM";
                missingCount++;
            }

            findings.add(new PolicyFindingDto(
                    rule.key(),
                    rule.name(),
                    status,
                    severity,
                    "RULE_BASED",
                    matchedSnippets,
                    rule.recommendation()
            ));
        }

        StringBuilder summary = new StringBuilder();
        summary.append(String.format(
                "Rule-based analysis evaluated %d governance topics across %d page(s): %d topic(s) had no keyword matches (MISSING). ",
                GOVERNANCE_RULES.size(),
                doc.getPageCount() != null ? doc.getPageCount() : 0,
                missingCount
        ));

        String mode = "RULE_BASED";
        if (policyAiEnhancer.isConfigured()) {
            Optional<String> aiNote = policyAiEnhancer.generateOptionalAdvisory(doc.getPolicyTitle(), text, findings);
            if (aiNote.isPresent()) {
                mode = "RULE_BASED_AND_AI";
                summary.append("AI-generated advisory: ").append(aiNote.get()).append(" ");
            }
        }

        summary.append("Disclaimer: Keyword-based findings are assistive indicators only and do not certify regulatory or framework compliance. Human GRC review is required.");

        doc.setAnalysisStatus("ANALYZED");
        doc.setAnalysisMode(mode);
        doc.setAnalysisSummary(summary.toString());
        doc.setFindingsJson(serializeFindings(findings));
        doc.setMissingControlsCount(missingCount);
        doc.setAnalyzedAt(LocalDateTime.now());
        // Reset review state whenever re-analyzed
        doc.setReviewStatus("PENDING_REVIEW");
        doc.setReviewedBy(null);
        doc.setReviewerComments(null);
        doc.setReviewedAt(null);

        return mapToResponse(policyRepository.save(doc));
    }

    @Override
    @Transactional
    public PolicyDocumentResponse reviewPolicy(Long id, PolicyReviewRequest request) {
        PolicyDocument doc = policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Policy document not found with id: " + id));

        doc.setReviewStatus(request.getDecision().trim().toUpperCase());
        doc.setReviewedBy(request.getReviewedBy().trim());
        doc.setReviewerComments(request.getReviewerComments().trim());
        doc.setReviewedAt(LocalDateTime.now());

        return mapToResponse(policyRepository.save(doc));
    }

    private List<String> splitIntoSegments(String text) {
        String normalized = text.replace("\r\n", "\n").replace("\r", "\n");
        String[] rawLines = normalized.split("(?<=[.!?])\\s+|\\n+");
        List<String> segments = new ArrayList<>();
        for (String line : rawLines) {
            String trimmed = line.trim().replaceAll("\\s+", " ");
            if (trimmed.length() >= 15) {
                segments.add(trimmed);
            }
        }
        return segments;
    }

    private PolicyDocumentResponse mapToResponse(PolicyDocument doc) {
        PolicyDocumentResponse dto = new PolicyDocumentResponse();
        dto.setId(doc.getId());
        dto.setPolicyTitle(doc.getPolicyTitle());
        dto.setOriginalFileName(doc.getOriginalFileName());
        dto.setStoredFileName(doc.getStoredFileName());
        dto.setContentType(doc.getContentType());
        dto.setFileSizeBytes(doc.getFileSizeBytes());
        dto.setPageCount(doc.getPageCount());
        dto.setOcrRequired(doc.getOcrRequired());
        dto.setAnalysisStatus(doc.getAnalysisStatus());
        dto.setAnalysisMode(doc.getAnalysisMode());
        dto.setAnalysisSummary(doc.getAnalysisSummary());
        dto.setFindings(deserializeFindings(doc.getFindingsJson()));
        dto.setMissingControlsCount(doc.getMissingControlsCount());
        dto.setReviewStatus(doc.getReviewStatus());
        dto.setReviewedBy(doc.getReviewedBy());
        dto.setReviewerComments(doc.getReviewerComments());
        dto.setUploadedAt(doc.getUploadedAt());
        dto.setAnalyzedAt(doc.getAnalyzedAt());
        dto.setReviewedAt(doc.getReviewedAt());
        dto.setUpdatedAt(doc.getUpdatedAt());
        if (StringUtils.hasText(doc.getExtractedText())) {
            String text = doc.getExtractedText();
            dto.setTextPreview(text.length() > 500 ? text.substring(0, 500) + "..." : text);
        }
        return dto;
    }

    private String serializeFindings(List<PolicyFindingDto> findings) {
        try {
            return objectMapper.writeValueAsString(findings);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private List<PolicyFindingDto> deserializeFindings(String json) {
        if (!StringUtils.hasText(json)) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return List.of();
        }
    }
}
