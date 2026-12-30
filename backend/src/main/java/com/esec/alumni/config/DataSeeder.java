package com.esec.alumni.config;

import com.esec.alumni.model.*;
import com.esec.alumni.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.util.List;

/** Loads the same demo dataset as the frontend so the API demo is instantly full. */
@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(UserRepository users, AlumniProfileRepository profiles,
                           MentorshipRequestRepository mentorships, JobPostingRepository jobs,
                           EventRepository events, DonationRepository donations) {
        return args -> {
            if (users.count() > 0) return; // already seeded

            User admin = users.save(new User("Dr. S. Rajalakshmi", "admin@esec.ac.in", "admin123", User.Role.ADMIN));
            admin.setVerified(true); users.save(admin);

            User ravi = users.save(new User("Ravi Prasad", "ravi@esec.ac.in", "student123", User.Role.STUDENT));
            ravi.setVerified(true); ravi.setDepartment("CSE"); ravi.setYear("3rd Year"); users.save(ravi);

            record A(String name, String email, int batch, String dept, String company, String role,
                     String sector, String city, String country, boolean verified, String... topics) {}
            List<A> alumni = List.of(
                new A("Karthik Raja", "karthik.raja@zoho.com", 2021, "CSE", "Zoho", "Member Technical Staff", "Product", "Chennai", "India", true, "Career Guidance", "Mock Interview"),
                new A("Priya Dharshini", "priya.d@tcs.com", 2022, "IT", "TCS", "Systems Engineer", "IT Services", "Bengaluru", "India", true, "Resume Review", "Career Guidance"),
                new A("Arun Kumar", "arun.k@infosys.com", 2023, "ECE", "Infosys", "Data Analyst", "IT Services", "Hyderabad", "India", false, "Career Guidance"),
                new A("Sneha Reddy", "sneha.reddy@google.com", 2019, "CSE", "Google", "Senior Software Engineer", "Product", "Bengaluru", "India", true, "Mock Interview", "Career Guidance"),
                new A("Mohamed Asif", "asif.m@isro.gov.in", 2018, "MECH", "ISRO", "Scientist / Engineer", "PSU / Government", "Thiruvananthapuram", "India", true, "Domain Guidance", "Career Guidance"),
                new A("Divya Shri", "divya.s@microsoft.com", 2020, "CSE", "Microsoft", "Product Manager", "Product", "Hyderabad", "India", true, "Career Guidance", "Domain Guidance"),
                new A("Vikram Singh", "vikram.s@siemens.com", 2017, "EEE", "Siemens", "Senior Engineer", "Core Engineering", "Pune", "India", true, "Domain Guidance"),
                new A("Lakshmi Narayanan", "lakshmi.n@larsentoubro.com", 2016, "CIVIL", "L&T", "Project Manager", "Core Engineering", "Mumbai", "India", true, "Career Guidance"),
                new A("Ananya Iyer", "ananya.i@qualcomm.com", 2018, "ECE", "Qualcomm", "Lead Engineer", "Product", "San Diego", "USA", true, "Higher Studies", "Domain Guidance"),
                new A("Rahul Verma", "rahul.v@flipkart.com", 2015, "CSE", "Flipkart", "Engineering Manager", "Product", "Bengaluru", "India", true, "Career Guidance", "Mock Interview"),
                new A("Meera Krishnan", "meera.k@deloitte.com", 2021, "IT", "Deloitte", "Technology Consultant", "Consulting", "Chennai", "India", true, "Career Guidance", "Resume Review"),
                new A("Sathish Kumar", "sathish.k@freshworks.com", 2022, "CSE", "Freshworks", "Software Engineer", "Product", "Chennai", "India", true, "Career Guidance", "Resume Review"),
                new A("Fatima Noor", "fatima@craftify.in", 2023, "CSE", "Craftify (Startup)", "Founder & CEO", "Entrepreneurship", "Coimbatore", "India", true, "Startup Advice", "Career Guidance"),
                new A("Naveen Raj", "naveen.r@amazon.com", 2020, "ECE", "Amazon", "SDE-II", "Product", "Dubai", "UAE", true, "Mock Interview", "Career Guidance"),
                new A("Harini Balaji", "harini.b@stanford.edu", 2024, "CSE", "Stanford University", "MS Student (AI)", "Higher Studies", "Stanford", "USA", false, "Higher Studies"),
                new A("Deepak Menon", "deepak.m@paytm.com", 2019, "IT", "Paytm", "Data Scientist", "Product", "Noida", "India", true, "Career Guidance", "Domain Guidance")
            );

            var savedAlumni = alumni.stream().map(a -> {
                User u = users.save(new User(a.name(), a.email(), "alumni123", User.Role.ALUMNI));
                u.setVerified(a.verified()); u.setDepartment(a.dept()); users.save(u);
                var p = new AlumniProfile();
                p.setUser(u);
                p.setGraduationYear(a.batch());
                p.setDepartment(a.dept());
                p.setCompany(a.company());
                p.setJobRole(a.role());
                p.setSector(a.sector());
                p.setCity(a.city());
                p.setCountry(a.country());
                p.setMentorTopics(List.of(a.topics()));
                return profiles.save(p);
            }).toList();

            var byName = new java.util.HashMap<String, AlumniProfile>();
            savedAlumni.forEach(p -> byName.put(p.getUser().getName(), p));
            var student = users.findByEmailIgnoreCase("ravi@esec.ac.in").orElseThrow();

            // a few mentorship requests
            mentorships.save(req(student, byName.get("Karthik Raja"), "Career Guidance", "Product company prep roadmap?", MentorshipRequest.Status.PENDING));
            mentorships.save(req(student, byName.get("Sneha Reddy"), "Mock Interview", "DSA mock next week?", MentorshipRequest.Status.PENDING));
            mentorships.save(req(student, byName.get("Divya Shri"), "Resume Review", "Reviewing my resume for PM internships.", MentorshipRequest.Status.COMPLETED));

            // referral board
            jobs.save(job(byName.get("Karthik Raja"), "Software Developer — Referral Drive", "Zoho", JobPosting.Type.REFERRAL, "Chennai", "₹9–14 LPA", "Referring ESEC freshers for Zoho SDE openings. Strong DSA required.", List.of("Java", "DSA")));
            jobs.save(job(byName.get("Priya Dharshini"), "Summer Internship — Systems Engineer", "TCS", JobPosting.Type.INTERNSHIP, "Chennai", "₹20,000/month", "8-week summer internship with TCS Chennai (May–June 2027).", List.of("SQL", "Python")));
            jobs.save(job(byName.get("Rahul Verma"), "SDE-1 — Referral", "Flipkart", JobPosting.Type.REFERRAL, "Bengaluru", "₹22–32 LPA", "Referring 2026/2027 graduates for Flipkart SDE-1.", List.of("Java", "Spring Boot")));

            // events + fundraiser
            Event reunion = new Event();
            reunion.setTitle("Grand Alumni Reunion 2027");
            reunion.setType(Event.Type.REUNION);
            reunion.setDate(LocalDate.of(2027, 1, 24));
            reunion.setTime("10:00 AM");
            reunion.setVenue("Main Auditorium, ESEC Campus, Erode");
            reunion.setDescription("Batch meets, cultural night, campus tour and the annual alumni awards.");
            events.save(reunion);

            Event fund = new Event();
            fund.setTitle("KIT Scholarship Fund 2027");
            fund.setType(Event.Type.FUNDRAISER);
            fund.setDate(LocalDate.of(2027, 3, 31));
            fund.setTime("Campaign ends");
            fund.setVenue("ESEC Alumni Association");
            fund.setDescription("Alumni-funded merit scholarships for 50 girl students from economically weaker sections.");
            fund.setTargetAmount(500000L);
            events.save(fund);

            for (Object[] d : new Object[][]{
                    {"Sneha Reddy", 100000L, "Proud to give back to my college!"},
                    {"Rahul Verma", 75000L, "For the future ESEC engineers."},
                    {"Karthik Raja", 50000L, "Happy to support"}}) {
                Donation dn = new Donation();
                dn.setEvent(fund);
                dn.setDonorName((String) d[0]);
                dn.setAmount((Long) d[1]);
                dn.setMessage((String) d[2]);
                donations.save(dn);
            }
        };
    }

    private MentorshipRequest req(User student, AlumniProfile alumni, String topic, String msg, MentorshipRequest.Status status) {
        var m = new MentorshipRequest();
        m.setStudent(student);
        m.setAlumni(alumni.getUser());
        m.setTopic(topic);
        m.setMessage(msg);
        m.setStatus(status);
        return m;
    }

    private JobPosting job(AlumniProfile poster, String title, String company, JobPosting.Type type,
                           String location, String pay, String desc, List<String> skills) {
        var j = new JobPosting();
        j.setAlumni(poster.getUser());
        j.setTitle(title);
        j.setCompany(company);
        j.setType(type);
        j.setLocation(location);
        j.setPay(pay);
        j.setDescription(desc);
        j.setSkills(skills);
        return j;
    }
}
