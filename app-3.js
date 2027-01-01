/* =================================================================
   DASHBOARDS · ANALYTICS · PROFILE · ACTIONS · ROUTER
   ================================================================= */

/* ---------------- shared row builders ---------------- */
function mentorRow(m, viewer) {
  const u = me();
  const other = viewer === 'student' ? byId(m.alumniId) : byId(m.studentId);
  const otherName = viewer === 'student' ? m.alumniName : m.studentName;
  const actions = [];
  if (viewer === 'alumni') {
    if (m.status === 'PENDING') {
      actions.push(`<button class="btn btn-success btn-sm" data-action="mentor-accept" data-id="${m.id}">${I.check} Accept</button>`);
      actions.push(`<button class="btn btn-danger btn-sm" data-action="mentor-reject" data-id="${m.id}">${I.x} Reject</button>`);
    } else if (m.status === 'ACCEPTED') {
      actions.push(`<button class="btn btn-primary btn-sm" data-action="mentor-complete" data-id="${m.id}">${I.checkc} Mark Completed</button>`);
    }
  } else if (viewer === 'student' && m.status === 'PENDING') {
    actions.push(`<button class="btn btn-ghost btn-sm" data-action="mentor-cancel" data-id="${m.id}">${I.trash} Cancel</button>`);
  }
  const meta = viewer === 'alumni'
    ? `${esc(other ? other.department : '')} · ${esc(other ? other.year : '')} · ${COLLEGE.short}`
    : `${esc(other ? other.jobRole : '')} @ ${esc(other ? other.company : '')}`;
  return `<div class="card req-row">
    ${avatar(otherName, 46)}
    <div class="req-body">
      <div class="row-wrap" style="gap:8px"><b>${esc(otherName)}</b>${viewer === 'student' ? tick(true) : ''}<span class="chip">${I.msg} ${esc(m.topic)}</span>${statusChip(m.status)}</div>
      <div class="small muted">${esc(meta)} · requested ${timeAgo(m.createdAt)}</div>
      ${m.message ? `<div class="req-msg">${esc(m.message)}</div>` : ''}
      ${timeline(m.status)}
    </div>
    <div class="req-actions">${actions.join('')}</div>
  </div>`;
}

/* ---------------- student dashboard ---------------- */
function dashStudent(u) {
  const mine = db.mentorships.filter(m => m.studentId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const accepted = mine.filter(m => m.status === 'ACCEPTED').length;
  const completed = mine.filter(m => m.status === 'COMPLETED').length;
  const now = new Date().toISOString().slice(0, 10);
  const upcoming = db.events.filter(e => e.date >= now && e.type !== 'FUNDRAISER').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2);
  const requestedIds = new Set(mine.map(m => m.alumniId));
  const recommended = verifiedAlumni()
    .filter(a => !requestedIds.has(a.id) && (a.mentorTopics || []).length)
    .map(a => [a, db.mentorships.filter(m => m.alumniId === a.id && (m.status === 'ACCEPTED' || m.status === 'COMPLETED')).length])
    .sort((x, y) => y[1] - x[1]).slice(0, 3);
  const stats = [
    { i: I.send, c: 'var(--primary)', bg: 'var(--primary-soft)', v: mine.length, l: 'Total Requests' },
    { i: I.handshake, c: 'var(--info)', bg: 'var(--info-soft)', v: accepted, l: 'Accepted / Ongoing' },
    { i: I.checkc, c: 'var(--success)', bg: 'var(--success-soft)', v: completed, l: 'Completed Sessions' },
    { i: I.briefcase, c: '#7c3aed', bg: '#f1eafe', v: db.jobs.filter(j => (j.applicants || []).some(a => a.id === u.id)).length, l: 'Job Applications' }
  ];
  return `
  <div class="dash-head"><div><h1>Vanakkam, ${esc(u.name.split(' ')[0])} ${I.spark}</h1>
    <p>${esc(u.department)} · ${esc(u.year)} — find a mentor, crack your dream career.</p></div>
    <a class="btn btn-grad" href="#/directory">${I.users} Browse Mentors</a></div>
  <div class="mini-stats">${stats.map(s => `<div class="card mstat"><span class="mstat-ic" style="color:${s.c};background:${s.bg}">${s.i}</span><div><b class="num">${s.v}</b><span>${s.l}</span></div></div>`).join('')}</div>
  <div class="panel-title">${I.msg} My Mentorship Requests <span class="count">${mine.length}</span></div>
  ${mine.length ? mine.map(m => mentorRow(m, 'student')).join('')
    : `<div class="card">${emptyState(I.handshake, 'No mentorship requests yet', 'Pick a mentor from the directory and send your first request — most mentors reply within a day.', '<a class="btn btn-primary btn-sm" href="#/directory">Browse Directory</a>')}</div>`}
  <div class="panel-title">${I.star} Recommended for you <span class="count">Top mentors</span></div>
  <div class="cards-grid">${recommended.map(([a, n]) => `
    <div class="card alumni-card">
      <div class="row">${avatar(a.name, 48)}<div><b>${esc(a.name)} ${tick()}</b><div class="small muted">${esc(a.jobRole)} @ ${esc(a.company)}</div></div></div>
      <div class="row-wrap" style="gap:6px">${(a.mentorTopics || []).slice(0, 2).map(t => `<span class="chip">${I.msg} ${t}</span>`).join('')}<span class="chip green">${I.checkc} ${n} mentored</span></div>
      <button class="btn btn-primary btn-sm" data-action="req-mentor" data-id="${a.id}" style="margin-top:auto">${I.handshake} Request Mentorship</button>
    </div>`).join('')}</div>
  <div class="panel-title">${I.calendar} Upcoming Events</div>
  <div style="display:flex;flex-direction:column;gap:12px">${upcoming.length ? upcoming.map(eventCard).join('') : `<div class="card">${emptyState(I.calendar, 'Nothing scheduled', 'New events from the alumni office will show up here.')}</div>`}</div>`;
}

