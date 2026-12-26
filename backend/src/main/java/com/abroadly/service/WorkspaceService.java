package com.abroadly.service;

import com.abroadly.dto.Dtos.*;
import com.abroadly.entity.*;
import com.abroadly.exception.ApiException;
import com.abroadly.repository.*;
import com.abroadly.security.GoogleTokenVerifier.GoogleIdentity;
import com.abroadly.storage.FileStorageService;
import com.abroadly.storage.FileValidationUtil;
import com.abroadly.storage.FileValidationUtil.ValidatedUpload;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class WorkspaceService {
    private static final TypeReference<List<String>> STRING_LIST = new TypeReference<>() {};
    private static final TypeReference<List<DraftAttachmentDto>> ATTACH_LIST = new TypeReference<>() {};

    private final OwnerProfileRepository ownerRepo;
    private final UniversityRepository universityRepo;
    private final ProfessorRepository professorRepo;
    private final OutreachLogRepository outreachRepo;
    private final ApplicationRepository applicationRepo;
    private final DocumentRepository documentRepo;
    private final DocumentBlobRepository blobRepo;
    private final RecommenderRepository recommenderRepo;
    private final CustomDeadlineRepository deadlineRepo;
    private final MailDraftRepository draftRepo;
    private final FileStorageService storageService;
    private final ObjectMapper objectMapper;

    public WorkspaceService(
            OwnerProfileRepository ownerRepo,
            UniversityRepository universityRepo,
            ProfessorRepository professorRepo,
            OutreachLogRepository outreachRepo,
            ApplicationRepository applicationRepo,
            DocumentRepository documentRepo,
            DocumentBlobRepository blobRepo,
            RecommenderRepository recommenderRepo,
            CustomDeadlineRepository deadlineRepo,
            MailDraftRepository draftRepo,
            FileStorageService storageService,
            ObjectMapper objectMapper
    ) {
        this.ownerRepo = ownerRepo;
        this.universityRepo = universityRepo;
        this.professorRepo = professorRepo;
        this.outreachRepo = outreachRepo;
        this.applicationRepo = applicationRepo;
        this.documentRepo = documentRepo;
        this.blobRepo = blobRepo;
        this.recommenderRepo = recommenderRepo;
        this.deadlineRepo = deadlineRepo;
        this.draftRepo = draftRepo;
        this.storageService = storageService;
        this.objectMapper = objectMapper;
    }

    // ---- Owner Profile / Google Login ----
    @Transactional
    public OwnerProfileEntity upsertOwner(GoogleIdentity identity) {
        Instant now = Instant.now();
        OwnerProfileEntity owner = ownerRepo.findById(OwnerProfileEntity.SINGLETON_ID)
                .orElseGet(() -> {
                    OwnerProfileEntity created = new OwnerProfileEntity();
                    created.setId(OwnerProfileEntity.SINGLETON_ID);
                    created.setCycleLabel("Fall 2027 · Graduate Admissions Cycle");
                    created.setCreatedAt(now);
                    return created;
                });
        owner.setGoogleSub(identity.sub());
        owner.setEmail(identity.email());
        owner.setName(identity.name());
        owner.setInitials(computeInitials(identity.name()));
        owner.setPictureUrl(identity.pictureUrl());
        owner.setLastLoginAt(now);
        return ownerRepo.save(owner);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getOwnerProfile() {
        OwnerProfileEntity owner = ownerRepo.findById(OwnerProfileEntity.SINGLETON_ID)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Owner profile not found."));
        return toOwnerDto(owner);
    }

    @Transactional(readOnly = true)
    public WorkspaceDto getWorkspace() {
        UserProfileDto user = getOwnerProfile();
        List<UniversityDto> unis = universityRepo.findAllByOrderByDeadlineAsc().stream()
                .map(this::toUniversityDto).toList();
        List<OutreachLogEntity> allLogs = outreachRepo.findAllByOrderByLogDateDescCreatedAtDesc();
        Map<UUID, List<OutreachLogDto>> logsByProf = allLogs.stream()
                .collect(Collectors.groupingBy(OutreachLogEntity::getProfessorId,
                        Collectors.mapping(this::toOutreachDto, Collectors.toList())));
        List<ProfessorDto> profs = professorRepo.findAllByOrderByCreatedAtDesc().stream()
                .map(p -> toProfessorDto(p, logsByProf.getOrDefault(p.getId(), List.of()))).toList();
        List<ApplicationDto> apps = applicationRepo.findAllByOrderByDeadlineAsc().stream()
                .map(this::toApplicationDto).toList();
        List<DocumentDto> docs = documentRepo.findAllByOrderByUpdatedAtDescCreatedAtDesc().stream()
                .map(this::toDocumentDto).toList();
        List<RecommenderDto> recs = recommenderRepo.findAllByOrderByCreatedAtAsc().stream()
                .map(this::toRecommenderDto).toList();
        List<CustomDeadlineDto> dls = deadlineRepo.findAllByOrderByDueDateAsc().stream()
                .map(this::toDeadlineDto).toList();
        Map<String, MailDraftDto> drafts = new LinkedHashMap<>();
        for (MailDraftEntity d : draftRepo.findAll()) {
            drafts.put(d.getProfessorId().toString(), toDraftDto(d));
        }
        return new WorkspaceDto(user, unis, profs, apps, docs, recs, dls, drafts);
    }

    @Transactional
    public void resetWorkspace() {
        List<DocumentEntity> docs = documentRepo.findAllByOrderByUpdatedAtDescCreatedAtDesc();
        for (DocumentEntity doc : docs) {
            if (doc.isHasUploadedFile() && "supabase".equals(doc.getStorageProvider())) {
                storageService.delete(doc.getId(), doc.getStorageKey());
            }
        }
        draftRepo.deleteAll();
        blobRepo.deleteAll();
        outreachRepo.deleteAll();
        applicationRepo.deleteAll();
        professorRepo.deleteAll();
        universityRepo.deleteAll();
        documentRepo.deleteAll();
        recommenderRepo.deleteAll();
        deadlineRepo.deleteAll();
    }

    // ---- Universities ----
    @Transactional
    public UniversityDto createUniversity(UniversityRequest req) {
        UniversityEntity u = new UniversityEntity();
        u.setId(UUID.randomUUID());
        u.setCode(req.code().trim().toUpperCase(Locale.ROOT));
        u.setName(req.name().trim());
        u.setCity(req.city().trim());
        u.setCountry(req.country().trim());
        u.setQsRank(emptyToNull(req.qsRank()));
        u.setStatus(req.status());
        u.setProgramsJson(writeJson(req.programs()));
        u.setDepartment(req.department().trim());
        u.setProfessorName(safeStr(req.professorName()));
        u.setProfessorLab(safeStr(req.professorLab()));
        u.setProfessorEmail(safeStr(req.professorEmail()));
        u.setRecruiting(req.recruiting());
        u.setDeadline(req.deadline());
        u.setWebsite(emptyToNull(req.website()));
        u.setCreatedAt(Instant.now());
        return toUniversityDto(universityRepo.save(u));
    }

    @Transactional
    public UniversityDto patchUniversity(UUID id, UniversityPatch patch) {
        UniversityEntity u = universityRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "University not found."));
        if (patch.status() != null) u.setStatus(patch.status());
        if (patch.recruiting() != null) u.setRecruiting(patch.recruiting());
        if (patch.qsRank() != null) u.setQsRank(emptyToNull(patch.qsRank()));
        if (patch.deadline() != null) u.setDeadline(patch.deadline());
        if (patch.website() != null) u.setWebsite(emptyToNull(patch.website()));
        return toUniversityDto(universityRepo.save(u));
    }

    @Transactional
    public void deleteUniversity(UUID id) {
        UniversityEntity u = universityRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "University not found."));
        universityRepo.delete(u);
    }

    // ---- Professors ----
    @Transactional
    public ProfessorDto createProfessor(ProfessorRequest req) {
        ProfessorEntity p = new ProfessorEntity();
        p.setId(UUID.randomUUID());
        p.setInitials(computeInitials(req.name()));
        p.setName(req.name().trim());
        p.setTitle(safeStr(req.title()));
        p.setUniversity(req.university().trim());
        p.setDepartment(safeStr(req.department()));
        p.setLab(safeStr(req.lab()));
        p.setEmail(req.email().trim().toLowerCase(Locale.ROOT));
        p.setTagsJson(writeJson(req.tags() == null ? List.of() : req.tags()));
        p.setScholarUrl(emptyToNull(req.scholarUrl()));
        p.setProfileUrl(emptyToNull(req.profileUrl()));
        p.setStatus(req.status());
        p.setRecruiting(req.recruiting());
        p.setDeadline(req.deadline());
        p.setAttachedFile(req.attachedFile() == null || req.attachedFile().isBlank() ? "None" : req.attachedFile().trim());
        p.setSentSummary(safeStr(req.sentSummary()));
        p.setFeedback(safeStr(req.feedback()));
        p.setLastUpdated(LocalDate.now());
        p.setCreatedAt(Instant.now());
        return toProfessorDto(professorRepo.save(p), List.of());
    }

    @Transactional
    public ProfessorDto updateFeedback(UUID id, FeedbackRequest req) {
        ProfessorEntity p = professorRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Professor not found."));
        LocalDate today = LocalDate.now();
        p.setStatus(req.status());
        p.setFeedback(safeStr(req.feedback()));
        p.setLastUpdated(today);
        professorRepo.save(p);

        OutreachLogEntity log = new OutreachLogEntity();
        log.setId(UUID.randomUUID());
        log.setProfessorId(id);
        log.setLogDate(today);
        log.setSubject("Marked: " + req.status());
        log.setBody(safeStr(req.feedback()));
        log.setAttachmentsJson("[]");
        log.setKind("Positive Reply".equals(req.status()) ? "reply" : "note");
        log.setCreatedAt(Instant.now());
        outreachRepo.save(log);

        List<OutreachLogDto> logs = outreachRepo
                .findAllByProfessorIdOrderByLogDateDescCreatedAtDesc(id)
                .stream().map(this::toOutreachDto).toList();
        return toProfessorDto(p, logs);
    }

    @Transactional
    public void deleteProfessor(UUID id) {
        ProfessorEntity p = professorRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Professor not found."));
        professorRepo.delete(p);
    }

    // ---- Applications ----
    @Transactional
    public ApplicationDto createApplication(ApplicationRequest req) {
        UUID profId = null;
        if (req.professorId() != null && !req.professorId().isBlank()) {
            UUID candidate = parseUuid(req.professorId(), "Invalid professorId.");
            professorRepo.findById(candidate)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Referenced professor not found."));
            profId = candidate;
        }
        ApplicationEntity a = new ApplicationEntity();
        a.setId(UUID.randomUUID());
        a.setUniversity(req.university().trim());
        a.setProgram(req.program().trim());
        a.setDepartment(safeStr(req.department()));
        a.setDegreeType(req.degreeType());
        a.setProfessorName(safeStr(req.professorName()));
        a.setProfessorLab(safeStr(req.professorLab()));
        a.setProfessorEmail(safeStr(req.professorEmail()));
        a.setProfessorId(profId);
        a.setStage(req.stage());
        a.setDeadline(req.deadline());
        a.setNextStep(safeStr(req.nextStep()));
        a.setMilestone(safeStr(req.milestone()));
        a.setPortalUrl(emptyToNull(req.portalUrl()));
        a.setCreatedAt(Instant.now());
        return toApplicationDto(applicationRepo.save(a));
    }

    @Transactional
    public ApplicationDto patchApplication(UUID id, ApplicationPatch patch) {
        ApplicationEntity a = applicationRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found."));
        if (patch.stage() != null) a.setStage(patch.stage());
        if (patch.nextStep() != null) a.setNextStep(patch.nextStep().trim());
        if (patch.milestone() != null) a.setMilestone(patch.milestone().trim());
        if (patch.deadline() != null) a.setDeadline(patch.deadline());
        if (patch.portalUrl() != null) a.setPortalUrl(emptyToNull(patch.portalUrl()));
        return toApplicationDto(applicationRepo.save(a));
    }

    @Transactional
    public void deleteApplication(UUID id) {
        ApplicationEntity a = applicationRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found."));
        applicationRepo.delete(a);
    }

    // ---- Documents (Real File Upload / Replace / Download / Delete) ----
    @Transactional
    public DocumentDto createDocument(
            String title,
            String category,
            String description,
            String version,
            String targetScope,
            String status,
            MultipartFile file
    ) {
        if (title == null || title.isBlank() || title.length() > 200) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Document title is required (max 200 chars).");
        }
        String validStatus = Set.of("Draft", "Reviewing", "Final", "Verified").contains(status) ? status : "Draft";
        DocumentEntity doc = new DocumentEntity();
        doc.setId(UUID.randomUUID());
        doc.setTitle(title.trim());
        doc.setCategory(category == null || category.isBlank() ? "Other" : truncate(category.trim(), 64));
        doc.setDescription(truncate(safeStr(description), 500));
        doc.setVersion(version == null || version.isBlank() ? "v1.0" : truncate(version.trim(), 32));
        doc.setTargetScope(targetScope == null || targetScope.isBlank() ? "All Universities" : truncate(targetScope.trim(), 160));
        doc.setStatus(validStatus);
        doc.setUpdatedAt(LocalDate.now());
        doc.setCreatedAt(Instant.now());

        if (file != null && !file.isEmpty()) {
            ValidatedUpload validated = FileValidationUtil.validate(file);
            String storageKey = FileValidationUtil.buildStorageKey(validated.extension());
            doc.setFilename(validated.safeFilename());
            doc.setMimeType(validated.mimeType());
            doc.setSizeBytes(validated.bytes().length);
            doc.setSizeLabel(FileValidationUtil.formatSize(validated.bytes().length));
            doc.setStorageProvider(storageService.providerName());
            doc.setStorageKey(storageKey);
            doc.setHasUploadedFile(true);
            documentRepo.save(doc);
            storageService.save(doc.getId(), storageKey, validated.bytes(), validated.mimeType());
        } else {
            String fallbackName = FileValidationUtil.sanitizeFilename(title.trim().replaceAll("\\s+", "_") + ".pdf");
            doc.setFilename(fallbackName);
            doc.setSizeBytes(0);
            doc.setSizeLabel("Template");
            doc.setStorageProvider("none");
            doc.setHasUploadedFile(false);
            documentRepo.save(doc);
        }
        return toDocumentDto(doc);
    }

    @Transactional
    public DocumentDto replaceDocumentFile(UUID id, MultipartFile file) {
        DocumentEntity doc = documentRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        ValidatedUpload validated = FileValidationUtil.validate(file);

        String oldKey = doc.getStorageKey();
        String oldProvider = doc.getStorageProvider();
        String newKey = FileValidationUtil.buildStorageKey(validated.extension());

        storageService.save(doc.getId(), newKey, validated.bytes(), validated.mimeType());

        doc.setFilename(validated.safeFilename());
        doc.setMimeType(validated.mimeType());
        doc.setSizeBytes(validated.bytes().length);
        doc.setSizeLabel(FileValidationUtil.formatSize(validated.bytes().length));
        doc.setStorageProvider(storageService.providerName());
        doc.setStorageKey(newKey);
        doc.setHasUploadedFile(true);
        doc.setUpdatedAt(LocalDate.now());
        documentRepo.save(doc);

        if (oldKey != null && !oldKey.equals(newKey) && "supabase".equals(oldProvider)) {
            storageService.delete(doc.getId(), oldKey);
        }
        return toDocumentDto(doc);
    }

    @Transactional
    public DocumentDto patchDocumentMeta(UUID id, DocumentMetaPatch patch) {
        DocumentEntity doc = documentRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        if (patch.title() != null && !patch.title().isBlank()) doc.setTitle(patch.title().trim());
        if (patch.category() != null && !patch.category().isBlank()) doc.setCategory(patch.category().trim());
        if (patch.description() != null) doc.setDescription(patch.description().trim());
        if (patch.version() != null && !patch.version().isBlank()) doc.setVersion(patch.version().trim());
        if (patch.targetScope() != null && !patch.targetScope().isBlank()) doc.setTargetScope(patch.targetScope().trim());
        if (patch.status() != null) doc.setStatus(patch.status());
        doc.setUpdatedAt(LocalDate.now());
        return toDocumentDto(documentRepo.save(doc));
    }

    public record DownloadPayload(String safeFilename, String mimeType, byte[] bytes) {}

    @Transactional(readOnly = true)
    public DownloadPayload downloadDocument(UUID id) {
        DocumentEntity doc = documentRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        if (!doc.isHasUploadedFile()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "No file uploaded for this document yet.");
        }
        byte[] bytes = storageService.load(doc.getId(), doc.getStorageKey());
        String mime = doc.getMimeType() == null || doc.getMimeType().isBlank()
                ? "application/octet-stream" : doc.getMimeType();
        return new DownloadPayload(FileValidationUtil.sanitizeFilename(doc.getFilename()), mime, bytes);
    }

    @Transactional
    public void deleteDocument(UUID id) {
        DocumentEntity doc = documentRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        if (doc.isHasUploadedFile()) {
            storageService.delete(doc.getId(), doc.getStorageKey());
        }
        documentRepo.delete(doc);
    }

    // ---- Recommenders ----
    @Transactional
    public RecommenderDto createRecommender(RecommenderRequest req) {
        int total = Math.max(1, req.totalCount());
        int sent = Math.max(0, Math.min(total, req.sentCount()));
        RecommenderEntity r = new RecommenderEntity();
        r.setId(UUID.randomUUID());
        r.setName(req.name().trim());
        r.setRole(safeStr(req.role()));
        r.setEmail(safeStr(req.email()));
        r.setSentCount(sent);
        r.setTotalCount(total);
        r.setNote(safeStr(req.note()));
        r.setCreatedAt(Instant.now());
        return toRecommenderDto(recommenderRepo.save(r));
    }

    @Transactional
    public RecommenderDto adjustRecommender(UUID id, int delta) {
        RecommenderEntity r = recommenderRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Recommender not found."));
        int next = Math.max(0, Math.min(r.getTotalCount(), r.getSentCount() + delta));
        r.setSentCount(next);
        return toRecommenderDto(recommenderRepo.save(r));
    }

    @Transactional
    public void deleteRecommender(UUID id) {
        RecommenderEntity r = recommenderRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Recommender not found."));
        recommenderRepo.delete(r);
    }

    // ---- Deadlines ----
    @Transactional
    public CustomDeadlineDto createDeadline(CustomDeadlineRequest req) {
        CustomDeadlineEntity d = new CustomDeadlineEntity();
        d.setId(UUID.randomUUID());
        d.setTitle(req.title().trim());
        d.setSubtitle(safeStr(req.subtitle()));
        d.setDueDate(req.date());
        d.setCompleted(false);
        d.setCategory(req.category());
        d.setCreatedAt(Instant.now());
        return toDeadlineDto(deadlineRepo.save(d));
    }

    @Transactional
    public CustomDeadlineDto toggleDeadline(UUID id) {
        CustomDeadlineEntity d = deadlineRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Deadline not found."));
        d.setCompleted(!d.isCompleted());
        return toDeadlineDto(deadlineRepo.save(d));
    }

    @Transactional
    public void deleteDeadline(UUID id) {
        CustomDeadlineEntity d = deadlineRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Deadline not found."));
        deadlineRepo.delete(d);
    }

    // ---- Mail Drafts & Logging ----
    @Transactional
    public MailDraftDto saveDraft(UUID professorId, SaveDraftRequest req) {
        professorRepo.findById(professorId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Professor not found."));
        MailDraftEntity d = new MailDraftEntity();
        d.setProfessorId(professorId);
        d.setTemplate(req.template());
        d.setSubject(safeStr(req.subject()));
        d.setBody(safeStr(req.body()));
        d.setAttachmentsJson(writeJson(req.attachments() == null ? List.of() : req.attachments()));
        d.setSetReminder(req.setReminder());
        d.setSavedAt(Instant.now());
        return toDraftDto(draftRepo.save(d));
    }

    @Transactional
    public ProfessorDto sendMail(SendMailRequest req) {
        UUID profId = parseUuid(req.professorId(), "Invalid professorId.");
        ProfessorEntity prof = professorRepo.findById(profId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Professor not found."));
        LocalDate today = LocalDate.now();
        List<String> attachments = req.attachments() == null ? List.of() : req.attachments();

        OutreachLogEntity log = new OutreachLogEntity();
        log.setId(UUID.randomUUID());
        log.setProfessorId(profId);
        log.setLogDate(today);
        log.setSubject(req.subject().trim());
        log.setBody(req.body().trim());
        log.setAttachmentsJson(writeJson(attachments));
        log.setKind("sent");
        log.setCreatedAt(Instant.now());
        outreachRepo.save(log);

        if (!"Positive Reply".equals(prof.getStatus())) {
            prof.setStatus("Sent · Awaiting");
        }
        if (!attachments.isEmpty()) {
            prof.setAttachedFile(truncate(attachments.get(0), 255));
        }
        prof.setSentSummary(truncate(req.subject().trim(), 500));
        prof.setFeedback("Mail sent on " + today + ". Follow up if no reply within 7 days.");
        prof.setLastUpdated(today);
        professorRepo.save(prof);

        draftRepo.deleteById(profId);

        if (req.setReminder()) {
            CustomDeadlineEntity rem = new CustomDeadlineEntity();
            rem.setId(UUID.randomUUID());
            rem.setTitle(truncate("Follow up · " + prof.getName(), 200));
            rem.setSubtitle(truncate(prof.getUniversity() + " · " + req.subject().trim(), 300));
            rem.setDueDate(today.plusDays(7));
            rem.setCompleted(false);
            rem.setCategory("Follow-up");
            rem.setCreatedAt(Instant.now());
            deadlineRepo.save(rem);
        }

        List<OutreachLogDto> logs = outreachRepo
                .findAllByProfessorIdOrderByLogDateDescCreatedAtDesc(profId)
                .stream().map(this::toOutreachDto).toList();
        return toProfessorDto(prof, logs);
    }

    // ---- Helpers & Mappers ----
    private UserProfileDto toOwnerDto(OwnerProfileEntity u) {
        return new UserProfileDto(String.valueOf(u.getId()), u.getName(), u.getInitials(),
                u.getEmail(), u.getPictureUrl(), u.getCycleLabel());
    }

    private UniversityDto toUniversityDto(UniversityEntity u) {
        return new UniversityDto(u.getId().toString(), u.getCode(), u.getName(), u.getCity(), u.getCountry(),
                u.getQsRank(), u.getStatus(), readStringList(u.getProgramsJson()), u.getDepartment(),
                u.getProfessorName(), u.getProfessorLab(), u.getProfessorEmail(), u.isRecruiting(),
                u.getDeadline().toString(), u.getWebsite());
    }

    private OutreachLogDto toOutreachDto(OutreachLogEntity l) {
        return new OutreachLogDto(l.getId().toString(), l.getLogDate().toString(), l.getSubject(),
                l.getBody(), readStringList(l.getAttachmentsJson()), l.getKind());
    }

    private ProfessorDto toProfessorDto(ProfessorEntity p, List<OutreachLogDto> logs) {
        return new ProfessorDto(p.getId().toString(), p.getInitials(), p.getName(), p.getTitle(),
                p.getUniversity(), p.getDepartment(), p.getLab(), p.getEmail(), readStringList(p.getTagsJson()),
                p.getScholarUrl(), p.getProfileUrl(), p.getStatus(), p.isRecruiting(), p.getDeadline().toString(),
                p.getAttachedFile(), p.getSentSummary(), p.getFeedback(), p.getLastUpdated().toString(), logs);
    }

    private ApplicationDto toApplicationDto(ApplicationEntity a) {
        return new ApplicationDto(a.getId().toString(), a.getUniversity(), a.getProgram(), a.getDepartment(),
                a.getDegreeType(), a.getProfessorName(), a.getProfessorLab(), a.getProfessorEmail(),
                a.getProfessorId() == null ? null : a.getProfessorId().toString(),
                a.getStage(), a.getDeadline().toString(), a.getNextStep(), a.getMilestone(), a.getPortalUrl());
    }

    private DocumentDto toDocumentDto(DocumentEntity d) {
        return new DocumentDto(d.getId().toString(), d.getTitle(), d.getFilename(), d.getCategory(),
                d.getDescription(), d.getVersion(), d.getTargetScope(), d.getSizeLabel(), d.getStatus(),
                d.getUpdatedAt().toString(), d.getMimeType(), d.isHasUploadedFile());
    }

    private RecommenderDto toRecommenderDto(RecommenderEntity r) {
        return new RecommenderDto(r.getId().toString(), r.getName(), r.getRole(), r.getEmail(),
                r.getSentCount(), r.getTotalCount(), r.getNote());
    }

    private CustomDeadlineDto toDeadlineDto(CustomDeadlineEntity d) {
        return new CustomDeadlineDto(d.getId().toString(), d.getTitle(), d.getSubtitle(),
                d.getDueDate().toString(), d.isCompleted(), d.getCategory());
    }

    private MailDraftDto toDraftDto(MailDraftEntity d) {
        return new MailDraftDto(d.getProfessorId().toString(), d.getTemplate(), d.getSubject(),
                d.getBody(), readAttachments(d.getAttachmentsJson()), d.isSetReminder(), d.getSavedAt().toString());
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid list payload.");
        }
    }

    private List<String> readStringList(String json) {
        try {
            return objectMapper.readValue(json == null || json.isBlank() ? "[]" : json, STRING_LIST);
        } catch (Exception ex) {
            return List.of();
        }
    }

    private List<DraftAttachmentDto> readAttachments(String json) {
        try {
            return objectMapper.readValue(json == null || json.isBlank() ? "[]" : json, ATTACH_LIST);
        } catch (Exception ex) {
            return List.of();
        }
    }

    private static String computeInitials(String name) {
        if (name == null || name.isBlank()) return "U";
        String cleaned = name.replaceAll("^(Prof\\.|Dr\\.|Mr\\.|Ms\\.)\\s+", "").trim();
        String[] parts = cleaned.split("\\s+");
        if (parts.length == 1) {
            return parts[0].substring(0, Math.min(2, parts[0].length())).toUpperCase(Locale.ROOT);
        }
        return ("" + parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase(Locale.ROOT);
    }

    private static String safeStr(String value) {
        return value == null ? "" : value.trim();
    }

    private static String emptyToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static String truncate(String value, int max) {
        return value.length() <= max ? value : value.substring(0, max);
    }

    public static UUID parseUuid(String raw, String message) {
        try {
            return UUID.fromString(raw);
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, message);
        }
    }
}
