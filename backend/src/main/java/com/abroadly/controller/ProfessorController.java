package com.abroadly.controller;

import com.abroadly.dto.Dtos.FeedbackRequest;
import com.abroadly.dto.Dtos.ProfessorDto;
import com.abroadly.dto.Dtos.ProfessorRequest;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/professors")
public class ProfessorController {
    private final WorkspaceService service;

    public ProfessorController(WorkspaceService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ProfessorDto> create(@Valid @RequestBody ProfessorRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createProfessor(req));
    }

    @PostMapping("/{id}/feedback")
    public ResponseEntity<ProfessorDto> updateFeedback(
            @PathVariable UUID id,
            @Valid @RequestBody FeedbackRequest req
    ) {
        return ResponseEntity.ok(service.updateFeedback(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.deleteProfessor(id);
        return ResponseEntity.noContent().build();
    }
}
