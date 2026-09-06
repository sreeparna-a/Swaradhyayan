/* ============================================================
   Swaradhyayan – Raaga Knowledge Module
   Talks to the BaseX RESTXQ API through Apache reverse proxy at /api/*
   Falls back to client-side static dataset (20 Raags across 10 Thaats)
   when API is unavailable.
   ============================================================ */
const API_BASE = "/api";
const DEFAULT_RAAGA = "yaman";
const SWARA_ORDER = ["S", "R", "G", "M", "P", "D", "N"];

let audioCtx = null;
let activeOsc = null;
let currentRaagaData = null;

// ---- Comprehensive static dataset for 20 Raags across 10 Thaats ----
const FALLBACK_RAAGAS_MAP = {
  "alhaiya-bilawal": {
    id: "alhaiya-bilawal",
    name: "Alhaiya Bilawal",
    thaat: "Bilawal",
    jati: "Shadav – Sampoorna",
    aroh: "S R G P M P D N S'",
    avroh: "S' N D P D n D P M G R S",
    vadi: "Dhaivat (D)",
    samvadi: "Gandhar (G)",
    pakad: "G R G P, M P, D n D P, M G R S",
    chalan: "S R G P, M P D N S' | S' N D P, D n D P, M G R S",
    nyasSwar: "S, G, P, D",
    varjitSwar: "Ma varjit in straight Aroh",
    timeOfPerformance: "Morning (6 AM – 9 AM)",
    season: "All Seasons",
    rasa: "Joyful, Bright, Devotional",
    signatureNote: "Komal Nishad (n) is used strictly in the descending phrase D n D P.",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Kahan Raho Tum",
      type: "Bandish (Drut)",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "G R G P | M P D N | S' S' N D | P M G R"
    }],
    similarRaagas: [
      { id: "deskar", name: "Deskar", relation: "Same Thaat" },
      { id: "yaman", name: "Yaman", relation: "Morning counterpart" }
    ],
    learningTips: [
      "Keep Komal Nishad limited strictly to the D n D P phrase.",
      "Avoid using Ma in straight ascent; jump G to P."
    ],
    guruQuote: {
      text: "Alhaiya Bilawal brings the clarity and brilliance of the morning sun.",
      author: "Pt. Ratanjankar"
    }
  },
  "deskar": {
    id: "deskar",
    name: "Deskar",
    thaat: "Bilawal",
    jati: "Audav – Audav",
    aroh: "S R G P D S'",
    avroh: "S' D P G R S",
    vadi: "Dhaivat (D)",
    samvadi: "Gandhar (G)",
    pakad: "P D G P, D S' D P, G P D S'",
    chalan: "S R G P D S' | S' D P, G P D P, G R S",
    nyasSwar: "P, D, S'",
    varjitSwar: "Ma, Ni (Both Varjit)",
    timeOfPerformance: "Morning (6 AM – 9 AM)",
    season: "All Seasons",
    rasa: "Joyful, Energetic",
    signatureNote: "Pentatonic scale (S R G P D) active in Uttarang with emphasis on Dhaivat.",
    notesUsed: 5,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Jaga Re Jaga Mohan",
      type: "Bandish (Drut)",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S' D P G | P D S' - | S' D P G | R S - -"
    }],
    similarRaagas: [
      { id: "alhaiya-bilawal", name: "Alhaiya Bilawal", relation: "Same Thaat" },
      { id: "bhoopali", name: "Bhoopali", relation: "Same Notes, Different Time & Ang" }
    ],
    learningTips: [
      "Differ from Bhoopali by emphasizing Uttarang (D and S') and lighter Gandhar.",
      "Never touch Ma or Ni in any phrase."
    ],
    guruQuote: {
      text: "Deskar is the morning twin of Bhoopali, soaring in the higher octave.",
      author: "Pt. V. N. Bhatkhande"
    }
  },
  "yaman": {
    id: "yaman",
    name: "Yaman",
    thaat: "Kalyan",
    jati: "Sampoorna – Sampoorna",
    aroh: "N. R G M♯ P D N S'",
    avroh: "S' N D P M♯ G R S",
    vadi: "Gandhar (G)",
    samvadi: "Nishad (N)",
    pakad: "N. R G, M♯ P, D N S' | S' N D P, M♯ G R S",
    chalan: "N. R G M♯, G R S | R G M♯ P, D N D P, M♯ G R S",
    nyasSwar: "G, N",
    varjitSwar: "— (None)",
    timeOfPerformance: "Evening (6 PM – 9 PM)",
    season: "All Seasons (Best in Sharad)",
    rasa: "Peaceful, Devotional, Serene",
    signatureNote: "Teevra Ma (Mᵀ) is the signature swara of Raag Yaman.",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Beginner",
    compositions: [{
      title: "Eri Aali Piya Bin",
      type: "Bandish (Drut)",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "N. R G M♯ | P D N S' | S' N D P | M♯ G R S"
    }],
    similarRaagas: [
      { id: "bhoopali", name: "Bhoopali", relation: "Same Thaat" },
      { id: "puriya-kalyan", name: "Puriya Kalyan", relation: "Evening Raga" }
    ],
    learningTips: [
      "Focus on the smooth glide (meend) between N–R and G–Mᵀ.",
      "Do not touch Ma natural; only use Teevra Ma (Mᵀ)."
    ],
    guruQuote: {
      text: "Yaman is a Raag of light and devotion.\nLet your Riyaz in the evening be your offering.",
      author: "Pt. Omkarnath Thakur"
    }
  },
  "bhoopali": {
    id: "bhoopali",
    name: "Bhoopali",
    thaat: "Kalyan",
    jati: "Audav – Audav",
    aroh: "S R G P D S'",
    avroh: "S' D P G R S",
    vadi: "Gandhar (G)",
    samvadi: "Dhaivat (D)",
    pakad: "G R S, R G P, G P D, P D G R S",
    chalan: "S R G P D S' | S' D P G R S",
    nyasSwar: "S, G, P",
    varjitSwar: "Ma, Ni (Both Varjit)",
    timeOfPerformance: "Evening (6 PM – 9 PM)",
    season: "All Seasons",
    rasa: "Joyful, Contentment, Peaceful",
    signatureNote: "An audav (pentatonic) raga in Kalyan thaat using S R G P D with Gandhar emphasis.",
    notesUsed: 5,
    practiceFriendly: "Yes",
    difficulty: "Beginner",
    compositions: [{
      title: "Sakhi More Sainya",
      type: "Bandish (Vilambit)",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "G R S R | G P D P | G P D S' | S' D P G"
    }],
    similarRaagas: [
      { id: "deskar", name: "Deskar", relation: "Same Notes, Morning Raga" },
      { id: "yaman", name: "Yaman", relation: "Same Thaat Parent" }
    ],
    learningTips: [
      "Practice slow meend between G and P to bring out the raga's calm character.",
      "Avoid any hint of Ma or Ni; the identity rests on five clean swaras."
    ],
    guruQuote: {
      text: "Simplicity of Bhoopali is its greatest ornament.",
      author: "Pt. V. N. Bhatkhande"
    }
  },
  "khamaj": {
    id: "khamaj",
    name: "Khamaj",
    thaat: "Khamaj",
    jati: "Shadav – Sampoorna",
    aroh: "S G M P D N S'",
    avroh: "S' n D P M G R S",
    vadi: "Gandhar (G)",
    samvadi: "Nishad (N)",
    pakad: "G M P D n D P, M G R S",
    chalan: "S G M P D N S' | S' n D P, M G R S",
    nyasSwar: "G, P, N",
    varjitSwar: "Rishabh (R) varjit in Aroh",
    timeOfPerformance: "Night (9 PM – 12 AM)",
    season: "All Seasons",
    rasa: "Romantic, Shringar, Light Classical",
    signatureNote: "Shuddha Nishad (N) ascending, Komal Nishad (n) descending.",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Beginner",
    compositions: [{
      title: "Koyalia Bole Ambwa Ki Daal",
      type: "Thumri / Bandish",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S G M P | D N S' - | S' n D P | M G R S"
    }],
    similarRaagas: [
      { id: "jhinjhoti", name: "Jhinjhoti", relation: "Same Thaat" },
      { id: "kafi", name: "Kafi", relation: "Night Raga" }
    ],
    learningTips: [
      "Omit Rishabh in ascent (jump S straight to G).",
      "Express Shringar rasa with delicate meend from D to n."
    ],
    guruQuote: {
      text: "Khamaj is the monarch of Thumri and light classical expressions.",
      author: "Smt. Girija Devi"
    }
  },
  "jhinjhoti": {
    id: "jhinjhoti",
    name: "Jhinjhoti",
    thaat: "Khamaj",
    jati: "Audav – Sampoorna",
    aroh: "S R M P D S'",
    avroh: "S' n D P M G R S, .N .D S",
    vadi: "Gandhar (G)",
    samvadi: "Dhaivat (D)",
    pakad: "R M P D S', R' S' n D P, M G R S",
    chalan: ".D .N S R M P, D n D P, M G R S",
    nyasSwar: "S, R, G, P",
    varjitSwar: "Ga, Ni varjit in Aroh",
    timeOfPerformance: "Night (9 PM – 12 AM)",
    season: "All Seasons",
    rasa: "Sweet, Melancholic, Devotional",
    signatureNote: "Gentle movement in lower octave around Mandra Dhaivat (.D) and Rishabh (R).",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Chhodo Chhodo Bihari",
      type: "Bandish",
      taal: "Roopak",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S R M P | D S' n D | P M G R | S .N .D S"
    }],
    similarRaagas: [
      { id: "khamaj", name: "Khamaj", relation: "Same Thaat Parent" },
      { id: "kafi", name: "Kafi", relation: "Gentle Night Raga" }
    ],
    learningTips: [
      "Establish the raga in Mandra saptak (.D .N S R).",
      "Use Rishabh as a main resting note during phrase resolution."
    ],
    guruQuote: {
      text: "Jhinjhoti touches the heart with its quiet Mandra sweetness.",
      author: "Pt. Mallikarjun Mansur"
    }
  },
  "kafi": {
    id: "kafi",
    name: "Kafi",
    thaat: "Kafi",
    jati: "Sampoorna – Sampoorna",
    aroh: "S R g M P D n S'",
    avroh: "S' n D P M g R S",
    vadi: "Pancham (P)",
    samvadi: "Shadja (S)",
    pakad: "S R R g, M M P, D n D P, M g R S",
    chalan: "S R g M P D n S' | S' n D P M g R S",
    nyasSwar: "S, R, P",
    varjitSwar: "— (None)",
    timeOfPerformance: "Night (9 PM – 12 AM)",
    season: "Spring (Vasant)",
    rasa: "Festive, Romantic, Hori",
    signatureNote: "Uses Komal Ga (g) and Komal Ni (n) with characteristic R g M P phrase.",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Beginner",
    compositions: [{
      title: "Aaj Khelo Shyam Sang Hori",
      type: "Hori Bandish",
      taal: "Deepchandi",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S R g M | P D n S' | S' n D P | M g R S"
    }],
    similarRaagas: [
      { id: "bageshri", name: "Bageshri", relation: "Same Thaat" },
      { id: "khamaj", name: "Khamaj", relation: "Spring / Festive mood" }
    ],
    learningTips: [
      "Repeat Rishabh (S R R g) in signature phrases.",
      "Express the lively Hori / folk color through light ornaments."
    ],
    guruQuote: {
      text: "Kafi is the living heart of spring and folk rhythm.",
      author: "Ustad Bismillah Khan"
    }
  },
  "bageshri": {
    id: "bageshri",
    name: "Bageshri",
    thaat: "Kafi",
    jati: "Audav – Sampoorna",
    aroh: ".n S g M D n S'",
    avroh: "S' n D, M P D g, M g R S",
    vadi: "Madhyam (M)",
    samvadi: "Shadja (S)",
    pakad: ".n S g M, D n D M, M g R S",
    chalan: ".n S g M D n S' | S' n D, M P D g M, g R S",
    nyasSwar: "S, M, D, g",
    varjitSwar: "Re, Pa varjit in Aroh",
    timeOfPerformance: "Midnight (12 AM – 3 AM)",
    season: "All Seasons",
    rasa: "Romance, Deep Longing, Karuna",
    signatureNote: "Dominant Madhyam (M) with Komal Ga (g) and Komal Ni (n).",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Kaun Gat Bhai",
      type: "Bandish (Drut)",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".n S g M | D n S' - | S' n D M | P D g M"
    }],
    similarRaagas: [
      { id: "kafi", name: "Kafi", relation: "Same Thaat Parent" },
      { id: "darbari-kanada", name: "Darbari Kanada", relation: "Late Night Raga" }
    ],
    learningTips: [
      "Rest on Madhyam (M) as the central pillar of the raga.",
      "Never highlight Pancham in Aroh; introduce P gently in Avroh (M P D g)."
    ],
    guruQuote: {
      text: "Bageshri is the waiting of a beloved in the quiet hours of midnight.",
      author: "Ustad Amir Khan"
    }
  },
  "asavari": {
    id: "asavari",
    name: "Asavari",
    thaat: "Asavari",
    jati: "Audav – Sampoorna",
    aroh: "S R M P d S'",
    avroh: "S' n d P M g R S",
    vadi: "Dhaivat (d)",
    samvadi: "Gandhar (g)",
    pakad: "M P d M P, g R S",
    chalan: "S R M P d S' | S' n d P M g R S",
    nyasSwar: "R, P, d",
    varjitSwar: "Ga, Ni varjit in Aroh",
    timeOfPerformance: "Morning (9 AM – 12 PM)",
    season: "All Seasons",
    rasa: "Pathos, Renunciation, Devotion",
    signatureNote: "Komal Dha (d) is Vadi swar with gentle andolan on Komal Ga (g).",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Piyu Piyu Pukare",
      type: "Bandish (Drut)",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S R M P | d S' S' - | S' n d P | M g R S"
    }],
    similarRaagas: [
      { id: "darbari-kanada", name: "Darbari Kanada", relation: "Same Thaat" },
      { id: "bhairavi", name: "Bhairavi", relation: "Morning Devotional" }
    ],
    learningTips: [
      "Omit Ga and Ni in Aroh (S R M P d S').",
      "Emphasize Komal Dhaivat with serious devotional mood."
    ],
    guruQuote: {
      text: "Asavari speaks of detachment and serene devotion.",
      author: "Pt. Jasraj"
    }
  },
  "darbari-kanada": {
    id: "darbari-kanada",
    name: "Darbari Kanada",
    thaat: "Asavari",
    jati: "Sampoorna – Sampoorna",
    aroh: ".n S R g, M P d n S'",
    avroh: "S' d n P, m P g, m R S",
    vadi: "Rishabh (R)",
    samvadi: "Pancham (P)",
    pakad: "R g R S, .d .n S, d n P, m P g R S",
    chalan: ".n S R g R S | M P d n P, m P g R S",
    nyasSwar: "S, R, P",
    varjitSwar: "— (None)",
    timeOfPerformance: "Midnight (12 AM – 3 AM)",
    season: "Winter",
    rasa: "Royal Majesty, Deep Gravity, Serenity",
    signatureNote: "Heavy slow oscillation (andolan) on Komal Ga (g) and Komal Dha (d) in lower/middle octave.",
    notesUsed: 7,
    practiceFriendly: "No",
    difficulty: "Advanced",
    compositions: [{
      title: "Anahat Naad",
      type: "Vilambit Khayal",
      taal: "Ektaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".n S R g | R S .d .n | S - M P | d n P m"
    }],
    similarRaagas: [
      { id: "asavari", name: "Asavari", relation: "Same Thaat Parent" },
      { id: "malkauns", name: "Malkauns", relation: "Late Night Majesty" }
    ],
    learningTips: [
      "Master the slow andolan on Komal Ga and Komal Dha.",
      "Maintain majestic, heavy resonance throughout all phrases."
    ],
    guruQuote: {
      text: "Darbari is the emperor of night ragas; it demands majesty and deep breath.",
      author: "Ustad Faiyaz Khan"
    }
  },
  "bhairavi": {
    id: "bhairavi",
    name: "Bhairavi",
    thaat: "Bhairavi",
    jati: "Sampoorna – Sampoorna",
    aroh: "S r g M P d n S'",
    avroh: "S' n d P M g r S",
    vadi: "Madhyam (M)",
    samvadi: "Shadja (S)",
    pakad: "M P d P M g r S, .n S r S",
    chalan: "S r g M P d n S' | S' n d P M g r S",
    nyasSwar: "S, M, P",
    varjitSwar: "— (None)",
    timeOfPerformance: "Early Morning (4 AM – 7 AM)",
    season: "All Seasons",
    rasa: "Supreme Devotion, Peace, Farewell",
    signatureNote: "Queen of all ragas; uses all 4 komal swaras (r, g, d, n).",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Beginner",
    compositions: [{
      title: "Bhavani Dayani",
      type: "Chhota Khayal / Bhajan",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S r g M | P d n S' | S' n d P | M g r S"
    }],
    similarRaagas: [
      { id: "malkauns", name: "Malkauns", relation: "Same Thaat" },
      { id: "bhairav", name: "Bhairav", relation: "Dawn Raga" }
    ],
    learningTips: [
      "Learn the pure sampoorna scale before exploring light thumri variations.",
      "Keep Madhyam steady as the central anchor."
    ],
    guruQuote: {
      text: "Bhairavi marks both the sunrise of music and its grand finale.",
      author: "Smt. Kishori Amonkar"
    }
  },
  "malkauns": {
    id: "malkauns",
    name: "Malkauns",
    thaat: "Bhairavi",
    jati: "Audav – Audav",
    aroh: ".n S g M d n S'",
    avroh: "S' n d M g S",
    vadi: "Madhyam (M)",
    samvadi: "Shadja (S)",
    pakad: "g M d M g, M g S, .n S g S",
    chalan: ".n S g M d n S' | S' n d M g S",
    nyasSwar: "S, M, d",
    varjitSwar: "Rishabh (r), Pancham (P) Varjit",
    timeOfPerformance: "Late Night (12 AM – 3 AM)",
    season: "Winter",
    rasa: "Meditative, Deep, Mystical, Heroic",
    signatureNote: "Pentatonic raga omitting R and P; heavy emphasis on M and d.",
    notesUsed: 5,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Tu Hi Surya Tu Hi Chandra",
      type: "Khayal",
      taal: "Jhaptaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".n S g M | d n S' - | S' n d M | g S - -"
    }],
    similarRaagas: [
      { id: "bhairavi", name: "Bhairavi", relation: "Same Thaat Parent" },
      { id: "darbari-kanada", name: "Darbari Kanada", relation: "Late Night Gravity" }
    ],
    learningTips: [
      "Never let Rishabh or Pancham touch any phrase.",
      "Build deep resonance around Madhyam (M)."
    ],
    guruQuote: {
      text: "Malkauns holds the silence and power of midnight.",
      author: "Pt. Bhimsen Joshi"
    }
  },
  "bhairav": {
    id: "bhairav",
    name: "Bhairav",
    thaat: "Bhairav",
    jati: "Sampoorna – Sampoorna",
    aroh: "S r G M P d N S'",
    avroh: "S' N d P M G r S",
    vadi: "Dhaivat (d)",
    samvadi: "Rishabh (r)",
    pakad: "G M d d P, M G r r S",
    chalan: "S r G M P d N S' | S' N d P M G r S",
    nyasSwar: "r, d, P",
    varjitSwar: "— (None)",
    timeOfPerformance: "Early Morning (4 AM – 7 AM)",
    season: "All Seasons",
    rasa: "Awe, Devotion, Grandeur, Sunrise",
    signatureNote: "Slow, heavy oscillation (andolan) on Komal Rishabh (r) and Komal Dhaivat (d).",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Jago Mohan Pyare",
      type: "Khayal",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S r G M | P d N S' | S' N d P | M G r S"
    }],
    similarRaagas: [
      { id: "ahir-bhairav", name: "Ahir Bhairav", relation: "Same Thaat" },
      { id: "bhairavi", name: "Bhairavi", relation: "Morning Raga" }
    ],
    learningTips: [
      "Practice the slow oscillation on r and d without losing pitch accuracy.",
      "Keep Gandhar and Nishad shuddha and clear."
    ],
    guruQuote: {
      text: "Bhairav is Lord Shiva's morning awakening.",
      author: "Pt. V. N. Bhatkhande"
    }
  },
  "ahir-bhairav": {
    id: "ahir-bhairav",
    name: "Ahir Bhairav",
    thaat: "Bhairav",
    jati: "Sampoorna – Sampoorna",
    aroh: "S r G M P D n S'",
    avroh: "S' n D P M G r S",
    vadi: "Madhyam (M)",
    samvadi: "Shadja (S)",
    pakad: "r S .n D S, R G M, P M G r S",
    chalan: "S r G M P D n S' | S' n D P M G r S",
    nyasSwar: "S, M, P",
    varjitSwar: "— (None)",
    timeOfPerformance: "Morning (6 AM – 9 AM)",
    season: "All Seasons",
    rasa: "Peaceful, Compassionate, Morning Calm",
    signatureNote: "Combines Bhairav's Komal Re (r) with Kafi/Khamaj's Komal Ni (n) and Shuddha Dha (D).",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Somanatha Swamy",
      type: "Khayal",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S r G M | P D n S' | S' n D P | M G r S"
    }],
    similarRaagas: [
      { id: "bhairav", name: "Bhairav", relation: "Same Thaat Parent" },
      { id: "kafi", name: "Kafi", relation: "Shares Komal Ni & Dha" }
    ],
    learningTips: [
      "Blend the Bhairav-ang (S r G M) smoothly into the Kafi-ang (P D n S').",
      "Keep Madhyam as the primary resting note."
    ],
    guruQuote: {
      text: "Ahir Bhairav brings peace like dew on morning leaves.",
      author: "Pt. Hariprasad Chaurasia"
    }
  },
  "marwa": {
    id: "marwa",
    name: "Marwa",
    thaat: "Marwa",
    jati: "Shadav – Shadav",
    aroh: ".N r G M♯ D N r' S'",
    avroh: "r' N D M♯ G r S",
    vadi: "Rishabh (r)",
    samvadi: "Dhaivat (D)",
    pakad: "D N r G, r N D, M♯ G r S",
    chalan: ".N r G M♯ D N S' | r' N D M♯ G r S",
    nyasSwar: "r, D",
    varjitSwar: "Pancham (P) Varjit",
    timeOfPerformance: "Sunset / Twilight (5 PM – 7 PM)",
    season: "All Seasons",
    rasa: "Tension, Anxiety, Sunset Transition",
    signatureNote: "Pancham omitted; dominant Komal Rishabh (r) and Shuddha Dhaivat (D).",
    notesUsed: 6,
    practiceFriendly: "No",
    difficulty: "Advanced",
    compositions: [{
      title: "Bangarawa Jin Maro",
      type: "Khayal",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".N r G M♯ | D N r' S' | r' N D M♯ | G r S -"
    }],
    similarRaagas: [
      { id: "puriya", name: "Puriya", relation: "Same Thaat" },
      { id: "yaman", name: "Yaman", relation: "Evening Raga" }
    ],
    learningTips: [
      "Never touch Pancham in any phrase.",
      "Dwell on Komal Re (r) with dramatic tension."
    ],
    guruQuote: {
      text: "Marwa paints the fading dusk with restless beauty.",
      author: "Pt. Jitendra Abhisheki"
    }
  },
  "puriya": {
    id: "puriya",
    name: "Puriya",
    thaat: "Marwa",
    jati: "Shadav – Shadav",
    aroh: ".N r G M♯ D N S'",
    avroh: "S' N D M♯ G r S",
    vadi: "Gandhar (G)",
    samvadi: "Nishad (N)",
    pakad: "N r G, M♯ D, N r' S', N D M♯ G",
    chalan: ".N r G M♯ D N S' | S' N D M♯ G r S",
    nyasSwar: "G, N",
    varjitSwar: "Pancham (P) Varjit",
    timeOfPerformance: "Evening / Dusk (6 PM – 9 PM)",
    season: "All Seasons",
    rasa: "Meditative, Calm, Serious",
    signatureNote: "Shares Marwa notes (S r G M♯ D N), but Vadi is Gandhar (G) with Mandra Nishad (.N) depth.",
    notesUsed: 6,
    practiceFriendly: "No",
    difficulty: "Advanced",
    compositions: [{
      title: "Pyare De Gar Laga",
      type: "Khayal",
      taal: "Ektaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".N r G M♯ | D N S' - | S' N D M♯ | G r S -"
    }],
    similarRaagas: [
      { id: "marwa", name: "Marwa", relation: "Same Thaat Parent" },
      { id: "poorvi", name: "Poorvi", relation: "Evening Serenity" }
    ],
    learningTips: [
      "Distinguish from Marwa by resting on Gandhar (G) instead of Rishabh (r).",
      "Omit Pancham completely."
    ],
    guruQuote: {
      text: "Puriya turns Marwa's anxiety into deep meditation.",
      author: "Ustad Vilayat Khan"
    }
  },
  "poorvi": {
    id: "poorvi",
    name: "Poorvi",
    thaat: "Poorvi",
    jati: "Sampoorna – Sampoorna",
    aroh: "S r G M♯ P d N S'",
    avroh: "S' N d P M♯ G m r S",
    vadi: "Gandhar (G)",
    samvadi: "Nishad (N)",
    pakad: "S r G, M♯ P d N S', S' N d P M♯ G r S",
    chalan: "S r G M♯ P d N S' | S' N d P M♯ G m r S",
    nyasSwar: "G, P, N",
    varjitSwar: "— (None)",
    timeOfPerformance: "Late Evening / Dusk (6 PM – 8 PM)",
    season: "Autumn",
    rasa: "Devotional, Contemplative, Sunset",
    signatureNote: "Employs both Shuddha Ma (m) and Teevra Ma (M♯) with Komal Re (r) and Komal Dha (d).",
    notesUsed: 7,
    practiceFriendly: "No",
    difficulty: "Advanced",
    compositions: [{
      title: "Parama Purusha Purana",
      type: "Khayal",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: "S r G M♯ | P d N S' | S' N d P | M♯ G m r"
    }],
    similarRaagas: [
      { id: "puriya-dhanashree", name: "Puriya Dhanashree", relation: "Same Thaat" },
      { id: "puriya", name: "Puriya", relation: "Sunset Raga" }
    ],
    learningTips: [
      "Use Shuddha Ma only in descending phrase (G m r S).",
      "Maintain sunset Sandhiprakash character."
    ],
    guruQuote: {
      text: "Poorvi holds the quiet reverence of evening twilight.",
      author: "Pt. Kumar Gandharva"
    }
  },
  "puriya-dhanashree": {
    id: "puriya-dhanashree",
    name: "Puriya Dhanashree",
    thaat: "Poorvi",
    jati: "Sampoorna – Sampoorna",
    aroh: ".N r G M♯ P, d N S'",
    avroh: "S' N d P, M♯ G m r S",
    vadi: "Pancham (P)",
    samvadi: "Komal Rishabh (r)",
    pakad: ".N r G, M♯ P, d P M♯ G, m r S",
    chalan: ".N r G M♯ P d N S' | S' N d P M♯ G m r S",
    nyasSwar: "P, G, r",
    varjitSwar: "— (None)",
    timeOfPerformance: "Sunset / Dusk (5 PM – 8 PM)",
    season: "All Seasons",
    rasa: "Deep Devotion, Sweet Melancholy",
    signatureNote: "Strong Pancham (P) anchor with M♯ P and d P phrases.",
    notesUsed: 7,
    practiceFriendly: "Yes",
    difficulty: "Intermediate",
    compositions: [{
      title: "Payalia Jhankar",
      type: "Drut Khayal",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".N r G M♯ | P - d N | S' N d P | M♯ G m r"
    }],
    similarRaagas: [
      { id: "poorvi", name: "Poorvi", relation: "Same Thaat Parent" },
      { id: "marwa", name: "Marwa", relation: "Twilight Raga" }
    ],
    learningTips: [
      "Emphasize Pancham (P) to clearly separate from Puriya and Poorvi.",
      "Move smoothly from M♯ to P."
    ],
    guruQuote: {
      text: "Puriya Dhanashree shines like a golden flame at sunset.",
      author: "Pt. V. N. Bhatkhande"
    }
  },
  "miyan-ki-todi": {
    id: "miyan-ki-todi",
    name: "Miyan Ki Todi",
    thaat: "Todi",
    jati: "Sampoorna – Sampoorna",
    aroh: ".n S r g M♯ P d N S'",
    avroh: "S' N d P M♯ g r S",
    vadi: "Dhaivat (d)",
    samvadi: "Gandhar (g)",
    pakad: "r g r S, M♯ d N S', r' g' r' S' N d P, M♯ g r S",
    chalan: ".n S r g M♯ P d N S' | S' N d P M♯ g r S",
    nyasSwar: "r, g, d",
    varjitSwar: "— (None)",
    timeOfPerformance: "Late Morning (9 AM – 12 PM)",
    season: "All Seasons",
    rasa: "Deep Pathos, Solitude, Intense Devotion",
    signatureNote: "Heavy oscillation (andolan) on Komal Ga (g) and Komal Dha (d), with Teevra Ma (M♯) and Komal Re (r).",
    notesUsed: 7,
    practiceFriendly: "No",
    difficulty: "Advanced",
    compositions: [{
      title: "Langar Kankariya Ji Na Maro",
      type: "Drut Khayal",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".n S r g | M♯ P d N | S' N d P | M♯ g r S"
    }],
    similarRaagas: [
      { id: "gujari-todi", name: "Gujari Todi", relation: "Same Thaat" },
      { id: "asavari", name: "Asavari", relation: "Morning Raga" }
    ],
    learningTips: [
      "Master the subtle micro-tonal andolan on Komal Ga and Dha.",
      "Keep Komal Re low and sharp."
    ],
    guruQuote: {
      text: "Todi is born from tears of devotion; its swaras carry eternal gravity.",
      author: "Miyan Tansen"
    }
  },
  "gujari-todi": {
    id: "gujari-todi",
    name: "Gujari Todi",
    thaat: "Todi",
    jati: "Shadav – Shadav",
    aroh: ".n S r g M♯ d N S'",
    avroh: "S' N d M♯ g r S",
    vadi: "Dhaivat (d)",
    samvadi: "Gandhar (g)",
    pakad: "r g M♯ d N S', S' N d M♯ g, r g r S",
    chalan: ".n S r g M♯ d N S' | S' N d M♯ g r S",
    nyasSwar: "g, d, r",
    varjitSwar: "Pancham (P) Varjit",
    timeOfPerformance: "Morning (9 AM – 12 PM)",
    season: "All Seasons",
    rasa: "Devotional, Melancholic, Solitude",
    signatureNote: "Identical swaras to Miyan Ki Todi except Pancham (P) is completely omitted.",
    notesUsed: 6,
    practiceFriendly: "No",
    difficulty: "Advanced",
    compositions: [{
      title: "Eri Aaye Ri Mandirwa",
      type: "Khayal",
      taal: "Teentaal",
      source: "Kramik Pustak Malika, Vol. 2",
      swarNotation: ".n S r g | M♯ d N S' | S' N d M♯ | g r S -"
    }],
    similarRaagas: [
      { id: "miyan-ki-todi", name: "Miyan Ki Todi", relation: "Same Thaat Parent" },
      { id: "asavari", name: "Asavari", relation: "Morning Pathos" }
    ],
    learningTips: [
      "Avoid Pancham entirely.",
      "Connect Teevra Ma directly to Komal Dha (M♯ d N S')."
    ],
    guruQuote: {
      text: "Gujari Todi is Todi stripped of Pancham, pure and unadorned.",
      author: "Pt. V. N. Bhatkhande"
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  buildWaveforms();
  wireFilterBar();
  wireSearch();
  wireAudioDemos();
  wireFavoriteButton();
  wireNotationExpand();
  markActiveSidebarItem();

  const requested = new URLSearchParams(window.location.search).get("raaga");
  loadRaaga(requested || DEFAULT_RAAGA);
});

