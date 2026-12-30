package com.esec.alumni.repository;

import com.esec.alumni.model.Rsvp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RsvpRepository extends JpaRepository<Rsvp, Long> {
    Optional<Rsvp> findByEventIdAndUserId(Long eventId, Long userId);
    List<Rsvp> findByEventId(Long eventId);
    boolean existsByEventIdAndUserId(Long eventId, Long userId);
}
