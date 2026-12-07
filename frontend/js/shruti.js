/* ============================================================
   Swaradhyayan — Shruti Interactive Module
   Provides 22 Shrutis reference, Web Audio microtone synthesis,
   and dynamic filter / search capabilities.
   ============================================================ */

const SHRUNTI_DATA = [
  {
    num: 1,
    name: "Tivra",
    hindi: "तीव्रा",
    swara: "Sa",
    swaraType: "Shuddha Sa (1st Shruti)",
    ratio: "256/243",
    ratioNum: 256 / 243,
    cents: 90,
    jati: "Dipta (Brilliant)",
    desc: "The initial microtonal lift rising from Nishad into Shadja.",
    ragas: "Bhairav, Marwa"
  },
  {
    num: 2,
    name: "Kumudvati",
    hindi: "कुमुद्वती",
    swara: "Sa",
    swaraType: "Shuddha Sa (2nd Shruti)",
    ratio: "16/15",
    ratioNum: 16 / 15,
    cents: 112,
    jati: "Ayata (Expansive)",
    desc: "Soft flowering microtone historically used in ancient grama shift.",
    ragas: "Kalyan"
  },
  {
    num: 3,
    name: "Manda",
    hindi: "मन्दा",
    swara: "Sa",
    swaraType: "Shuddha Sa (3rd Shruti)",
    ratio: "10/9",
    ratioNum: 10 / 9,
    cents: 182,
    jati: "Mridu (Gentle)",
    desc: "Meditative interval resting quietly below full resonance.",
    ragas: "Yaman"
  },
  {
    num: 4,
    name: "Chandovati",
    hindi: "छन्दोवती",
    swara: "Sa",
    swaraType: "Adhara Shadja (Sthira Sa)",
    ratio: "1/1",
    ratioNum: 1.0,
    cents: 0,
    jati: "Madhya (Centered)",
    desc: "The primordial grounding tonic (Adhara Shadja), constant and immovable.",
    ragas: "All Ragas"
  },
  {
    num: 5,
    name: "Dayavati",
    hindi: "दयावती",
    swara: "Re",
    swaraType: "Ati-Komal Rishabh",
    ratio: "256/243",
    ratioNum: 256 / 243,
    cents: 90,
    jati: "Karuna (Compassionate)",
    desc: "Ultra-low flattened Rishabh with deep devotional path.",
    ragas: "Bhairav, Todi, Marwa"
  },
  {
    num: 6,
    name: "Ranjani",
    hindi: "रञ्जनी",
    swara: "Re",
    swaraType: "Komal Rishabh",
    ratio: "16/15",
    ratioNum: 16 / 15,
    cents: 112,
    jati: "Madhya (Pleasing)",
    desc: "The standard pleasing Komal Rishabh of Bhairav & Asavari thaats.",
    ragas: "Bhairavi, Asavari"
  },
  {
    num: 7,
    name: "Raktika",
    hindi: "रक्तिका",
    swara: "Re",
    swaraType: "Shuddha Rishabh",
    ratio: "9/8",
    ratioNum: 9 / 8,
    cents: 204,
    jati: "Dipta (Bright)",
    desc: "Chatushruti Rishabh — resonant major second of Bilawal and Kalyan.",
    ragas: "Yaman, Bilawal, Khamaj"
  },
  {
    num: 8,
    name: "Raudri",
    hindi: "रौद्री",
    swara: "Ga",
    swaraType: "Ati-Komal Gandhar",
    ratio: "32/27",
    ratioNum: 32 / 27,
    cents: 294,
    jati: "Dipta (Intense)",
    desc: "The heavy, grave andolan Gandhar oscillating below standard minor third.",
    ragas: "Darbari Kanada, Miyan Malhar"
  },
  {
    num: 9,
    name: "Krodha",
    hindi: "क्रोधा",
    swara: "Ga",
    swaraType: "Shuddha Gandhar",
    ratio: "5/4",
    ratioNum: 5 / 4,
    cents: 386,
    jati: "Ayata (Resolute)",
    desc: "Pure harmonic major third — peaceful, radiant, and stable.",
    ragas: "Bhoopali, Yaman, Bihag"
  },
  {
    num: 10,
    name: "Vajrika",
    hindi: "वज्रिका",
    swara: "Ma",
    swaraType: "Laghu Madhyam",
    ratio: "81/64",
    ratioNum: 81 / 64,
    cents: 408,
    jati: "Dipta (Firm)",
    desc: "Initial thrust toward the pure fourth interval.",
    ragas: "Lalit"
  },
  {
    num: 11,
    name: "Prasarini",
    hindi: "प्रसारिणी",
    swara: "Ma",
    swaraType: "Shuddha Madhyam",
    ratio: "4/3",
    ratioNum: 4 / 3,
    cents: 498,
    jati: "Ayata (Expansive)",
    desc: "Consonant perfect fourth, the pivotal axis note of Hindustani melody.",
    ragas: "Bhairavi, Kafi, Malkauns"
  },
  {
    num: 12,
    name: "Priti",
    hindi: "प्रीति",
    swara: "Ma",
    swaraType: "Komal / Shuddha Ma+",
    ratio: "27/20",
    ratioNum: 27 / 20,
    cents: 520,
    jati: "Mridu (Loving)",
    desc: "Gentle tender transition between Shuddha and Teevra Madhyam.",
    ragas: "Lalit, Megh"
  },
  {
    num: 13,
    name: "Marjani",
    hindi: "मार्जनी",
    swara: "Ma",
    swaraType: "Teevra Madhyam",
    ratio: "45/32",
    ratioNum: 45 / 32,
    cents: 590,
    jati: "Madhya (Elevating)",
    desc: "Sharp, gleaming augmented fourth defining the Kalyan and Marwa families.",
    ragas: "Yaman, Puriya, Marwa, Todi"
  },
  {
    num: 14,
    name: "Kshiti",
    hindi: "क्षिति",
    swara: "Pa",
    swaraType: "Pramana Shruti Shift",
    ratio: "64/45",
    ratioNum: 64 / 45,
    cents: 610,
    jati: "Mridu (Earthy)",
    desc: "Bharata Muni's classic demonstration shruti separating the two ancient gramas.",
    ragas: "Ancient Gramas"
  },
  {
    num: 15,
    name: "Rakta",
    hindi: "रक्ता",
    swara: "Pa",
    swaraType: "Trishruti Pancham",
    ratio: "40/27",
    ratioNum: 40 / 27,
    cents: 680,
    jati: "Madhya (Passionate)",
    desc: "Reduced Pancham of the ancient Madhyama Grama.",
    ragas: "Madhyama Grama"
  },
  {
    num: 16,
    name: "Sandipini",
    hindi: "सन्दीपिनी",
    swara: "Pa",
    swaraType: "Chatushruti Pa Ascent",
    ratio: "147/98",
    ratioNum: 3 / 2 * 0.99,
    cents: 695,
    jati: "Ayata (Luminous)",
    desc: "Ascending approach that prepares for the immovable Pancham.",
    ragas: "Shree, Puriya Dhanashree"
  },
  {
    num: 17,
    name: "Alapini",
    hindi: "आलापिनी",
    swara: "Pa",
    swaraType: "Achala Pancham (Pa)",
    ratio: "3/2",
    ratioNum: 3 / 2,
    cents: 702,
    jati: "Karuna (Universal)",
    desc: "The immutable fifth — universal anchor and Samvadi to Shadja.",
    ragas: "All Ragas with Pa"
  },
  {
    num: 18,
    name: "Madanti",
    hindi: "मदन्ती",
    swara: "Dha",
    swaraType: "Ati-Komal Dhaivat",
    ratio: "128/81",
    ratioNum: 128 / 81,
    cents: 792,
    jati: "Karuna (Intoxicating)",
    desc: "Oscillating and deeply sombre Komal Dhaivat, hallmark of the Darbari anga.",
    ragas: "Darbari Kanada, Adana"
  },
  {
    num: 19,
    name: "Rohini",
    hindi: "रोहिणी",
    swara: "Dha",
    swaraType: "Komal Dhaivat",
    ratio: "8/5",
    ratioNum: 8 / 5,
    cents: 814,
    jati: "Ayata (Ascending)",
    desc: "Pure minor sixth found in Asavari, Bhairav, and Bhairavi.",
    ragas: "Bhairav, Asavari, Bhairavi"
  },
  {
    num: 20,
    name: "Ramya",
    hindi: "रम्या",
    swara: "Dha",
    swaraType: "Shuddha Dhaivat",
    ratio: "5/3",
    ratioNum: 5 / 3,
    cents: 884,
    jati: "Madhya (Delightful)",
    desc: "Chatushruti Dhaivat — clear, sunny major sixth.",
    ragas: "Yaman, Bilawal, Khamaj"
  },
  {
    num: 21,
    name: "Ugra",
    hindi: "उग्रा",
    swara: "Ni",
    swaraType: "Komal Nishad",
    ratio: "16/9",
    ratioNum: 16 / 9,
    cents: 996,
    jati: "Dipta (Impassioned)",
    desc: "Rich minor seventh — evocative and full of longing.",
    ragas: "Kafi, Bageshree, Jaijaiwanti"
  },
  {
    num: 22,
    name: "Kshobhini",
    hindi: "क्षोभिणी",
    swara: "Ni",
    swaraType: "Kakali / Shuddha Nishad",
    ratio: "15/8",
    ratioNum: 15 / 8,
    cents: 1088,
    jati: "Madhya (Stirring)",
    desc: "Intense leading note pulling with irresistible gravity into Tar Sa.",
    ragas: "Yaman, Bihag, Marwa"
  }
];

