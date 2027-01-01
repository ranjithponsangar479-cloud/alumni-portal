# 🎓 AlumniConnect — ESEC Alumni Portal

**Digital Platform for Centralized Alumni Data Management and Engagement**
Built for **Smart India Hackathon 2026** · Smart Education
Erode Sengunthar Engineering College (ESEC), Erode, Tamil Nadu

> **Live demo:** the `index.html` in this repository is a fully working, self-contained demo of the platform (all five modules, three roles, demo data persisted in your browser). Open it directly or via GitHub Pages — no server needed.

---

## ✨ What it does

Colleges today have alumni data scattered across spreadsheets, WhatsApp groups and dead portals. **AlumniConnect** unifies everything into one verified, engaging platform:

| Module | What you get |
|---|---|
| 🔐 **Role-Based Access** | Student / Alumni / Admin roles. Alumni registrations require **admin verification** before appearing anywhere — zero fake profiles. |
| 👥 **Centralized Directory** | Searchable alumni database — filter by keyword, batch, department, company and city. Public, but verified-only. |
| 🤝 **Mentorship Hub** | Students request 1-on-1 career guidance, resume reviews, mock interviews. Full lifecycle: `PENDING → ACCEPTED → COMPLETED` (or rejected). |
| 💼 **Jobs & Referrals** | Alumni post referrals, internships and full-time openings. Students apply in one click; posters see all applicants. |
| 🎉 **Events & Fundraising** | Admins publish reunions, webinars and meetups with RSVP tracking. Fundraising campaigns with live progress bars and donor walls. |
| 📊 **Admin Analytics** | 8 KPI cards + 6 charts (sector donut, geo bars, batch columns, 6-month activity area, status split, top mentors) for accreditation reporting. |

## 🧱 Repository structure

```
├── index.html          ← 🚀 Full frontend app (single file, zero build, deploy anywhere)
├── backend/            ← Java 17 · Spring Boot 3 REST API (the "real" backend)
│   ├── pom.xml
│   └── src/main/java/com/esec/alumni/
│       ├── model/          8 JPA entities (User, AlumniProfile, MentorshipRequest, JobPosting,
│       │                   JobApplication, Event, Rsvp, Donation)
│       ├── repository/     Spring Data JPA repositories (incl. multi-filter directory query)
│       ├── controller/     AuthController, AdminController, PortalController
│       └── config/         DataSeeder (demo dataset on first boot)
└── README.md
```

## 🚀 Quick start

### Option A — Frontend demo (30 seconds)

`index.html` is completely self-contained (HTML + CSS + vanilla JS, data persisted in browser `localStorage`). Just open it — or serve it statically:

```bash
# any static server works
python3 -m http.server 8080
# → http://localhost:8080
```

**Demo accounts** (one-click buttons on the login page):

| Role | Email | Password |
|---|---|---|
| Admin | `admin@esec.ac.in` | `admin123` |
| Student | `ravi@esec.ac.in` | `student123` |
| Alumni | `karthik.raja@zoho.com` | `alumni123` |

### Option B — Full stack (Spring Boot backend)

```bash
cd backend
./mvnw spring-boot:run        # or: mvn spring-boot:run
# API  → http://localhost:8080/api/...
# H2 console → http://localhost:8080/h2-console  (JDBC URL: jdbc:h2:mem:alumnidb)
```

H2 in-memory DB needs zero config. For MySQL/PostgreSQL, swap the datasource properties in `application.properties` (commented examples included) and add the driver dependency.

### Option C — Hybrid mode (frontend auto-connects to the API) ⚡

The frontend **automatically detects a running backend**. On load it probes the API (default `http://localhost:8080`; override with `?api=http://host:port` in the URL):

- **Backend running** → the navbar shows a green **`✓ Live API`** badge. Every login, registration, mentorship request, verification, RSVP, donation, job post, profile edit and CSV import goes through the real REST API and database (H2/MySQL/PostgreSQL).
- **No backend** → it silently falls back to **Demo mode** (browser localStorage) — the demo chip in the navbar is clickable to retry the connection. The GitHub Pages link therefore always works, and the same page becomes a full-stack app the moment you start the backend.

