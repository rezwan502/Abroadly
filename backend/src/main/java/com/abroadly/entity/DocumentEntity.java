package com.abroadly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "documents")
public class DocumentEntity {
    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 255)
    private String filename;

    @Column(nullable = false, length = 64)
    private String category = "Other";

    @Column(nullable = false, length = 500)
    private String description = "";

    @Column(nullable = false, length = 32)
    private String version = "v1.0";

    @Column(name = "target_scope", nullable = false, length = 160)
    private String targetScope = "All Universities";

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Column(name = "size_label", nullable = false, length = 32)
    private String sizeLabel = "Template";

    @Column(name = "mime_type", length = 128)
    private String mimeType;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "storage_provider", nullable = false, length = 24)
    private String storageProvider = "none";

    @Column(name = "storage_key", length = 255)
    private String storageKey;

    @Column(name = "has_uploaded_file", nullable = false)
    private boolean hasUploadedFile;

    @Column(name = "updated_at", nullable = false)
    private LocalDate updatedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public String getTargetScope() { return targetScope; }
    public void setTargetScope(String targetScope) { this.targetScope = targetScope; }
    public long getSizeBytes() { return sizeBytes; }
    public void setSizeBytes(long sizeBytes) { this.sizeBytes = sizeBytes; }
    public String getSizeLabel() { return sizeLabel; }
    public void setSizeLabel(String sizeLabel) { this.sizeLabel = sizeLabel; }
    public String getMimeType() { return mimeType; }
    public void setMimeType(String mimeType) { this.mimeType = mimeType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getStorageProvider() { return storageProvider; }
    public void setStorageProvider(String storageProvider) { this.storageProvider = storageProvider; }
    public String getStorageKey() { return storageKey; }
    public void setStorageKey(String storageKey) { this.storageKey = storageKey; }
    public boolean isHasUploadedFile() { return hasUploadedFile; }
    public void setHasUploadedFile(boolean hasUploadedFile) { this.hasUploadedFile = hasUploadedFile; }
    public LocalDate getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDate updatedAt) { this.updatedAt = updatedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
