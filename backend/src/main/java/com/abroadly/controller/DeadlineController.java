package com.abroadly.controller;

import com.abroadly.dto.Dtos.CustomDeadlineDto;
import com.abroadly.dto.Dtos.CustomDeadlineRequest;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/deadlines")
public class DeadlineController {
    private final WorkspaceService service;

    public DeadlineController(WorkspaceService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<CustomDeadlineDto> create(@Valid @RequestBody CustomDeadlineRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createDeadline(req));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<CustomDeadlineDto> toggle(@PathVariable UUID id) {
        return ResponseEntity.ok(service.toggleDeadline(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.deleteDeadline(id);
        return ResponseEntity.noContent().build();
    }
}
