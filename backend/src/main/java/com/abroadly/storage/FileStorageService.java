package com.abroadly.storage;

import java.util.UUID;

public interface FileStorageService {
    String providerName();
    String save(UUID documentId, String storageKey, byte[] data, String mimeType);
    byte[] load(UUID documentId, String storageKey);
    void delete(UUID documentId, String storageKey);
}
