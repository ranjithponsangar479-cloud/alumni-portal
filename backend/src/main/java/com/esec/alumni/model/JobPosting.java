package com.esec.alumni.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Types: REFERRAL, INTERNSHIP, FULLTIME. Posted by verified alumni. */
@Entity
@Table(name = "job_postings")
public class JobPosting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "alumni_id")
    private User alumni;

    private String title;
    private String company;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Type type = Type.REFERRAL;
    private String location;
    private String pay;
    @Column(length = 2000)
    private String description;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "job_skills", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "skill")
    private java.util.List<String> skills = new java.util.ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Type { REFERRAL, INTERNSHIP, FULLTIME }

    public Long getId() { return id; }
    @JsonIgnore public User getAlumni() { return alumni; }
    public void setAlumni(User alumni) { this.alumni = alumni; }

    @JsonProperty("alumniId") public Long getAlumniId() { return alumni == null ? null : alumni.getId(); }
    @JsonProperty("alumniName") public String getAlumniName() { return alumni == null ? null : alumni.getName(); }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public Type getType() { return type; }
    public void setType(Type type) { this.type = type; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getPay() { return pay; }
    public void setPay(String pay) { this.pay = pay; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public java.util.List<String> getSkills() { return skills; }
    public void setSkills(java.util.List<String> skills) { this.skills = skills; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
