/* ============================================================
   Swaradhyayan — Dashboard Page
   Fetches /api/dashboard for the signed-in user. Every number on
   this page (streak, lessons, practice time, percentages) is
   computed on the server from that user's saved progress.
   ============================================================ */
const API_BASE = "/api";

document.addEventListener("DOMContentLoaded", () => {
  // instant greeting from the last visit while the real data loads
  const hint = window.Auth && Auth.hintName();
  const headingEl = document.getElementById("welcome-heading");
  if (headingEl && hint) headingEl.textContent = "Welcome back, " + hint.split(" ")[0] + " —";
  loadDashboard();
});

function esc(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

async function loadDashboard() {
  try {
    const res = await fetch(API_BASE + "/dashboard", { headers: { Accept: "application/json" }, credentials: "same-origin" });
    if (res.status === 401) { Auth.redirectToSignIn(); return; }
    if (!res.ok) throw new Error("API error " + res.status);
    hydrate(await res.json());
  } catch (err) {
    console.warn("Dashboard API unavailable:", err);
    const sub = document.getElementById("welcome-sub");
    if (sub) sub.textContent = "We couldn't load your progress right now. Please refresh in a moment.";
  }
}

function hydrate(d) {
  const headingEl = document.getElementById("welcome-heading");
  const subEl = document.getElementById("welcome-sub");
  if (headingEl && d.student) headingEl.textContent = "Welcome back, " + d.student.name.split(" ")[0] + " —";
  if (subEl && d.student) {
    const o = d.overall || {};
    subEl.textContent = o.completed
      ? `${d.student.level} · ${o.percent}% of all lessons complete`
      : `${d.student.level} · Complete your first lesson to start your progress`;
  }
  if (d.stats) renderStats(d.stats);
  if (d.courses) renderCourses(d.courses);
  if (d.assignments) renderAssignments(d.assignments);
  if (d.recentRaagas) {
    renderMiniRaagas("recent-raagas", d.recentRaagas, (r) => `Last practiced ${formatDate(r.lastPracticed)}`,
      "Complete a lesson in a raag session and it will show up here.");
  }
  if (d.recommended) renderMiniRaagas("recommended-raagas", d.recommended, (r) => r.reason, "");
}

function renderStats(stats) {
  const row = document.getElementById("stats-row");
  if (!row) return;
  row.innerHTML = "";
  stats.forEach((s) => {
    const card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = `
      <div class="stat-icon" aria-hidden="true">${esc(s.icon)}</div>
      <div>
        <div class="stat-value">${esc(s.value)}${s.unit ? `<span class="stat-unit"> ${esc(s.unit)}</span>` : ""}</div>
        <div class="stat-label">${esc(s.label)}</div>
      </div>`;
    row.appendChild(card);
  });
}

function renderCourses(courses) {
  const wrap = document.getElementById("courses-list");
  if (!wrap) return;
  wrap.innerHTML = "";
  courses.forEach((c) => {
    const a = document.createElement("a");
    a.className = "course-item";
    a.href = `session-${encodeURIComponent(c.id)}.html`;
    a.style.textDecoration = "none";
    a.style.color = "inherit";
    a.innerHTML = `
      <div class="course-top">
        <span class="course-title">${esc(c.title)}</span>
        <span class="course-pct">${esc(c.progress)}%</span>
      </div>
      <div class="course-instructor">${esc(c.instructor)} · ${esc(c.completed)} of ${esc(c.total)} lessons</div>
      <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${esc(c.progress)}"><div class="progress-fill" style="width:${Number(c.progress) || 0}%"></div></div>
      <div class="course-next">Next: <b>${esc(c.nextLesson)}</b></div>`;
    wrap.appendChild(a);
  });
}

function renderAssignments(items) {
  const ul = document.getElementById("assignments-list");
  if (!ul) return;
  ul.innerHTML = "";
  items
    .slice()
    .sort((a, b) => (a.status === b.status ? 0 : a.status === "Pending" ? -1 : 1))
    .forEach((a) => {
      const li = document.createElement("li");
      const statusClass = a.status === "Completed" ? "status-completed" : "status-pending";
      li.innerHTML = `
        <div class="assignment-info">
          <div class="assignment-title">${esc(a.title)}</div>
          <div class="assignment-course">${esc(a.course)}</div>
        </div>
        <div class="assignment-meta">
          <div class="assignment-due">${a.due ? "Due " + esc(formatDate(a.due)) : "Self-paced"}</div>
          <span class="status-pill ${statusClass}">${esc(a.status)}</span>
        </div>`;
      ul.appendChild(li);
    });
}

function renderMiniRaagas(containerId, items, subtitleFn, emptyText) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!items.length) {
    if (emptyText) wrap.innerHTML = `<p class="db-empty">${esc(emptyText)}</p>`;
    return;
  }
  items.forEach((r) => {
    const card = document.createElement("a");
    card.className = "mini-raaga-card";
    card.href = `raaga-knowledge.html?raaga=${encodeURIComponent(r.id)}`;
    card.innerHTML = `
      <div>
        <div class="mini-raaga-name">Raag ${esc(r.name)}</div>
        <div class="mini-raaga-sub">${esc(subtitleFn(r))}</div>
      </div>
      <span class="mini-raaga-arrow" aria-hidden="true">→</span>`;
    wrap.appendChild(card);
  });
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
