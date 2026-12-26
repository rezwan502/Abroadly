package com.abroadly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "professors")
public class ProfessorEntity {
    @Id
    private UUID id;

    @Column(nullable = false, length = 4)
    private String initials;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 160)
    private String title = "";

    @Column(nullable = false, length = 200)
    private String university;

    @Column(nullable = false, length = 200)
    private String department = "";

    @Column(nullable = false, length = 200)
    private String lab = "";

    @Column(nullable = false, length = 255)
    private String email;

    @Column(name = "tags_json", nullable = false, columnDefinition = "TEXT")
    private String tagsJson = "[]";

    @Column(name = "scholar_url", length = 512)
    private String scholarUrl;

    @Column(name = "profile_url", length = 512)
    private String profileUrl;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(nullable = false)
    private boolean recruiting;

    @Column(nullable = false)
    private LocalDate deadline;

    @Column(name = "attached_file", nullable = false, length = 255)
    private String attachedFile = "None";

    @Column(name = "sent_summary", nullable = false, length = 500)
    private String sentSummary = "";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String feedback = "";

    @Column(name = "last_updated", nullable = false)
    private LocalDate lastUpdated;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getInitials() { return initials; }
    public void setInitials(String initials) { this.initials = initials; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getLab() { return lab; }
    public void setLab(String lab) { this.lab = lab; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getTagsJson() { return tagsJson; }
    public void setTagsJson(String tagsJson) { this.tagsJson = tagsJson; }
    public String getScholarUrl() { return scholarUrl; }
    public void setScholarUrl(String scholarUrl) { this.scholarUrl = scholarUrl; }
    public String getProfileUrl() { return profileUrl; }
    public void setProfileUrl(String profileUrl) { this.profileUrl = profileUrl; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isRecruiting() { return recruiting; }
    public void setRecruiting(boolean recruiting) { this.recruiting = recruiting; }
    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }
    public String getAttachedFile() { return attachedFile; }
    public void setAttachedFile(String attachedFile) { this.attachedFile = attachedFile; }
    public String getSentSummary() { return sentSummary; }
    public void setSentSummary(String sentSummary) { this.sentSummary = sentSummary; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
    public LocalDate getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(LocalDate lastUpdated) { this.lastUpdated = lastUpdated; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