/* ---------------- alumni dashboard ---------------- */
function dashAlumni(u) {
  if (!u.verified) {
    return `<div class="dash-head"><div><h1>Vanakkam, ${esc(u.name.split(' ')[0])} ${I.cap}</h1><p>${esc(u.jobRole)} @ ${esc(u.company)} · Batch of ${esc(u.batch)}</p></div></div>
    <div class="banner warn">${I.clock}<div><b>Verification pending.</b> Your profile is hidden from the directory until the college admin approves it.
    You will appear in searches right after approval. <span class="small">(Demo tip: sign in as Admin → Verifications → Approve.)</span></div></div>
    <div class="card">${emptyState(I.shield, 'Awaiting admin verification', 'Once approved, students can find you and request mentorship. Hang tight!')}</div>`;
  }
  const incoming = db.mentorships.filter(m => m.alumniId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pending = incoming.filter(m => m.status === 'PENDING');
  const mentees = new Set(incoming.filter(m => m.status !== 'PENDING' && m.status !== 'REJECTED').map(m => m.studentId));
  const myJobs = db.jobs.filter(j => j.alumniId === u.id);
  const stats = [
    { i: I.alert, c: 'var(--warn)', bg: 'var(--warn-soft)', v: pending.length, l: 'Pending Requests' },
    { i: I.users, c: 'var(--primary)', bg: 'var(--primary-soft)', v: mentees.size, l: 'Mentees' },
    { i: I.briefcase, c: 'var(--info)', bg: 'var(--info-soft)', v: myJobs.length, l: 'My Job Posts' },
    { i: I.checkc, c: 'var(--success)', bg: 'var(--success-soft)', v: incoming.filter(m => m.status === 'COMPLETED').length, l: 'Sessions Completed' }
  ];
  return `
  <div class="dash-head"><div><h1>Vanakkam, ${esc(u.name.split(' ')[0])} ${tick()}</h1>
    <p>${esc(u.jobRole)} @ ${esc(u.company)} · ${esc(u.department)} \'${esc(u.batch).slice(2)} — you have <b>${pending.length} pending</b> mentorship request${pending.length === 1 ? '' : 's'}.</p></div>
    <button class="btn btn-grad" data-action="open-post-job">${I.plus} Post an Opportunity</button></div>
  <div class="mini-stats">${stats.map(s => `<div class="card mstat"><span class="mstat-ic" style="color:${s.c};background:${s.bg}">${s.i}</span><div><b class="num">${s.v}</b><span>${s.l}</span></div></div>`).join('')}</div>
  <div class="panel-title">${I.msg} Incoming Mentorship Requests <span class="count">${incoming.length}</span></div>
  ${incoming.length ? incoming.map(m => mentorRow(m, 'alumni')).join('')
    : `<div class="card">${emptyState(I.handshake, 'No requests yet', 'Complete your profile with mentor topics so students can discover you.', '<a class="btn btn-primary btn-sm" href="#/profile">Edit Profile</a>')}</div>`}
  <div class="panel-title">${I.briefcase} My Job Postings <span class="count">${myJobs.length}</span></div>
  ${myJobs.length ? `<div class="cards-grid">${myJobs.map(jobCard).join('')}</div>`
    : `<div class="card">${emptyState(I.briefcase, 'No postings yet', 'Refer students to your company or share internships — it takes 30 seconds.', '<button class="btn btn-primary btn-sm" data-action="open-post-job">Post an Opportunity</button>')}</div>`}`;
}

/* ---------------- admin dashboard + analytics ---------------- */
function analyticsData() {
  const va = verifiedAlumni();
  const sectorMap = countBy(va, a => a.sector);
  const cityMap = countBy(va, a => a.city);
  const batchMap = countBy(va.filter(a => a.batch), a => a.batch);
  const statusMap = countBy(db.mentorships, m => m.status);
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i);
    const key = d.toLocaleDateString('en-IN', { month: 'short' });
    months.push({ key, full: d });
  }
  const monthly = months.map(m => ({
    label: m.key,
    value: db.mentorships.filter(x => {
      const d = new Date(x.createdAt);
      return d.getMonth() === m.full.getMonth() && d.getFullYear() === m.full.getFullYear();
    }).length
  }));
  const mentorScore = {};
  db.mentorships.forEach(m => { if (m.status === 'ACCEPTED' || m.status === 'COMPLETED') mentorScore[m.alumniName] = (mentorScore[m.alumniName] || 0) + 1; });
  return { va, sectorMap, cityMap, batchMap, statusMap, monthly, mentorScore };
}
function dashAdmin() {
  const { va, sectorMap, cityMap, batchMap, statusMap, monthly, mentorScore } = analyticsData();
  const pending = pendingAlumni();
  const funds = db.donations.reduce((a, d) => a + d.amount, 0);
  const rsvpTotal = db.events.reduce((a, e) => a + (e.rsvps || []).length, 0);
  const kpis = [
    { i: I.users, c: 'var(--primary)', bg: 'var(--primary-soft)', v: alumniAll().length, l: 'Registered Alumni', d: `${va.length} verified` },
    { i: I.shield, c: 'var(--warn)', bg: 'var(--warn-soft)', v: pending.length, l: 'Pending Approvals', d: 'needs action' },
    { i: I.book, c: 'var(--info)', bg: 'var(--info-soft)', v: studentsAll().length, l: 'Active Students', d: 'on the portal' },
    { i: I.handshake, c: '#7c3aed', bg: '#f1eafe', v: db.mentorships.filter(m => m.status === 'ACCEPTED').length, l: 'Active Mentorships', d: `${db.mentorships.length} total` },
    { i: I.checkc, c: 'var(--success)', bg: 'var(--success-soft)', v: db.mentorships.filter(m => m.status === 'COMPLETED').length, l: 'Completed Sessions', d: 'all time' },
    { i: I.briefcase, c: 'var(--danger)', bg: 'var(--danger-soft)', v: db.jobs.length, l: 'Jobs & Referrals', d: `${db.jobs.reduce((a, j) => a + (j.applicants || []).length, 0)} applications` },
    { i: I.calendar, c: '#db2777', bg: '#fdeaf3', v: rsvpTotal, l: 'Event RSVPs', d: `${db.events.length} events` },
    { i: I.rupee, c: 'var(--success)', bg: 'var(--success-soft)', v: funds, l: 'Funds Raised', d: 'donations', money: true }
  ];
  const tabs = [
    ['overview', 'Overview'], ['verifications', 'Verifications', pending.length], ['users', 'Users'],
    ['mentorships', 'Mentorships'], ['events', 'Events']
  ];
  let body = '';
  if (state.dashTab === 'overview') {
    const topMentors = Object.entries(mentorScore).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([name, n]) => ({ label: name, value: n, color: '#8b5cf6' }));
    body = `
    <div class="kpi-grid">${kpis.map(k => `<div class="card kpi">
      <span class="kpi-ic" style="color:${k.c};background:${k.bg}">${k.i}</span>
      <div><div class="kpi-val num">${k.money ? INR(k.v) : `<span class="count-up" data-to="${k.v}">0</span>`}</div><div class="kpi-lab">${k.l}</div></div>
      <div class="chip gray" style="align-self:flex-start;margin-top:auto">${k.d}</div></div>`).join('')}</div>
    <div class="chart-grid">
      <div class="card chart-card"><div class="chart-title">${I.building} Employment Sectors</div><div class="chart-sub">Verified alumni by industry — accreditation reporting</div>
        ${donutChart(Object.entries(sectorMap).map(([k, v]) => ({ label: k, value: v, color: SECTOR_COLORS[k] || '#94a3b8' })), { centerValue: va.length, centerLabel: 'alumni' })}</div>
      <div class="card chart-card"><div class="chart-title">${I.pin} Geographic Distribution</div><div class="chart-sub">Where our verified alumni work today</div>
        ${hbars(Object.entries(cityMap).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => ({ label: k, value: v })))}</div>
      <div class="card chart-card"><div class="chart-title">${I.cap} Alumni by Graduation Batch</div><div class="chart-sub">Directory strength across batches</div>
        ${vbars(Object.entries(batchMap).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => ({ label: k, value: v })))}</div>
      <div class="card chart-card"><div class="chart-title">${I.trend} Mentorship Activity</div><div class="chart-sub">Requests per month — last 6 months</div>
        ${areaChart(monthly)}</div>
      <div class="card chart-card"><div class="chart-title">${I.handshake} Mentorship Status Split</div><div class="chart-sub">Lifecycle of every request on the portal</div>
        ${donutChart(Object.entries(statusMap).map(([k, v]) => ({ label: k, value: v, color: { PENDING: '#f59e0b', ACCEPTED: '#0ea5e9', COMPLETED: '#10b981', REJECTED: '#ef4444' }[k] })), { centerValue: db.mentorships.length, centerLabel: 'requests' })}</div>
      <div class="card chart-card"><div class="chart-title">${I.star} Top Mentors</div><div class="chart-sub">Active + completed sessions per mentor</div>
        ${topMentors.length ? hbars(topMentors) : '<div class="empty" style="padding:24px"><p>No mentorship activity yet.</p></div>'}</div>
    </div>`;
  } else if (state.dashTab === 'verifications') {
    body = `
    <div class="row spc" style="margin-bottom:14px;flex-wrap:wrap">
      <p class="muted small" style="max-width:520px">Approve genuine alumni to publish them into the directory, or reject spam registrations. Approval is what keeps the directory data authentic.</p>
      <button class="btn btn-ghost" data-action="open-import">${I.upload} Bulk Import (CSV)</button>
    </div>
    ${pending.length ? `<div style="display:flex;flex-direction:column;gap:12px">${pending.map(a => `
      <div class="card req-row">
        ${avatar(a.name, 46)}
        <div class="req-body">
          <div class="row-wrap" style="gap:8px"><b>${esc(a.name)}</b><span class="chip amber">${I.clock} Pending</span><span class="chip gray">${I.cap} ${esc(a.batch)}</span><span class="chip gray">${esc(a.department)}</span></div>
          <div class="small muted mt-1">${I.briefcase} ${esc(a.jobRole)} @ ${esc(a.company)} · ${I.pin} ${esc(a.city)} · ${I.mail} ${esc(a.email)}</div>
          <div class="small muted">Registered ${timeAgo(a.createdAt)}</div>
        </div>
        <div class="req-actions">
          <button class="btn btn-success btn-sm" data-action="verify" data-id="${a.id}">${I.check} Approve</button>
          <button class="btn btn-danger btn-sm" data-action="reject-user" data-id="${a.id}">${I.x} Reject</button>
        </div>
      </div>`).join('')}</div>`
    : `<div class="card">${emptyState(I.checkc, 'All caught up!', 'No alumni registrations waiting for verification. New submissions appear here instantly.')}</div>`}`;
  } else if (state.dashTab === 'users') {
    const q = state.usersQ.toLowerCase();
    const users = db.users.filter(u => !q || (u.name + u.email + u.role).toLowerCase().includes(q));
    body = `
    <div class="search-wrap" style="max-width:380px;margin-bottom:14px">${I.search}<input class="input" id="users-q" placeholder="Search users by name, email, role…" value="${esc(state.usersQ)}"></div>
    <div class="card table-wrap"><table class="tbl"><thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Joined</th><th style="text-align:right">Actions</th></tr></thead><tbody>
    ${users.map(x => `<tr>
      <td><div class="row">${avatar(x.name, 34)}<div><b>${esc(x.name)}</b><div class="small muted">${esc(x.email)}</div></div></div></td>
      <td>${roleChip(x.role)}</td>
      <td>${x.role === 'alumni' ? (x.verified ? '<span class="chip green">Verified</span>' : '<span class="chip amber">Pending</span>') : '<span class="chip blue">Active</span>'}</td>
      <td class="small muted">${fmtDate(x.createdAt)}</td>
      <td style="text-align:right">${x.role === 'alumni' && !x.verified ? `<button class="btn btn-success btn-sm" data-action="verify" data-id="${x.id}">${I.check} Approve</button> ` : ''}<button class="btn btn-danger btn-sm" data-action="del-user" data-id="${x.id}" ${x.id === 'ad-01' ? 'disabled' : ''}>${I.trash}</button></td>
    </tr>`).join('')}
    </tbody></table></div>`;
  } else if (state.dashTab === 'mentorships') {
    const list = db.mentorships.filter(m => state.mf === 'ALL' || m.status === state.mf).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    body = `
    <div class="chip-filter" style="margin-bottom:14px">${['ALL', 'PENDING', 'ACCEPTED', 'COMPLETED', 'REJECTED'].map(s =>
      `<button class="btn btn-sm ${state.mf === s ? 'btn-primary' : 'btn-ghost'}" data-action="mfilter" data-f="${s}">${s === 'ALL' ? 'All' : s} ${s === 'ALL' ? db.mentorships.length : db.mentorships.filter(m => m.status === s).length}</button>`).join('')}</div>
    <div class="card table-wrap"><table class="tbl"><thead><tr><th>Student</th><th>Alumni Mentor</th><th>Topic</th><th>Status</th><th>Requested</th></tr></thead><tbody>
    ${list.map(m => `<tr>
      <td><b>${esc(m.studentName)}</b></td>
      <td>${esc(m.alumniName)}</td>
      <td><span class="chip gray">${esc(m.topic)}</span></td>
      <td>${statusChip(m.status)}</td>
      <td class="small muted">${timeAgo(m.createdAt)}</td>
    </tr>`).join('')}
    </tbody></table></div>`;
  } else if (state.dashTab === 'events') {
    const evs = [...db.events].sort((a, b) => b.date.localeCompare(a.date));
    body = `<div style="display:flex;flex-direction:column;gap:14px">${evs.map(eventCard).join('')}
    <button class="btn btn-grad" data-action="open-create-event" style="align-self:flex-start">${I.plus} Create Event</button></div>`;
  }
  return `
  <div class="dash-head"><div><h1>Admin Console ${I.shield}</h1><p>Dr. S. Rajalakshmi · Dean — Alumni Relations · live portal analytics</p></div>
  <a class="btn btn-ghost" href="#/directory">${I.users} View Directory</a></div>
  <div class="tabs">${tabs.map(([k, l, n]) => `<button class="tab ${state.dashTab === k ? 'active' : ''}" data-action="dash-tab" data-tab="${k}">${l}${n ? `<span class="n">${n}</span>` : ''}</button>`).join('')}</div>
  ${body}`;
}

