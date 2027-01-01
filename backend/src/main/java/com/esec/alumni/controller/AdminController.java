package com.esec.alumni.controller;

import com.esec.alumni.model.User;
import com.esec.alumni.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Admin console: approvals, user management, bulk import, analytics. */
@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final UserRepository users;
    private final AlumniProfileRepository profiles;
    private final MentorshipRequestRepository mentorships;
    private final JobPostingRepository jobs;
    private final EventRepository events;
    private final DonationRepository donations;
    private final RsvpRepository rsvps;

    public AdminController(UserRepository users, AlumniProfileRepository profiles,
                           MentorshipRequestRepository mentorships, JobPostingRepository jobs,
                           EventRepository events, DonationRepository donations, RsvpRepository rsvps) {
        this.users = users; this.profiles = profiles; this.mentorships = mentorships;
        this.jobs = jobs; this.events = events; this.donations = donations; this.rsvps = rsvps;
    }

    /** GET /api/admin/pending — unverified alumni registrations. */
    @GetMapping("/pending")
    public List<?> pending() {
        return users.findByRoleAndVerifiedFalse(User.Role.ALUMNI).stream()
                .map(u -> {
                    var p = profiles.findByUserId(u.getId()).orElse(null);
                    return Map.of(
                            "id", u.getId(), "name", u.getName(), "email", u.getEmail(),
                            "batch", p != null && p.getGraduationYear() != null ? p.getGraduationYear().toString() : "",
                            "department", p != null && p.getDepartment() != null ? p.getDepartment() : "",
                            "company", p != null && p.getCompany() != null ? p.getCompany() : "",
                            "jobRole", p != null && p.getJobRole() != null ? p.getJobRole() : "",
                            "city", p != null && p.getCity() != null ? p.getCity() : "",
                            "createdAt", u.getCreatedAt() == null ? "" : u.getCreatedAt().toString());
                }).toList();
    }

    /** PUT /api/admin/verify/{id} — publish an alumnus into the directory. */
    @PutMapping("/verify/{id}")
    public ResponseEntity<?> verify(@PathVariable Long id) {
        var u = users.findById(id).orElseThrow();
        u.setVerified(true);
        users.save(u);
        return ResponseEntity.ok(Map.of("message", u.getName() + " approved"));
    }

    /** DELETE /api/admin/users/{id} — reject a registration / remove a user. */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        users.findById(id).ifPresent(users::delete);
        return ResponseEntity.ok(Map.of("message", "User removed"));
    }

    /** GET /api/admin/users — full user list. */
    @GetMapping("/users")
    public List<User> allUsers() { return users.findAll(); }

    /** POST /api/admin/import — bulk CSV import of legacy alumni (pending verification). */
    public record CsvRow(String name, String email, Integer batch, String department,
                         String company, String jobRole, String city) {}
    @PostMapping("/import")
    public ResponseEntity<?> importCsv(@RequestBody List<CsvRow> rows) {
        int n = 0;
        for (CsvRow r : rows) {
            if (users.findByEmailIgnoreCase(r.email()).isPresent()) continue;
            User u = new User(r.name(), r.email(), "alumni123", User.Role.ALUMNI);
            u.setDepartment(r.department());
            users.save(u);
            var p = new com.esec.alumni.model.AlumniProfile();
            p.setUser(u);
            p.setGraduationYear(r.batch());
            p.setDepartment(r.department());
            p.setCompany(r.company());
            p.setJobRole(r.jobRole());
            p.setCity(r.city());
            profiles.save(p);
            n++;
        }
        return ResponseEntity.ok(Map.of("imported", n, "message", n + " alumni queued for verification"));
    }

    /** GET /api/admin/analytics — KPIs + chart series for the dashboard. */
    @GetMapping("/analytics")
    public Map<String, Object> analytics() {
        var va = profiles.findByUserVerifiedTrue();
        var sectorCounts = new java.util.LinkedHashMap<String, Long>();
        var cityCounts = new java.util.LinkedHashMap<String, Long>();
        var batchCounts = new java.util.LinkedHashMap<String, Long>();
        va.forEach(p -> {
            sectorCounts.merge(p.getSector() == null ? "Other" : p.getSector(), 1L, Long::sum);
            cityCounts.merge(p.getCity() == null ? "Unknown" : p.getCity(), 1L, Long::sum);
            batchCounts.merge(String.valueOf(p.getGraduationYear()), 1L, Long::sum);
        });
        var statusCounts = new java.util.LinkedHashMap<String, Long>();
        mentorships.findAll().forEach(m -> statusCounts.merge(m.getStatus().name(), 1L, Long::sum));

        return Map.of(
                "totalAlumni", users.findByRole(User.Role.ALUMNI).size(),
                "verifiedAlumni", va.size(),
                "pendingApprovals", users.findByRoleAndVerifiedFalse(User.Role.ALUMNI).size(),
                "students", users.findByRole(User.Role.STUDENT).size(),
                "mentorships", mentorships.count(),
                "activeMentorships", mentorships.findAll().stream()
                        .filter(m -> m.getStatus() == com.esec.alumni.model.MentorshipRequest.Status.ACCEPTED).count(),
                "jobs", jobs.count(),
                "events", events.count(),
                "rsvps", rsvps.count(),
                "fundsRaised", donations.sumAll(),
                "sectorCounts", sectorCounts,
                "cityCounts", cityCounts,
                "batchCounts", batchCounts,
                "statusCounts", statusCounts);
    }
}
