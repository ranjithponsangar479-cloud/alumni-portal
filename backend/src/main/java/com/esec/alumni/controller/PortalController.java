package com.esec.alumni.controller;

import com.esec.alumni.model.*;
import com.esec.alumni.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/** Public directory + engagement endpoints (mentorship, jobs, events, donations). */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class PortalController {

    private final AlumniProfileRepository profiles;
    private final MentorshipRequestRepository mentorships;
    private final JobPostingRepository jobs;
    private final JobApplicationRepository applications;
    private final EventRepository events;
    private final RsvpRepository rsvps;
    private final DonationRepository donations;
    private final UserRepository users;

    public PortalController(AlumniProfileRepository profiles, MentorshipRequestRepository mentorships,
                            JobPostingRepository jobs, JobApplicationRepository applications,
                            EventRepository events, RsvpRepository rsvps,
                            DonationRepository donations, UserRepository users) {
        this.profiles = profiles; this.mentorships = mentorships;
        this.jobs = jobs; this.applications = applications;
        this.events = events; this.rsvps = rsvps;
        this.donations = donations; this.users = users;
    }

    /* ---------------- directory ---------------- */

    /** GET /api/alumni?q=&batch=&dept=&company=&city= — verified alumni only. */
    @GetMapping("/alumni")
    public List<AlumniProfile> directory(@RequestParam(required = false) String q,
                                         @RequestParam(required = false) Integer batch,
                                         @RequestParam(required = false) String dept,
                                         @RequestParam(required = false) String company,
                                         @RequestParam(required = false) String city) {
        return profiles.searchDirectory(
                (q == null || q.isBlank()) ? null : q,
                batch,
                (dept == null || dept.isBlank()) ? null : dept,
                (company == null || company.isBlank()) ? null : company,
                (city == null || city.isBlank()) ? null : city);
    }

    /** GET /api/alumni/{id} — one profile. */
    @GetMapping("/alumni/{id}")
    public AlumniProfile profile(@PathVariable Long id) {
        return profiles.findById(id).orElseThrow();
    }

    /* ---------------- mentorship ---------------- */

    public record MentorshipRequestDto(Long studentId, Long alumniId, String topic, String message) {}

    /** POST /api/mentorship — student submits a request. */
    @PostMapping("/mentorship")
    public ResponseEntity<?> requestMentorship(@RequestBody MentorshipRequestDto dto) {
        var student = users.findById(dto.studentId()).orElseThrow();
        var alumni = users.findById(dto.alumniId()).orElseThrow();
        var m = new MentorshipRequest();
        m.setStudent(student);
        m.setAlumni(alumni);
        m.setTopic(dto.topic());
        m.setMessage(dto.message());
        mentorships.save(m);
        return ResponseEntity.ok(Map.of("message", "Request sent to " + alumni.getName()));
    }

    /** GET /api/mentorship — every request (admin/analytics; also used by the hybrid frontend). */
    @GetMapping("/mentorship")
    public List<MentorshipRequest> allMentorships() {
        return mentorships.findAllByOrderByCreatedAtDesc();
    }

    /** GET /api/mentorship/student/{id} — my requests (student view). */
    @GetMapping("/mentorship/student/{id}")
    public List<MentorshipRequest> studentRequests(@PathVariable Long id) {
        return mentorships.findByStudentIdOrderByCreatedAtDesc(id);
    }

    /** GET /api/mentorship/alumni/{id} — incoming requests (alumni view). */
    @GetMapping("/mentorship/alumni/{id}")
    public List<MentorshipRequest> alumniRequests(@PathVariable Long id) {
        return mentorships.findByAlumniIdOrderByCreatedAtDesc(id);
    }

    /** PUT /api/mentorship/{id}/accept — alumni accepts. */
    @PutMapping("/mentorship/{id}/accept")
    public MentorshipRequest accept(@PathVariable Long id) { return transition(id, MentorshipRequest.Status.ACCEPTED); }

    /** PUT /api/mentorship/{id}/complete — alumni completes the session. */
    @PutMapping("/mentorship/{id}/complete")
    public MentorshipRequest complete(@PathVariable Long id) { return transition(id, MentorshipRequest.Status.COMPLETED); }

    /** PUT /api/mentorship/{id}/reject — alumni rejects. */
    @PutMapping("/mentorship/{id}/reject")
    public MentorshipRequest reject(@PathVariable Long id) { return transition(id, MentorshipRequest.Status.REJECTED); }

    /** DELETE /api/mentorship/{id} — student cancels a pending request. */
    @DeleteMapping("/mentorship/{id}")
    public ResponseEntity<?> cancel(@PathVariable Long id) {
        mentorships.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Request cancelled"));
    }

    private MentorshipRequest transition(Long id, MentorshipRequest.Status status) {
        var m = mentorships.findById(id).orElseThrow();
        m.setStatus(status);
        m.setRespondedAt(LocalDateTime.now());
        return mentorships.save(m);
    }

    /* ---------------- jobs ---------------- */

    public record ApplicantDto(Long id, String name, LocalDateTime at) {}
    public record JobDto(Long id, Long alumniId, String alumniName, String title, String company, String type,
                         String location, String pay, String description, List<String> skills,
                         LocalDateTime createdAt, List<ApplicantDto> applicants) {}

    /** GET /api/jobs?type= — referral board with applicants included. */
    @GetMapping("/jobs")
    public List<JobDto> jobs(@RequestParam(required = false) JobPosting.Type type) {
        var list = type == null ? jobs.findAllByOrderByCreatedAtDesc()
                                : jobs.findByTypeOrderByCreatedAtDesc(type);
        return list.stream().map(this::toJobDto).toList();
    }

    private JobDto toJobDto(JobPosting j) {
        return new JobDto(j.getId(), j.getAlumni().getId(), j.getAlumni().getName(),
                j.getTitle(), j.getCompany(), j.getType().name(), j.getLocation(), j.getPay(),
                j.getDescription(), j.getSkills(), j.getCreatedAt(),
                applications.findByJobId(j.getId()).stream()
                        .map(a -> new ApplicantDto(a.getStudent().getId(), a.getStudent().getName(), a.getCreatedAt()))
                        .toList());
    }

    public record JobPostDto(Long alumniId, String title, String company, JobPosting.Type type,
                             String location, String pay, String description, List<String> skills) {}

    /** POST /api/jobs — alumni posts an opportunity. */
    @PostMapping("/jobs")
    public JobPosting postJob(@RequestBody JobPostDto dto) {
        var j = new JobPosting();
        j.setAlumni(users.findById(dto.alumniId()).orElseThrow());
        j.setTitle(dto.title());
        j.setCompany(dto.company());
        j.setType(dto.type());
        j.setLocation(dto.location());
        j.setPay(dto.pay());
        j.setDescription(dto.description());
        j.setSkills(dto.skills());
        return jobs.save(j);
    }

    /** POST /api/jobs/{id}/apply?studentId= — one-click apply. */
    @PostMapping("/jobs/{id}/apply")
    public ResponseEntity<?> apply(@PathVariable Long id, @RequestParam Long studentId) {
        if (applications.existsByJobIdAndStudentId(id, studentId)) {
            return ResponseEntity.status(409).body(Map.of("error", "Already applied"));
        }
        var a = new JobApplication();
        a.setJob(jobs.findById(id).orElseThrow());
        a.setStudent(users.findById(studentId).orElseThrow());
        applications.save(a);
        return ResponseEntity.ok(Map.of("message", "Application submitted"));
    }

    /** GET /api/jobs/{id}/applicants — poster view. */
    @GetMapping("/jobs/{id}/applicants")
    public List<JobApplication> applicants(@PathVariable Long id) {
        return applications.findByJobId(id);
    }

    /* ---------------- profiles (edit) ---------------- */

    public record ProfileUpdate(String name, String department, String year, Integer batch,
                                String company, String jobRole, String city, String country,
                                String sector, String linkedinUrl, String bio,
                                List<String> skills, List<String> mentorTopics) {}

    /** PUT /api/profiles/{userId} — save profile edits (works for students and alumni). */
    @PutMapping("/profiles/{userId}")
    public ResponseEntity<?> updateProfile(@PathVariable Long userId, @RequestBody ProfileUpdate p) {
        var u = users.findById(userId).orElseThrow();
        if (p.name() != null && !p.name().isBlank()) u.setName(p.name());
        if (p.department() != null) u.setDepartment(p.department());
        if (p.year() != null) u.setYear(p.year());
        users.save(u);

        var profOpt = profiles.findByUserId(userId);
        if (profOpt.isPresent()) {
            var prof = profOpt.get();
            if (p.batch() != null) prof.setGraduationYear(p.batch());
            if (p.department() != null) prof.setDepartment(p.department());
            if (p.company() != null) prof.setCompany(p.company());
            if (p.jobRole() != null) prof.setJobRole(p.jobRole());
            if (p.city() != null) prof.setCity(p.city());
            if (p.country() != null) prof.setCountry(p.country());
            if (p.sector() != null) prof.setSector(p.sector());
            if (p.linkedinUrl() != null) prof.setLinkedinUrl(p.linkedinUrl());
            if (p.bio() != null) prof.setBio(p.bio());
            if (p.skills() != null) prof.setSkills(p.skills());
            if (p.mentorTopics() != null) prof.setMentorTopics(p.mentorTopics());
            profiles.save(prof);
        }
        return ResponseEntity.ok(Map.of("message", "Profile updated"));
    }

    /* ---------------- events & fundraising ---------------- */

    /** GET /api/events?upcoming=true|false */
    @GetMapping("/events")
    public List<Event> events(@RequestParam(required = false) Boolean upcoming) {
        if (upcoming == null) return events.findAllByOrderByDateDesc();
        return Boolean.TRUE.equals(upcoming)
                ? events.findByDateGreaterThanEqualOrderByDateAsc(java.time.LocalDate.now())
                : events.findByDateLessThanOrderByDateDesc(java.time.LocalDate.now());
    }

    /** POST /api/events — admin creates an event/campaign. */
    @PostMapping("/events")
    public Event create(@RequestBody Event ev) { return events.save(ev); }

    /** DELETE /api/events/{id} — admin deletes. */
    @DeleteMapping("/events/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable Long id) {
        events.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Event deleted"));
    }

    /** POST /api/events/{id}/rsvp?userId= — toggle RSVP. */
    @PostMapping("/events/{id}/rsvp")
    public ResponseEntity<?> rsvp(@PathVariable Long id, @RequestParam Long userId) {
        var existing = rsvps.findByEventIdAndUserId(id, userId);
        if (existing.isPresent()) {
            rsvps.delete(existing.get());
            return ResponseEntity.ok(Map.of("rsvp", false));
        }
        var r = new Rsvp();
        r.setEvent(events.findById(id).orElseThrow());
        r.setUser(users.findById(userId).orElseThrow());
        rsvps.save(r);
        return ResponseEntity.ok(Map.of("rsvp", true));
    }

    /** GET /api/events/{id}/rsvps — RSVP list for the event. */
    @GetMapping("/events/{id}/rsvps")
    public List<Rsvp> rsvpList(@PathVariable Long id) { return rsvps.findByEventId(id); }

    public record DonationDto(String donorName, Long amount, String message) {}

    /** POST /api/events/{id}/donate — contribute to a fundraiser. */
    @PostMapping("/events/{id}/donate")
    public Donation donate(@PathVariable Long id, @RequestBody DonationDto dto) {
        var d = new Donation();
        d.setEvent(events.findById(id).orElseThrow());
        d.setDonorName(dto.donorName());
        d.setAmount(dto.amount());
        d.setMessage(dto.message());
        donations.save(d);
        return d;
    }

    /** GET /api/events/{id}/donations — donor wall + totals. */
    @GetMapping("/events/{id}/donations")
    public Map<String, Object> donationsFor(@PathVariable Long id) {
        return Map.of(
                "total", donations.sumByEventId(id),
                "target", events.findById(id).map(Event::getTargetAmount).orElse(0L),
                "donors", donations.findByEventIdOrderByAmountDesc(id));
    }
}
