package com.abroadly.storage;

import com.abroadly.config.AppProperties;
import com.abroadly.exception.ApiException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;

@Service
@ConditionalOnProperty(name = "app.storage-mode", havingValue = "supabase")
public class SupabaseFileStorageService implements FileStorageService {
    private final HttpClient httpClient;
    private final String baseUrl;
    private final String serviceRoleKey;
    private final String bucket;

    public SupabaseFileStorageService(AppProperties props) {
        String rawUrl = props.supabaseUrl() == null ? "" : props.supabaseUrl().trim();
        if (!rawUrl.startsWith("https://")) {
            throw new IllegalStateException("SUPABASE_URL must start with https:// when STORAGE_MODE=supabase.");
        }
        if (props.supabaseServiceRoleKey() == null || props.supabaseServiceRoleKey().isBlank()) {
            throw new IllegalStateException("SUPABASE_SERVICE_ROLE_KEY must be set when STORAGE_MODE=supabase.");
        }
        this.baseUrl = rawUrl.replaceAll("/+$", "");
        this.serviceRoleKey = props.supabaseServiceRoleKey().trim();
        this.bucket = props.supabaseStorageBucket() == null || props.supabaseStorageBucket().isBlank()
                ? "abroadly-documents"
                : props.supabaseStorageBucket().trim().replaceAll("[^a-zA-Z0-9_-]", "");
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    @Override
    public String providerName() {
        return "supabase";
    }

    private URI objectUri(String storageKey) {
        FileValidationUtil.assertSafeStorageKey(storageKey);
        return URI.create(baseUrl + "/storage/v1/object/" + bucket + "/" + storageKey);
    }

    @Override
    public String save(UUID documentId, String storageKey, byte[] data, String mimeType) {
        try {
            HttpRequest req = HttpRequest.newBuilder(objectUri(storageKey))
                    .timeout(Duration.ofSeconds(30))
                    .header("Authorization", "Bearer " + serviceRoleKey)
                    .header("apikey", serviceRoleKey)
                    .header("Content-Type", mimeType)
                    .header("x-upsert", "true")
                    .POST(HttpRequest.BodyPublishers.ofByteArray(data))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() < 200 || res.statusCode() >= 300) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Failed to upload file to storage.");
            }
            return storageKey;
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Storage service unavailable.");
        }
    }

    @Override
    public byte[] load(UUID documentId, String storageKey) {
        try {
            HttpRequest req = HttpRequest.newBuilder(objectUri(storageKey))
                    .timeout(Duration.ofSeconds(30))
                    .header("Authorization", "Bearer " + serviceRoleKey)
                    .header("apikey", serviceRoleKey)
                    .GET()
                    .build();
            HttpResponse<byte[]> res = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (res.statusCode() == 404) {
                throw new ApiException(HttpStatus.NOT_FOUND, "Stored file not found.");
            }
            if (res.statusCode() < 200 || res.statusCode() >= 300) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Failed to download file from storage.");
            }
            return res.body();
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Storage service unavailable.");
        }
    }

    @Override
    public void delete(UUID documentId, String storageKey) {
        if (storageKey == null || storageKey.isBlank()) return;
        try {
            HttpRequest req = HttpRequest.newBuilder(objectUri(storageKey))
                    .timeout(Duration.ofSeconds(15))
                    .header("Authorization", "Bearer " + serviceRoleKey)
                    .header("apikey", serviceRoleKey)
                    .DELETE()
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.discarding());
        } catch (Exception ignored) {
            // Best-effort cleanup on remote storage
        }
    }
}
