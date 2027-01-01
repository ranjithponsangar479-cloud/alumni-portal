package com.esec.alumni.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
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

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "event_id")
    private Event event;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    @JsonIgnore public Event getEvent() { return event; }
    public void setEvent(Event event) { this.event = event; }
    @JsonIgnore public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    @JsonProperty("eventId") public Long getEventId() { return event == null ? null : event.getId(); }
    @JsonProperty("userId") public Long getUserId() { return user == null ? null : user.getId(); }
    @JsonProperty("userName") public String getUserName() { return user == null ? null : user.getName(); }
    @JsonProperty("userEmail") public String getUserEmail() { return user == null ? null : user.getEmail(); }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
