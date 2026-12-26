package com.abroadly.repository;

import com.abroadly.entity.OwnerProfileEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OwnerProfileRepository extends JpaRepository<OwnerProfileEntity, Integer> {
}