let audioCtx = null;
let droneOsc1 = null;
let droneOsc2 = null;
let droneGain = null;
let isDronePlaying = false;
let currentShrutiOsc = null;
let currentShrutiGain = null;
let activeShrutiBtn = null;
let realShrutiHandle = null;   // real harmonium note currently sounding
let realDroneHandle = null;    // real tanpura loop
let realTrainerHandles = [];   // simultaneous-compare notes
let realMaster = null;

if (window.RealSounds) RealSounds.preload(["harmonium", "drone"]);

function getRealOut() {
  const ctx = getAudioContext();
  if (!realMaster) {
    realMaster = ctx.createGain();
    realMaster.gain.value = 0.9;
    realMaster.connect(ctx.destination);
  }
  return realMaster;
}
function realReady(kind) { return !!(window.RealSounds && RealSounds.ready(kind)); }

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function getBaseFrequency() {
  const select = document.getElementById("shruti-base-pitch");
  return select ? parseFloat(select.value) : 254.3; // Default C# (Kali 1)
}

function playShrutiTone(shrutiObj, btn) {
  const ctx = getAudioContext();
  const baseFreq = getBaseFrequency();
  const freq = baseFreq * shrutiObj.ratioNum;

  // Stop previous tone
  stopShrutiTone();

  if (realReady("harmonium")) {
    realShrutiHandle = RealSounds.playNote(ctx, getRealOut(), "harmonium", freq, ctx.currentTime + 0.01, 3.3, { volume: 0.42 });
    activeShrutiBtn = btn;
    if (btn) {
      btn.classList.add("playing");
      btn.textContent = "■ Stop";
      btn.closest(".shruti-card")?.classList.add("playing");
    }
    const h = realShrutiHandle;
    setTimeout(() => { if (realShrutiHandle === h) stopShrutiTone(); }, 3500);
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  // Soft attack and decay envelope
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 0.08);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();

  currentShrutiOsc = osc;
  currentShrutiGain = gain;
  activeShrutiBtn = btn;

  if (btn) {
    btn.classList.add("playing");
    btn.textContent = "■ Stop";
    btn.closest(".shruti-card")?.classList.add("playing");
  }

  // Auto-stop after 3.5s
  setTimeout(() => {
    if (currentShrutiOsc === osc) {
      stopShrutiTone();
    }
  }, 3500);
}

