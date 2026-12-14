/* ============================================================
   Swaradhyayan — Progress + Courses pages
   Rendered from GET /api/progress (the signed-in user's saved lessons).
   ============================================================ */
(function () {
  "use strict";

  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function fmtDay(iso) {
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }
  function fmtTime(sec) {
    if (sec < 60) return sec + " sec";
    const m = Math.round(sec / 60);
    return m < 60 ? m + " min" : (Math.round(sec / 360) / 10) + " hrs";
  }
  const pageUrl = (id) => "session-" + encodeURIComponent(id) + ".html";

  /* ---------- Progress page ---------- */
  function renderProgress(d) {
    const name = d.user.name.split(" ")[0];
    const o = d.overall;

    let title, text;
    if (!o.completed && !o.seconds) {
      title = "Let's begin, " + name + ".";
      text = "Mark your first lesson complete in a practice session and your progress will appear here.";
    } else if (o.streak >= 2) {
      title = "Beautiful consistency, " + name + ".";
      text = "You have practised on " + o.streak + " consecutive days. Keep your rhythm flowing.";
    } else {
      title = "Good work, " + name + ".";
      text = "You have completed " + o.completed + " of " + o.total + " lessons. Practise again tomorrow to start a streak.";
    }
    document.getElementById("progress-hero-title").textContent = title;
    document.getElementById("progress-hero-text").textContent = text;

    const ring = document.getElementById("progress-ring");
    ring.style.setProperty("--pct", o.percent + "%");
    ring.dataset.label = o.percent + "%";
    ring.setAttribute("aria-label", o.percent + " percent of all lessons complete");

    document.getElementById("prog-summary").innerHTML = [
      [o.completed + " / " + o.total, "lessons complete"],
      [o.streak, o.streak === 1 ? "day streak" : "day streak"],
      [fmtTime(o.seconds), "practice time"],
      [o.sessionsComplete + " / " + o.sessionCount, "sessions finished"]
    ].map(([v, l]) => `<div class="prog-chip"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("");

    document.getElementById("skill-list").innerHTML = d.sessions.map((s) => `
      <div class="skill-row">
        <strong><a href="${pageUrl(s.sessionId)}">${esc(s.title)}</a></strong>
        <div class="skill-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.percent}"><span style="width:${s.percent}%"></span></div>
        <em>${s.percent}%</em>
      </div>`).join("");

    const act = document.getElementById("activity-list");
    if (!d.activity.length) {
      act.innerHTML = '<p class="db-empty">No lessons completed yet. Your activity will show up here.</p>';
    } else {
      act.innerHTML = d.activity.map((a) => `
        <div class="activity">
          <b>Completed “${esc(a.exerciseTitle)}”</b>
          <span>${esc(fmtDay(a.at))} · ${esc(a.sessionTitle)}</span>
        </div>`).join("");
    }
  }

  /* ---------- Courses page ---------- */
  function renderCourses(d) {
    const tones = ["", "alt", "gold"];
    document.getElementById("course-grid").innerHTML = d.sessions.map((s, i) => {
      const started = s.completed > 0;
      const cta = s.isComplete ? "Review session" : started ? "Continue" : "Start session";
      const next = s.nextExercise ? `Next: <b>${esc(s.nextExercise.title)}</b>` : "All lessons complete 🎉";
      return `
      <article class="panel composition-card">
        <div class="composition-top ${tones[i % 3]}">
          <span class="composition-type">Guided Riyaaz · ${esc(s.raag)}</span>
          <h2>${esc(s.title)}</h2>
        </div>
        <div class="composition-body">
          <div class="composition-meta">
            <span>${s.completed} of ${s.total} lessons</span>
            <span>${s.percent}% complete</span>
          </div>
          <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.percent}"><div class="progress-fill" style="width:${s.percent}%"></div></div>
          <p class="course-next">${next}</p>
          <div class="card-actions"><a class="btn btn-primary" href="${pageUrl(s.sessionId)}">${cta} →</a></div>
        </div>
      </article>`;
    }).join("");
  }

  function fail(err) {
    if (err && err.status === 401) { Auth.redirectToSignIn(); return; }
    const msg = '<p class="db-empty">We couldn\'t load your progress right now. Please refresh in a moment.</p>';
    ["activity-list", "course-grid"].forEach((id) => { const el = document.getElementById(id); if (el) el.innerHTML = msg; });
    const t = document.getElementById("progress-hero-title");
    if (t) t.textContent = "Your progress";
  }

  document.addEventListener("DOMContentLoaded", () => {
    Auth.progress().then((d) => {
      if (document.getElementById("progress-ring")) renderProgress(d);
      if (document.getElementById("course-grid")) renderCourses(d);
    }).catch(fail);
  });
})();
