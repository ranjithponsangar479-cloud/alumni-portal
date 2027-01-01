/* =================================================================
   SHELL · NAVBAR · LANDING · AUTH · DIRECTORY · JOBS · EVENTS
   ================================================================= */

/* ---------------- app state ---------------- */
const state = {
  authTab: 'login', regRole: 'student',
  filters: { q: '', batch: '', dept: '', company: '', city: '' },
  jf: 'ALL', mf: 'ALL', dashTab: 'overview', usersQ: ''
};

/* ---------------- shell ---------------- */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', auth: true },
  { id: 'directory', label: 'Directory', icon: 'users' },
  { id: 'jobs', label: 'Jobs & Referrals', icon: 'briefcase' },
  { id: 'events', label: 'Events', icon: 'calendar' },
  { id: 'profile', label: 'My Profile', icon: 'user', auth: true }
];
function navbar(route, user) {
  const links = NAV_ITEMS.filter(n => !n.auth || user).map(n =>
    `<a class="nav-link ${route === n.id ? 'active' : ''}" href="#/${n.id}">${I[n.icon]}<span>${n.label}</span></a>`).join('');
  const themeBtn = `<button class="icon-btn" data-action="toggle-theme" aria-label="Toggle theme">${html().dataset.theme === 'dark' ? I.sun : I.moon}</button>`;
  const modeChip = apiMode()
    ? `<span class="chip green hide-mobile" title="Live data from the Spring Boot REST API at ${esc(API_BASE)}" style="cursor:help">${I.checkc} Live API</span>`
    : `<span class="chip gray hide-mobile" data-action="reprobe" title="Demo data in this browser — click to retry connecting to the API at ${esc(API_BASE)}" style="cursor:pointer">${I.spark} Demo · connect API</span>`;
  const right = user
    ? `${modeChip}${themeBtn}
       <a class="nav-user" href="#/profile" title="My profile">
         ${avatar(user.name, 34)}
         <span class="u-meta text-left"><span class="u-name">${esc(user.name.split(' ')[0])}</span><br><span class="u-role">${ROLE_LABEL[user.role]}${user.role === 'alumni' && !user.verified ? ' · pending' : ''}</span></span>
       </a>
       <button class="icon-btn" data-action="logout" title="Sign out">${I.logout}</button>`
    : `${modeChip}${themeBtn}<a class="btn btn-grad btn-sm" href="#/auth" style="margin-left:4px">${I.user} Sign In</a>`;
  const hamburger = `<button class="icon-btn only-mobile" data-action="open-drawer" aria-label="Menu">${I.menu}</button>`;
  return `<nav class="nav"><div class="nav-inner">
    <a class="brand" href="${user ? '#/dashboard' : '#/home'}">
      <span class="brand-logo">${ic(P.cap)}</span>
      <span>AlumniConnect<small>${COLLEGE.short} · ${COLLEGE.city}</small></span>
    </a>
    <div class="nav-links">${links}</div>
    <div class="nav-right">${right}${hamburger}</div>
  </div></nav>`;
}
function drawer(route, user) {
  const links = NAV_ITEMS.filter(n => !n.auth || user).map(n =>
    `<a class="nav-link ${route === n.id ? 'active' : ''}" href="#/${n.id}" data-action="close-drawer" style="justify-content:flex-start">${I[n.icon]}<span>${n.label}</span></a>`).join('');
  return `<div class="drawer-bd" data-action="close-drawer"></div><div class="drawer open">
    <div class="row spc" style="margin-bottom:14px"><b style="font-size:16px">Menu</b>
    <button class="modal-x" data-action="close-drawer">${I.x}</button></div>${links}
    <div class="divider"></div>
    <a class="nav-link" href="#/home" data-action="close-drawer">${I.grid}<span>Home</span></a>
    ${user ? `<button class="nav-link" data-action="logout" style="width:100%">${I.logout}<span>Sign Out</span></button>`
           : `<a class="btn btn-grad" href="#/auth" data-action="close-drawer" style="margin-top:10px">${I.user} Sign In</a>`}
  </div>`;
}
const html = () => document.documentElement;
function footer(user) {
  return `<footer class="footer"><div class="container">
    <div class="foot-grid">
      <div class="foot-brand">
        <div class="brand" style="margin-bottom:12px"><span class="brand-logo">${ic(P.cap)}</span><span>AlumniConnect</span></div>
        <p class="small muted">Centralized alumni data management & engagement platform of ${COLLEGE.name}, ${COLLEGE.city}. One portal for mentorship, referrals, events and giving back.</p>
      </div>
      <div class="foot-links">
        <div><h5>Portal</h5>
          <a href="#/directory">Alumni Directory</a><a href="#/jobs">Jobs & Referrals</a><a href="#/events">Events & Fundraising</a>
          ${user ? '<a href="#/dashboard">Dashboard</a>' : '<a href="#/auth">Sign In / Register</a>'}
        </div>
        <div><h5>Roles</h5>
          <a href="#/auth" data-action="demo-login" data-role="student">Student Login</a>
          <a href="#/auth" data-action="demo-login" data-role="alumni">Alumni Login</a>
          <a href="#/auth" data-action="demo-login" data-role="admin">Admin Login</a>
        </div>
        <div><h5>Demo</h5>
          <a data-action="reset-demo">Reset demo data</a>
          <a href="https://www.sih.gov.in" target="_blank" rel="noopener">${I.ext} sih.gov.in</a>
        </div>
      </div>
    </div>
    <div class="foot-note">
      <span>${I.cap} Built for <b>Smart India Hackathon 2026</b> · ${apiMode() ? 'Live data via Spring Boot API (' + esc(API_BASE) + ')' : 'Demo data stored in your browser'}</span>
      <span>${COLLEGE.name} · AlumniConnect</span>
    </div>
  </div></footer>`;
}
function shell(route, user) {
  return navbar(route, user) +
    `<main id="view" class="view">${VIEWS[route] ? VIEWS[route](user) : notFound()}</main>` +
    footer(user) +
    `<div id="modal-root"></div><div id="toasts"></div><div id="drawer-root"></div>`;
}
const notFound = () => `<div class="container">${emptyState(I.alert, 'Page not found', 'The page you are looking for does not exist.', '<a class="btn btn-primary" href="#/home">Go Home</a>')}</div>`;