function stopShrutiTone() {
  if (realShrutiHandle) { realShrutiHandle.stop(); realShrutiHandle = null; }
  if (currentShrutiOsc) {
    const ctx = getAudioContext();
    try {
      currentShrutiGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1);
      setTimeout(() => {
        try {
          currentShrutiOsc.stop();
          currentShrutiOsc.disconnect();
        } catch (e) {}
        currentShrutiOsc = null;
      }, 120);
    } catch (e) {
      currentShrutiOsc = null;
    }
  }
  if (activeShrutiBtn) {
    activeShrutiBtn.classList.remove("playing");
    activeShrutiBtn.textContent = "▶ Listen";
    activeShrutiBtn.closest(".shruti-card")?.classList.remove("playing");
    activeShrutiBtn = null;
  }
}

function toggleDrone() {
  const btn = document.getElementById("btn-drone-toggle");
  if (isDronePlaying) {
    stopDrone();
    if (btn) {
      btn.classList.remove("playing");
      btn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        Sa Drone: OFF
      `;
    }
  } else {
    startDrone();
    if (btn) {
      btn.classList.add("playing");
      btn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        Sa Drone: ON
      `;
    }
  }
}

function startDrone() {
  const ctx = getAudioContext();
  const baseFreq = getBaseFrequency();

  stopDrone();

  if (realReady("drone")) {
    realDroneHandle = RealSounds.startDrone(ctx, getRealOut(), baseFreq, 0.85);
    isDronePlaying = true;
    return;
  }

  droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
  droneGain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.5);

  // Fundamental Sa
  droneOsc1 = ctx.createOscillator();
  droneOsc1.type = "sine";
  droneOsc1.frequency.setValueAtTime(baseFreq, ctx.currentTime);

  // Lower Octave Sa (Mandra Sa)
  droneOsc2 = ctx.createOscillator();
  droneOsc2.type = "sine";
  droneOsc2.frequency.setValueAtTime(baseFreq / 2, ctx.currentTime);

  droneOsc1.connect(droneGain);
  droneOsc2.connect(droneGain);
  droneGain.connect(ctx.destination);

  droneOsc1.start();
  droneOsc2.start();
  isDronePlaying = true;
}

