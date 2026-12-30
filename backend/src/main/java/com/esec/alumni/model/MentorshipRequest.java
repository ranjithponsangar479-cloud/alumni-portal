package com.esec.alumni.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Lifecycle: PENDING -> ACCEPTED -> COMPLETED  (or PENDING -> REJECTED / cancelled). */
@Entity
@Table(name = "mentorship_requests",
       indexes = @Index(name = "idx_mr_alumni_status", columnList = "alumni_id,status"))
public class MentorshipRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id")
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "alumni_id")
    private User alumni;

    private String topic;
    @Column(length = 1000)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Status status = Status.PENDING;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime respondedAt;

    public enum Status { PENDING, ACCEPTED, COMPLETED, REJECTED }

    public Long getId() { return id; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public User getAlumni() { return alumni; }
    public void setAlumni(User alumni) { this.alumni = alumni; }
    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getRespondedAt() { return respondedAt; }
    public void setRespondedAt(LocalDateTime respondedAt) { this.respondedAt = respondedAt; }
}