/* =================================================================
   LANDING
   ================================================================= */
function vHome(user) {
  const va = verifiedAlumni();
  const cities = new Set(va.map(a => a.city));
  const completed = db.mentorships.filter(m => m.status === 'COMPLETED').length;
  const featured = [...va].sort((a, b) => (b.mentorTopics || []).length - (a.mentorTopics || []).length).slice(0, 3);
  const stats = [
    { v: va.length, l: 'Verified Alumni' }, { v: db.mentorships.length, l: 'Mentorship Requests' },
    { v: db.jobs.length, l: 'Job Opportunities' }, { v: cities.size, l: 'Cities Worldwide' }
  ];
  const features = [
    { i: I.users, c: 'var(--primary)', bg: 'var(--primary-soft)', t: 'Centralized Alumni Directory', d: 'Every graduate in one verified, searchable database — filter by batch, department, company, role or location.' },
    { i: I.shield, c: 'var(--success)', bg: 'var(--success-soft)', t: 'Admin-Verified Profiles', d: 'College admins approve every alumni registration, so students always connect with genuine graduates.' },
    { i: I.handshake, c: '#7c3aed', bg: '#f1eafe', t: 'Mentorship & Networking Hub', d: 'Request 1-on-1 career guidance, resume reviews and mock interviews — tracked from request to completion.' },
    { i: I.briefcase, c: 'var(--info)', bg: 'var(--info-soft)', t: 'Jobs & Referral Board', d: 'Alumni post referrals, internships and openings; students apply with one click. Opportunities, not spam.' },
    { i: I.party, c: '#db2777', bg: '#fdeaf3', t: 'Events & Reunions', d: 'Reunions, webinars and chapter meetups with instant RSVP tracking and head-count analytics.' },
    { i: I.heart, c: 'var(--danger)', bg: 'var(--danger-soft)', t: 'Fundraising Campaigns', d: 'Alumni-powered scholarship funds with live progress bars, donor walls and transparent accounting.' }
  ];
  return `
  <section class="hero"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
   <div class="container"><div class="hero-grid">
    <div>
      <span class="eyebrow">${I.spark} Smart India Hackathon 2026</span>
      <h1 class="hero-title">Every alumnus.<br>One portal.<br><span class="grad-text">Limitless mentorship.</span></h1>
      <p class="hero-sub">The centralized alumni engagement platform of ${COLLEGE.name} — a verified directory, mentorship hub, referral board and fundraising tracker, all in one place.</p>
      <div class="hero-ctas">
        <a class="btn btn-grad btn-lg" href="#/directory">${I.users} Explore Directory</a>
        <a class="btn btn-ghost btn-lg" href="#/auth">${I.cap} ${user ? 'Go to Dashboard' : 'Join as Alumni'}</a>
      </div>
      <div class="hero-stats">
        ${stats.map(s => `<div class="hstat"><b class="num count-up" data-to="${s.v}">0</b><span>${s.l}</span></div>`).join('')}
      </div>
    </div>
    <div class="float-col">
      <div class="fcard f1">
        <div class="row">${avatar('Sneha Reddy', 46)}<div><b>Sneha Reddy ${tick()}</b><div class="small muted">Sr. SDE @ Google · CSE \'19</div></div></div>
        <div class="row-wrap mt-2"><span class="chip green">${I.check} Mentor</span><span class="chip gray">Mock Interviews</span></div>
      </div>
      <div class="fcard f2">
        <div class="row"><span class="notif-ic" style="background:var(--success-soft);color:var(--success)">${I.checkc}</span>
        <div><b style="font-size:14px">Mentorship request accepted</b><div class="small muted">Karthik Raja accepted your request · 2h ago</div></div></div>
      </div>
      <div class="fcard f3">
        <div class="row"><span class="company-tile" style="width:42px;height:42px;font-size:17px;background:linear-gradient(135deg,#f59e0b,#f97316)">F</span>
        <div><b style="font-size:14px">SDE-1 Referral · Flipkart</b><div class="small muted">Posted by Rahul Verma \'15 ${tick(true)}</div></div></div>
        <div class="chip violet mt-2">${I.briefcase} Referral</div>
      </div>
    </div>
   </div></div>
  </section>

  <section class="section" style="padding-top:30px"><div class="container">
    <div class="sec-head"><h2 class="sec-title">Built for the whole campus</h2><p class="sec-sub">Five modules that solve the problem end-to-end — from scattered records to an engaged community.</p></div>
    <div class="features-grid">${features.map(f => `
      <div class="card feature-card"><span class="f-ic" style="color:${f.c};background:${f.bg}">${f.i}</span>
      <h3>${f.t}</h3><p>${f.d}</p></div>`).join('')}
    </div>
  </div></section>

  <section class="section" style="background:var(--surface);border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div class="container">
    <div class="sec-head"><h2 class="sec-title">Mentors in the spotlight</h2><p class="sec-sub">Featured verified alumni actively mentoring this month.</p></div>
    <div class="cards-grid">${featured.map(alumniCard).join('')}</div>
    <div class="center mt-4" style="text-align:center"><a class="btn btn-primary" href="#/directory">${I.arrow} View full directory</a></div>
  </div></section>

  <section class="section"><div class="container">
    <div class="sec-head"><h2 class="sec-title">How it works</h2><p class="sec-sub">A verified, three-step journey from registration to impact.</p></div>
    <div class="steps">
      <div class="card step"><span class="step-num">1</span><h3>Register your profile</h3><p>Students sign in instantly. Alumni submit their graduation and career details.</p></div>
      <div class="card step"><span class="step-num">2</span><h3>Get verified by admin</h3><p>The college admin approves alumni registrations — no fake profiles in the directory, ever.</p></div>
      <div class="card step"><span class="step-num">3</span><h3>Connect & grow</h3><p>Book mentorship, apply for referrals, RSVP to events and give back through fundraising.</p></div>
    </div>
  </div></section>

  <section class="section" style="padding-top:0"><div class="container">
    <div class="cta-band"><h2>${db.mentorships.length}+ mentorship connections. ${va.length} verified alumni. Zero fake profiles.</h2>
      <p>Join the fastest-growing alumni network of ${COLLEGE.short} — as a student, an alumnus, or a mentor.</p>
      <a class="btn btn-lg" href="#/auth">${I.spark} Get Started — it\'s free</a>
    </div>
  </div></section>`;
}

