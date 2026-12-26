package com.safeher.repository;

import com.safeher.model.VolunteerResponder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VolunteerResponderRepository extends JpaRepository<VolunteerResponder, Long> {
    List<VolunteerResponder> findByResponderTypeOrderByFullNameAsc(String responderType);
    List<VolunteerResponder> findAllByOrderByResponderTypeAscFullNameAsc();
}

