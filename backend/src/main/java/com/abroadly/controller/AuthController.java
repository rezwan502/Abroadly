package com.abroadly.controller;

import com.abroadly.dto.Dtos.AuthResponse;
import com.abroadly.dto.Dtos.GoogleAuthRequest;
import com.abroadly.dto.Dtos.UserProfileDto;
import com.abroadly.entity.OwnerProfileEntity;
import com.abroadly.security.GoogleTokenVerifier;
import com.abroadly.security.JwtService;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final GoogleTokenVerifier googleVerifier;
    private final JwtService jwtService;
    private final WorkspaceService workspaceService;

    public AuthController(
            GoogleTokenVerifier googleVerifier,
            JwtService jwtService,
            WorkspaceService workspaceService
    ) {
        this.googleVerifier = googleVerifier;
        this.jwtService = jwtService;
        this.workspaceService = workspaceService;
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> signInWithGoogle(@Valid @RequestBody GoogleAuthRequest req) {
        var identity = googleVerifier.verifyIdToken(req.idToken());
        OwnerProfileEntity owner = workspaceService.upsertOwner(identity);
        var issued = jwtService.issue(owner.getEmail(), owner.getName());
        UserProfileDto profile = new UserProfileDto(
                String.valueOf(owner.getId()),
                owner.getName(),
                owner.getInitials(),
                owner.getEmail(),
                owner.getPictureUrl(),
                owner.getCycleLabel()
        );
        return ResponseEntity.ok(new AuthResponse(issued.token(), issued.expiresAtEpochSeconds(), profile));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> me() {
        return ResponseEntity.ok(workspaceService.getOwnerProfile());
    }
}
