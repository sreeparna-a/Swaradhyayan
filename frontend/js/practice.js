/**
 * Swaradhyayan — Practice Room Engine
 * High-precision Pure Tabla Metronome & C Scale Tanpura Audio Player
 */

(function () {
  "use strict";

  // -------------------------------------------------------------------------
  // 1. SCALE CONFIGURATION (ANCHORED TO SCALE C)
  // -------------------------------------------------------------------------
  const SCALE_C = {
    id: "C",
    name: "C (Safed 1)",
    western: "C",
    baseFreq: 261.63 // Adhara Shadja in concert C
  };

  // Taal database for Pure Tabla Metronome
  const TAALS = {
    teentaal: {
      name: "Teentaal (16 Matras)",
      matras: 16,
      subdivisions: [4, 4, 4, 4],
      bols: ["Dha", "Dhin", "Dhin", "Dha", "Dha", "Dhin", "Dhin", "Dha", "Dha", "Tin", "Tin", "Ta", "Ta", "Dhin", "Dhin", "Dha"],
      signs: ["X", "·", "·", "·", "2", "·", "·", "·", "0", "·", "·", "·", "3", "·", "·", "·"],
      types: ["sam", "norm", "norm", "norm", "tali", "norm", "norm", "norm", "khali", "norm", "norm", "norm", "tali", "norm", "norm", "norm"]
    },
    jhaptal: {
      name: "Jhaptal (10 Matras)",
      matras: 10,
      subdivisions: [2, 3, 2, 3],
      bols: ["Dhi", "Na", "Dhi", "Dhi", "Na", "Ti", "Na", "Dhi", "Dhi", "Na"],
      signs: ["X", "·", "2", "·", "·", "0", "·", "3", "·", "·"],
      types: ["sam", "norm", "tali", "norm", "norm", "khali", "norm", "tali", "norm", "norm"]
    },
    ektaal: {
      name: "Ektaal (12 Matras)",
      matras: 12,
      subdivisions: [2, 2, 2, 2, 2, 2],
      bols: ["Dhin", "Dhin", "DhaGe", "Tirakita", "Tu", "Na", "Kat", "Ta", "DhaGe", "Tirakita", "Dhi", "Na"],
      signs: ["X", "·", "0", "·", "2", "·", "0", "·", "3", "·", "4", "·"],
      types: ["sam", "norm", "khali", "norm", "tali", "norm", "khali", "norm", "tali", "norm", "tali", "norm"]
    },
    rupak: {
      name: "Rupak (7 Matras)",
      matras: 7,
      subdivisions: [3, 2, 2],
      bols: ["Tin", "Tin", "Na", "Dhi", "Na", "Dhi", "Na"],
      signs: ["0", "·", "·", "1", "·", "2", "·"],
      types: ["khali", "norm", "norm", "tali", "norm", "tali", "norm"]
    },
    keherwa: {
      name: "Keherwa (8 Matras)",
      matras: 8,
      subdivisions: [4, 4],
      bols: ["Dha", "Ge", "Na", "Ti", "Na", "Ka", "Dhi", "Na"],
      signs: ["X", "·", "·", "·", "0", "·", "·", "·"],
      types: ["sam", "norm", "norm", "norm", "khali", "norm", "norm", "norm"]
    },
    dadra: {
      name: "Dadra (6 Matras)",
      matras: 6,
      subdivisions: [3, 3],
      bols: ["Dha", "Dhi", "Na", "Dha", "Ti", "Na"],
      signs: ["X", "·", "·", "0", "·", "·"],
      types: ["sam", "norm", "norm", "khali", "norm", "norm"]
    },
    four_four: {
      name: "4/4 Rhythm (Pure Tabla)",
      matras: 4,
      subdivisions: [4],
      bols: ["Dha", "Na", "Tin", "Na"],
      signs: ["X", "2", "0", "3"],
      types: ["sam", "norm", "norm", "norm"]
    },
    three_four: {
      name: "3/4 Rhythm (Pure Tabla)",
      matras: 3,
      subdivisions: [3],
      bols: ["Dha", "Tin", "Tin"],
      signs: ["X", "2", "3"],
      types: ["sam", "norm", "norm"]
    }
  };

  // -------------------------------------------------------------------------
  // 2. AUDIO CONTEXT MANAGER FOR PURE TABLA
  // -------------------------------------------------------------------------
  let audioCtx = null;
  let masterGain = null;
  let metroMasterGain = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.9, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);

      metroMasterGain = audioCtx.createGain();
      metroMasterGain.gain.setValueAtTime(0.85, audioCtx.currentTime);
      metroMasterGain.connect(masterGain);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // -------------------------------------------------------------------------
  // 3. MASTER METRONOME (PURE TABLA SOUND ONLY)
  // -------------------------------------------------------------------------
  const Metronome = {
    isPlaying: false,
    bpm: 80,
    taalId: "teentaal",

    lookahead: 25.0,
    scheduleAheadTime: 0.1,
    nextNoteTime: 0.0,
    currentMatra: 0,
    cycleCount: 1,
    timerID: null,

    tapTimes: [],
    syncTanpura: true,

    start() {
      initAudio();
      if (this.isPlaying) return;
      // Real tabla samples: make sure they are decoded before the first beat
      if (window.RealSounds && !RealSounds.ready("tabla") && !this._loadFailed) {
        if (this._starting) return;
        this._starting = true;
        const bolDisplay = document.getElementById("metro-active-bol");
        if (bolDisplay) bolDisplay.textContent = "Loading tabla recordings…";
        RealSounds.loadKind("tabla").then((ok) => {
          this._starting = false;
          if (!ok) this._loadFailed = true; // fall back to synthesized strokes
          this.start();
        });
        return;
      }
      this.isPlaying = true;
      this.currentMatra = 0;
      this.cycleCount = 1;
      this.nextNoteTime = audioCtx.currentTime + 0.05;

      this.timerID = setInterval(() => this.scheduler(), this.lookahead);
      this.updateUI();

      // If Tanpura sync is checked and not playing, start it
      if (this.syncTanpura && !TanpuraPlayer.isPlaying) {
        TanpuraPlayer.play();
      }
    },

    stop() {
      this.isPlaying = false;
      if (this.timerID) {
        clearInterval(this.timerID);
        this.timerID = null;
      }
      this.clearActiveBeats();
      this.updateUI();
    },

    toggle() {
      if (this.isPlaying) this.stop();
      else this.start();
    },

    setBpm(newBpm) {
      this.bpm = Math.max(30, Math.min(260, parseInt(newBpm, 10) || 80));
      const input = document.getElementById("metro-bpm-input");
      const slider = document.getElementById("metro-bpm-slider");
      if (input) input.textContent = this.bpm;
      if (slider) slider.value = this.bpm;
      this.updateLayaChips();
    },

    setTaal(taalId) {
      if (TAALS[taalId]) {
        this.taalId = taalId;
        this.currentMatra = 0;
        this.cycleCount = 1;
        renderBeatRibbon();
        this.updateUI();
      }
    },

    scheduler() {
      while (this.nextNoteTime < audioCtx.currentTime + this.scheduleAheadTime) {
        this.scheduleBeat(this.currentMatra, this.nextNoteTime);
        this.advanceBeat();
      }
    },

    advanceBeat() {
      const taal = TAALS[this.taalId];
      const secondsPerBeat = 60.0 / this.bpm;
      this.nextNoteTime += secondsPerBeat;
      this.currentMatra++;
      if (this.currentMatra >= taal.matras) {
        this.currentMatra = 0;
        this.cycleCount++;
      }
    },

    scheduleBeat(matraIndex, time) {
      const taal = TAALS[this.taalId];
      const isSam = matraIndex === 0;
      const bol = taal.bols[matraIndex] || "";
      const type = taal.types[matraIndex] || "norm";

      // Real recorded tabla strokes (re-tuned to the C tanpura); oscillator synth only as fallback
      const usedReal = window.RealSounds && RealSounds.playBol(audioCtx, metroMasterGain, bol, time, {
        isSam, type, beatSec: 60.0 / this.bpm
      });
      if (!usedReal) playPureTablaSound(type, isSam, bol, time);

      const delayMs = Math.max(0, (time - audioCtx.currentTime) * 1000);
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.highlightBeat(matraIndex, bol, type);
      }, delayMs);
    },

    highlightBeat(matraIndex, bol, type) {
      const ribbon = document.getElementById("metro-beat-ribbon");
      if (!ribbon) return;

      const boxes = ribbon.querySelectorAll(".beat-box");
      boxes.forEach((box, idx) => {
        if (idx === matraIndex) box.classList.add("active");
        else box.classList.remove("active");
      });

      const bolDisplay = document.getElementById("metro-active-bol");
      if (bolDisplay) {
        const typeLabel = type === "sam" ? " [SAM - X]" : type === "khali" ? " [KHALI - 0]" : type === "tali" ? " [TALI]" : "";
        bolDisplay.innerHTML = `Matra ${matraIndex + 1}: <strong>${bol}</strong>${typeLabel}`;
      }

      const cycleDisplay = document.getElementById("metro-cycle-counter");
      if (cycleDisplay) {
        cycleDisplay.textContent = `Avartan (Cycle) #${this.cycleCount}`;
      }
    },

    clearActiveBeats() {
      const ribbon = document.getElementById("metro-beat-ribbon");
      if (ribbon) {
        ribbon.querySelectorAll(".beat-box").forEach(b => b.classList.remove("active"));
      }
      const bolDisplay = document.getElementById("metro-active-bol");
      if (bolDisplay) bolDisplay.textContent = "Tabla Metronome Paused";
    },

    handleTapTempo() {
      const now = performance.now();
      this.tapTimes.push(now);
      if (this.tapTimes.length > 5) this.tapTimes.shift();

      if (this.tapTimes.length >= 2) {
        let intervals = [];
        for (let i = 1; i < this.tapTimes.length; i++) {
          intervals.push(this.tapTimes[i] - this.tapTimes[i - 1]);
        }
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        if (avgInterval > 150 && avgInterval < 3000) {
          const calculatedBpm = Math.round(60000 / avgInterval);
          this.setBpm(calculatedBpm);
        }
      }
    },

    updateUI() {
      const playBtn = document.getElementById("btn-metro-play");
      const syncBadge = document.getElementById("metro-sync-badge");
      if (playBtn) {
        if (this.isPlaying) {
          playBtn.classList.add("playing");
          playBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            <span>Stop Tabla Metronome</span>
          `;
        } else {
          playBtn.classList.remove("playing");
          playBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            <span>Start Tabla Metronome</span>
          `;
        }
      }
      if (syncBadge) {
        if (this.isPlaying) syncBadge.classList.add("active");
        else syncBadge.classList.remove("active");
      }
    },

    updateLayaChips() {
      const chips = document.querySelectorAll(".laya-chip");
      chips.forEach(chip => {
        const val = parseInt(chip.dataset.bpm, 10);
        if (Math.abs(val - this.bpm) <= 5) chip.classList.add("active");
        else chip.classList.remove("active");
      });
    }
  };

  // -------------------------------------------------------------------------
  // 4. PURE ACOUSTIC TABLA SYNTHESIZER ENGINE (TUNED TO SCALE C)
  // -------------------------------------------------------------------------

  let tablaNoiseBuffer = null;
  function getTablaNoiseBuffer(ctx) {
    if (!tablaNoiseBuffer) {
      const sampleRate = ctx.sampleRate;
      const bufferSize = Math.floor(sampleRate * 0.04);
      tablaNoiseBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = tablaNoiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.007));
      }
    }
    return tablaNoiseBuffer;
  }

  // Pure Dayan tuned to concert C Scale (261.63 Hz) to match the C Scale Tanpura audio
  function getDayanTuningPitch() {
    return SCALE_C.baseFreq;
  }

  // 1. Bayan (Resonant bass kettle drum with heel pitch glide)
  function playBayan(t, isSam, modAmount = 1.0) {
    const ctx = audioCtx;
    const now = t;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(isSam ? 240 : 210, now);
    filter.Q.setValueAtTime(2.2, now);

    osc.type = "sine";
    const startFreq = isSam ? 122 : 112;
    const targetFreq = isSam ? 64 : 70;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.22);

    const peakGain = (isSam ? 0.72 : 0.58) * modAmount;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isSam ? 0.48 : 0.38));

    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(startFreq * 1.95, now);
    subOsc.frequency.exponentialRampToValueAtTime(targetFreq * 1.95, now + 0.18);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(peakGain * 0.22, now + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(metroMasterGain);

    osc.start(now);
    subOsc.start(now);
    const stopTime = now + 0.5;
    osc.stop(stopTime);
    subOsc.stop(stopTime);
  }

  // 2. Dayan Rim Strike (Na / Ta) - Bright, crisp, metallic ringing kani
  function playDayanRim(t, isSam, pitch) {
    const ctx = audioCtx;
    const now = t;
    const f0 = pitch;

    const noiseBuffer = getTablaNoiseBuffer(ctx);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(3200, now);
    noiseFilter.Q.setValueAtTime(3.0, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(isSam ? 0.45 : 0.35, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(metroMasterGain);
    noiseSource.start(now);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const rimFilter = ctx.createBiquadFilter();
    const toneGain = ctx.createGain();

    const ringFreq = f0 * 2.0; // Octave harmonic ring
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(ringFreq, now);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(ringFreq * 1.5, now);

    rimFilter.type = "peaking";
    rimFilter.frequency.setValueAtTime(ringFreq, now);
    rimFilter.Q.setValueAtTime(5.0, now);
    rimFilter.gain.setValueAtTime(6.0, now);

    toneGain.gain.setValueAtTime(0.0001, now);
    toneGain.gain.linearRampToValueAtTime(isSam ? 0.55 : 0.42, now + 0.004);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, now + (isSam ? 0.32 : 0.24));

    osc1.connect(rimFilter);
    osc2.connect(rimFilter);
    rimFilter.connect(toneGain);
    toneGain.connect(metroMasterGain);

    osc1.start(now);
    osc2.start(now);
    const stopTime = now + 0.35;
    osc1.stop(stopTime);
    osc2.stop(stopTime);
  }

  // 3. Dayan Maidan Strike (Tin / Ti / Tun) - Sweet, open, singing tone
  function playDayanMaidan(t, isSam, pitch) {
    const ctx = audioCtx;
    const now = t;
    const f0 = pitch;

    const noiseBuffer = getTablaNoiseBuffer(ctx);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(1800, now);
    noiseFilter.Q.setValueAtTime(2.0, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.2, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(metroMasterGain);
    noiseSource.start(now);

    const osc = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    const toneGain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(f0, now);

    oscHarm.type = "sine";
    oscHarm.frequency.setValueAtTime(f0 * 2, now);

    toneGain.gain.setValueAtTime(0.0001, now);
    toneGain.gain.linearRampToValueAtTime(isSam ? 0.6 : 0.45, now + 0.007);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, now + (isSam ? 0.45 : 0.35));

    osc.connect(toneGain);
    oscHarm.connect(toneGain);
    toneGain.connect(metroMasterGain);

    osc.start(now);
    oscHarm.start(now);
    const stopTime = now + 0.48;
    osc.stop(stopTime);
    oscHarm.stop(stopTime);
  }

  // 4. Kat / Ka - Muted flat palm slap on Bayan
  function playKat(t) {
    const ctx = audioCtx;
    const now = t;

    const noiseBuffer = getTablaNoiseBuffer(ctx);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(320, now);
    filter.Q.setValueAtTime(1.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.48, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(metroMasterGain);
    noiseSource.start(now);
  }

  // Pure Acoustic Tabla Bol Dispatcher
  function playPureTablaSound(type, isSam, bol, time) {
    initAudio();
    const t = (typeof time === "number" && isFinite(time)) ? time : (audioCtx ? audioCtx.currentTime : 0);
    const b = (bol || "").toLowerCase().trim();
    const pitch = getDayanTuningPitch();

    // 1. COMPOUND STROKES (Bayan + Dayan together)
    if (b.includes("dha")) {
      playBayan(t, isSam, 1.0);
      playDayanRim(t, isSam, pitch);
    } else if (b.includes("dhin") || b.includes("dhi")) {
      playBayan(t, isSam, 0.95);
      playDayanMaidan(t, isSam, pitch);
    }
    // 2. BAYAN ALONE STROKES
    else if (b.includes("ge") || b.includes("ghe") || b.includes("ga")) {
      playBayan(t, isSam, 0.9);
    }
    // 3. DAYAN RIM STROKES
    else if (b.includes("na") || b.includes("ta") || b.includes("tra")) {
      playDayanRim(t, isSam, pitch);
    }
    // 4. DAYAN OPEN MAIDAN / SYAHI STROKES
    else if (b.includes("tin") || b.includes("ti") || b.includes("tu") || b.includes("tun")) {
      playDayanMaidan(t, isSam, pitch);
    }
    // 5. MUTED / CLOSED SLAPS
    else if (b.includes("kat") || b.includes("ka") || b.includes("ki") || b.includes("ke")) {
      playKat(t);
    }
    // 6. STANDARD TIME SIGNATURES
    else {
      if (isSam) {
        playBayan(t, true, 1.0);
        playDayanRim(t, true, pitch);
      } else {
        playDayanRim(t, false, pitch);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. C SCALE TANPURA AUDIO PLAYER ENGINE
  // -------------------------------------------------------------------------
  const TanpuraPlayer = {
    audio: null,
    isPlaying: false,
    volume: 0.85,

    init() {
      if (this.audio) return;

      this.audio = new Audio();
      this.audio.loop = true;
      this.audio.preload = "auto";
      this.audio.volume = this.volume;

      // Primary source from data/music folder, fallback to frontend/audio
      const primaryPath = "../../data/music/C Scale Tanpura.mp3";
      const fallbackPath = "../audio/C Scale Tanpura.mp3";
      this.audio.src = primaryPath;

      this.audio.onerror = () => {
        if (this.audio.src.includes("data/music")) {
          this.audio.src = fallbackPath;
        }
      };

      // Progress updates
      this.audio.addEventListener("timeupdate", () => {
        this.updateProgress();
      });

      this.audio.addEventListener("loadedmetadata", () => {
        this.updateProgress();
      });
    },

    play() {
      this.init();
      this.audio.play().then(() => {
        this.isPlaying = true;
        this.updateUI();
      }).catch((e) => {
        console.warn("Audio play prevented:", e);
      });
    },

    pause() {
      if (this.audio) {
        this.audio.pause();
      }
      this.isPlaying = false;
      this.updateUI();
    },

    toggle() {
      if (this.isPlaying) this.pause();
      else this.play();
    },

    seek(percent) {
      if (this.audio && this.audio.duration) {
        this.audio.currentTime = (percent / 100) * this.audio.duration;
      }
    },

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, parseFloat(val) || 0.85));
      if (this.audio) {
        this.audio.volume = this.volume;
      }
      const valDisplay = document.getElementById("tanpura-volume-val");
      if (valDisplay) {
        valDisplay.textContent = `${Math.round(this.volume * 100)}%`;
      }
    },

    formatTime(seconds) {
      if (isNaN(seconds) || seconds === Infinity) return "--:--";
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
    },

    updateProgress() {
      if (!this.audio) return;
      const cur = this.audio.currentTime || 0;
      const dur = this.audio.duration || 0;

      const timeDisplay = document.getElementById("audio-time-display");
      if (timeDisplay) {
        timeDisplay.textContent = `${this.formatTime(cur)} / ${this.formatTime(dur)}`;
      }

      const seekBar = document.getElementById("tanpura-seek-bar");
      if (seekBar && dur > 0) {
        seekBar.value = (cur / dur) * 100;
      }
    },

    updateUI() {
      const btn = document.getElementById("btn-tanpura-toggle");
      const board = document.getElementById("tanpura-audio-board");

      if (btn) {
        if (this.isPlaying) {
          btn.classList.add("playing");
          btn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            <span>Tanpura: Playing</span>
          `;
          if (board) board.classList.add("is-playing");
        } else {
          btn.classList.remove("playing");
          btn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            <span>Start C Scale Tanpura</span>
          `;
          if (board) board.classList.remove("is-playing");
        }
      }
    }
  };

  // -------------------------------------------------------------------------
  // 6. UI RENDERERS & EVENT BINDINGS
  // -------------------------------------------------------------------------

  function renderBeatRibbon() {
    const ribbon = document.getElementById("metro-beat-ribbon");
    if (!ribbon) return;

    const taal = TAALS[Metronome.taalId];
    ribbon.innerHTML = "";

    for (let i = 0; i < taal.matras; i++) {
      const box = document.createElement("div");
      box.className = `beat-box ${taal.types[i] === "sam" ? "is-sam" : taal.types[i] === "khali" ? "is-khali" : taal.types[i] === "tali" ? "is-tali" : ""}`;
      box.innerHTML = `
        <span class="beat-num">${i + 1}</span>
        <span class="beat-sign">${taal.signs[i]}</span>
        <span class="beat-bol-tag">${taal.bols[i] || ""}</span>
      `;
      ribbon.appendChild(box);
    }
  }

  function setupKeyboardShortcuts() {
    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;

      if (e.key === " ") {
        e.preventDefault();
        Metronome.toggle();
      } else if (e.key.toLowerCase() === "t") {
        e.preventDefault();
        TanpuraPlayer.toggle();
      }
    });
  }

  function applyPracticePreset(presetId) {
    initAudio();
    TanpuraPlayer.play();

    if (presetId === "yaman") {
      Metronome.setTaal("teentaal");
      Metronome.setBpm(60);
      Metronome.start();
    } else if (presetId === "teentaal") {
      Metronome.setTaal("teentaal");
      Metronome.setBpm(90);
      Metronome.start();
    } else if (presetId === "bhairav") {
      Metronome.setTaal("keherwa");
      Metronome.setBpm(80);
      Metronome.start();
    }
  }

  function initPracticeRoom() {
    renderBeatRibbon();
    setupKeyboardShortcuts();
    TanpuraPlayer.init();

    // Metronome Event Listeners
    const btnMetroPlay = document.getElementById("btn-metro-play");
    if (btnMetroPlay) btnMetroPlay.onclick = () => Metronome.toggle();

    const bpmSlider = document.getElementById("metro-bpm-slider");
    if (bpmSlider) {
      bpmSlider.oninput = (e) => Metronome.setBpm(e.target.value);
    }

    const btnBpmMinus = document.getElementById("btn-bpm-minus");
    if (btnBpmMinus) btnBpmMinus.onclick = () => Metronome.setBpm(Metronome.bpm - 1);

    const btnBpmPlus = document.getElementById("btn-bpm-plus");
    if (btnBpmPlus) btnBpmPlus.onclick = () => Metronome.setBpm(Metronome.bpm + 1);

    const btnTap = document.getElementById("btn-metro-tap");
    if (btnTap) btnTap.onclick = () => Metronome.handleTapTempo();

    const taalSelect = document.getElementById("metro-taal-select");
    if (taalSelect) {
      taalSelect.onchange = (e) => Metronome.setTaal(e.target.value);
    }

    // Laya Chips
    document.querySelectorAll(".laya-chip").forEach(chip => {
      chip.onclick = () => {
        const bpm = parseInt(chip.dataset.bpm, 10);
        Metronome.setBpm(bpm);
      };
    });

    // Tanpura Sync Checkbox
    const syncTanpuraCheck = document.getElementById("metro-sync-tanpura");
    if (syncTanpuraCheck) {
      syncTanpuraCheck.onchange = (e) => {
        Metronome.syncTanpura = e.target.checked;
      };
    }

    // Tanpura Audio Player Event Listeners
    const btnTanpuraToggle = document.getElementById("btn-tanpura-toggle");
    if (btnTanpuraToggle) {
      btnTanpuraToggle.onclick = () => TanpuraPlayer.toggle();
    }

    const volumeSlider = document.getElementById("tanpura-volume-slider");
    if (volumeSlider) {
      volumeSlider.oninput = (e) => TanpuraPlayer.setVolume(e.target.value);
    }

    const seekBar = document.getElementById("tanpura-seek-bar");
    if (seekBar) {
      seekBar.oninput = (e) => TanpuraPlayer.seek(e.target.value);
    }

    // Preset buttons
    document.querySelectorAll("[data-practice-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.practicePreset;
        applyPracticePreset(preset);
      });
    });
  }

  function boot() {
    if (document.querySelector("[data-page-content]") && !document.querySelector("main.content")) {
      setTimeout(boot, 20);
      return;
    }
    initPracticeRoom();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  // Expose internals for riyaaz-sessions.js integration
  if (window.RealSounds) RealSounds.preload(["tabla"]);

  window._PracticeRoom = { Metronome, TanpuraPlayer, applyPracticePreset, playPureTablaSound, initAudio };
})();
