package com.esec.alumni.repository;

import com.esec.alumni.model.Donation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByEventIdOrderByAmountDesc(Long eventId);

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.event.id = :eventId")
    Long sumByEventId(Long eventId);

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d")
    Long sumAll();
}
