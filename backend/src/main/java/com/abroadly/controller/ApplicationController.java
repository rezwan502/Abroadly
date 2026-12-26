package com.abroadly.controller;

import com.abroadly.dto.Dtos.ApplicationDto;
import com.abroadly.dto.Dtos.ApplicationPatch;
import com.abroadly.dto.Dtos.ApplicationRequest;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {
    private final WorkspaceService service;

    public ApplicationController(WorkspaceService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ApplicationDto> create(@Valid @RequestBody ApplicationRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createApplication(req));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApplicationDto> patch(
            @PathVariable UUID id,
            @Valid @RequestBody ApplicationPatch patch
    ) {
        return ResponseEntity.ok(service.patchApplication(id, patch));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.deleteApplication(id);
        return ResponseEntity.noContent().build();
    }
}
