package com.abroadly.controller;

import com.abroadly.dto.Dtos.WorkspaceDto;
import com.abroadly.service.WorkspaceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/workspace")
public class WorkspaceController {
    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    @GetMapping
    public ResponseEntity<WorkspaceDto> loadWorkspace() {
        return ResponseEntity.ok(workspaceService.getWorkspace());
    }

    @DeleteMapping("/reset")
    public ResponseEntity<Void> resetWorkspace() {
        workspaceService.resetWorkspace();
        return ResponseEntity.noContent().build();
    }
}
