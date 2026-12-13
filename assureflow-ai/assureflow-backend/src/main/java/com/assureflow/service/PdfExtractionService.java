package com.assureflow.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.UUID;

@Service
public class PdfExtractionService {

    private final Path uploadRoot;
    private final long maxFileSizeBytes;

    public PdfExtractionService(
            @Value("${assureflow.policy.upload-dir:./uploads/policies}") String uploadDir,
            @Value("${assureflow.policy.max-file-size-bytes:10485760}") long maxFileSizeBytes) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.maxFileSizeBytes = maxFileSizeBytes;
    }

    public record PdfProcessResult(
            String originalFileName,
            String storedFileName,
            String storagePath,
            String contentType,
            long fileSizeBytes,
            int pageCount,
            boolean ocrRequired,
            String extractedText
    ) {}

    public PdfProcessResult validateStoreAndExtract(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Policy PDF file is required and must not be empty.");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw new IllegalArgumentException("File exceeds maximum allowed size of " + (maxFileSizeBytes / (1024 * 1024)) + " MB.");
        }

        String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "policy.pdf");
        if (!originalName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new IllegalArgumentException("Only PDF documents (.pdf) are accepted.");
        }

        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase(Locale.ROOT) : "";
        if (!contentType.equals("application/pdf") && !contentType.equals("application/x-pdf")) {
            throw new IllegalArgumentException("Invalid file content type. Only application/pdf is accepted.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new IllegalArgumentException("Unable to read uploaded PDF file.");
        }

        if (!hasPdfMagicHeader(bytes)) {
            throw new IllegalArgumentException("Uploaded file is not a valid PDF document.");
        }

        int pageCount;
        String extractedText;
        try (PDDocument document = Loader.loadPDF(bytes)) {
            pageCount = document.getNumberOfPages();
            PDFTextStripper stripper = new PDFTextStripper();
            extractedText = stripper.getText(document);
        } catch (IOException ex) {
            throw new IllegalArgumentException("Failed to parse PDF document: " + ex.getMessage());
        }

        String cleanedText = extractedText != null ? extractedText.trim() : "";
        boolean ocrRequired = countAlphanumeric(cleanedText) < 30;

        String serverFileName = UUID.randomUUID() + ".pdf";
        try {
            Files.createDirectories(uploadRoot);
            Path targetPath = uploadRoot.resolve(serverFileName).normalize();
            if (!targetPath.startsWith(uploadRoot)) {
                throw new IllegalArgumentException("Invalid storage path.");
            }
            Files.write(targetPath, bytes);

            return new PdfProcessResult(
                    originalName,
                    serverFileName,
                    targetPath.toString(),
                    "application/pdf",
                    bytes.length,
                    pageCount,
                    ocrRequired,
                    cleanedText
            );
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded policy PDF safely: " + ex.getMessage(), ex);
        }
    }

    private boolean hasPdfMagicHeader(byte[] bytes) {
        return bytes.length >= 4
                && bytes[0] == '%'
                && bytes[1] == 'P'
                && bytes[2] == 'D'
                && bytes[3] == 'F';
    }

    private int countAlphanumeric(String text) {
        int count = 0;
        for (int i = 0; i < text.length(); i++) {
            if (Character.isLetterOrDigit(text.charAt(i))) {
                count++;
            }
        }
        return count;
    }
}
