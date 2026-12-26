package com.abroadly.repository;

import com.abroadly.entity.RecommenderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RecommenderRepository extends JpaRepository<RecommenderEntity, UUID> {
    List<RecommenderEntity> findAllByOrderByCreatedAtAsc();
}
