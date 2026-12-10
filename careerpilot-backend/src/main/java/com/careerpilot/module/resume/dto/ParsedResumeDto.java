package com.careerpilot.module.resume.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParsedResumeDto {
    private String fileName;
    private long fileSizeBytes;
    private String rawText;
    private String extractedEmail;
    private String extractedPhone;
    private List<String> extractedSkills;
    private String suggestedTitle;
    private String suggestedTargetRole;
    private String summary;
    private String experienceText;
    private String educationText;
}
