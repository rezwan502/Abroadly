package com.abroadly.controller;

import com.abroadly.dto.Dtos.RecommenderDeltaRequest;
import com.abroadly.dto.Dtos.RecommenderDto;
import com.abroadly.dto.Dtos.RecommenderRequest;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/recommenders")
public class RecommenderController {
    private final WorkspaceService service;

    public RecommenderController(WorkspaceService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<RecommenderDto> create(@Valid @RequestBody RecommenderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createRecommender(req));
    }

    @PatchMapping("/{id}/count")
    public ResponseEntity<RecommenderDto> adjustCount(
            @PathVariable UUID id,
            @Valid @RequestBody RecommenderDeltaRequest req
    ) {
        return ResponseEntity.ok(service.adjustRecommender(id, req.delta()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.deleteRecommender(id);
        return ResponseEntity.noContent().build();
    }
}
