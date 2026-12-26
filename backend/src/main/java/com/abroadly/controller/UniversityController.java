package com.abroadly.controller;

import com.abroadly.dto.Dtos.UniversityDto;
import com.abroadly.dto.Dtos.UniversityPatch;
import com.abroadly.dto.Dtos.UniversityRequest;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/universities")
public class UniversityController {
    private final WorkspaceService service;

    public UniversityController(WorkspaceService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<UniversityDto> create(@Valid @RequestBody UniversityRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createUniversity(req));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<UniversityDto> patch(
            @PathVariable UUID id,
            @Valid @RequestBody UniversityPatch patch
    ) {
        return ResponseEntity.ok(service.patchUniversity(id, patch));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.deleteUniversity(id);
        return ResponseEntity.noContent().build();
    }
}
