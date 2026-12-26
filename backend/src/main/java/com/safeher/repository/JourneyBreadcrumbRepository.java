package com.safeher.repository;

import com.safeher.model.JourneyBreadcrumb;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JourneyBreadcrumbRepository extends JpaRepository<JourneyBreadcrumb, Long> {
    List<JourneyBreadcrumb> findByJourneyIdOrderByRecordedAtAsc(Long journeyId);
    List<JourneyBreadcrumb> findByJourneyIdOrderByRecordedAtDesc(Long journeyId);
}

