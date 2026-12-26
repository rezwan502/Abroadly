package com.abroadly.controller;

import com.abroadly.dto.Dtos.DocumentDto;
import com.abroadly.dto.Dtos.DocumentMetaPatch;
import com.abroadly.service.WorkspaceService;
import com.abroadly.service.WorkspaceService.DownloadPayload;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
public class DocumentController {
    private final WorkspaceService service;

    public DocumentController(WorkspaceService service) {
        this.service = service;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentDto> upload(
            @RequestParam("title") String title,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "version", required = false) String version,
            @RequestParam(value = "targetScope", required = false) String targetScope,
            @RequestParam(value = "status", defaultValue = "Draft") String status,
            @RequestParam(value = "file", required = false) MultipartFile file
    ) {
        DocumentDto created = service.createDocument(
                title, category, description, version, targetScope, status, file
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping(value = "/{id}/file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentDto> replaceFile(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(service.replaceDocumentFile(id, file));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<DocumentDto> patchMeta(
            @PathVariable UUID id,
            @Valid @RequestBody DocumentMetaPatch patch
    ) {
        return ResponseEntity.ok(service.patchDocumentMeta(id, patch));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> download(@PathVariable UUID id) {
        DownloadPayload payload = service.downloadDocument(id);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(payload.safeFilename(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(payload.mimeType()))
                .contentLength(payload.bytes().length)
                .body(payload.bytes());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }
}
