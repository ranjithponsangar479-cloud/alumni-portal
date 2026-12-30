package com.esec.alumni.repository;

import com.esec.alumni.model.JobPosting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobPostingRepository extends JpaRepository<JobPosting, Long> {
    List<JobPosting> findAllByOrderByCreatedAtDesc();
    List<JobPosting> findByTypeOrderByCreatedAtDesc(JobPosting.Type type);
    List<JobPosting> findByAlumniIdOrderByCreatedAtDesc(Long alumniId);
}
