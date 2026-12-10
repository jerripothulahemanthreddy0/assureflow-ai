package com.careerpilot.module.resume.service;

import com.careerpilot.common.exception.ResourceNotFoundException;
import com.careerpilot.module.resume.dto.ParsedResumeDto;
import com.careerpilot.module.skillgap.engine.SkillGapAnalyzerEngine;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeParserServiceImpl implements ResumeParserService {

    private final SkillGapAnalyzerEngine skillGapAnalyzerEngine;

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(\\+?\\d{1,3}[-.\\s]?)?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}"
    );

    @Override
    public ParsedResumeDto parseResumePdf(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded resume file is empty or missing.");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename != null && !originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("Only PDF format documents are supported for resume extraction.");
        }

        // Limit file size to 10MB
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("Resume file size exceeds maximum limit of 10MB.");
        }

        String rawText;
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            if (document.isEncrypted()) {
                throw new IllegalArgumentException("Password-protected or encrypted PDF documents cannot be processed.");
            }
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            rawText = stripper.getText(document);
        } catch (IOException e) {
            log.error("Failed to parse PDF resume: {}", e.getMessage(), e);
            throw new IllegalArgumentException("Could not extract text from the provided PDF: " + e.getMessage());
        }

        if (!StringUtils.hasText(rawText)) {
            throw new IllegalArgumentException("The PDF file does not contain readable text content (it may be a scanned image).");
        }

        // Extract Email
        String email = extractEmail(rawText);

        // Extract Phone
        String phone = extractPhone(rawText);

        // Extract Technical Skills using existing dictionary engine
        SkillGapAnalyzerEngine.AnalysisResult analysis = skillGapAnalyzerEngine.analyze(rawText, Collections.emptyList());
        List<String> skills = new ArrayList<>(analysis.extractedRequiredSkills());

        // Extract Sections
        String summary = extractSection(rawText, List.of("summary", "profile", "objective", "about me", "professional summary"));
        String experience = extractSection(rawText, List.of("experience", "work history", "employment", "professional experience"));
        String education = extractSection(rawText, List.of("education", "academic background", "qualifications", "degrees"));

        // Fallback for summary: First paragraph if not explicitly identified
        if (!StringUtils.hasText(summary)) {
            String[] paragraphs = rawText.split("\\n\\s*\\n");
            for (String p : paragraphs) {
                String trimmed = p.trim();
                if (trimmed.length() > 60 && !trimmed.contains("@") && !trimmed.contains("http")) {
                    summary = trimmed.length() > 500 ? trimmed.substring(0, 500) + "..." : trimmed;
                    break;
                }
            }
        }

        String baseName = originalFilename != null ? originalFilename.replaceFirst("(?i)\\.pdf$", "") : "Resume";
        String suggestedTitle = baseName.replaceAll("[_-]", " ").trim();
        String suggestedTargetRole = detectTargetRole(rawText, skills);

        return ParsedResumeDto.builder()
                .fileName(originalFilename)
                .fileSizeBytes(file.getSize())
                .rawText(rawText)
                .extractedEmail(email)
                .extractedPhone(phone)
                .extractedSkills(skills)
                .suggestedTitle(suggestedTitle)
                .suggestedTargetRole(suggestedTargetRole)
                .summary(summary)
                .experienceText(experience)
                .educationText(education)
                .build();
    }

    private String extractEmail(String text) {
        Matcher matcher = EMAIL_PATTERN.matcher(text);
        if (matcher.find()) {
            return matcher.group();
        }
        return null;
    }

    private String extractPhone(String text) {
        Matcher matcher = PHONE_PATTERN.matcher(text);
        if (matcher.find()) {
            return matcher.group().trim();
        }
        return null;
    }

    private String extractSection(String fullText, List<String> headerSynonyms) {
        String lower = fullText.toLowerCase();
        int bestStart = -1;

        for (String syn : headerSynonyms) {
            Pattern p = Pattern.compile("(?i)(^|\\n)\\s*" + Pattern.quote(syn) + "\\s*[:\\n]");
            Matcher m = p.matcher(fullText);
            if (m.find()) {
                bestStart = m.end();
                break;
            }
        }

        if (bestStart == -1) return null;

        // Cut text up to next section or up to 1000 characters
        int end = Math.min(bestStart + 800, fullText.length());
        String section = fullText.substring(bestStart, end).trim();
        return section.length() > 700 ? section.substring(0, 700) + "..." : section;
    }

    private String detectTargetRole(String text, List<String> skills) {
        String lower = text.toLowerCase();
        if (lower.contains("full stack") || (skills.contains("React") && skills.contains("Java"))) {
            return "Full Stack Software Engineer";
        } else if (lower.contains("frontend") || lower.contains("front end") || skills.contains("React")) {
            return "Frontend Engineer";
        } else if (lower.contains("backend") || lower.contains("back end") || skills.contains("Spring Boot")) {
            return "Backend Java Engineer";
        } else if (lower.contains("devops") || skills.contains("Kubernetes") || skills.contains("Terraform")) {
            return "Cloud & DevOps Engineer";
        }
        return "Software Engineer";
    }
}
