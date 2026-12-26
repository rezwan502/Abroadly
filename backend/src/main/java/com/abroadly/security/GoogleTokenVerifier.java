package com.abroadly.security;

import com.abroadly.config.AppProperties;
import com.abroadly.exception.ApiException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.jwk.source.RemoteJWKSet;
import com.nimbusds.jose.proc.JWSKeySelector;
import com.nimbusds.jose.proc.JWSVerificationKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jose.util.DefaultResourceRetriever;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.proc.ConfigurableJWTProcessor;
import com.nimbusds.jwt.proc.DefaultJWTClaimsVerifier;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
public class GoogleTokenVerifier {
    private static final String GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
    private static final Set<String> VALID_ISSUERS = Set.of("https://accounts.google.com", "accounts.google.com");

    private final ConfigurableJWTProcessor<SecurityContext> jwtProcessor;
    private final String googleClientId;
    private final String ownerEmail;

    public record GoogleIdentity(String sub, String email, String name, String pictureUrl) {}

    public GoogleTokenVerifier(AppProperties props) {
        this.googleClientId = props.googleClientId() == null ? "" : props.googleClientId().trim();
        this.ownerEmail = props.normalizedOwnerEmail();
        if (this.googleClientId.isEmpty()) {
            throw new IllegalStateException("GOOGLE_CLIENT_ID environment variable must be configured.");
        }
        if (this.ownerEmail.isEmpty() || !this.ownerEmail.contains("@")) {
            throw new IllegalStateException("OWNER_EMAIL environment variable must be configured.");
        }

        try {
            DefaultResourceRetriever retriever = new DefaultResourceRetriever(5000, 5000, 512 * 1024);
            JWKSource<SecurityContext> jwkSource = new RemoteJWKSet<>(URI.create(GOOGLE_JWKS_URL).toURL(), retriever);
            JWSKeySelector<SecurityContext> keySelector =
                    new JWSVerificationKeySelector<>(JWSAlgorithm.RS256, jwkSource);

            ConfigurableJWTProcessor<SecurityContext> processor = new DefaultJWTProcessor<>();
            processor.setJWSKeySelector(keySelector);
            processor.setJWTClaimsSetVerifier(new DefaultJWTClaimsVerifier<>(
                    new JWTClaimsSet.Builder().audience(googleClientId).build(),
                    Set.of("sub", "iss", "aud", "exp", "email", "email_verified")
            ));
            this.jwtProcessor = processor;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to initialize Google JWKS verifier.", ex);
        }
    }

    public GoogleIdentity verifyIdToken(String idToken) {
        if (idToken == null || idToken.isBlank() || idToken.length() > 8192) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid Google sign-in token.");
        }
        try {
            JWTClaimsSet claims = jwtProcessor.process(idToken, null);
            String issuer = claims.getIssuer();
            if (issuer == null || !VALID_ISSUERS.contains(issuer)) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Untrusted token issuer.");
            }
            List<String> audience = claims.getAudience();
            if (audience == null || !audience.contains(googleClientId)) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Token audience mismatch.");
            }
            if (claims.getExpirationTime() == null || claims.getExpirationTime().toInstant().isBefore(Instant.now())) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Google sign-in token has expired.");
            }
            Boolean emailVerified = claims.getBooleanClaim("email_verified");
            if (!Boolean.TRUE.equals(emailVerified)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Please verify your Google email address first.");
            }

            String email = claims.getStringClaim("email");
            if (email == null || !email.contains("@")) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Missing verified email address.");
            }
            String normalizedEmail = email.trim().toLowerCase();
            if (!normalizedEmail.equals(ownerEmail)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "This workspace is private to its owner.");
            }

            String sub = claims.getSubject();
            String name = claims.getStringClaim("name");
            String picture = claims.getStringClaim("picture");
            if (picture != null && !picture.startsWith("https://")) {
                picture = null;
            }
            return new GoogleIdentity(
                    sub,
                    normalizedEmail,
                    name == null || name.isBlank() ? normalizedEmail.split("@")[0] : name.trim(),
                    picture
            );
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Could not verify Google sign-in token.");
        }
    }
}
