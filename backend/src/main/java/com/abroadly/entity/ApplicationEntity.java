package com.abroadly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "applications")
public class ApplicationEntity {
    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String university;

    @Column(nullable = false, length = 200)
    private String program;

    @Column(nullable = false, length = 200)
    private String department = "";

    @Column(name = "degree_type", nullable = false, length = 16)
    private String degreeType;

    @Column(name = "professor_name", nullable = false, length = 160)
    private String professorName = "";

    @Column(name = "professor_lab", nullable = false, length = 200)
    private String professorLab = "";

    @Column(name = "professor_email", nullable = false, length = 255)
    private String professorEmail = "";

    @Column(name = "professor_id")
    private UUID professorId;

    @Column(nullable = false, length = 32)
    private String stage;

    @Column(nullable = false)
    private LocalDate deadline;

    @Column(name = "next_step", nullable = false, length = 255)
    private String nextStep = "";

    @Column(nullable = false, length = 255)
    private String milestone = "";

    @Column(name = "portal_url", length = 512)
    private String portalUrl;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }
    public String getProgram() { return program; }
    public void setProgram(String program) { this.program = program; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getDegreeType() { return degreeType; }
    public void setDegreeType(String degreeType) { this.degreeType = degreeType; }
    public String getProfessorName() { return professorName; }
    public void setProfessorName(String professorName) { this.professorName = professorName; }
    public String getProfessorLab() { return professorLab; }
    public void setProfessorLab(String professorLab) { this.professorLab = professorLab; }
    public String getProfessorEmail() { return professorEmail; }
    public void setProfessorEmail(String professorEmail) { this.professorEmail = professorEmail; }
    public UUID getProfessorId() { return professorId; }
    public void setProfessorId(UUID professorId) { this.professorId = professorId; }
    public String getStage() { return stage; }
    public void setStage(String stage) { this.stage = stage; }
    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }
    public String getNextStep() { return nextStep; }
    public void setNextStep(String nextStep) { this.nextStep = nextStep; }
    public String getMilestone() { return milestone; }
    public void setMilestone(String milestone) { this.milestone = milestone; }
    public String getPortalUrl() { return portalUrl; }
    public void setPortalUrl(String portalUrl) { this.portalUrl = portalUrl; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
