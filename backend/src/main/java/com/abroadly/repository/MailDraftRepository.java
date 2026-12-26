package com.abroadly.repository;

import com.abroadly.entity.MailDraftEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface MailDraftRepository extends JpaRepository<MailDraftEntity, UUID> {
}
