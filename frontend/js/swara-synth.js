/**
 * Swaradhyayan — Swara & Raag Audio Engine
 * Plays real harmonium / sitar recordings (via RealSounds) with an oscillator fallback, for Aaroh, Avroh, Pakad, and individual Swaras
 * Tuned to C Scale (Adhara Sa = 261.63 Hz) with authentic Indian classical harmonics,
 * envelope shaping, and microtonal andolan (oscillation) for Bhairav.
 */

(function (root, factory) {
  if (typeof define === "function" && define.amd) {
    define([], factory);
  } else if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.SwaraSynth = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Base frequency in C Scale (Safed 1)
  const BASE_SA = 261.23; // Sa of the project's C Scale Tanpura recording (measured), so notes sit in tune with the drone

  // Standard Swara Frequencies relative to Sa in C
  const SWARA_FREQS = {
    // Mandra Saptak (Lower Octave)
    "Pa.": BASE_SA * (3 / 4),          // 196.22 Hz (G3)
    "Dha.(k)": BASE_SA * (8 / 10),     // 209.30 Hz (Ab3)
    "Dha.": BASE_SA * (5 / 6),         // 218.02 Hz (A3)
    "Ni.(k)": BASE_SA * (9 / 10),      // 235.46 Hz (Bb3)
    "Ni.": BASE_SA * (15 / 16),        // 245.27 Hz (B3)
    "N.": BASE_SA * (15 / 16),

    // Madhya Saptak (Middle Octave)
    "Sa": BASE_SA * 1.0,               // 261.63 Hz (C4)
    "S": BASE_SA * 1.0,
    "re(k)": BASE_SA * (16 / 15),      // 279.07 Hz (Db4 / Komal Re)
    "r": BASE_SA * (16 / 15),
    "Re": BASE_SA * (9 / 8),           // 294.33 Hz (D4 / Shuddha Re)
    "R": BASE_SA * (9 / 8),
    "ga(k)": BASE_SA * (6 / 5),        // 313.95 Hz (Eb4 / Komal Ga)
    "g": BASE_SA * (6 / 5),
    "Ga": BASE_SA * (5 / 4),           // 327.03 Hz (E4 / Shuddha Ga)
    "G": BASE_SA * (5 / 4),
    "Ma": BASE_SA * (4 / 3),           // 348.83 Hz (F4 / Shuddha Ma)
    "M": BASE_SA * (4 / 3),
    "Ma(T)": BASE_SA * (45 / 32),      // 367.91 Hz (F#4 / Teevra Ma - Shrutic 371.86 Hz)
    "M#": BASE_SA * (45 / 32),
    "M?": BASE_SA * (45 / 32),
    "Pa": BASE_SA * (3 / 2),           // 392.44 Hz (G4 / Pancham)
    "P": BASE_SA * (3 / 2),
    "dha(k)": BASE_SA * (8 / 5),       // 418.60 Hz (Ab4 / Komal Dha)
    "d": BASE_SA * (8 / 5),
    "Dha": BASE_SA * (5 / 3),          // 436.04 Hz (A4 / Shuddha Dha)
    "D": BASE_SA * (5 / 3),
    "ni(k)": BASE_SA * (9 / 5),        // 470.93 Hz (Bb4 / Komal Ni)
    "n": BASE_SA * (9 / 5),
    "Ni": BASE_SA * (15 / 8),          // 490.55 Hz (B4 / Shuddha Ni)
    "N": BASE_SA * (15 / 8),

    // Taar Saptak (Higher Octave)
    "Sa'": BASE_SA * 2.0,              // 523.25 Hz (C5)
    "S'": BASE_SA * 2.0,
    "re'(k)": BASE_SA * 2.0 * (16 / 15), // 558.13 Hz (Db5)
    "r'": BASE_SA * 2.0 * (16 / 15),
    "Re'": BASE_SA * 2.0 * (9 / 8),    // 588.66 Hz (D5)
    "R'": BASE_SA * 2.0 * (9 / 8)
  };

  /**
   * Helper to resolve any swara string to numeric frequency in C
   */
  function getSwaraFreq(name, raagId = "") {
    if (!name || name === "—" || name === "-") return 0; // rest
    const clean = String(name).replace(/[~_]/g, "").trim();

    // Direct match
    if (SWARA_FREQS[clean]) return SWARA_FREQS[clean];

    // Normalized matches
    if (clean === "Re♭" || clean === "r" || clean === "re(k)" || clean === "Re(k)") return SWARA_FREQS["re(k)"];
    if (clean === "Dha♭" || clean === "d" || clean === "dha(k)" || clean === "Dha(k)") return SWARA_FREQS["dha(k)"];
    if (clean === "Ma♯" || clean === "Ma(T)" || clean === "M#" || clean === "M?") return SWARA_FREQS["Ma(T)"];
    if (clean === "Ni♭" || clean === "n" || clean === "ni(k)" || clean === "Ni(k)") return SWARA_FREQS["ni(k)"];
    if (clean === "Ga♭" || clean === "g" || clean === "ga(k)" || clean === "Ga(k)") return SWARA_FREQS["ga(k)"];

    // Octave markers
    if (clean === "Sa'") return SWARA_FREQS["Sa'"];
    if (clean === "Ni." || clean === "N.") return SWARA_FREQS["Ni."];
    if (clean === "Dha." || clean === "D.") return SWARA_FREQS["Dha."];
    if (clean === "Pa." || clean === "P.") return SWARA_FREQS["Pa."];

    // Standard Shuddha fallback
    if (clean === "Sa" || clean === "S") return SWARA_FREQS["Sa"];
    if (clean === "Re" || clean === "R") {
      return (raagId === "bhairav") ? SWARA_FREQS["re(k)"] : SWARA_FREQS["Re"];
    }
    if (clean === "Ga" || clean === "G") return SWARA_FREQS["Ga"];
    if (clean === "Ma" || clean === "M") {
      return (raagId === "yaman") ? SWARA_FREQS["Ma(T)"] : SWARA_FREQS["Ma"];
    }
    if (clean === "Pa" || clean === "P") return SWARA_FREQS["Pa"];
    if (clean === "Dha" || clean === "D") {
      return (raagId === "bhairav") ? SWARA_FREQS["dha(k)"] : SWARA_FREQS["Dha"];
    }
    if (clean === "Ni" || clean === "N") return SWARA_FREQS["Ni"];

    return BASE_SA;
  }

  // Raag Phrases Database (Aaroh, Avroh, Pakad)
  const RAAG_AUDIO_DATA = {
    yaman: {
      id: "yaman",
      name: "Raag Yaman",
      devanagari: "राग यमन",
      thaat: "Kalyan",
      vadi: "Gandhar (Ga)",
      samvadi: "Nishad (Ni)",
      time: "Evening / 1st Prahar of Night (6 PM - 9 PM)",
      keyNotes: "Shuddha Re, Shuddha Ga, Teevra Ma (म॑), Shuddha Dha, Shuddha Ni",
      color: "#8b1a2e",
      phrases: {
        aaroh: {
          id: "aaroh",
          title: "Aaroh (Ascent)",
          devanagari: "आरोह",
          description: "Traditional Sampoorna ascent starting from Mandra Nishad (Ni.). Notice Teevra Ma (म॑) lifting brightly towards Dha and Ni.",
          notationText: "Ni. Re Ga Ma(T) Dha Ni Sa'",
          swaras: [
            { id: "y_a_1", swara: "Ni.", dev: "नि़", rom: "Ni.", octave: "mandra", freq: SWARA_FREQS["Ni."], dur: 1.0, tip: "Mandra Nishad — anchor of Yaman's ascent" },
            { id: "y_a_2", swara: "Re", dev: "रे", rom: "Re", octave: "madhya", freq: SWARA_FREQS["Re"], dur: 1.0, tip: "Shuddha Re — bright and resonant" },
            { id: "y_a_3", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 1.35, nyas: true, tip: "Vadi Swara (Ga) — primary resting note" },
            { id: "y_a_4", swara: "Ma(T)", dev: "म॑", rom: "Ma(T)", octave: "madhya", freq: SWARA_FREQS["Ma(T)"], dur: 1.0, teevra: true, tip: "Teevra Ma — sharp, signature swara of Kalyan" },
            { id: "y_a_5", swara: "Dha", dev: "ध", rom: "Dha", octave: "madhya", freq: SWARA_FREQS["Dha"], dur: 1.0, tip: "Shuddha Dhaivat" },
            { id: "y_a_6", swara: "Ni", dev: "नि", rom: "Ni", octave: "madhya", freq: SWARA_FREQS["Ni"], dur: 1.15, nyas: true, tip: "Samvadi Swara (Ni) — yearning to resolve to Sa'" },
            { id: "y_a_7", swara: "Sa'", dev: "सां", rom: "Sa'", octave: "taar", freq: SWARA_FREQS["Sa'"], dur: 1.6, nyas: true, tip: "Taar Shadja — crowning summit" }
          ]
        },
        avroh: {
          id: "avroh",
          title: "Avroh (Descent)",
          devanagari: "अवरोह",
          description: "Sampoorna descent. Dwell on Pancham and Gandhar while descending gracefully back to Sa.",
          notationText: "Sa' Ni Dha Pa Ma(T) Ga Re Sa",
          swaras: [
            { id: "y_v_1", swara: "Sa'", dev: "सां", rom: "Sa'", octave: "taar", freq: SWARA_FREQS["Sa'"], dur: 1.1 },
            { id: "y_v_2", swara: "Ni", dev: "नि", rom: "Ni", octave: "madhya", freq: SWARA_FREQS["Ni"], dur: 1.0 },
            { id: "y_v_3", swara: "Dha", dev: "ध", rom: "Dha", octave: "madhya", freq: SWARA_FREQS["Dha"], dur: 1.0 },
            { id: "y_v_4", swara: "Pa", dev: "प", rom: "Pa", octave: "madhya", freq: SWARA_FREQS["Pa"], dur: 1.25, tip: "Pancham resting point in descent" },
            { id: "y_v_5", swara: "Ma(T)", dev: "म॑", rom: "Ma(T)", octave: "madhya", freq: SWARA_FREQS["Ma(T)"], dur: 1.0, teevra: true },
            { id: "y_v_6", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 1.3, nyas: true, tip: "Vadi Ga brings warmth back" },
            { id: "y_v_7", swara: "Re", dev: "रे", rom: "Re", octave: "madhya", freq: SWARA_FREQS["Re"], dur: 1.0 },
            { id: "y_v_8", swara: "Sa", dev: "सा", rom: "Sa", octave: "madhya", freq: SWARA_FREQS["Sa"], dur: 1.7, nyas: true, tip: "Adhara Shadja resolution" }
          ]
        },
        pakad: {
          id: "pakad",
          title: "Pakad (Catch Phrase)",
          devanagari: "पकड़",
          description: "The unmistakable melodic fingerprint of Yaman: Mandra Nishad touches Re and rests on Ga, glides to Pa, then settles via Teevra Ma back to Sa.",
          notationText: "Ni. Re Ga, Ma(T) Pa, Dha Ni Dha Pa, Ma(T) Ga Re, Sa",
          swaras: [
            { id: "y_p_1", swara: "Ni.", dev: "नि़", rom: "Ni.", octave: "mandra", freq: SWARA_FREQS["Ni."], dur: 0.85 },
            { id: "y_p_2", swara: "Re", dev: "रे", rom: "Re", octave: "madhya", freq: SWARA_FREQS["Re"], dur: 0.85 },
            { id: "y_p_3", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 1.4, nyas: true, tip: "Rest on Vadi Ga" },
            { id: "y_p_4", swara: "Ma(T)", dev: "म॑", rom: "Ma(T)", octave: "madhya", freq: SWARA_FREQS["Ma(T)"], dur: 0.8, teevra: true },
            { id: "y_p_5", swara: "Pa", dev: "प", rom: "Pa", octave: "madhya", freq: SWARA_FREQS["Pa"], dur: 1.25 },
            { id: "y_p_6", swara: "Dha", dev: "ध", rom: "Dha", octave: "madhya", freq: SWARA_FREQS["Dha"], dur: 0.75 },
            { id: "y_p_7", swara: "Ni", dev: "नि", rom: "Ni", octave: "madhya", freq: SWARA_FREQS["Ni"], dur: 0.75 },
            { id: "y_p_8", swara: "Dha", dev: "ध", rom: "Dha", octave: "madhya", freq: SWARA_FREQS["Dha"], dur: 0.75 },
            { id: "y_p_9", swara: "Pa", dev: "प", rom: "Pa", octave: "madhya", freq: SWARA_FREQS["Pa"], dur: 1.2 },
            { id: "y_p_10", swara: "Ma(T)", dev: "म॑", rom: "Ma(T)", octave: "madhya", freq: SWARA_FREQS["Ma(T)"], dur: 0.8, teevra: true },
            { id: "y_p_11", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 1.1 },
            { id: "y_p_12", swara: "Re", dev: "रे", rom: "Re", octave: "madhya", freq: SWARA_FREQS["Re"], dur: 0.9 },
            { id: "y_p_13", swara: "Sa", dev: "सा", rom: "Sa", octave: "madhya", freq: SWARA_FREQS["Sa"], dur: 1.8, nyas: true, tip: "Complete resolution" }
          ]
        }
      }
    },

    bhairav: {
      id: "bhairav",
      name: "Raag Bhairav",
      devanagari: "राग भैरव",
      thaat: "Bhairav",
      vadi: "Dhaivat (dha(k))",
      samvadi: "Rishabh (re(k))",
      time: "Early Morning / Dawn / Sandhiprakash (4 AM - 7 AM)",
      keyNotes: "Komal Rishabh (रे॒), Shuddha Gandhar, Shuddha Madhyam, Pancham, Komal Dhaivat (ध॒), Shuddha Nishad",
      color: "#2d5016",
      phrases: {
        aaroh: {
          id: "aaroh",
          title: "Aaroh (Ascent)",
          devanagari: "आरोह",
          description: "Ascent featuring solemn, heavy oscillations (andolan) on Komal Rishabh (re) and Komal Dhaivat (dha).",
          notationText: "Sa re(k) Ga Ma Pa dha(k) Ni Sa'",
          swaras: [
            { id: "b_a_1", swara: "Sa", dev: "सा", rom: "Sa", octave: "madhya", freq: SWARA_FREQS["Sa"], dur: 1.1, tip: "Adhara Sa — peaceful dawn stillness" },
            { id: "b_a_2", swara: "re(k)", dev: "रे॒", rom: "re(k)", octave: "madhya", freq: SWARA_FREQS["re(k)"], dur: 1.45, komal: true, andolan: true, tip: "Komal Re with gentle andolan oscillation" },
            { id: "b_a_3", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 1.0, tip: "Shuddha Ga — bright and stable" },
            { id: "b_a_4", swara: "Ma", dev: "म", rom: "Ma", octave: "madhya", freq: SWARA_FREQS["Ma"], dur: 1.25, tip: "Shuddha Ma — significant resting swara" },
            { id: "b_a_5", swara: "Pa", dev: "प", rom: "Pa", octave: "madhya", freq: SWARA_FREQS["Pa"], dur: 1.0, tip: "Pancham" },
            { id: "b_a_6", swara: "dha(k)", dev: "ध॒", rom: "dha(k)", octave: "madhya", freq: SWARA_FREQS["dha(k)"], dur: 1.5, komal: true, andolan: true, nyas: true, tip: "Vadi Swara (Komal Dha) with deep meditative oscillation" },
            { id: "b_a_7", swara: "Ni", dev: "नि", rom: "Ni", octave: "madhya", freq: SWARA_FREQS["Ni"], dur: 1.0, tip: "Shuddha Ni" },
            { id: "b_a_8", swara: "Sa'", dev: "सां", rom: "Sa'", octave: "taar", freq: SWARA_FREQS["Sa'"], dur: 1.6, nyas: true, tip: "Taar Sa resolution" }
          ]
        },
        avroh: {
          id: "avroh",
          title: "Avroh (Descent)",
          devanagari: "अवरोह",
          description: "Descent settling step by step from Taar Sa, giving deliberate weight and andolan to Komal Dha and Komal Re.",
          notationText: "Sa' Ni dha(k) Pa Ma Ga re(k) Sa",
          swaras: [
            { id: "b_v_1", swara: "Sa'", dev: "सां", rom: "Sa'", octave: "taar", freq: SWARA_FREQS["Sa'"], dur: 1.1 },
            { id: "b_v_2", swara: "Ni", dev: "नि", rom: "Ni", octave: "madhya", freq: SWARA_FREQS["Ni"], dur: 0.95 },
            { id: "b_v_3", swara: "dha(k)", dev: "ध॒", rom: "dha(k)", octave: "madhya", freq: SWARA_FREQS["dha(k)"], dur: 1.5, komal: true, andolan: true, nyas: true, tip: "Komal Dha andolan lingering towards Pa" },
            { id: "b_v_4", swara: "Pa", dev: "प", rom: "Pa", octave: "madhya", freq: SWARA_FREQS["Pa"], dur: 1.2 },
            { id: "b_v_5", swara: "Ma", dev: "म", rom: "Ma", octave: "madhya", freq: SWARA_FREQS["Ma"], dur: 1.15, tip: "Shuddha Ma" },
            { id: "b_v_6", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 1.0 },
            { id: "b_v_7", swara: "re(k)", dev: "रे॒", rom: "re(k)", octave: "madhya", freq: SWARA_FREQS["re(k)"], dur: 1.5, komal: true, andolan: true, tip: "Komal Re andolan settling towards Sa" },
            { id: "b_v_8", swara: "Sa", dev: "सा", rom: "Sa", octave: "madhya", freq: SWARA_FREQS["Sa"], dur: 1.8, nyas: true }
          ]
        },
        pakad: {
          id: "pakad",
          title: "Pakad (Catch Phrase)",
          devanagari: "पकड़",
          description: "The soul of Bhairav: Ga Ma dha~ dha Pa, Ma, Ga Ma re~ re Sa. Note the distinctive heavy microtonal oscillations on Komal Dha and Komal Re.",
          notationText: "Ga Ma dha(k)~ Pa, Ma, Ga Ma re(k)~ Sa",
          swaras: [
            { id: "b_p_1", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 0.9 },
            { id: "b_p_2", swara: "Ma", dev: "म", rom: "Ma", octave: "madhya", freq: SWARA_FREQS["Ma"], dur: 0.9 },
            { id: "b_p_3", swara: "dha(k)", dev: "ध॒~", rom: "dha(k)~", octave: "madhya", freq: SWARA_FREQS["dha(k)"], dur: 1.6, komal: true, andolan: true, tip: "Slow oscillation on Komal Dha (Andolan)" },
            { id: "b_p_4", swara: "Pa", dev: "प", rom: "Pa", octave: "madhya", freq: SWARA_FREQS["Pa"], dur: 1.3, tip: "Resolves briefly to Pancham" },
            { id: "b_p_5", swara: "Ma", dev: "म", rom: "Ma", octave: "madhya", freq: SWARA_FREQS["Ma"], dur: 1.35, nyas: true, tip: "Nyas on Madhyam (important pause)" },
            { id: "b_p_6", swara: "Ga", dev: "ग", rom: "Ga", octave: "madhya", freq: SWARA_FREQS["Ga"], dur: 0.85 },
            { id: "b_p_7", swara: "Ma", dev: "म", rom: "Ma", octave: "madhya", freq: SWARA_FREQS["Ma"], dur: 0.85 },
            { id: "b_p_8", swara: "re(k)", dev: "रे॒~", rom: "re(k)~", octave: "madhya", freq: SWARA_FREQS["re(k)"], dur: 1.7, komal: true, andolan: true, tip: "Slow oscillation on Komal Re (Andolan)" },
            { id: "b_p_9", swara: "Sa", dev: "सा", rom: "Sa", octave: "madhya", freq: SWARA_FREQS["Sa"], dur: 2.0, nyas: true, tip: "Final grounding in Adhara Sa" }
          ]
        }
      }
    }
  };

  // Audio Context Singleton
  let audioCtx = null;
  let masterGain = null;
  let activeNodes = [];
  let playbackSequenceTimer = null;
  let isPhrasePlaying = false;
  let currentActivePhraseId = null;
  let currentInstrument = "harmonium"; // "harmonium" | "sitar" (real recordings)

  if (window.RealSounds) window.RealSounds.preload(["harmonium", "sitar"]);

  function setInstrument(name) {
    currentInstrument = name === "sitar" ? "sitar" : "harmonium";
  }

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.7, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  /**
   * Stop all currently sounding synth notes
   */
  function stopAllSynthNotes() {
    activeNodes.forEach(node => {
      try {
        if (node.real) { node.real.stop(); return; }
        if (node.gain) {
          node.gain.gain.cancelScheduledValues(audioCtx.currentTime);
          node.gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.05);
        }
        if (node.osc) {
          node.osc.stop(audioCtx.currentTime + 0.06);
        }
        if (node.lfo) {
          node.lfo.stop(audioCtx.currentTime + 0.06);
        }
      } catch (e) {
        // Ignored
      }
    });
    activeNodes = [];
  }

  /**
   * Synthesize a single authentic Hindustani Swara tone
   * Uses multi-harmonic warm timbre (harmonium/flute hybrid) + optional microtonal andolan LFO
   */
  function playSwaraTone(freq, durationSec = 1.0, options = {}) {
    if (!freq || freq <= 0) return null; // rest
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const dur = Math.max(0.3, durationSec);

    // Real recorded instrument (harmonium / sitar) when samples are loaded
    if (window.RealSounds && window.RealSounds.ready(currentInstrument)) {
      const h = window.RealSounds.playNote(ctx, masterGain, currentInstrument, freq, now + 0.01, dur, {
        andolan: options.andolan,
        volume: options.volume
      });
      if (h) {
        const ref = { real: h };
        activeNodes.push(ref);
        setTimeout(() => {
          const i = activeNodes.indexOf(ref);
          if (i > -1) activeNodes.splice(i, 1);
        }, (dur + 0.5) * 1000);
        return ref;
      }
    }

    // Fallback: synthesized tone — Filter to add acoustic warmth
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(1.5, now);

    // Primary Voice Gain Envelope
    const noteGain = ctx.createGain();
    const peakGain = options.volume || 0.42;

    // ADSR Envelope: Soft attack, warm sustain, gentle release
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(peakGain, now + 0.05);
    noteGain.gain.setValueAtTime(peakGain * 0.9, now + dur * 0.7);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    // 1. Fundamental Harmonic
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    // 2. Second Harmonic (Octave warmth)
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, now);
    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.35, now);
    osc2.connect(gain2);

    // 3. Third Harmonic (Singing reedy body)
    const osc3 = ctx.createOscillator();
    osc3.type = "triangle";
    osc3.frequency.setValueAtTime(freq * 3, now);
    const gain3 = ctx.createGain();
    gain3.gain.setValueAtTime(0.18, now);
    osc3.connect(gain3);

    // Andolan (Slow microtonal pitch oscillation for Bhairav Komal Re & Dha)
    let lfo = null;
    if (options.andolan) {
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      // Indian classical andolan is slow and undulating (~3.8 Hz to 4.5 Hz)
      lfo.frequency.setValueAtTime(4.2, now);
      // Gentle depth: ~6 to 9 Hz fluctuation
      lfoGain.gain.setValueAtTime(freq * 0.016, now);

      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfoGain.connect(osc2.frequency);
      lfo.start(now);
      lfo.stop(now + dur);
    }

    // Connect nodes
    osc1.connect(filter);
    gain2.connect(filter);
    gain3.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(masterGain);

    // Start oscillators
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);

    const stopTime = now + dur + 0.05;
    osc1.stop(stopTime);
    osc2.stop(stopTime);
    osc3.stop(stopTime);

    const nodeRef = { osc: osc1, gain: noteGain, lfo };
    activeNodes.push(nodeRef);

    setTimeout(() => {
      const idx = activeNodes.indexOf(nodeRef);
      if (idx > -1) activeNodes.splice(idx, 1);
    }, (dur + 0.1) * 1000);

    return nodeRef;
  }

  /**
   * Play an entire sequence of swaras (Aaroh, Avroh, Pakad)
   * With note-by-note callback for UI highlights and progress tracking
   */
  function playPhraseSequence(swaras, speedFactor = 1.0, onNoteStart, onComplete) {
    stopPhraseSequence();
    isPhrasePlaying = true;

    const ctx = getAudioContext();
    let currentIndex = 0;

    function playNext() {
      if (!isPhrasePlaying || currentIndex >= swaras.length) {
        isPhrasePlaying = false;
        if (onComplete) onComplete();
        return;
      }

      const note = swaras[currentIndex];
      const scaledDur = (note.dur || 1.0) / speedFactor;

      if (!note.freq || note.freq <= 0) {
        // Rest / silent pause
        currentIndex++;
        playbackSequenceTimer = setTimeout(playNext, scaledDur * 1000);
        return;
      }

      // Play audio
      playSwaraTone(note.freq, scaledDur, {
        andolan: note.andolan || false,
        volume: note.nyas ? 0.48 : 0.40
      });

      // Notify UI
      if (onNoteStart) {
        onNoteStart(currentIndex, note);
      }

      currentIndex++;
      playbackSequenceTimer = setTimeout(playNext, scaledDur * 1000);
    }

    playNext();
  }

  /**
   * Play any custom sequence of swara names (e.g. from an exercise)
   */
  function playCustomSequence(seqArray, raagId = "", speedFactor = 1.0, onNoteStart, onComplete) {
    if (!seqArray || !seqArray.length) {
      if (onComplete) onComplete();
      return;
    }

    const swaras = seqArray.map((name, i) => {
      const clean = String(name || "").replace(/[~_]/g, "").trim();
      const freq = getSwaraFreq(clean, raagId);
      const isAndolan = (raagId === "bhairav") && (
        clean.includes("re") || clean.includes("Re♭") || clean.includes("dha") || clean.includes("Dha♭") || clean === "r" || clean === "d"
      );
      const isNyas = (i === seqArray.length - 1) || clean === "Ga" || clean === "Pa";
      return {
        id: `custom_${i}`,
        swara: name,
        rom: clean,
        freq: freq,
        dur: isNyas ? 1.4 : 1.0,
        andolan: isAndolan,
        nyas: isNyas
      };
    });

    playPhraseSequence(swaras, speedFactor, onNoteStart, onComplete);
  }

  /**
   * Stop phrase sequence playback
   */
  function stopPhraseSequence() {
    isPhrasePlaying = false;
    if (playbackSequenceTimer) {
      clearTimeout(playbackSequenceTimer);
      playbackSequenceTimer = null;
    }
    stopAllSynthNotes();
  }

  /**
   * Render the interactive Swara Audio Player component for a Raag into a container
   */
  function renderRaagAudioPlayer(containerId, raagId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const raag = RAAG_AUDIO_DATA[raagId];
    if (!raag) return;

    let currentSpeed = 1.0;
    let activePhraseKey = null;

    // Build markup
    let html = `
      <div class="swara-audio-card" data-raag="${raag.id}">
        <div class="swara-audio-header">
          <div class="swara-audio-header-text">
            <div class="swara-audio-tag-row">
              <span class="swara-audio-raag-pill" style="background:${raag.color}22; border-color:${raag.color}55; color:${raag.color};">
                ${raag.devanagari} · ${raag.name}
              </span>
              <span class="swara-audio-thaat-pill">Thaat: ${raag.thaat}</span>
              <span class="swara-audio-time-pill">⏱ ${raag.time}</span>
            </div>
            <h3 class="swara-audio-title">Interactive Swara Audio: Aaroh, Avroh &amp; Pakad</h3>
            <p class="swara-audio-desc">Listen to real harmonium (or sitar) recordings tuned to the C-scale tanpura, note-by-note. Click any swara chip to hear it individually, or play the entire phrase with live visual tracking.</p>
          </div>
          <div class="swara-speed-control-group">
            <label for="speed-${raag.id}">Speed:</label>
            <select id="speed-${raag.id}" class="swara-speed-select">
              <option value="0.8">Vilambit (0.8x)</option>
              <option value="1.0" selected>Madhya (1.0x)</option>
              <option value="1.3">Drut (1.3x)</option>
            </select>
          </div>
          <div class="swara-speed-control-group">
            <label for="inst-${raag.id}">Instrument:</label>
            <select id="inst-${raag.id}" class="swara-speed-select">
              <option value="harmonium" ${currentInstrument === "harmonium" ? "selected" : ""}>Harmonium</option>
              <option value="sitar" ${currentInstrument === "sitar" ? "selected" : ""}>Sitar</option>
            </select>
          </div>
        </div>

        <!-- Phrases Container: Aaroh, Avroh & Pakad -->
        <div class="swara-phrases-cluster">
    `;

    Object.keys(raag.phrases).forEach(phraseKey => {
      const phrase = raag.phrases[phraseKey];
      const displayName = phraseKey === "aaroh" ? "Aaroh" : phraseKey === "avroh" ? "Avroh" : phraseKey === "pakad" ? "Pakad" : phrase.title;

      html += `
        <div class="swara-phrase-block" id="phrase-block-${raag.id}-${phraseKey}" data-phrase-key="${phraseKey}">
          <div class="swara-phrase-bar">
            <div class="swara-phrase-info">
              <div class="swara-phrase-name-wrap">
                <span class="swara-phrase-name">${phrase.title}</span>
                <span class="swara-phrase-dev">${phrase.devanagari}</span>
              </div>
              <span class="swara-phrase-notation">${phrase.notationText}</span>
            </div>
            <button class="btn-play-phrase" id="btn-play-${raag.id}-${phraseKey}" type="button" aria-label="Play ${displayName} Audio">
              <svg class="play-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
              <svg class="stop-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="display:none;">
                <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
              </svg>
              <span class="btn-text">Play ${displayName} Audio</span>
            </button>
          </div>

          <p class="swara-phrase-desc">${phrase.description}</p>

          <!-- Interactive Swaras Ribbon -->
          <div class="swara-chips-ribbon" id="ribbon-${raag.id}-${phraseKey}">
      `;

      phrase.swaras.forEach((note, idx) => {
        const badgeClasses = [
          "swara-chip-btn",
          note.teevra ? "is-teevra" : "",
          note.komal ? "is-komal" : "",
          note.andolan ? "has-andolan" : "",
          note.nyas ? "is-nyas" : ""
        ].filter(Boolean).join(" ");

        html += `
          <button class="${badgeClasses}" 
                  id="chip-${raag.id}-${phraseKey}-${idx}" 
                  type="button" 
                  title="${note.tip || `${note.rom} (${Math.round(note.freq)} Hz)`}"
                  data-freq="${note.freq}"
                  data-dur="${note.dur}"
                  data-andolan="${note.andolan ? "1" : "0"}">
            <span class="chip-dev">${note.dev}</span>
            <span class="chip-rom">${note.rom}</span>
            <span class="chip-freq">${Math.round(note.freq)} Hz</span>
            ${note.andolan ? '<span class="chip-ornament" title="Andolan (Oscillation)">~</span>' : ""}
            ${note.teevra ? '<span class="chip-ornament teevra-dot" title="Teevra Ma">॑</span>' : ""}
            ${note.komal ? '<span class="chip-ornament komal-bar" title="Komal Swara">॒</span>' : ""}
            ${note.nyas ? '<span class="chip-nyas-star" title="Resting Swara (Nyas)">★</span>' : ""}
          </button>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    html += `
        </div>
      </div>
    `;

    container.innerHTML = html;

    // Bind Speed Selector
    const speedSelect = document.getElementById(`speed-${raag.id}`);
    if (speedSelect) {
      speedSelect.addEventListener("change", (e) => {
        currentSpeed = parseFloat(e.target.value) || 1.0;
      });
    }

    const instSelect = document.getElementById(`inst-${raag.id}`);
    if (instSelect) {
      instSelect.addEventListener("change", (e) => setInstrument(e.target.value));
    }

    // Bind individual swara chips to play on click
    container.querySelectorAll(".swara-chip-btn").forEach(chip => {
      chip.addEventListener("click", () => {
        const freq = parseFloat(chip.dataset.freq);
        const dur = parseFloat(chip.dataset.dur) || 1.0;
        const andolan = chip.dataset.andolan === "1";

        // Stop any running sequence and sound this note
        stopPhraseSequence();
        resetAllPlayButtons(container);
        clearAllChipHighlights(container);

        chip.classList.add("swara-sounding");
        playSwaraTone(freq, dur, { andolan });

        setTimeout(() => {
          chip.classList.remove("swara-sounding");
        }, dur * 1000);
      });
    });

    // Bind Phrase Play / Stop buttons
    Object.keys(raag.phrases).forEach(phraseKey => {
      const btn = document.getElementById(`btn-play-${raag.id}-${phraseKey}`);
      const phrase = raag.phrases[phraseKey];
      if (!btn) return;
      const displayName = phraseKey === "aaroh" ? "Aaroh" : phraseKey === "avroh" ? "Avroh" : phraseKey === "pakad" ? "Pakad" : phrase.title;

      btn.addEventListener("click", () => {
        // If already playing this phrase, stop it
        if (isPhrasePlaying && activePhraseKey === phraseKey) {
          stopPhraseSequence();
          resetAllPlayButtons(container);
          clearAllChipHighlights(container);
          activePhraseKey = null;
          return;
        }

        // Stop any active playback
        stopPhraseSequence();
        resetAllPlayButtons(container);
        clearAllChipHighlights(container);

        activePhraseKey = phraseKey;
        setButtonState(btn, true, `Stop ${displayName}`);

        playPhraseSequence(
          phrase.swaras,
          currentSpeed,
          // onNoteStart
          (idx, note) => {
            clearAllChipHighlights(container);
            const chip = document.getElementById(`chip-${raag.id}-${phraseKey}-${idx}`);
            if (chip) {
              chip.classList.add("swara-sounding");
              chip.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
            }
          },
          // onComplete
          () => {
            resetAllPlayButtons(container);
            clearAllChipHighlights(container);
            activePhraseKey = null;
          }
        );
      });
    });
  }

  function setButtonState(btn, isPlaying, text) {
    if (!btn) return;
    const playIcon = btn.querySelector(".play-icon");
    const stopIcon = btn.querySelector(".stop-icon");
    const label = btn.querySelector(".btn-text");

    if (isPlaying) {
      btn.classList.add("is-playing");
      if (playIcon) playIcon.style.display = "none";
      if (stopIcon) stopIcon.style.display = "inline";
      if (label) label.textContent = text;
    } else {
      btn.classList.remove("is-playing");
      if (playIcon) playIcon.style.display = "inline";
      if (stopIcon) stopIcon.style.display = "none";
      if (label) label.textContent = text;
    }
  }

  function resetAllPlayButtons(container) {
    container.querySelectorAll(".btn-play-phrase").forEach(btn => {
      const phraseKey = btn.closest(".swara-phrase-block")?.dataset.phraseKey || "";
      const baseName = phraseKey === "aaroh" ? "Aaroh" : phraseKey === "avroh" ? "Avroh" : phraseKey === "pakad" ? "Pakad" : "Phrase";
      setButtonState(btn, false, `Play ${baseName} Audio`);
    });
  }

  function clearAllChipHighlights(container) {
    container.querySelectorAll(".swara-chip-btn").forEach(c => {
      c.classList.remove("swara-sounding");
    });
  }

  /**
   * Wire quickplay buttons on practice cards
   */
  function wireCardQuickplay(container = document) {
    container.querySelectorAll(".quickplay-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const raagId = btn.dataset.raag;
        const phraseKey = btn.dataset.phrase;
        const raag = RAAG_AUDIO_DATA[raagId];
        if (!raag || !raag.phrases[phraseKey]) return;

        const phrase = raag.phrases[phraseKey];
        const displayName = phraseKey === "aaroh" ? "Aroha" : phraseKey === "avroh" ? "Avroh" : phraseKey === "pakad" ? "Pakad" : phrase.title;

        // If this button is already playing, stop it
        if (btn.classList.contains("is-playing")) {
          stopPhraseSequence();
          resetCardQuickplayButtons(container);
          return;
        }

        // Stop any current playback
        stopPhraseSequence();
        resetCardQuickplayButtons(container);

        // Set active button state
        btn.classList.add("is-playing");
        const icon = btn.querySelector(".qp-icon");
        if (icon) icon.textContent = "■";
        const txt = btn.querySelector(".qp-label");
        if (txt) txt.textContent = `Stop ${displayName}`;

        playPhraseSequence(
          phrase.swaras,
          1.0,
          (idx, note) => {
            // Visual note progression can be emitted here
          },
          () => {
            resetCardQuickplayButtons(container);
          }
        );
      });
    });
  }

  function resetCardQuickplayButtons(container = document) {
    container.querySelectorAll(".quickplay-btn").forEach(btn => {
      btn.classList.remove("is-playing");
      const icon = btn.querySelector(".qp-icon");
      if (icon) icon.textContent = "▶";
      const phraseKey = btn.dataset.phrase;
      const displayName = phraseKey === "aaroh" ? "Aroha" : phraseKey === "avroh" ? "Avroh" : phraseKey === "pakad" ? "Pakad" : "Audio";
      const txt = btn.querySelector(".qp-label");
      if (txt) txt.textContent = displayName;
    });
  }

  return {
    BASE_SA,
    SWARA_FREQS,
    RAAG_AUDIO_DATA,
    getAudioContext,
    getSwaraFreq,
    playSwaraTone,
    setInstrument,
    playPhraseSequence,
    playCustomSequence,
    stopPhraseSequence,
    renderRaagAudioPlayer,
    wireCardQuickplay,
    resetCardQuickplayButtons
  };
});
