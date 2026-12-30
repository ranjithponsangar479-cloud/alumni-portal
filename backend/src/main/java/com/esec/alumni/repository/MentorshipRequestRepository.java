package com.esec.alumni.repository;

import com.esec.alumni.model.MentorshipRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MentorshipRequestRepository extends JpaRepository<MentorshipRequest, Long> {
    List<MentorshipRequest> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<MentorshipRequest> findByAlumniIdOrderByCreatedAtDesc(Long alumniId);
    List<MentorshipRequest> findAllByOrderByCreatedAtDesc();
    long countByAlumniIdAndStatusIn(Long alumniId, List<MentorshipRequest.Status> statuses);
}
