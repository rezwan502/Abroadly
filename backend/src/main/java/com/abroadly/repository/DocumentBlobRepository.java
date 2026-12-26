package com.abroadly.repository;

import com.abroadly.entity.DocumentBlobEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface DocumentBlobRepository extends JpaRepository<DocumentBlobEntity, UUID> {
}
