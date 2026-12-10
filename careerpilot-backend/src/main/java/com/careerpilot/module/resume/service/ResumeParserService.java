package com.careerpilot.module.resume.service;

import com.careerpilot.module.resume.dto.ParsedResumeDto;
import org.springframework.web.multipart.MultipartFile;

public interface ResumeParserService {
    ParsedResumeDto parseResumePdf(MultipartFile file);
}