/* =================================================================
   AUTH
   ================================================================= */
function vAuth() {
  const isLogin = state.authTab === 'login';
  const side = `<div class="auth-side">
    <div style="position:relative"><span class="eyebrow" style="background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.3);color:#fff">${I.spark} Smart Education</span></div>
    <h2>Where juniors meet the people who walked the same corridors.</h2>
    <p>One verified platform for ${COLLEGE.short} alumni, students and administrators.</p>
    <div class="auth-points">
      <div>${I.shield} Admin-verified alumni profiles</div>
      <div>${I.handshake} 1-on-1 mentorship tracking</div>
      <div>${I.briefcase} Referral & internship board</div>
      <div>${I.heart} Fundraising with live progress</div>
    </div>
  </div>`;
  const loginForm = `
    <form data-form="login" novalidate>
      <div class="field"><label>Email address</label><input class="input" type="email" id="login-email" placeholder="you@esec.ac.in" required></div>
      <div class="field"><label>Password</label><input class="input" type="password" id="login-pass" placeholder="••••••••" required></div>
      <button class="btn btn-grad btn-block btn-lg" type="submit">${I.user} Sign In</button>
    </form>
    ${demoBox()}`;
  const regFields = state.regRole === 'student' ? `
      <div class="form-grid">
        <div class="field"><label>Department</label><select class="select" id="reg-dept">${DEPTS.map(d => `<option>${d}</option>`).join('')}</select></div>
        <div class="field"><label>Year of study</label><select class="select" id="reg-year"><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select></div>
      </div>`
    : `
      <div class="form-grid">
        <div class="field"><label>Graduation year</label><input class="input" id="reg-batch" placeholder="e.g. 2022" required></div>
        <div class="field"><label>Department</label><select class="select" id="reg-dept">${DEPTS.map(d => `<option>${d}</option>`).join('')}</select></div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Current company</label><input class="input" id="reg-company" placeholder="e.g. Zoho" required></div>
        <div class="field"><label>Job role</label><input class="input" id="reg-role" placeholder="e.g. Software Engineer" required></div>
      </div>
      <div class="form-grid">
        <div class="field"><label>City</label><input class="input" id="reg-city" placeholder="e.g. Chennai" required></div>
        <div class="field"><label>LinkedIn (optional)</label><input class="input" id="reg-linkedin" placeholder="linkedin.com/in/you"></div>
      </div>
      <p class="form-note">${I.shield} Alumni profiles appear in the directory only after admin verification.</p>`;
  const regForm = `
    <div class="role-pick">
      <button type="button" class="role-btn ${state.regRole === 'student' ? 'on' : ''}" data-action="reg-role" data-role="student"><b>${I.book} Student</b><span>Instant access · request mentors</span></button>
      <button type="button" class="role-btn ${state.regRole === 'alumni' ? 'on' : ''}" data-action="reg-role" data-role="alumni"><b>${I.cap} Alumni</b><span>Verified by admin · mentor juniors</span></button>
    </div>
    <form data-form="register" novalidate>
      <div class="form-grid">
        <div class="field"><label>Full name</label><input class="input" id="reg-name" placeholder="Your name" required></div>
        <div class="field"><label>Email</label><input class="input" type="email" id="reg-email" placeholder="you@email.com" required></div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Password</label><input class="input" type="password" id="reg-pass" placeholder="Min. 6 characters" required></div>
        <div class="field"><label>Confirm password</label><input class="input" type="password" id="reg-pass2" placeholder="Repeat password" required></div>
      </div>
      ${regFields}
      <button class="btn btn-grad btn-block btn-lg" type="submit">${I.spark} Create ${state.regRole === 'student' ? 'Student' : 'Alumni'} Account</button>
    </form>
    ${demoBox()}`;
  return `<div class="auth-wrap"><div class="auth-card">
    ${side}
    <div class="auth-main">
      <div class="auth-tabs">
        <button class="atab ${isLogin ? 'active' : ''}" data-action="auth-tab" data-tab="login">Sign In</button>
        <button class="atab ${!isLogin ? 'active' : ''}" data-action="auth-tab" data-tab="register">Register</button>
      </div>
      ${isLogin ? loginForm : regForm}
    </div>
  </div></div>`;
}
const demoBox = () => `
  <div class="demo-box"><h4>${I.spark} Demo quick-login (for judges)</h4>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button class="demo-btn" data-action="demo-login" data-role="admin">${I.shield} ${DEMO.admin.label} <span class="muted small" style="margin-left:auto">admin123</span></button>
      <button class="demo-btn" data-action="demo-login" data-role="student">${I.book} ${DEMO.student.label} <span class="muted small" style="margin-left:auto">student123</span></button>
      <button class="demo-btn" data-action="demo-login" data-role="alumni">${I.cap} ${DEMO.alumni.label} <span class="muted small" style="margin-left:auto">alumni123</span></button>
    </div>
    <div class="small muted" style="margin-top:10px;text-align:center">${apiMode() ? '🔌 Live — Spring Boot API connected' : '💾 Demo data — start the backend and reload to go live'}</div>
  </div>`;

