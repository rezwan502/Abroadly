package com.abroadly.dto;

import com.abroadly.validation.SafeUrl;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public final class Dtos {
    private Dtos() {}

    // ---- Auth ----
    public record LoginRequest(
            @NotBlank @Email @Size(max = 255) String email,
            @NotBlank @Size(max = 256) String password
    ) {}

    public record UserProfileDto(
            String id,
            String name,
            String initials,
            String email,
            String pictureUrl,
            String cycleLabel
    ) {}

    public record AuthResponse(
            String accessToken,
            long expiresAtEpochSeconds,
            UserProfileDto user
    ) {}

    // ---- Universities ----
    public record UniversityDto(
            String id,
            String code,
            String name,
            String city,
            String country,
            String qsRank,
            String status,
            List<String> programs,
            String department,
            String professorName,
            String professorLab,
            String professorEmail,
            boolean recruiting,
            String deadline,
            String website
    ) {}

    public record UniversityRequest(
            @NotBlank @Size(max = 12) String code,
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Size(max = 120) String city,
            @NotBlank @Size(max = 120) String country,
            @Size(max = 40) String qsRank,
            @NotBlank @Pattern(regexp = "Interested|Shortlisted|Preparing|Contacted|Applied|Interview") String status,
            @NotNull @Size(max = 20) List<@NotBlank @Size(max = 120) String> programs,
            @NotBlank @Size(max = 200) String department,
            @Size(max = 160) String professorName,
            @Size(max = 200) String professorLab,
            @Email @Size(max = 255) String professorEmail,
            boolean recruiting,
            @NotNull LocalDate deadline,
            @SafeUrl String website
    ) {}

    public record UniversityPatch(
            @Pattern(regexp = "Interested|Shortlisted|Preparing|Contacted|Applied|Interview") String status,
            Boolean recruiting,
            @Size(max = 40) String qsRank,
            LocalDate deadline,
            @SafeUrl String website
    ) {}

    // ---- Professors & Outreach ----
    public record OutreachLogDto(
            String id,
            String date,
            String subject,
            String body,
            List<String> attachments,
            String kind
    ) {}

    public record ProfessorDto(
            String id,
            String initials,
            String name,
            String title,
            String university,
            String department,
            String lab,
            String email,
            List<String> tags,
            String scholarUrl,
            String profileUrl,
            String status,
            boolean recruiting,
            String deadline,
            String attachedFile,
            String sentSummary,
            String feedback,
            String lastUpdated,
            List<OutreachLogDto> outreachHistory
    ) {}

    public record ProfessorRequest(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 160) String title,
            @NotBlank @Size(max = 200) String university,
            @Size(max = 200) String department,
            @Size(max = 200) String lab,
            @NotBlank @Email @Size(max = 255) String email,
            @Size(max = 20) List<@Size(max = 80) String> tags,
            @SafeUrl String scholarUrl,
            @SafeUrl String profileUrl,
            @NotBlank @Pattern(regexp = "Positive Reply|Sent · Awaiting|Follow-up Needed|Not Contacted") String status,
            boolean recruiting,
            @NotNull LocalDate deadline,
            @Size(max = 255) String attachedFile,
            @Size(max = 500) String sentSummary,
            @Size(max = 4000) String feedback
    ) {}

    public record FeedbackRequest(
            @NotBlank @Pattern(regexp = "Positive Reply|Sent · Awaiting|Follow-up Needed|Not Contacted") String status,
            @Size(max = 4000) String feedback
    ) {}

    // ---- Applications ----
    public record ApplicationDto(
            String id,
            String university,
            String program,
            String department,
            String degreeType,
            String professorName,
            String professorLab,
            String professorEmail,
            String professorId,
            String stage,
            String deadline,
            String nextStep,
            String milestone,
            String portalUrl
    ) {}

    public record ApplicationRequest(
            @NotBlank @Size(max = 200) String university,
            @NotBlank @Size(max = 200) String program,
            @Size(max = 200) String department,
            @NotBlank @Pattern(regexp = "PhD|DPhil|MSc") String degreeType,
            @Size(max = 160) String professorName,
            @Size(max = 200) String professorLab,
            @Email @Size(max = 255) String professorEmail,
            String professorId,
            @NotBlank @Pattern(regexp = "Interested|Shortlisted|Preparing|Prof\\. Contacted|Ready|Submitted|Interview") String stage,
            @NotNull LocalDate deadline,
            @Size(max = 255) String nextStep,
            @Size(max = 255) String milestone,
            @SafeUrl String portalUrl
    ) {}

    public record ApplicationPatch(
            @Pattern(regexp = "Interested|Shortlisted|Preparing|Prof\\. Contacted|Ready|Submitted|Interview") String stage,
            @Size(max = 255) String nextStep,
            @Size(max = 255) String milestone,
            LocalDate deadline,
            @SafeUrl String portalUrl
    ) {}

    // ---- Documents ----
    public record DocumentDto(
            String id,
            String title,
            String filename,
            String category,
            String description,
            String version,
            String targetScope,
            String sizeLabel,
            String status,
            String updatedAt,
            String mimeType,
            boolean hasUploadedFile
    ) {}

    public record DocumentMetaPatch(
            @Size(max = 200) String title,
            @Size(max = 64) String category,
            @Size(max = 500) String description,
            @Size(max = 32) String version,
            @Size(max = 160) String targetScope,
            @Pattern(regexp = "Draft|Reviewing|Final|Verified") String status
    ) {}

    // ---- Recommenders ----
    public record RecommenderDto(
            String id,
            String name,
            String role,
            String email,
            int sentCount,
            int totalCount,
            String note
    ) {}

    public record RecommenderRequest(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 200) String role,
            @Email @Size(max = 255) String email,
            @Min(0) @Max(50) int sentCount,
            @Min(1) @Max(50) int totalCount,
            @Size(max = 500) String note
    ) {}

    public record RecommenderDeltaRequest(
            @Min(-5) @Max(5) int delta
    ) {}

    // ---- Deadlines ----
    public record CustomDeadlineDto(
            String id,
            String title,
            String subtitle,
            String date,
            boolean completed,
            String category
    ) {}

    public record CustomDeadlineRequest(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 300) String subtitle,
            @NotNull LocalDate date,
            @NotBlank @Pattern(regexp = "Milestone|Follow-up|Test Score|Fellowship") String category
    ) {}

    // ---- Mail Drafts & Sending ----
    public record DraftAttachmentDto(
            @NotBlank @Size(max = 255) String name,
            @Size(max = 32) String size
    ) {}

    public record MailDraftDto(
            String professorId,
            String template,
            String subject,
            String body,
            List<DraftAttachmentDto> attachments,
            boolean setReminder,
            String savedAt
    ) {}

    public record SaveDraftRequest(
            @NotBlank @Pattern(regexp = "cold|followup|reply") String template,
            @Size(max = 300) String subject,
            @Size(max = 15000) String body,
            @Size(max = 20) List<DraftAttachmentDto> attachments,
            boolean setReminder
    ) {}

    public record SendMailRequest(
            @NotBlank String professorId,
            @NotBlank @Size(max = 300) String subject,
            @NotBlank @Size(max = 15000) String body,
            @Size(max = 20) List<@Size(max = 255) String> attachments,
            boolean setReminder
    ) {}

    // ---- Workspace Bootstrap ----
    public record WorkspaceDto(
            UserProfileDto user,
            List<UniversityDto> universities,
            List<ProfessorDto> professors,
            List<ApplicationDto> applications,
            List<DocumentDto> documents,
            List<RecommenderDto> recommenders,
            List<CustomDeadlineDto> customDeadlines,
            Map<String, MailDraftDto> drafts
    ) {}
}
