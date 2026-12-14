/* ============================================================
   Swaradhyayan — Tala Library Data, Progress & Manager Layer
   Provides the verified classical tala dataset (mirrored in data/talas.xml),
   dynamic statistics calculation, related-tala recommendations, quiz generator,
   student progress persistence, and educator/admin CRUD overlays.
   ============================================================ */
(function (root) {
  "use strict";

  const STORAGE_KEYS = {
    progress: "swaradhyayan_tala_progress_v1",
    customTalas: "swaradhyayan_tala_custom_v1",
    archivedIds: "swaradhyayan_tala_archived_v1",
    featuredId: "swaradhyayan_tala_featured_v1",
    customQuizzes: "swaradhyayan_tala_quizzes_v1"
  };

  const DEFAULT_TALAS = [
    {
      id: "teentaal",
      name: "Teentaal",
      devanagari: "त्रिताल (तीनताल)",
      altNames: "Tritaal, Tintal",
      tradition: "Hindustani",
      difficulty: "Beginner",
      category: "Essential",
      popularity: 100,
      added: "2025-11-01",
      hasAudio: true,
      accent: "maroon",
      matras: 16,
      vibhagCount: 4,
      structure: "4+4+4+4",
      sam: 1,
      talis: [1, 5, 13],
      khalis: [9],
      defaultBpm: 96,
      layaRange: { vilambit: "40–70", madhya: "80–130", drut: "140–180" },
      summary: "The foundational 16-beat rhythmic cycle of Hindustani classical music, prized for its symmetry, balance, and versatility across vocal and instrumental genres.",
      history: "Teentaal (literally 'three claps') evolved as the central rhythmic canvas of Khyal vocal music, sitar, sarod, and solo tabla repertoire. Its balanced four-part structure allows effortless elaboration from meditative vilambit tempos to dazzling drut passages.",
      significance: "Nearly every student of Hindustani music begins with Teentaal. Because the 16 matras divide evenly into four identical vibhags of 4, its symmetry makes Sam (beat 1) and Khali (beat 9) immediately perceptible to both performers and listeners.",
      applications: ["Khyal (vilambit & drut)", "Sitar / Sarod gat", "Kathak dance", "Solo tabla (peshkar, kaida, tukda)"],
      characteristics: "Symmetrical 4-beat subdivisions; three resonant claps (tali) on beats 1, 5, and 13; one hollow wave (khali) on beat 9 creating a mirror-like open-closed feel in the bayan (bass drum).",
      taliKhaliNote: "Beat 1 is Sam (X), Beat 5 is Tali 2, Beat 9 is Khali (0 — no bass resonance on Tin/Ta), and Beat 13 is Tali 3. Notice how the resonant bass returns on Dhin at beat 14 to pull the ear home toward Sam.",
      mistakes: "Rushing through the Khali vibhag (beats 9–12); playing heavy bass on beat 9 instead of the crisp, open treble stroke; losing count during spacious vilambit tempos.",
      practiceTips: "Recite the bols aloud (padhant) while keeping clap and wave with your hands at 60–72 BPM before increasing speed. Transition smoothly from basic theka into dugun (double speed) while landing squarely on Sam.",
      concepts: ["Avartan", "Matra", "Vibhag", "Sam", "Tali", "Khali", "Theka", "Laya", "Tihai", "Kaida"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 4, bols: ["Dha", "Dhin", "Dhin", "Dha"], devBols: ["धा", "धिं", "धिं", "धा"] },
        { index: 2, label: "Tali 2", sign: "2", start: 5, count: 4, bols: ["Dha", "Dhin", "Dhin", "Dha"], devBols: ["धा", "धिं", "धिं", "धा"] },
        { index: 3, label: "Khali", sign: "0", start: 9, count: 4, bols: ["Na", "Tin", "Tin", "Ta"], devBols: ["ना", "तिं", "तिं", "ता"] },
        { index: 4, label: "Tali 3", sign: "3", start: 13, count: 4, bols: ["Tete", "Dhin", "Dhin", "Dha"], devBols: ["तेटे", "धिं", "धिं", "धा"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Na Tin Tin Ta | Tete Dhin Dhin Dha" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — complete the 16-bol theka twice inside one 16-matra avartan." },
        { id: "tigun", name: "Tigun (3x)", factor: 3, verified: true, text: "Three bols per matra — complete the 16-bol theka three times inside one 16-matra avartan." },
        { id: "chaugun", name: "Chaugun (4x)", factor: 4, verified: true, text: "Four bols per matra — complete the 16-bol theka four times inside one 16-matra avartan." }
      ]
    },
    {
      id: "jhaptaal",
      name: "Jhaptaal",
      devanagari: "झपताल",
      altNames: "Jhaptal",
      tradition: "Hindustani",
      difficulty: "Intermediate",
      category: "Essential",
      popularity: 92,
      added: "2025-11-05",
      hasAudio: true,
      accent: "teal",
      matras: 10,
      vibhagCount: 4,
      structure: "2+3+2+3",
      sam: 1,
      talis: [1, 3, 8],
      khalis: [6],
      defaultBpm: 92,
      layaRange: { vilambit: "40–65", madhya: "75–120", drut: "130–165" },
      summary: "A graceful 10-beat asymmetrical tala arranged in alternating groups of 2 and 3 matras, widely used in classical Khyal and instrumental concerts.",
      history: "Jhaptaal is one of the most venerable Hindustani talas, deeply embedded in both Khyal vocal performance and Kathak repertoire. Its uneven 2+3+2+3 lilt creates a distinctive swaying momentum.",
      significance: "Mastering Jhaptaal marks a student's first major step beyond symmetrical cycles (like Keherwa and Teentaal) into asymmetric rhythmic architecture.",
      applications: ["Madhya laya Khyal", "Sitar & Sarod compositions", "Solo tabla", "Kathak dance"],
      characteristics: "Alternating 2-beat and 3-beat vibhags (2+3+2+3). The exact half-way point falls at matra 6 (Khali), dividing the cycle into two balanced 5-beat halves.",
      taliKhaliNote: "Beat 1 is Sam (X), Beat 3 is Tali 2, Beat 6 is Khali (0), and Beat 8 is Tali 3. Notice the symmetry of the two halves: (2+3) followed by (2+3).",
      mistakes: "Accidentally turning a 3-beat vibhag into a 4-beat feel; anticipating Sam too early after beat 10; misplacing the clap on beat 8 as beat 7.",
      practiceTips: "Feel the pulse as TWO-three, TWO-three: Dhi Na (1–2) | Dhi Dhi Na (3–4–5) | Tin Na (6–7) | Dhi Dhi Na (8–9–10).",
      concepts: ["Asymmetric vibhag", "Ardh-sam", "Padhant", "Avartan", "Khali"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 2, bols: ["Dhi", "Na"], devBols: ["धी", "ना"] },
        { index: 2, label: "Tali 2", sign: "2", start: 3, count: 3, bols: ["Dhi", "Dhi", "Na"], devBols: ["धी", "धी", "ना"] },
        { index: 3, label: "Khali", sign: "0", start: 6, count: 2, bols: ["Tin", "Na"], devBols: ["तिं", "ना"] },
        { index: 4, label: "Tali 3", sign: "3", start: 8, count: 3, bols: ["Dhi", "Dhi", "Na"], devBols: ["धी", "धी", "ना"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dhi Na | Dhi Dhi Na | Tin Na | Dhi Dhi Na" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — complete the 10-bol theka twice per 10-matra cycle." },
        { id: "tigun", name: "Tigun (3x)", factor: 3, verified: true, text: "Three bols per matra — complete the 10-bol theka three times per 10-matra cycle." },
        { id: "chaugun", name: "Chaugun (4x)", factor: 4, verified: true, text: "Four bols per matra — complete the 10-bol theka four times per 10-matra cycle." }
      ]
    },
    {
      id: "keherwa",
      name: "Keherwa",
      devanagari: "कहरवा",
      altNames: "Kaharwa",
      tradition: "Hindustani",
      difficulty: "Beginner",
      category: "Popular",
      popularity: 98,
      added: "2025-11-08",
      hasAudio: true,
      accent: "gold",
      matras: 8,
      vibhagCount: 2,
      structure: "4+4",
      sam: 1,
      talis: [1],
      khalis: [5],
      defaultBpm: 108,
      layaRange: { vilambit: "55–85", madhya: "95–135", drut: "145–180" },
      summary: "A lively, widely loved 8-beat cycle split into two equal halves of 4 matras, forming the heartbeat of bhajans, ghazals, folk songs, and light classical music.",
      history: "Keherwa is rooted in North Indian folk and devotional traditions and was embraced warmly into light-classical Hindustani forms such as bhajan, ghazal, qawwali, and film music.",
      significance: "Its crisp 4+4 groove feels immediately natural to ears familiar with 4/4 meter, making it an ideal entry point for recognizing Sam and Khali.",
      applications: ["Bhajan", "Ghazal", "Folk music", "Qawwali", "Light classical geet"],
      characteristics: "Compact 8-matra cycle; 2 vibhags of 4 matras each; strong bass resolution on beat 1 (Dha) balanced against the crisp un-bassed lift at beat 5 (Na).",
      taliKhaliNote: "Beat 1 is Sam (X) — clap firmly. Beat 5 is Khali (0) — wave the hand gently as the tabla plays the open, light 'Na'.",
      mistakes: "Playing Keherwa with rigid mechanical accents instead of letting the gentle lilt of 'Na Ti | Na Ka' breathe.",
      practiceTips: "Start at 90 BPM with clear contrast between Dha/Dhi (with bass) and Na/Ti (crisp, light). Try humming a simple bhajan or sargam phrase over it.",
      concepts: ["Sam", "Khali", "Theka", "Laggi", "Light classical rhythm"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 4, bols: ["Dha", "Ge", "Na", "Ti"], devBols: ["धा", "गे", "ना", "ती"] },
        { index: 2, label: "Khali", sign: "0", start: 5, count: 4, bols: ["Na", "Ka", "Dhi", "Na"], devBols: ["ना", "क", "धी", "ना"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dha Ge Na Ti | Na Ka Dhi Na" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — complete the 8-bol theka twice per 8-matra cycle." },
        { id: "chaugun", name: "Chaugun (4x)", factor: 4, verified: true, text: "Four bols per matra — rapid laggi-style subdivision at four bols per matra." }
      ]
    },
    {
      id: "ektaal",
      name: "Ektaal",
      devanagari: "एकताल",
      altNames: "Ektal",
      tradition: "Hindustani",
      difficulty: "Intermediate",
      category: "Essential",
      popularity: 90,
      added: "2025-11-10",
      hasAudio: true,
      accent: "maroon",
      matras: 12,
      vibhagCount: 6,
      structure: "2+2+2+2+2+2",
      sam: 1,
      talis: [1, 5, 9, 11],
      khalis: [3, 7],
      defaultBpm: 88,
      layaRange: { vilambit: "30–60", madhya: "75–120", drut: "130–180" },
      summary: "A stately 12-beat cycle divided into six equal 2-matra vibhags, celebrated in both expansive vilambit Khyal and energetic drut performances.",
      history: "Ektaal is a pillar of North Indian classical vocal music. In slow vilambit Khyal it unfolds with rich elaboration, while in fast drut Khyal its crisp 2-beat cells drive thrilling melodic improvisation.",
      significance: "Ektaal introduces learners to multiple Khalis (beats 3 and 7) within a single cycle, refining hand-clapping precision and internal pulse awareness.",
      applications: ["Vilambit Bada Khyal", "Drut Chhota Khyal", "Tarana", "Solo tabla"],
      characteristics: "Six equal vibhags of 2 matras; four talis (1, 5, 9, 11) and two khalis (3, 7). Shares its exact clapping map with Chautaal, though rendered with softer, lyrical tabla bols.",
      taliKhaliNote: "X (1) – 0 (3) – 2 (5) – 0 (7) – 3 (9) – 4 (11). Memory cue: clap – wave – clap – wave – clap – clap.",
      mistakes: "Confusing the two khalis (3 and 7) or forgetting the consecutive talis on beats 9 and 11 at the end of the cycle.",
      practiceTips: "Practice the memory cue (Clap-Wave-Clap-Wave-Clap-Clap) at 70 BPM, then explore a serene 40 BPM vilambit feel.",
      concepts: ["Dual Khali", "Vilambit Khyal", "Drut Khyal", "Avartan", "Vibhag"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 2, bols: ["Dhin", "Dhin"], devBols: ["धिं", "धिं"] },
        { index: 2, label: "Khali", sign: "0", start: 3, count: 2, bols: ["Dha", "Ge"], devBols: ["धा", "गे"] },
        { index: 3, label: "Tali 2", sign: "2", start: 5, count: 2, bols: ["Tu", "Na"], devBols: ["तू", "ना"] },
        { index: 4, label: "Khali", sign: "0", start: 7, count: 2, bols: ["Ka", "Ta"], devBols: ["क", "ता"] },
        { index: 5, label: "Tali 3", sign: "3", start: 9, count: 2, bols: ["Dha", "Ge"], devBols: ["धा", "गे"] },
        { index: 6, label: "Tali 4", sign: "4", start: 11, count: 2, bols: ["Dhi", "Na"], devBols: ["धी", "ना"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dhin Dhin | Dha Ge | Tu Na | Ka Ta | Dha Ge | Dhi Na" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — complete the 12-bol theka twice per 12-matra cycle." },
        { id: "tigun", name: "Tigun (3x)", factor: 3, verified: true, text: "Three bols per matra — complete the 12-bol theka three times per 12-matra cycle." },
        { id: "chaugun", name: "Chaugun (4x)", factor: 4, verified: true, text: "Four bols per matra — complete the 12-bol theka four times per 12-matra cycle." }
      ]
    },
    {
      id: "dhamar",
      name: "Dhamar",
      devanagari: "धमार",
      altNames: "Hori Dhamar",
      tradition: "Hindustani",
      difficulty: "Advanced",
      category: "Classical",
      popularity: 78,
      added: "2025-11-12",
      hasAudio: true,
      accent: "teal",
      matras: 14,
      vibhagCount: 4,
      structure: "5+2+3+4",
      sam: 1,
      talis: [1, 6, 11],
      khalis: [8],
      defaultBpm: 84,
      layaRange: { vilambit: "40–65", madhya: "70–115", drut: "125–155" },
      summary: "A majestic, asymmetrical 14-beat pakhawaj tala traditionally paired with Hori-Dhamar vocal compositions celebrating the festival of Holi.",
      history: "Closely linked to Dhrupad and the resonant pakhawaj drum, Dhamar flourished in the courts and temples of North India—especially around Mathura and Vrindavan—to accompany playful spring songs of Krishna.",
      significance: "Its irregular 5+2+3+4 division challenges advanced learners to internalize shifting phrase lengths while executing complex laykari (rhythmic play).",
      applications: ["Dhamar vocal genre", "Pakhawaj solo", "Dhrupad-style instrumental"],
      characteristics: "Four unequal vibhags of 5, 2, 3, and 4 matras. Deliberate pauses (avagrah) on matras 7 and 14 give the cycle its grand, breathing gait.",
      taliKhaliNote: "Beat 1 is Sam (X), Beat 6 is Tali 2 (after 5 beats), Beat 8 is Khali (0 — after 2 beats), and Beat 11 is Tali 3 (after 3 beats).",
      mistakes: "Treating 5+2+3+4 as symmetric 4+4+3+3; rushing past the sustained rests on matras 7 and 14.",
      practiceTips: "Count aloud: 1-2-3-4-5 | 6-7 | 8-9-10 | 11-12-13-14. Give full value to the held beats on 7 and 14 before attempting dugun or tigun.",
      concepts: ["Pakhawaj", "Laykari", "Asymmetric vibhag", "Avagrah (rest)", "Dhrupad"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 5, bols: ["Ka", "Dhi", "Ta", "Dhi", "Ta"], devBols: ["क", "धी", "ट", "धी", "ट"] },
        { index: 2, label: "Tali 2", sign: "2", start: 6, count: 2, bols: ["Dha", "-"], devBols: ["धा", "ऽ"] },
        { index: 3, label: "Khali", sign: "0", start: 8, count: 3, bols: ["Ga", "Ti", "Ta"], devBols: ["ग", "ती", "ट"] },
        { index: 4, label: "Tali 3", sign: "3", start: 11, count: 4, bols: ["Ti", "Ta", "Ta", "-"], devBols: ["ती", "ट", "ता", "ऽ"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Ka Dhi Ta Dhi Ta | Dha - | Ga Ti Ta | Ti Ta Ta -" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — complete the 14-matra theka twice per avartan." },
        { id: "tigun", name: "Tigun (3x)", factor: 3, verified: true, text: "Three bols per matra — a classical laykari hallmark of Dhamar singing." }
      ]
    },
    {
      id: "dadra",
      name: "Dadra",
      devanagari: "दादरा",
      altNames: "Dadra Taal",
      tradition: "Hindustani",
      difficulty: "Beginner",
      category: "Popular",
      popularity: 95,
      added: "2025-11-15",
      hasAudio: true,
      accent: "gold",
      matras: 6,
      vibhagCount: 2,
      structure: "3+3",
      sam: 1,
      talis: [1],
      khalis: [4],
      defaultBpm: 112,
      layaRange: { vilambit: "60–90", madhya: "95–135", drut: "145–180" },
      summary: "A lilting, expressive 6-beat cycle grouped into two symmetrical vibhags of 3 matras, cherished in light-classical Dadra, ghazal, and folk traditions.",
      history: "Dadra takes its name from the semi-classical vocal genre that flourished in Awadh and Banaras. Its waltz-like 3+3 cadence evokes grace, longing, and playfulness.",
      significance: "One of the shortest and most approachable talas, Dadra teaches beginners to feel triple meter naturally before tackling longer cycles.",
      applications: ["Dadra vocal form", "Ghazal", "Thumri", "Bhajan", "Folk songs"],
      characteristics: "Compact 6-matra avartan; 2 equal vibhags of 3; strong resonant bass on Dha (beat 1) contrasting with light Tin on beat 5.",
      taliKhaliNote: "Beat 1 is Sam (X — clap). Beat 4 is Khali (0 — wave). Feel the swing of ONE-two-three, four-five-six.",
      mistakes: "Flattening the gentle 3/4 lilt into a stiff march; speeding up through beat 6 into the next Sam.",
      practiceTips: "Clap on 1, wave on 4 at 96–112 BPM. Notice how 'Dha Dhi Na | Dha Tin Na' naturally rises and falls.",
      concepts: ["Triple meter", "Sam", "Khali", "Semi-classical rhythm", "Laggi"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 3, bols: ["Dha", "Dhi", "Na"], devBols: ["धा", "धी", "ना"] },
        { index: 2, label: "Khali", sign: "0", start: 4, count: 3, bols: ["Dha", "Tin", "Na"], devBols: ["धा", "तिं", "ना"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dha Dhi Na | Dha Tin Na" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — complete the 6-bol theka twice per avartan." },
        { id: "chaugun", name: "Chaugun (4x)", factor: 4, verified: true, text: "Four bols per matra — energetic laggi accompaniment." }
      ]
    },
    {
      id: "rupak",
      name: "Rupak",
      devanagari: "रूपक",
      altNames: "Roopak",
      tradition: "Hindustani",
      difficulty: "Intermediate",
      category: "Essential",
      popularity: 88,
      added: "2025-11-18",
      hasAudio: true,
      accent: "maroon",
      matras: 7,
      vibhagCount: 3,
      structure: "3+2+2",
      sam: 1,
      talis: [4, 6],
      khalis: [1],
      defaultBpm: 94,
      layaRange: { vilambit: "45–70", madhya: "80–125", drut: "135–170" },
      summary: "A remarkably distinctive 7-beat cycle uniquely notable for beginning with Khali (wave) on its very first matra, Sam.",
      history: "Rupak occupies a celebrated place in Hindustani classical music, ghazals, and bhajans alike. Its un-accented, open opening stroke 'Tin' creates an airy, poetic suspension.",
      significance: "In nearly every other Hindustani tala, Sam is marked with a clap (tali). Rupak breaks this rule—teaching students that Sam is a structural point of arrival, not merely a loud accent.",
      applications: ["Khyal", "Ghazal", "Bhajan", "Sitar / Sarod", "Light classical"],
      characteristics: "Asymmetric 7-matra cycle (3+2+2). Opens on Tin (Khali, wave), followed by two resonant 2-beat talis (4 and 6).",
      taliKhaliNote: "Beat 1 carries both Sam (X) and Khali (0) — traditionally shown with a wave. Beats 4 and 6 are Tali 2 and Tali 3 (claps).",
      mistakes: "Automatically clapping on beat 1 out of habit; turning 3+2+2 into 2+2+3.",
      practiceTips: "Wave softly on 'Tin Tin Na' (1–2–3), then clap on 'Dhi Na' (4–5) and clap on 'Dhi Na' (6–7).",
      concepts: ["Khali on Sam", "Asymmetric 7-beat cycle", "Avartan", "Ghazal rhythm"],
      vibhags: [
        { index: 1, label: "Sam / Khali", sign: "X/0", start: 1, count: 3, bols: ["Tin", "Tin", "Na"], devBols: ["तिं", "तिं", "ना"] },
        { index: 2, label: "Tali 2", sign: "2", start: 4, count: 2, bols: ["Dhi", "Na"], devBols: ["धी", "ना"] },
        { index: 3, label: "Tali 3", sign: "3", start: 6, count: 2, bols: ["Dhi", "Na"], devBols: ["धी", "ना"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Tin Tin Na | Dhi Na | Dhi Na" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — complete the 7-bol theka twice per 7-matra cycle." },
        { id: "tigun", name: "Tigun (3x)", factor: 3, verified: true, text: "Three bols per matra — complete the 7-bol theka three times per 7-matra cycle." }
      ]
    },
    {
      id: "chautaal",
      name: "Chautaal",
      devanagari: "चौताल (चारताल)",
      altNames: "Chartaal, Chautal",
      tradition: "Hindustani",
      difficulty: "Advanced",
      category: "Classical",
      popularity: 72,
      added: "2025-11-22",
      hasAudio: true,
      accent: "teal",
      matras: 12,
      vibhagCount: 6,
      structure: "2+2+2+2+2+2",
      sam: 1,
      talis: [1, 5, 9, 11],
      khalis: [3, 7],
      defaultBpm: 80,
      layaRange: { vilambit: "40–65", madhya: "70–110", drut: "120–150" },
      summary: "The principal 12-beat pakhawaj tala of ancient Dhrupad music, renowned for its austere gravity, bold open strokes, and rigorous laykari.",
      history: "Chautaal ('four claps') is the quintessential tala of Dhrupad, North India's oldest surviving classical vocal tradition. Played on the horizontal double-headed pakhawaj, it demands steady dignity and clear diction.",
      significance: "Comparing Chautaal and Ektaal reveals how two talas can share an identical matra/vibhag/tali/khali structure yet possess completely different tonal worlds and musical roles.",
      applications: ["Dhrupad vocal", "Rudra Veena", "Pakhawaj solo", "Temple music"],
      characteristics: "Six equal 2-beat vibhags; 4 talis (1, 5, 9, 11) and 2 khalis (3, 7). Characterized by resonant, open pakhawaj bols.",
      taliKhaliNote: "Identical clapping pattern to Ektaal: X (1) – 0 (3) – 2 (5) – 0 (7) – 3 (9) – 4 (11).",
      mistakes: "Playing Chautaal with the light, brisk character of drut Ektaal instead of giving each bol deliberate weight.",
      practiceTips: "Maintain a slow, dignified pulse (60–80 BPM). Speak each syllable crisply while keeping your claps grounded.",
      concepts: ["Dhrupad", "Pakhawaj", "Laykari", "Structural twin of Ektaal"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 2, bols: ["Dha", "Dha"], devBols: ["धा", "धा"] },
        { index: 2, label: "Khali", sign: "0", start: 3, count: 2, bols: ["Dhin", "Ta"], devBols: ["धिं", "ता"] },
        { index: 3, label: "Tali 2", sign: "2", start: 5, count: 2, bols: ["Ka", "Dha"], devBols: ["क", "धा"] },
        { index: 4, label: "Khali", sign: "0", start: 7, count: 2, bols: ["Dhin", "Ta"], devBols: ["धिं", "ता"] },
        { index: 5, label: "Tali 3", sign: "3", start: 9, count: 2, bols: ["Ti", "Ta"], devBols: ["ती", "ट"] },
        { index: 6, label: "Tali 4", sign: "4", start: 11, count: 2, bols: ["Ga", "Dhi"], devBols: ["ग", "धी"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dha Dha | Dhin Ta | Ka Dha | Dhin Ta | Ti Ta | Ga Dhi" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — staple laykari in Dhrupad performance." },
        { id: "chaugun", name: "Chaugun (4x)", factor: 4, verified: true, text: "Four bols per matra — brisk rhythmic climax in Dhrupad recitals." }
      ]
    },
    {
      id: "deepchandi",
      name: "Deepchandi",
      devanagari: "दीपचन्दी",
      altNames: "Dipchandi, Chanchar",
      tradition: "Hindustani",
      difficulty: "Intermediate",
      category: "Classical",
      popularity: 82,
      added: "2025-11-26",
      hasAudio: true,
      accent: "gold",
      matras: 14,
      vibhagCount: 4,
      structure: "3+4+3+4",
      sam: 1,
      talis: [1, 4, 11],
      khalis: [8],
      defaultBpm: 82,
      layaRange: { vilambit: "45–70", madhya: "75–115", drut: "120–150" },
      summary: "A lyrical, unhurried 14-beat tala arranged in 3+4+3+4 vibhags, famed as the quintessential rhythmic setting for romantic Thumri and Hori.",
      history: "Deepchandi flourished in the poetic courts of Lucknow and Banaras as the ideal vehicle for expressive Thumri singing, where melodic nuance and emotional pauses intertwine with the steady breath of the tabla.",
      significance: "Its gentle rests on beats 3, 7, 10, and 14 create spacious phrasing that invites expressive vocal ornament (murki, khatka, meend).",
      applications: ["Thumri", "Hori", "Semi-classical vocal", "Light instrumental"],
      characteristics: "Four vibhags alternating 3 and 4 matras (3+4+3+4), divided into two symmetrical 7-beat halves. Khali falls halfway at matra 8.",
      taliKhaliNote: "Beat 1 is Sam (X), Beat 4 is Tali 2, Beat 8 is Khali (0), and Beat 11 is Tali 3.",
      mistakes: "Ignoring the sustained pauses (avagrah) at the end of every vibhag; confusing Deepchandi (3+4+3+4) with Dhamar (5+2+3+4).",
      practiceTips: "Breathe during the rests (beats 3, 7, 10, 14). Notice the swaying symmetry: 3+4 mirrored by 3+4.",
      concepts: ["Thumri", "Avagrah (rest)", "14-matra symmetry", "Khali"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 3, bols: ["Dha", "Dhin", "-"], devBols: ["धा", "धिं", "ऽ"] },
        { index: 2, label: "Tali 2", sign: "2", start: 4, count: 4, bols: ["Dha", "Dha", "Tin", "-"], devBols: ["धा", "धा", "तिं", "ऽ"] },
        { index: 3, label: "Khali", sign: "0", start: 8, count: 3, bols: ["Ta", "Tin", "-"], devBols: ["ता", "तिं", "ऽ"] },
        { index: 4, label: "Tali 3", sign: "3", start: 11, count: 4, bols: ["Dha", "Dha", "Dhin", "-"], devBols: ["धा", "धा", "धिं", "ऽ"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dha Dhin - | Dha Dha Tin - | Ta Tin - | Dha Dha Dhin -" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra while keeping the characteristic lyrical poise." }
      ]
    },
    {
      id: "sultaal",
      name: "Sultaal",
      devanagari: "सूलताल",
      altNames: "Sooltaal, Sulfakta",
      tradition: "Hindustani",
      difficulty: "Advanced",
      category: "Classical",
      popularity: 65,
      added: "2025-12-01",
      hasAudio: true,
      accent: "maroon",
      matras: 10,
      vibhagCount: 5,
      structure: "2+2+2+2+2",
      sam: 1,
      talis: [1, 5, 7],
      khalis: [3, 9],
      defaultBpm: 86,
      layaRange: { vilambit: "45–70", madhya: "75–115", drut: "125–160" },
      summary: "A brisk, resonant 10-beat pakhawaj tala organized into five equal 2-matra vibhags, widely used in Dhrupad and energetic compositions.",
      history: "Sultaal (also known as Sooltaal or Sulfakta) belongs to the classical pakhawaj repertoire. Like Jhaptaal it has 10 beats, yet its five equal pairs of 2 matras give it a completely different drive.",
      significance: "Comparing Sultaal (2+2+2+2+2) and Jhaptaal (2+3+2+3) vividly illustrates how vibhag structure—not just total matras—defines a tala's identity.",
      applications: ["Dhrupad (faster compositions)", "Pakhawaj solo", "Rudra Veena"],
      characteristics: "Five equal vibhags of 2 matras; three talis (1, 5, 7) and two khalis (3, 9).",
      taliKhaliNote: "Beat 1 is Sam (X), Beat 3 is Khali (0), Beat 5 is Tali 2, Beat 7 is Tali 3, and Beat 9 is Khali (0). Pattern: X – 0 – 2 – 3 – 0.",
      mistakes: "Mixing up its clap pattern with Jhaptaal's 1–3–8 talis; forgetting the final Khali wave on beat 9.",
      practiceTips: "Compare Sultaal side-by-side with Jhaptaal in the Practice Studio to hear how the same 10 beats feel entirely distinct.",
      concepts: ["Pakhawaj", "Dhrupad", "Vibhag contrast with Jhaptaal", "Dual Khali"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 2, bols: ["Dha", "Dha"], devBols: ["धा", "धा"] },
        { index: 2, label: "Khali", sign: "0", start: 3, count: 2, bols: ["Dhin", "Ta"], devBols: ["धिं", "ता"] },
        { index: 3, label: "Tali 2", sign: "2", start: 5, count: 2, bols: ["Ka", "Dha"], devBols: ["क", "धा"] },
        { index: 4, label: "Tali 3", sign: "3", start: 7, count: 2, bols: ["Ti", "Ta"], devBols: ["ती", "ट"] },
        { index: 5, label: "Khali", sign: "0", start: 9, count: 2, bols: ["Ga", "Dhi"], devBols: ["ग", "धी"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dha Dha | Dhin Ta | Ka Dha | Ti Ta | Ga Dhi" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra — energetic double-speed Dhrupad laykari." }
      ]
    },
    {
      id: "tilwada",
      name: "Tilwada",
      devanagari: "तिलवाड़ा",
      altNames: "Tilwara",
      tradition: "Hindustani",
      difficulty: "Intermediate",
      category: "Classical",
      popularity: 74,
      added: "2025-12-05",
      hasAudio: true,
      accent: "teal",
      matras: 16,
      vibhagCount: 4,
      structure: "4+4+4+4",
      sam: 1,
      talis: [1, 5, 13],
      khalis: [9],
      defaultBpm: 58,
      layaRange: { vilambit: "30–60", madhya: "65–95", drut: "100–125" },
      summary: "A serene, stately 16-beat tala closely related to Teentaal, cherished primarily for slow vilambit Khyal expositions.",
      history: "Tilwada rose to prominence in Hindustani gharana traditions (especially Kirana and Patiala) as a spacious, contemplative alternative to Teentaal for slow Bada Khyal.",
      significance: "Its gentle, drawn-out bols demonstrate how rhythmic phrasing shapes the mood of a raga even when the matra count and clap map match Teentaal exactly.",
      applications: ["Vilambit Bada Khyal", "Contemplative vocal alap-badhat"],
      characteristics: "Identical 4+4+4+4 vibhag structure and tali/khali positions (1, 5, 13 / 9) to Teentaal, distinguished by its slower tempo and lyrical cadence.",
      taliKhaliNote: "Beat 1 is Sam (X), Beat 5 is Tali 2, Beat 9 is Khali (0), and Beat 13 is Tali 3—identical to Teentaal.",
      mistakes: "Playing Tilwada too fast so it loses its unhurried, majestic character.",
      practiceTips: "Practice at 45–60 BPM. Feel the long breathing arc across all 16 matras without rushing toward the next clap.",
      concepts: ["Vilambit Khyal", "Teentaal relative", "Gharana aesthetics"],
      vibhags: [
        { index: 1, label: "Sam", sign: "X", start: 1, count: 4, bols: ["Dha", "Ti", "Dhin", "Dhin"], devBols: ["धा", "ती", "धिं", "धिं"] },
        { index: 2, label: "Tali 2", sign: "2", start: 5, count: 4, bols: ["Dha", "Dha", "Tin", "Tin"], devBols: ["धा", "धा", "तिं", "तिं"] },
        { index: 3, label: "Khali", sign: "0", start: 9, count: 4, bols: ["Ta", "Ti", "Dhin", "Dhin"], devBols: ["ता", "ती", "धिं", "धिं"] },
        { index: 4, label: "Tali 3", sign: "3", start: 13, count: 4, bols: ["Dha", "Dha", "Dhin", "Dhin"], devBols: ["धा", "धा", "धिं", "धिं"] }
      ],
      variations: [
        { id: "basic", name: "Basic Theka", factor: 1, verified: true, text: "Dha Ti Dhin Dhin | Dha Dha Tin Tin | Ta Ti Dhin Dhin | Dha Dha Dhin Dhin" },
        { id: "dugun", name: "Dugun (2x)", factor: 2, verified: true, text: "Two bols per matra while maintaining the calm vilambit poise." }
      ]
    },
    {
      id: "adi-tala",
      name: "Adi Tala",
      devanagari: "आदि ताल",
      altNames: "Chatusra Jati Triputa Tala",
      tradition: "Carnatic",
      difficulty: "Beginner",
      category: "Essential",
      popularity: 86,
      added: "2025-12-08",
      hasAudio: true,
      accent: "gold",
      matras: 8,
      vibhagCount: 3,
      structure: "4+2+2",
      sam: 1,
      talis: [1, 5, 7],
      khalis: [6, 8],
      defaultBpm: 96,
      layaRange: { vilambit: "50–75", madhya: "80–125", drut: "135–175" },
      summary: "The foundational 8-beat cycle (aksharas) of Carnatic classical music, structured as one Laghu (4) followed by two Drutams (2+2).",
      history: "Formally known as Chatusra Jati Triputa Tala in the Suladi Sapta Tala system, Adi Tala ('primordial tala') is the backbone of South Indian concert music, from sarali varisais to monumental kritis.",
      significance: "Exposing Hindustani learners to Adi Tala bridges both great Indian classical traditions and deepens understanding of how 8 beats can be partitioned into 4+2+2 as well as 4+4.",
      applications: ["Kriti", "Varnam", "Sarali Varisai", "Thillana", "Bharatanatyam"],
      characteristics: "Three angas: Chatusra Laghu (clap + 3 finger counts: 1–4), Drutam (clap + wave: 5–6), and Drutam (clap + wave: 7–8). Audio uses mapped tabla bols as a rhythmic reference.",
      taliKhaliNote: "Beat 1 is Sam (clap), followed by 3 silent finger counts (2, 3, 4); Beat 5 is clap + Beat 6 wave; Beat 7 is clap + Beat 8 wave.",
      mistakes: "Confusing its 4+2+2 structure with Keherwa's 4+4; skipping the wave on beats 6 and 8.",
      practiceTips: "Count on your thigh: Clap (1), pinky (2), ring (3), middle (4); Clap (5), wave (6); Clap (7), wave (8).",
      concepts: ["Suladi Sapta Tala", "Anga", "Laghu", "Drutam", "Akshara", "Carnatic rhythm"],
      vibhags: [
        { index: 1, label: "Laghu (Sam)", sign: "X", start: 1, count: 4, bols: ["Dha", "Ti", "Na", "Dhin"], devBols: ["था", "कि", "ट", "धिं"] },
        { index: 2, label: "Drutam 1", sign: "2", start: 5, count: 2, bols: ["Dha", "Tin"], devBols: ["था", "तिं"] },
        { index: 3, label: "Drutam 2", sign: "3", start: 7, count: 2, bols: ["Dha", "Na"], devBols: ["था", "ना"] }
      ],
      variations: [
        { id: "basic", name: "Reference Cycle (1x)", factor: 1, verified: true, text: "Clap-2-3-4 | Clap-Wave | Clap-Wave (Adi Tala akshara cycle rendered with reference tabla bols)." },
        { id: "dugun", name: "Madhyama Kala (2x)", factor: 2, verified: true, text: "Two strokes per akshara (second speed in Carnatic pedagogy)." }
      ]
    }
  ];

  // Safe localStorage helpers
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* quota or privacy */ }
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  // Normalize flat matra list from vibhags
  function getMatras(tala) {
    const out = [];
    const talis = new Set(tala.talis || []);
    const khalis = new Set(tala.khalis || []);
    let num = 1;
    (tala.vibhags || []).forEach((v, vi) => {
      (v.bols || []).forEach((bol, bi) => {
        const isSam = num === Number(tala.sam || 1);
        const isKhali = khalis.has(num);
        const isTali = talis.has(num);
        let role = "norm";
        if (isSam && isKhali) role = "sam-khali";
        else if (isSam) role = "sam";
        else if (isKhali) role = "khali";
        else if (isTali) role = "tali";

        let sign = "";
        if (bi === 0) sign = v.sign || (isSam ? "X" : isKhali ? "0" : "");
        else if (isSam && isKhali) sign = "X/0";
        else if (isSam) sign = "X";
        else if (isKhali) sign = "0";
        else if (isTali) sign = "•";

        out.push({
          num,
          bol,
          devBol: (v.devBols && v.devBols[bi]) || bol,
          vibhagIndex: vi + 1,
          vibhagLabel: v.label || `Vibhag ${vi + 1}`,
          vibhagStart: bi === 0,
          role,
          sign,
          isSam,
          isTali,
          isKhali
        });
        num += 1;
      });
    });
    return out;
  }

  function getBasicThekaString(tala) {
    return (tala.vibhags || []).map((v) => (v.bols || []).join(" ")).join(" | ");
  }

  // Merge defaults with educator/admin edits & archive list
  function getAllTalas(includeArchived) {
    const customMap = readJSON(STORAGE_KEYS.customTalas, {});
    const archived = new Set(readJSON(STORAGE_KEYS.archivedIds, []));
    const byId = new Map();
    DEFAULT_TALAS.forEach((t) => byId.set(t.id, clone(t)));
    Object.keys(customMap).forEach((id) => byId.set(id, clone(customMap[id])));
    const list = Array.from(byId.values()).map((t) => Object.assign(t, { archived: archived.has(t.id) }));
    return includeArchived ? list : list.filter((t) => !t.archived);
  }

  function getTalaById(id) {
    return getAllTalas(true).find((t) => t.id === id) || null;
  }

  function getFeaturedId() {
    const saved = localStorage.getItem(STORAGE_KEYS.featuredId);
    const active = getAllTalas(false);
    if (saved && active.some((t) => t.id === saved)) return saved;
    return active[0] ? active[0].id : "teentaal";
  }

  function setFeaturedId(id) {
    try { localStorage.setItem(STORAGE_KEYS.featuredId, id); } catch (e) {}
  }

  function notifyTalaUpdated() {
    try { window.dispatchEvent(new CustomEvent("swaradhyayan:tala-updated")); } catch (e) {}
  }

  function saveCustomTala(tala) {
    const map = readJSON(STORAGE_KEYS.customTalas, {});
    map[tala.id] = clone(tala);
    writeJSON(STORAGE_KEYS.customTalas, map);
    notifyTalaUpdated();
  }

  function setArchived(id, isArchived) {
    const set = new Set(readJSON(STORAGE_KEYS.archivedIds, []));
    if (isArchived) set.add(id); else set.delete(id);
    writeJSON(STORAGE_KEYS.archivedIds, Array.from(set));
    notifyTalaUpdated();
  }

  function resetLibraryData() {
    try {
      localStorage.removeItem(STORAGE_KEYS.customTalas);
      localStorage.removeItem(STORAGE_KEYS.archivedIds);
      localStorage.removeItem(STORAGE_KEYS.featuredId);
      localStorage.removeItem(STORAGE_KEYS.customQuizzes);
    } catch (e) {}
    notifyTalaUpdated();
  }

  function computeStats(talas) {
    const list = talas || getAllTalas(false);
    return {
      totalTalas: list.length,
      totalMatras: list.reduce((sum, t) => sum + Number(t.matras || 0), 0),
      beginner: list.filter((t) => t.difficulty === "Beginner").length,
      intermediate: list.filter((t) => t.difficulty === "Intermediate").length,
      advanced: list.filter((t) => t.difficulty === "Advanced").length,
      withAudio: list.filter((t) => t.hasAudio).length
    };
  }

  function getRelatedTalas(tala, limit) {
    const max = limit || 3;
    const candidates = getAllTalas(false).filter((t) => t.id !== tala.id);
    return candidates
      .map((other) => {
        let score = 0;
        const reasons = [];
        if (other.matras === tala.matras) { score += 5; reasons.push(`Same ${tala.matras} matras`); }
        else if (Math.abs(other.matras - tala.matras) <= 2) { score += 2; reasons.push("Similar cycle length"); }
        if (other.structure === tala.structure) { score += 4; reasons.push(`Same ${tala.structure} structure`); }
        else if (other.vibhagCount === tala.vibhagCount) { score += 2; reasons.push(`${other.vibhagCount} vibhags`); }
        if (other.difficulty === tala.difficulty) { score += 2; reasons.push(`${other.difficulty} level`); }
        if (other.tradition === tala.tradition) { score += 1; }
        const appOverlap = (tala.applications || []).some((a) =>
          (other.applications || []).some((b) => b.toLowerCase().includes(a.split(" ")[0].toLowerCase()))
        );
        if (appOverlap) { score += 2; reasons.push("Related repertoire"); }
        return { tala: other, score, reason: reasons[0] || `${other.matras} matras · ${other.difficulty}` };
      })
      .sort((a, b) => b.score - a.score || b.tala.popularity - a.tala.popularity)
      .slice(0, max);
  }

  // ---- Student Progress & Bookmarks ----
  const DEFAULT_PROGRESS = {
    bookmarks: [],
    completed: [],
    recent: [],
    practiceSessions: [],
    quizScores: []
  };

  function getProgress() {
    const p = readJSON(STORAGE_KEYS.progress, {});
    return Object.assign(clone(DEFAULT_PROGRESS), p);
  }

  function saveProgress(p) {
    writeJSON(STORAGE_KEYS.progress, p);
  }

  const Progress = {
    get: getProgress,
    isBookmarked(id) { return getProgress().bookmarks.includes(id); },
    toggleBookmark(id) {
      const p = getProgress();
      const idx = p.bookmarks.indexOf(id);
      if (idx >= 0) p.bookmarks.splice(idx, 1);
      else p.bookmarks.unshift(id);
      saveProgress(p);
      return idx < 0;
    },
    isCompleted(id) { return getProgress().completed.includes(id); },
    toggleCompleted(id) {
      const p = getProgress();
      const idx = p.completed.indexOf(id);
      if (idx >= 0) p.completed.splice(idx, 1);
      else p.completed.unshift(id);
      saveProgress(p);
      return idx < 0;
    },
    recordVisit(id) {
      const p = getProgress();
      p.recent = [{ id, at: new Date().toISOString() }].concat(p.recent.filter((r) => r.id !== id)).slice(0, 8);
      saveProgress(p);
    },
    recordPractice(id, bpm, seconds, mode) {
      const p = getProgress();
      p.practiceSessions.unshift({ id, bpm, seconds: Math.max(1, Math.round(seconds)), mode, at: new Date().toISOString() });
      p.practiceSessions = p.practiceSessions.slice(0, 30);
      saveProgress(p);
    },
    recordQuiz(score, total, difficulty) {
      const p = getProgress();
      p.quizScores.unshift({ score, total, pct: Math.round((score / total) * 100), difficulty, at: new Date().toISOString() });
      p.quizScores = p.quizScores.slice(0, 20);
      saveProgress(p);
    },
    getCustomQuizzes() {
      return readJSON(STORAGE_KEYS.customQuizzes, []);
    },
    addCustomQuiz(q) {
      const list = readJSON(STORAGE_KEYS.customQuizzes, []);
      list.unshift(q);
      writeJSON(STORAGE_KEYS.customQuizzes, list);
    },
    deleteCustomQuiz(idx) {
      const list = readJSON(STORAGE_KEYS.customQuizzes, []);
      list.splice(idx, 1);
      writeJSON(STORAGE_KEYS.customQuizzes, list);
    }
  };

  // ---- Quiz Question Generator (6 types) ----
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickDistractors(correct, pool, count) {
    const uniq = Array.from(new Set(pool.filter((x) => String(x) !== String(correct))));
    return shuffle([correct].concat(shuffle(uniq).slice(0, count)));
  }

  function generateQuizQuestions(difficulty, count) {
    const all = getAllTalas(false);
    const pool = (difficulty && difficulty !== "All")
      ? all.filter((t) => t.difficulty === difficulty)
      : all;
    const source = pool.length >= 2 ? pool : all;
    const questions = [];

    // Include custom educator questions first
    const customQs = Progress.getCustomQuizzes().filter((q) =>
      !difficulty || difficulty === "All" || !q.difficulty || q.difficulty === difficulty
    );
    customQs.forEach((cq) => questions.push(Object.assign({ type: "custom" }, cq)));

    const types = ["audio", "matras", "sam", "khali", "bol", "vibhags"];
    const target = Math.max(4, Math.min(count || 8, 12));
    let guard = 0;

    while (questions.length < target && guard < 60) {
      const type = types[guard % types.length];
      guard += 1;
      const tala = source[Math.floor(Math.random() * source.length)];
      if (!tala) break;
      const matras = getMatras(tala);

      if (type === "audio" && tala.hasAudio) {
        const opts = pickDistractors(tala.name, all.map((x) => x.name), 3);
        questions.push({
          type: "audio",
          talaId: tala.id,
          badge: "Identify the Tala (Audio)",
          prompt: "Listen to this tabla cycle demonstration. Which tala is being played?",
          options: opts,
          answer: tala.name,
          explanation: `${tala.name} has ${tala.matras} matras (${tala.structure}) with theka: ${getBasicThekaString(tala)}.`
        });
      } else if (type === "matras") {
        const opts = pickDistractors(String(tala.matras), all.map((x) => String(x.matras)), 3);
        questions.push({
          type: "matras",
          talaId: tala.id,
          badge: "Identify Matras",
          prompt: `How many total matras (beats) are in one cycle (avartan) of ${tala.name}?`,
          options: opts.map((o) => `${o} matras`),
          answer: `${tala.matras} matras`,
          explanation: `${tala.name} contains ${tala.matras} matras organized into ${tala.vibhagCount} vibhags (${tala.structure}).`
        });
      } else if (type === "sam") {
        const samBeat = tala.sam;
        const sampleBeats = [1, Math.min(tala.matras, Math.max(2, tala.khalis[0] || 4)), Math.min(tala.matras, (tala.talis[1] || 3)), Math.min(tala.matras, tala.matras)];
        const opts = pickDistractors(String(samBeat), sampleBeats.concat([2, 3, 5, 6]).map(String), 3);
        questions.push({
          type: "sam",
          talaId: tala.id,
          badge: "Identify Sam",
          prompt: `In ${tala.name} (${tala.matras} matras), which matra marks Sam (X)?`,
          showCycle: true,
          cycleHideSigns: true,
          options: opts.map((o) => `Matra ${o}`),
          answer: `Matra ${samBeat}`,
          explanation: `In ${tala.name}, Sam falls on Matra ${samBeat}${tala.id === "rupak" ? " (uniquely coinciding with Khali in Rupak)." : " — the structural point of arrival of every cycle."}`
        });
      } else if (type === "khali" && tala.khalis && tala.khalis.length) {
        const kh = tala.khalis[0];
        const allBeats = Array.from({ length: tala.matras }, (_, i) => String(i + 1));
        const opts = pickDistractors(String(kh), allBeats, 3);
        questions.push({
          type: "khali",
          talaId: tala.id,
          badge: "Identify Khali",
          prompt: `Which matra is marked as Khali (0 — wave) in ${tala.name} (${tala.matras} matras, ${tala.structure})?`,
          showCycle: true,
          cycleHideSigns: true,
          options: opts.map((o) => `Matra ${o}`),
          answer: `Matra ${kh}`,
          explanation: `${tala.name} places Khali on matra${tala.khalis.length > 1 ? "s" : ""} ${tala.khalis.join(", ")}. ${tala.taliKhaliNote}`
        });
      } else if (type === "bol") {
        const valid = matras.filter((m) => m.bol && m.bol !== "-");
        if (valid.length < 3) continue;
        const blank = valid[Math.floor(Math.random() * valid.length)];
        const snippet = matras.map((m) => (m.num === blank.num ? "____" : m.bol)).join(" · ");
        const bolPool = ["Dha", "Dhin", "Dhi", "Tin", "Ta", "Na", "Ge", "Ka", "Ti", "Tu"];
        const opts = pickDistractors(blank.bol, bolPool, 3);
        questions.push({
          type: "bol",
          talaId: tala.id,
          badge: "Complete the Theka",
          prompt: `Fill in the missing bol (matra ${blank.num}) in the theka of ${tala.name}:`,
          snippet,
          options: opts,
          answer: blank.bol,
          explanation: `Matra ${blank.num} of ${tala.name} is "${blank.bol}" (${blank.devBol}). Full theka: ${getBasicThekaString(tala)}.`
        });
      } else if (type === "vibhags") {
        const opts = pickDistractors(tala.structure, all.map((x) => x.structure), 3);
        questions.push({
          type: "vibhags",
          talaId: tala.id,
          badge: "Identify Vibhag Structure",
          prompt: `What is the vibhag subdivision structure of ${tala.name} (${tala.matras} matras)?`,
          options: opts,
          answer: tala.structure,
          explanation: `${tala.name} divides its ${tala.matras} matras into ${tala.vibhagCount} vibhags: ${tala.structure}.`
        });
      }
    }

    return shuffle(questions).slice(0, target);
  }

  root.TalaData = {
    DEFAULT_TALAS,
    STORAGE_KEYS,
    getAllTalas,
    getTalaById,
    getFeaturedId,
    setFeaturedId,
    saveCustomTala,
    setArchived,
    resetLibraryData,
    getMatras,
    getBasicThekaString,
    computeStats,
    getRelatedTalas,
    Progress,
    generateQuizQuestions
  };
})(window);