/* ---- Sidebar active state ---------------------------------- */
function markActiveSidebarItem() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-item[data-page]").forEach((item) => {
    item.classList.remove("active");
  });
  const match = document.querySelector(`.nav-item[data-page="raaga-knowledge"]`);
  if (match) match.classList.add("active");
}

/* ---- Build decorative waveforms ---------------------------- */
function buildWaveforms() {
  const patterns = [
    [4,7,11,16,20,14,8,18,22,16,10,6,12,20,24,18,12,8,14,22,20,14,10,6,9,15,19,22,17,12,7,10,16,20,18,13,8,5],
    [5,9,14,19,22,16,10,7,13,21,18,12,6,10,17,23,20,15,9,6,11,18,22,16,10,7,12,20,24,18,13,8,5,9,15,19,14,8]
  ];
  [document.getElementById("wave1"), document.getElementById("wave2")].forEach((el, wi) => {
    if (!el) return;
    const heights = patterns[wi];
    el.innerHTML = heights.map((h, i) => {
      const opacity = 0.3 + (h / 28) * 0.6;
      return `<span style="height:${h}px;opacity:${opacity}"></span>`;
    }).join("");
    el.style.flex = "1";
    el.style.display = "flex";
    el.style.alignItems = "center";
    el.style.gap = "2px";
  });
}

