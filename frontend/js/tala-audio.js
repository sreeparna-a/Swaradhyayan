/* ============================================================
   Swaradhyayan — Tala Audio & Practice Scheduler
   Plays REAL recorded tabla WAV samples via window.RealSounds
   (frontend/audio/samples/tabla/*) and optional tanpura drone loop.
   Provides accurate BPM timing (30–180 BPM), laya presets, Dugun/Tigun/Chaugun
   subdivisions, metronome clicks, clap-along cues, and independent practice mode.
   ============================================================ */
(function (root) {
  "use strict";

  let ctx = null;
  let masterGain = null;
  let droneHandle = null;
  let playing = false;
  let paused = false;
  let timerId = null;

  let state = {
    tala: null,
    matras: [],
    bpm: 96,
    speed: 1,
    factor: 1, // 1 = basic, 2 = dugun, 3 = tigun, 4 = chaugun
    loop: true,
    volume: 0.85,
    metronome: false,
    drone: false,
    mode: "listen", // listen | follow | clap | independent
    currentStep: -1, // 0..totalSteps-1
    onStep: null,
    onState: null,
    onCycleEnd: null,
    startedAt: 0,
    cyclesCompleted: 0
  };

  function ensureAudio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = state.volume;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function preloadAssets() {
    if (root.RealSounds) {
      return root.RealSounds.preload(["tabla", "drone"]);
    }
    return Promise.resolve([false, false]);
  }

  function hasRealSamples() {
    return !!(root.RealSounds && root.RealSounds.ready("tabla"));
  }

  // Crisp woodblock metronome pulse (used only when metronome toggle is on)
  function playClick(isSam, isAccent) {
    const c = ensureAudio();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isSam ? 1180 : isAccent ? 880 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(isSam ? 540 : 320, now + 0.045);
    g.gain.setValueAtTime(isSam ? 0.35 : isAccent ? 0.22 : 0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Soft percussive clap cue for Sam/Tali in clap-along mode
  function playClapCue(isSam) {
    const c = ensureAudio();
    if (!c) return;
    const now = c.currentTime;
    const len = Math.floor(c.sampleRate * 0.045);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = isSam ? 1500 : 1200;
    filter.Q.value = 1.6;
    const g = c.createGain();
    g.gain.value = isSam ? 0.42 : 0.26;
    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now);
  }

  function playSingleBol(bol, role, beatSec) {
    const c = ensureAudio();
    if (!c || !bol || bol === "-") return;
    const bolType = role === "sam" || role === "sam-khali"
      ? (role === "sam-khali" ? "khali" : "sam")
      : role === "tali" ? "tali" : role === "khali" ? "khali" : "norm";

    if (root.RealSounds && root.RealSounds.ready("tabla")) {
      root.RealSounds.playBol(c, masterGain, bol, c.currentTime + 0.005, {
        type: bolType,
        beatSec: beatSec || 0.5
      });
    } else if (root.RealSounds) {
      // Load real samples on demand and play once ready
      root.RealSounds.loadKind("tabla").then((ok) => {
        if (ok) {
          root.RealSounds.playBol(c, masterGain, bol, c.currentTime + 0.01, {
            type: bolType,
            beatSec: beatSec || 0.5
          });
        }
      });
    }
  }

  function syncDrone() {
    if (droneHandle) {
      try { droneHandle.stop(); } catch (e) {}
      droneHandle = null;
    }
    if (playing && state.drone) {
      const c = ensureAudio();
      if (!c || !root.RealSounds) return;
      if (root.RealSounds.ready("drone")) {
        droneHandle = root.RealSounds.startDrone(c, masterGain, root.RealSounds.TONIC_HZ, 0.35);
      } else {
        root.RealSounds.loadKind("drone").then((ok) => {
          if (ok && playing && state.drone && !droneHandle) {
            droneHandle = root.RealSounds.startDrone(c, masterGain, root.RealSounds.TONIC_HZ, 0.35);
          }
        });
      }
    }
  }

  function notifyState() {
    if (state.onState) state.onState({ playing, paused, currentStep: state.currentStep, cyclesCompleted: state.cyclesCompleted });
  }

  function clearTick() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function tick() {
    if (!playing || !state.matras.length) return;
    const n = state.matras.length;
    const factor = Math.max(1, state.factor || 1);
    const totalSubSteps = n * factor;
    const beatMs = (60000 / Math.max(30, Math.min(180, state.bpm))) / Math.max(0.25, state.speed);
    const stepMs = beatMs / factor;

    const nextStep = (state.currentStep + 1);
    if (nextStep >= totalSubSteps) {
      state.cyclesCompleted += 1;
      if (state.onCycleEnd) state.onCycleEnd(state.cyclesCompleted);
      if (!state.loop) {
        stop();
        return;
      }
      state.currentStep = 0;
    } else {
      state.currentStep = nextStep;
    }

    const matraIdx = Math.floor(state.currentStep / factor);
    const bolIdx = state.currentStep % n;
    const isMatraBoundary = (state.currentStep % factor) === 0;
    const activeMatra = state.matras[matraIdx];
    const bolItem = state.matras[bolIdx];

    // Play audio according to practice mode
    const muteTabla = state.mode === "independent";
    if (!muteTabla && bolItem && bolItem.bol !== "-") {
      playSingleBol(bolItem.bol, bolItem.role, stepMs / 1000);
    }

    if (isMatraBoundary && activeMatra) {
      if (state.metronome) {
        playClick(activeMatra.isSam, activeMatra.isTali || activeMatra.isKhali);
      }
      if (state.mode === "clap" && (activeMatra.isSam || activeMatra.isTali)) {
        playClapCue(activeMatra.isSam);
      }
    }

    if (state.onStep && activeMatra) {
      state.onStep(activeMatra, bolItem, state.currentStep, isMatraBoundary);
    }

    timerId = setTimeout(tick, stepMs);
  }

  function start(opts) {
    if (opts) Object.assign(state, opts);
    if (!state.tala) return;
    if (!state.matras.length && root.TalaData) {
      state.matras = root.TalaData.getMatras(state.tala);
    }
    ensureAudio();
    preloadAssets().then(() => {
      if (!playing) return;
      syncDrone();
    });
    clearTick();
    if (!paused) {
      state.currentStep = -1;
      state.cyclesCompleted = 0;
      state.startedAt = Date.now();
    }
    playing = true;
    paused = false;
    syncDrone();
    notifyState();
    tick();
  }

  function pause() {
    if (!playing) return;
    clearTick();
    playing = false;
    paused = true;
    syncDrone();
    notifyState();
  }

  function stop() {
    clearTick();
    playing = false;
    paused = false;
    state.currentStep = -1;
    syncDrone();
    notifyState();
  }

  function update(patch) {
    Object.assign(state, patch);
    if (masterGain && typeof patch.volume === "number") {
      masterGain.gain.value = Math.max(0, Math.min(1, patch.volume));
    }
    if ("drone" in patch) {
      syncDrone();
    }
  }

  function getState() {
    return Object.assign({}, state, { playing, paused });
  }

  function getElapsedSeconds() {
    return state.startedAt ? Math.max(1, (Date.now() - state.startedAt) / 1000) : 0;
  }

  // Trigger preload gracefully on script load
  preloadAssets();

  root.TalaAudio = {
    preloadAssets,
    hasRealSamples,
    playSingleBol,
    start,
    pause,
    stop,
    update,
    getState,
    getElapsedSeconds,
    isPlaying: () => playing,
    isPaused: () => paused
  };
})(window);
