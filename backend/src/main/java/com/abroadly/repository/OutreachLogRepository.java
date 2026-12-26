package com.abroadly.repository;

import com.abroadly.entity.OutreachLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OutreachLogRepository extends JpaRepository<OutreachLogEntity, UUID> {
    List<OutreachLogEntity> findAllByOrderByLogDateDescCreatedAtDesc();
    List<OutreachLogEntity> findAllByProfessorIdOrderByLogDateDescCreatedAtDesc(UUID professorId);
}
