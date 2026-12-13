package com.assureflow.controller;

import com.assureflow.dto.AiSystemRequest;
import com.assureflow.dto.AiSystemResponse;
import com.assureflow.service.AiSystemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai-systems")
public class AiSystemController {

    private final AiSystemService aiSystemService;

    public AiSystemController(AiSystemService aiSystemService) {
        this.aiSystemService = aiSystemService;
    }

    @GetMapping
    public ResponseEntity<List<AiSystemResponse>> getAllSystems(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String riskCategory) {
        return ResponseEntity.ok(aiSystemService.getAllSystems(query, riskCategory));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AiSystemResponse> getSystemById(@PathVariable Long id) {
        return ResponseEntity.ok(aiSystemService.getSystemById(id));
    }

    @PostMapping
    public ResponseEntity<AiSystemResponse> createSystem(@Valid @RequestBody AiSystemRequest request) {
        AiSystemResponse created = aiSystemService.createSystem(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AiSystemResponse> updateSystem(
            @PathVariable Long id,
            @Valid @RequestBody AiSystemRequest request) {
        return ResponseEntity.ok(aiSystemService.updateSystem(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSystem(@PathVariable Long id) {
        aiSystemService.deleteSystem(id);
        return ResponseEntity.noContent().build();
    }
}