/* ---- API helpers with static fallback --------------------- */
async function apiGet(path) {
  const res = await fetch(API_BASE + path, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("API " + res.status + " on " + path);
  return res.json();
}

/* ---- Filter bar -------------------------------------------- */
function wireFilterBar() {
  const applyBtn = document.getElementById("apply-filters-btn");
  const resetBtn = document.getElementById("reset-filters-btn");
  if (applyBtn) applyBtn.addEventListener("click", applyFilters);
  if (resetBtn) resetBtn.addEventListener("click", resetFilters);
}

async function applyFilters() {
  const qVal = document.getElementById("f-search")?.value.trim().toLowerCase() || "";
  const thaatVal = document.getElementById("f-thaat")?.value.trim().toLowerCase() || "";
  const timeVal = document.getElementById("f-time")?.value.trim().toLowerCase() || "";
  const moodVal = document.getElementById("f-mood")?.value.trim().toLowerCase() || "";
  const diffVal = document.getElementById("f-difficulty")?.value.trim().toLowerCase() || "";

  try {
    const params = buildFilterParams();
    const data = await apiGet("/raagas?" + params.toString());
    renderResultsStrip(data);
    if (data.count > 0) {
      showEmpty(false);
      document.getElementById("raaga-panels").hidden = false;
      loadRaaga(data.results[0].id);
    } else {
      showEmpty(true);
      document.getElementById("raaga-panels").hidden = true;
    }
  } catch (err) {
    console.warn("API unavailable, filtering static fallback dataset:", err);
    const results = Object.values(FALLBACK_RAAGAS_MAP).filter(r => {
      if (qVal && !r.name.toLowerCase().includes(qVal) && !r.thaat.toLowerCase().includes(qVal)) return false;
      if (thaatVal && r.thaat.toLowerCase() !== thaatVal) return false;
      if (timeVal && !r.timeOfPerformance.toLowerCase().includes(timeVal)) return false;
      if (moodVal && !r.rasa.toLowerCase().includes(moodVal)) return false;
      if (diffVal && r.difficulty.toLowerCase() !== diffVal) return false;
      return true;
    });

    const data = { count: results.length, results };
    renderResultsStrip(data);
    if (results.length > 0) {
      showEmpty(false);
      document.getElementById("raaga-panels").hidden = false;
      loadRaaga(results[0].id);
    } else {
      showEmpty(true);
      document.getElementById("raaga-panels").hidden = true;
    }
  }
}

function resetFilters() {
  ["f-search","f-thaat","f-time","f-mood","f-difficulty"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const strip = document.getElementById("results-strip");
  if (strip) strip.hidden = true;
  showEmpty(false);
  const panels = document.getElementById("raaga-panels");
  if (panels) panels.hidden = false;
  loadRaaga(DEFAULT_RAAGA);
}

function buildFilterParams() {
  const p = new URLSearchParams();
  const fields = { q:"f-search", thaat:"f-thaat", time:"f-time", mood:"f-mood", difficulty:"f-difficulty" };
  Object.entries(fields).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el && el.value) p.set(key, el.value);
  });
  return p;
}

