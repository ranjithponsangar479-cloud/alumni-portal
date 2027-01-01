package com.esec.alumni.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/** A student's one-click application to a job posting. */
@Entity
@Table(name = "job_applications",
       uniqueConstraints = @UniqueConstraint(columnNames = {"job_id", "student_id"}))
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "job_id")
    private JobPosting job;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id")
    private User student;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    @JsonIgnore public JobPosting getJob() { return job; }
    public void setJob(JobPosting job) { this.job = job; }
    @JsonIgnore public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }

    @JsonProperty("jobId") public Long getJobId() { return job == null ? null : job.getId(); }
    @JsonProperty("studentId") public Long getStudentId() { return student == null ? null : student.getId(); }
    @JsonProperty("studentName") public String getStudentName() { return student == null ? null : student.getName(); }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
