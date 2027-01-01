package com.esec.alumni.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDate;

/** Career details of an alumnus. 1-1 with User(role=ALUMNI). */
@Entity
@Table(name = "alumni_profiles",
       indexes = {
           @Index(name = "idx_ap_batch", columnList = "graduationYear"),
           @Index(name = "idx_ap_dept", columnList = "department")
       })
public class AlumniProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private Integer graduationYear;
    private String department;
    private String company;
    private String jobRole;
    private String sector;
    private String city;
    private String country = "India";
    private String linkedinUrl;
    @Column(length = 1000)
    private String bio;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "alumni_skills", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "skill")
    private java.util.List<String> skills = new java.util.ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "alumni_mentor_topics", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "topic")
    private java.util.List<String> mentorTopics = new java.util.ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDate createdAt = LocalDate.now();

    public Long getId() { return id; }
    @JsonIgnore
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    /* flattened user info for JSON consumers (frontend) */
    @JsonProperty("userId") public Long getUserId() { return user == null ? null : user.getId(); }
    @JsonProperty("userName") public String getUserName() { return user == null ? null : user.getName(); }
    @JsonProperty("userEmail") public String getUserEmail() { return user == null ? null : user.getEmail(); }
    @JsonProperty("userVerified") public boolean isUserVerified() { return user != null && user.isVerified(); }

    public Integer getGraduationYear() { return graduationYear; }
    public void setGraduationYear(Integer graduationYear) { this.graduationYear = graduationYear; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getJobRole() { return jobRole; }
    public void setJobRole(String jobRole) { this.jobRole = jobRole; }
    public String getSector() { return sector; }
    public void setSector(String sector) { this.sector = sector; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public java.util.List<String> getSkills() { return skills; }
    public void setSkills(java.util.List<String> skills) { this.skills = skills; }
    public java.util.List<String> getMentorTopics() { return mentorTopics; }
    public void setMentorTopics(java.util.List<String> mentorTopics) { this.mentorTopics = mentorTopics; }
    public LocalDate getCreatedAt() { return createdAt; }
}
