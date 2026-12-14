/**
 * Swaradhyayan — Real Sounds engine
 * Plays recorded samples instead of synthesized placeholders:
 *   - tabla strokes (bols)         audio/samples/tabla      (Naad, MIT)
 *   - harmonium notes              audio/samples/harmonium  (Freesound 330410 via tonejs-instruments, CC-BY 3.0)
 *   - sitar notes                  audio/samples/sitar      (FluidR3 GM soundfont, MIT)
 *   - tanpura drone loop           audio/samples/drone      (the project's own C Scale Tanpura recording)
 * See audio/samples/CREDITS.md.
 *
 * Every consumer keeps its old oscillator code as a fallback, so nothing breaks if a
 * sample fails to load (RealSounds.ready(kind) tells you which path to use).
 */
(function (root) {
  "use strict";

  // Sa of the project's tanpura recording, measured from the file (261.23 Hz = C4, -2.6 cents)
  const TONIC_HZ = 261.23;

  // Resolve the samples folder relative to this script, so it works from /pages/ and /
  const SAMPLE_BASE = (function () {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/js\/real-sounds\.js.*$/, "audio/samples/") : "../audio/samples/";
  })();

  let decodeCtx = null;
  function getDecodeCtx() {
    if (!decodeCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      decodeCtx = new AC();
    }
    return decodeCtx;
  }

  function fetchBuffer(url) {
    return fetch(url)
      .then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => {
        // callback form for old Safari
        getDecodeCtx().decodeAudioData(ab, res, rej);
      }));
  }

  const store = { tabla: {}, harmonium: {}, sitar: {}, drone: null };
  const manifests = {};
  const loading = {};
  const loaded = {};

  function loadKind(kind) {
    if (loaded[kind]) return Promise.resolve(true);
    if (loading[kind]) return loading[kind];
    let p;
    if (kind === "tabla") {
      p = fetch(SAMPLE_BASE + "tabla/manifest.json").then((r) => r.json()).then((m) => {
        manifests.tabla = m;
        const jobs = [];
        Object.keys(m).forEach((bol) => {
          store.tabla[bol] = [];
          m[bol].forEach((fn) => jobs.push(
            fetchBuffer(SAMPLE_BASE + "tabla/" + fn).then((b) => store.tabla[bol].push(b))
          ));
        });
        return Promise.all(jobs);
      });
    } else if (kind === "harmonium" || kind === "sitar") {
      p = fetch(SAMPLE_BASE + kind + "/manifest.json").then((r) => r.json()).then((m) => {
        manifests[kind] = m;
        return Promise.all(Object.keys(m).map((n) =>
          fetchBuffer(SAMPLE_BASE + kind + "/" + n + ".mp3").then((b) => { store[kind][n] = b; })
        ));
      });
    } else if (kind === "drone") {
      p = fetchBuffer(SAMPLE_BASE + "drone/tanpura_C_loop.mp3").then((b) => { store.drone = b; });
    } else {
      return Promise.reject(new Error("unknown kind " + kind));
    }
    loading[kind] = p.then(() => { loaded[kind] = true; return true; })
      .catch((e) => { console.warn("[RealSounds] could not load " + kind + ":", e); loading[kind] = null; return false; });
    return loading[kind];
  }

  function preload(kinds) {
    return Promise.all((kinds || ["tabla", "harmonium", "sitar", "drone"]).map(loadKind));
  }
  const ready = (kind) => !!loaded[kind];

  // ---------------------------------------------------------------- TABLA
  // bol name (lower-case) -> list of [stroke family, offset in beats]
  const BOL_MAP = {
    dha: [["Dha", 0]], dhin: [["Dhin", 0]], dhi: [["Dhin", 0]], dhit: [["Dhit", 0]],
    tin: [["Tin", 0]], ta: [["Ta", 0]], na: [["Na", 0]], ti: [["Ti", 0]], tra: [["Ta", 0]],
    te: [["Ti", 0]], tete: [["Ti", 0], ["Ta", 0.5]], tite: [["Ti", 0], ["Ta", 0.5]],
    tita: [["Ti", 0], ["Ta", 0.5]], tkt: [["Ti", 0], ["Ke", 0.5]],
    ge: [["Ge", 0]], ghe: [["Ge", 0]], ga: [["Ga", 0]],
    ka: [["Ke", 0]], kat: [["Ke", 0]], ki: [["Ke", 0]], ke: [["Ke", 0]],
    tu: [["Tun", 0]], tun: [["Tun", 0]], dhun: [["Dhun", 0]],
    dhage: [["Dha", 0], ["Ge", 0.5]],
    tirakita: [["Ti", 0], ["Ta", 0.25], ["Ke", 0.5], ["Ta", 0.75]],
    trkt: [["Ti", 0], ["Ta", 0.25], ["Ke", 0.5], ["Ta", 0.75]]
  };
  const rr = {}; // round-robin counters

  /**
   * Schedule a tabla bol on `ctx` at absolute time `when`, routed to `dest`.
   * opts: { isSam, type: sam|tali|khali|norm, beatSec }
   * Returns true if real samples were used.
   */
  function playBol(ctx, dest, bol, when, opts) {
    if (!loaded.tabla) return false;
    opts = opts || {};
    const key = String(bol || "").toLowerCase().replace(/[^a-z]/g, "");
    if (!key || key === "-") return true; // rest
    const parts = BOL_MAP[key] || [["Na", 0]];
    // accent: sam strongest, tali firm, khali light
    const type = opts.type || (opts.isSam ? "sam" : "norm");
    const accent = type === "sam" ? 1.0 : type === "tali" ? 0.88 : type === "khali" ? 0.72 : 0.8;
    const beat = opts.beatSec || 0.5;
    parts.forEach(([fam, off]) => {
      const takes = store.tabla[fam];
      if (!takes || !takes.length) return;
      rr[fam] = ((rr[fam] || 0) + 1) % takes.length;
      const buf = takes[rr[fam]];
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = accent * (0.95 + Math.random() * 0.1);
      src.connect(g); g.connect(dest);
      src.start(when + off * beat);
    });
    return true;
  }

  // ---------------------------------------------------------------- MELODIC NOTES
  function nearest(kind, freq) {
    const man = manifests[kind];
    if (!man) return null;
    const m = 69 + 12 * Math.log2(freq / 440);
    let best = null, bd = 1e9;
    Object.keys(man).forEach((n) => {
      if (!store[kind][n]) return;
      const d = Math.abs(man[n].midi - m);
      if (d < bd) { bd = d; best = n; }
    });
    return best;
  }

  /**
   * Play one note from a real instrument. Returns { stop(t?) } or null if not ready.
   * kind: "harmonium" | "sitar"
   * opts: { volume, andolan }
   */
  function playNote(ctx, dest, kind, freq, when, dur, opts) {
    if (!loaded[kind] || !freq || freq <= 0) return null;
    opts = opts || {};
    const name = nearest(kind, freq);
    if (!name) return null;
    const info = manifests[kind][name];
    const sampleHz = 440 * Math.pow(2, (info.midi - 69) / 12) * Math.pow(2, (info.cents || 0) / 1200);
    const rate = freq / sampleHz;
    const buf = store[kind][name];

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;

    const maxDur = buf.duration / rate - 0.05;
    const g = ctx.createGain();
    const peak = (opts.volume || 0.42) * 2.0;
    let lfo = null;

    if (opts.andolan) {
      // slow microtonal oscillation (~4.2 Hz, ±~20 cents)
      lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 4.2; lg.gain.value = 20;
      lfo.connect(lg); lg.connect(src.detune);
      lfo.start(when);
    }

    src.connect(g); g.connect(dest);
    src.start(when);

    if (kind === "harmonium") {
      const hold = Math.min(Math.max(dur, 0.3), maxDur - 0.3);
      const rel = 0.22;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(peak, when + 0.03);
      g.gain.setValueAtTime(peak, when + hold);
      g.gain.linearRampToValueAtTime(0.0001, when + hold + rel);
      src.stop(when + hold + rel + 0.02);
      if (lfo) lfo.stop(when + hold + rel + 0.02);
    } else { // sitar: plucked, rings naturally; short release at note end
      const ring = Math.min(Math.max(dur, 0.8) + 0.3, maxDur);
      g.gain.setValueAtTime(peak, when);
      g.gain.setValueAtTime(peak, when + Math.max(0.1, ring - 0.35));
      g.gain.linearRampToValueAtTime(0.0001, when + ring);
      src.stop(when + ring + 0.02);
      if (lfo) lfo.stop(when + ring + 0.02);
    }

    return {
      stop(t) {
        const now = t || ctx.currentTime;
        try {
          g.gain.cancelScheduledValues(now);
          g.gain.setValueAtTime(g.gain.value, now);
          g.gain.linearRampToValueAtTime(0.0001, now + 0.06);
          src.stop(now + 0.08);
          if (lfo) lfo.stop(now + 0.08);
        } catch (e) { /* already stopped */ }
      }
    };
  }

  // ---------------------------------------------------------------- DRONE
  /** Looping real tanpura at the requested Sa. Returns { stop() } or null. */
  function startDrone(ctx, dest, saHz, volume) {
    if (!loaded.drone) return null;
    const src = ctx.createBufferSource();
    src.buffer = store.drone;
    src.loop = true;
    src.playbackRate.value = (saHz || TONIC_HZ) / TONIC_HZ;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(volume || 0.8, ctx.currentTime + 0.8);
    src.connect(g); g.connect(dest);
    src.start();
    return {
      stop() {
        const t = ctx.currentTime;
        try {
          g.gain.cancelScheduledValues(t);
          g.gain.setValueAtTime(g.gain.value, t);
          g.gain.linearRampToValueAtTime(0.0001, t + 0.4);
          src.stop(t + 0.45);
        } catch (e) { /* already stopped */ }
      }
    };
  }

  // ---------------------------------------------------------------- NOTATION -> NOTES
  // Just-intonation ratios, matching the rest of the app
  const RATIO = {
    S: 1, r: 16 / 15, R: 9 / 8, g: 6 / 5, G: 5 / 4, M: 4 / 3, "M#": 45 / 32, m: 45 / 32,
    P: 3 / 2, d: 8 / 5, D: 5 / 3, n: 9 / 5, N: 15 / 8
  };

  /**
   * Turn a Bhatkhande-style string ("S R G P, M P D N S'") into notes.
   * Handles komal (r g d n), teevra (M# / m), mandra (.N or N.), taar (S'), '-' (hold), ',' (breath).
   * opts: { beat: seconds per note (default 0.8), andolanKomal: bool, tonic }
   */
  function parseNotation(text, opts) {
    opts = opts || {};
    const tonic = opts.tonic || TONIC_HZ;
    const beat = opts.beat || 0.8;
    const notes = [];
    // split fused tokens like "M#G"  -> "M#" "G"
    const cleaned = String(text || "")
      .replace(/([SRGMPDNrgmdn]#?)(?=[SRGMPDNrgmdn])/g, "$1 ")
      .replace(/\|/g, " , ");
    cleaned.split(/\s+/).forEach((tok) => {
      if (!tok) return;
      if (tok === ",") { if (notes.length) notes[notes.length - 1].breath = true; return; }
      if (tok === "-") { if (notes.length) notes[notes.length - 1].dur += beat; return; }
      let t = tok, trailingComma = false;
      if (t.endsWith(",")) { trailingComma = true; t = t.slice(0, -1); }
      let oct = 1;
      if (t.startsWith(".")) { oct = 0.5; t = t.slice(1); }
      if (t.endsWith(".")) { oct = 0.5; t = t.slice(0, -1); }
      if (t.endsWith("'")) { oct = 2; t = t.slice(0, -1); }
      const base = RATIO[t];
      if (!base) return;
      const komalRD = t === "r" || t === "d";
      notes.push({
        swara: tok.replace(/,$/, ""),
        freq: tonic * base * oct,
        dur: beat,
        andolan: !!(opts.andolanKomal && komalRD),
        breath: trailingComma
      });
    });
    if (notes.length) notes[notes.length - 1].dur += beat * 0.8; // let the last note settle
    return notes;
  }

  /**
   * Play an array of notes ({freq,dur,andolan,breath}) one after another.
   * Returns controller { stop() }. onNote(i, note) / onDone() are optional.
   */
  function playSequence(ctx, dest, kind, notes, speed, onNote, onDone) {
    speed = speed || 1;
    let t = ctx.currentTime + 0.08;
    const handles = [];
    const timers = [];
    let stopped = false;
    notes.forEach((n, i) => {
      const d = n.dur / speed;
      const h = playNote(ctx, dest, kind, n.freq, t, d, { andolan: n.andolan, volume: 0.42 });
      if (h) handles.push(h);
      const delay = Math.max(0, (t - ctx.currentTime) * 1000);
      timers.push(setTimeout(() => { if (!stopped && onNote) onNote(i, n); }, delay));
      t += d + (n.breath ? 0.18 / speed : 0);
    });
    timers.push(setTimeout(() => { if (!stopped && onDone) onDone(); },
      Math.max(0, (t - ctx.currentTime) * 1000) + 150));
    return {
      stop() {
        stopped = true;
        timers.forEach(clearTimeout);
        handles.forEach((h) => h.stop());
      }
    };
  }

  root.RealSounds = {
    TONIC_HZ, SAMPLE_BASE,
    preload, ready, loadKind,
    playBol, playNote, startDrone, parseNotation, playSequence,
    getDecodeCtx
  };
})(window);
