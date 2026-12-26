package com.abroadly.storage;

import com.abroadly.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

public final class FileValidationUtil {
    public static final long MAX_FILE_BYTES = 15L * 1024L * 1024L; // 15 MB

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "doc", "docx", "txt", "md", "rtf", "png", "jpg", "jpeg", "webp", "zip"
    );

    private static final Map<String, String> SAFE_MIME_BY_EXT = Map.ofEntries(
            Map.entry("pdf", "application/pdf"),
            Map.entry("doc", "application/msword"),
            Map.entry("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
            Map.entry("txt", "text/plain"),
            Map.entry("md", "text/markdown"),
            Map.entry("rtf", "application/rtf"),
            Map.entry("png", "image/png"),
            Map.entry("jpg", "image/jpeg"),
            Map.entry("jpeg", "image/jpeg"),
            Map.entry("webp", "image/webp"),
            Map.entry("zip", "application/zip")
    );

    private static final Pattern SAFE_STORAGE_KEY =
            Pattern.compile("^uploads/[0-9a-f\\-]{36}\\.[a-z0-9]{2,5}$");

    private FileValidationUtil() {}

    public record ValidatedUpload(String safeFilename, String extension, String mimeType, byte[] bytes) {}

    public static ValidatedUpload validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please select a non-empty file.");
        }
        if (file.getSize() > MAX_FILE_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "File exceeds the 15 MB size limit.");
        }

        String safeName = sanitizeFilename(file.getOriginalFilename());
        String ext = extractExtension(safeName);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, MD, RTF, PNG, JPG, WEBP, ZIP."
            );
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read uploaded file.");
        }
        if (bytes.length == 0 || bytes.length > MAX_FILE_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file size.");
        }

        verifyMagicBytes(ext, bytes);
        return new ValidatedUpload(safeName, ext, SAFE_MIME_BY_EXT.getOrDefault(ext, "application/octet-stream"), bytes);
    }

    public static String sanitizeFilename(String original) {
        if (original == null || original.isBlank()) {
            return "document.pdf";
        }
        // Strip any directory segments and control characters
        String base = original.replace('\\', '/');
        int slash = base.lastIndexOf('/');
        if (slash >= 0) {
            base = base.substring(slash + 1);
        }
        base = base.replaceAll("[^a-zA-Z0-9._-]", "_").replaceAll("_{2,}", "_");
        if (base.startsWith(".")) {
            base = "file" + base;
        }
        if (base.length() > 140) {
            String ext = extractExtension(base);
            base = base.substring(0, 130) + (ext.isEmpty() ? "" : "." + ext);
        }
        return base.isBlank() ? "document.pdf" : base;
    }

    public static String extractExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) return "";
        return filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    public static String buildStorageKey(String extension) {
        String key = "uploads/" + UUID.randomUUID() + "." + extension;
        if (!SAFE_STORAGE_KEY.matcher(key).matches()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid storage path generated.");
        }
        return key;
    }

    public static void assertSafeStorageKey(String key) {
        if (key == null || !SAFE_STORAGE_KEY.matcher(key).matches()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file storage key.");
        }
    }

    public static String formatSize(long bytes) {
        if (bytes <= 0) return "0 KB";
        if (bytes < 1024) return bytes + " B";
        double kb = bytes / 1024.0;
        if (kb < 1024) return Math.max(1, Math.round(kb)) + " KB";
        return String.format(Locale.US, "%.1f MB", kb / 1024.0);
    }

    private static void verifyMagicBytes(String ext, byte[] data) {
        switch (ext) {
            case "pdf" -> {
                if (!startsWith(data, 0x25, 0x50, 0x44, 0x46)) { // %PDF
                    throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid PDF.");
                }
            }
            case "png" -> {
                if (!startsWith(data, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid PNG image.");
                }
            }
            case "jpg", "jpeg" -> {
                if (!startsWith(data, 0xFF, 0xD8, 0xFF)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid JPEG image.");
                }
            }
            case "webp" -> {
                if (data.length < 12 || !startsWith(data, 0x52, 0x49, 0x46, 0x46)
                        || data[8] != 'W' || data[9] != 'E' || data[10] != 'B' || data[11] != 'P') {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid WEBP image.");
                }
            }
            case "zip", "docx" -> {
                if (!startsWith(data, 0x50, 0x4B, 0x03, 0x04)
                        && !startsWith(data, 0x50, 0x4B, 0x05, 0x06)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid DOCX/ZIP archive.");
                }
            }
            case "doc" -> {
                if (!startsWith(data, 0xD0, 0xCF, 0x11, 0xE0)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid DOC file.");
                }
            }
            case "rtf" -> {
                if (!startsWith(data, 0x7B, 0x5C, 0x72, 0x74, 0x66)) { // {\rtf
                    throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match a valid RTF file.");
                }
            }
            default -> {
                // txt / md: reject obvious binary/executable headers
                if (startsWith(data, 0x4D, 0x5A) || startsWith(data, 0x7F, 0x45, 0x4C, 0x46)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Executable files are not allowed.");
                }
            }
        }
    }

    private static boolean startsWith(byte[] data, int... sig) {
        if (data.length < sig.length) return false;
        for (int i = 0; i < sig.length; i++) {
            if ((data[i] & 0xFF) != sig[i]) return false;
        }
        return true;
    }
}