function renderResultsStrip(data) {
  const strip = document.getElementById("results-strip");
  if (!strip) return;
  strip.hidden = false;
  const name = data.results?.[0]?.name ?? "";
  strip.textContent = data.count === 1
    ? `1 raaga matches your filters.`
    : `${data.count} raagas match your filters — showing "${name}" first.`;
}

/* ---- Search suggestion box --------------------------------- */
function wireSearch() {
  const input = document.getElementById("f-search");
  const box   = document.getElementById("search-suggest");
  if (!input || !box) return;
  let timer = null;

  input.addEventListener("input", () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (!q) { box.classList.remove("open"); box.innerHTML = ""; return; }
    timer = setTimeout(async () => {
      try {
        const data = await apiGet("/raagas?q=" + encodeURIComponent(q));
        renderSearchBox(data.results ?? []);
      } catch (e) {
        const qLower = q.toLowerCase();
        const matches = Object.values(FALLBACK_RAAGAS_MAP).filter(r =>
          r.name.toLowerCase().includes(qLower) || r.thaat.toLowerCase().includes(qLower)
        );
        renderSearchBox(matches);
      }
    }, 250);
  });

  function renderSearchBox(results) {
    box.innerHTML = "";
    if (!results.length) {
      box.innerHTML = `<div style="padding: 8px 12px; color:var(--ink-faint)">No raagas found</div>`;
    } else {
      results.forEach((r) => {
        const row = document.createElement("div");
        row.textContent = `${r.name} · ${r.thaat}`;
        row.setAttribute("role", "option");
        row.addEventListener("click", () => {
          input.value = r.name;
          box.classList.remove("open");
          loadRaaga(r.id);
        });
        box.appendChild(row);
      });
    }
    box.classList.add("open");
  }

  document.addEventListener("click", (e) => {
    if (!box.contains(e.target) && e.target !== input) box.classList.remove("open");
  });
}

