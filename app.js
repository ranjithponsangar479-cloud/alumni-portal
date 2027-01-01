'use strict';
/* =================================================================
   AlumniConnect — ESEC Alumni Portal
   Frontend + demo data layer (browser-local persistence).
   Full REST backend available in /backend (Spring Boot).
   ================================================================= */

/* ---------------- helpers ---------------- */
const $  = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => 'x' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const INR = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const fmtDate = iso => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtMonth = iso => new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
const daysAgo = n => new Date(Date.now() - n * 864e5).toISOString();
const timeAgo = iso => {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 3600) return Math.max(1, Math.floor(s / 60)) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 2592000) return Math.floor(s / 86400) + 'd ago';
  return fmtDate(iso);
};
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const GRADS = [['#6366f1','#a855f7'],['#0ea5e9','#22d3ee'],['#f59e0b','#f97316'],['#10b981','#34d399'],['#ef4444','#f472b6'],['#8b5cf6','#d946ef'],['#14b8a6','#84cc16'],['#f43f5e','#fb923c']];
const gradFor = n => GRADS[[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % GRADS.length];
const countBy = (arr, fn) => {
  const m = {};
  arr.forEach(x => { const k = fn(x); m[k] = (m[k] || 0) + 1; });
  return m;
};

/* ---------------- icons ---------------- */
const ic = (p, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const P = {
  cap: '<path d="M22 9 12 4 2 9l10 5 10-5Z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-6 3 3 5-8"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkc: '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.2 2.5 2.5 5-5.4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  pin: '<path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18"/><path d="M2 22h20"/><path d="M10 6h.01M14 6h.01M10 10h.01M14 10h.01M10 14h.01M14 14h.01M10 18h4"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4V8h4v1.5A5.98 5.98 0 0 1 16 8Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  heart: '<path d="M19.5 12.57 12 20l-7.5-7.43A5 5 0 1 1 12 6a5 5 0 1 1 7.5 6.57Z"/>',
  rupee: '<path d="M6 3h12M6 8h12M6 13h3a6 6 0 0 0 6-6"/><path d="M6 13l8.5 8"/><path d="M6 13h4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 7v5l3.2 1.8"/>',
  spark: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 15v4M17 17h4"/>',
  shield: '<path d="M12 22s8-3.2 8-10V5l-8-3-8 3v7c0 6.8 8 10 8 10Z"/><path d="m8.8 11.5 2.3 2.3 4.2-4.5"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2Z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 15H6L5 6"/><path d="M10 11v6M14 11v6"/>',
  upload: '<path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 21h14"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h16.9a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
  video: '<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  party: '<path d="M5.8 11.3 2 22l10.7-3.8"/><path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01"/><path d="m14 10-3-3a2 2 0 0 0-2.8 2.8l3 3"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a2 2 0 0 1 0-2.8l.8-.8a2 2 0 0 1 2.8 0L21 9"/><path d="m2 9 4-4 4.5 4.5L8 12a1.4 1.4 0 0 0 2 2l2.5-2.5"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5L22 3Z"/>'
};
const I = {};
for (const k in P) I[k] = ic(P[k]);
const tick = (sm = false) => `<svg class="vtick${sm ? ' sm' : ''}" viewBox="0 0 24 24" aria-label="Verified"><circle cx="12" cy="12" r="10" fill="#1d9bf0"/><path d="m8 12.4 2.6 2.6L16.3 9" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------------- constants ---------------- */
const COLLEGE = { name: 'Erode Sengunthar Engineering College', short: 'ESEC', city: 'Erode, Tamil Nadu' };
const DEPTS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
const SECTORS = ['IT Services', 'Product', 'Consulting', 'Core Engineering', 'PSU / Government', 'Higher Studies', 'Entrepreneurship'];
const SECTOR_COLORS = { 'IT Services': '#6366f1', 'Product': '#8b5cf6', 'Consulting': '#14b8a6', 'Core Engineering': '#f59e0b', 'PSU / Government': '#ef4444', 'Higher Studies': '#0ea5e9', 'Entrepreneurship': '#ec4899' };
const TOPICS = ['Career Guidance', 'Resume Review', 'Mock Interview', 'Higher Studies', 'Startup Advice', 'Domain Guidance'];
const TOPIC_COLORS = { PENDING: 'amber', ACCEPTED: 'blue', COMPLETED: 'green', REJECTED: 'red' };
const JOB_TYPES = ['REFERRAL', 'INTERNSHIP', 'FULLTIME'];
const JOB_CHIP = { REFERRAL: 'violet', INTERNSHIP: 'blue', FULLTIME: 'green' };
const JOB_LABEL = { REFERRAL: 'Referral', INTERNSHIP: 'Internship', FULLTIME: 'Full-time' };
const EVT_ICONS = { REUNION: 'party', WEBINAR: 'video', MEETUP: 'users', FUNDRAISER: 'heart' };
const DEMO = {
  admin:   { email: 'admin@esec.ac.in', pass: 'admin123', label: 'Dr. S. Rajalakshmi · Admin' },
  student: { email: 'ravi@esec.ac.in', pass: 'student123', label: 'Ravi Prasad · Student (CSE)' },
  alumni:  { email: 'karthik.raja@zoho.com', pass: 'alumni123', label: 'Karthik Raja · Alumni (Zoho \'21)' }
};

/* ---------------- seed data ---------------- */
function seedDB() {
  const A = (id, name, email, batch, dept, company, jobRole, sector, city, country, linkedin, bio, skills, topics, verified, days) => ({
    id, name, email, password: 'alumni123', role: 'alumni', verified: !!verified,
    batch, department: dept, company, jobRole, sector, city, country, linkedin, bio, skills, mentorTopics: topics,
    createdAt: daysAgo(days || 200)
  });
  const alumni = [
    A('al-01', 'Karthik Raja', 'karthik.raja@zoho.com', '2021', 'CSE', 'Zoho', 'Member Technical Staff', 'Product', 'Chennai', 'India', 'linkedin.com/in/karthik-raja', 'SDE at Zoho. I mentor students on DSA, system design and product-company preparation.', ['Java', 'System Design', 'DSA', 'Problem Solving'], ['Career Guidance', 'Mock Interview'], true, 400),
    A('al-02', 'Priya Dharshini', 'priya.d@tcs.com', '2022', 'IT', 'TCS', 'Systems Engineer', 'IT Services', 'Bengaluru', 'India', 'linkedin.com/in/priya-dharshini', 'Systems Engineer at TCS. Happy to review resumes and guide freshers entering IT services.', ['SQL', 'Python', 'Data Warehousing'], ['Resume Review', 'Career Guidance'], true, 380),
    A('al-03', 'Arun Kumar', 'arun.k@infosys.com', '2023', 'ECE', 'Infosys', 'Data Analyst', 'IT Services', 'Hyderabad', 'India', '', 'Data Analyst at Infosys. Transitioned from ECE to data — ask me how!', ['Power BI', 'SQL', 'Python'], ['Career Guidance'], false, 3),
    A('al-04', 'Sneha Reddy', 'sneha.reddy@google.com', '2019', 'CSE', 'Google', 'Senior Software Engineer', 'Product', 'Bengaluru', 'India', 'linkedin.com/in/sneha-reddy', 'Senior SDE at Google. I run mock interviews and mentor on distributed systems & Go.', ['Distributed Systems', 'Go', 'Kubernetes'], ['Mock Interview', 'Career Guidance'], true, 500),
    A('al-05', 'Mohamed Asif', 'asif.m@isro.gov.in', '2018', 'MECH', 'ISRO', 'Scientist / Engineer', 'PSU / Government', 'Thiruvananthapuram', 'India', '', 'Scientist at ISRO. Guiding students on core engineering careers, PSUs and GATE.', ['Thermal Design', 'CAD', 'Aerospace'], ['Domain Guidance', 'Career Guidance'], true, 600),
    A('al-06', 'Divya Shri', 'divya.s@microsoft.com', '2020', 'CSE', 'Microsoft', 'Product Manager', 'Product', 'Hyderabad', 'India', 'linkedin.com/in/divya-shri', 'PM at Microsoft. Mentor on product roles, strategy and switching from SDE to PM.', ['Product Strategy', 'Azure', 'Roadmapping'], ['Career Guidance', 'Domain Guidance'], true, 520),
    A('al-07', 'Vikram Singh', 'vikram.s@siemens.com', '2017', 'EEE', 'Siemens', 'Senior Engineer', 'Core Engineering', 'Pune', 'India', '', 'Senior Engineer at Siemens — automation & industrial IoT. Core-sector mentor.', ['Automation', 'PLC', 'IIoT'], ['Domain Guidance'], true, 700),
    A('al-08', 'Lakshmi Narayanan', 'lakshmi.n@larsentoubro.com', '2016', 'CIVIL', 'L&T', 'Project Manager', 'Core Engineering', 'Mumbai', 'India', '', 'PM at L&T Construction. Guidance on civil careers, site vs design, PMP.', ['Project Management', 'Construction', 'PMP'], ['Career Guidance'], true, 800),
    A('al-09', 'Ananya Iyer', 'ananya.i@qualcomm.com', '2018', 'ECE', 'Qualcomm', 'Lead Engineer', 'Product', 'San Diego', 'USA', 'linkedin.com/in/ananya-iyer', 'Lead Engineer at Qualcomm, San Diego. Mentor for MS abroad, VLSI and embedded careers.', ['Embedded C', '5G', 'SoC Design'], ['Higher Studies', 'Domain Guidance'], true, 650),
    A('al-10', 'Rahul Verma', 'rahul.v@flipkart.com', '2015', 'CSE', 'Flipkart', 'Engineering Manager', 'Product', 'Bengaluru', 'India', 'linkedin.com/in/rahul-verma', 'EM at Flipkart. I mentor on scaling systems, leadership and big-tech referrals.', ['Leadership', 'Microservices', 'Java'], ['Career Guidance', 'Mock Interview'], true, 900),
    A('al-11', 'Meera Krishnan', 'meera.k@deloitte.com', '2021', 'IT', 'Deloitte', 'Technology Consultant', 'Consulting', 'Chennai', 'India', '', 'Consultant at Deloitte. Guidance on consulting careers, SAP and client-facing roles.', ['SAP', 'Analytics', 'Client Handling'], ['Career Guidance', 'Resume Review'], true, 420),
    A('al-12', 'Sathish Kumar', 'sathish.k@freshworks.com', '2022', 'CSE', 'Freshworks', 'Software Engineer', 'Product', 'Chennai', 'India', 'linkedin.com/in/sathish-kumar', 'SDE at Freshworks. Frontend mentor — React, JS fundamentals and SaaS startups.', ['React', 'JavaScript', 'SaaS'], ['Career Guidance', 'Resume Review'], true, 360),
    A('al-13', 'Fatima Noor', 'fatima@craftify.in', '2023', 'CSE', 'Craftify (Startup)', 'Founder & CEO', 'Entrepreneurship', 'Coimbatore', 'India', 'linkedin.com/in/fatima-noor', 'Founded Craftify right out of college. Mentor for student startups, pitch decks and fundraising.', ['Startups', 'Product Design', 'Fundraising'], ['Startup Advice', 'Career Guidance'], true, 300),
    A('al-14', 'Naveen Raj', 'naveen.r@amazon.com', '2020', 'ECE', 'Amazon', 'SDE-II', 'Product', 'Dubai', 'UAE', '', 'SDE-II at Amazon Dubai. Mock interviews, AWS careers and working abroad.', ['AWS', 'Java', 'Scalability'], ['Mock Interview', 'Career Guidance'], true, 560),
    A('al-15', 'Harini Balaji', 'harini.b@stanford.edu', '2024', 'CSE', 'Stanford University', 'MS Student (AI)', 'Higher Studies', 'Stanford', 'USA', '', 'MS in AI at Stanford. Guidance on GRE, SOPs and US grad-school applications.', ['Machine Learning', 'Research'], ['Higher Studies'], false, 2),
    A('al-16', 'Deepak Menon', 'deepak.m@paytm.com', '2019', 'IT', 'Paytm', 'Data Scientist', 'Product', 'Noida', 'India', 'linkedin.com/in/deepak-menon', 'Data Scientist at Paytm. Mentor for ML, statistics and analytics careers.', ['Python', 'Machine Learning', 'Statistics'], ['Career Guidance', 'Domain Guidance'], true, 480)
  ];
  const students = [
    { id: 'st-01', name: 'Ravi Prasad', email: 'ravi@esec.ac.in', password: 'student123', role: 'student', verified: true, department: 'CSE', year: '3rd Year', createdAt: daysAgo(120) },
    { id: 'st-02', name: 'Ishwarya Selvam', email: 'ishwarya@esec.ac.in', password: 'student123', role: 'student', verified: true, department: 'IT', year: '2nd Year', createdAt: daysAgo(100) },
    { id: 'st-03', name: 'Gopal Krishna', email: 'gopal@esec.ac.in', password: 'student123', role: 'student', verified: true, department: 'ECE', year: '4th Year', createdAt: daysAgo(90) },
    { id: 'st-04', name: 'Nithya Shree', email: 'nithya@esec.ac.in', password: 'student123', role: 'student', verified: true, department: 'CSE', year: '3rd Year', createdAt: daysAgo(75) }
  ];
  const admin = { id: 'ad-01', name: 'Dr. S. Rajalakshmi', email: 'admin@esec.ac.in', password: 'admin123', role: 'admin', verified: true, title: 'Dean — Alumni Relations', createdAt: daysAgo(1000) };

  const M = (id, stId, stName, alId, alName, type, topic, message, status, days) => ({
    id, studentId: stId, studentName: stName, alumniId: alId, alumniName: alName, type, topic,
    message, status, createdAt: daysAgo(days), respondedAt: status !== 'PENDING' ? daysAgo(Math.max(0, days - 1)) : null
  });
  const mentorships = [
    M('m-01', 'st-03', 'Gopal Krishna', 'al-04', 'Sneha Reddy', 'Mock Interview', 'Interview Preparation', 'Ma\'am, could you take a mock system-design interview for my Google interview prep?', 'ACCEPTED', 140),
    M('m-02', 'st-02', 'Ishwarya Selvam', 'al-02', 'Priya Dharshini', 'Resume Review', 'Resume Review', 'Akka, please review my resume for TCS Ninja applications.', 'COMPLETED', 128),
    M('m-03', 'st-01', 'Ravi Prasad', 'al-01', 'Karthik Raja', 'Career Guidance', 'Career Planning', 'Anna, I want to crack a product company in final year. Can you guide my preparation roadmap?', 'PENDING', 2),
    M('m-04', 'st-04', 'Nithya Shree', 'al-06', 'Divya Shri', 'Higher Studies', 'MS Abroad Guidance', 'I am confused between MS and product jobs. Can I discuss my options?', 'COMPLETED', 108),
    M('m-05', 'st-03', 'Gopal Krishna', 'al-10', 'Rahul Verma', 'Career Guidance', 'Leadership Path', 'Sir, guidance on growing from SDE to EM track?', 'REJECTED', 95),
    M('m-06', 'st-01', 'Ravi Prasad', 'al-04', 'Sneha Reddy', 'Mock Interview', 'DSA Interview', 'Could you take a DSA mock interview next week?', 'PENDING', 88),
    M('m-07', 'st-02', 'Ishwarya Selvam', 'al-11', 'Meera Krishnan', 'Career Guidance', 'Consulting Careers', 'How do I prepare for consulting roles from IT branch?', 'COMPLETED', 76),
    M('m-08', 'st-04', 'Nithya Shree', 'al-12', 'Sathish Kumar', 'Career Guidance', 'Frontend Roadmap', 'Anna, please help me with a React learning roadmap.', 'ACCEPTED', 64),
    M('m-09', 'st-01', 'Ravi Prasad', 'al-06', 'Divya Shri', 'Resume Review', 'Resume Review', 'Reviewing my resume for PM internships.', 'COMPLETED', 55),
    M('m-10', 'st-03', 'Gopal Krishna', 'al-02', 'Priya Dharshini', 'Mock Interview', 'HR Interview', 'Mock HR interview for campus placements, please.', 'PENDING', 45),
    M('m-11', 'st-02', 'Ishwarya Selvam', 'al-01', 'Karthik Raja', 'Career Guidance', 'Product Company Prep', 'Want to know how Zoho hires and how to prepare.', 'ACCEPTED', 33),
    M('m-12', 'st-04', 'Nithya Shree', 'al-09', 'Ananya Iyer', 'Higher Studies', 'GRE & SOP', 'Guidance for GRE prep and SOP drafting for VLSI programs.', 'PENDING', 24),
    M('m-13', 'st-01', 'Ravi Prasad', 'al-11', 'Meera Krishnan', 'Career Guidance', 'Career Planning', 'Discussion on consulting vs IT services for my profile.', 'COMPLETED', 16),
    M('m-14', 'st-03', 'Gopal Krishna', 'al-12', 'Sathish Kumar', 'Resume Review', 'Resume Review', 'Review my frontend project resume.', 'ACCEPTED', 9),
    M('m-15', 'st-04', 'Nithya Shree', 'al-04', 'Sneha Reddy', 'Mock Interview', 'Mock Interview', 'Requesting one mock coding interview.', 'PENDING', 4),
    M('m-16', 'st-02', 'Ishwarya Selvam', 'al-16', 'Deepak Menon', 'Career Guidance', 'Data Careers', 'How to start a career in data science from IT?', 'PENDING', 1)
  ];

  const jobs = [
    { id: 'j-01', alumniId: 'al-01', alumniName: 'Karthik Raja', company: 'Zoho', title: 'Software Developer — Referral Drive', type: 'REFERRAL', location: 'Chennai', pay: '₹9–14 LPA', desc: 'Referring ESEC freshers for Zoho SDE openings. Strong DSA required; 2027 batch preferred. Send resume after connect.', skills: ['Java', 'DSA', 'Problem Solving'], createdAt: daysAgo(6), applicants: [{ id: 'st-02', name: 'Ishwarya Selvam', at: daysAgo(4) }, { id: 'st-04', name: 'Nithya Shree', at: daysAgo(3) }] },
    { id: 'j-02', alumniId: 'al-04', alumniName: 'Sneha Reddy', company: 'Google', title: 'Software Engineer — Google Cloud', type: 'FULLTIME', location: 'Bengaluru', pay: '₹35–50 LPA', desc: 'Google Cloud is hiring SDEs (2026 & earlier batches). I can refer strong candidates with solid CS fundamentals.', skills: ['Go / C++', 'Distributed Systems', 'B.E./B.Tech CS'], createdAt: daysAgo(12), applicants: [{ id: 'st-03', name: 'Gopal Krishna', at: daysAgo(10) }] },
    { id: 'j-03', alumniId: 'al-02', alumniName: 'Priya Dharshini', company: 'TCS', title: 'Summer Internship — Systems Engineer', type: 'INTERNSHIP', location: 'Chennai', pay: '₹20,000/month', desc: '8-week summer internship with TCS Chennai (May–June 2027). Open to CSE / IT / ECE 2028 batch.', skills: ['SQL', 'Python', 'Communication'], createdAt: daysAgo(9), applicants: [{ id: 'st-01', name: 'Ravi Prasad', at: daysAgo(8) }, { id: 'st-02', name: 'Ishwarya Selvam', at: daysAgo(7) }] },
    { id: 'j-04', alumniId: 'al-12', alumniName: 'Sathish Kumar', company: 'Freshworks', title: 'Frontend Engineer Intern', type: 'INTERNSHIP', location: 'Chennai (Remote)', pay: '₹15,000/month', desc: 'Build customer-facing widgets with React. Portfolio/GitHub link required along with application.', skills: ['React', 'JavaScript', 'CSS'], createdAt: daysAgo(3), applicants: [] },
    { id: 'j-05', alumniId: 'al-10', alumniName: 'Rahul Verma', company: 'Flipkart', title: 'SDE-1 — Referral', type: 'REFERRAL', location: 'Bengaluru', pay: '₹22–32 LPA', desc: 'Referring 2026/2027 graduates for Flipkart SDE-1. Expect Java + system design rounds; I will share prep material.', skills: ['Java', 'Spring Boot', 'Microservices'], createdAt: daysAgo(15), applicants: [{ id: 'st-03', name: 'Gopal Krishna', at: daysAgo(13) }, { id: 'st-01', name: 'Ravi Prasad', at: daysAgo(11) }] },
    { id: 'j-06', alumniId: 'al-16', alumniName: 'Deepak Menon', company: 'Paytm', title: 'Data Scientist — Early Career', type: 'FULLTIME', location: 'Noida', pay: '₹18–26 LPA', desc: 'Paytm data team opening for 0–2 yrs experience. Strong SQL + Python + statistics expected.', skills: ['Python', 'ML', 'SQL'], createdAt: daysAgo(5), applicants: [{ id: 'st-04', name: 'Nithya Shree', at: daysAgo(2) }] }
  ];

  const events = [
    { id: 'ev-01', title: 'Grand Alumni Reunion 2027', type: 'REUNION', date: '2027-01-24', time: '10:00 AM', venue: 'Main Auditorium, ESEC Campus, Erode', desc: 'A full day of nostalgia — batch meets, cultural night, campus tour and the annual alumni awards. Families welcome!', createdBy: 'ad-01', rsvps: [{ name: 'Ravi Prasad', email: 'ravi@esec.ac.in', at: daysAgo(5) }, { name: 'Karthik Raja', email: 'karthik.raja@zoho.com', at: daysAgo(6) }, { name: 'Priya Dharshini', email: 'priya.d@tcs.com', at: daysAgo(8) }, { name: 'Sneha Reddy', email: 'sneha.reddy@google.com', at: daysAgo(9) }, { name: 'Rahul Verma', email: 'rahul.v@flipkart.com', at: daysAgo(11) }, { name: 'Meera Krishnan', email: 'meera.k@deloitte.com', at: daysAgo(12) }, { name: 'Nithya Shree', email: 'nithya@esec.ac.in', at: daysAgo(4) }, { name: 'Gopal Krishna', email: 'gopal@esec.ac.in', at: daysAgo(3) }] },
    { id: 'ev-02', title: 'Webinar: Cracking Product Companies', type: 'WEBINAR', date: '2027-01-10', time: '5:00 PM', venue: 'Online — Zoom (link emailed to RSVPs)', desc: 'Live session by Sneha Reddy (Google) on resume building, DSA prep and interview strategy for product companies.', speaker: 'Sneha Reddy · Sr. SDE, Google', createdBy: 'ad-01', rsvps: [{ name: 'Ravi Prasad', email: 'ravi@esec.ac.in', at: daysAgo(2) }, { name: 'Sneha Reddy', email: 'sneha.reddy@google.com', at: daysAgo(7) }, { name: 'Sathish Kumar', email: 'sathish.k@freshworks.com', at: daysAgo(6) }, { name: 'Ishwarya Selvam', email: 'ishwarya@esec.ac.in', at: daysAgo(1) }] },
    { id: 'ev-03', title: 'Chennai Chapter Meetup', type: 'MEETUP', date: '2027-02-14', time: '6:30 PM', venue: 'IIT Madras Research Park, Chennai', desc: 'Informal dinner meetup for ESEC alumni based in Chennai. Great place to network and meet juniors interning in the city.', createdBy: 'ad-01', rsvps: [{ name: 'Karthik Raja', email: 'karthik.raja@zoho.com', at: daysAgo(3) }, { name: 'Meera Krishnan', email: 'meera.k@deloitte.com', at: daysAgo(4) }] },
    { id: 'ev-04', title: 'KIT Scholarship Fund 2027', type: 'FUNDRAISER', date: '2027-03-31', time: 'Campaign ends', venue: 'ESEC Alumni Association', desc: 'Alumni-funded merit scholarships for 50 girl students from economically weaker sections. Every contribution counts — donate and share.', target: 500000, createdBy: 'ad-01', rsvps: [] },
    { id: 'ev-05', title: 'Homecoming 2026', type: 'REUNION', date: '2026-11-15', time: '9:00 AM', venue: 'ESEC Campus, Erode', desc: '450+ alumni returned to campus for the silver jubilee homecoming — sports, batch photos and the founder\'s lecture.', createdBy: 'ad-01', rsvps: [{ name: 'Karthik Raja', email: '', at: daysAgo(50) }, { name: 'Priya Dharshini', email: '', at: daysAgo(50) }, { name: 'Rahul Verma', email: '', at: daysAgo(50) }, { name: 'Divya Shri', email: '', at: daysAgo(50) }, { name: 'Vikram Singh', email: '', at: daysAgo(50) }, { name: 'Fatima Noor', email: '', at: daysAgo(50) }, { name: 'Deepak Menon', email: '', at: daysAgo(50) }, { name: 'Naveen Raj', email: '', at: daysAgo(50) }] }
  ];

  const donations = [
    { id: 'd-01', eventId: 'ev-04', donorName: 'Sneha Reddy', amount: 100000, msg: 'Proud to give back to my college!', at: daysAgo(20) },
    { id: 'd-02', eventId: 'ev-04', donorName: 'Rahul Verma', amount: 75000, msg: 'For the future ESEC engineers.', at: daysAgo(17) },
    { id: 'd-03', eventId: 'ev-04', donorName: 'Karthik Raja', amount: 50000, msg: 'Happy to support 🎓', at: daysAgo(14) },
    { id: 'd-04', eventId: 'ev-04', donorName: 'Fatima Noor', amount: 30000, msg: 'From a recent grad — pay it forward!', at: daysAgo(11) },
    { id: 'd-05', eventId: 'ev-04', donorName: 'Priya Dharshini', amount: 25000, msg: '', at: daysAgo(8) },
    { id: 'd-06', eventId: 'ev-04', donorName: 'Vikram Singh', amount: 20000, msg: 'All the best to the scholars!', at: daysAgo(6) },
    { id: 'd-07', eventId: 'ev-04', donorName: 'Meera Krishnan', amount: 20000, msg: '', at: daysAgo(4) }
  ];

  return { users: [admin, ...students, ...alumni], mentorships, jobs, events, donations, session: null };
}

/* ---------------- store ---------------- */
const DB_KEY = 'alumniconnect_db_v1';
let db = null;
function saveDB() { if (db && db.api) return; localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function loadDB() {
  try { db = JSON.parse(localStorage.getItem(DB_KEY)); } catch (e) { db = null; }
  if (!db || !db.users) { db = seedDB(); saveDB(); }
}
const me = () => db.users.find(u => u.id === db.session) || null;
const alumniAll = () => db.users.filter(u => u.role === 'alumni');
const verifiedAlumni = () => alumniAll().filter(u => u.verified);
const pendingAlumni = () => alumniAll().filter(u => !u.verified);
const studentsAll = () => db.users.filter(u => u.role === 'student');
const byId = id => db.users.find(u => u.id === id);
const eventFunds = evId => db.donations.filter(d => d.eventId === evId).reduce((a, d) => a + d.amount, 0);

/* ---------------- ui atoms ---------------- */
function avatar(name, size = 44, extra = '') {
  const g = gradFor(name);
  return `<span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px;background:linear-gradient(135deg,${g[0]},${g[1]});${extra}" aria-hidden="true">${initials(name)}</span>`;
}
const statusChip = s => `<span class="chip ${TOPIC_COLORS[s] || 'gray'}">${s}</span>`;
const jobChip = t => `<span class="chip ${JOB_CHIP[t]}">${I.briefcase} ${JOB_LABEL[t]}</span>`;
const ROLE_LABEL = { admin: 'Administrator', alumni: 'Alumni', student: 'Student' };
const roleChip = r => `<span class="chip ${r === 'admin' ? 'red' : r === 'alumni' ? 'violet' : 'blue'}">${r === 'admin' ? I.shield : r === 'alumni' ? I.cap : I.book} ${ROLE_LABEL[r]}</span>`;

function toast(msg, type = 'success') {
  const box = $('#toasts'); if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `${type === 'error' ? I.alert : type === 'info' ? I.info : I.checkc}<span>${msg}</span>`;
  box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3400);
}
function openModal(html, wide = false) {
  const r = $('#modal-root'); if (!r) return;
  r.innerHTML = `<div class="modal-backdrop" data-action="close-modal"></div>
    <div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  r.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  const r = $('#modal-root'); if (!r) return;
  r.classList.remove('open'); r.innerHTML = '';
  document.body.style.overflow = '';
}
const modalShell = (title, body, icon = I.spark) => `
  <div class="modal-head"><span style="color:var(--primary)">${icon}</span><div class="modal-title">${title}</div>
  <button class="modal-x" data-action="close-modal" aria-label="Close">${I.x}</button></div>
  <div class="modal-body">${body}</div>`;

function confetti() {
  const colors = ['#6366f1', '#8b5cf6', '#d946ef', '#f59e0b', '#10b981', '#f43f5e', '#0ea5e9'];
  const root = document.body;
  for (let i = 0; i < 70; i++) {
    const d = document.createElement('div');
    d.className = 'cf-dot';
    d.style.left = Math.random() * 100 + 'vw';
    d.style.background = colors[i % colors.length];
    d.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    d.style.animationDuration = (1.6 + Math.random() * 1.2) + 's';
    d.style.animationDelay = (Math.random() * 0.3) + 's';
    root.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }
}

/* ---------------- charts ---------------- */
function donutChart(items, { size = 190, stroke = 27, centerLabel = '', centerValue = '' } = {}) {
  const data = items.filter(i => i.value > 0);
  const total = data.reduce((a, i) => a + i.value, 0) || 1;
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  let off = 0;
  const segs = data.map(i => {
    const len = Math.max(1.5, i.value / total * c);
    const s = `<circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="${i.color}" stroke-width="${stroke}"
      stroke-dasharray="${(len - 2).toFixed(1)} ${(c - len + 2).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"
      transform="rotate(-90 ${size / 2} ${size / 2})"/>`;
    off += len;
    return s;
  }).join('');
  const legend = `<div class="legend">${data.map(i => `
    <span class="lg-item"><span class="lg-dot" style="background:${i.color}"></span>${esc(i.label)} <b>${i.value}</b>
    <span class="muted small">(${Math.round(i.value / total * 100)}%)</span></span>`).join('')}</div>`;
  return `<div class="donut-wrap">
    <div style="position:relative;text-align:center">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="var(--line)" stroke-width="${stroke}"/>
        ${segs}
      </svg>
      <div style="position:absolute;inset:0;display:grid;place-items:center">
        <div><div class="donut-center num">${centerValue}</div><div class="small muted">${centerLabel}</div></div>
      </div>
    </div>${legend}</div>`;
}
function hbars(data, { height = 9 } = {}) {
  const max = Math.max(...data.map(d => d.value), 1);
  return data.map(d => `
    <div class="hb-row">
      <span class="lab" title="${esc(d.label)}">${esc(d.label)}</span>
      <div class="hb-track"><div class="hb-fill" style="width:${(d.value / max * 100).toFixed(1)}%;height:${height}px;background:${d.color || 'var(--grad)'}"></div></div>
      <span class="val num">${d.value}</span>
    </div>`).join('');
}
function vbars(data) {
  const max = Math.max(...data.map(d => d.value), 1);
  return `<div class="vbars">${data.map(d => `
    <div class="vb" title="${esc(d.label)}: ${d.value}">
      <span class="vb-val num">${d.value}</span>
      <div class="vb-bar" style="height:${Math.max(4, d.value / max * 100).toFixed(1)}%;opacity:${0.55 + 0.45 * d.value / max}"></div>
      <span class="vb-lab">${esc(d.label)}</span>
    </div>`).join('')}</div>`;
}
function areaChart(pts, color = '#6366f1') {
  const gid = 'ag' + Math.random().toString(36).slice(2, 6);
  const w = 560, h = 190, p = 30;
  const max = Math.max(...pts.map(p2 => p2.value), 1);
  const xs = pts.map((_, i) => p + i * (w - 2 * p) / (pts.length - 1));
  const ys = pts.map(pt => h - p - pt.value / max * (h - 2 * p));
  const line = xs.map((x, i) => x.toFixed(1) + ',' + ys[i].toFixed(1)).join(' ');
  return `<svg class="chart-area" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="aspect-ratio:${w}/${h}">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    ${[0.25, 0.5, 0.75].map(k => `<line x1="${p}" x2="${w - p}" y1="${(h - 2 * p) * k + p}" y2="${(h - 2 * p) * k + p}" stroke="var(--line)" stroke-dasharray="3 5" stroke-width="1"/>`).join('')}
    <polygon points="${p},${h - p} ${line} ${w - p},${h - p}" fill="url(#${gid})"/>
    <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    ${xs.map((x, i) => `<circle cx="${x.toFixed(1)}" cy="${ys[i].toFixed(1)}" r="4" fill="var(--surface)" stroke="${color}" stroke-width="2.2"/>`).join('')}
    ${xs.map((x, i) => `<text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="middle" class="chart-x">${pts[i].label}</text>`).join('')}
  </svg>`;
}
function countUpAll() {
  $$('.count-up').forEach(el => {
    const to = +el.dataset.to || 0, suffix = el.dataset.suffix || '', dur = 950, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-IN') + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
const emptyState = (icon, title, sub, action = '') => `
  <div class="empty"><div class="empty-ic">${icon}</div>
  <h4>${title}</h4><p>${sub}</p>${action}</div>`;

/* ---------------- timeline ---------------- */
function timeline(status) {
  const steps = ['Requested', 'Accepted', 'Completed'];
  if (status === 'REJECTED') return `<div class="tl"><span class="tl-step bad"><span class="tl-dot"></span>Requested</span><span class="tl-line"></span><span class="tl-step bad"><span class="tl-dot"></span>Rejected</span></div>`;
  const idx = status === 'COMPLETED' ? 2 : status === 'ACCEPTED' ? 1 : 0;
  return `<div class="tl">${steps.map((s, i) => `
    ${i > 0 ? `<span class="tl-line ${i <= idx ? 'done' : ''}"></span>` : ''}
    <span class="tl-step ${i < idx ? 'done' : i === idx ? (status === 'PENDING' ? 'cur' : 'done') : ''}"><span class="tl-dot"></span>${s}</span>`).join('')}</div>`;
}
/* =================================================================
   HYBRID API LAYER
   Talks to the Spring Boot backend (backend/) when it is running,
   and silently falls back to browser demo data when it is not.
   Override the API location with  ?api=http://host:port  in the URL.
   ================================================================= */
const API_BASE = (() => {
  try {
    const q = new URLSearchParams(location.search).get('api');
    return q || localStorage.getItem('alumniconnect_api_base') || 'http://localhost:8080';
  } catch (e) { return 'http://localhost:8080'; }
})();
const api = {
  online: false,
  probe() {
    const ctl = new AbortController();
    const kill = setTimeout(() => ctl.abort(), 2500);
    return fetch(API_BASE + '/api/jobs', { signal: ctl.signal })
      .then(r => { clearTimeout(kill); this.online = r.ok; return r.ok; })
      .catch(() => { clearTimeout(kill); this.online = false; return false; });
  },
  get(p) {
    return fetch(API_BASE + p).then(r => r.ok ? r.json() : Promise.reject(new Error('API error ' + r.status)));
  },
  send(p, method, body) {
    return fetch(API_BASE + p, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    }).then(async r => {
      if (!r.ok) {
        let m = 'Request failed (' + r.status + ')';
        try { const j = await r.json(); if (j && j.error) m = j.error; } catch (e) { /* no body */ }
        throw new Error(m);
      }
      try { return await r.json(); } catch (e) { return {}; }
    });
  }
};
const S = x => x == null ? '' : String(x);
const apiMode = () => !!(db && db.api);
function persistSession() {
  if (db && db.api) {
    if (db.session) localStorage.setItem('alumniconnect_session', db.session);
    else localStorage.removeItem('alumniconnect_session');
  }
}

/* Fetch everything from the API and rebuild the same `db` shape the UI expects. */
async function syncFromAPI() {
  const [usersRaw, verifiedProfiles, pending, ments, jobDtos, eventsRaw] = await Promise.all([
    api.get('/api/admin/users'),
    api.get('/api/alumni'),
    api.get('/api/admin/pending'),
    api.get('/api/mentorship'),
    api.get('/api/jobs'),
    api.get('/api/events')
  ]);
  const users = usersRaw.map(u => ({
    id: S(u.id), name: u.name || '', email: u.email || '',
    role: (u.role || 'student').toLowerCase(), verified: !!u.verified,
    department: u.department || '', year: u.year || '',
    createdAt: u.createdAt || new Date().toISOString()
  }));
  verifiedProfiles.forEach(p => {
    const u = users.find(x => x.id === S(p.userId));
    if (!u) return;
    if (p.userVerified !== undefined) u.verified = !!p.userVerified;
    u.batch = S(p.graduationYear);
    u.company = p.company || '';
    u.jobRole = p.jobRole || '';
    u.sector = p.sector || '';
    u.city = p.city || '';
    u.country = p.country || 'India';
    u.linkedin = p.linkedinUrl || '';
    u.bio = p.bio || '';
    u.skills = p.skills || [];
    u.mentorTopics = p.mentorTopics || [];
  });
  pending.forEach(pr => {
    const u = users.find(x => x.id === S(pr.id));
    if (!u) return;
    u.batch = S(pr.batch);
    if (pr.department) u.department = pr.department;
    u.company = pr.company || '';
    u.jobRole = pr.jobRole || '';
    u.city = pr.city || '';
  });
  const mentorships = ments.map(m => ({
    id: S(m.id), studentId: S(m.studentId), studentName: m.studentName || '',
    alumniId: S(m.alumniId), alumniName: m.alumniName || '',
    topic: m.topic || '', message: m.message || '', status: m.status || 'PENDING',
    createdAt: m.createdAt || new Date().toISOString(), respondedAt: m.respondedAt || null
  }));
  const jobs = jobDtos.map(j => ({
    id: S(j.id), alumniId: S(j.alumniId), alumniName: j.alumniName || '',
    company: j.company || '', title: j.title || '', type: j.type || 'REFERRAL',
    location: j.location || '', pay: j.pay || '—', desc: j.description || '',
    skills: j.skills || [], createdAt: j.createdAt || new Date().toISOString(),
    applicants: (j.applicants || []).map(a => ({ id: S(a.id), name: a.name || '', at: a.at || new Date().toISOString() }))
  }));
  const events = eventsRaw.map(e => ({
    id: S(e.id), title: e.title || '', type: e.type || 'REUNION',
    date: e.date || '', time: e.time || '', venue: e.venue || '',
    desc: e.description || '', speaker: e.speaker || '', target: e.targetAmount || 0,
    createdBy: '',
    rsvps: (e.rsvpList || []).map(r => ({ name: r.name || '', email: r.email || '', at: r.at || new Date().toISOString() }))
  }));
  const donations = [];
  for (const ev of events.filter(x => x.type === 'FUNDRAISER' && x.id)) {
    try {
      const d = await api.get('/api/events/' + ev.id + '/donations');
      (d.donors || []).forEach(x => donations.push({
        id: S(x.id), eventId: ev.id, donorName: x.donorName || '',
        amount: Number(x.amount) || 0, msg: x.message || '',
        at: x.createdAt || new Date().toISOString()
      }));
    } catch (e) { /* donations endpoint unavailable for this event */ }
  }
  db = { users, mentorships, jobs, events, donations, session: db ? db.session : null, api: true };
}

/* Switch the portal into API mode (probe succeeded). */
async function enterAPIMode() {
  await syncFromAPI();
  const saved = localStorage.getItem('alumniconnect_session');
  db.session = saved && db.users.some(u => u.id === saved) ? saved : null;
}

/* Run a mutation against the API, re-sync, re-render, then run `after` (toast/confetti). */
async function withAPI(fn, after) {
  try {
    await fn();
    await syncFromAPI();
    render();
    if (after) after();
    return true;
  } catch (e) {
    toast(e && e.message ? e.message : 'API request failed', 'error');
    return false;
  }
}
