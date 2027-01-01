package com.esec.alumni.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Types: REUNION, WEBINAR, MEETUP, FUNDRAISER. Created by admins. */
@Entity
@Table(name = "events")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Type type = Type.REUNION;

    @Column(nullable = false)
    private LocalDate date;
    private String time;
    private String venue;
    @Column(length = 2000)
    private String description;
    private String speaker;

    /** fundraising target in INR — only for FUNDRAISER */
    private Long targetAmount;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<Rsvp> rsvps = new ArrayList<>();

    public enum Type { REUNION, WEBINAR, MEETUP, FUNDRAISER }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public Type getType() { return type; }
    public void setType(Type type) { this.type = type; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }
    public String getVenue() { return venue; }
    public void setVenue(String venue) { this.venue = venue; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getSpeaker() { return speaker; }
    public void setSpeaker(String speaker) { this.speaker = speaker; }
    public Long getTargetAmount() { return targetAmount; }
    public void setTargetAmount(Long targetAmount) { this.targetAmount = targetAmount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    @JsonIgnore public List<Rsvp> getRsvps() { return rsvps; }
    public void setRsvps(List<Rsvp> rsvps) { this.rsvps = rsvps; }

    /** flattened RSVP list (name/email/time) for JSON consumers */
    @JsonProperty("rsvpList")
    public List<Map<String, Object>> getRsvpList() {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Rsvp r : rsvps) {
            out.add(Map.of(
                    "userId", r.getUser() == null ? -1L : r.getUser().getId(),
                    "name", r.getUser() == null ? "" : r.getUser().getName(),
                    "email", r.getUser() == null || r.getUser().getEmail() == null ? "" : r.getUser().getEmail(),
                    "at", r.getCreatedAt() == null ? "" : r.getCreatedAt().toString()));
        }
        return out;
    }
}
