package com.esec.alumni.repository;

import com.esec.alumni.model.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    Optional<JobApplication> findByJobIdAndStudentId(Long jobId, Long studentId);
    List<JobApplication> findByJobId(Long jobId);
    boolean existsByJobIdAndStudentId(Long jobId, Long studentId);
    long countByStudentId(Long studentId);
}
