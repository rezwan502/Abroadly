package com.abroadly.repository;

import com.abroadly.entity.DocumentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DocumentRepository extends JpaRepository<DocumentEntity, UUID> {
    List<DocumentEntity> findAllByOrderByUpdatedAtDescCreatedAtDesc();
}