/* =================================================================
   DIRECTORY
   ================================================================= */
function alumniCard(a) {
  const g = gradFor(a.name);
  return `<div class="card alumni-card">
    <div class="row" style="align-items:flex-start">
      ${avatar(a.name, 52)}
      <div style="min-width:0;flex:1">
        <div class="row" style="gap:2px"><b style="font-size:15.5px;letter-spacing:-.01em">${esc(a.name)}</b>${tick()}</div>
        <div class="small muted clamp-2" style="margin-top:2px">${esc(a.jobRole)} @ ${esc(a.company)}</div>
      </div>
      <button class="icon-btn" data-action="open-alumni" data-id="${a.id}" aria-label="View profile" style="width:32px;height:32px">${I.eye}</button>
    </div>
    <div class="row-wrap" style="gap:6px">
      <span class="chip gray">${I.cap} ${esc(a.batch)}</span>
      <span class="chip gray">${esc(a.department)}</span>
      <span class="chip gray">${I.pin} ${esc(a.city)}</span>
      ${a.country !== 'India' ? `<span class="chip blue">${I.globe} ${esc(a.country)}</span>` : ''}
    </div>
    ${(a.skills || []).length ? `<div class="row-wrap" style="gap:6px">${a.skills.slice(0, 3).map(s => `<span class="chip violet sm">${esc(s)}</span>`).join('')}${a.skills.length > 3 ? `<span class="muted small">+${a.skills.length - 3}</span>` : ''}</div>` : ''}
    <div class="row spc" style="margin-top:auto;padding-top:4px">
      <button class="btn btn-primary btn-sm" data-action="req-mentor" data-id="${a.id}">${I.handshake} Request Mentorship</button>
      ${a.linkedin ? `<a class="icon-btn" href="https://${esc(a.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn" style="width:32px;height:32px;color:#0a66c2">${I.linkedin}</a>` : ''}
    </div>
  </div>`;
}
function filteredAlumni() {
  const f = state.filters;
  const q = f.q.trim().toLowerCase();
  return verifiedAlumni().filter(a => {
    if (f.batch && a.batch !== f.batch) return false;
    if (f.dept && a.department !== f.dept) return false;
    if (f.company && a.company !== f.company) return false;
    if (f.city && a.city !== f.city) return false;
    if (q) {
      const hay = [a.name, a.company, a.jobRole, a.department, a.city, a.batch, (a.skills || []).join(' ')].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((x, y) => y.createdAt.localeCompare(x.createdAt));
}
function dirResultsHTML() {
  const list = filteredAlumni();
  const total = verifiedAlumni().length;
  return { list, count: `<span>${I.filter} Showing <b>${list.length}</b> of <b>${total}</b> verified alumni</span>` };
}
function vDirectory() {
  const f = state.filters;
  const batches = [...new Set(verifiedAlumni().map(a => a.batch))].sort().reverse();
  const companies = [...new Set(verifiedAlumni().map(a => a.company))].sort();
  const cities = [...new Set(verifiedAlumni().map(a => a.city))].sort();
  const sel = (label, key, opts) => `
    <select class="select" data-filter="${key}">
      <option value="">${label}: All</option>
      ${opts.map(o => `<option ${f[key] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
    </select>`;
  return `<div class="container">
    <div class="dash-head"><div>
      <h1>${I.users} Alumni Directory</h1>
      <p>Every profile below is admin-verified — ${COLLEGE.short} graduates only.</p>
    </div></div>
    <div class="card filter-bar">
      <div class="search-wrap">${I.search}<input class="input" id="dir-q" placeholder="Search name, company, role, skill, city…" value="${esc(f.q)}"></div>
      ${sel('Batch', 'batch', batches)}
      ${sel('Dept', 'dept', DEPTS.filter(d => verifiedAlumni().some(a => a.department === d)))}
      ${sel('Company', 'company', companies)}
      ${sel('City', 'city', cities)}
      <button class="btn btn-ghost" data-action="dir-clear" ${Object.values(f).every(v => !v) ? 'disabled' : ''}>${I.x} Clear</button>
    </div>
    <div class="result-line"><span id="dir-count"></span><span class="muted small">${I.shield} Verified profiles only</span></div>
    <div id="dir-results" class="cards-grid"></div>
  </div>`;
}
function refreshDir() {
  const box = $('#dir-results'); if (!box) return;
  const { list, count } = dirResultsHTML();
  $('#dir-count').innerHTML = count;
  const clr = $('[data-action="dir-clear"]');
  if (clr) clr.disabled = Object.values(state.filters).every(v => !v);
  box.innerHTML = list.length ? list.map(alumniCard).join('')
    : `<div class="card" style="grid-column:1/-1">${emptyState(I.search, 'No alumni found', 'Try different keywords or clear the filters to see all verified alumni.', '<button class="btn btn-primary btn-sm" data-action="dir-clear">Clear filters</button>')}</div>`;
}

/* =================================================================
   JOBS
   ================================================================= */
function jobCard(j) {
  const user = me();
  const applied = user && (j.applicants || []).some(a => a.id === user.id);
  const mine = user && user.id === j.alumniId;
  const g = gradFor(j.company);
  return `<div class="card job-card">
    <div class="row" style="align-items:flex-start">
      <span class="company-tile" style="background:linear-gradient(135deg,${g[0]},${g[1]})">${esc(j.company[0])}</span>
      <div style="flex:1;min-width:0">
        <b style="font-size:15.5px;letter-spacing:-.01em">${esc(j.title)}</b>
        <div class="small muted">${esc(j.company)} · ${I.pin} ${esc(j.location)}</div>
      </div>
      ${jobChip(j.type)}
    </div>
    <p class="small muted clamp-3">${esc(j.desc)}</p>
    <div class="row-wrap" style="gap:6px">${(j.skills || []).map(s => `<span class="chip gray">${esc(s)}</span>`).join('')}
      <span class="chip green">${I.rupee} ${esc(j.pay)}</span></div>
    <div class="row spc" style="border-top:1px solid var(--line);padding-top:12px;margin-top:auto">
      <span class="small muted">Posted by <b>${esc(j.alumniName)}</b> ${tick(true)} · ${timeAgo(j.createdAt)}</span>
      <span class="row" style="gap:8px">
        ${mine ? `<button class="btn btn-ghost btn-sm" data-action="view-applicants" data-id="${j.id}">${I.users} ${(j.applicants || []).length} applicant${(j.applicants || []).length === 1 ? '' : 's'}</button>` : ''}
        ${mine ? '' : user && user.role === 'student'
          ? applied ? `<button class="btn btn-success btn-sm" disabled>${I.check} Applied</button>`
                    : `<button class="btn btn-primary btn-sm" data-action="apply-job" data-id="${j.id}">${I.send} Apply</button>`
          : `<button class="btn btn-ghost btn-sm" data-action="apply-job" data-id="${j.id}">${I.send} Apply</button>`}
      </span>
    </div>
  </div>`;
}
function vJobs() {
  const user = me();
  const list = db.jobs.filter(j => state.jf === 'ALL' || j.type === state.jf).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const chips = [['ALL', 'All'], ['REFERRAL', 'Referrals'], ['INTERNSHIP', 'Internships'], ['FULLTIME', 'Full-time']];
  return `<div class="container">
    <div class="dash-head"><div>
      <h1>${I.briefcase} Jobs & Referrals</h1>
      <p>Referrals, internships and openings posted by verified ${COLLEGE.short} alumni.</p>
    </div>
    ${user && user.role === 'alumni' ? `<button class="btn btn-grad" data-action="open-post-job">${I.plus} Post an Opportunity</button>` : ''}
    </div>
    <div class="chip-filter">${chips.map(([k, l]) => `<button class="btn btn-sm ${state.jf === k ? 'btn-primary' : 'btn-ghost'}" data-action="job-filter" data-f="${k}">${l} ${k === 'ALL' ? db.jobs.length : db.jobs.filter(j => j.type === k).length}</button>`).join('')}</div>
    <div class="cards-grid" id="jobs-grid">${list.length ? list.map(jobCard).join('')
      : `<div class="card" style="grid-column:1/-1">${emptyState(I.briefcase, 'No openings here yet', 'New referrals and internships from alumni appear on this board.', '')}</div>`}</div>
  </div>`;
}

/* =================================================================
   EVENTS
   ================================================================= */
function eventCard(ev) {
  const user = me();
  const d = new Date(ev.date);
  const past = d < new Date();
  const isFund = ev.type === 'FUNDRAISER';
  const raised = isFund ? eventFunds(ev.id) : 0;
  const pct = isFund ? Math.min(100, Math.round(raised / (ev.target || 1) * 100)) : 0;
  const donors = isFund ? db.donations.filter(x => x.eventId === ev.id).sort((a, b) => b.at.localeCompare(a.at)) : [];
  const rsvpNames = (ev.rsvps || []).map(r => r.name);
  const going = user && rsvpNames.includes(user.name);
  const stack = (ev.rsvps || []).slice(0, 4);
  const chipColor = { REUNION: 'pink', WEBINAR: 'violet', MEETUP: 'blue', FUNDRAISER: 'red' }[ev.type];
  return `<div class="card event-card ${past ? '' : ''}">
    <div class="date-tile ${past ? 'past' : ''}"><b>${d.getDate()}</b><span>${d.toLocaleDateString('en-IN', { month: 'short' })}</span></div>
    <div style="flex:1;min-width:240px">
      <div class="row-wrap spc"><b style="font-size:16px;letter-spacing:-.01em">${esc(ev.title)}</b><span class="chip ${chipColor}">${I[EVT_ICONS[ev.type]]} ${ev.type[0] + ev.type.slice(1).toLowerCase()}</span></div>
      ${ev.speaker ? `<div class="small muted mt-1">${I.star} ${esc(ev.speaker)}</div>` : ''}
      <div class="small muted mt-1">${I.clock} ${esc(ev.time)} · ${I.pin} ${esc(ev.venue)}</div>
      <p class="small muted clamp-2 mt-1">${esc(ev.desc)}</p>
      ${isFund ? `
        <div class="mt-2">
          <div class="row spc small" style="margin-bottom:6px"><b class="num" style="color:var(--success)">${INR(raised)} raised</b><span class="muted">of ${INR(ev.target)} goal · ${pct}%</span></div>
          <div class="progress"><i style="width:${pct}%"></i></div>
          ${donors.length ? `<div class="donors mt-2">${donors.slice(0, 3).map(dn => `<div class="donor-row">${avatar(dn.donorName, 22)}<b>${esc(dn.donorName)}</b><span class="muted">donated</span><b style="color:var(--success)">${INR(dn.amount)}</b></div>`).join('')}
          ${donors.length > 3 ? `<div class="small muted" style="padding-left:31px">+ ${donors.length - 3} more donors</div>` : ''}</div>` : ''}
        </div>
        <div class="row spc mt-2">
          <span class="muted small">${I.heart} ${donors.length} donors</span>
          <button class="btn btn-primary btn-sm" data-action="open-donate" data-id="${ev.id}">${I.heart} Donate</button>
        </div>`
      : past ? `<div class="row spc mt-2"><span class="chip gray">${I.check} Completed</span><span class="muted small">${(ev.rsvps || []).length} attended</span></div>`
      : `<div class="row spc mt-2">
          <div class="row">
            <span class="avstack">${stack.map(s => avatar(s.name, 26)).join('')}</span>
            <span class="muted small">${(ev.rsvps || []).length} going</span>
          </div>
          ${going
            ? `<button class="btn btn-ghost btn-sm" data-action="rsvp" data-id="${ev.id}">${I.check} Going — cancel</button>`
            : `<button class="btn btn-primary btn-sm" data-action="rsvp" data-id="${ev.id}">${I.send} RSVP</button>`}
        </div>`}
    </div>
    ${user && user.role === 'admin' && !past ? `<button class="icon-btn" data-action="del-event" data-id="${ev.id}" title="Delete event" style="align-self:flex-start;color:var(--danger)">${I.trash}</button>` : ''}
  </div>`;
}
function vEvents() {
  const user = me();
  const evs = [...db.events].sort((a, b) => a.date.localeCompare(b.date));
  const now = new Date().toISOString().slice(0, 10);
  const upcoming = evs.filter(e => e.date >= now);
  const past = evs.filter(e => e.date < now).reverse();
  return `<div class="container">
    <div class="dash-head"><div>
      <h1>${I.calendar} Events & Fundraising</h1>
      <p>Reunions, webinars, meetups and campaigns — RSVP in one click.</p>
    </div>
    ${user && user.role === 'admin' ? `<button class="btn btn-grad" data-action="open-create-event">${I.plus} Create Event</button>` : ''}
    </div>
    <div class="panel-title">${I.spark} Upcoming <span class="count">${upcoming.length}</span></div>
    <div style="display:flex;flex-direction:column;gap:14px">${upcoming.length ? upcoming.map(eventCard).join('') : `<div class="card">${emptyState(I.calendar, 'No upcoming events', 'Check back soon — the alumni office is planning the next meetup.')}</div>`}</div>
    ${past.length ? `<div class="panel-title" style="margin-top:30px">${I.clock} Past events <span class="count">${past.length}</span></div>
    <div style="display:flex;flex-direction:column;gap:14px;opacity:.78">${past.map(eventCard).join('')}</div>` : ''}
  </div>`;
}
