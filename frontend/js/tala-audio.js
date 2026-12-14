/* ============================================================
   Swaradhyayan — Authentic Tabla Audio & Lookahead Scheduler
   Uses REAL recorded 44.1 kHz / 16-bit tabla WAV samples from
   frontend/audio/samples/tabla/ (Naad by Oormi Creations, MIT).
   Also supports loading custom user/educator bol recordings.

   Key guarantees:
   - Exact bol-to-sample mapping (including two-stroke Tete = Ti + Ta).
   - Sample-accurate Web Audio API lookahead scheduling (no drift/jitter).
   - Natural playbackRate = 1.0 (changing BPM never pitch-shifts or distorts).
   - Active source-node tracking: zero overlapping playback on stop/switch/restart.
   ============================================================ */
(function (root) {
  "use strict";

  const SAMPLE_BASE = (function () {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/js\/tala-audio\.js.*$/, "audio/samples/") : "../audio/samples/";
  })();

  // Authentic bol-to-recorded-sample-family mapping.
  // Each entry is a list of [sampleFamily, offsetInBeats, gainScale, preferShortTake].
  const BOL_SAMPLE_MAP = {
    dha:  [["Dha", 0, 1.00, false]],
    dhin: [["Dhin", 0, 1.00, false]],
    dhi:  [["Dhin", 0, 0.96, false]],
    dhit: [["Dhit", 0, 0.95, false]],
    dhun: [["Dhun", 0, 0.98, false]],
    na:   [["Na", 0, 0.96, false]],
    tin:  [["Tin", 0, 0.94, false]],
    ta:   [["Ta", 0, 0.94, true]],
    ti:   [["Ti", 0, 0.92, true]],
    te:   [["Ti", 0, 0.92, true]],
    tete: [["Ti", 0, 0.90, true], ["Ta", 0.5, 0.94, true]],
    tite: [["Ti", 0, 0.90, true], ["Ta", 0.5, 0.94, true]],
    tita: [["Ti", 0, 0.90, true], ["Ta", 0.5, 0.94, true]],
    ge:   [["Ge", 0, 0.98, false]],
    ghe:  [["Ge", 0, 0.98, false]],
    ga:   [["Ga", 0, 0.98, false]],
    ka:   [["Ke", 0, 0.88, false]],
    ke:   [["Ke", 0, 0.88, false]],
    ki:   [["Ke", 0, 0.86, true]],
    kat:  [["Ke", 0, 0.94, true]],
    tu:   [["Tun", 0, 0.96, false]],
    tun:  [["Tun", 0, 0.96, false]],
    dhage: [["Dha", 0, 1.00, false], ["Ge", 0.5, 0.90, false]],
    tirakita: [["Ti", 0, 0.88, true], ["Ta", 0.25, 0.90, true], ["Ke", 0.5, 0.84, true], ["Ta", 0.75, 0.90, true]]
  };

  let ctx = null;
  let masterGain = null;
  let droneHandle = null;
  let schedulerTimer = null;
  let visualTimers = [];
  let activeSources = new Set();

  const sampleBuffers = {};     // family -> [AudioBuffer, ...]
  const customBuffers = {};     // normalizedBol -> AudioBuffer
  const rrIndex = {};           // round-robin take index per family
  let manifestLoaded = false;
  let loadPromise = null;

  const LOOKAHEAD_SEC = 0.14;
  const SCHEDULE_INTERVAL_MS = 28;

  let playing = false;
  let paused = false;
  let nextNoteTime = 0;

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
    currentStep: 0,
    startedAt: 0,
    cyclesCompleted: 0,
    onStep: null,
    onState: null,
    onCycleEnd: null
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

  function fetchDecode(url) {
    return fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(url + " HTTP " + r.status);
        return r.arrayBuffer();
      })
      .then((ab) => {
        const c = ensureAudio();
        if (!c) throw new Error("Web Audio unavailable");
        return new Promise((res, rej) => c.decodeAudioData(ab, res, rej));
      });
  }

  function preloadAssets() {
    if (manifestLoaded) return Promise.resolve(true);
    if (loadPromise) return loadPromise;

    loadPromise = fetch(SAMPLE_BASE + "tabla/manifest.json")
      .then((r) => r.json())
      .then((manifest) => {
        const jobs = [];
        Object.keys(manifest).forEach((family) => {
          sampleBuffers[family] = [];
          manifest[family].forEach((filename) => {
            jobs.push(
              fetchDecode(SAMPLE_BASE + "tabla/" + filename)
                .then((buf) => sampleBuffers[family].push(buf))
                .catch((err) => console.warn("[TalaAudio] failed to decode", filename, err))
            );
          });
        });
        return Promise.all(jobs);
      })
      .then(() => {
        manifestLoaded = true;
        if (root.RealSounds) {
          root.RealSounds.loadKind("drone").catch(() => {});
        }
        return true;
      })
      .catch((err) => {
        console.warn("[TalaAudio] sample preload failed:", err);
        loadPromise = null;
        return false;
      });

    return loadPromise;
  }

  function normalizeBol(bol) {
    return String(bol || "").toLowerCase().replace(/[^a-z]/g, "");
  }

  function registerSource(src, gainNode) {
    const entry = { src, gainNode };
    activeSources.add(entry);
    src.onended = () => activeSources.delete(entry);
  }

  function stopAllActiveSources() {
    const c = ctx;
    const now = c ? c.currentTime : 0;
    activeSources.forEach(({ src, gainNode }) => {
      try {
        if (gainNode && c) {
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value), now);
          gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.025);
        }
        src.stop(c ? now + 0.03 : 0);
      } catch (e) { /* already stopped */ }
    });
    activeSources.clear();
  }

  function clearVisualTimers() {
    visualTimers.forEach(clearTimeout);
    visualTimers = [];
  }

  function pickTake(family, preferShort) {
    const takes = sampleBuffers[family];
    if (!takes || !takes.length) return null;
    if (preferShort && takes.length > 1) {
      let shortest = takes[0];
      for (let i = 1; i < takes.length; i++) {
        if (takes[i].duration < shortest.duration) shortest = takes[i];
      }
      return shortest;
    }
    const idx = rrIndex[family] || 0;
    rrIndex[family] = (idx + 1) % takes.length;
    return takes[idx];
  }

  function scheduleBolAt(bol, role, when, beatSec) {
    const c = ensureAudio();
    if (!c || !masterGain) return;
    const key = normalizeBol(bol);
    if (!key || key === "-") return;

    const accent = role === "sam" ? 1.00
      : role === "sam-khali" ? 0.80
      : role === "tali" ? 0.90
      : role === "khali" ? 0.78
      : 0.84;

    // 1. Custom uploaded sample always takes priority if provided for this bol
    if (customBuffers[key]) {
      const src = c.createBufferSource();
      src.buffer = customBuffers[key];
      src.playbackRate.value = 1.0; // authentic pitch, never distorted
      const g = c.createGain();
      g.gain.setValueAtTime(accent, when);
      src.connect(g);
      g.connect(masterGain);
      registerSource(src, g);
      src.start(when);
      return;
    }

    // 2. Authentic recorded Naad tabla sample mapping
    const recipe = BOL_SAMPLE_MAP[key];
    if (!recipe) {
      console.warn("[TalaAudio] unmapped bol:", bol);
      return;
    }

    recipe.forEach(([family, offsetBeats, gainScale, preferShort]) => {
      const buf = pickTake(family, preferShort);
      if (!buf) return;
      const src = c.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = 1.0; // preserve true dayan/bayan resonance
      const g = c.createGain();
      const hitTime = when + offsetBeats * beatSec;
      const peak = accent * gainScale;
      g.gain.setValueAtTime(peak, hitTime);
      src.connect(g);
      g.connect(masterGain);
      registerSource(src, g);
      src.start(hitTime);
    });
  }

  function scheduleMetronomeAt(when, isSam, isAccent) {
    const c = ensureAudio();
    if (!c || !masterGain) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(isSam ? 980 : isAccent ? 740 : 540, when);
    g.gain.setValueAtTime(isSam ? 0.14 : isAccent ? 0.09 : 0.055, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
    osc.connect(g);
    g.connect(masterGain);
    registerSource(osc, g);
    osc.start(when);
    osc.stop(when + 0.055);
  }

  function scheduleClapAt(when, isSam) {
    const c = ensureAudio();
    if (!c || !masterGain) return;
    const len = Math.floor(c.sampleRate * 0.04);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = isSam ? 1450 : 1180;
    bp.Q.value = 1.6;
    const g = c.createGain();
    g.gain.setValueAtTime(isSam ? 0.28 : 0.18, when);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    registerSource(src, g);
    src.start(when);
  }

  function syncDrone() {
    if (droneHandle) {
      try { droneHandle.stop(); } catch (e) {}
      droneHandle = null;
    }
    if (playing && state.drone && root.RealSounds) {
      const c = ensureAudio();
      if (!c) return;
      if (root.RealSounds.ready("drone")) {
        droneHandle = root.RealSounds.startDrone(c, masterGain, root.RealSounds.TONIC_HZ, 0.30);
      } else {
        root.RealSounds.loadKind("drone").then((ok) => {
          if (ok && playing && state.drone && !droneHandle) {
            droneHandle = root.RealSounds.startDrone(c, masterGain, root.RealSounds.TONIC_HZ, 0.30);
          }
        });
      }
    }
  }

  function notifyState() {
    if (state.onState) {
      state.onState({
        playing,
        paused,
        currentStep: state.currentStep,
        cyclesCompleted: state.cyclesCompleted
      });
    }
  }

  function scheduler() {
    if (!playing || !state.matras.length) return;
    const c = ensureAudio();
    if (!c) return;

    const n = state.matras.length;
    const factor = Math.max(1, state.factor || 1);
    const totalSubSteps = n * factor;
    const bpm = Math.max(30, Math.min(180, Number(state.bpm) || 96));
    const speed = Math.max(0.25, Number(state.speed) || 1);
    const beatSec = (60 / bpm) / speed;
    const stepSec = beatSec / factor;

    while (nextNoteTime < c.currentTime + LOOKAHEAD_SEC) {
      const step = state.currentStep;
      const matraIdx = Math.floor(step / factor);
      const bolIdx = step % n;
      const isMatraBoundary = (step % factor) === 0;
      const activeMatra = state.matras[matraIdx];
      const bolItem = state.matras[bolIdx];
      const scheduledTime = nextNoteTime;

      // Schedule authentic tabla stroke
      if (state.mode !== "independent" && bolItem && bolItem.bol !== "-") {
        scheduleBolAt(bolItem.bol, bolItem.role, scheduledTime, stepSec);
      }

      // Schedule optional metronome & clap cue
      if (isMatraBoundary && activeMatra) {
        if (state.metronome) {
          scheduleMetronomeAt(scheduledTime, activeMatra.isSam, activeMatra.isTali || activeMatra.isKhali);
        }
        if (state.mode === "clap" && (activeMatra.isSam || activeMatra.isTali)) {
          scheduleClapAt(scheduledTime, activeMatra.isSam);
        }
      }

      // Fire visual indicator in sync with scheduled audio time
      const delayMs = Math.max(0, (scheduledTime - c.currentTime) * 1000);
      const vt = setTimeout(() => {
        if (!playing) return;
        if (state.onStep && activeMatra) {
          state.onStep(activeMatra, bolItem, step, isMatraBoundary);
        }
      }, delayMs);
      visualTimers.push(vt);

      // Advance pointer
      nextNoteTime += stepSec;
      state.currentStep += 1;

      if (state.currentStep >= totalSubSteps) {
        state.cyclesCompleted += 1;
        const cycleCount = state.cyclesCompleted;
        const ct = setTimeout(() => {
          if (state.onCycleEnd) state.onCycleEnd(cycleCount);
        }, delayMs + stepSec * 1000);
        visualTimers.push(ct);

        if (!state.loop) {
          const endTimer = setTimeout(() => {
            if (playing) stop();
          }, delayMs + stepSec * 1000);
          visualTimers.push(endTimer);
          return;
        }
        state.currentStep = 0;
      }
    }
  }

  function start(opts) {
    if (opts) Object.assign(state, opts);
    if (!state.tala) return;
    if (!state.matras.length && root.TalaData) {
      state.matras = root.TalaData.getMatras(state.tala);
    }

    // Stop any previous overlapping playback before starting
    if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
    clearVisualTimers();
    stopAllActiveSources();

    const c = ensureAudio();
    if (!paused) {
      state.currentStep = 0;
      state.cyclesCompleted = 0;
      state.startedAt = Date.now();
    }

    playing = true;
    paused = false;
    notifyState();

    preloadAssets().then(() => {
      if (!playing) return;
      nextNoteTime = (c ? c.currentTime : 0) + 0.05;
      syncDrone();
      scheduler();
      schedulerTimer = setInterval(scheduler, SCHEDULE_INTERVAL_MS);
    });
  }

  function pause() {
    if (!playing) return;
    if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
    clearVisualTimers();
    stopAllActiveSources();
    playing = false;
    paused = true;
    syncDrone();
    notifyState();
  }

  function stop() {
    if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
    clearVisualTimers();
    stopAllActiveSources();
    playing = false;
    paused = false;
    state.currentStep = 0;
    syncDrone();
    notifyState();
  }

  function update(patch) {
    Object.assign(state, patch);
    if (masterGain && typeof patch.volume === "number") {
      masterGain.gain.value = Math.max(0, Math.min(1, patch.volume));
    }
    if ("drone" in patch) syncDrone();
  }

  function playSingleBol(bol, role, beatSec) {
    const c = ensureAudio();
    if (!c) return;
    preloadAssets().then(() => {
      scheduleBolAt(bol, role || "norm", c.currentTime + 0.01, beatSec || 0.45);
    });
  }

  // Allow educators/users to load custom authentic WAV/MP3 bol recordings
  function registerCustomSample(bolName, arrayBuffer) {
    const key = normalizeBol(bolName);
    if (!key) return Promise.reject(new Error("Invalid bol name"));
    const c = ensureAudio();
    if (!c) return Promise.reject(new Error("Web Audio unavailable"));
    return new Promise((res, rej) => c.decodeAudioData(arrayBuffer, res, rej))
      .then((buf) => {
        customBuffers[key] = buf;
        return { bol: key, duration: buf.duration };
      });
  }

  function getCustomSampleList() {
    return Object.keys(customBuffers);
  }

  function getSampleReport() {
    return {
      source: "Authentic recorded tabla samples (Naad by Oormi Creations, MIT) — 44.1 kHz / 16-bit mono",
      loadedFamilies: Object.keys(sampleBuffers).filter((k) => sampleBuffers[k].length > 0),
      customBols: Object.keys(customBuffers),
      bolMapKeys: Object.keys(BOL_SAMPLE_MAP)
    };
  }

  // Gracefully warm sample cache
  preloadAssets();

  root.TalaAudio = {
    preloadAssets,
    hasRealSamples: () => manifestLoaded,
    playSingleBol,
    start,
    pause,
    stop,
    update,
    registerCustomSample,
    getCustomSampleList,
    getSampleReport,
    getState: () => Object.assign({}, state, { playing, paused }),
    getElapsedSeconds: () => (state.startedAt ? Math.max(1, (Date.now() - state.startedAt) / 1000) : 0),
    isPlaying: () => playing,
    isPaused: () => paused
  };
})(window);
