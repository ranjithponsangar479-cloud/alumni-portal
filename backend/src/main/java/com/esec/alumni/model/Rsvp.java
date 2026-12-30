package com.esec.alumni.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** One row per user per event (unique) — RSVP tracking for reunions/webinars/meetups. */
@Entity
@Table(name = "rsvps",
       uniqueConstraints = @UniqueConstraint(columnNames = {"event_id", "user_id"}))
public class Rsvp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id")
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public Event getEvent() { return event; }
    public void setEvent(Event event) { this.event = event; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
