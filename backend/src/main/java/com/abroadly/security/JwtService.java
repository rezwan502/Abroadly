package com.abroadly.security;

import com.abroadly.config.AppProperties;
import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.MACVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.text.ParseException;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
public class JwtService {
    private final byte[] secretBytes;
    private final String issuer;
    private final long ttlMinutes;
    private final String ownerEmail;

    public JwtService(AppProperties props) {
        if (props.jwtSecret() == null || props.jwtSecret().isBlank()) {
            throw new IllegalStateException("JWT_SECRET environment variable must be configured.");
        }
        byte[] decoded = tryDecodeBase64(props.jwtSecret());
        if (decoded.length < 32) {
            throw new IllegalStateException("JWT_SECRET must be at least 32 random bytes.");
        }
        this.ownerEmail = props.normalizedOwnerEmail();
        if (this.ownerEmail.isEmpty() || !this.ownerEmail.contains("@")) {
            throw new IllegalStateException("OWNER_EMAIL environment variable must be configured.");
        }
        this.secretBytes = decoded;
        this.issuer = props.jwtIssuer() == null || props.jwtIssuer().isBlank() ? "abroadly-api" : props.jwtIssuer();
        this.ttlMinutes = Math.max(15, Math.min(props.jwtTtlMinutes(), 1440));
    }

    private static byte[] tryDecodeBase64(String raw) {
        String trimmed = raw.trim();
        try {
            byte[] b64 = Base64.getDecoder().decode(trimmed);
            if (b64.length >= 32) return b64;
        } catch (IllegalArgumentException ignored) {
            // Fall through to raw UTF-8 bytes check
        }
        return trimmed.getBytes(StandardCharsets.UTF_8);
    }

    public record IssuedToken(String token, long expiresAtEpochSeconds) {}

    public IssuedToken issue(String email, String name) {
        try {
            String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
            Instant now = Instant.now();
            Instant exp = now.plusSeconds(ttlMinutes * 60);
            JWTClaimsSet claims = new JWTClaimsSet.Builder()
                    .issuer(issuer)
                    .subject(normalizedEmail)
                    .claim("name", name)
                    .jwtID(UUID.randomUUID().toString())
                    .issueTime(Date.from(now))
                    .expirationTime(Date.from(exp))
                    .build();

            SignedJWT jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.HS256), claims);
            jwt.sign(new MACSigner(secretBytes));
            return new IssuedToken(jwt.serialize(), exp.getEpochSecond());
        } catch (JOSEException ex) {
            throw new IllegalStateException("Failed to sign session token.", ex);
        }
    }

    public Optional<AuthenticatedUser> verify(String token) {
        if (token == null || token.isBlank() || token.length() > 4096) {
            return Optional.empty();
        }
        try {
            SignedJWT jwt = SignedJWT.parse(token);
            if (!JWSAlgorithm.HS256.equals(jwt.getHeader().getAlgorithm())) {
                return Optional.empty();
            }
            if (!jwt.verify(new MACVerifier(secretBytes))) {
                return Optional.empty();
            }
            JWTClaimsSet claims = jwt.getJWTClaimsSet();
            if (!issuer.equals(claims.getIssuer())) {
                return Optional.empty();
            }
            Date exp = claims.getExpirationTime();
            if (exp == null || exp.toInstant().isBefore(Instant.now())) {
                return Optional.empty();
            }
            String subject = claims.getSubject();
            if (subject == null || subject.isBlank()) {
                return Optional.empty();
            }
            String normalizedSubject = subject.trim().toLowerCase(Locale.ROOT);
            if (!normalizedSubject.equals(ownerEmail)) {
                return Optional.empty();
            }
            String name = claims.getStringClaim("name");
            return Optional.of(new AuthenticatedUser(normalizedSubject, name == null ? normalizedSubject : name));
        } catch (ParseException | JOSEException | IllegalArgumentException ex) {
            return Optional.empty();
        }
    }
}