function stopDrone() {
  if (realDroneHandle) { realDroneHandle.stop(); realDroneHandle = null; }
  if (droneOsc1 || droneOsc2) {
    const ctx = getAudioContext();
    try {
      if (droneGain) {
        droneGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      }
      setTimeout(() => {
        try { if (droneOsc1) droneOsc1.stop(); } catch (e) {}
        try { if (droneOsc2) droneOsc2.stop(); } catch (e) {}
        droneOsc1 = null;
        droneOsc2 = null;
      }, 320);
    } catch (e) {
      droneOsc1 = null;
      droneOsc2 = null;
    }
  }
  isDronePlaying = false;
}

function renderShrutis(filterSwara = "all", searchQuery = "") {
  const grid = document.getElementById("shruti-grid");
  if (!grid) return;

  const query = searchQuery.trim().toLowerCase();

  const filtered = SHRUNTI_DATA.filter((s) => {
    const matchesSwara = filterSwara === "all" || s.swara.toLowerCase() === filterSwara.toLowerCase();
    const matchesQuery = !query ||
      s.name.toLowerCase().includes(query) ||
      s.hindi.includes(query) ||
      s.swara.toLowerCase().includes(query) ||
      s.swaraType.toLowerCase().includes(query) ||
      s.ragas.toLowerCase().includes(query) ||
      s.desc.toLowerCase().includes(query);
    return matchesSwara && matchesQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); color: var(--ink-soft)">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 6px;">No Shrutis match your search</p>
        <p style="font-size: 0.88rem; color: var(--ink-faint);">Try searching for a swara like "Sa", "Ga", or a raga like "Darbari" or "Yaman".</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map((s) => `
    <article class="shruti-card" data-swara="${s.swara}">
      <div class="shruti-card-head">
        <div>
          <span class="shruti-badge-num">#${s.num}</span>
          <span class="shruti-name-en">${s.name}</span>
          <span class="shruti-name-hi">${s.hindi}</span>
          <div class="shruti-swara-detail">${s.swaraType}</div>
        </div>
        <span class="shruti-swara-tag">${s.swara}</span>
      </div>

      <div class="shruti-ratios">
        <div class="shruti-ratio-item">
          <span class="shruti-ratio-lbl">Ratio</span>
          <span class="shruti-ratio-val">${s.ratio}</span>
        </div>
        <div class="shruti-ratio-item">
          <span class="shruti-ratio-lbl">Cents</span>
          <span class="shruti-ratio-val">${s.cents}¢</span>
        </div>
        <div class="shruti-ratio-item">
          <span class="shruti-ratio-lbl">Jati</span>
          <span class="shruti-ratio-val" style="font-size: 0.72rem; font-family: inherit;">${s.jati.split(" ")[0]}</span>
        </div>
      </div>

      <p class="shruti-desc">${s.desc}</p>
      <div style="font-size: 0.75rem; color: var(--ink-faint); margin-bottom: 8px;">
        <strong>Ragas:</strong> ${s.ragas}
      </div>

      <div class="shruti-card-foot">
        <span class="shruti-jati-tag">${s.jati}</span>
        <button class="btn-play-shruti" data-num="${s.num}">▶ Listen</button>
      </div>
    </article>
  `).join("");

  // Attach event listeners to newly rendered Listen buttons
  grid.querySelectorAll(".btn-play-shruti").forEach((btn) => {
    btn.addEventListener("click", () => {
      const num = parseInt(btn.dataset.num, 10);
      const item = SHRUNTI_DATA.find((x) => x.num === num);
      if (!item) return;

      if (btn.classList.contains("playing")) {
        stopShrutiTone();
      } else {
        playShrutiTone(item, btn);
      }
    });
  });
}

function initShrutiInteractive() {
  renderShrutis();

  // Swara chips click
  document.querySelectorAll(".swara-dist-chip").forEach((chip) => {
    chip.onclick = () => {
      document.querySelectorAll(".swara-dist-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const swara = chip.dataset.swara || "all";

      document.querySelectorAll(".filter-pill[data-swara]").forEach((pill) => {
        pill.classList.toggle("active", pill.dataset.swara === swara);
      });

      const searchInput = document.getElementById("shruti-search");
      renderShrutis(swara, searchInput ? searchInput.value : "");
    };
  });

  // Filter pills click
  document.querySelectorAll(".filter-pill[data-swara]").forEach((pill) => {
    pill.onclick = () => {
      document.querySelectorAll(".filter-pill[data-swara]").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const swara = pill.dataset.swara || "all";

      document.querySelectorAll(".swara-dist-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.swara === swara);
      });

      const searchInput = document.getElementById("shruti-search");
      renderShrutis(swara, searchInput ? searchInput.value : "");
    };
  });

  // Search input
  const searchInput = document.getElementById("shruti-search");
  if (searchInput) {
    searchInput.oninput = (e) => {
      const activePill = document.querySelector(".filter-pill.active[data-swara]");
      const swara = activePill ? activePill.dataset.swara : "all";
      renderShrutis(swara, e.target.value);
    };
  }

  // Drone toggle
  const droneBtn = document.getElementById("btn-drone-toggle");
  if (droneBtn) {
    droneBtn.onclick = toggleDrone;
  }

  // Pitch selector changes
  const pitchSel = document.getElementById("shruti-base-pitch");
  if (pitchSel) {
    pitchSel.onchange = () => {
      if (isDronePlaying) {
        startDrone();
      }
    };
  }

  // Attach listeners to any static Listen buttons (e.g. Listening page)
  document.querySelectorAll(".btn-play-shruti:not(#shruti-grid *)").forEach((btn) => {
    btn.onclick = () => {
      const num = parseInt(btn.dataset.num, 10);
      const item = SHRUNTI_DATA.find((x) => x.num === num);
      if (!item) return;

      if (btn.classList.contains("playing")) {
        stopShrutiTone();
      } else {
        playShrutiTone(item, btn);
      }
    };
  });

  // ---- Ear Trainer (Section 7) ----
  setupEarTrainer();

  // ---- Quiz (Section 8) ----
  setupQuiz();
}

window.initShrutiInteractive = initShrutiInteractive;
document.addEventListener("DOMContentLoaded", initShrutiInteractive);

/* ---- Ear Trainer (Section 7) ---- */
let trainerOsc1 = null;
let trainerOsc2 = null;
let trainerGain = null;

function setupEarTrainer() {
  const sel1 = document.getElementById("trainer-shruti-1");
  const sel2 = document.getElementById("trainer-shruti-2");
  const readout = document.getElementById("trainer-diff-readout");

  function updateDifference() {
    if (!sel1 || !sel2 || !readout) return;
    const s1 = SHRUNTI_DATA.find((x) => x.num === parseInt(sel1.value, 10));
    const s2 = SHRUNTI_DATA.find((x) => x.num === parseInt(sel2.value, 10));
    if (s1 && s2) {
      const diff = Math.abs(s2.cents - s1.cents);
      readout.textContent = `Interval difference: ${diff} cents (${diff === 22 ? "Pramana Shruti" : diff < 100 ? "Microtonal interval" : "Expanded interval"})`;
    }
  }

  if (sel1 && sel2) {
    sel1.addEventListener("change", updateDifference);
    sel2.addEventListener("change", updateDifference);
    updateDifference();

    // Setup preset chips
    document.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const v1 = chip.dataset.s1;
        const v2 = chip.dataset.s2;
        if (v1 && sel1) sel1.value = v1;
        if (v2 && sel2) sel2.value = v2;
        updateDifference();
      });
    });
  }

  const btnSeq = document.getElementById("btn-play-compare-seq");
  const btnSim = document.getElementById("btn-play-compare-sim");
  const btnStop = document.getElementById("btn-stop-compare");

  if (btnSeq) {
    btnSeq.addEventListener("click", () => {
      stopTrainerTones();
      const s1 = SHRUNTI_DATA.find((x) => x.num === parseInt(sel1.value, 10));
      const s2 = SHRUNTI_DATA.find((x) => x.num === parseInt(sel2.value, 10));
      if (!s1 || !s2) return;

      const ctx = getAudioContext();
      const baseFreq = getBaseFrequency();

      if (realReady("harmonium")) {
        const t0 = ctx.currentTime + 0.02;
        const out = getRealOut();
        realTrainerHandles.push(RealSounds.playNote(ctx, out, "harmonium", baseFreq * s1.ratioNum, t0, 1.3, { volume: 0.42 }));
        realTrainerHandles.push(RealSounds.playNote(ctx, out, "harmonium", baseFreq * s2.ratioNum, t0 + 1.5, 1.3, { volume: 0.42 }));
        return;
      }

      // Play first note
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * s1.ratioNum, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.45);

      // Play second note after 1.5s
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(baseFreq * s2.ratioNum, ctx.currentTime);
        gain2.gain.setValueAtTime(0.001, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 1.45);
      }, 1500);
    });
  }

  if (btnSim) {
    btnSim.addEventListener("click", () => {
      stopTrainerTones();
      const s1 = SHRUNTI_DATA.find((x) => x.num === parseInt(sel1.value, 10));
      const s2 = SHRUNTI_DATA.find((x) => x.num === parseInt(sel2.value, 10));
      if (!s1 || !s2) return;

      const ctx = getAudioContext();
      const baseFreq = getBaseFrequency();

      if (realReady("harmonium")) {
        const t0 = ctx.currentTime + 0.02;
        const out = getRealOut();
        realTrainerHandles.push(RealSounds.playNote(ctx, out, "harmonium", baseFreq * s1.ratioNum, t0, 3.2, { volume: 0.34 }));
        realTrainerHandles.push(RealSounds.playNote(ctx, out, "harmonium", baseFreq * s2.ratioNum, t0, 3.2, { volume: 0.34 }));
        return;
      }

      trainerGain = ctx.createGain();
      trainerGain.gain.setValueAtTime(0.001, ctx.currentTime);
      trainerGain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.08);

      trainerOsc1 = ctx.createOscillator();
      trainerOsc1.type = "sine";
      trainerOsc1.frequency.setValueAtTime(baseFreq * s1.ratioNum, ctx.currentTime);

      trainerOsc2 = ctx.createOscillator();
      trainerOsc2.type = "sine";
      trainerOsc2.frequency.setValueAtTime(baseFreq * s2.ratioNum, ctx.currentTime);

      trainerOsc1.connect(trainerGain);
      trainerOsc2.connect(trainerGain);
      trainerGain.connect(ctx.destination);

      trainerOsc1.start();
      trainerOsc2.start();

      setTimeout(() => {
        stopTrainerTones();
      }, 3500);
    });
  }

  if (btnStop) {
    btnStop.addEventListener("click", stopTrainerTones);
  }
}