/* ---- Load & render raaga ----------------------------------- */
async function loadRaaga(id) {
  const raagId = (id || DEFAULT_RAAGA).toLowerCase();
  try {
    const [detail, similar] = await Promise.all([
      apiGet("/raagas/" + encodeURIComponent(raagId)),
      apiGet("/raagas/" + encodeURIComponent(raagId) + "/similar"),
    ]);
    showEmpty(false);
    showError(false);
    renderRaaga(detail, similar.results ?? []);
  } catch (err) {
    const fallback = FALLBACK_RAAGAS_MAP[raagId] || FALLBACK_RAAGAS_MAP[DEFAULT_RAAGA];
    showEmpty(false);
    showError(false);
    renderRaaga(fallback, fallback.similarRaagas ?? []);
  }
}

function renderRaaga(r, similar) {
  currentRaagaData = r;
  const nameEl = document.getElementById("raaga-name");
  if (nameEl) {
    nameEl.textContent = "Raag " + r.name;
    document.title = "Raag " + r.name + " — Swaradhyayan";
  }

  renderFields(r);
  const sigEl = document.getElementById("signature-note");
  if (sigEl) sigEl.innerHTML = `ℹ️ ${formatSwaras(r.signatureNote)}`;

  renderNotation(r.aroh, r.avroh);
  renderCompositions(r.compositions);
  renderDistribution(r.aroh, r.avroh, r.nyasSwar);
  renderPhrases(r);
  renderSimilar(similar);
  renderQuickFacts(r);
  renderLearningTips(r);
}

