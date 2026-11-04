/**
 * Swaradhyayan — Guided Riyaaz Session Engine
 * Interactive structured practice sessions with swara guidance,
 * beat-sync display, recording, and progress tracking.
 */

"use strict";

// =============================================================================
// SESSION DATA
// =============================================================================

const RIYAAZ_SESSIONS = {
  yaman: {
    title: "Swara Sadhana — Raag Yaman",
    raag: "Raag Yaman",
    duration: 15,
    bpm: 60,
    taal: "teentaal",
    difficulty: "Intermediate",
    color: "#8b1a2e",
    phases: [
      {
        name: "Warm-Up & Shruti Setting",
        duration: 2,
        exercises: [
          {
            id: "yaman_wu_1",
            title: "Anchoring Sa",
            instruction: "With the tanpura playing, hum or sing Sa (C) for 4 full beats. Feel the drone resonance in your chest.",
            swara: "सा",
            swaraRoman: "Sa",
            beats: 4,
            repeat: 4,
            type: "sustain",
            tip: "Keep your breath steady. The tanpura will guide your pitch."
          },
          {
            id: "yaman_wu_2",
            title: "Sa-Pa Interval",
            instruction: "Sing Sa, hold for 2 beats, then jump to Pa (G). Hold Pa for 2 beats. Repeat 4 times.",
            swara: "सा — पा",
            swaraRoman: "Sa → Pa",
            beats: 4,
            repeat: 4,
            type: "sustain",
            tip: "Yaman uses Shuddha Pa. Notice the bright, open quality of Pa in this raag."
          }
        ]
      },
      {
        name: "Shuddha Aroha",
        duration: 3,
        exercises: [
          {
            id: "yaman_ar_1",
            title: "Full Aroha (Ascending Scale)",
            instruction: "Sing the ascending scale of Raag Yaman: Sa Re Ga Ma(T) Pa Dha Ni Sa'",
            swara: "सा रे ग म॑ प ध नि सा",
            swaraRoman: "Sa Re Ga Ma(T) Pa Dha Ni Sa'",
            sequence: ["Sa", "Re", "Ga", "Ma♯", "Pa", "Dha", "Ni", "Sa'"],
            beats: 8,
            repeat: 3,
            type: "scale",
            tip: "Ma in Yaman is Teevra (sharp). Raise Ma slightly above normal."
          },
          {
            id: "yaman_ar_2",
            title: "Aroha with Meend",
            instruction: "Now sing the aroha with gentle glides (meend) between each swara. Let notes flow into each other.",
            swara: "सा ~ रे ~ ग ~ म॑ ~ प ~ ध ~ नि ~ सा",
            swaraRoman: "Sa~Re~Ga~Ma♯~Pa~Dha~Ni~Sa'",
            sequence: ["Sa", "Re", "Ga", "Ma♯", "Pa", "Dha", "Ni", "Sa'"],
            beats: 16,
            repeat: 2,
            type: "scale",
            tip: "Meend is the hallmark of Yaman's singing style. Keep the glide smooth and connected."
          }
        ]
      },
      {
        name: "Avaroha",
        duration: 3,
        exercises: [
          {
            id: "yaman_av_1",
            title: "Full Avaroha (Descending Scale)",
            instruction: "Sing the descending scale: Sa' Ni Dha Pa Ma(T) Ga Re Sa",
            swara: "सा नि ध प म॑ ग रे सा",
            swaraRoman: "Sa' Ni Dha Pa Ma♯ Ga Re Sa",
            sequence: ["Sa'", "Ni", "Dha", "Pa", "Ma♯", "Ga", "Re", "Sa"],
            beats: 8,
            repeat: 3,
            type: "scale",
            tip: "In Avaroha, feel the descent as a gradual settling back to Sa."
          }
        ]
      },
      {
        name: "Vadi-Samvadi Focus",
        duration: 4,
        exercises: [
          {
            id: "yaman_vs_1",
            title: "Vadi Swara — Ga",
            instruction: "Ga is Yaman's Vadi (most important swara). Sing Sa-Ga several times, landing firmly on Ga each time.",
            swara: "सा — ग",
            swaraRoman: "Sa → Ga (rest)",
            beats: 4,
            repeat: 6,
            type: "sustain",
            tip: "Let Ga ring and settle. The whole character of Yaman lives in its Ga."
          },
          {
            id: "yaman_vs_2",
            title: "Samvadi Swara — Ni",
            instruction: "Ni is Yaman's Samvadi. Practice Ni-Sa'-Ni-Dha patterns to feel its importance.",
            swara: "नि सा नि ध",
            swaraRoman: "Ni Sa' Ni Dha",
            sequence: ["Ni", "Sa'", "Ni", "Dha"],
            beats: 4,
            repeat: 4,
            type: "scale",
            tip: "Notice how Ni wants to resolve upward to Sa'. This tension defines Yaman."
          }
        ]
      },
      {
        name: "Bandish Phrases",
        duration: 3,
        exercises: [
          {
            id: "yaman_bp_1",
            title: "Opening Phrase (Mukhra)",
            instruction: "Sing this common Yaman phrase: Ni Re Ga Ma(T) Pa — Ni Re Ga. Repeat with feeling.",
            swara: "नि रे ग म॑ प — नि रे ग",
            swaraRoman: "Ni Re Ga Ma♯ Pa — Ni Re Ga",
            sequence: ["Ni", "Re", "Ga", "Ma♯", "Pa", "—", "Ni", "Re", "Ga"],
            beats: 8,
            repeat: 4,
            type: "scale",
            tip: "This phrase captures the essence of Yaman's evening mood."
          },
          {
            id: "yaman_bp_2",
            title: "Free Exploration",
            instruction: "With the tanpura and tabla running, freely improvise using only Yaman swaras. Trust your ear.",
            swara: "स्वतंत्र आलाप",
            swaraRoman: "Free Alap",
            beats: 32,
            repeat: 1,
            type: "listen",
            tip: "No right or wrong here. Let the raag guide you."
          }
        ]
      }
    ]
  },

  teentaal: {
    title: "Tala Sadhana — Teentaal",
    raag: "Teentaal (16 Matras)",
    duration: 12,
    bpm: 90,
    taal: "teentaal",
    difficulty: "Beginner",
    color: "#1b4a7a",
    phases: [
      {
        name: "Tala Introduction",
        duration: 2,
        exercises: [
          {
            id: "tt_intro_1",
            title: "Clap the Theka",
            instruction: "Listen to the tabla. Follow the 16-matra cycle. Clap on Sam (beat 1), Tali (beats 5, 13), silent on Khali (beat 9).",
            swara: "X | 2 | 0 | 3",
            swaraRoman: "Sam | Tali | Khali | Tali",
            beats: 16,
            repeat: 4,
            type: "listen",
            tip: "X = Sam (clap), 0 = Khali (wave hand), numbers = Tali (clap)"
          }
        ]
      },
      {
        name: "Bol Recitation",
        duration: 3,
        exercises: [
          {
            id: "tt_bol_1",
            title: "Theka Bols — Vibhag 1 & 2",
            instruction: "Recite aloud: Dha Dhin Dhin Dha | Dha Dhin Dhin Dha",
            swara: "धा धिन धिन धा | धा धिन धिन धा",
            swaraRoman: "Dha Dhin Dhin Dha | Dha Dhin Dhin Dha",
            sequence: ["Dha", "Dhin", "Dhin", "Dha", "Dha", "Dhin", "Dhin", "Dha"],
            beats: 8,
            repeat: 4,
            type: "bol",
            tip: "These are beats 1-8. Keep the syllables even and rhythmic."
          },
          {
            id: "tt_bol_2",
            title: "Theka Bols — Vibhag 3 & 4",
            instruction: "Recite aloud: Dha Tin Tin Ta | Ta Dhin Dhin Dha",
            swara: "धा तिन तिन ता | ता धिन धिन धा",
            swaraRoman: "Dha Tin Tin Ta | Ta Dhin Dhin Dha",
            sequence: ["Dha", "Tin", "Tin", "Ta", "Ta", "Dhin", "Dhin", "Dha"],
            beats: 8,
            repeat: 4,
            type: "bol",
            tip: "Vibhag 3 (beats 9-12) is the Khali section — recite softly here."
          }
        ]
      },
      {
        name: "Full Theka",
        duration: 4,
        exercises: [
          {
            id: "tt_full_1",
            title: "Complete 16-Matra Theka",
            instruction: "Recite the full theka with the tabla: Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha",
            swara: "धा धिन धिन धा | धा धिन धिन धा | धा तिन तिन ता | ता धिन धिन धा",
            swaraRoman: "Dha Dhin Dhin Dha × 2 | Dha Tin Tin Ta | Ta Dhin Dhin Dha",
            sequence: ["Dha", "Dhin", "Dhin", "Dha", "Dha", "Dhin", "Dhin", "Dha", "Dha", "Tin", "Tin", "Ta", "Ta", "Dhin", "Dhin", "Dha"],
            beats: 16,
            repeat: 6,
            type: "bol",
            tip: "Feel the full 16-beat cycle as one continuous breath of rhythm."
          }
        ]
      },
      {
        name: "Sam Recognition",
        duration: 3,
        exercises: [
          {
            id: "tt_sam_1",
            title: "Feel the Sam",
            instruction: "With eyes closed, listen to the tabla. When you feel beat 1 (Sam) approaching, say 'SAM' aloud or tap the desk.",
            swara: "× — SAM",
            swaraRoman: "Listen → Identify Sam",
            beats: 16,
            repeat: 8,
            type: "listen",
            tip: "Sam is the moment of resolution. You'll feel it as a natural arrival point."
          }
        ]
      }
    ]
  },

  bhairav: {
    title: "Bandish Abhyas — Raag Bhairav",
    raag: "Raag Bhairav",
    duration: 20,
    bpm: 80,
    taal: "keherwa",
    difficulty: "Advanced",
    color: "#2d5016",
    phases: [
      {
        name: "Morning Invocation",
        duration: 3,
        exercises: [
          {
            id: "bh_inv_1",
            title: "Pranaam to Sa",
            instruction: "Bhairav is a morning raag. Begin by humming Sa gently. Feel the stillness of dawn.",
            swara: "सा",
            swaraRoman: "Sa (meditative)",
            beats: 8,
            repeat: 3,
            type: "sustain",
            tip: "Bhairav's mood is solemn and devotional. Begin slowly and with reverence."
          },
          {
            id: "bh_inv_2",
            title: "Komal Re — Komal Dha",
            instruction: "Bhairav uses flat (Komal) Re and Dha. Practice Sa-Re♭-Sa and Sa-Dha♭-Sa slowly.",
            swara: "सा रे॒ सा — सा ध॒ सा",
            swaraRoman: "Sa Re♭ Sa — Sa Dha♭ Sa",
            sequence: ["Sa", "Re♭", "Sa", "—", "Sa", "Dha♭", "Sa"],
            beats: 8,
            repeat: 4,
            type: "scale",
            tip: "These komal (flat) swaras give Bhairav its characteristic austere quality."
          }
        ]
      },
      {
        name: "Aroha-Avaroha",
        duration: 4,
        exercises: [
          {
            id: "bh_ar_1",
            title: "Bhairav Aroha",
            instruction: "Sing ascending: Sa Re♭ Ga Ma Pa Dha♭ Ni Sa'",
            swara: "सा रे॒ ग म प ध॒ नि सा",
            swaraRoman: "Sa Re♭ Ga Ma Pa Dha♭ Ni Sa'",
            sequence: ["Sa", "Re♭", "Ga", "Ma", "Pa", "Dha♭", "Ni", "Sa'"],
            beats: 8,
            repeat: 3,
            type: "scale",
            tip: "Notice Re and Dha are komal (flat) but Ga, Ma, Ni are shuddha (natural)."
          },
          {
            id: "bh_av_1",
            title: "Bhairav Avaroha",
            instruction: "Descend: Sa' Ni Dha♭ Pa Ma Ga Re♭ Sa",
            swara: "सा नि ध॒ प म ग रे॒ सा",
            swaraRoman: "Sa' Ni Dha♭ Pa Ma Ga Re♭ Sa",
            sequence: ["Sa'", "Ni", "Dha♭", "Pa", "Ma", "Ga", "Re♭", "Sa"],
            beats: 8,
            repeat: 3,
            type: "scale",
            tip: "Let each descending note feel like a step into deeper stillness."
          }
        ]
      },
      {
        name: "Oscillations (Gamak)",
        duration: 5,
        exercises: [
          {
            id: "bh_gm_1",
            title: "Re♭ Oscillation",
            instruction: "On Re♭, practice a gentle oscillation (andolan): Re♭ slightly flattens and returns. This is signature Bhairav.",
            swara: "~ रे॒ ~",
            swaraRoman: "~ Re♭ ~ (andolan)",
            beats: 4,
            repeat: 6,
            type: "sustain",
            tip: "The andolan (oscillation) on Re and Dha is essential to Bhairav's identity."
          },
          {
            id: "bh_gm_2",
            title: "Dha♭ Oscillation",
            instruction: "Now practice the andolan on Dha♭. Let it gently waver between Dha♭ and Dha.",
            swara: "~ ध॒ ~",
            swaraRoman: "~ Dha♭ ~ (andolan)",
            beats: 4,
            repeat: 6,
            type: "sustain",
            tip: "Combined with Re♭ andolan, Dha♭ creates Bhairav's meditative atmosphere."
          }
        ]
      },
      {
        name: "Pakad",
        duration: 4,
        exercises: [
          {
            id: "bh_pk_1",
            title: "Bhairav Pakad (Catch Phrase)",
            instruction: "Sing the pakad: Ga Ma Re♭ Sa — Re♭ Ga Ma Pa Dha♭ Ni Sa'",
            swara: "ग म रे॒ सा — रे॒ ग म प ध॒ नि सा",
            swaraRoman: "Ga Ma Re♭ Sa — Re♭ Ga Ma Pa Dha♭ Ni Sa'",
            sequence: ["Ga", "Ma", "Re♭", "Sa", "—", "Re♭", "Ga", "Ma", "Pa", "Dha♭", "Ni", "Sa'"],
            beats: 12,
            repeat: 4,
            type: "scale",
            tip: "The pakad is the melodic fingerprint of Bhairav. Master this and the raag opens up."
          }
        ]
      },
      {
        name: "Free Exploration",
        duration: 4,
        exercises: [
          {
            id: "bh_fr_1",
            title: "Alap — Morning Meditation",
            instruction: "Freely sing Bhairav swaras with the tanpura. Focus on the lower octave first, then gradually ascend.",
            swara: "स्वतंत्र भैरव आलाप",
            swaraRoman: "Free Bhairav Alap",
            beats: 48,
            repeat: 1,
            type: "listen",
            tip: "Let the morning mood of Bhairav permeate your singing. No rush."
          }
        ]
      }
    ]
  }
};

