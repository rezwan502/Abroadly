package com.abroadly.repository;

import com.abroadly.entity.CustomDeadlineEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CustomDeadlineRepository extends JpaRepository<CustomDeadlineEntity, UUID> {
    List<CustomDeadlineEntity> findAllByOrderByDueDateAsc();
}
