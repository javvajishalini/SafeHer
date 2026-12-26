package com.safeher.repository;

import com.safeher.model.EmergencyChecklistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmergencyChecklistRepository extends JpaRepository<EmergencyChecklistItem, Long> {
    List<EmergencyChecklistItem> findByUserIdOrderByIdAsc(Long userId);
    Optional<EmergencyChecklistItem> findByIdAndUserId(Long id, Long userId);
}