function stopTrainerTones() {
  realTrainerHandles.forEach((h) => h && h.stop());
  realTrainerHandles = [];
  if (trainerOsc1 || trainerOsc2) {
    try {
      if (trainerGain) {
        trainerGain.gain.exponentialRampToValueAtTime(0.0001, getAudioContext().currentTime + 0.1);
      }
      setTimeout(() => {
        try { if (trainerOsc1) trainerOsc1.stop(); } catch (e) {}
        try { if (trainerOsc2) trainerOsc2.stop(); } catch (e) {}
        trainerOsc1 = null;
        trainerOsc2 = null;
      }, 120);
    } catch (e) {
      trainerOsc1 = null;
      trainerOsc2 = null;
    }
  }
}

/* ---- Quiz (Section 8) ---- */
function setupQuiz() {
  const quizCards = document.querySelectorAll(".quiz-card");
  quizCards.forEach((card) => {
    const correctIdx = parseInt(card.dataset.correct, 10);
    const feedback = card.querySelector(".quiz-feedback");
    const btns = card.querySelectorAll(".quiz-opt-btn");

    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const optIdx = parseInt(btn.dataset.opt, 10);
        btns.forEach((b) => (b.disabled = true));

        if (optIdx === correctIdx) {
          btn.classList.add("correct");
          if (feedback) {
            feedback.className = "quiz-feedback show-correct";
            feedback.innerHTML = "<strong>✓ Correct!</strong> Well done — that accurately reflects the classical treatise doctrine.";
          }
        } else {
          btn.classList.add("wrong");
          btns[correctIdx].classList.add("correct");
          if (feedback) {
            feedback.className = "quiz-feedback show-wrong";
            feedback.innerHTML = `<strong>✗ Incorrect.</strong> The correct answer is: <em>${btns[correctIdx].textContent.trim()}</em>.`;
          }
        }
      });
    });
  });
}

/* ---- Scroll-spy for Submenu Active State ---- */
function setupScrollSpy() {
  const sectionIds = [
    "intro",
    "what-is-shruti",
    "tradition",
    "distribution",
    "western-comparison",
    "listening",
    "interactive-practice",
    "quiz",
    "further-reading"
  ];

  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  if (sections.length === 0) return;

  function onScroll() {
    const scrollPos = window.scrollY + 120;
    let currentId = sectionIds[0];

    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }

    document.querySelectorAll(".sub-nav-item").forEach((item) => {
      const href = item.getAttribute("href") || "";
      const targetId = href.split("#")[1];
      item.classList.toggle("active", targetId === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
}