function vDashboard(u) {
  if (u.role === 'admin') return dashAdmin();
  if (u.role === 'alumni') return dashAlumni(u);
  return dashStudent(u);
}

/* =================================================================
   PROFILE
   ================================================================= */
function vProfile(u) {
  const isAlumni = u.role === 'alumni';
  const pendingBanner = isAlumni && !u.verified
    ? `<div class="banner warn">${I.clock}<div><b>Verification pending.</b> Your profile is hidden from the directory until an admin approves it.</div></div>` : '';
  const alumniFields = `
    <div class="form-grid">
      <div class="field"><label>Graduation year</label><input class="input" id="pf-batch" value="${esc(u.batch || '')}"></div>
      <div class="field"><label>Department</label><select class="select" id="pf-dept">${DEPTS.map(d => `<option ${u.department === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
    </div>
    <div class="form-grid">
      <div class="field"><label>Company</label><input class="input" id="pf-company" value="${esc(u.company || '')}"></div>
      <div class="field"><label>Job role</label><input class="input" id="pf-role" value="${esc(u.jobRole || '')}"></div>
    </div>
    <div class="form-grid">
      <div class="field"><label>City</label><input class="input" id="pf-city" value="${esc(u.city || '')}"></div>
      <div class="field"><label>Country</label><input class="input" id="pf-country" value="${esc(u.country || 'India')}"></div>
    </div>
    <div class="form-grid">
      <div class="field"><label>Sector</label><select class="select" id="pf-sector">${SECTORS.map(s => `<option ${u.sector === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="field"><label>LinkedIn</label><input class="input" id="pf-linkedin" value="${esc(u.linkedin || '')}" placeholder="linkedin.com/in/you"></div>
    </div>
    <div class="field"><label>Short bio</label><textarea class="textarea" id="pf-bio" placeholder="Tell students what you can help with…">${esc(u.bio || '')}</textarea></div>
    <div class="field"><label>Skills (comma separated)</label><input class="input" id="pf-skills" value="${esc((u.skills || []).join(', '))}"></div>
    <div class="field"><label>Mentorship topics you offer</label>
      <div class="check-row">${TOPICS.map(t => `<label class="check-pill ${((u.mentorTopics || []).includes(t)) ? 'on' : ''}"><input type="checkbox" name="pf-topics" value="${t}" ${((u.mentorTopics || []).includes(t)) ? 'checked' : ''}>${t}</label>`).join('')}</div>
    </div>`;
  const studentFields = `
    <div class="form-grid">
      <div class="field"><label>Department</label><select class="select" id="pf-dept">${DEPTS.map(d => `<option ${u.department === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
      <div class="field"><label>Year of study</label><select class="select" id="pf-year">${['1st Year', '2nd Year', '3rd Year', '4th Year'].map(y => `<option ${u.year === y ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
    </div>`;
  const extra = isAlumni ? `
    <div class="row-wrap" style="gap:7px;margin-top:12px">
      <span class="chip gray">${I.cap} ${esc(u.batch || '—')}</span><span class="chip gray">${esc(u.department || '')}</span>
      <span class="chip gray">${I.pin} ${esc(u.city || '')}${u.country && u.country !== 'India' ? ', ' + esc(u.country) : ''}</span>
      ${u.linkedin ? `<a class="chip" href="https://${esc(u.linkedin)}" target="_blank" rel="noopener">${I.linkedin} LinkedIn</a>` : ''}
    </div>` : `<div class="row-wrap" style="gap:7px;margin-top:12px"><span class="chip gray">${I.book} ${esc(u.department || '')}</span><span class="chip gray">${esc(u.year || '')}</span></div>`;
  return `<div class="container" style="max-width:860px">
    <div class="dash-head"><div><h1>My Profile</h1><p>Your identity across the ${COLLEGE.short} alumni network.</p></div></div>
    ${pendingBanner}
    <div class="card profile-hero">
      ${avatar(u.name, 84)}
      <div style="flex:1;min-width:220px">
        <div class="row-wrap" style="gap:8px"><h2 style="font-size:22px;letter-spacing:-.02em">${esc(u.name)}</h2>${u.role === 'alumni' && u.verified ? tick() : ''}${roleChip(u.role)}</div>
        <div class="small muted mt-1">${isAlumni ? `${esc(u.jobRole || '')}${u.company ? ' @ ' + esc(u.company) : ''}` : (u.title || 'Student · ' + COLLEGE.short)} · ${esc(u.email)}</div>
        ${extra}
      </div>
      ${u.role === 'alumni' && u.verified ? `<div class="card" style="padding:14px 18px;border:none;background:var(--success-soft);color:var(--success)">${I.shield}<div><b>Verified</b><div class="small">Admin approved</div></div></div>` : ''}
    </div>
    <div class="card pad">
      <div class="panel-title">${I.user} Edit details</div>
      <form data-form="profile-save" novalidate>
        <div class="form-grid">
          <div class="field"><label>Full name</label><input class="input" id="pf-name" value="${esc(u.name)}"></div>
          <div class="field"><label>Email (login)</label><input class="input" value="${esc(u.email)}" disabled></div>
        </div>
        ${isAlumni ? alumniFields : studentFields}
        <button class="btn btn-grad" type="submit">${I.check} Save Changes</button>
      </form>
    </div>
  </div>`;
}

/* =================================================================
   MODALS
   ================================================================= */
function mentorModal(a) {
  return modalShell(`Request Mentorship — ${esc(a.name)}`, `
    <div class="row" style="margin-bottom:16px">${avatar(a.name, 46)}
      <div><b>${esc(a.name)} ${tick()}</b><div class="small muted">${esc(a.jobRole)} @ ${esc(a.company)} · ${esc(a.department)} \'${esc(a.batch).slice(2)}</div></div></div>
    <form data-form="mentor-request" data-id="${a.id}" novalidate>
      <div class="field"><label>What do you need help with?</label>
        <select class="select" id="mr-topic">
          ${(a.mentorTopics && a.mentorTopics.length ? a.mentorTopics : TOPICS).map(t => `<option>${t}</option>`).join('')}
          <option>Other</option>
        </select></div>
      <div class="field"><label>Message to the mentor</label>
        <textarea class="textarea" id="mr-msg" placeholder="Introduce yourself, share your goal, and mention your preferred mode (call / chat / meet)…" required></textarea></div>
      <button class="btn btn-grad btn-block" type="submit">${I.send} Send Request</button>
    </form>`, I.handshake);
}
function postJobModal() {
  return modalShell('Post a Job / Referral', `
    <form data-form="post-job" novalidate>
      <div class="field"><label>Job title</label><input class="input" id="pj-title" placeholder="e.g. SDE-1 Referral — Zoho" required></div>
      <div class="form-grid">
        <div class="field"><label>Company</label><input class="input" id="pj-company" placeholder="Company name" required></div>
        <div class="field"><label>Type</label><select class="select" id="pj-type"><option value="REFERRAL">Referral</option><option value="INTERNSHIP">Internship</option><option value="FULLTIME">Full-time</option></select></div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Location</label><input class="input" id="pj-loc" placeholder="e.g. Chennai / Remote" required></div>
        <div class="field"><label>Compensation</label><input class="input" id="pj-pay" placeholder="e.g. ₹12 LPA / ₹20k month"></div>
      </div>
      <div class="field"><label>Description</label><textarea class="textarea" id="pj-desc" placeholder="Who should apply, expectations, how to reach you…" required></textarea></div>
      <div class="field"><label>Skills (comma separated)</label><input class="input" id="pj-skills" placeholder="Java, DSA, SQL"></div>
      <button class="btn btn-grad btn-block" type="submit">${I.plus} Publish to Job Board</button>
    </form>`, I.briefcase);
}
function applicantsModal(j) {
  const apps = j.applicants || [];
  return modalShell(`Applicants — ${esc(j.title)}`, apps.length ? `
    <div style="display:flex;flex-direction:column;gap:10px">${apps.map(a => `
      <div class="card req-row" style="padding:13px 15px">${avatar(a.name, 38)}
      <div><b>${esc(a.name)}</b><div class="small muted">${esc((byId(a.id) || {}).department || 'Student')} · applied ${timeAgo(a.at)}</div></div>
      <span class="chip blue" style="margin-left:auto">${I.book} Student</span></div>`).join('')}
    </div>`
    : emptyState(I.users, 'No applicants yet', 'Students applying to this posting will appear here.', ''), I.users);
}
function donateModal(ev) {
  const raised = eventFunds(ev.id);
  return modalShell(`Donate — ${esc(ev.title)}`, `
    <div class="banner success" style="margin-bottom:16px">${I.heart}<div><b>${INR(raised)} raised</b> of ${INR(ev.target)} goal — support 50 girl students of ${COLLEGE.short}.</div></div>
    <form data-form="donate" data-id="${ev.id}" novalidate>
      <div class="field"><label>Donor name</label><input class="input" id="dn-name" value="${esc((me() || {}).name || '')}" required></div>
      <div class="field"><label>Amount (₹)</label>
        <div class="row-wrap" style="margin-bottom:8px">${[500, 1000, 2500, 5000].map(v => `<button type="button" class="btn btn-ghost btn-sm" data-action="donate-amt" data-v="${v}">${INR(v)}</button>`).join('')}</div>
        <input class="input num" id="dn-amt" type="number" min="100" placeholder="Enter amount" required></div>
      <div class="field"><label>Message (optional)</label><input class="input" id="dn-msg" placeholder="A few words of encouragement…"></div>
      <button class="btn btn-grad btn-block" type="submit">${I.heart} Donate Now</button>
      <p class="form-note" style="text-align:center;margin:10px 0 0">${I.shield} Demo payment — no real transaction</p>
    </form>`, I.heart);
}
function createEventModal() {
  return modalShell('Create Event / Campaign', `
    <form data-form="create-event" novalidate>
      <div class="field"><label>Title</label><input class="input" id="ce-title" placeholder="e.g. Webinar: Careers in AI" required></div>
      <div class="form-grid">
        <div class="field"><label>Type</label><select class="select" id="ce-type"><option>REUNION</option><option>WEBINAR</option><option>MEETUP</option><option>FUNDRAISER</option></select></div>
        <div class="field"><label>Date</label><input class="input" id="ce-date" type="date" required></div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Time</label><input class="input" id="ce-time" placeholder="e.g. 5:00 PM" required></div>
        <div class="field"><label>Venue / Link</label><input class="input" id="ce-venue" placeholder="Auditorium / Zoom link" required></div>
      </div>
      <div class="field"><label>Description</label><textarea class="textarea" id="ce-desc" placeholder="What is this event about?" required></textarea></div>
      <div class="field" id="ce-target-wrap" style="display:none"><label>Fundraising target (₹) — only for campaigns</label><input class="input" id="ce-target" type="number" placeholder="e.g. 500000"></div>
      <button class="btn btn-grad btn-block" type="submit">${I.plus} Publish Event</button>
    </form>`, I.calendar);
}
function importModal() {
  return modalShell('Bulk Import Alumni (CSV)', `
    <p class="small muted" style="margin-bottom:14px">Import legacy college records. Format — one alumni per line:<br>
    <code style="background:var(--surface-2);padding:2px 7px;border-radius:6px;font-size:12px">name,email,batch,department,company,jobRole,city</code></p>
    <form data-form="import-csv" novalidate>
      <div class="field"><label>Upload CSV file</label><input class="input" id="imp-file" type="file" accept=".csv,text/csv"></div>
      <div class="field"><label>…or paste CSV rows</label><textarea class="textarea" id="imp-text" placeholder="Malarvizhi K,malar@tcs.com,2018,CSE,TCS,Developer,Chennai&#10;Suresh R,suresh@zoho.com,2020,IT,Zoho,QA Engineer,Chennai"></textarea></div>
      <div class="banner info">${I.info}<div>Imported alumni are created as <b>pending verification</b> — approve them in the Verifications tab, exactly like self-registrations.</div></div>
      <button class="btn btn-grad btn-block" type="submit">${I.upload} Import &amp; Queue for Verification</button>
    </form>`, I.upload);
}
function loginPromptModal() {
  return modalShell('Sign in required', `
    <div style="text-align:center;padding:8px 0 4px">
      <div class="empty-ic" style="margin:0 auto 14px">${I.user}</div>
      <h4 style="margin-bottom:6px">Create a free account to continue</h4>
      <p class="muted small" style="margin-bottom:20px">Mentorship requests, applications and RSVPs need a student or alumni account.</p>
      <a class="btn btn-grad btn-block btn-lg" href="#/auth" data-action="close-modal-link">${I.arrow} Sign In / Register</a>
      <div style="margin-top:16px">${demoBox()}</div>
    </div>`, I.shield);
}
const CONFIRM = {
  'del-user': id => {
    const u = byId(id);
    if (apiMode()) return withAPI(() => api.send('/api/admin/users/' + id, 'DELETE'), () => toast(`${u ? esc(u.name) : 'User'} removed`, 'info'));
    db.users = db.users.filter(x => x.id !== id); db.mentorships = db.mentorships.filter(m => m.studentId !== id && m.alumniId !== id); saveDB(); toast(`${u ? esc(u.name) : 'User'} removed`, 'info'); render();
  },
  'reject-user': id => {
    const u = byId(id);
    if (apiMode()) return withAPI(() => api.send('/api/admin/users/' + id, 'DELETE'), () => toast(`Registration by ${u ? esc(u.name) : 'alumni'} rejected & removed`, 'info'));
    db.users = db.users.filter(x => x.id !== id); db.mentorships = db.mentorships.filter(m => m.alumniId !== id); saveDB(); toast(`Registration by ${u ? esc(u.name) : 'alumni'} rejected & removed`, 'info'); render();
  },
  'del-event': id => {
    if (apiMode()) return withAPI(() => api.send('/api/events/' + id, 'DELETE'), () => toast('Event deleted', 'info'));
    db.events = db.events.filter(e => e.id !== id); db.donations = db.donations.filter(d => d.eventId !== id); saveDB(); toast('Event deleted', 'info'); render();
  },
  'mentor-cancel': id => {
    if (apiMode()) return withAPI(() => api.send('/api/mentorship/' + id, 'DELETE'), () => toast('Request cancelled', 'info'));
    db.mentorships = db.mentorships.filter(m => m.id !== id); saveDB(); toast('Request cancelled', 'info'); render();
  },
  'mentor-reject': id => {
    if (apiMode()) return withAPI(() => api.send('/api/mentorship/' + id + '/reject', 'PUT'), () => toast('Request rejected', 'info'));
    const m = db.mentorships.find(x => x.id === id); if (m) { m.status = 'REJECTED'; m.respondedAt = new Date().toISOString(); }
    saveDB(); toast('Request rejected', 'info'); render();
  },
  'reset-demo': () => {
    if (apiMode()) return toast('Not available while connected to the API — restart the backend to reset its data.', 'info');
    localStorage.removeItem(DB_KEY); loadDB(); state.filters = { q: '', batch: '', dept: '', company: '', city: '' }; closeModal(); toast('Demo data reset to factory state'); location.hash = '#/home'; render();
  }
};
function openConfirm(title, msg, cmd, id, danger = true) {
  openModal(modalShell(title, `
    <p style="margin:6px 0 20px">${msg}</p>
    <div class="row" style="gap:10px">
      <button class="btn btn-ghost" data-action="close-modal" style="flex:1">Cancel</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-run" data-cmd="${cmd}" data-id="${id || ''}" style="flex:1">Confirm</button>
    </div>`, I.alert));
}

/* =================================================================
   ACTIONS (event delegation)
   ================================================================= */
const ACTIONS = {
  'toggle-theme': () => { const t = html().dataset.theme === 'dark' ? 'light' : 'dark'; html().dataset.theme = t; localStorage.setItem('alumniconnect_theme', t); render(); },
  'reprobe': () => { api.probe().then(async ok => { if (ok) { try { await enterAPIMode(); render(); toast('🔌 Connected to Spring Boot API — live data in use', 'info'); } catch (e) { toast('API reachable but sync failed', 'error'); } } else toast('No API found at ' + API_BASE + ' — still in demo mode', 'info'); }); },
  'logout': () => { db.session = null; persistSession(); if (!apiMode()) saveDB(); location.hash = '#/home'; render(); toast('Signed out. See you soon!', 'info'); },
  'demo-login': el => {
    const d = DEMO[el.dataset.role];
    if (apiMode()) {
      withAPI(async () => {
        const u = await api.send('/api/auth/login', 'POST', { email: d.email, password: d.pass });
        db.session = S(u.id);
        persistSession();
      }, () => { location.hash = '#/dashboard'; toast(`Signed in via API as ${d.label}`, 'success'); });
      return;
    }
    const u = db.users.find(x => x.email === d.email); if (!u) return toast('Demo user missing — reset demo data', 'error');
    db.session = u.id; saveDB(); location.hash = '#/dashboard'; render(); toast(`Signed in as ${ROLE_LABEL[u.role]} — ${u.name}`, 'success');
  },
  'auth-tab': el => { state.authTab = el.dataset.tab; render(); },
  'reg-role': el => { state.regRole = el.dataset.role; render(); },
  'open-drawer': () => { const r = $('#drawer-root'); if (r) { r.innerHTML = drawer(currentRoute(), me()); } },
  'close-drawer': () => { const r = $('#drawer-root'); if (r) r.innerHTML = ''; },
  'close-modal': () => closeModal(),
  'close-modal-link': () => closeModal(),
  'dir-clear': () => { state.filters = { q: '', batch: '', dept: '', company: '', city: '' }; render(); },
  'open-alumni': el => { const a = byId(el.dataset.id); if (a) openModal(alumniModal(a)); },
  'req-mentor': el => { const u = me(); if (!u || u.role !== 'student') { if (u && u.role === 'alumni') return toast('Mentorship requests are for student accounts. Sign in as a student to try this flow.', 'info'); return openModal(loginPromptModal()); } const a = byId(el.dataset.id); if (a) openModal(mentorModal(a)); },
  'job-filter': el => { state.jf = el.dataset.f; render(); },
  'mfilter': el => { state.mf = el.dataset.f; render(); },
  'apply-job': el => {
    const u = me();
    if (!u || u.role !== 'student') { if (u && u.role === 'alumni') return toast('Job applications are for student accounts. Sign in as a student to try this flow.', 'info'); return openModal(loginPromptModal()); }
    const j = db.jobs.find(x => x.id === el.dataset.id); if (!j) return;
    if ((j.applicants || []).some(a => a.id === u.id)) return toast('You already applied to this role', 'info');
    if (apiMode()) return withAPI(() => api.send(`/api/jobs/${j.id}/apply?studentId=${u.id}`, 'POST'), () => toast(`Applied to ${esc(j.title)} — ${j.alumniName} will see your application`));
    j.applicants = j.applicants || [];
    j.applicants.push({ id: u.id, name: u.name, at: new Date().toISOString() });
    saveDB(); toast(`Applied to ${esc(j.title)} — ${j.alumniName} will see your application`); render();
  },
  'open-post-job': () => { const u = me(); if (!u || u.role !== 'alumni') return toast('Only verified alumni can post opportunities', 'error'); openModal(postJobModal()); },
  'view-applicants': el => { const j = db.jobs.find(x => x.id === el.dataset.id); if (j) openModal(applicantsModal(j), true); },
  'rsvp': el => {
    const u = me(); if (!u) return openModal(loginPromptModal());
    const ev = db.events.find(x => x.id === el.dataset.id); if (!ev) return;
    if (apiMode()) {
      const wasGoing = (ev.rsvps || []).some(r => r.name === u.name);
      return withAPI(() => api.send(`/api/events/${ev.id}/rsvp?userId=${u.id}`, 'POST'),
        () => toast(wasGoing ? 'RSVP cancelled' : `You are going to ${esc(ev.title)}!`, wasGoing ? 'info' : 'success'));
    }
    ev.rsvps = ev.rsvps || [];
    const i = ev.rsvps.findIndex(r => r.name === u.name);
    if (i >= 0) { ev.rsvps.splice(i, 1); toast('RSVP cancelled', 'info'); }
    else { ev.rsvps.push({ name: u.name, email: u.email, at: new Date().toISOString() }); toast(`You are going to ${esc(ev.title)}!`); }
    saveDB(); render();
  },
  'open-donate': el => { const ev = db.events.find(x => x.id === el.dataset.id); if (ev) openModal(donateModal(ev)); },
  'donate-amt': el => { const inp = $('#dn-amt'); if (inp) { inp.value = el.dataset.v; inp.focus(); } },
  'open-create-event': () => { const u = me(); if (!u || u.role !== 'admin') return toast('Only admins can create events', 'error'); openModal(createEventModal()); setTimeout(() => { const sel = $('#ce-type'); if (sel) sel.addEventListener('change', () => { $('#ce-target-wrap').style.display = sel.value === 'FUNDRAISER' ? '' : 'none'; }); }, 0); },
  'del-event': el => { const ev = db.events.find(x => x.id === el.dataset.id); if (ev) openConfirm('Delete event?', `This will permanently remove “${esc(ev.title)}” and its donations/RSVPs.`, 'del-event', ev.id); },
  'dash-tab': el => { state.dashTab = el.dataset.tab; render(); },
  'verify': el => {
    const a = byId(el.dataset.id); if (!a) return;
    if (apiMode()) return withAPI(() => api.send('/api/admin/verify/' + a.id, 'PUT'), () => { toast(`${esc(a.name)} approved — now live in the directory`); confetti(); });
    a.verified = true; saveDB(); toast(`${esc(a.name)} approved — now live in the directory ${I.checkc}`); confetti(); render();
  },
  'reject-user': el => { const a = byId(el.dataset.id); if (a) openConfirm('Reject registration?', `This removes ${esc(a.name)} from the portal. The “alumnus” can register again with valid details.`, 'reject-user', a.id); },
  'del-user': el => { const a = byId(el.dataset.id); if (a) openConfirm('Delete user?', `This permanently deletes ${esc(a.name)} and their mentorship history.`, 'del-user', a.id); },
  'mentor-accept': el => {
    const m = db.mentorships.find(x => x.id === el.dataset.id); if (!m) return;
    if (apiMode()) return withAPI(() => api.send('/api/mentorship/' + m.id + '/accept', 'PUT'), () => toast(`Accepted request from ${esc(m.studentName)}`));
    m.status = 'ACCEPTED'; m.respondedAt = new Date().toISOString(); saveDB(); toast(`Accepted request from ${esc(m.studentName)}`); render();
  },
  'mentor-complete': el => {
    const m = db.mentorships.find(x => x.id === el.dataset.id); if (!m) return;
    if (apiMode()) return withAPI(() => api.send('/api/mentorship/' + m.id + '/complete', 'PUT'), () => toast(`Session with ${esc(m.studentName)} marked complete`));
    m.status = 'COMPLETED'; saveDB(); toast(`Session with ${esc(m.studentName)} marked complete ${I.checkc}`); render();
  },
  'mentor-reject': el => { const m = db.mentorships.find(x => x.id === el.dataset.id); if (m) openConfirm('Reject request?', `This marks the request from ${esc(m.studentName)} as rejected.`, 'mentor-reject', m.id); },
  'mentor-cancel': el => { openConfirm('Cancel request?', 'This withdraws your pending mentorship request.', 'mentor-cancel', el.dataset.id); },
  'open-import': () => openModal(importModal()),
  'reset-demo': () => openConfirm('Reset demo data?', 'This restores the portal to its original seeded state — all your changes (registrations, requests, donations) will be wiped.', 'reset-demo', ''),
  'confirm-run': el => { const fn = CONFIRM[el.dataset.cmd]; closeModal(); if (fn) fn(el.dataset.id); }
};

/* ---------------- forms ---------------- */
const FORMS = {
  login(f) {
    const email = $('#login-email').value.trim().toLowerCase(), pass = $('#login-pass').value;
    if (apiMode()) {
      api.send('/api/auth/login', 'POST', { email, password: pass })
        .then(async u => {
          db.session = S(u.id); persistSession();
          await syncFromAPI(); render();
          location.hash = '#/dashboard';
          const full = me();
          toast(`Welcome back, ${(full ? full.name : (u.name || '')).split(' ')[0]}${full && full.role === 'alumni' && !full.verified ? ' — verification pending' : ''}`, full && full.role === 'alumni' && !full.verified ? 'info' : 'success');
        })
        .catch(e => toast(e.message || 'Invalid email or password', 'error'));
      return;
    }
    const u = db.users.find(x => x.email.toLowerCase() === email && x.password === pass);
    if (!u) return toast('Invalid email or password. Try the demo quick-login buttons.', 'error');
    db.session = u.id; saveDB();
    location.hash = '#/dashboard'; render();
    toast(`Welcome back, ${u.name.split(' ')[0]} ${u.role === 'alumni' && !u.verified ? '— verification pending' : ''}`, u.role === 'alumni' && !u.verified ? 'info' : 'success');
  },
  register(f) {
    const name = $('#reg-name').value.trim(), email = $('#reg-email').value.trim().toLowerCase();
    const pass = $('#reg-pass').value, pass2 = $('#reg-pass2').value;
    if (!name || !email.includes('@')) return toast('Please enter a valid name and email', 'error');
    if (pass.length < 6) return toast('Password must be at least 6 characters', 'error');
    if (pass !== pass2) return toast('Passwords do not match', 'error');
    if (db.users.some(u => u.email.toLowerCase() === email)) return toast('An account with this email already exists', 'error');
    if (apiMode()) {
      const payload = state.regRole === 'student'
        ? { name, email, password: pass, role: 'student', department: $('#reg-dept').value, year: $('#reg-year').value }
        : { name, email, password: pass, role: 'alumni', department: $('#reg-dept').value,
            batch: parseInt($('#reg-batch').value.trim()) || null, company: $('#reg-company').value.trim(),
            jobRole: $('#reg-role').value.trim(), city: $('#reg-city').value.trim(), linkedinUrl: $('#reg-linkedin').value.trim() };
      api.send('/api/auth/register', 'POST', payload)
        .then(async r => {
          db.session = S((r.user || {}).id); persistSession();
          await syncFromAPI(); render();
          location.hash = '#/dashboard';
          toast(state.regRole === 'student' ? `Welcome to AlumniConnect, ${name.split(' ')[0]} — start requesting mentors!` : 'Registered! Your profile awaits admin verification.', state.regRole === 'student' ? 'success' : 'info');
        })
        .catch(e => toast(e.message || 'Registration failed', 'error'));
      return;
    }
    const base = { id: uid(), name, email, password: pass, createdAt: new Date().toISOString() };
    let u;
    if (state.regRole === 'student') {
      u = { ...base, role: 'student', verified: true, department: $('#reg-dept').value, year: $('#reg-year').value };
      toast(`Welcome to AlumniConnect, ${name.split(' ')[0]} — start requesting mentors!`);
    } else {
      u = { ...base, role: 'alumni', verified: false, batch: $('#reg-batch').value.trim(), department: $('#reg-dept').value,
        company: $('#reg-company').value.trim(), jobRole: $('#reg-role').value.trim(), city: $('#reg-city').value.trim(),
        country: 'India', linkedin: $('#reg-linkedin').value.trim(), sector: 'Product', skills: [], mentorTopics: [], bio: '' };
      toast('Registered! Your profile awaits admin verification.', 'info');
    }
    db.users.push(u); db.session = u.id; saveDB();
    location.hash = '#/dashboard'; render();
  },
  'mentor-request'(f) {
    const u = me(); const a = byId(f.dataset.id);
    if (!u || !a) return;
    const msg = $('#mr-msg').value.trim();
    if (!msg) return toast('Please write a short message to the mentor', 'error');
    if (apiMode()) {
      const topic = $('#mr-topic').value;
      closeModal();
      return withAPI(() => api.send('/api/mentorship', 'POST', { studentId: u.id, alumniId: a.id, topic, message: msg }),
        () => toast(`Request sent to ${a.name} — track it on your dashboard`));
    }
    db.mentorships.push({ id: uid(), studentId: u.id, studentName: u.name, alumniId: a.id, alumniName: a.name,
      topic: $('#mr-topic').value, message: msg, status: 'PENDING', createdAt: new Date().toISOString(), respondedAt: null });
    saveDB(); closeModal(); render();
    toast(`Request sent to ${a.name} — track it on your dashboard`);
  },
  'post-job'(f) {
    const u = me(); if (!u) return;
    const title = $('#pj-title').value.trim(), company = $('#pj-company').value.trim();
    if (!title || !company) return toast('Title and company are required', 'error');
    if (apiMode()) {
      const type = $('#pj-type').value, location = $('#pj-loc').value.trim(), pay = $('#pj-pay').value.trim() || '—';
      const description = $('#pj-desc').value.trim();
      const skills = $('#pj-skills').value.split(',').map(s => s.trim()).filter(Boolean);
      closeModal();
      return withAPI(() => api.send('/api/jobs', 'POST', { alumniId: u.id, title, company, type, location, pay, description, skills }),
        () => toast(`“${title}” published to the job board`));
    }
    db.jobs.unshift({ id: uid(), alumniId: u.id, alumniName: u.name, company, title,
      type: $('#pj-type').value, location: $('#pj-loc').value.trim(), pay: $('#pj-pay').value.trim() || '—',
      desc: $('#pj-desc').value.trim(), skills: $('#pj-skills').value.split(',').map(s => s.trim()).filter(Boolean),
      createdAt: new Date().toISOString(), applicants: [] });
    saveDB(); closeModal(); render();
    toast(`“${title}” published to the job board`);
  },
  donate(f) {
    const ev = db.events.find(x => x.id === f.dataset.id); if (!ev) return;
    const name = $('#dn-name').value.trim(), amt = +$('#dn-amt').value;
    if (!name) return toast('Please enter donor name', 'error');
    if (!amt || amt < 1) return toast('Please enter a valid amount', 'error');
    if (apiMode()) {
      const message = $('#dn-msg').value.trim();
      closeModal();
      return withAPI(() => api.send(`/api/events/${ev.id}/donate`, 'POST', { donorName: name, amount: amt, message }),
        () => { confetti(); toast(`Thank you ${name.split(' ')[0]}! ${INR(amt)} donated to ${esc(ev.title)}`); });
    }
    db.donations.push({ id: uid(), eventId: ev.id, donorName: name, amount: amt, msg: $('#dn-msg').value.trim(), at: new Date().toISOString() });
    saveDB(); closeModal(); confetti(); render();
    toast(`Thank you ${name.split(' ')[0]}! ${INR(amt)} donated to ${esc(ev.title)} ${I.heart}`);
  },
  'create-event'(f) {
    const u = me(); if (!u || u.role !== 'admin') return;
    const title = $('#ce-title').value.trim();
    if (!title || !$('#ce-date').value) return toast('Title and date are required', 'error');
    if (apiMode()) {
      const type = $('#ce-type').value, date = $('#ce-date').value;
      const time = $('#ce-time').value.trim() || 'TBA', venue = $('#ce-venue').value.trim();
      const description = $('#ce-desc').value.trim();
      const targetAmount = type === 'FUNDRAISER' ? (+$('#ce-target').value || 100000) : null;
      closeModal();
      return withAPI(() => api.send('/api/events', 'POST', { title, type, date, time, venue, description, targetAmount }),
        () => toast(`“${title}” published — students and alumni can RSVP now`));
    }
    db.events.push({ id: uid(), title, type: $('#ce-type').value, date: $('#ce-date').value, time: $('#ce-time').value.trim() || 'TBA',
      venue: $('#ce-venue').value.trim(), desc: $('#ce-desc').value.trim(),
      target: $('#ce-type').value === 'FUNDRAISER' ? (+$('#ce-target').value || 100000) : undefined,
      createdBy: u.id, rsvps: [] });
    saveDB(); closeModal(); render();
    toast(`“${title}” published — students and alumni can RSVP now`);
  },
  'profile-save'(f) {
    const u = me(); if (!u) return;
    if (apiMode()) {
      const payload = { name: $('#pf-name').value.trim() || u.name, department: $('#pf-dept').value };
      if (u.role === 'student') {
        payload.year = $('#pf-year').value;
      } else {
        Object.assign(payload, {
          batch: parseInt($('#pf-batch').value.trim()) || null,
          company: $('#pf-company').value.trim(),
          jobRole: $('#pf-role').value.trim(),
          city: $('#pf-city').value.trim(),
          country: $('#pf-country').value.trim() || 'India',
          sector: $('#pf-sector').value,
          linkedinUrl: $('#pf-linkedin').value.trim(),
          bio: $('#pf-bio').value.trim(),
          skills: $('#pf-skills').value.split(',').map(s => s.trim()).filter(Boolean),
          mentorTopics: $$('input[name="pf-topics"]').filter(c => c.checked).map(c => c.value)
        });
      }
      return withAPI(() => api.send('/api/profiles/' + u.id, 'PUT', payload), () => toast('Profile updated'));
    }
    u.name = $('#pf-name').value.trim() || u.name;
    if (u.role === 'alumni') {
      u.batch = $('#pf-batch').value.trim(); u.department = $('#pf-dept').value; u.company = $('#pf-company').value.trim();
      u.jobRole = $('#pf-role').value.trim(); u.city = $('#pf-city').value.trim(); u.country = $('#pf-country').value.trim() || 'India';
      u.sector = $('#pf-sector').value; u.linkedin = $('#pf-linkedin').value.trim(); u.bio = $('#pf-bio').value.trim();
      u.skills = $('#pf-skills').value.split(',').map(s => s.trim()).filter(Boolean);
      u.mentorTopics = $$('input[name="pf-topics"]').filter(c => c.checked).map(c => c.value);
    } else if (u.role === 'student') {
      u.department = $('#pf-dept').value; u.year = $('#pf-year').value;
    }
    saveDB(); render(); toast('Profile updated');
  },
  'import-csv'(f) {
    const run = text => {
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const rows = [];
      lines.forEach(line => {
        const c = line.split(',').map(s => s.trim());
        if (c.length < 7 || c[0].toLowerCase() === 'name') return;
        if (db.users.some(u => u.email.toLowerCase() === (c[1] || '').toLowerCase())) return;
        rows.push({ name: c[0], email: c[1], batch: parseInt(c[2]) || null, department: c[3], company: c[4], jobRole: c[5], city: c[6] });
      });
      if (apiMode()) {
        if (!rows.length) return toast('No valid new rows found. Expected: name,email,batch,department,company,jobRole,city', 'error');
        closeModal();
        return withAPI(() => api.send('/api/admin/import', 'POST', rows),
          () => { state.dashTab = 'verifications'; render(); toast(`${rows.length} alumni imported — queued for verification`); });
      }
      let n = 0;
      rows.forEach(r => {
        db.users.push({ id: uid(), name: r.name, email: r.email, password: 'alumni123', role: 'alumni', verified: false,
          batch: S(r.batch), department: r.department, company: r.company, jobRole: r.jobRole, sector: 'IT Services', city: r.city, country: 'India',
          linkedin: '', bio: '', skills: [], mentorTopics: ['Career Guidance'], createdAt: new Date().toISOString() });
        n++;
      });
      if (n) { saveDB(); state.dashTab = 'verifications'; render(); toast(`${n} alumni imported — queued for verification`); }
      else toast('No valid rows found. Expected: name,email,batch,department,company,jobRole,city', 'error');
    };
    const file = $('#imp-file').files[0];
    if (file) { const r = new FileReader(); r.onload = () => { closeModal(); run(String(r.result)); }; r.readAsText(file); }
    else { const txt = $('#imp-text').value.trim(); if (!txt) return toast('Choose a CSV file or paste rows', 'error'); closeModal(); run(txt); }
  }
};

function alumniModal(a) {
  const sess = db.mentorships.filter(m => m.alumniId === a.id);
  const done = sess.filter(m => m.status === 'COMPLETED').length;
  const active = sess.filter(m => m.status === 'ACCEPTED').length;
  return modalShell(`${esc(a.name)} ${tick()}`, `
    <div class="row" style="margin-bottom:16px">${avatar(a.name, 64)}
      <div><b style="font-size:17px">${esc(a.name)}</b><div class="small muted">${esc(a.jobRole)} @ ${esc(a.company)}</div>
      <div class="row-wrap" style="gap:6px;margin-top:8px">
        <span class="chip gray">${I.cap} ${esc(a.batch)} · ${esc(a.department)}</span>
        <span class="chip gray">${I.pin} ${esc(a.city)}, ${esc(a.country)}</span>
        <span class="chip">${I.building} ${esc(a.sector)}</span>
      </div></div></div>
    ${a.bio ? `<p class="small muted" style="margin-bottom:14px">${esc(a.bio)}</p>` : ''}
    <div class="mini-stats" style="grid-template-columns:repeat(3,1fr);margin-bottom:16px">
      <div class="card mstat"><span class="mstat-ic" style="color:var(--success);background:var(--success-soft)">${I.checkc}</span><div><b class="num">${done}</b><span>Sessions done</span></div></div>
      <div class="card mstat"><span class="mstat-ic" style="color:var(--info);background:var(--info-soft)">${I.handshake}</span><div><b class="num">${active}</b><span>Ongoing</span></div></div>
      <div class="card mstat"><span class="mstat-ic" style="color:var(--primary);background:var(--primary-soft)">${I.msg}</span><div><b class="num">${(a.mentorTopics || []).length}</b><span>Topics</span></div></div>
    </div>
    ${(a.mentorTopics || []).length ? `<div class="row-wrap" style="gap:7px;margin-bottom:16px">${a.mentorTopics.map(t => `<span class="chip">${I.msg} ${t}</span>`).join('')}</div>` : ''}
    ${(a.skills || []).length ? `<div class="row-wrap" style="gap:7px;margin-bottom:18px">${a.skills.map(s => `<span class="chip gray">${esc(s)}</span>`).join('')}</div>` : ''}
    <div class="row" style="gap:10px">
      ${a.linkedin ? `<a class="btn btn-ghost" style="flex:1" href="https://${esc(a.linkedin)}" target="_blank" rel="noopener">${I.linkedin} LinkedIn</a>` : ''}
      <button class="btn btn-grad" style="flex:1" data-action="req-mentor" data-id="${a.id}">${I.handshake} Request Mentorship</button>
    </div>`, I.cap);
}

/* =================================================================
   ROUTER & INIT
   ================================================================= */
const VIEWS = { home: vHome, auth: vAuth, directory: vDirectory, jobs: vJobs, events: vEvents, dashboard: vDashboard, profile: vProfile };
const currentRoute = () => (location.hash || '#/home').replace(/^#\//, '') || 'home';
function render() {
  const route = currentRoute();
  const user = me();
  if ((route === 'dashboard' || route === 'profile') && !user) { location.hash = '#/auth'; return; }
  if (route === 'auth' && user) { location.hash = '#/dashboard'; return; }
  $('#app').innerHTML = shell(VIEWS[route] ? route : 'home', user);
  if (route === 'directory') refreshDir();
  countUpAll();
  window.scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const fn = FORMS[f.dataset.form];
  if (fn) fn(f);
});
document.addEventListener('input', e => {
  if (e.target.id === 'dir-q') { state.filters.q = e.target.value; refreshDir(); }
  if (e.target.id === 'users-q') { state.usersQ = e.target.value; const b = $('#view'); if (b) { b.innerHTML = dashAdmin(); const q = $('#users-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } } }
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-filter]');
  if (s) { state.filters[s.dataset.filter] = s.value; refreshDir(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); const d = $('#drawer-root'); if (d) d.innerHTML = ''; }
});
window.addEventListener('hashchange', () => { const d = $('#drawer-root'); if (d) d.innerHTML = ''; render(); });

/* boot — instant demo render, then upgrade to the live API if a backend is running */
(function init() {
  const saved = localStorage.getItem('alumniconnect_theme');
  html().dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  loadDB();
  render();
  api.probe().then(ok => {
    if (!ok) return;
    enterAPIMode()
      .then(() => { render(); toast('🔌 Connected to Spring Boot API — live data in use', 'info'); })
      .catch(() => { api.online = false; });
  });
})();
