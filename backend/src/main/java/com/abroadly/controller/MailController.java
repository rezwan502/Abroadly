package com.abroadly.controller;

import com.abroadly.dto.Dtos.MailDraftDto;
import com.abroadly.dto.Dtos.ProfessorDto;
import com.abroadly.dto.Dtos.SaveDraftRequest;
import com.abroadly.dto.Dtos.SendMailRequest;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mail")
public class MailController {
    private final WorkspaceService service;

    public MailController(WorkspaceService service) {
        this.service = service;
    }

    @PutMapping("/drafts/{professorId}")
    public ResponseEntity<MailDraftDto> saveDraft(
            @PathVariable UUID professorId,
            @Valid @RequestBody SaveDraftRequest req
    ) {
        return ResponseEntity.ok(service.saveDraft(professorId, req));
    }

    @PostMapping("/send")
    public ResponseEntity<ProfessorDto> send(@Valid @RequestBody SendMailRequest req) {
        return ResponseEntity.ok(service.sendMail(req));
    }
}
