package com.abroadly.controller;

import com.abroadly.dto.Dtos.AuthResponse;
import com.abroadly.dto.Dtos.LoginRequest;
import com.abroadly.dto.Dtos.UserProfileDto;
import com.abroadly.entity.OwnerProfileEntity;
import com.abroadly.security.JwtService;
import com.abroadly.security.OwnerCredentialsVerifier;
import com.abroadly.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final OwnerCredentialsVerifier credentialsVerifier;
    private final JwtService jwtService;
    private final WorkspaceService workspaceService;

    public AuthController(
            OwnerCredentialsVerifier credentialsVerifier,
            JwtService jwtService,
            WorkspaceService workspaceService
    ) {
        this.credentialsVerifier = credentialsVerifier;
        this.jwtService = jwtService;
        this.workspaceService = workspaceService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        var ownerIdentity = credentialsVerifier.verify(req.email(), req.password());
        OwnerProfileEntity owner = workspaceService.recordOwnerLogin(ownerIdentity.email(), ownerIdentity.name());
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
