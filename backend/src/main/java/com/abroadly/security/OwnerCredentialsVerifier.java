package com.abroadly.security;

import com.abroadly.config.AppProperties;
import com.abroadly.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;

@Service
public class OwnerCredentialsVerifier {
    private static final int BCRYPT_STRENGTH = 12;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(BCRYPT_STRENGTH);
    private final String ownerEmail;
    private final byte[] ownerEmailBytes;
    private final String ownerPasswordHash;
    private final String ownerName;
    private final String timingSafeDummyHash;

    public record VerifiedOwner(String email, String name) {}

    public OwnerCredentialsVerifier(AppProperties props) {
        this.ownerEmail = props.normalizedOwnerEmail();
        this.ownerPasswordHash = props.ownerPasswordHash() == null ? "" : props.ownerPasswordHash().trim();
        this.ownerName = props.resolvedOwnerName();

        if (this.ownerEmail.isEmpty() || !this.ownerEmail.contains("@")) {
            throw new IllegalStateException("OWNER_EMAIL environment variable must be configured.");
        }
        if (this.ownerPasswordHash.isEmpty() || !this.ownerPasswordHash.startsWith("$2")) {
            throw new IllegalStateException(
                    "OWNER_PASSWORD_HASH environment variable must be a valid BCrypt hash."
            );
        }
        this.ownerEmailBytes = this.ownerEmail.getBytes(StandardCharsets.UTF_8);
        this.timingSafeDummyHash = encoder.encode("invalid-timing-probe-placeholder");
    }

    public VerifiedOwner verify(String rawEmail, String rawPassword) {
        if (rawEmail == null || rawPassword == null || rawEmail.isBlank() || rawPassword.isBlank()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        String normalizedInput = rawEmail.trim().toLowerCase(Locale.ROOT);
        boolean emailMatches = MessageDigest.isEqual(
                ownerEmailBytes,
                normalizedInput.getBytes(StandardCharsets.UTF_8)
        );
        // Always run BCrypt verification to avoid leaking email validity via response timing
        boolean passwordMatches = encoder.matches(
                rawPassword,
                emailMatches ? ownerPasswordHash : timingSafeDummyHash
        );
        if (!emailMatches || !passwordMatches) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        return new VerifiedOwner(ownerEmail, ownerName);
    }
}
