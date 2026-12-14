/* ============================================================
   Swaradhyayan — Interactive Tala Library Controller
   Powers Overview, Detailed Tala View, Practice Studio,
   Tala Recognition Quiz, Student Progress, and Educator Manager.
   ============================================================ */
(function () {
  "use strict";

  const TD = window.TalaData;
  const TA = window.TalaAudio;

  // UI state
  const ui = {
    view: "library", // library | bookmarked | detail | studio | quiz | manage
    selectedTalaId: null,
    vizMode: "horizontal", // horizontal | circular
    activeVariationId: "basic",
    activeEduTab: "history",
    filters: {
      difficulty: "All",
      matras: "All",
      vibhags: "All",
      tradition: "All",
      popularity: "All",
      audioOnly: false,
      sort: "popular"
    },
    audioPlayingId: null, // for card / featured quick preview
    studio: {
      talaId: "teentaal",
      bpm: 96,
      laya: "madhya",
      speed: 1,
      factor: 1,
      loop: true,
      metronome: false,
      drone: false,
      mode: "listen",
      vizMode: "horizontal",
      activeMatra: -1,
      activeBol: "",
      activeRole: ""
    },
    quiz: {
      difficulty: "All",
      count: 6,
      active: false,
      questions: [],
      index: 0,
      score: 0,
      answered: false,
      selectedOption: null,
      done: false
    },
    editingId: null
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const old = document.querySelector(".tala-toast");
    if (old) old.remove();
    const el = document.createElement("div");
    el.className = "tala-toast";
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function stopAllAudio() {
    if (TA && TA.isPlaying()) {
      TA.stop();
    }
    ui.audioPlayingId = null;
    ui.studio.activeMatra = -1;
  }

  function getFilteredTalas(onlyBookmarked) {
    const f = ui.filters;
    const bookmarks = new Set(TD.Progress.get().bookmarks);

    let list = TD.getAllTalas(false).filter((t) => {
      if (onlyBookmarked && !bookmarks.has(t.id)) return false;
      if (f.difficulty !== "All" && t.difficulty !== f.difficulty) return false;
      if (f.tradition !== "All" && t.tradition !== f.tradition) return false;
      if (f.matras !== "All" && String(t.matras) !== f.matras) return false;
      if (f.vibhags !== "All" && String(t.vibhagCount) !== f.vibhags) return false;
      if (f.popularity !== "All" && t.category !== f.popularity) return false;
      if (f.audioOnly && !t.hasAudio) return false;
      return true;
    });

    const diffRank = { Beginner: 1, Intermediate: 2, Advanced: 3 };
    if (f.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (f.sort === "recent") list.sort((a, b) => String(b.added || "").localeCompare(String(a.added || "")));
    else if (f.sort === "difficulty") list.sort((a, b) => (diffRank[a.difficulty] || 9) - (diffRank[b.difficulty] || 9) || a.name.localeCompare(b.name));
    else if (f.sort === "matras") list.sort((a, b) => a.matras - b.matras || a.name.localeCompare(b.name));
    else list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

    return list;
  }

  function diffClass(diff) {
    const d = String(diff || "").toLowerCase();
    if (d === "beginner") return "beginner";
    if (d === "advanced") return "advanced";
    return "intermediate";
  }

  // ---- Shared Visualisers ----
  function renderHorizontalCycle(tala, activeMatraNum, hideSigns) {
    const matras = TD.getMatras(tala);
    const groups = [];
    matras.forEach((m) => {
      let g = groups.find((x) => x.index === m.vibhagIndex);
      if (!g) {
        g = { index: m.vibhagIndex, label: m.vibhagLabel, items: [] };
        groups.push(g);
      }
      g.items.push(m);
    });

    return `
      <div class="tala-vibhags-row">
        ${groups.map((g) => `
          <div class="tala-vibhag-group">
            <div class="tala-vibhag-label">
              <span>Vibhag ${g.index}</span>
              <span>${hideSigns ? `${g.items.length} matras` : esc(g.label)}</span>
            </div>
            <div class="tala-matra-strip">
              ${g.items.map((m) => {
                const roleClass = hideSigns ? "" : `role-${m.role}`;
                const activeClass = Number(activeMatraNum) === m.num ? "is-active" : "";
                return `
                  <button type="button" class="tala-matra-cell ${roleClass} ${activeClass}" data-play-bol="${esc(m.bol)}" data-play-role="${esc(m.role)}" data-matra-num="${m.num}" title="Matra ${m.num}: ${esc(m.bol)} (click to hear)">
                    <div class="m-num">${m.num}</div>
                    <div class="m-bol">${esc(m.bol)}</div>
                    <div class="m-dev">${esc(m.devBol)}</div>
                    ${hideSigns ? "" : `<div class="m-sign">${esc(m.sign || "·")}</div>`}
                  </button>`;
              }).join("")}
            </div>
          </div>
        `).join("")}
      </div>`;
  }

  function renderCircularCycle(tala, activeMatraNum, hideSigns) {
    const matras = TD.getMatras(tala);
    const n = matras.length;
    const size = 380;
    const cx = size / 2;
    const cy = size / 2;
    const r = 138;
    const nodeR = n > 14 ? 21 : n > 10 ? 23 : 26;

    const nodes = matras.map((m, i) => {
      const angle = ((i / n) * Math.PI * 2) - (Math.PI / 2);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      const isAct = Number(activeMatraNum) === m.num;

      let fill = "#ffffff";
      let stroke = "#d5c7ad";
      let textFill = "#1e1a17";
      if (!hideSigns) {
        if (m.role === "sam" || m.role === "sam-khali") { fill = "#fbeef1"; stroke = "#8b1a2e"; }
        else if (m.role === "tali") { fill = "#edf5f4"; stroke = "#1a4d4a"; }
        else if (m.role === "khali") { fill = "#fdf3df"; stroke = "#c9a13b"; }
      }
      if (isAct) { fill = "#8b1a2e"; stroke = "#6b1223"; textFill = "#ffffff"; }

      // Vibhag divider tick
      let tick = "";
      if (m.vibhagStart) {
        const ta = angle - (Math.PI / n);
        const x1 = cx + (r - 36) * Math.cos(ta);
        const y1 = cy + (r - 36) * Math.sin(ta);
        const x2 = cx + (r + 36) * Math.cos(ta);
        const y2 = cy + (r + 36) * Math.sin(ta);
        tick = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#c9a13b" stroke-width="2" stroke-dasharray="3,2"/>`;
      }

      return `
        ${tick}
        <g class="tala-circle-node" data-play-bol="${esc(m.bol)}" data-play-role="${esc(m.role)}" data-matra-num="${m.num}">
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${nodeR}" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 3 : 2}"/>
          <text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="${isAct ? "#f7e4b0" : "#9a9088"}">${m.num}${!hideSigns && m.sign ? " " + esc(m.sign) : ""}</text>
          <text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="middle" font-size="${n > 14 ? 10 : 11.5}" font-weight="700" fill="${textFill}">${esc(m.bol)}</text>
        </g>`;
    }).join("");

    return `
      <div class="tala-circle-wrap">
        <svg class="tala-circle-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(tala.name)} circular avartan cycle">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8ddc8" stroke-width="2.5"/>
          <circle cx="${cx}" cy="${cy}" r="62" fill="#fdf8f0" stroke="#e8ddc8" stroke-width="1.5"/>
          <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="18" font-weight="700" fill="#6b1223">${esc(tala.name)}</text>
          <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="600" fill="#5c5249">${tala.matras} Matras · ${esc(tala.structure)}</text>
          <text x="${cx}" y="${cy + 28}" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="#9a9088">${activeMatraNum > 0 ? "Matra " + activeMatraNum : "Click any beat"}</text>
          ${nodes}
        </svg>
      </div>`;
  }

  function renderLegend() {
    return `
      <div class="tala-legend" aria-label="Cycle legend">
        <span class="tala-legend-item"><span class="tala-dot sam"></span> Sam (X) — First beat / arrival</span>
        <span class="tala-legend-item"><span class="tala-dot tali"></span> Tali (2, 3, 4) — Clap</span>
        <span class="tala-legend-item"><span class="tala-dot khali"></span> Khali (0) — Wave</span>
        <span class="tala-legend-item"><span class="tala-dot norm"></span> Regular matra</span>
      </div>`;
  }

  // ---- View Renderers ----
  function renderTopHeader() {
    const progress = TD.Progress.get();
    return `
      <div class="tala-hero-row">
        <section class="page-intro">
          <h1>Tala Library</h1>
          <p class="page-sub">Discover, visualise, listen to, and practise the rhythmic cycles (avartans) that anchor Indian classical music — from foundational grooves to intricate pakhawaj talas.</p>
        </section>
      </div>

      <nav class="tala-view-tabs" aria-label="Tala Library sections">
        <button type="button" class="tala-view-tab ${ui.view === "library" || ui.view === "detail" ? "active" : ""}" data-view="library">
          All Talas <span class="tala-tab-count">${TD.getAllTalas(false).length}</span>
        </button>
        <button type="button" class="tala-view-tab ${ui.view === "bookmarked" ? "active" : ""}" data-view="bookmarked">
          Bookmarked <span class="tala-tab-count">${progress.bookmarks.length}</span>
        </button>
        <button type="button" class="tala-view-tab ${ui.view === "studio" ? "active" : ""}" data-view="studio">
          Practice Studio
        </button>
        <button type="button" class="tala-view-tab ${ui.view === "quiz" ? "active" : ""}" data-view="quiz">
          Tala Quiz
        </button>
        <button type="button" class="tala-view-tab ${ui.view === "manage" ? "active" : ""}" data-view="manage">
          Manage Library
        </button>
      </nav>`;
  }

  function renderStats() {
    const stats = TD.computeStats();
    return `
      <section class="tala-stats-grid" aria-label="Tala Library statistics">
        <div class="tala-stat-card">
          <span class="tala-stat-label">Total Talas</span>
          <span class="tala-stat-value">${stats.totalTalas}</span>
          <span class="tala-stat-sub">Hindustani &amp; Carnatic cycles</span>
        </div>
        <div class="tala-stat-card">
          <span class="tala-stat-label">Matras Covered</span>
          <span class="tala-stat-value">${stats.totalMatras}</span>
          <span class="tala-stat-sub">Across all active thekas</span>
        </div>
        <div class="tala-stat-card">
          <span class="tala-stat-label">By Difficulty</span>
          <span class="tala-stat-value">${stats.beginner} / ${stats.intermediate} / ${stats.advanced}</span>
          <span class="tala-stat-sub">Beginner · Interm. · Advanced</span>
        </div>
        <div class="tala-stat-card">
          <span class="tala-stat-label">Audio Demos</span>
          <span class="tala-stat-value">${stats.withAudio}</span>
          <span class="tala-stat-sub">Real recorded tabla samples</span>
        </div>
      </section>`;
  }

  function renderFeatured() {
    const featured = TD.getTalaById(TD.getFeaturedId());
    if (!featured || featured.archived) return "";
    const isPlaying = ui.audioPlayingId === featured.id;
    return `
      <section class="tala-featured-card" aria-label="Featured Tala of the Week">
        <div>
          <span class="tala-featured-kicker">★ Featured Tala of the Week · ${esc(featured.difficulty)}</span>
          <h2>${esc(featured.name)}</h2>
          <div class="tala-featured-dev">${esc(featured.devanagari)} · ${esc(featured.tradition)} Tradition</div>
          <p class="tala-featured-desc">${esc(featured.summary)}</p>
          <div class="tala-featured-actions">
            <button type="button" class="tala-btn tala-btn-light" data-explore="${esc(featured.id)}">Explore Tala →</button>
            <button type="button" class="tala-btn tala-btn-gold" data-quick-play="${esc(featured.id)}">
              ${isPlaying ? "■ Stop Audio" : "▶ Play Audio Demo"}
            </button>
            <button type="button" class="tala-btn tala-btn-ghost-light" data-open-studio="${esc(featured.id)}">Open in Studio</button>
          </div>
        </div>
        <div class="tala-featured-meta-box">
          <div class="tala-featured-meta-grid">
            <div class="tala-featured-meta-item"><small>Matras</small><strong>${featured.matras} beats</strong></div>
            <div class="tala-featured-meta-item"><small>Vibhags</small><strong>${featured.vibhagCount} (${esc(featured.structure)})</strong></div>
            <div class="tala-featured-meta-item"><small>Tali</small><strong>${featured.talis.join(", ")}</strong></div>
            <div class="tala-featured-meta-item"><small>Khali</small><strong>${featured.khalis.length ? featured.khalis.join(", ") : "None"}</strong></div>
          </div>
          <div class="tala-featured-theka">${esc(TD.getBasicThekaString(featured))}</div>
        </div>
      </section>`;
  }

  function renderProgressStrip() {
    const p = TD.Progress.get();
    const total = TD.getAllTalas(false).length;
    const bestQuiz = p.quizScores.length ? Math.max(...p.quizScores.map((q) => q.pct)) : null;
    const recentLinks = p.recent.slice(0, 3)
      .map((r) => TD.getTalaById(r.id))
      .filter(Boolean)
      .map((t) => `<button type="button" class="tala-chip-link" data-explore="${esc(t.id)}">${esc(t.name)}</button>`)
      .join("");

    return `
      <div class="tala-progress-strip">
        <div class="tala-progress-items">
          <span>Completed: <strong>${p.completed.length} / ${total}</strong></span>
          <span>Bookmarked: <strong>${p.bookmarks.length}</strong></span>
          <span>Practice Sessions: <strong>${p.practiceSessions.length}</strong></span>
          <span>Best Quiz: <strong>${bestQuiz !== null ? bestQuiz + "%" : "—"}</strong></span>
        </div>
        <div class="tala-recent-chips">
          ${recentLinks ? `<span>Recently viewed:</span> ${recentLinks}` : `<span>Tip: Click <strong>Explore Tala</strong> on any card to start tracking progress.</span>`}
        </div>
      </div>`;
  }

  function renderFiltersBar() {
    const all = TD.getAllTalas(false);
    const matraOpts = Array.from(new Set(all.map((t) => t.matras))).sort((a, b) => a - b);
    const vibhagOpts = Array.from(new Set(all.map((t) => t.vibhagCount))).sort((a, b) => a - b);
    const tradOpts = Array.from(new Set(all.map((t) => t.tradition))).sort();
    const catOpts = Array.from(new Set(all.map((t) => t.category))).sort();
    const f = ui.filters;

    return `
      <section class="tala-filters-panel" aria-label="Filter and sort talas">
        <select class="tala-filter-select" id="f-difficulty" aria-label="Filter by difficulty">
          <option value="All">All Difficulties</option>
          <option value="Beginner" ${f.difficulty === "Beginner" ? "selected" : ""}>Beginner</option>
          <option value="Intermediate" ${f.difficulty === "Intermediate" ? "selected" : ""}>Intermediate</option>
          <option value="Advanced" ${f.difficulty === "Advanced" ? "selected" : ""}>Advanced</option>
        </select>

        <select class="tala-filter-select" id="f-matras" aria-label="Filter by matras">
          <option value="All">All Matras</option>
          ${matraOpts.map((m) => `<option value="${m}" ${f.matras === String(m) ? "selected" : ""}>${m} Matras</option>`).join("")}
        </select>

        <select class="tala-filter-select" id="f-vibhags" aria-label="Filter by vibhags">
          <option value="All">All Vibhags</option>
          ${vibhagOpts.map((v) => `<option value="${v}" ${f.vibhags === String(v) ? "selected" : ""}>${v} Vibhags</option>`).join("")}
        </select>

        <select class="tala-filter-select" id="f-tradition" aria-label="Filter by tradition">
          <option value="All">All Traditions</option>
          ${tradOpts.map((tr) => `<option value="${esc(tr)}" ${f.tradition === tr ? "selected" : ""}>${esc(tr)}</option>`).join("")}
        </select>

        <select class="tala-filter-select" id="f-popularity" aria-label="Filter by category">
          <option value="All">All Categories</option>
          ${catOpts.map((c) => `<option value="${esc(c)}" ${f.popularity === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
        </select>

        <label class="tala-filter-check">
          <input type="checkbox" id="f-audio" ${f.audioOnly ? "checked" : ""}> Audio only
        </label>

        <select class="tala-filter-select" id="f-sort" aria-label="Sort talas" style="margin-left:auto">
          <option value="popular" ${f.sort === "popular" ? "selected" : ""}>Sort: Most Popular</option>
          <option value="name" ${f.sort === "name" ? "selected" : ""}>Sort: Alphabetical</option>
          <option value="matras" ${f.sort === "matras" ? "selected" : ""}>Sort: Matra Count</option>
          <option value="difficulty" ${f.sort === "difficulty" ? "selected" : ""}>Sort: Difficulty</option>
          <option value="recent" ${f.sort === "recent" ? "selected" : ""}>Sort: Recently Added</option>
        </select>

        <button type="button" class="tala-btn tala-btn-outline tala-btn-sm" id="f-reset">Reset</button>
      </section>`;
  }

  function renderTalaCard(t) {
    const bookmarked = TD.Progress.isBookmarked(t.id);
    const completed = TD.Progress.isCompleted(t.id);
    const isPlaying = ui.audioPlayingId === t.id;
    const headerCls = t.accent === "maroon" ? "maroon" : t.accent === "gold" ? "gold" : "";

    return `
      <article class="tala-card" data-tala-card="${esc(t.id)}">
        <div class="tala-card-header ${headerCls}">
          <div class="tala-card-top-row">
            <span class="tala-card-eyebrow">${t.matras} Matras · ${t.vibhagCount} Vibhags (${esc(t.structure)})</span>
            <button type="button" class="tala-bookmark-btn ${bookmarked ? "active" : ""}" data-bookmark="${esc(t.id)}" aria-label="${bookmarked ? "Remove bookmark" : "Bookmark"} ${esc(t.name)}" title="${bookmarked ? "Bookmarked" : "Save bookmark"}">
              ${bookmarked ? "★" : "☆"}
            </button>
          </div>
          <h3>${esc(t.name)} <span class="dev-sub">${esc(t.devanagari)}</span></h3>
        </div>

        <div class="tala-card-body">
          <div class="tala-theka-box">${esc(TD.getBasicThekaString(t))}</div>

          <div class="tala-mini-specs">
            <span>Sam: <b>Matra ${t.sam}</b></span>
            <span>Tali: <b>${t.talis.join(", ")}</b></span>
            <span>Khali: <b>${t.khalis.length ? t.khalis.join(", ") : "None"}</b></span>
            <span>Tradition: <b>${esc(t.tradition)}</b></span>
          </div>

          <div class="tala-badges-row">
            <span class="tala-badge ${diffClass(t.difficulty)}">${esc(t.difficulty)}</span>
            <span class="tala-badge">${esc(t.category)}</span>
            ${completed ? `<span class="tala-badge done">✓ Learned</span>` : ""}
          </div>

          <div class="tala-card-footer">
            <button type="button" class="tala-btn tala-btn-outline tala-btn-sm" data-quick-play="${esc(t.id)}">
              ${isPlaying ? "■ Stop" : "▶ Listen"}
            </button>
            <button type="button" class="text-action" data-explore="${esc(t.id)}">Explore tala →</button>
          </div>
        </div>
      </article>`;
  }

  function renderLibraryView(onlyBookmarked) {
    const list = getFilteredTalas(onlyBookmarked);
    return `
      ${!onlyBookmarked ? renderStats() + renderFeatured() : ""}
      ${renderProgressStrip()}
      ${renderFiltersBar()}
      <div class="tala-results-meta">
        <span>Showing <strong>${list.length}</strong> ${onlyBookmarked ? "bookmarked " : ""}tala${list.length === 1 ? "" : "s"}</span>
        <span style="color:var(--ink-faint)">Audio powered by real recorded tabla samples</span>
      </div>
      ${list.length ? `<section class="tala-cards-grid">${list.map(renderTalaCard).join("")}</section>` : `
        <div class="tala-empty">
          <h3>No matching talas found</h3>
          <p style="margin-top:6px">${onlyBookmarked ? "Bookmark any tala with the star button to build your personal study list." : "Try clearing one or more filters or adjusting your search term."}</p>
        </div>`}`;
  }

  // ---- Detail View ----
  function renderDetailView(tala) {
    const bookmarked = TD.Progress.isBookmarked(tala.id);
    const completed = TD.Progress.isCompleted(tala.id);
    const related = TD.getRelatedTalas(tala, 3);
    const activeVar = (tala.variations || []).find((v) => v.id === ui.activeVariationId) || (tala.variations || [])[0];
    const isPlaying = ui.audioPlayingId === tala.id;

    const eduTabs = [
      { id: "history", label: "History & Origin" },
      { id: "structure", label: "Characteristics" },
      { id: "talikhali", label: "Tali & Khali" },
      { id: "applications", label: "Musical Applications" },
      { id: "mistakes", label: "Common Mistakes" },
      { id: "tips", label: "Practice Tips" }
    ];

    let eduBody = "";
    if (ui.activeEduTab === "history") {
      eduBody = `<p>${esc(tala.history)}</p><p style="margin-top:10px"><strong>Cultural Significance:</strong> ${esc(tala.significance)}</p>`;
    } else if (ui.activeEduTab === "structure") {
      eduBody = `<p>${esc(tala.characteristics)}</p>
        <div class="tala-concepts-list">${(tala.concepts || []).map((c) => `<span class="tala-badge">${esc(c)}</span>`).join("")}</div>`;
    } else if (ui.activeEduTab === "talikhali") {
      eduBody = `<p>${esc(tala.taliKhaliNote)}</p>`;
    } else if (ui.activeEduTab === "applications") {
      eduBody = `<p>Common genres and contexts where <strong>${esc(tala.name)}</strong> shines:</p>
        <div class="tala-concepts-list" style="margin-top:10px">${(tala.applications || []).map((a) => `<span class="tala-badge intermediate">${esc(a)}</span>`).join("")}</div>`;
    } else if (ui.activeEduTab === "mistakes") {
      eduBody = `<p>${esc(tala.mistakes)}</p>`;
    } else {
      eduBody = `<p>${esc(tala.practiceTips)}</p>`;
    }

    return `
      <nav class="tala-breadcrumb" aria-label="Breadcrumb">
        <button type="button" data-view="library">← Back to Tala Library</button>
        <span>/</span>
        <span>${esc(tala.name)}</span>
      </nav>

      <section class="tala-detail-hero">
        <div class="tala-detail-hero-top">
          <div>
            <div class="tala-badges-row" style="margin-bottom:8px">
              <span class="tala-badge ${diffClass(tala.difficulty)}">${esc(tala.difficulty)}</span>
              <span class="tala-badge">${esc(tala.tradition)}</span>
              <span class="tala-badge">${esc(tala.category)}</span>
            </div>
            <h1>${esc(tala.name)}</h1>
            <div class="tala-detail-dev">${esc(tala.devanagari)}${tala.altNames ? ` · Also known as ${esc(tala.altNames)}` : ""}</div>
          </div>
          <div class="tala-detail-actions">
            <button type="button" class="tala-btn tala-btn-outline tala-btn-sm" data-bookmark="${esc(tala.id)}">${bookmarked ? "★ Bookmarked" : "☆ Bookmark"}</button>
            <button type="button" class="tala-btn ${completed ? "tala-btn-teal" : "tala-btn-outline"} tala-btn-sm" data-complete="${esc(tala.id)}">${completed ? "✓ Completed" : "Mark Completed"}</button>
            <button type="button" class="tala-btn tala-btn-primary tala-btn-sm" data-open-studio="${esc(tala.id)}">Open Practice Studio →</button>
          </div>
        </div>
        <p style="font-size:.94rem;color:var(--ink-soft);line-height:1.6">${esc(tala.summary)}</p>

        <div class="tala-detail-metrics">
          <div class="tala-metric-chip"><small>Total Matras</small><strong>${tala.matras}</strong></div>
          <div class="tala-metric-chip"><small>Vibhags</small><strong>${tala.vibhagCount}</strong></div>
          <div class="tala-metric-chip"><small>Structure</small><strong>${esc(tala.structure)}</strong></div>
          <div class="tala-metric-chip"><small>Sam</small><strong>Matra ${tala.sam}</strong></div>
          <div class="tala-metric-chip"><small>Tali Positions</small><strong>${tala.talis.join(", ")}</strong></div>
          <div class="tala-metric-chip"><small>Khali Position</small><strong>${tala.khalis.length ? tala.khalis.join(", ") : "None"}</strong></div>
        </div>
      </section>

      <!-- Interactive Tala Structure Visualisation + Audio Player -->
      <section class="tala-section-panel">
        <div class="tala-section-head">
          <div>
            <h2>Interactive Tala Cycle</h2>
            <p style="font-size:.82rem;color:var(--ink-soft)">Click any matra to hear its recorded tabla bol, or play the full cycle with tempo and variation controls.</p>
          </div>
          <div class="tala-viz-toggle" role="group" aria-label="Visualisation mode">
            <button type="button" class="${ui.vizMode === "horizontal" ? "active" : ""}" data-viz="horizontal">Horizontal</button>
            <button type="button" class="${ui.vizMode === "circular" ? "active" : ""}" data-viz="circular">Circular</button>
          </div>
        </div>

        ${renderLegend()}
        <div id="detail-cycle-mount">
          ${ui.vizMode === "circular" ? renderCircularCycle(tala, -1) : renderHorizontalCycle(tala, -1)}
        </div>

        <div class="tala-audio-bar" style="margin-top:16px">
          <div class="tala-audio-controls-row">
            <button type="button" class="tala-btn tala-btn-primary tala-btn-sm" id="detail-play-btn">
              ${isPlaying ? "⏸ Pause" : "▶ Play Demonstration"}
            </button>
            <button type="button" class="tala-btn tala-btn-outline tala-btn-sm" id="detail-stop-btn">■ Stop</button>
            <button type="button" class="tala-btn tala-btn-outline tala-btn-sm" id="detail-restart-btn">↺ Replay</button>
            <label class="tala-audio-param">
              Laya
              <select class="tala-filter-select" id="detail-laya-sel">
                <option value="vilambit">Vilambit</option>
                <option value="madhya" selected>Madhya</option>
                <option value="drut">Drut</option>
              </select>
            </label>
            <label class="tala-audio-param">
              BPM
              <input type="number" id="detail-bpm-num" min="30" max="180" value="${tala.defaultBpm || 96}" style="width:66px;padding:5px 7px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--panel);font-size:.8rem">
            </label>
            <label class="tala-audio-param">
              Vol
              <input type="range" id="detail-vol-range" min="0" max="1" step="0.05" value="0.85">
            </label>
            <label class="tala-filter-check"><input type="checkbox" id="detail-loop-chk" checked> Loop</label>
            <label class="tala-filter-check"><input type="checkbox" id="detail-drone-chk"> Tanpura</label>
            <span class="tala-audio-status" id="detail-audio-status">${tala.defaultBpm} BPM · Recorded Tabla (Naad, MIT)</span>
          </div>
        </div>
      </section>

      <!-- Theka & Notation -->
      <section class="tala-section-panel">
        <div class="tala-section-head">
          <h2>Theka &amp; Notation</h2>
          <span style="font-size:.78rem;color:var(--ink-faint)">Verified traditional notation</span>
        </div>

        <div class="tala-var-tabs">
          ${(tala.variations || []).map((v) => `
            <button type="button" class="tala-var-tab ${activeVar && activeVar.id === v.id ? "active" : ""}" data-var="${esc(v.id)}">
              ${esc(v.name)}
            </button>`).join("")}
        </div>
        ${activeVar ? `<div class="tala-var-note"><strong>${esc(activeVar.name)}:</strong> ${esc(activeVar.text)}</div>` : ""}

        <div class="tala-table-wrap">
          <table class="tala-theka-table">
            <thead>
              <tr>
                <th>Vibhag</th>
                <th>Matras</th>
                <th>Bols (Roman)</th>
                <th>Devanagari</th>
                <th>Designation</th>
              </tr>
            </thead>
            <tbody>
              ${(tala.vibhags || []).map((v) => `
                <tr>
                  <td><strong>Vibhag ${v.index}</strong></td>
                  <td>${v.start}–${v.start + v.count - 1} (${v.count})</td>
                  <td style="font-family:'Inter',monospace;font-weight:600;color:var(--maroon-dark)">${esc((v.bols || []).join(" · "))}</td>
                  <td>${esc((v.devBols || []).join(" · "))}</td>
                  <td><span class="tala-badge ${v.sign === "X" || v.sign === "X/0" ? "advanced" : v.sign === "0" ? "intermediate" : "beginner"}">${esc(v.label)} (${esc(v.sign)})</span></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Educational Content -->
      <section class="tala-section-panel">
        <div class="tala-section-head">
          <h2>Educational Guide</h2>
        </div>
        <div class="tala-edu-tabs">
          ${eduTabs.map((et) => `
            <button type="button" class="tala-edu-tab ${ui.activeEduTab === et.id ? "active" : ""}" data-edu="${et.id}">${et.label}</button>`).join("")}
        </div>
        <div class="tala-edu-content">${eduBody}</div>
      </section>

      <!-- Related Talas -->
      <section class="tala-section-panel">
        <div class="tala-section-head">
          <h2>Related Talas</h2>
          <span style="font-size:.78rem;color:var(--ink-faint)">Matched by matra count, structure &amp; difficulty</span>
        </div>
        <div class="tala-related-grid">
          ${related.map(({ tala: r, reason }) => `
            <div class="tala-related-card">
              <span class="tala-badge" style="align-self:flex-start">${esc(reason)}</span>
              <h4>${esc(r.name)}</h4>
              <p>${r.matras} matras · ${esc(r.structure)} · ${esc(r.difficulty)}</p>
              <button type="button" class="text-action" style="align-self:flex-start;margin-top:4px" data-explore="${esc(r.id)}">Explore tala →</button>
            </div>`).join("")}
        </div>
      </section>`;
  }

  // ---- Practice Studio ----
  function renderStudioView() {
    const all = TD.getAllTalas(false);
    const tala = TD.getTalaById(ui.studio.talaId) || all[0];
    if (!tala) return `<div class="tala-empty">No active talas available.</div>`;
    ui.studio.talaId = tala.id;
    const playing = TA && TA.isPlaying();

    return `
      <section class="tala-section-panel">
        <div class="tala-section-head">
          <div>
            <h2>Interactive Tala Practice Studio</h2>
            <p style="font-size:.83rem;color:var(--ink-soft)">Practice ${esc(tala.name)} with live real-tabla playback, tempo control (30–180 BPM), laya presets, and clap-along cues.</p>
          </div>
          <span class="tala-badge ${diffClass(tala.difficulty)}">${tala.matras} matras · ${esc(tala.structure)}</span>
        </div>

        <div class="tala-studio-grid">
          <div class="tala-studio-controls">
            <div class="tala-field">
              <label for="st-tala">Select Tala</label>
              <select id="st-tala">
                ${all.map((t) => `<option value="${esc(t.id)}" ${t.id === tala.id ? "selected" : ""}>${esc(t.name)} (${t.matras} matras · ${esc(t.structure)})</option>`).join("")}
              </select>
            </div>

            <div class="tala-field">
              <label><span>Tempo (BPM)</span><span class="tala-bpm-readout" id="st-bpm-val">${ui.studio.bpm}</span></label>
              <input type="range" id="st-bpm-range" min="30" max="180" step="1" value="${ui.studio.bpm}">
              <input type="number" id="st-bpm-num" min="30" max="180" value="${ui.studio.bpm}" style="margin-top:6px">
            </div>

            <div class="tala-field">
              <label>Laya Preset</label>
              <div class="tala-pill-group">
                <button type="button" class="tala-pill-btn ${ui.studio.laya === "vilambit" ? "active" : ""}" data-laya="vilambit">Vilambit</button>
                <button type="button" class="tala-pill-btn ${ui.studio.laya === "madhya" ? "active" : ""}" data-laya="madhya">Madhya</button>
                <button type="button" class="tala-pill-btn ${ui.studio.laya === "drut" ? "active" : ""}" data-laya="drut">Drut</button>
              </div>
            </div>

            <div class="tala-field">
              <label>Theka Variation (Laykari)</label>
              <div class="tala-pill-group">
                <button type="button" class="tala-pill-btn ${ui.studio.factor === 1 ? "active" : ""}" data-factor="1">Basic 1×</button>
                <button type="button" class="tala-pill-btn ${ui.studio.factor === 2 ? "active" : ""}" data-factor="2">Dugun 2×</button>
                <button type="button" class="tala-pill-btn ${ui.studio.factor === 3 ? "active" : ""}" data-factor="3">Tigun 3×</button>
                <button type="button" class="tala-pill-btn ${ui.studio.factor === 4 ? "active" : ""}" data-factor="4">Chaugun 4×</button>
              </div>
            </div>

            <div class="tala-field">
              <label>Practice Mode</label>
              <div class="tala-pill-group">
                <button type="button" class="tala-pill-btn ${ui.studio.mode === "listen" ? "active" : ""}" data-mode="listen">Listen</button>
                <button type="button" class="tala-pill-btn ${ui.studio.mode === "follow" ? "active" : ""}" data-mode="follow">Follow Theka</button>
                <button type="button" class="tala-pill-btn ${ui.studio.mode === "clap" ? "active" : ""}" data-mode="clap">Clap-Along</button>
                <button type="button" class="tala-pill-btn ${ui.studio.mode === "independent" ? "active" : ""}" data-mode="independent">Independent</button>
              </div>
            </div>

            <div class="tala-field">
              <label for="st-speed">Practice Speed Multiplier</label>
              <select id="st-speed">
                <option value="0.5" ${ui.studio.speed === 0.5 ? "selected" : ""}>0.5× (Slow Study)</option>
                <option value="0.75" ${ui.studio.speed === 0.75 ? "selected" : ""}>0.75× (Relaxed)</option>
                <option value="1" ${ui.studio.speed === 1 ? "selected" : ""}>1.0× (Exact BPM)</option>
                <option value="1.25" ${ui.studio.speed === 1.25 ? "selected" : ""}>1.25× (Challenging)</option>
              </select>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:12px">
              <label class="tala-filter-check"><input type="checkbox" id="st-loop" ${ui.studio.loop ? "checked" : ""}> Loop</label>
              <label class="tala-filter-check"><input type="checkbox" id="st-metro" ${ui.studio.metronome ? "checked" : ""}> Metronome</label>
              <label class="tala-filter-check"><input type="checkbox" id="st-drone" ${ui.studio.drone ? "checked" : ""}> Tanpura</label>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">
              <button type="button" class="tala-btn tala-btn-primary" id="st-start-btn">${playing ? "⏸ Pause" : "▶ Start Practice"}</button>
              <button type="button" class="tala-btn tala-btn-outline" id="st-reset-btn">↺ Reset</button>
              <button type="button" class="tala-btn tala-btn-teal tala-btn-sm" id="st-log-btn">Log Session</button>
            </div>
          </div>

          <div>
            <div class="tala-clap-cue">
              <div>
                <div style="font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-faint);font-weight:700">Live Beat Indicator</div>
                <div class="cue-main" id="st-cue-text">${playing ? "Playing..." : "Ready — press Start Practice"}</div>
              </div>
              <span class="cue-badge" id="st-cue-badge">${esc(ui.studio.mode.toUpperCase())}</span>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
              ${renderLegend()}
              <div class="tala-viz-toggle">
                <button type="button" class="${ui.studio.vizMode === "horizontal" ? "active" : ""}" data-st-viz="horizontal">Horizontal</button>
                <button type="button" class="${ui.studio.vizMode === "circular" ? "active" : ""}" data-st-viz="circular">Circular</button>
              </div>
            </div>

            <div id="studio-cycle-mount">
              ${ui.studio.vizMode === "circular"
                ? renderCircularCycle(tala, ui.studio.activeMatra)
                : renderHorizontalCycle(tala, ui.studio.activeMatra)}
            </div>
          </div>
        </div>
      </section>`;
  }

  // ---- Tala Recognition Quiz ----
  function renderQuizView() {
    const qz = ui.quiz;
    const history = TD.Progress.get().quizScores;

    if (!qz.active && !qz.done) {
      return `
        <section class="tala-section-panel tala-quiz-card">
          <h2>Tala Recognition Quiz</h2>
          <p style="font-size:.88rem;color:var(--ink-soft);margin:6px 0 18px">
            Test your ear and structural knowledge across 6 question types: identify the tala by real tabla audio, count matras, locate Sam and Khali, complete missing bols, and match vibhag structures.
          </p>
          <div class="tala-form-row" style="margin-bottom:18px">
            <div class="tala-field">
              <label for="qz-diff">Difficulty</label>
              <select id="qz-diff">
                <option value="All" ${qz.difficulty === "All" ? "selected" : ""}>All Levels</option>
                <option value="Beginner" ${qz.difficulty === "Beginner" ? "selected" : ""}>Beginner</option>
                <option value="Intermediate" ${qz.difficulty === "Intermediate" ? "selected" : ""}>Intermediate</option>
                <option value="Advanced" ${qz.difficulty === "Advanced" ? "selected" : ""}>Advanced</option>
              </select>
            </div>
            <div class="tala-field">
              <label for="qz-count">Number of Questions</label>
              <select id="qz-count">
                <option value="6" ${qz.count === 6 ? "selected" : ""}>6 Questions</option>
                <option value="8" ${qz.count === 8 ? "selected" : ""}>8 Questions</option>
                <option value="10" ${qz.count === 10 ? "selected" : ""}>10 Questions</option>
              </select>
            </div>
          </div>
          <button type="button" class="tala-btn tala-btn-primary" id="qz-start-btn">Start Quiz →</button>

          ${history.length ? `
            <div style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border-light)">
              <h3 style="font-size:1.05rem;margin-bottom:10px">Recent Quiz Attempts</h3>
              <div class="tala-admin-list">
                ${history.slice(0, 5).map((h) => `
                  <div class="tala-admin-item">
                    <span><strong>${h.score} / ${h.total}</strong> (${h.pct}%) · ${esc(h.difficulty)}</span>
                    <span style="font-size:.76rem;color:var(--ink-faint)">${new Date(h.at).toLocaleDateString()}</span>
                  </div>`).join("")}
              </div>
            </div>` : ""}
        </section>`;
    }

    if (qz.done) {
      const pct = Math.round((qz.score / qz.questions.length) * 100);
      return `
        <section class="tala-section-panel tala-quiz-card" style="text-align:center">
          <span class="tala-badge ${pct >= 80 ? "beginner" : pct >= 50 ? "intermediate" : "advanced"}">Quiz Complete</span>
          <h2 style="font-size:2rem;margin:10px 0">${qz.score} / ${qz.questions.length} (${pct}%)</h2>
          <p style="color:var(--ink-soft);margin-bottom:18px">
            ${pct >= 80 ? "Excellent rhythmic command! Your ears and count are razor sharp." : pct >= 50 ? "Solid progress! Revisit the Practice Studio to strengthen tricky vibhags and khalis." : "Great first run — try listening to each tala in Horizontal and Circular view, then retake the quiz."}
          </p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
            <button type="button" class="tala-btn tala-btn-primary" id="qz-retry-btn">Try Another Quiz</button>
            <button type="button" class="tala-btn tala-btn-outline" data-view="library">Back to Library</button>
          </div>
        </section>`;
    }

    const q = qz.questions[qz.index];
    const tala = q.talaId ? TD.getTalaById(q.talaId) : null;
    return `
      <section class="tala-section-panel tala-quiz-card">
        <div class="tala-section-head" style="margin-bottom:10px">
          <span class="tala-badge intermediate">${esc(q.badge || "Question")}</span>
          <span style="font-size:.82rem;color:var(--ink-soft);font-weight:600">Question ${qz.index + 1} of ${qz.questions.length} · Score: ${qz.score}</span>
        </div>
        <h3 style="font-size:1.2rem;margin-bottom:12px">${esc(q.prompt)}</h3>

        ${q.type === "audio" && tala ? `
          <div style="margin-bottom:14px">
            <button type="button" class="tala-btn tala-btn-teal tala-btn-sm" data-quick-play="${esc(tala.id)}">
              ${ui.audioPlayingId === tala.id ? "■ Stop Audio" : "▶ Play Audio Demonstration"}
            </button>
          </div>` : ""}

        ${q.snippet ? `<div class="tala-theka-box" style="margin-bottom:14px;font-size:.9rem">${esc(q.snippet)}</div>` : ""}

        ${q.showCycle && tala ? `<div style="margin-bottom:14px">${renderHorizontalCycle(tala, -1, !qz.answered && q.cycleHideSigns)}</div>` : ""}

        <div class="tala-quiz-options">
          ${q.options.map((opt) => {
            let cls = "";
            if (qz.answered) {
              if (opt === q.answer) cls = "correct";
              else if (opt === qz.selectedOption) cls = "wrong";
            }
            return `<button type="button" class="tala-quiz-opt ${cls}" data-qz-opt="${esc(opt)}" ${qz.answered ? "disabled" : ""}>${esc(opt)}</button>`;
          }).join("")}
        </div>

        ${qz.answered ? `
          <div class="tala-quiz-feedback">
            <strong>${qz.selectedOption === q.answer ? "✓ Correct!" : `✕ Answer: ${esc(q.answer)}`}</strong><br>
            ${esc(q.explanation || "")}
          </div>
          <div style="display:flex;justify-content:flex-end">
            <button type="button" class="tala-btn tala-btn-primary" id="qz-next-btn">
              ${qz.index + 1 < qz.questions.length ? "Next Question →" : "View Final Score"}
            </button>
          </div>` : ""}
      </section>`;
  }

  // ---- Educator / Admin Content Manager ----
  function renderManageView() {
    const all = TD.getAllTalas(true);
    const featuredId = TD.getFeaturedId();
    const editing = ui.editingId ? TD.getTalaById(ui.editingId) : null;
    const customQs = TD.Progress.getCustomQuizzes();

    return `
      <section class="tala-section-panel">
        <div class="tala-section-head">
          <div>
            <h2>Library Content Manager (Educator Mode)</h2>
            <p style="font-size:.82rem;color:var(--ink-soft)">Add or edit talas, configure Featured Tala of the Week, archive entries, and add custom quiz questions. Changes persist locally in this browser (no server auth is configured yet).</p>
          </div>
          <button type="button" class="tala-btn tala-btn-danger tala-btn-sm" id="adm-reset-btn">Reset Defaults</button>
        </div>

        <div class="tala-admin-grid">
          <form id="adm-tala-form" class="tala-section-panel" style="margin-bottom:0;background:var(--cream)">
            <h3 style="margin-bottom:12px">${editing ? `Edit ${esc(editing.name)}` : "Add New Tala"}</h3>
            <div class="tala-form-row">
              <div class="tala-field">
                <label for="a-name">Tala Name *</label>
                <input type="text" id="a-name" required value="${editing ? esc(editing.name) : ""}" placeholder="e.g. Matta Taal">
              </div>
              <div class="tala-field">
                <label for="a-dev">Devanagari</label>
                <input type="text" id="a-dev" value="${editing ? esc(editing.devanagari) : ""}" placeholder="e.g. मत्तताल">
              </div>
            </div>
            <div class="tala-form-row" style="margin-top:10px">
              <div class="tala-field">
                <label for="a-tradition">Tradition</label>
                <select id="a-tradition">
                  <option value="Hindustani" ${!editing || editing.tradition === "Hindustani" ? "selected" : ""}>Hindustani</option>
                  <option value="Carnatic" ${editing && editing.tradition === "Carnatic" ? "selected" : ""}>Carnatic</option>
                </select>
              </div>
              <div class="tala-field">
                <label for="a-diff">Difficulty</label>
                <select id="a-diff">
                  <option value="Beginner" ${editing && editing.difficulty === "Beginner" ? "selected" : ""}>Beginner</option>
                  <option value="Intermediate" ${!editing || editing.difficulty === "Intermediate" ? "selected" : ""}>Intermediate</option>
                  <option value="Advanced" ${editing && editing.difficulty === "Advanced" ? "selected" : ""}>Advanced</option>
                </select>
              </div>
            </div>
            <div class="tala-form-row" style="margin-top:10px">
              <div class="tala-field">
                <label for="a-matras">Total Matras *</label>
                <input type="number" id="a-matras" min="3" max="32" required value="${editing ? editing.matras : 8}">
              </div>
              <div class="tala-field">
                <label for="a-struct">Vibhag Structure * (e.g. 4+4)</label>
                <input type="text" id="a-struct" required value="${editing ? esc(editing.structure) : "4+4"}">
              </div>
            </div>
            <div class="tala-form-row" style="margin-top:10px">
              <div class="tala-field">
                <label for="a-talis">Tali Matras (comma-sep)</label>
                <input type="text" id="a-talis" value="${editing ? editing.talis.join(",") : "1"}">
              </div>
              <div class="tala-field">
                <label for="a-khalis">Khali Matras (comma-sep)</label>
                <input type="text" id="a-khalis" value="${editing ? editing.khalis.join(",") : "5"}">
              </div>
            </div>
            <div class="tala-field" style="margin-top:10px">
              <label for="a-theka">Basic Theka Bols * (separate vibhags with |)</label>
              <input type="text" id="a-theka" required value="${editing ? esc(TD.getBasicThekaString(editing)) : ""}" placeholder="Dha Ge Na Ti | Na Ka Dhi Na">
            </div>
            <div class="tala-field" style="margin-top:10px">
              <label for="a-summary">Summary *</label>
              <textarea id="a-summary" rows="2" required>${editing ? esc(editing.summary) : ""}</textarea>
            </div>
            <div class="tala-field" style="margin-top:10px">
              <label for="a-history">Historical Background</label>
              <textarea id="a-history" rows="2">${editing ? esc(editing.history) : ""}</textarea>
            </div>
            <div style="display:flex;gap:8px;margin-top:14px">
              <button type="submit" class="tala-btn tala-btn-primary">${editing ? "Save Changes" : "Add Tala"}</button>
              ${editing ? `<button type="button" class="tala-btn tala-btn-outline" id="adm-cancel-edit">Cancel</button>` : ""}
            </div>
          </form>

          <div>
            <div class="tala-field" style="margin-bottom:14px">
              <label for="adm-featured-sel">Featured Tala of the Week</label>
              <select id="adm-featured-sel">
                ${all.filter((t) => !t.archived).map((t) => `<option value="${esc(t.id)}" ${t.id === featuredId ? "selected" : ""}>${esc(t.name)}</option>`).join("")}
              </select>
            </div>

            <h3 style="font-size:1.05rem;margin-bottom:8px">Manage Talas (${all.length})</h3>
            <div class="tala-admin-list" style="max-height:360px;overflow-y:auto">
              ${all.map((t) => `
                <div class="tala-admin-item ${t.archived ? "is-archived" : ""}">
                  <div>
                    <strong>${esc(t.name)}</strong>
                    <div style="font-size:.73rem;color:var(--ink-faint)">${t.matras} matras · ${esc(t.structure)} ${t.archived ? "· Archived" : ""}</div>
                  </div>
                  <div style="display:flex;gap:6px">
                    <button type="button" class="tala-btn tala-btn-outline tala-btn-sm" data-adm-edit="${esc(t.id)}">Edit</button>
                    <button type="button" class="tala-btn tala-btn-outline tala-btn-sm" data-adm-archive="${esc(t.id)}">${t.archived ? "Restore" : "Archive"}</button>
                  </div>
                </div>`).join("")}
            </div>
          </div>
        </div>

        <hr style="border:none;border-top:1px solid var(--border);margin:22px 0">
        <h3 style="margin-bottom:10px">Custom Quiz Questions (${customQs.length})</h3>
        <form id="adm-quiz-form" class="tala-form-row" style="margin-bottom:12px">
          <div class="tala-field"><label for="aq-prompt">Question Prompt *</label><input id="aq-prompt" required placeholder="Which tala begins with Khali on Sam?"></div>
          <div class="tala-field"><label for="aq-answer">Correct Answer *</label><input id="aq-answer" required placeholder="Rupak"></div>
          <div class="tala-field"><label for="aq-opts">Distractors (comma-sep) *</label><input id="aq-opts" required placeholder="Dadra,Keherwa,Jhaptaal"></div>
          <div class="tala-field" style="display:flex;align-items:flex-end"><button type="submit" class="tala-btn tala-btn-teal">Add Question</button></div>
        </form>
        ${customQs.length ? `
          <div class="tala-admin-list">
            ${customQs.map((q, idx) => `
              <div class="tala-admin-item">
                <span><strong>${esc(q.prompt)}</strong> → ${esc(q.answer)}</span>
                <button type="button" class="tala-btn tala-btn-danger tala-btn-sm" data-del-q="${idx}">Remove</button>
              </div>`).join("")}
          </div>` : `<p style="font-size:.82rem;color:var(--ink-faint)">No custom questions added yet.</p>`}

        <hr style="border:none;border-top:1px solid var(--border);margin:22px 0">
        <h3 style="margin-bottom:6px">Custom Authentic Tabla Samples</h3>
        <p style="font-size:.82rem;color:var(--ink-soft);margin-bottom:12px">
          Active base library: <strong>Recorded 44.1 kHz / 16-bit tabla strokes (Naad, MIT)</strong>. Upload your own studio WAV/MP3 recording for any bol (e.g. <code>Dha</code>, <code>Dhin</code>, <code>Na</code>, <code>Tin</code>, <code>Ta</code>, <code>Tete</code>) to override it in this session.
        </p>
        <form id="adm-sample-form" class="tala-form-row">
          <div class="tala-field">
            <label for="as-bol">Bol Name *</label>
            <input id="as-bol" required placeholder="e.g. Tete or Dha">
          </div>
          <div class="tala-field">
            <label for="as-file">Audio File (WAV / MP3) *</label>
            <input id="as-file" type="file" accept="audio/*" required>
          </div>
          <div class="tala-field">
            <button type="submit" class="tala-btn tala-btn-teal">Load Bol Sample</button>
          </div>
        </form>
      </section>`;
  }

  // ---- Main Render & Event Wiring ----
  function render() {
    const mount = document.getElementById("tala-library-app");
    if (!mount) return;

    let body = "";
    if (ui.view === "library") body = renderLibraryView(false);
    else if (ui.view === "bookmarked") body = renderLibraryView(true);
    else if (ui.view === "detail") {
      const t = TD.getTalaById(ui.selectedTalaId);
      body = t ? renderDetailView(t) : renderLibraryView(false);
    } else if (ui.view === "studio") body = renderStudioView();
    else if (ui.view === "quiz") body = renderQuizView();
    else if (ui.view === "manage") body = renderManageView();

    mount.innerHTML = renderTopHeader() + body;
    bindEvents(mount);
  }

  function highlightActiveBeat(containerSelector, tala, matraNum, vizMode) {
    const el = document.querySelector(containerSelector);
    if (!el) return;
    if (vizMode === "circular") {
      el.innerHTML = renderCircularCycle(tala, matraNum);
    } else {
      el.querySelectorAll(".tala-matra-cell").forEach((cell) => {
        cell.classList.toggle("is-active", Number(cell.dataset.matraNum) === Number(matraNum));
      });
    }
  }

  function openDetail(id) {
    stopAllAudio();
    const tala = TD.getTalaById(id);
    if (!tala) return;
    ui.selectedTalaId = id;
    ui.view = "detail";
    ui.activeVariationId = (tala.variations && tala.variations[0] && tala.variations[0].id) || "basic";
    ui.activeEduTab = "history";
    TD.Progress.recordVisit(id);
    try { history.pushState({ tala: id }, tala.name + " — Tala Library", "?tala=" + encodeURIComponent(id)); } catch (e) {}
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bindEvents(rootEl) {
    // Top view tabs
    rootEl.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAllAudio();
        ui.view = btn.dataset.view;
        if (ui.view === "library") {
          try { history.pushState({}, "Tala Library", window.location.pathname); } catch (e) {}
        }
        render();
      });
    });

    // Filters
    const filterMap = [
      ["#f-difficulty", "difficulty"],
      ["#f-matras", "matras"],
      ["#f-vibhags", "vibhags"],
      ["#f-tradition", "tradition"],
      ["#f-popularity", "popularity"],
      ["#f-sort", "sort"]
    ];
    filterMap.forEach(([sel, key]) => {
      const el = rootEl.querySelector(sel);
      if (el) el.addEventListener("change", () => { ui.filters[key] = el.value; render(); });
    });
    const audioChk = rootEl.querySelector("#f-audio");
    if (audioChk) audioChk.addEventListener("change", () => { ui.filters.audioOnly = audioChk.checked; render(); });
    const resetBtn = rootEl.querySelector("#f-reset");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      ui.filters = { difficulty: "All", matras: "All", vibhags: "All", tradition: "All", popularity: "All", audioOnly: false, sort: "popular" };
      render();
    });

    // Explore tala buttons
    rootEl.querySelectorAll("[data-explore]").forEach((btn) => {
      btn.addEventListener("click", () => openDetail(btn.dataset.explore));
    });

    // Open in Studio
    rootEl.querySelectorAll("[data-open-studio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAllAudio();
        const t = TD.getTalaById(btn.dataset.openStudio);
        if (t) {
          ui.studio.talaId = t.id;
          ui.studio.bpm = t.defaultBpm || 96;
          ui.studio.factor = 1;
          ui.studio.laya = ui.studio.bpm < 70 ? "vilambit" : ui.studio.bpm > 130 ? "drut" : "madhya";
        }
        ui.view = "studio";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Bookmarks & Completed
    rootEl.querySelectorAll("[data-bookmark]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const added = TD.Progress.toggleBookmark(btn.dataset.bookmark);
        showToast(added ? "Added to Bookmarks" : "Removed from Bookmarks");
        render();
      });
    });
    rootEl.querySelectorAll("[data-complete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const done = TD.Progress.toggleCompleted(btn.dataset.complete);
        showToast(done ? "Marked as learned!" : "Removed from learned list");
        render();
      });
    });

    // Quick audio preview (cards / featured / quiz)
    rootEl.querySelectorAll("[data-quick-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.quickPlay;
        if (ui.audioPlayingId === id && TA.isPlaying()) {
          stopAllAudio();
          render();
          return;
        }
        stopAllAudio();
        const tala = TD.getTalaById(id);
        if (!tala) return;
        ui.audioPlayingId = id;
        TA.start({
          tala,
          matras: TD.getMatras(tala),
          bpm: tala.defaultBpm || 96,
          speed: 1,
          factor: 1,
          loop: true,
          metronome: false,
          drone: false,
          mode: "listen",
          onStep: () => {},
          onState: (st) => {
            if (!st.playing && ui.audioPlayingId === id) {
              ui.audioPlayingId = null;
            }
          }
        });
        render();
      });
    });

    // Click individual matra bol
    rootEl.addEventListener("click", (e) => {
      const node = e.target.closest("[data-play-bol]");
      if (node) {
        TA.playSingleBol(node.dataset.playBol, node.dataset.playRole, 0.45);
      }
    });

    // Detail view controls
    if (ui.view === "detail") {
      const tala = TD.getTalaById(ui.selectedTalaId);
      rootEl.querySelectorAll("[data-viz]").forEach((btn) => {
        btn.addEventListener("click", () => { ui.vizMode = btn.dataset.viz; render(); });
      });
      rootEl.querySelectorAll("[data-var]").forEach((btn) => {
        btn.addEventListener("click", () => { ui.activeVariationId = btn.dataset.var; render(); });
      });
      rootEl.querySelectorAll("[data-edu]").forEach((btn) => {
        btn.addEventListener("click", () => { ui.activeEduTab = btn.dataset.edu; render(); });
      });

      const playBtn = rootEl.querySelector("#detail-play-btn");
      const stopBtn = rootEl.querySelector("#detail-stop-btn");
      const restartBtn = rootEl.querySelector("#detail-restart-btn");
      const layaSel = rootEl.querySelector("#detail-laya-sel");
      const bpmNum = rootEl.querySelector("#detail-bpm-num");
      const volRange = rootEl.querySelector("#detail-vol-range");
      const loopChk = rootEl.querySelector("#detail-loop-chk");
      const droneChk = rootEl.querySelector("#detail-drone-chk");
      const statusEl = rootEl.querySelector("#detail-audio-status");

      function getDetailBpm() {
        const val = bpmNum ? Number(bpmNum.value) : (tala.defaultBpm || 96);
        return Math.max(30, Math.min(180, val || 96));
      }

      function startDetailPlayback() {
        const activeVar = (tala.variations || []).find((v) => v.id === ui.activeVariationId);
        const factor = activeVar ? Math.max(1, Number(activeVar.factor || 1)) : 1;
        ui.audioPlayingId = tala.id;
        TA.start({
          tala,
          matras: TD.getMatras(tala),
          bpm: getDetailBpm(),
          speed: 1,
          factor,
          loop: loopChk ? loopChk.checked : true,
          metronome: false,
          drone: droneChk ? droneChk.checked : false,
          volume: volRange ? Number(volRange.value) : 0.85,
          mode: "listen",
          onStep: (m, bolItem) => {
            highlightActiveBeat("#detail-cycle-mount", tala, m.num, ui.vizMode);
            if (statusEl) statusEl.textContent = `Matra ${m.num}/${tala.matras} · ${bolItem.bol} (${m.vibhagLabel})`;
          },
          onState: (st) => {
            if (playBtn) playBtn.textContent = st.playing ? "⏸ Pause" : (st.paused ? "▶ Resume" : "▶ Play Demonstration");
            if (!st.playing && !st.paused) {
              ui.audioPlayingId = null;
              highlightActiveBeat("#detail-cycle-mount", tala, -1, ui.vizMode);
              if (statusEl) statusEl.textContent = `${getDetailBpm()} BPM · Recorded Tabla (Naad, MIT)`;
            }
          }
        });
      }

      if (playBtn && tala) {
        playBtn.addEventListener("click", () => {
          if (TA.isPlaying()) TA.pause();
          else startDetailPlayback();
        });
      }
      if (stopBtn && tala) {
        stopBtn.addEventListener("click", () => stopAllAudio());
      }
      if (restartBtn && tala) {
        restartBtn.addEventListener("click", () => { stopAllAudio(); startDetailPlayback(); });
      }
      if (layaSel && bpmNum) {
        layaSel.addEventListener("change", () => {
          const presets = { vilambit: 56, madhya: tala.defaultBpm || 96, drut: 148 };
          bpmNum.value = presets[layaSel.value] || 96;
          TA.update({ bpm: getDetailBpm() });
        });
      }
      if (bpmNum) bpmNum.addEventListener("change", () => TA.update({ bpm: getDetailBpm() }));
      if (volRange) volRange.addEventListener("input", () => TA.update({ volume: Number(volRange.value) }));
      if (loopChk) loopChk.addEventListener("change", () => TA.update({ loop: loopChk.checked }));
      if (droneChk) droneChk.addEventListener("change", () => TA.update({ drone: droneChk.checked }));
    }

    // Practice Studio controls
    if (ui.view === "studio") {
      const tala = TD.getTalaById(ui.studio.talaId);
      const stTala = rootEl.querySelector("#st-tala");
      const bpmRange = rootEl.querySelector("#st-bpm-range");
      const bpmNum = rootEl.querySelector("#st-bpm-num");
      const bpmVal = rootEl.querySelector("#st-bpm-val");
      const startBtn = rootEl.querySelector("#st-start-btn");
      const resetBtn = rootEl.querySelector("#st-reset-btn");
      const logBtn = rootEl.querySelector("#st-log-btn");
      const cueText = rootEl.querySelector("#st-cue-text");
      const cueBadge = rootEl.querySelector("#st-cue-badge");

      if (stTala) stTala.addEventListener("change", () => {
        stopAllAudio();
        const nt = TD.getTalaById(stTala.value);
        ui.studio.talaId = stTala.value;
        if (nt) ui.studio.bpm = nt.defaultBpm || 96;
        render();
      });

      function setBpm(v) {
        const clamped = Math.max(30, Math.min(180, Number(v) || 96));
        ui.studio.bpm = clamped;
        if (bpmRange) bpmRange.value = clamped;
        if (bpmNum) bpmNum.value = clamped;
        if (bpmVal) bpmVal.textContent = clamped;
        TA.update({ bpm: clamped });
      }
      if (bpmRange) bpmRange.addEventListener("input", () => setBpm(bpmRange.value));
      if (bpmNum) bpmNum.addEventListener("change", () => setBpm(bpmNum.value));

      rootEl.querySelectorAll("[data-laya]").forEach((b) => {
        b.addEventListener("click", () => {
          ui.studio.laya = b.dataset.laya;
          const map = { vilambit: 56, madhya: 96, drut: 148 };
          setBpm(map[ui.studio.laya] || 96);
          rootEl.querySelectorAll("[data-laya]").forEach((x) => x.classList.toggle("active", x === b));
        });
      });
      rootEl.querySelectorAll("[data-factor]").forEach((b) => {
        b.addEventListener("click", () => {
          ui.studio.factor = Number(b.dataset.factor);
          TA.update({ factor: ui.studio.factor });
          rootEl.querySelectorAll("[data-factor]").forEach((x) => x.classList.toggle("active", x === b));
        });
      });
      rootEl.querySelectorAll("[data-mode]").forEach((b) => {
        b.addEventListener("click", () => {
          ui.studio.mode = b.dataset.mode;
          TA.update({ mode: ui.studio.mode });
          if (cueBadge) cueBadge.textContent = ui.studio.mode.toUpperCase();
          rootEl.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("active", x === b));
        });
      });
      rootEl.querySelectorAll("[data-st-viz]").forEach((b) => {
        b.addEventListener("click", () => {
          ui.studio.vizMode = b.dataset.stViz;
          const mountEl = document.querySelector("#studio-cycle-mount");
          if (mountEl && tala) {
            mountEl.innerHTML = ui.studio.vizMode === "circular"
              ? renderCircularCycle(tala, ui.studio.activeMatra)
              : renderHorizontalCycle(tala, ui.studio.activeMatra);
          }
          rootEl.querySelectorAll("[data-st-viz]").forEach((x) => x.classList.toggle("active", x === b));
        });
      });

      const spSel = rootEl.querySelector("#st-speed");
      if (spSel) spSel.addEventListener("change", () => { ui.studio.speed = Number(spSel.value); TA.update({ speed: ui.studio.speed }); });
      const stLoop = rootEl.querySelector("#st-loop");
      if (stLoop) stLoop.addEventListener("change", () => { ui.studio.loop = stLoop.checked; TA.update({ loop: ui.studio.loop }); });
      const stMetro = rootEl.querySelector("#st-metro");
      if (stMetro) stMetro.addEventListener("change", () => { ui.studio.metronome = stMetro.checked; TA.update({ metronome: ui.studio.metronome }); });
      const stDrone = rootEl.querySelector("#st-drone");
      if (stDrone) stDrone.addEventListener("change", () => { ui.studio.drone = stDrone.checked; TA.update({ drone: ui.studio.drone }); });

      if (startBtn && tala) {
        startBtn.addEventListener("click", () => {
          if (TA.isPlaying()) {
            TA.pause();
            startBtn.textContent = "▶ Resume";
          } else {
            TA.start({
              tala,
              matras: TD.getMatras(tala),
              bpm: ui.studio.bpm,
              speed: ui.studio.speed,
              factor: ui.studio.factor,
              loop: ui.studio.loop,
              metronome: ui.studio.metronome,
              drone: ui.studio.drone,
              mode: ui.studio.mode,
              onStep: (m, bolItem) => {
                ui.studio.activeMatra = m.num;
                highlightActiveBeat("#studio-cycle-mount", tala, m.num, ui.studio.vizMode);
                if (cueText) cueText.textContent = `Matra ${m.num}: ${bolItem.bol} (${bolItem.devBol})`;
                if (cueBadge) {
                  cueBadge.className = "cue-badge " + (m.isSam ? "sam" : m.isKhali ? "khali" : m.isTali ? "tali" : "");
                  cueBadge.textContent = m.isSam && m.isKhali ? "SAM / WAVE (0)" : m.isSam ? "SAM · CLAP (X)" : m.isKhali ? "KHALI · WAVE (0)" : m.isTali ? "TALI · CLAP" : m.vibhagLabel;
                }
              },
              onState: (st) => {
                if (startBtn) startBtn.textContent = st.playing ? "⏸ Pause" : (st.paused ? "▶ Resume" : "▶ Start Practice");
              }
            });
          }
        });
      }
      if (resetBtn && tala) {
        resetBtn.addEventListener("click", () => {
          stopAllAudio();
          highlightActiveBeat("#studio-cycle-mount", tala, -1, ui.studio.vizMode);
          if (cueText) cueText.textContent = "Ready — press Start Practice";
          if (cueBadge) { cueBadge.className = "cue-badge"; cueBadge.textContent = ui.studio.mode.toUpperCase(); }
          if (startBtn) startBtn.textContent = "▶ Start Practice";
        });
      }
      if (logBtn && tala) {
        logBtn.addEventListener("click", () => {
          TD.Progress.recordPractice(tala.id, ui.studio.bpm, TA.getElapsedSeconds() || 60, ui.studio.mode);
          showToast(`Logged ${tala.name} practice session (${ui.studio.bpm} BPM)`);
        });
      }
    }

    // Quiz controls
    if (ui.view === "quiz") {
      const startBtn = rootEl.querySelector("#qz-start-btn");
      if (startBtn) startBtn.addEventListener("click", () => {
        const diff = rootEl.querySelector("#qz-diff").value;
        const cnt = Number(rootEl.querySelector("#qz-count").value);
        ui.quiz = {
          difficulty: diff,
          count: cnt,
          active: true,
          done: false,
          questions: TD.generateQuizQuestions(diff, cnt),
          index: 0,
          score: 0,
          answered: false,
          selectedOption: null
        };
        render();
      });

      rootEl.querySelectorAll("[data-qz-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (ui.quiz.answered) return;
          stopAllAudio();
          const chosen = btn.dataset.qzOpt;
          const q = ui.quiz.questions[ui.quiz.index];
          ui.quiz.answered = true;
          ui.quiz.selectedOption = chosen;
          if (chosen === q.answer) ui.quiz.score += 1;
          render();
        });
      });

      const nextBtn = rootEl.querySelector("#qz-next-btn");
      if (nextBtn) nextBtn.addEventListener("click", () => {
        stopAllAudio();
        if (ui.quiz.index + 1 < ui.quiz.questions.length) {
          ui.quiz.index += 1;
          ui.quiz.answered = false;
          ui.quiz.selectedOption = null;
        } else {
          ui.quiz.done = true;
          ui.quiz.active = false;
          TD.Progress.recordQuiz(ui.quiz.score, ui.quiz.questions.length, ui.quiz.difficulty);
        }
        render();
      });

      const retryBtn = rootEl.querySelector("#qz-retry-btn");
      if (retryBtn) retryBtn.addEventListener("click", () => {
        ui.quiz.active = false;
        ui.quiz.done = false;
        render();
      });
    }

    // Educator / Admin Manager controls
    if (ui.view === "manage") {
      const featSel = rootEl.querySelector("#adm-featured-sel");
      if (featSel) featSel.addEventListener("change", () => {
        TD.setFeaturedId(featSel.value);
        showToast("Updated Featured Tala of the Week");
      });

      rootEl.querySelectorAll("[data-adm-edit]").forEach((b) => {
        b.addEventListener("click", () => { ui.editingId = b.dataset.admEdit; render(); });
      });
      const cancelBtn = rootEl.querySelector("#adm-cancel-edit");
      if (cancelBtn) cancelBtn.addEventListener("click", () => { ui.editingId = null; render(); });

      rootEl.querySelectorAll("[data-adm-archive]").forEach((b) => {
        b.addEventListener("click", () => {
          const t = TD.getTalaById(b.dataset.admArchive);
          if (!t) return;
          TD.setArchived(t.id, !t.archived);
          showToast(t.archived ? `${t.name} restored` : `${t.name} archived`);
          render();
        });
      });

      const resetBtn = rootEl.querySelector("#adm-reset-btn");
      if (resetBtn) resetBtn.addEventListener("click", () => {
        if (confirm("Reset all custom talas, edits, archived items, and custom quizzes back to defaults?")) {
          TD.resetLibraryData();
          ui.editingId = null;
          showToast("Library reset to defaults");
          render();
        }
      });

      const form = rootEl.querySelector("#adm-tala-form");
      if (form) form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = rootEl.querySelector("#a-name").value.trim();
        const matras = Number(rootEl.querySelector("#a-matras").value);
        const structStr = rootEl.querySelector("#a-struct").value.trim();
        const sizes = structStr.split("+").map((s) => Number(s.trim())).filter((n) => n > 0);
        const sumSizes = sizes.reduce((a, b) => a + b, 0);
        if (sumSizes !== matras) {
          showToast(`Validation error: vibhags (${structStr} = ${sumSizes}) must equal ${matras} matras.`);
          return;
        }
        const thekaParts = rootEl.querySelector("#a-theka").value.split("|").map((p) => p.trim().split(/\s+/).filter(Boolean));
        if (thekaParts.length !== sizes.length) {
          showToast(`Validation error: expected ${sizes.length} vibhag groups separated by |.`);
          return;
        }
        const talis = rootEl.querySelector("#a-talis").value.split(",").map((n) => Number(n.trim())).filter((n) => n > 0);
        const khalis = rootEl.querySelector("#a-khalis").value.split(",").map((n) => Number(n.trim())).filter((n) => n > 0);
        let start = 1;
        const vibhags = sizes.map((cnt, idx) => {
          const s = start;
          start += cnt;
          const isSam = s === 1;
          const isKhali = khalis.includes(s);
          const sign = isSam && isKhali ? "X/0" : isSam ? "X" : isKhali ? "0" : String(talis.indexOf(s) + 1 || idx + 1);
          const label = isSam && isKhali ? "Sam / Khali" : isSam ? "Sam" : isKhali ? "Khali" : `Tali ${idx + 1}`;
          return { index: idx + 1, label, sign, start: s, count: cnt, bols: thekaParts[idx], devBols: thekaParts[idx] };
        });

        const existing = ui.editingId ? TD.getTalaById(ui.editingId) : null;
        const id = existing ? existing.id : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const newTala = Object.assign({
          id,
          altNames: "",
          category: "Custom",
          popularity: 70,
          added: new Date().toISOString().slice(0, 10),
          hasAudio: true,
          accent: "teal",
          sam: 1,
          defaultBpm: 92,
          layaRange: { vilambit: "45–70", madhya: "80–120", drut: "130–170" },
          significance: "Added via Swaradhyayan Content Manager.",
          applications: ["Classical practice"],
          characteristics: `${matras} matras organized in ${structStr}.`,
          taliKhaliNote: `Talis on ${talis.join(", ") || "none"}; Khalis on ${khalis.join(", ") || "none"}.`,
          mistakes: "Practice slowly first to internalize each vibhag transition.",
          practiceTips: "Use the Practice Studio to loop the cycle at 60–80 BPM before accelerating.",
          concepts: ["Avartan", "Matra", "Vibhag"],
          variations: [{ id: "basic", name: "Basic Theka", factor: 1, verified: true, text: rootEl.querySelector("#a-theka").value.trim() }]
        }, existing || {}, {
          name,
          devanagari: rootEl.querySelector("#a-dev").value.trim() || name,
          tradition: rootEl.querySelector("#a-tradition").value,
          difficulty: rootEl.querySelector("#a-diff").value,
          matras,
          vibhagCount: sizes.length,
          structure: structStr,
          talis,
          khalis,
          vibhags,
          summary: rootEl.querySelector("#a-summary").value.trim(),
          history: rootEl.querySelector("#a-history").value.trim() || "Documented in the Swaradhyayan library."
        });

        TD.saveCustomTala(newTala);
        ui.editingId = null;
        showToast(existing ? `Saved changes to ${name}` : `Added ${name} to Tala Library`);
        render();
      });

      const qForm = rootEl.querySelector("#adm-quiz-form");
      if (qForm) qForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const prompt = rootEl.querySelector("#aq-prompt").value.trim();
        const answer = rootEl.querySelector("#aq-answer").value.trim();
        const distractors = rootEl.querySelector("#aq-opts").value.split(",").map((s) => s.trim()).filter(Boolean);
        const options = [answer].concat(distractors.filter((d) => d !== answer)).slice(0, 4).sort(() => Math.random() - 0.5);
        TD.Progress.addCustomQuiz({ badge: "Educator Question", prompt, answer, options, explanation: `Correct answer: ${answer}.` });
        showToast("Custom quiz question added");
        render();
      });

      rootEl.querySelectorAll("[data-del-q]").forEach((b) => {
        b.addEventListener("click", () => {
          TD.Progress.deleteCustomQuiz(Number(b.dataset.delQ));
          showToast("Removed custom question");
          render();
        });
      });

      const sForm = rootEl.querySelector("#adm-sample-form");
      if (sForm) sForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const bol = rootEl.querySelector("#as-bol").value.trim();
        const fileInput = rootEl.querySelector("#as-file");
        const file = fileInput && fileInput.files && fileInput.files[0];
        if (!bol || !file) return;
        file.arrayBuffer()
          .then((ab) => TA.registerCustomSample(bol, ab))
          .then((res) => showToast(`Loaded custom sample for "${res.bol}" (${(res.duration * 1000).toFixed(0)} ms)`))
          .catch((err) => showToast("Could not decode audio: " + err.message));
      });
    }
  }

  // Handle browser Back/Forward
  window.addEventListener("popstate", () => {
    stopAllAudio();
    const params = new URLSearchParams(window.location.search);
    const id = params.get("tala");
    if (id && TD.getTalaById(id)) {
      ui.selectedTalaId = id;
      ui.view = "detail";
    } else {
      ui.view = "library";
    }
    render();
  });

  // Expose for instant global search navigation when already on tala-library.html
  window.openTalaFromSearch = openDetail;

  // Boot after site-shell injects main content
  document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const initialId = params.get("tala");
    const initialView = params.get("view");
    if (initialId && TD.getTalaById(initialId)) {
      ui.selectedTalaId = initialId;
      ui.view = "detail";
      TD.Progress.recordVisit(initialId);
    } else if (initialView === "studio" || initialView === "quiz" || initialView === "manage" || initialView === "bookmarked") {
      ui.view = initialView;
    }
    render();
  });
})();