function renderFields(r) {
  const dl = document.getElementById("raaga-fields");
  if (!dl) return;

  const rows = [
    [["Thaat", r.thaat], ["Jati", r.jati]],
    [["Aroh", r.aroh]],
    [["Avroh", r.avroh]],
    [["Vadi", r.vadi], ["Samvadi", r.samvadi]],
    [["Pakad", r.pakad]],
    [["Chalan", r.chalan]],
    [["Nyas Swar", r.nyasSwar], ["Varjit Swar", r.varjitSwar || "—"]],
    [["Time of Performance", r.timeOfPerformance]],
    [["Season", r.season]],
    [["Rasa / Mood", r.rasa]],
  ];

  dl.innerHTML = rows.map((cols) => {
    const cells = cols.map(([k, v]) =>
      `<dt>${k}</dt><dd>${formatSwaras(v || "—")}</dd>`
    ).join("");
    return `<div class="detail-row">${cells}</div>`;
  }).join("");
}

/* ---- Bandish & Swar Notations Renderer ------------------- */
function renderCompositions(compositions) {
  const box = document.getElementById("bandish-details");
  if (!box) return;
  if (!compositions || !compositions.length) {
    box.innerHTML = `<p style="font-size: 12px; color: var(--ink-faint, #7f7a73);">No bandish notations recorded for this raag.</p>`;
    return;
  }

  box.innerHTML = compositions.map(c => `
    <div class="bandish-card" style="background: rgba(255,255,255,0.6); padding: 10px 12px; border-radius: 6px; margin-bottom: 8px; border: 1px solid var(--line-light, #eae4d8);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
        <span style="font-weight: 700; font-size: 13px; color: var(--ink, #1e1a17);">${escapeXml(c.title)}</span>
        <span style="font-size: 11px; background: #e8e2d5; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${escapeXml(c.taal || "Teentaal")}</span>
      </div>
      <div style="font-size: 11px; color: var(--ink-light, #5c5249); margin-bottom: 6px;">${escapeXml(c.type || "Bandish")} · ${escapeXml(c.source || "Kramik Pustak Malika")}</div>
      ${c.swarNotation ? `<div style="font-family: monospace; font-size: 13px; font-weight: 600; background: #fdfbf7; padding: 6px 10px; border-radius: 4px; border-left: 3px solid var(--accent, #c9a13b); color: var(--brand, #1a4d4a); letter-spacing: 0.5px;">${formatSwaras(c.swarNotation)}</div>` : ''}
      ${c.swarNotation ? `<div class="bandish-swar-ome">${escapeXml(toOmeBhatkhande(c.swarNotation))}</div>` : ''}
    </div>
  `).join("");
}

