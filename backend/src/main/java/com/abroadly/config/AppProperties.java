package com.abroadly.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        String jwtSecret,
        String jwtIssuer,
        long jwtTtlMinutes,
        String googleClientId,
        String ownerEmail,
        String allowedOrigins,
        String storageMode,
        String supabaseUrl,
        String supabaseServiceRoleKey,
        String supabaseStorageBucket
) {
    public List<String> parsedAllowedOrigins() {
        if (allowedOrigins == null || allowedOrigins.isBlank()) {
            return List.of();
        }
        return Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty() && !s.equals("*"))
                .toList();
    }

    public String normalizedOwnerEmail() {
        if (ownerEmail == null || ownerEmail.isBlank()) {
            return "";
        }
        return ownerEmail.trim().toLowerCase(Locale.ROOT);
    }
}
