package com.abroadly.storage;

import com.abroadly.entity.DocumentBlobEntity;
import com.abroadly.exception.ApiException;
import com.abroadly.repository.DocumentBlobRepository;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@ConditionalOnProperty(name = "app.storage-mode", havingValue = "database", matchIfMissing = true)
public class DatabaseFileStorageService implements FileStorageService {
    private final DocumentBlobRepository blobRepository;

    public DatabaseFileStorageService(DocumentBlobRepository blobRepository) {
        this.blobRepository = blobRepository;
    }

    @Override
    public String providerName() {
        return "database";
    }

    @Override
    public String save(UUID documentId, String storageKey, byte[] data, String mimeType) {
        DocumentBlobEntity blob = new DocumentBlobEntity();
        blob.setDocumentId(documentId);
        blob.setData(data);
        blob.setUpdatedAt(Instant.now());
        blobRepository.save(blob);
        return storageKey;
    }

    @Override
    public byte[] load(UUID documentId, String storageKey) {
        return blobRepository.findById(documentId)
                .map(DocumentBlobEntity::getData)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Stored file not found."));
    }

    @Override
    public void delete(UUID documentId, String storageKey) {
        blobRepository.deleteById(documentId);
    }
}
