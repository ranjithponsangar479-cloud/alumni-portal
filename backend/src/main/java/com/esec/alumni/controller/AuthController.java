package com.esec.alumni.controller;

import com.esec.alumni.model.User;
import com.esec.alumni.repository.AlumniProfileRepository;
import com.esec.alumni.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** Auth endpoints. For the hackathon demo passwords are compared directly —
 *  swap in Spring Security + BCrypt + JWT for production (see README). */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository users;
    private final AlumniProfileRepository profiles;

    public AuthController(UserRepository users, AlumniProfileRepository profiles) {
        this.users = users;
        this.profiles = profiles;
    }

    public record LoginRequest(String email, String password) {}
    public record RegisterRequest(String name, String email, String password, String role,
                                  String department, String year, Integer batch,
                                  String company, String jobRole, String city, String linkedinUrl) {}

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        var user = users.findByEmailIgnoreCase(req.email());
        if (user.isEmpty() || !user.get().getPassword().equals(req.password())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
        }
        return ResponseEntity.ok(publicView(user.get()));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (users.findByEmailIgnoreCase(req.email()).isPresent()) {
            return ResponseEntity.status(409).body(Map.of("error", "An account with this email already exists"));
        }
        User u = new User(req.name(), req.email(), req.password(),
                "alumni".equalsIgnoreCase(req.role()) ? User.Role.ALUMNI : User.Role.STUDENT);
        u.setDepartment(req.department());
        if (u.getRole() == User.Role.STUDENT) {
            u.setYear(req.year());
            u.setVerified(true); // students are active immediately
        }
        users.save(u);

        if (u.getRole() == User.Role.ALUMNI) {
            var p = new com.esec.alumni.model.AlumniProfile();
            p.setUser(u);
            p.setGraduationYear(req.batch());
            p.setDepartment(req.department());
            p.setCompany(req.company());
            p.setJobRole(req.jobRole());
            p.setCity(req.city());
            p.setLinkedinUrl(req.linkedinUrl());
            profiles.save(p);
        }
        return ResponseEntity.ok(Map.of("message", "Registered. "
                + (u.getRole() == User.Role.ALUMNI ? "Awaiting admin verification." : "Welcome!"),
                "user", publicView(u)));
    }

    private Map<String, Object> publicView(User u) {
        var m = new java.util.LinkedHashMap<String, Object>();
        m.put("id", u.getId());
        m.put("name", u.getName());
        m.put("email", u.getEmail());
        m.put("role", u.getRole().name().toLowerCase());
        m.put("verified", u.isVerified());
        m.put("department", u.getDepartment());
        m.put("year", u.getYear());
        return m;
    }
}
