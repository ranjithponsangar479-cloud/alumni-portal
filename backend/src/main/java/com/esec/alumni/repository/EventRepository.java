package com.esec.alumni.repository;

import com.esec.alumni.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByDateGreaterThanEqualOrderByDateAsc(LocalDate date);
    List<Event> findByDateLessThanOrderByDateDesc(LocalDate date);
    List<Event> findAllByOrderByDateDesc();
}
