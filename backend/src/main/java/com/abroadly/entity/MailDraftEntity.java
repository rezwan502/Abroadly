package com.abroadly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "mail_drafts")
public class MailDraftEntity {
    @Id
    @Column(name = "professor_id", nullable = false)
    private UUID professorId;

    @Column(nullable = false, length = 24)
    private String template;

    @Column(nullable = false, length = 300)
    private String subject = "";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String body = "";

    @Column(name = "attachments_json", nullable = false, columnDefinition = "TEXT")
    private String attachmentsJson = "[]";

    @Column(name = "set_reminder", nullable = false)
    private boolean setReminder = true;

    @Column(name = "saved_at", nullable = false)
    private Instant savedAt;

    public UUID getProfessorId() { return professorId; }
    public void setProfessorId(UUID professorId) { this.professorId = professorId; }
    public String getTemplate() { return template; }
    public void setTemplate(String template) { this.template = template; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getBody() { return body; }
    public void setBody(String body) { this.body = body; }
    public String getAttachmentsJson() { return attachmentsJson; }
    public void setAttachmentsJson(String attachmentsJson) { this.attachmentsJson = attachmentsJson; }
    public boolean isSetReminder() { return setReminder; }
    public void setSetReminder(boolean setReminder) { this.setReminder = setReminder; }
    public Instant getSavedAt() { return savedAt; }
    public void setSavedAt(Instant savedAt) { this.savedAt = savedAt; }
}
