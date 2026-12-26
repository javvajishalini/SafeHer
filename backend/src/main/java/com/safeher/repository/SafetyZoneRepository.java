package com.safeher.repository;

import com.safeher.model.SafetyZone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SafetyZoneRepository extends JpaRepository<SafetyZone, Long> {
    List<SafetyZone> findByZoneTypeOrderByNameAsc(String zoneType);
    List<SafetyZone> findAllByOrderByZoneTypeAscNameAsc();
}

