package com.abroadly.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "universities")
public class UniversityEntity {
    @Id
    private UUID id;

    @Column(nullable = false, length = 12)
    private String code;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 120)
    private String city;

    @Column(nullable = false, length = 120)
    private String country;

    @Column(name = "qs_rank", length = 40)
    private String qsRank;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "programs_json", nullable = false, columnDefinition = "TEXT")
    private String programsJson = "[]";

    @Column(nullable = false, length = 200)
    private String department;

    @Column(name = "professor_name", nullable = false, length = 160)
    private String professorName = "";

    @Column(name = "professor_lab", nullable = false, length = 200)
    private String professorLab = "";

    @Column(name = "professor_email", nullable = false, length = 255)
    private String professorEmail = "";

    @Column(nullable = false)
    private boolean recruiting;

    @Column(nullable = false)
    private LocalDate deadline;

    @Column(length = 512)
    private String website;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getQsRank() { return qsRank; }
    public void setQsRank(String qsRank) { this.qsRank = qsRank; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getProgramsJson() { return programsJson; }
    public void setProgramsJson(String programsJson) { this.programsJson = programsJson; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getProfessorName() { return professorName; }
    public void setProfessorName(String professorName) { this.professorName = professorName; }
    public String getProfessorLab() { return professorLab; }
    public void setProfessorLab(String professorLab) { this.professorLab = professorLab; }
    public String getProfessorEmail() { return professorEmail; }
    public void setProfessorEmail(String professorEmail) { this.professorEmail = professorEmail; }
    public boolean isRecruiting() { return recruiting; }
    public void setRecruiting(boolean recruiting) { this.recruiting = recruiting; }
    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
