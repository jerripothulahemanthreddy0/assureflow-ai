package com.assureflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PolicyControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private byte[] createPdfBytes(String... lines) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            if (lines.length > 0) {
                try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                    cs.beginText();
                    cs.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                    cs.setLeading(14.5f);
                    cs.newLineAtOffset(50, 720);
                    for (String line : lines) {
                        cs.showText(line);
                        cs.newLine();
                    }
                    cs.endText();
                }
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    @Test
    void uploadExtractAnalyzeAndReviewFlow() throws Exception {
        byte[] pdfBytes = createPdfBytes(
                "Enterprise AI Governance Policy",
                "Purpose and Scope: This policy defines the intended use and scope of internal AI systems.",
                "Data Privacy: Teams must apply data minimization and protect personal data and PII.",
                "Information Security: All models require encryption, authentication, and access control.",
                "Human Oversight: High-impact decisions require human-in-the-loop manual review."
        );

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "ai-governance-policy.pdf",
                "application/pdf",
                pdfBytes
        );

        MvcResult uploadResult = mockMvc.perform(multipart("/api/policies/upload")
                        .file(file)
                        .param("policyTitle", "Enterprise AI Governance Policy"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.policyTitle").value("Enterprise AI Governance Policy"))
                .andExpect(jsonPath("$.originalFileName").value("ai-governance-policy.pdf"))
                .andExpect(jsonPath("$.ocrRequired").value(false))
                .andExpect(jsonPath("$.analysisStatus").value("UPLOADED"))
                .andExpect(jsonPath("$.reviewStatus").value("PENDING_REVIEW"))
                .andReturn();

        JsonNode uploaded = objectMapper.readTree(uploadResult.getResponse().getContentAsString());
        long policyId = uploaded.get("id").asLong();
        assertNotEquals("ai-governance-policy.pdf", uploaded.get("storedFileName").asText());
        assertTrue(uploaded.get("storedFileName").asText().endsWith(".pdf"));

        // Analyze policy
        MvcResult analyzeResult = mockMvc.perform(post("/api/policies/" + policyId + "/analyze"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.analysisStatus").value("ANALYZED"))
                .andExpect(jsonPath("$.analysisMode").value("RULE_BASED"))
                .andExpect(jsonPath("$.findings.length()").value(8))
                .andExpect(jsonPath("$.findings[0].source").value("RULE_BASED"))
                .andReturn();

        JsonNode analyzed = objectMapper.readTree(analyzeResult.getResponse().getContentAsString());
        assertTrue(analyzed.get("missingControlsCount").asInt() >= 1);

        // Retrieve list & detail
        mockMvc.perform(get("/api/policies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(get("/api/policies/" + policyId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.findings.length()").value(8));

        // Human review
        String reviewBody = """
                {
                  "reviewedBy": "GRC Lead",
                  "decision": "ACCEPTED",
                  "reviewerComments": "Verified missing third-party vendor section will be added in v2."
                }
                """;

        mockMvc.perform(patch("/api/policies/" + policyId + "/review")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(reviewBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reviewStatus").value("ACCEPTED"))
                .andExpect(jsonPath("$.reviewedBy").value("GRC Lead"))
                .andExpect(jsonPath("$.reviewedAt").isNotEmpty());
    }

    @Test
    void handlesScannedPdfGracefullyWithOcrRequired() throws Exception {
        byte[] blankPdf = createPdfBytes(); // 1 blank page, no extractable text
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "scanned-policy.pdf",
                "application/pdf",
                blankPdf
        );

        MvcResult uploadResult = mockMvc.perform(multipart("/api/policies/upload").file(file))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ocrRequired").value(true))
                .andExpect(jsonPath("$.analysisStatus").value("OCR_REQUIRED"))
                .andReturn();

        long id = objectMapper.readTree(uploadResult.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/policies/" + id + "/analyze"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.analysisStatus").value("OCR_REQUIRED"))
                .andExpect(jsonPath("$.findings.length()").value(0));
    }

    @Test
    void rejectsNonPdfAndSpoofedFiles() throws Exception {
        MockMultipartFile textFile = new MockMultipartFile(
                "file",
                "notes.txt",
                "text/plain",
                "Not a PDF".getBytes(StandardCharsets.UTF_8)
        );

        mockMvc.perform(multipart("/api/policies/upload").file(textFile))
                .andExpect(status().isBadRequest());

        MockMultipartFile spoofedPdf = new MockMultipartFile(
                "file",
                "fake.pdf",
                "application/pdf",
                "Plain text pretending to be PDF".getBytes(StandardCharsets.UTF_8)
        );

        mockMvc.perform(multipart("/api/policies/upload").file(spoofedPdf))
                .andExpect(status().isBadRequest());
    }
}