Browsers treat `http://localhost` as a trustworthy origin, so the API calls work even when the page itself is served from `https://…github.io`.

## 🔌 REST API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/login` | Login (returns user + role) |
| `POST` | `/api/auth/register` | Register student (instant) / alumni (pending verification) |
| `GET` | `/api/alumni?q=&batch=&dept=&company=&city=` | **Directory search** — verified alumni only |
| `GET` | `/api/alumni/{id}` | Alumni profile |
| `POST` | `/api/mentorship` | Student sends mentorship request |
| `GET` | `/api/mentorship` | All requests (admin / hybrid frontend sync) |
| `GET` | `/api/mentorship/student/{id}` · `/api/mentorship/alumni/{id}` | My requests / incoming requests |
| `PUT` | `/api/mentorship/{id}/accept` · `/complete` · `/reject` | Lifecycle transitions |
| `GET` | `/api/jobs?type=` | Referral board (filter by type) |
| `POST` | `/api/jobs` | Alumni posts an opportunity |
| `POST` | `/api/jobs/{id}/apply?studentId=` | One-click apply (409 on duplicate) |
| `GET` | `/api/events?upcoming=` | Events & campaigns |
| `POST` | `/api/events` · `DELETE /api/events/{id}` | Admin event management |
| `POST` | `/api/events/{id}/rsvp?userId=` | Toggle RSVP |
| `POST` | `/api/events/{id}/donate` | Donate to a fundraiser |
| `PUT` | `/api/profiles/{userId}` | Save profile edits (students + alumni) |
| `GET` | `/api/admin/pending` | Pending alumni verifications |
| `PUT` | `/api/admin/verify/{id}` | Approve alumnus → appears in directory |
| `POST` | `/api/admin/import` | **Bulk CSV import** of legacy records (queued as pending) |
| `GET` | `/api/admin/analytics` | KPIs + chart series for the dashboard |

## 🗄️ Data model

```
users ─1:1─ alumni_profiles (batch, dept, company, sector, city, skills[], mentorTopics[])
  │
  ├─1:N─ mentorship_requests (student_id, alumni_id, topic, status)
  ├─1:N─ job_postings ─1:N─ job_applications (student_id)
  └─1:N─ rsvps (event_id, user_id — unique pair)
events ─1:N─ donations (donor, amount, message)
```

## 🛡️ Security notes (demo vs production)

This build keeps auth simple for the hackathon MVP. For production:

- Hash passwords with **BCrypt** (`spring-security-crypto`) — never store plain text
- Issue **JWT** tokens and protect endpoints with Spring Security filter chains
- Replace `@CrossOrigin(origins = "*")` with your exact frontend origin
- Add rate limiting on login/register and email verification for alumni sign-ups

## 🧪 Demo script (2 minutes, judge-friendly)

1. Open the site → **Explore Directory** → search "zoho", filter Dept = CSE → clear
2. **Register** a new alumnus → shown "verification pending", not in directory
3. Login as **Admin** → Verifications → **Approve** the new alumnus → directory now shows them
4. Login as **Student** → open a mentor's profile → **Request Mentorship**
5. Login as that **Alumni** → **Accept** the request → status becomes ACCEPTED
6. As Student: **Jobs** → **Apply** to a referral · As anyone: **Events** → RSVP + **Donate**
7. Admin → **Overview** → live analytics update after every action above

**Full-stack demo:** start the backend (`mvn spring-boot:run`), reload the page — the badge turns **✓ Live API** and every action above hits the real database.

## 📱 UI highlights

- Fully responsive (mobile drawer navigation), **dark/light mode** with system preference detection
- Zero frontend dependencies — one HTML file, instant GitHub Pages deployment
- Accessibility: semantic HTML, focus-visible rings, ARIA labels, keyboard (Esc) support
- Micro-interactions: count-up stats, confetti on approval/donation, toasts, animated charts

---

**Team submission for Smart India Hackathon 2026** · Built with Java Spring Boot + vanilla JS/CSS · © 2026 ESEC AlumniConnect
