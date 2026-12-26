package com.abroadly.repository;

import com.abroadly.entity.ProfessorEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProfessorRepository extends JpaRepository<ProfessorEntity, UUID> {
    List<ProfessorEntity> findAllByOrderByCreatedAtDesc();
}