// =============================================================================
// RECORDING MANAGER
// =============================================================================

const RecordingManager = {
  mediaRecorder: null,
  chunks: [],
  blob: null,
  isRecording: false,
  timerInterval: null,
  elapsedSeconds: 0,
  sessionId: null,

  async start() {
    if (this.isRecording) return;

    // Check browser support
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this._setStatus("Recording not supported in this browser.", true);
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      this._setStatus("MediaRecorder API not available.", true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      this.blob = null;

      // Hide download button
      const dlBtn = document.getElementById("btn-rec-download");
      if (dlBtn) dlBtn.hidden = true;

      // Pick MIME type
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg", "audio/mp4"]
        .find(t => MediaRecorder.isTypeSupported(t)) || "";

      this.mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) this.chunks.push(e.data);
      };

      this.mediaRecorder.onstop = () => {
        const type = mimeType || "audio/webm";
        this.blob = new Blob(this.chunks, { type });
        const dlBtn = document.getElementById("btn-rec-download");
        if (dlBtn) dlBtn.hidden = false;
        this._setStatus("Recording saved. Click Download to save.");
        // Stop all tracks to release mic
        stream.getTracks().forEach(t => t.stop());
      };

      this.mediaRecorder.onerror = (e) => {
        this._setStatus("Recording error: " + (e.error ? e.error.message : "unknown"), true);
        this._stopTimerUI();
        this.isRecording = false;
        this._updateRecUI();
      };

      this.mediaRecorder.start(500);
      this.isRecording = true;
      this.elapsedSeconds = 0;
      this._setStatus("● Recording…");
      this._startTimerUI();
      this._updateRecUI();

    } catch (err) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        this._setStatus("Microphone permission denied. Please allow mic access.", true);
      } else if (err.name === "NotFoundError") {
        this._setStatus("No microphone found on this device.", true);
      } else {
        this._setStatus("Could not start recording: " + err.message, true);
      }
    }
  },

  stop() {
    if (!this.isRecording || !this.mediaRecorder) return;
    this.mediaRecorder.stop();
    this.isRecording = false;
    this._stopTimerUI();
    this._updateRecUI();
  },

  toggle() {
    if (this.isRecording) this.stop();
    else this.start();
  },

  download() {
    if (!this.blob) return;
    const url = URL.createObjectURL(this.blob);
    const a = document.createElement("a");
    const sessionName = this.sessionId || "riyaaz";
    const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    a.href = url;
    a.download = `riyaaz-${sessionName}-${ts}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  },

  _startTimerUI() {
    this._stopTimerUI();
    this.timerInterval = setInterval(() => {
      this.elapsedSeconds++;
      this.updateTimerDisplay();
    }, 1000);
  },

  _stopTimerUI() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  updateTimerDisplay() {
    const el = document.getElementById("rec-timer");
    if (!el) return;
    const m = Math.floor(this.elapsedSeconds / 60);
    const s = this.elapsedSeconds % 60;
    el.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  },

  _setStatus(msg, isError = false) {
    const el = document.getElementById("rec-status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? "#e74c3c" : "";
  },

  _updateRecUI() {
    const btn = document.getElementById("btn-rec-toggle");
    const dot = document.getElementById("rec-dot");
    const label = document.getElementById("rec-btn-label");
    if (!btn) return;

    if (this.isRecording) {
      btn.classList.add("is-recording");
      if (dot) dot.classList.add("active");
      if (label) label.textContent = "Stop Recording";
    } else {
      btn.classList.remove("is-recording");
      if (dot) dot.classList.remove("active");
      if (label) label.textContent = "Start Recording";
    }
  },

  reset() {
    this.stop();
    this.chunks = [];
    this.blob = null;
    this.elapsedSeconds = 0;
    this.updateTimerDisplay();
    this._setStatus("Mic ready");
    this._updateRecUI();
    const dlBtn = document.getElementById("btn-rec-download");
    if (dlBtn) dlBtn.hidden = true;
  }
};

// =============================================================================
// RIYAAZ SESSION MANAGER
// =============================================================================

const RiyaazSessionManager = {
  sessionId: null,
  session: null,
  flatExercises: [],   // [{phaseIdx, exerciseIdx, exercise, phase}]
  currentFlatIndex: 0,
  completedIds: new Set(),

  sessionTimerInterval: null,
  sessionElapsedSeconds: 0,

  beatSyncListener: null,
  seqHighlightIndex: 0,
  seqBeatsPerSwara: 2,
  seqBeatCounter: 0,

  // ---------------------------------------------------------------------------
  // LAUNCH / CLOSE
  // ---------------------------------------------------------------------------

  launch(sessionId) {
    const session = RIYAAZ_SESSIONS[sessionId];
    if (!session) { console.warn("Unknown session:", sessionId); return; }

    this.sessionId = sessionId;
    this.session = session;
    this.currentFlatIndex = 0;
    this.completedIds = new Set();
    this.sessionElapsedSeconds = 0;

    // Flatten all exercises
    this.flatExercises = this.getAllExercises();

    // Load saved notes
    const savedNotes = localStorage.getItem("riyaaz_notes_" + sessionId) || "";
    const notesArea = document.getElementById("session-notes-area");
    if (notesArea) notesArea.value = savedNotes;

    // Set modal header colour
    const header = document.getElementById("riyaaz-modal-header");
    if (header) header.style.background = `linear-gradient(135deg, ${session.color} 0%, ${this._darkenColor(session.color)} 100%)`;

    // Set title / raag
    const titleEl = document.getElementById("modal-session-title");
    if (titleEl) titleEl.textContent = session.title;
    const raagEl = document.getElementById("modal-raag-label");
    if (raagEl) raagEl.textContent = session.raag;

    // Build phase tabs
    this._buildPhaseTabs();

    // Build checklist
    this._buildChecklist();

    // Show modal (hoist to document.body to avoid stacking context traps)
    const modal = document.getElementById("riyaaz-session-modal");
    if (modal) {
      if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
      }
      modal.hidden = false;
      modal.classList.add("is-open");
      document.body.classList.add("riyaaz-modal-open");
    }

    // Start audio — tanpura + tabla
    this._startAudio();

    // Start session timer
    this.startSessionTimer();

    // Render first exercise
    this.updateExerciseDisplay();

    // Render swara audio player in modal if container exists
    const modalAudioWrap = document.getElementById("modal-swara-audio-wrap");
    if (modalAudioWrap) {
      if (window.SwaraSynth && (sessionId === "yaman" || sessionId === "bhairav")) {
        modalAudioWrap.style.display = "block";
        window.SwaraSynth.renderRaagAudioPlayer("modal-swara-audio-wrap", sessionId);
      } else {
        modalAudioWrap.style.display = "none";
      }
    }

    // Set recording session ID
    RecordingManager.sessionId = sessionId;
    RecordingManager.reset();
  },

  initSubpageSession(sessionId) {
    const session = RIYAAZ_SESSIONS[sessionId];
    if (!session) { console.warn("Unknown session:", sessionId); return; }

    this.sessionId = sessionId;
    this.session = session;
    this.currentFlatIndex = 0;
    this.completedIds = new Set();
    this.sessionElapsedSeconds = 0;
    this.isSubpage = true;

    // Flatten all exercises
    this.flatExercises = this.getAllExercises();

    // Load saved notes
    const savedNotes = localStorage.getItem("riyaaz_notes_" + sessionId) || "";
    const notesArea = document.getElementById("session-notes-area");
    if (notesArea) notesArea.value = savedNotes;

    // Build phase tabs
    this._buildPhaseTabs();

    // Build checklist
    this._buildChecklist();

    // Start session timer
    this.startSessionTimer();

    // Configure metronome preset
    try {
      const pr = window._PracticeRoom;
      if (pr && pr.Metronome) {
        if (session.taal && pr.Metronome.setTaal) pr.Metronome.setTaal(session.taal);
        if (session.bpm && pr.Metronome.setBpm) pr.Metronome.setBpm(session.bpm);
      }
    } catch (e) {
      // Ignored
    }

    // Render first exercise
    this.updateExerciseDisplay();

    // Set recording session ID
    RecordingManager.sessionId = sessionId;
    RecordingManager.reset();

    // Setup beat sync listener for accompaniment status tracker
    this._setupBeatSyncListener();
  },

  close(stopAudio = true) {
    const modal = document.getElementById("riyaaz-session-modal");
    if (modal) {
      modal.classList.remove("is-open");
      modal.classList.add("is-closing");
      setTimeout(() => {
        modal.hidden = true;
        modal.classList.remove("is-closing");
      }, 350);
    }
    document.body.classList.remove("riyaaz-modal-open");

    this.stopSessionTimer();
    this._removeBeatSyncListener();

    // Stop recording if active
    if (RecordingManager.isRecording) RecordingManager.stop();

    // Save notes
    this._saveNotes();

    // Optionally stop audio
    if (stopAudio) {
      try {
        const pr = window._PracticeRoom;
        if (pr && pr.Metronome && pr.Metronome.isPlaying) pr.Metronome.stop();
        if (pr && pr.TanpuraPlayer && pr.TanpuraPlayer.isPlaying) pr.TanpuraPlayer.pause();
      } catch (e) { /* ignore */ }
    }
  },

  // ---------------------------------------------------------------------------
  // EXERCISE NAVIGATION
  // ---------------------------------------------------------------------------

  nextExercise() {
    if (this.currentFlatIndex < this.flatExercises.length - 1) {
      this.checkOffExercise(this.flatExercises[this.currentFlatIndex].exercise.id);
      this.currentFlatIndex++;
      this.updateExerciseDisplay();
    } else {
      // Last exercise — mark done and show completion
      this.checkOffExercise(this.flatExercises[this.currentFlatIndex].exercise.id);
      this._showCompletionMessage();
    }
  },

  prevExercise() {
    if (this.currentFlatIndex > 0) {
      this.currentFlatIndex--;
      this.updateExerciseDisplay();
    }
  },

  // ---------------------------------------------------------------------------
  // DISPLAY RENDERING
  // ---------------------------------------------------------------------------

  updateExerciseDisplay() {
    if (!this.flatExercises.length) return;

    const item = this.flatExercises[this.currentFlatIndex];
    const { phase, phaseIdx, exerciseIdx, exercise } = item;
    const session = this.session;

    // Phase info
    const phaseText = `Phase ${phaseIdx + 1} of ${session.phases.length}: ${phase.name}`;
    const exText = `Exercise ${exerciseIdx + 1} of ${phase.exercises.length}`;
    _setText("phase-indicator-text", phaseText);
    _setText("exercise-indicator-text", exText);

    // Phase name in info bar
    _setText("session-phase-name", phase.name);

    // Swara displays
    _setText("swara-display-large", exercise.swara || "");
    _setText("swara-roman-label", exercise.swaraRoman || "");
    _setText("live-prompt-swara", exercise.swara || "");

    // Exercise instruction
    _setText("exercise-title-display", exercise.title || "");
    _setText("exercise-instruction-text", exercise.instruction || "");
    _setText("exercise-tip-text", exercise.tip || "");

    // Sequence chips
    this._renderSwaraSequence(exercise.sequence || null);

    // Reset beat-sync sequence
    this._resetSequenceHighlight(exercise);

    // Update active phase tab
    this._updatePhaseTabs(phaseIdx);

    // Update progress
    this._updateProgress();

    // Prev/Next button states
    const prevBtn = document.getElementById("btn-exercise-prev");
    const nextBtn = document.getElementById("btn-exercise-next");
    if (prevBtn) prevBtn.disabled = this.currentFlatIndex === 0;
    if (nextBtn) {
      const isLast = this.currentFlatIndex === this.flatExercises.length - 1;
      nextBtn.textContent = isLast ? "Complete ✓" : "Next →";
      // Re-attach icon
      if (!isLast) {
        nextBtn.innerHTML = `Next <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>`;
      }
    }

    // Highlight current checklist item
    this._highlightChecklistItem(exercise.id);

    // Render Live Exercise Audio Guide button (Aaroh / Avroh / Pakad audio)
    this._renderExerciseAudioButton(exercise);
  },

  _renderExerciseAudioButton(exercise) {
    let wrap = document.getElementById("exercise-audio-guide-wrap");
    if (!wrap) {
      const parent = document.getElementById("exercise-instruction-box");
      if (parent && parent.parentNode) {
        wrap = document.createElement("div");
        wrap.id = "exercise-audio-guide-wrap";
        wrap.className = "exercise-audio-guide-wrap";
        parent.parentNode.insertBefore(wrap, parent.nextSibling);
      }
    }
    if (!wrap) return;

    // Check if this exercise has audio available
    const hasAudio = Boolean(exercise.sequence && exercise.sequence.length) ||
                     Boolean(exercise.type === "scale" || exercise.type === "sustain");

    if (!hasAudio || !window.SwaraSynth) {
      wrap.style.display = "none";
      return;
    }

    wrap.style.display = "flex";

    // Determine phrase type label
    const exId = (exercise.id || "").toLowerCase();
    let phraseTypeLabel = "Audio Guide";
    if (exId.includes("ar")) phraseTypeLabel = "Aroha Audio";
    else if (exId.includes("av")) phraseTypeLabel = "Avroh Audio";
    else if (exId.includes("pk") || exId.includes("bp")) phraseTypeLabel = "Pakad Audio";

    wrap.innerHTML = `
      <button class="btn-exercise-audio-play" id="btn-exercise-audio-play" type="button">
        <svg class="audio-play-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
        <svg class="audio-stop-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:none;">
          <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
        </svg>
        <span class="audio-btn-text">▶ Listen to ${phraseTypeLabel}</span>
      </button>
      <span class="exercise-audio-tip">Listen carefully to calibrate your pitch with C-Scale Tanpura</span>
    `;

    const playBtn = wrap.querySelector("#btn-exercise-audio-play");
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (playBtn.classList.contains("is-playing")) {
          window.SwaraSynth.stopPhraseSequence();
          this._resetExerciseAudioButton(playBtn, phraseTypeLabel);
          return;
        }

        // Stop any current synth playback
        window.SwaraSynth.stopPhraseSequence();
        playBtn.classList.add("is-playing");
        const playIcon = playBtn.querySelector(".audio-play-icon");
        const stopIcon = playBtn.querySelector(".audio-stop-icon");
        const btnText = playBtn.querySelector(".audio-btn-text");
        if (playIcon) playIcon.style.display = "none";
        if (stopIcon) stopIcon.style.display = "inline";
        if (btnText) btnText.textContent = `■ Stop ${phraseTypeLabel}`;

        const seq = exercise.sequence || (exercise.swaraRoman ? exercise.swaraRoman.split(/\s*[-→~,]\s*/).filter(Boolean) : ["Sa"]);

        window.SwaraSynth.playCustomSequence(
          seq,
          this.sessionId,
          1.0,
          (idx, note) => {
            // Highlight swara chip in real-time
            const row = document.getElementById("swara-sequence-row");
            if (row) {
              const chips = row.querySelectorAll(".swara-chip");
              chips.forEach((c, ci) => {
                c.classList.toggle("active", ci === idx);
              });
            }
            _setText("live-prompt-swara", note.swara || note.rom || "");
          },
          () => {
            this._resetExerciseAudioButton(playBtn, phraseTypeLabel);
          }
        );
      });
    }
  },

  _resetExerciseAudioButton(playBtn, phraseTypeLabel) {
    if (!playBtn) return;
    playBtn.classList.remove("is-playing");
    const playIcon = playBtn.querySelector(".audio-play-icon");
    const stopIcon = playBtn.querySelector(".audio-stop-icon");
    const btnText = playBtn.querySelector(".audio-btn-text");
    if (playIcon) playIcon.style.display = "inline";
    if (stopIcon) stopIcon.style.display = "none";
    if (btnText) btnText.textContent = `▶ Listen to ${phraseTypeLabel}`;
  },

  _renderSwaraSequence(sequence) {
    const row = document.getElementById("swara-sequence-row");
    if (!row) return;
    row.innerHTML = "";

    if (!sequence || sequence.length === 0) {
      row.style.display = "none";
      return;
    }
    row.style.display = "flex";

    sequence.forEach((swara, i) => {
      const chip = document.createElement("div");
      chip.className = "swara-chip" + (i === 0 ? " active" : "");
      chip.dataset.index = i;
      chip.textContent = swara;
      row.appendChild(chip);
    });

    this.seqHighlightIndex = 0;
  },

  _resetSequenceHighlight(exercise) {
    this._removeBeatSyncListener();
    this.seqHighlightIndex = 0;
    this.seqBeatCounter = 0;

    if (!exercise.sequence || exercise.sequence.length === 0) return;

    // Calculate beats per swara: total beats / sequence length
    const seqLen = exercise.sequence.length;
    this.seqBeatsPerSwara = Math.max(1, Math.round((exercise.beats || seqLen) / seqLen));

    // Listen to metronome beat events
    this.beatSyncListener = (matraIndex, bol) => {
      this._onBeat(matraIndex, bol, exercise.sequence);
    };
    _metronomeAddBeatListener(this.beatSyncListener);
  },

  _onBeat(matraIndex, bol, sequence) {
    // Update bol display
    _setText("beat-sync-bol", bol || "—");
    _setText("beat-sync-matra", `Matra ${matraIndex + 1}`);

    const isSam = matraIndex === 0;
    const samLabel = isSam ? " [SAM - X]" : "";
    _setText("session-active-matra", `Matra ${matraIndex + 1} (${bol || "Beat"}${samLabel})`);

    // Advance sequence highlight every seqBeatsPerSwara beats
    this.seqBeatCounter++;
    if (this.seqBeatCounter >= this.seqBeatsPerSwara) {
      this.seqBeatCounter = 0;
      this.seqHighlightIndex = (this.seqHighlightIndex + 1) % sequence.length;
      this._highlightSwaraChip(this.seqHighlightIndex, sequence);
    }
  },

  _highlightSwaraChip(idx, sequence) {
    const row = document.getElementById("swara-sequence-row");
    if (!row) return;
    const chips = row.querySelectorAll(".swara-chip");
    chips.forEach((chip, i) => {
      if (i === idx) {
        chip.classList.add("active");
      } else {
        chip.classList.remove("active");
      }
    });

    // Update live prompt with highlighted swara
    const swara = sequence[idx];
    _setText("live-prompt-swara", swara || "");
  },

  _removeBeatSyncListener() {
    if (this.beatSyncListener) {
      _metronomeRemoveBeatListener(this.beatSyncListener);
      this.beatSyncListener = null;
    }
  },

  // ---------------------------------------------------------------------------
  // SESSION TIMER
  // ---------------------------------------------------------------------------

  startSessionTimer() {
    this.stopSessionTimer();
    this.sessionElapsedSeconds = 0;
    this.sessionTimerInterval = setInterval(() => {
      this.sessionElapsedSeconds++;
      this._updateSessionTimerDisplay();
    }, 1000);
  },

  stopSessionTimer() {
    if (this.sessionTimerInterval) {
      clearInterval(this.sessionTimerInterval);
      this.sessionTimerInterval = null;
    }
  },

  _updateSessionTimerDisplay() {
    const el = document.getElementById("session-elapsed-timer");
    if (!el) return;
    const m = Math.floor(this.sessionElapsedSeconds / 60);
    const s = this.sessionElapsedSeconds % 60;
    el.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  },

  // ---------------------------------------------------------------------------
  // CHECKLIST
  // ---------------------------------------------------------------------------

  checkOffExercise(id) {
    this.completedIds.add(id);

    const item = document.querySelector(`.checklist-item[data-exercise-id="${id}"]`);
    if (item) {
      item.classList.add("done");
      const icon = item.querySelector(".checklist-icon");
      if (icon) icon.textContent = "✓";
    }

    this._updateProgress();
  },

  _buildChecklist() {
    const list = document.getElementById("session-checklist");
    if (!list) return;
    list.innerHTML = "";

    this.flatExercises.forEach(({ exercise, phase, phaseIdx }) => {
      const li = document.createElement("li");
      li.className = "checklist-item";
      li.dataset.exerciseId = exercise.id;
      li.innerHTML = `
        <span class="checklist-icon">○</span>
        <span class="checklist-text">
          <span class="checklist-phase-label">${phase.name}</span>
          <span class="checklist-ex-title">${exercise.title}</span>
        </span>
      `;
      li.addEventListener("click", () => {
        // Jump to this exercise
        const idx = this.flatExercises.findIndex(e => e.exercise.id === exercise.id);
        if (idx !== -1) {
          this.currentFlatIndex = idx;
          this.updateExerciseDisplay();
        }
      });
      list.appendChild(li);
    });

    this._updateProgress();
  },

  _highlightChecklistItem(currentId) {
    const items = document.querySelectorAll(".checklist-item");
    items.forEach(item => {
      item.classList.toggle("current", item.dataset.exerciseId === currentId);
    });
  },

  _updateProgress() {
    const total = this.flatExercises.length;
    const done = this.completedIds.size;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    // Top progress bar
    const bar = document.getElementById("session-progress-bar");
    if (bar) bar.style.width = pct + "%";
    _setText("session-progress-label", `${pct}% complete`);

    // Checklist mini bar
    const miniBar = document.getElementById("checklist-mini-bar");
    if (miniBar) miniBar.style.width = pct + "%";
    _setText("checklist-progress-text", `${done} / ${total} done`);
  },

  // ---------------------------------------------------------------------------
  // PHASE TABS
  // ---------------------------------------------------------------------------

  _buildPhaseTabs() {
    const row = document.getElementById("phase-tabs-row");
    if (!row || !this.session) return;
    row.innerHTML = "";

    this.session.phases.forEach((phase, i) => {
      const tab = document.createElement("button");
      tab.className = "phase-tab" + (i === 0 ? " active" : "");
      tab.type = "button";
      tab.dataset.phaseIdx = i;
      tab.textContent = phase.name;
      tab.addEventListener("click", () => {
        // Jump to first exercise of this phase
        const idx = this.flatExercises.findIndex(e => e.phaseIdx === i);
        if (idx !== -1) {
          this.currentFlatIndex = idx;
          this.updateExerciseDisplay();
        }
      });
      row.appendChild(tab);
    });
  },

  _updatePhaseTabs(activePhaseIdx) {
    const tabs = document.querySelectorAll(".phase-tab");
    tabs.forEach(tab => {
      tab.classList.toggle("active", parseInt(tab.dataset.phaseIdx, 10) === activePhaseIdx);
    });
  },

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  getAllExercises() {
    const result = [];
    if (!this.session) return result;
    this.session.phases.forEach((phase, phaseIdx) => {
      phase.exercises.forEach((exercise, exerciseIdx) => {
        result.push({ phase, phaseIdx, exerciseIdx, exercise });
      });
    });
    return result;
  },

  _startAudio() {
    try {
      const pr = window._PracticeRoom;
      if (!pr) return;
      const { Metronome, TanpuraPlayer, applyPracticePreset } = pr;

      // Map session taal
      if (this.session.taal && Metronome.setTaal) Metronome.setTaal(this.session.taal);
      if (this.session.bpm && Metronome.setBpm) Metronome.setBpm(this.session.bpm);
      if (!Metronome.isPlaying) Metronome.start();
      if (!TanpuraPlayer.isPlaying) TanpuraPlayer.play();
    } catch (e) {
      console.warn("Could not start audio:", e);
    }
  },

  _saveNotes() {
    if (!this.sessionId) return;
    const area = document.getElementById("session-notes-area");
    if (area) {
      localStorage.setItem("riyaaz_notes_" + this.sessionId, area.value);
    }
  },

  _showCompletionMessage() {
    const instruction = document.getElementById("exercise-instruction-text");
    const title = document.getElementById("exercise-title-display");
    const swaraDisplay = document.getElementById("swara-display-large");

    if (swaraDisplay) swaraDisplay.textContent = "🙏";
    if (title) title.textContent = "Session Complete!";
    if (instruction) instruction.textContent = "Wonderful! You have completed all exercises in this session. Take a moment to rest in silence and absorb what you have practised.";

    const liveBox = document.getElementById("live-prompt-box");
    if (liveBox) liveBox.style.display = "none";

    const nextBtn = document.getElementById("btn-exercise-next");
    if (nextBtn) nextBtn.disabled = true;
  },

  _darkenColor(hex) {
    // Darken a hex colour by 25%
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, (num >> 16) - 50);
    const g = Math.max(0, ((num >> 8) & 0xff) - 50);
    const b = Math.max(0, (num & 0xff) - 50);
    return "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
  }
};

// =============================================================================
// METRONOME BEAT LISTENER INTEGRATION
// (Patches Metronome.highlightBeat to emit to our listeners)
// =============================================================================

const _beatListeners = new Set();

function _metronomeAddBeatListener(fn) {
  _beatListeners.add(fn);
}

function _metronomeRemoveBeatListener(fn) {
  _beatListeners.delete(fn);
}

function _patchMetronome() {
  const pr = window._PracticeRoom;
  if (!pr || !pr.Metronome) return;
  const metro = pr.Metronome;

  if (metro._riyaazPatched) return;
  metro._riyaazPatched = true;

  const originalHighlight = metro.highlightBeat.bind(metro);
  metro.highlightBeat = function(matraIndex, bol, type) {
    originalHighlight(matraIndex, bol, type);
    // Emit to listeners
    _beatListeners.forEach(fn => {
      try { fn(matraIndex, bol, type); } catch (e) { /* ignore */ }
    });
  };
}

// =============================================================================
// UTILITY
// =============================================================================

function _setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// =============================================================================
// EVENT WIRING
// =============================================================================

function _wireEvents() {
  // Launch session buttons
  document.querySelectorAll("[data-launch-session]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const sessionId = btn.dataset.launchSession;
      RiyaazSessionManager.launch(sessionId);
    });
  });

  // Close button
  const closeBtn = document.getElementById("btn-riyaaz-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      RiyaazSessionManager.close(true);
    });
  }

  // Click backdrop to close
  const overlay = document.getElementById("riyaaz-session-modal");
  if (overlay) {
    if (overlay.parentElement !== document.body) {
      document.body.appendChild(overlay);
    }
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) RiyaazSessionManager.close(true);
    });
  }

  // Escape key to close
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = document.getElementById("riyaaz-session-modal");
      if (modal && !modal.hidden) RiyaazSessionManager.close(true);
    }
  });

  // Navigation buttons
  const prevBtn = document.getElementById("btn-exercise-prev");
  if (prevBtn) prevBtn.addEventListener("click", () => RiyaazSessionManager.prevExercise());

  const nextBtn = document.getElementById("btn-exercise-next");
  if (nextBtn) nextBtn.addEventListener("click", () => RiyaazSessionManager.nextExercise());

  const endBtn = document.getElementById("btn-session-end");
  if (endBtn) {
    endBtn.addEventListener("click", () => {
      if (confirm("End this riyaaz session? Your notes and progress will be saved.")) {
        RiyaazSessionManager.close(false);
      }
    });
  }

  // Recording controls
  const recToggle = document.getElementById("btn-rec-toggle");
  if (recToggle) recToggle.addEventListener("click", () => RecordingManager.toggle());

  const recDownload = document.getElementById("btn-rec-download");
  if (recDownload) recDownload.addEventListener("click", () => RecordingManager.download());

  // Notes save
  const saveNotes = document.getElementById("btn-save-notes");
  if (saveNotes) {
    saveNotes.addEventListener("click", () => {
      RiyaazSessionManager._saveNotes();
      saveNotes.textContent = "Saved ✓";
      setTimeout(() => { saveNotes.textContent = "Save Notes"; }, 1800);
    });
  }

  // Auto-save notes on input
  const notesArea = document.getElementById("session-notes-area");
  if (notesArea) {
    notesArea.addEventListener("input", () => {
      clearTimeout(notesArea._saveTimeout);
      notesArea._saveTimeout = setTimeout(() => RiyaazSessionManager._saveNotes(), 1200);
    });
  }
}

// =============================================================================
// INIT
// =============================================================================

function initRiyaazSessions() {
  _patchMetronome();
  _wireEvents();

  // Wire quick audio play on practice session cards
  if (window.SwaraSynth && window.SwaraSynth.wireCardQuickplay) {
    window.SwaraSynth.wireCardQuickplay();
  }

  // Expose managers to window for subpages and cross-module control
  window.RiyaazSessionManager = RiyaazSessionManager;
  window.RecordingManager = RecordingManager;
  window.RIYAAZ_SESSIONS = RIYAAZ_SESSIONS;
}

// Wait for DOM + practice.js to fully load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    // Give practice.js time to execute and expose _PracticeRoom
    setTimeout(initRiyaazSessions, 100);
  });
} else {
  setTimeout(initRiyaazSessions, 100);
}