/* ---- Staff SVG notation generator ----------------------- */
function renderNotation(aroh, avroh) {
  const container = document.getElementById("notation-staff");
  if (!container) return;

  const arohToks  = tokenize(aroh);
  const avrohToks = tokenize(avroh);
  const notes = [...arohToks, "|", ...avrohToks];

  const noteSpacing = 37;
  const w = Math.max(560, notes.length * noteSpacing + 98);
  const h = 132;
  const lineYs = [31, 43, 55, 67, 79];

  let svg = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(displaySwaraText(`${aroh} | ${avroh}`))}">`;

  // Staff lines
  lineYs.forEach((y) => {
    svg += `<line x1="16" y1="${y}" x2="${w - 16}" y2="${y}" stroke="#7f7a73" stroke-width="1"/>`;
  });

  svg += `<text x="22" y="80" font-size="59" font-family="'Times New Roman', serif" fill="#191715">𝄞</text>`;

  let x = 72;
  notes.forEach((tok) => {
    if (tok === "|") {
      svg += `<line x1="${x}" y1="25" x2="${x}" y2="84" stroke="#191715" stroke-width="1.5"/>`;
      x += 22;
      return;
    }
    const y = noteY(tok);
    const stemUp = y > 50;
    const stemX = stemUp ? x + 5 : x - 5;
    const stemEnd = stemUp ? y - 27 : y + 27;
    svg += `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="4.5" fill="#191715" transform="rotate(-20 ${x} ${y})"/>`;
    svg += `<line x1="${stemX}" y1="${y}" x2="${stemX}" y2="${stemEnd}" stroke="#191715" stroke-width="1.4"/>`;
    x += noteSpacing;
  });

  svg += `<text x="${w / 2}" y="119" text-anchor="middle" font-size="11" font-weight="600" letter-spacing="1.3" font-family="Inter,sans-serif" fill="#4e4943">${escapeXml(displaySwaraText(`${aroh}  |  ${avroh}`))}</text>`;

  svg += "</svg>";
  container.innerHTML = svg;

  const omeEl = document.getElementById("notation-ome");
  if (omeEl) {
    omeEl.textContent = `${toOmeBhatkhande(aroh)} A ${toOmeBhatkhande(avroh)}`;
  }
}

function noteY(tok) {
  const base = baseSwara(tok);
  const idx  = SWARA_ORDER.indexOf(base);
  let y = 82 - idx * 6;
  if (tok.includes("'")) y -= 26;
  if (/^\.[A-Za-z]/.test(tok) || /^[a-z]/.test(tok)) y += 14;
  return Math.max(19, Math.min(y, 96));
}

function tokenize(str) {
  if (!str) return [];
  return str.replace(/[,]/g, " ").split(/\s+/).filter(Boolean).filter(t => t !== "|");
}

function baseSwara(tok) {
  const c = tok.replace(/[.'♯#ᵀ]/g, "").charAt(0).toUpperCase();
  return SWARA_ORDER.includes(c) ? c : "S";
}

function displaySwaraText(value) {
  return String(value).replace(/M(?:#|♯)/g, "Mᵀ");
}

function formatSwaras(value) {
  return escapeXml(displaySwaraText(value));
}

/* ---- Ome Bhatkhande Hindi font conversion ------------------
   Ome Bhatkhande Hindi (https://omenad.github.io/fonts/ome-bhatkhande-hindi/)
   is a keystroke font: typing plain roman letters renders the
   traditional Bhatkhande glyphs. Its convention is the OPPOSITE
   case of ours:
     - lowercase s r g m p d n  = shuddha (natural)
     - uppercase   R G M D N   = komal Re/Ga/Dha/Ni, tivra Ma
   Our data uses: S R G M P D N = shuddha, r g d n = komal,
   M#/M♯ = tivra Ma, trailing ' = tar (upper) octave, a dot
   before OR after a note = mandra (lower) octave (both forms
   appear in raagas.xml, e.g. ".N r G" and "N. R G").
   Octave suffix in Ome: u = tar, U = ati-tar, l = mandra,
   L = ati-mandra. "|" (vibhag divider) maps to the Ome long
   divider key "A".
------------------------------------------------------------- */
function toOmeBhatkhande(value) {
  if (!value) return "";
  return String(value)
    .split(/\s+/)
    .map((raw) => {
      if (!raw) return "";
      if (raw === "|") return "A";
      if (raw === "-") return "_"; // held beat -> Ome long dash key

      // Strip commas/dashes that ride along inside a token (e.g. "S,")
      const trailingPunct = raw.match(/[,]+$/);
      const core = trailingPunct ? raw.slice(0, -trailingPunct[0].length) : raw;
      const punct = trailingPunct ? trailingPunct[0] : "";

      const m = core.match(/^(\.{0,2})([A-Za-z])(#|♯)?('{0,2})(\.{0,2})$/);
      if (!m) return raw; // unrecognized token (e.g. "-"): pass through unchanged

      const [, dotBefore, letter, tivraMark, tarMark, dotAfter] = m;
      const dots = dotBefore || dotAfter; // dot can sit on either side in our data
      const lower = letter.toLowerCase();

      let base;
      if (lower === "s" || lower === "p") {
        base = lower; // Sa/Pa have no variant
      } else if (lower === "m") {
        base = tivraMark ? "M" : "m"; // tivra -> uppercase M, shuddha -> lowercase m
      } else {
        // r g d n: our uppercase (shuddha) -> Ome lowercase; our lowercase (komal) -> Ome uppercase
        base = letter === letter.toUpperCase() ? lower : letter.toUpperCase();
      }

      let suffix = "";
      if (tarMark) {
        suffix = tarMark.length === 2 ? "U" : "u";
      } else if (dots) {
        suffix = dots.length === 2 ? "L" : "l";
      }

      return base + suffix + punct;
    })
    .join(" ");
}

function escapeXml(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ---- Swara distribution wheel ----------------------------- */
function renderDistribution(aroh, avroh, nyas) {
  const svg = document.getElementById("distribution-circle");
  if (!svg) return;

  const arohSet = new Set(tokenize(aroh).map(baseSwara));
  const avrohSet = new Set(tokenize(avroh).map(baseSwara));
  const nyasSet  = new Set((nyas || "").split(/[,\s]+/).map(s => s.trim().charAt(0).toUpperCase()).filter(Boolean));

  const cx = 130, cy = 130, outerR = 106, nodeR = 20;
  let markup = `<circle cx="${cx}" cy="${cy}" r="${outerR}" fill="none" stroke="#e2d8c5" stroke-width="1" stroke-dasharray="3 3"/>`;

  SWARA_ORDER.forEach((s, i) => {
    const angle = (Math.PI * 2 * i) / SWARA_ORDER.length - Math.PI / 2;
    const x = cx + outerR * Math.cos(angle);
    const y = cy + outerR * Math.sin(angle);

    const spokeEnd = outerR - nodeR - 4;
    const sx = cx + spokeEnd * Math.cos(angle);
    const sy = cy + spokeEnd * Math.sin(angle);
    markup += `<line x1="${cx}" y1="${cy}" x2="${sx}" y2="${sy}" stroke="#ddd5c0" stroke-width="1"/>`;

    let fill, stroke, textFill;
    const inAroh  = arohSet.has(s);
    const inAvroh = avrohSet.has(s);
    const isNyas  = nyasSet.has(s);

    if (isNyas) {
      fill = "#fff"; stroke = "#5c5249"; textFill = "#1e1a17";
    } else if (inAroh && inAvroh) {
      fill = "#1a4d4a"; stroke = "#1a4d4a"; textFill = "#fff";
    } else if (inAroh) {
      fill = "#1a4d4a"; stroke = "#1a4d4a"; textFill = "#fff";
    } else if (inAvroh) {
      fill = "#c9a13b"; stroke = "#c9a13b"; textFill = "#fff";
    } else {
      fill = "#f5f0e8"; stroke = "#d4c9b0"; textFill = "#a49080";
    }

    markup += `<circle cx="${x}" cy="${y}" r="${nodeR}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
    markup += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="12" font-weight="700" font-family="Inter,sans-serif" fill="${textFill}">${s}</text>`;
  });

  svg.innerHTML = markup;
}

/* ---- Side panels ------------------------------------------ */
function renderPhrases(r) {
  const list = document.getElementById("phrase-list");
  if (!list) return;
  list.innerHTML = "";
  const phrases = [r.pakad, r.chalan].filter(Boolean)
    .flatMap(p => p.split("|").map(s => s.trim()))
    .filter(Boolean)
    .slice(0, 4);

  phrases.forEach(p => {
    const li = document.createElement("li");
    li.className = "phrase-item";
    li.textContent = displaySwaraText(p);
    list.appendChild(li);
  });
}

const CARD_STYLES = ["mini-art-1", "mini-art-2", "mini-art-3"];
const CARD_EMOJIS = ["🪷", "🌸", "🎼"];

function renderSimilar(items) {
  const wrap = document.getElementById("similar-list");
  if (!wrap) return;
  wrap.innerHTML = "";
  (items || []).forEach((s, i) => {
    const card = document.createElement("div");
    card.className = "mini-card";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "View " + s.name);
    card.innerHTML = `
      <div class="mini-art ${CARD_STYLES[i % 3]}" aria-hidden="true">${CARD_EMOJIS[i % 3]}</div>
      <div class="mini-name">${s.name}</div>
      <div class="mini-rel">${s.relation}</div>
      <div class="mini-view">View →</div>`;
    const go = () => loadRaaga(s.id);
    card.addEventListener("click", go);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    wrap.appendChild(card);
  });
}

function renderQuickFacts(r) {
  const ul = document.getElementById("quick-facts");
  if (!ul) return;
  const facts = [
    ["🎵", "Thaat",   r.thaat],
    ["🕒", "Time",    r.timeOfPerformance],
    ["📋", "Jati",    r.jati],
    ["⭐", "Vadi",    r.vadi],
    ["🎶", "Notes Used", r.notesUsed],
    ["⭐", "Samvadi", r.samvadi],
    ["#",  "Teevra Swar", r.signatureNote?.includes("Teevra") || r.aroh?.includes("M#") ? "Ma (Mᵀ)" : "—"],
    ["✅", "Practice Friendly", r.practiceFriendly || "Yes"],
  ];
  ul.innerHTML = facts.map(([icon, label, val]) =>
    `<li><span class="qf-icon" aria-hidden="true">${icon}</span><span>${label}: <b>${val || "—"}</b></span></li>`
  ).join("");
}

function renderLearningTips(r) {
  const ul = document.getElementById("learning-tips");
  if (ul) {
    ul.innerHTML = "";
    (r.learningTips || []).forEach(t => {
      const li = document.createElement("li");
      li.textContent = displaySwaraText(t);
      ul.appendChild(li);
    });
  }
  const qtEl = document.getElementById("guru-quote-text");
  const qaEl = document.getElementById("guru-quote-author");
  if (qtEl && r.guruQuote) {
    qtEl.innerHTML = (r.guruQuote.text || "").replace(/\n/g, "<br>");
  }
  if (qaEl && r.guruQuote) {
    qaEl.textContent = "— " + r.guruQuote.author;
  }
}

/* ---- Audio demos ------------------------------------------ */
function wireAudioDemos() {
  document.querySelectorAll(".audio-item").forEach((item) => {
    const btn  = item.querySelector(".audio-play-btn");
    const freq = Number(item.dataset.freq) || 392;
    let interval = null;
    let pct = 0;
    const tsEl = item.querySelector(".audio-timestamp");
    const totalSecs = tsEl ? parseDuration(tsEl.textContent.split("/")[1]?.trim()) : 204;

    btn.addEventListener("click", () => {
      if (btn.classList.contains("playing")) {
        stopItem();
        return;
      }
      document.querySelectorAll(".audio-play-btn.playing").forEach(b => b.click());
      startItem();
    });

    function startItem() {
      playTone(freq);
      btn.classList.add("playing");
      btn.textContent = "❚❚";
      btn.setAttribute("aria-label", "Pause");
      interval = setInterval(() => {
        pct += 2;
        animateWave(item, pct / 100);
        if (pct >= 100) stopItem();
      }, totalSecs * 10);
    }

    function stopItem() {
      clearInterval(interval);
      pct = 0;
      btn.classList.remove("playing");
      btn.textContent = "▶";
      btn.setAttribute("aria-label", btn.closest(".audio-item").querySelector(".audio-title").textContent);
      stopAllTones();
      animateWave(item, 0);
    }
  });
}

function animateWave(item, progress) {
  const spans = item.querySelectorAll(".audio-waveform span");
  spans.forEach((s, i) => {
    const frac = i / spans.length;
    s.style.opacity = frac <= progress ? "1" : "0.35";
    s.style.background = frac <= progress
      ? "linear-gradient(180deg,#c9a13b,#e8c96a)"
      : "linear-gradient(180deg,#c9a13b,#e8c96a)";
  });
}

function parseDuration(str) {
  if (!str) return 204;
  const [m, s] = str.split(":").map(Number);
  return (m * 60 + s) || 204;
}

function playTone(freq) {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  stopAllTones();
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = freq;
  osc.type = "sine";
  gain.gain.value = 0.04;
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  activeOsc = osc;
}

function stopAllTones() {
  if (activeOsc) { try { activeOsc.stop(); } catch (e) {} activeOsc = null; }
}

/* ---- Favourite button ------------------------------------- */
function wireFavoriteButton() {
  const btn = document.getElementById("add-favorite-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const saved = btn.classList.toggle("saved");
    btn.setAttribute("aria-pressed", String(saved));
    const star = btn.querySelector("svg");
    if (saved) {
      btn.innerHTML = btn.innerHTML.replace("Add to My Raagas", "Added to My Raagas");
      if (star) star.setAttribute("fill", "currentColor");
    } else {
      btn.innerHTML = btn.innerHTML.replace("Added to My Raagas", "Add to My Raagas");
      if (star) star.setAttribute("fill", "none");
    }
  });
}

/* ---- Bhatkhande notation expand modal ---------------------- */
function wireNotationExpand() {
  const openBtn = document.getElementById("notation-expand-btn");
  const overlay = document.getElementById("ome-modal-overlay");
  const closeBtn = document.getElementById("ome-modal-close");
  const body = document.getElementById("ome-modal-body");
  if (!openBtn || !overlay || !closeBtn || !body) return;

  const close = () => overlay.classList.remove("is-open");

  openBtn.addEventListener("click", () => {
    const r = currentRaagaData;
    if (!r) return;

    let html = `
      <div class="ome-modal-section">
        <h4>Aroh &middot; Avroh</h4>
        <div class="ome-bhatkhande-line">${escapeXml(toOmeBhatkhande(r.aroh))} A ${escapeXml(toOmeBhatkhande(r.avroh))}</div>
      </div>
    `;

    (r.compositions || []).forEach((c) => {
      if (!c.swarNotation) return;
      html += `
        <div class="ome-modal-section">
          <h4>${escapeXml(c.title || "Bandish")}</h4>
          <div class="ome-bhatkhande-line">${escapeXml(toOmeBhatkhande(c.swarNotation))}</div>
        </div>
      `;
    });

    body.innerHTML = html;
    overlay.classList.add("is-open");
  });

  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

/* ---- Helpers ---------------------------------------------- */
function showEmpty(on = true) {
  const el = document.getElementById("empty-state");
  if (el) el.hidden = !on;
}
function showError(on = true) {
  const el = document.getElementById("error-state");
  if (el) el.hidden = !on;
}
