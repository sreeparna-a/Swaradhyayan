/* ============================================================
   Swaradhyayan — Universal Global Search
   Architecture:
     1. SearchIndex   — Unified index built from real app data across all modules
                        (stays synced with localStorage edits to Talas & live API).
     2. SearchService — Transliteration-aware tokenization, multi-term matching,
                        relevance ranking, deduplication, and category grouping.
     3. GlobalSearch  — Shared header search input + accessible dropdown UI,
                        debounce, clear button, keyboard nav (⌘K, ↑/↓/Enter/Esc).
   ============================================================ */
(function (root) {
  "use strict";

  const CATEGORY_ORDER = [
    "Raagas",
    "Talas",
    "Compositions",
    "Courses",
    "Practice",
    "Shruti",
    "Assignments",
    "Progress"
  ];

  // Verified Raaga dataset (matches data/raagas.xml & raaga-knowledge.js)
  const RAAGAS_DATA = [
    { id: "alhaiya-bilawal", name: "Alhaiya Bilawal", thaat: "Bilawal", jati: "Shadav – Sampoorna", aroh: "S R G P M P D N S'", avroh: "S' N D P D n D P M G R S", pakad: "G R G P, M P, D n D P, M G R S", vadi: "Dhaivat (D)", samvadi: "Gandhar (G)", time: "Morning (6 AM – 9 AM)", rasa: "Joyful, Bright, Devotional", diff: "Intermediate", sig: "Komal Nishad (n) is used strictly in the descending phrase D n D P.", comps: [{ title: "Kahan Raho Tum", type: "Bandish (Drut)", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "G R G P | M P D N | S' S' N D | P M G R" }] },
    { id: "deskar", name: "Deskar", thaat: "Bilawal", jati: "Audav – Audav", aroh: "S R G P D S'", avroh: "S' D P G R S", pakad: "P D G P, D S' D P, G P D S'", vadi: "Dhaivat (D)", samvadi: "Gandhar (G)", time: "Morning (6 AM – 9 AM)", rasa: "Joyful, Energetic", diff: "Intermediate", sig: "Pentatonic scale (S R G P D) active in Uttarang with emphasis on Dhaivat.", comps: [{ title: "Jaga Re Jaga Mohan", type: "Bandish (Drut)", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "S' D P G | P D S' - | S' D P G | R S - -" }] },
    { id: "yaman", name: "Yaman", thaat: "Kalyan", jati: "Sampoorna – Sampoorna", aroh: "N. R G M♯ P D N S'", avroh: "S' N D P M♯ G R S", pakad: "N. R G, M♯ P, D N S' | S' N D P, M♯ G R S", vadi: "Gandhar (G)", samvadi: "Nishad (N)", time: "Evening (6 PM – 9 PM)", rasa: "Peaceful, Devotional, Serene", diff: "Beginner", sig: "Teevra Ma (Mᵀ) is the signature swara of Raag Yaman.", comps: [{ title: "Eri Aali Piya Bin", type: "Bandish (Drut)", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "N. R G M♯ | P D N S' | S' N D P | M♯ G R S" }] },
    { id: "bhoopali", name: "Bhoopali", thaat: "Kalyan", jati: "Audav – Audav", aroh: "S R G P D S'", avroh: "S' D P G R S", pakad: "G R S, R G P, G P D, P D G R S", vadi: "Gandhar (G)", samvadi: "Dhaivat (D)", time: "Evening (6 PM – 9 PM)", rasa: "Joyful, Contentment, Peaceful", diff: "Beginner", sig: "An audav (pentatonic) raga in Kalyan thaat using S R G P D with Gandhar emphasis.", comps: [{ title: "Sakhi More Sainya", type: "Bandish (Vilambit)", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "G R S R | G P D P | G P D S' | S' D P G" }] },
    { id: "khamaj", name: "Khamaj", thaat: "Khamaj", jati: "Shadav – Sampoorna", aroh: "S G M P D N S'", avroh: "S' n D P M G R S", pakad: "G M P D n D P, M G R S", vadi: "Gandhar (G)", samvadi: "Nishad (N)", time: "Night (9 PM – 12 AM)", rasa: "Romantic, Shringar, Light Classical", diff: "Beginner", sig: "Shuddha Nishad (N) ascending, Komal Nishad (n) descending.", comps: [{ title: "Koyalia Bole Ambwa Ki Daal", type: "Thumri / Bandish", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "S G M P | D N S' - | S' n D P | M G R S" }] },
    { id: "jhinjhoti", name: "Jhinjhoti", thaat: "Khamaj", jati: "Audav – Sampoorna", aroh: "S R M P D S'", avroh: "S' n D P M G R S, .N .D S", pakad: "R M P D S', R' S' n D P, M G R S", vadi: "Gandhar (G)", samvadi: "Dhaivat (D)", time: "Night (9 PM – 12 AM)", rasa: "Sweet, Melancholic, Devotional", diff: "Intermediate", sig: "Gentle movement in lower octave around Mandra Dhaivat (.D) and Rishabh (R).", comps: [{ title: "Chhodo Chhodo Bihari", type: "Bandish", taal: "Roopak", source: "Kramik Pustak Malika, Vol. 2", notes: "S R M P | D S' n D | P M G R | S .N .D S" }] },
    { id: "kafi", name: "Kafi", thaat: "Kafi", jati: "Sampoorna – Sampoorna", aroh: "S R g M P D n S'", avroh: "S' n D P M g R S", pakad: "S R R g, M M P, D n D P, M g R S", vadi: "Pancham (P)", samvadi: "Shadja (S)", time: "Night (9 PM – 12 AM)", rasa: "Festive, Romantic, Hori", diff: "Beginner", sig: "Uses Komal Ga (g) and Komal Ni (n) with characteristic R g M P phrase.", comps: [{ title: "Aaj Khelo Shyam Sang Hori", type: "Hori Bandish", taal: "Deepchandi", source: "Kramik Pustak Malika, Vol. 2", notes: "S R g M | P D n S' | S' n D P | M g R S" }] },
    { id: "bageshri", name: "Bageshri", thaat: "Kafi", jati: "Audav – Sampoorna", aroh: ".n S g M D n S'", avroh: "S' n D, M P D g, M g R S", pakad: ".n S g M, D n D M, M g R S", vadi: "Madhyam (M)", samvadi: "Shadja (S)", time: "Midnight (12 AM – 3 AM)", rasa: "Romance, Deep Longing, Karuna", diff: "Intermediate", sig: "Dominant Madhyam (M) with Komal Ga (g) and Komal Ni (n).", comps: [{ title: "Kaun Gat Bhai", type: "Bandish (Drut)", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".n S g M | D n S' - | S' n D M | P D g M" }] },
    { id: "asavari", name: "Asavari", thaat: "Asavari", jati: "Audav – Sampoorna", aroh: "S R M P d S'", avroh: "S' n d P M g R S", pakad: "M P d M P, g R S", vadi: "Dhaivat (d)", samvadi: "Gandhar (g)", time: "Morning (9 AM – 12 PM)", rasa: "Pathos, Renunciation, Devotion", diff: "Intermediate", sig: "Komal Dha (d) is Vadi swar with gentle andolan on Komal Ga (g).", comps: [{ title: "Piyu Piyu Pukare", type: "Bandish (Drut)", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "S R M P | d S' S' - | S' n d P | M g R S" }] },
    { id: "darbari-kanada", name: "Darbari Kanada", thaat: "Asavari", jati: "Sampoorna – Sampoorna", aroh: ".n S R g, M P d n S'", avroh: "S' d n P, m P g, m R S", pakad: "R g R S, .d .n S, d n P, m P g R S", vadi: "Rishabh (R)", samvadi: "Pancham (P)", time: "Midnight (12 AM – 3 AM)", rasa: "Royal Majesty, Deep Gravity, Serenity", diff: "Advanced", sig: "Heavy slow oscillation (andolan) on Komal Ga (g) and Komal Dha (d) in lower/middle octave.", comps: [{ title: "Anahat Naad", type: "Vilambit Khayal", taal: "Ektaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".n S R g | R S .d .n | S - M P | d n P m" }] },
    { id: "bhairavi", name: "Bhairavi", thaat: "Bhairavi", jati: "Sampoorna – Sampoorna", aroh: "S r g M P d n S'", avroh: "S' n d P M g r S", pakad: "M P d P M g r S, .n S r S", vadi: "Madhyam (M)", samvadi: "Shadja (S)", time: "Early Morning (4 AM – 7 AM)", rasa: "Supreme Devotion, Peace, Farewell", diff: "Beginner", sig: "Queen of all ragas; uses all 4 komal swaras (r, g, d, n).", comps: [{ title: "Bhavani Dayani", type: "Chhota Khayal / Bhajan", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "S r g M | P d n S' | S' n d P | M g r S" }] },
    { id: "malkauns", name: "Malkauns", thaat: "Bhairavi", jati: "Audav – Audav", aroh: ".n S g M d n S'", avroh: "S' n d M g S", pakad: "g M d M g, M g S, .n S g S", vadi: "Madhyam (M)", samvadi: "Shadja (S)", time: "Late Night (12 AM – 3 AM)", rasa: "Meditative, Deep, Mystical, Heroic", diff: "Intermediate", sig: "Pentatonic raga omitting R and P; heavy emphasis on M and d.", comps: [{ title: "Tu Hi Surya Tu Hi Chandra", type: "Khayal", taal: "Jhaptaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".n S g M | d n S' - | S' n d M | g S - -" }] },
    { id: "bhairav", name: "Bhairav", thaat: "Bhairav", jati: "Sampoorna – Sampoorna", aroh: "S r G M P d N S'", avroh: "S' N d P M G r S", pakad: "G M d d P, M G r r S", vadi: "Dhaivat (d)", samvadi: "Rishabh (r)", time: "Early Morning (4 AM – 7 AM)", rasa: "Awe, Devotion, Grandeur, Sunrise", diff: "Intermediate", sig: "Slow, heavy oscillation (andolan) on Komal Rishabh (r) and Komal Dhaivat (d).", comps: [{ title: "Jago Mohan Pyare", type: "Khayal", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "S r G M | P d N S' | S' N d P | M G r S" }] },
    { id: "ahir-bhairav", name: "Ahir Bhairav", thaat: "Bhairav", jati: "Sampoorna – Sampoorna", aroh: "S r G M P D n S'", avroh: "S' n D P M G r S", pakad: "r S .n D S, R G M, P M G r S", vadi: "Madhyam (M)", samvadi: "Shadja (S)", time: "Morning (6 AM – 9 AM)", rasa: "Peaceful, Compassionate, Morning Calm", diff: "Intermediate", sig: "Combines Bhairav's Komal Re (r) with Kafi/Khamaj's Komal Ni (n) and Shuddha Dha (D).", comps: [{ title: "Somanatha Swamy", type: "Khayal", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "S r G M | P D n S' | S' n D P | M G r S" }] },
    { id: "marwa", name: "Marwa", thaat: "Marwa", jati: "Shadav – Shadav", aroh: ".N r G M♯ D N r' S'", avroh: "r' N D M♯ G r S", pakad: "D N r G, r N D, M♯ G r S", vadi: "Rishabh (r)", samvadi: "Dhaivat (D)", time: "Sunset / Twilight (5 PM – 7 PM)", rasa: "Tension, Anxiety, Sunset Transition", diff: "Advanced", sig: "Pancham omitted; dominant Komal Rishabh (r) and Shuddha Dhaivat (D).", comps: [{ title: "Bangarawa Jin Maro", type: "Khayal", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".N r G M♯ | D N r' S' | r' N D M♯ | G r S -" }] },
    { id: "puriya", name: "Puriya", thaat: "Marwa", jati: "Shadav – Shadav", aroh: ".N r G M♯ D N S'", avroh: "S' N D M♯ G r S", pakad: "N r G, M♯ D, N r' S', N D M♯ G", vadi: "Gandhar (G)", samvadi: "Nishad (N)", time: "Evening / Dusk (6 PM – 9 PM)", rasa: "Meditative, Calm, Serious", diff: "Advanced", sig: "Shares Marwa notes (S r G M♯ D N), but Vadi is Gandhar (G) with Mandra Nishad (.N) depth.", comps: [{ title: "Pyare De Gar Laga", type: "Khayal", taal: "Ektaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".N r G M♯ | D N S' - | S' N D M♯ | G r S -" }] },
    { id: "poorvi", name: "Poorvi", thaat: "Poorvi", jati: "Sampoorna – Sampoorna", aroh: "S r G M♯ P d N S'", avroh: "S' N d P M♯ G m r S", pakad: "S r G, M♯ P d N S', S' N d P M♯ G r S", vadi: "Gandhar (G)", samvadi: "Nishad (N)", time: "Late Evening / Dusk (6 PM – 8 PM)", rasa: "Devotional, Contemplative, Sunset", diff: "Advanced", sig: "Employs both Shuddha Ma (m) and Teevra Ma (M♯) with Komal Re (r) and Komal Dha (d).", comps: [{ title: "Parama Purusha Purana", type: "Khayal", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: "S r G M♯ | P d N S' | S' N d P | M♯ G m r" }] },
    { id: "puriya-dhanashree", name: "Puriya Dhanashree", thaat: "Poorvi", jati: "Sampoorna – Sampoorna", aroh: ".N r G M♯ P, d N S'", avroh: "S' N d P, M♯ G m r S", pakad: ".N r G, M♯ P, d P M♯ G, m r S", vadi: "Pancham (P)", samvadi: "Komal Rishabh (r)", time: "Sunset / Dusk (5 PM – 8 PM)", rasa: "Deep Devotion, Sweet Melancholy", diff: "Intermediate", sig: "Strong Pancham (P) anchor with M♯ P and d P phrases.", comps: [{ title: "Payalia Jhankar", type: "Drut Khayal", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".N r G M♯ | P - d N | S' N d P | M♯ G m r" }] },
    { id: "miyan-ki-todi", name: "Miyan Ki Todi", thaat: "Todi", jati: "Sampoorna – Sampoorna", aroh: ".n S r g M♯ P d N S'", avroh: "S' N d P M♯ g r S", pakad: "r g r S, M♯ d N S', r' g' r' S' N d P, M♯ g r S", vadi: "Dhaivat (d)", samvadi: "Gandhar (g)", time: "Late Morning (9 AM – 12 PM)", rasa: "Deep Pathos, Solitude, Intense Devotion", diff: "Advanced", sig: "Heavy oscillation (andolan) on Komal Ga (g) and Komal Dha (d), with Teevra Ma (M♯) and Komal Re (r).", comps: [{ title: "Langar Kankariya Ji Na Maro", type: "Drut Khayal", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".n S r g | M♯ P d N | S' N d P | M♯ g r S" }] },
    { id: "gujari-todi", name: "Gujari Todi", thaat: "Todi", jati: "Shadav – Shadav", aroh: ".n S r g M♯ d N S'", avroh: "S' N d M♯ g r S", pakad: "r g M♯ d N S', S' N d M♯ g, r g r S", vadi: "Dhaivat (d)", samvadi: "Gandhar (g)", time: "Morning (9 AM – 12 PM)", rasa: "Devotional, Melancholic, Solitude", diff: "Advanced", sig: "Identical swaras to Miyan Ki Todi except Pancham (P) is completely omitted.", comps: [{ title: "Eri Aaye Ri Mandirwa", type: "Khayal", taal: "Teentaal", source: "Kramik Pustak Malika, Vol. 2", notes: ".n S r g | M♯ d N S' | S' N d M♯ | g r S -" }] }
  ];

  // Fallback default talas (used on pages that don't load tala-data.js; merged with localStorage edits)
  const DEFAULT_TALAS_FALLBACK = [
    { id: "teentaal", name: "Teentaal", devanagari: "त्रिताल (तीनताल)", altNames: "Tritaal, Tintal", tradition: "Hindustani", difficulty: "Beginner", matras: 16, structure: "4+4+4+4", theka: "Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Na Tin Tin Ta | Tete Dhin Dhin Dha", summary: "The foundational 16-beat rhythmic cycle of Hindustani classical music." },
    { id: "jhaptaal", name: "Jhaptaal", devanagari: "झपताल", altNames: "Jhaptal", tradition: "Hindustani", difficulty: "Intermediate", matras: 10, structure: "2+3+2+3", theka: "Dhi Na | Dhi Dhi Na | Tin Na | Dhi Dhi Na", summary: "Graceful 10-beat asymmetrical tala in alternating groups of 2 and 3 matras." },
    { id: "keherwa", name: "Keherwa", devanagari: "कहरवा", altNames: "Kaharwa", tradition: "Hindustani", difficulty: "Beginner", matras: 8, structure: "4+4", theka: "Dha Ge Na Ti | Na Ka Dhi Na", summary: "Lively 8-beat cycle split into two equal halves of 4 matras." },
    { id: "ektaal", name: "Ektaal", devanagari: "एकताल", altNames: "Ektal", tradition: "Hindustani", difficulty: "Intermediate", matras: 12, structure: "2+2+2+2+2+2", theka: "Dhin Dhin | Dha Ge | Tu Na | Ka Ta | Dha Ge | Dhi Na", summary: "Stately 12-beat cycle divided into six equal 2-matra vibhags." },
    { id: "dhamar", name: "Dhamar", devanagari: "धमार", altNames: "Hori Dhamar", tradition: "Hindustani", difficulty: "Advanced", matras: 14, structure: "5+2+3+4", theka: "Ka Dhi Ta Dhi Ta | Dha - | Ga Ti Ta | Ti Ta Ta -", summary: "Majestic 14-beat pakhawaj tala paired with Hori-Dhamar vocal compositions." },
    { id: "dadra", name: "Dadra", devanagari: "दादरा", altNames: "Dadra Taal", tradition: "Hindustani", difficulty: "Beginner", matras: 6, structure: "3+3", theka: "Dha Dhi Na | Dha Tin Na", summary: "Lilting 6-beat cycle grouped into two symmetrical vibhags of 3 matras." },
    { id: "rupak", name: "Rupak", devanagari: "रूपक", altNames: "Roopak", tradition: "Hindustani", difficulty: "Intermediate", matras: 7, structure: "3+2+2", theka: "Tin Tin Na | Dhi Na | Dhi Na", summary: "Distinctive 7-beat cycle beginning with Khali (wave) on Sam." },
    { id: "chautaal", name: "Chautaal", devanagari: "चौताल (चारताल)", altNames: "Chartaal, Chautal", tradition: "Hindustani", difficulty: "Advanced", matras: 12, structure: "2+2+2+2+2+2", theka: "Dha Dha | Dhin Ta | Ka Dha | Dhin Ta | Ti Ta | Ga Dhi", summary: "Principal 12-beat pakhawaj tala of ancient Dhrupad music." },
    { id: "deepchandi", name: "Deepchandi", devanagari: "दीपचन्दी", altNames: "Dipchandi, Chanchar", tradition: "Hindustani", difficulty: "Intermediate", matras: 14, structure: "3+4+3+4", theka: "Dha Dhin - | Dha Dha Tin - | Ta Tin - | Dha Dha Dhin -", summary: "Lyrical 14-beat tala famed for Thumri and Hori." },
    { id: "sultaal", name: "Sultaal", devanagari: "सूलताल", altNames: "Sooltaal, Sulfakta", tradition: "Hindustani", difficulty: "Advanced", matras: 10, structure: "2+2+2+2+2", theka: "Dha Dha | Dhin Ta | Ka Dha | Ti Ta | Ga Dhi", summary: "Brisk 10-beat pakhawaj tala organized into five equal 2-matra vibhags." },
    { id: "tilwada", name: "Tilwada", devanagari: "तिलवाड़ा", altNames: "Tilwara", tradition: "Hindustani", difficulty: "Intermediate", matras: 16, structure: "4+4+4+4", theka: "Dha Ti Dhin Dhin | Dha Dha Tin Tin | Ta Ti Dhin Dhin | Dha Dha Dhin Dhin", summary: "Serene 16-beat tala cherished for slow vilambit Khyal expositions." },
    { id: "adi-tala", name: "Adi Tala", devanagari: "आदि ताल", altNames: "Chatusra Jati Triputa Tala", tradition: "Carnatic", difficulty: "Beginner", matras: 8, structure: "4+2+2", theka: "Dha Ti Na Dhin | Dha Tin | Dha Na", summary: "Foundational 8-beat cycle (aksharas) of Carnatic classical music." }
  ];

  // Verified Compositions from pages/compositions.html (Kramik Pustak Malika, Vol. 2)
  const COMPOSITIONS_DATA = [
    { slug: "sur-sangat-rag-gyan-kari", title: "Sur Sangat Rag Gyan Kari", type: "Vilambit Khayal", raaga: "Raag Yaman", taal: "Ektaal · 12 beats", notes: "N R G M♯ P D N S'", diff: "Intermediate", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "eri-aali-piya-bin", title: "Eri Aali Piya Bin", type: "Drut Khayal", raaga: "Raag Yaman", taal: "Teentaal · 16 beats", notes: "N R G M♯ | P D N S'", diff: "Intermediate", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "aayo-piya-ghar-aayo", title: "Aayo Piya Ghar Aayo", type: "Vilambit Khayal", raaga: "Raag Kalyan", taal: "Teentaal · 16 beats", notes: "S R G M♯ P D N S'", diff: "Beginner", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "sakhi-more-sainya", title: "Sakhi More Sainya", type: "Vilambit Khayal", raaga: "Raag Bhupali", taal: "Teentaal · 16 beats", notes: "S R G P D S'", diff: "Beginner", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "ja-ja-re-apne-mandirwa", title: "Ja Ja Re Apne Mandirwa", type: "Vilambit Khayal", raaga: "Raag Bhimpalasi", taal: "Jhaptaal · 10 beats", notes: "N. S g M P n S'", diff: "Intermediate", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "sundar-sej-sohe", title: "Sundar Sej Sohe", type: "Vilambit Khayal", raaga: "Raag Kedar", taal: "Ektaal · 12 beats", notes: "S M P M D N S'", diff: "Intermediate", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "piya-bin-nahi-aavat-chain", title: "Piya Bin Nahi Aavat Chain", type: "Vilambit Khayal", raaga: "Raag Bihag", taal: "Teentaal · 16 beats", notes: "N S G M P N S'", diff: "Intermediate", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "baaje-re-muraliya-baaje", title: "Baaje Re Muraliya Baaje", type: "Vilambit Khayal", raaga: "Raag Desh", taal: "Teentaal · 16 beats", notes: "S R M P N S' | S' n D P", diff: "Beginner", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "kaise-sukh-sove", title: "Kaise Sukh Sove", type: "Vilambit Khayal", raaga: "Raag Puriya Kalyan", taal: "Ektaal · 12 beats", notes: "N R G M♯ D N S'", diff: "Advanced", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" },
    { slug: "more-mandirwa-aao", title: "More Mandirwa Aao", type: "Vilambit Khayal", raaga: "Raag Shuddha Kalyan", taal: "Teentaal · 16 beats", notes: "S R G P D S' | S' N D P M", diff: "Intermediate", composer: "Pt. Vishnu Narayan Bhatkhande (Kramik Pustak Malika, Vol. 2)" }
  ];

  // Verified Practice tools & Guided Riyaaz sessions (from practice.html, session-*.html, tala-library)
  const PRACTICE_DATA = [
    { id: "practice-metronome", title: "Pure Tabla Metronome & Laya Controller", url: "practice.html#metronome", desc: "Authentic tabla accompaniment (Teentaal, Ektaal, Jhaptaal, Rupak, Keherwa, Dadra) from 30–240 BPM.", keywords: "riyaaz metronome tabla laya vilambit madhya drut" },
    { id: "practice-tanpura", title: "Practice Room (Riyaaz Studio) & Tanpura", url: "practice.html", desc: "C-Scale Tanpura drone, Swara Synth, and guided vocal/instrumental practice studio.", keywords: "tanpura swara synth drone riyaaz studio" },
    { id: "session-yaman", title: "Swara Sadhana — Raag Yaman Session", url: "session-yaman.html", desc: "Guided 15-minute riyaaz session for Raag Yaman (Kalyan Thaat) with aroh, avroh, and pakad.", keywords: "yaman guided riyaaz swara sadhana session" },
    { id: "session-bhairav", title: "Bandish Abhyas — Raag Bhairav Session", url: "session-bhairav.html", desc: "Guided morning riyaaz session for Raag Bhairav focusing on Komal Re and Komal Dha andolan.", keywords: "bhairav guided riyaaz bandish abhyas session" },
    { id: "session-teentaal", title: "Tala Sadhana — Teentaal 16 Matras Session", url: "session-teentaal.html", desc: "Guided 12-minute clapping & bol recitation trainer for Teentaal in Madhya Laya.", keywords: "teentaal guided riyaaz tala sadhana clapping" },
    { id: "tala-studio", title: "Interactive Tala Practice Studio", url: "tala-library.html?view=studio", desc: "Practice any tala with adjustable BPM (30–180), Laya presets, Dugun/Tigun/Chaugun, and Clap-Along mode.", keywords: "tala studio practice bpm laya dugun tigun chaugun" },
    { id: "tala-quiz", title: "Tala Recognition Quiz", url: "tala-library.html?view=quiz", desc: "Interactive quiz testing tala audio recognition, matras, Sam, Khali, bols, and vibhag structure.", keywords: "tala quiz test sam khali matra audio" }
  ];

  // Verified Shruti curriculum modules + 22 Shrutis (from shruti-subpages.js & shruti.js)
  const SHRUTI_MODULES = [
    { id: "shruti-1", title: "1. Introduction to Shruti (श्रुति)", url: "shruti.html", desc: "Ancient acoustic foundation of the 22 Shrutis in Natya Shastra and Sangita Ratnakara.", keywords: "bharata muni natya shastra microtonal" },
    { id: "shruti-2", title: "2. What is Shruti?", url: "shruti-what-is.html", desc: "Understanding microtonal intervals, pitch perception, and swara placement.", keywords: "pitch ratio interval cents microtone" },
    { id: "shruti-3", title: "3. Shruti in Indian Tradition", url: "shruti-tradition.html", desc: "Historical evolution across Shadja Grama, Madhyama Grama, and gharana traditions.", keywords: "grama sarangadeva treatise tradition" },
    { id: "shruti-4", title: "4. 22 Shrutis and their Distribution", url: "shruti-distribution.html", desc: "Complete chart and acoustic synthesis of all 22 named Shrutis across the 7 swaras.", keywords: "22 shrutis chart distribution ratio cents" },
    { id: "shruti-5", title: "5. Shruti vs Western Semitone", url: "shruti-western-comparison.html", desc: "Comparing just-intonation shrutis against 12-tone equal temperament.", keywords: "equal temperament western semitone just intonation" },
    { id: "shruti-6", title: "6. Listening and Identification", url: "shruti-listening.html", desc: "Train your ear to distinguish subtle microtonal komal and teevra shadings.", keywords: "listening ear training identification" },
    { id: "shruti-7", title: "7. Interactive Shruti Practice", url: "shruti-practice.html", desc: "Interactive microtonal ear trainer and real-sound swara comparison.", keywords: "shruti practice ear trainer" },
    { id: "shruti-8", title: "8. Shruti Quiz", url: "shruti-quiz.html", desc: "Test your understanding of the 22 Shrutis, ratios, and swara distributions.", keywords: "shruti quiz assessment" },
    { id: "shruti-9", title: "9. Further Reading & Treatises", url: "shruti-further-reading.html", desc: "Classical treatises and reference works on Indian acoustic musicology.", keywords: "treatises bibliography reading" }
  ];

  const SHRUTIS_22 = [
    { num: 1, name: "Tivra", hindi: "तीव्रा", swara: "Sa", type: "Shuddha Sa (1st Shruti)", ratio: "256/243", cents: 90, desc: "The initial microtonal lift rising from Nishad into Shadja.", ragas: "Bhairav, Marwa" },
    { num: 2, name: "Kumudvati", hindi: "कुमुद्वती", swara: "Sa", type: "Shuddha Sa (2nd Shruti)", ratio: "16/15", cents: 112, desc: "Soft flowering microtone historically used in ancient grama shift.", ragas: "Kalyan" },
    { num: 3, name: "Manda", hindi: "मन्दा", swara: "Sa", type: "Shuddha Sa (3rd Shruti)", ratio: "10/9", cents: 182, desc: "Meditative interval resting quietly below full resonance.", ragas: "Yaman" },
    { num: 4, name: "Chandovati", hindi: "छन्दोवती", swara: "Sa", type: "Adhara Shadja (Sthira Sa)", ratio: "1/1", cents: 0, desc: "The primordial grounding tonic (Adhara Shadja), constant and immovable.", ragas: "All Ragas" },
    { num: 5, name: "Dayavati", hindi: "दयावती", swara: "Re", type: "Ati-Komal Rishabh", ratio: "256/243", cents: 90, desc: "Ultra-low flattened Rishabh with deep devotional pathos.", ragas: "Bhairav, Todi, Marwa" },
    { num: 6, name: "Ranjani", hindi: "रञ्जनी", swara: "Re", type: "Komal Rishabh", ratio: "16/15", cents: 112, desc: "The standard pleasing Komal Rishabh of Bhairav & Asavari thaats.", ragas: "Bhairavi, Asavari" },
    { num: 7, name: "Raktika", hindi: "रक्तिका", swara: "Re", type: "Shuddha Rishabh", ratio: "9/8", cents: 204, desc: "Chatushruti Rishabh — resonant major second of Bilawal and Kalyan.", ragas: "Yaman, Bilawal, Khamaj" },
    { num: 8, name: "Raudri", hindi: "रौद्री", swara: "Ga", type: "Ati-Komal Gandhar", ratio: "32/27", cents: 294, desc: "The heavy, grave andolan Gandhar oscillating below standard minor third.", ragas: "Darbari Kanada, Miyan Malhar" },
    { num: 9, name: "Krodha", hindi: "क्रोधा", swara: "Ga", type: "Shuddha Gandhar", ratio: "5/4", cents: 386, desc: "Pure harmonic major third — peaceful, radiant, and stable.", ragas: "Bhoopali, Yaman, Bihag" },
    { num: 10, name: "Vajrika", hindi: "वज्रिका", swara: "Ma", type: "Laghu Madhyam", ratio: "81/64", cents: 408, desc: "Initial thrust toward the pure fourth interval.", ragas: "Lalit" },
    { num: 11, name: "Prasarini", hindi: "प्रसारिणी", swara: "Ma", type: "Shuddha Madhyam", ratio: "4/3", cents: 498, desc: "Consonant perfect fourth, the pivotal axis note of Hindustani melody.", ragas: "Bhairavi, Kafi, Malkauns" },
    { num: 12, name: "Priti", hindi: "प्रीति", swara: "Ma", type: "Komal / Shuddha Ma+", ratio: "27/20", cents: 520, desc: "Gentle tender transition between Shuddha and Teevra Madhyam.", ragas: "Lalit, Megh" },
    { num: 13, name: "Marjani", hindi: "मार्जनी", swara: "Ma", type: "Teevra Madhyam", ratio: "45/32", cents: 590, desc: "Sharp, gleaming augmented fourth defining the Kalyan and Marwa families.", ragas: "Yaman, Puriya, Marwa, Todi" },
    { num: 14, name: "Kshiti", hindi: "क्षिति", swara: "Pa", type: "Pramana Shruti Shift", ratio: "64/45", cents: 610, desc: "Bharata Muni's classic demonstration shruti separating the two ancient gramas.", ragas: "Ancient Gramas" },
    { num: 15, name: "Rakta", hindi: "रक्ता", swara: "Pa", type: "Trishruti Pancham", ratio: "40/27", cents: 680, desc: "Reduced Pancham of the ancient Madhyama Grama.", ragas: "Madhyama Grama" },
    { num: 16, name: "Sandipini", hindi: "सन्दीपिनी", swara: "Pa", type: "Chatushruti Pa Ascent", ratio: "147/98", cents: 695, desc: "Ascending approach that prepares for the immovable Pancham.", ragas: "Shree, Puriya Dhanashree" },
    { num: 17, name: "Alapini", hindi: "आलापिनी", swara: "Pa", type: "Achala Pancham (Pa)", ratio: "3/2", cents: 702, desc: "The immutable fifth — universal anchor and Samvadi to Shadja.", ragas: "All Ragas with Pa" },
    { num: 18, name: "Madanti", hindi: "मदन्ती", swara: "Dha", type: "Ati-Komal Dhaivat", ratio: "128/81", cents: 792, desc: "Oscillating and deeply sombre Komal Dhaivat, hallmark of the Darbari anga.", ragas: "Darbari Kanada, Adana" },
    { num: 19, name: "Rohini", hindi: "रोहिणी", swara: "Dha", type: "Komal Dhaivat", ratio: "8/5", cents: 814, desc: "Pure minor sixth found in Asavari, Bhairav, and Bhairavi.", ragas: "Bhairav, Asavari, Bhairavi" },
    { num: 20, name: "Ramya", hindi: "रम्या", swara: "Dha", type: "Shuddha Dhaivat", ratio: "5/3", cents: 884, desc: "Chatushruti Dhaivat — clear, sunny major sixth.", ragas: "Yaman, Bilawal, Khamaj" },
    { num: 21, name: "Ugra", hindi: "उग्रा", swara: "Ni", type: "Komal Nishad", ratio: "16/9", cents: 996, desc: "Rich minor seventh — evocative and full of longing.", ragas: "Kafi, Bageshree, Jaijaiwanti" },
    { num: 22, name: "Kshobhini", hindi: "क्षोभिणी", swara: "Ni", type: "Kakali / Shuddha Nishad", ratio: "15/8", cents: 1088, desc: "Intense leading note pulling with irresistible gravity into Tar Sa.", ragas: "Yaman, Bihag, Marwa" }
  ];

  function slugify(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, "-").replace(/^-|-$/g, "");
  }

  function normText(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  // Transliteration & spelling normalizer for Indian classical terms
  function translitFold(s) {
    return normText(s)
      .replace(/raaga/g, "raag")
      .replace(/raga/g, "raag")
      .replace(/taal/g, "tal")
      .replace(/tala/g, "tal")
      .replace(/bhoopali/g, "bhupali")
      .replace(/roopak/g, "rupak")
      .replace(/bageshree/g, "bageshri")
      .replace(/kaharwa/g, "keherwa")
      .replace(/tritaal|tintal|teental/g, "teental")
      .replace(/chautal|chartaal/g, "chautal")
      .replace(/jhaptal/g, "jhaptal")
      .replace(/ektal/g, "ektal")
      .replace(/sultal|sooltal/g, "sultal")
      .replace(/aa/g, "a")
      .replace(/ee/g, "i")
      .replace(/oo/g, "u");
  }

  function getActiveTalasSnapshot() {
    if (root.TalaData && typeof root.TalaData.getAllTalas === "function") {
      return root.TalaData.getAllTalas(false).map((t) => ({
        id: t.id,
        name: t.name,
        devanagari: t.devanagari || "",
        altNames: t.altNames || "",
        tradition: t.tradition || "",
        difficulty: t.difficulty || "",
        matras: t.matras,
        structure: t.structure || "",
        theka: root.TalaData.getBasicThekaString(t),
        summary: t.summary || "",
        characteristics: t.characteristics || "",
        applications: (t.applications || []).join(" "),
        history: t.history || "",
        significance: t.significance || "",
        taliKhaliNote: t.taliKhaliNote || "",
        mistakes: t.mistakes || "",
        practiceTips: t.practiceTips || "",
        concepts: (t.concepts || []).join(" ")
      }));
    }

    // Read localStorage overrides on pages where tala-data.js isn't loaded
    let customMap = {};
    let archived = new Set();
    try {
      const cRaw = localStorage.getItem("swaradhyayan_tala_custom_v1");
      if (cRaw) customMap = JSON.parse(cRaw);
      const aRaw = localStorage.getItem("swaradhyayan_tala_archived_v1");
      if (aRaw) archived = new Set(JSON.parse(aRaw));
    } catch (e) {}

    const byId = new Map();
    DEFAULT_TALAS_FALLBACK.forEach((t) => byId.set(t.id, t));
    Object.keys(customMap).forEach((id) => {
      const ct = customMap[id];
      const theka = (ct.vibhags || []).map((v) => (v.bols || []).join(" ")).join(" | ");
      byId.set(id, {
        id: ct.id,
        name: ct.name,
        devanagari: ct.devanagari || "",
        altNames: ct.altNames || "",
        tradition: ct.tradition || "",
        difficulty: ct.difficulty || "",
        matras: ct.matras,
        structure: ct.structure || "",
        theka: theka || ct.theka || "",
        summary: ct.summary || "",
        characteristics: ct.characteristics || "",
        applications: (ct.applications || []).join(" "),
        history: ct.history || "",
        significance: ct.significance || "",
        taliKhaliNote: ct.taliKhaliNote || "",
        mistakes: ct.mistakes || "",
        practiceTips: ct.practiceTips || "",
        concepts: (ct.concepts || []).join(" ")
      });
    });

    return Array.from(byId.values()).filter((t) => !archived.has(t.id));
  }

  // ---- 1. SearchIndex ----
  let cachedIndex = [];
  let lastTalaSig = "";
  let liveRaagas = [];

  function computeTalaSignature() {
    try {
      return (localStorage.getItem("swaradhyayan_tala_custom_v1") || "") + "|" +
             (localStorage.getItem("swaradhyayan_tala_archived_v1") || "") + "|" +
             (root.TalaData ? root.TalaData.getAllTalas(false).length : "");
    } catch (e) {
      return "";
    }
  }

  function collectCurrentPageContent(push) {
    if (!document || typeof document.querySelector !== "function") return;
    const content = document.querySelector(".content") || document.querySelector("[data-page-content]");
    if (!content) return;

    const file = (window.location.pathname.split("/").pop() || "").split("?")[0];
    const pageId = document.body.dataset.page || file.replace(/\.html$/i, "");
    const nodes = new Set(content.querySelectorAll(
      "[data-searchable], .composition-card, .assignment-card, .assignment-info, " +
      ".course-item, .course-next, .skill-row, .tala-card, .shruti-card, .shruti-node, " +
      ".shruti-item, [data-shruti], .shruti-roadmap-card, " +
      ".thaat-raaga-card, #exercise-title-display"
    ));

    nodes.forEach((node) => {
      const titleEl = node.querySelector(
        "h1, h2, h3, .course-title, .assignment-title, .skill-row strong, .mini-name"
      ) || node;
      const title = (titleEl.textContent || "").replace(/\s+/g, " ").replace(/^Next:\s*/i, "").trim();
      if (!title || title.length > 180) return;

      let category = ({
        "raaga-knowledge": "Raagas",
        "tala-library": "Talas",
        compositions: "Compositions",
        courses: "Courses",
        assignments: "Assignments",
        progress: "Progress",
        practice: "Practice",
        shruti: "Shruti"
      })[pageId] || "Learning";

      if (node.classList.contains("assignment-info")) category = "Assignments";
      if (node.classList.contains("course-item") || node.classList.contains("course-next")) category = "Courses";
      if (node.classList.contains("skill-row")) category = "Progress";

      const fullText = (node.textContent || "").replace(/\s+/g, " ").trim();
      const description = fullText.replace(title, "").replace(/\s+/g, " ").trim().slice(0, 240);
      const anchor = node.matches("a[href]") ? node : node.closest("a[href]") || node.querySelector("a[href]") ||
        (node.closest(".composition-card") && node.closest(".composition-card").querySelector("a[href]"));
      const raagaId = node.dataset.raagaId;
      const slug = slugify(title);
      let url = anchor ? anchor.getAttribute("href") : "";

      if (category === "Assignments" && !anchor) {
        url = `assignments.html?highlight=${encodeURIComponent(slug)}`;
      } else if (node.dataset.talaCard) {
        url = `tala-library.html?tala=${encodeURIComponent(node.dataset.talaCard)}`;
      } else if (!url && raagaId) {
        url = `raaga-knowledge.html?raaga=${encodeURIComponent(raagaId)}`;
      } else if (!url) {
        url = `${file}?highlight=${encodeURIComponent(slug)}`;
      }

      push({
        id: node.dataset.talaCard || node.id || slug,
        category,
        title,
        alt: node.dataset.searchAliases || "",
        description: description || category,
        meta: fullText,
        body: node.dataset.searchContent || "",
        url,
        raagaId: raagaId || undefined
      });
    });
  }

  function buildIndex() {
    const items = [];
    const seenKeys = new Set();
    const itemsByKey = new Map();
    const itemsByTitle = new Map();

    function push(item) {
      const key = item.category + "::" + item.id;
      const titleKey = item.category + "::" + normText(item.title);
      const existing = itemsByTitle.get(titleKey) || itemsByKey.get(key);
      if (existing) {
        ["alt", "description", "meta", "body"].forEach((field) => {
          if (item[field] && normText(existing[field]) !== normText(item[field])) {
            existing[field] = [existing[field], item[field]].filter(Boolean).join(" · ");
          }
        });
        existing._altNorm = normText(existing.alt || "");
        existing._altFold = translitFold(existing.alt || "");
        existing._metaNorm = normText(existing.meta || "");
        existing._metaFold = translitFold(existing.meta || "");
        existing._bodyNorm = normText(existing.body || "");
        existing._bodyFold = translitFold(existing.body || "");
        return;
      }
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      const indexedItem = Object.assign(item, {
        _titleNorm: normText(item.title),
        _titleFold: translitFold(item.title),
        _altNorm: normText(item.alt || ""),
        _altFold: translitFold(item.alt || ""),
        _metaNorm: normText(item.meta || ""),
        _metaFold: translitFold(item.meta || ""),
        _bodyNorm: normText(item.body || ""),
        _bodyFold: translitFold(item.body || "")
      });
      items.push(indexedItem);
      itemsByKey.set(key, indexedItem);
      itemsByTitle.set(titleKey, indexedItem);
    }

    collectCurrentPageContent(push);

    // Raagas + their compositions
    const raagaById = new Map();
    (root.FALLBACK_RAAGAS_MAP ? Object.values(root.FALLBACK_RAAGAS_MAP) : RAAGAS_DATA)
      .forEach((r) => raagaById.set(r.id, r));
    liveRaagas.forEach((r) => {
      raagaById.set(r.id, Object.assign({}, raagaById.get(r.id) || {}, r));
    });
    const raagaSource = Array.from(raagaById.values());
    const knownCompTitles = new Set(COMPOSITIONS_DATA.map((c) => normText(c.title)));

    raagaSource.forEach((r) => {
      const time = r.timeOfPerformance || r.time || "";
      const diff = r.difficulty || r.diff || "";
      const sig = r.signatureNote || r.sig || "";
      const aliases = r.altNames || r.alternativeNames || r.aliases || "";
      push({
        id: r.id,
        category: "Raagas",
        title: `Raag ${r.name}`,
        alt: `${r.name} ${aliases}`,
        description: `${r.thaat} Thaat · ${r.jati} · Vadi ${r.vadi} · ${time}`,
        meta: `${r.thaat} ${r.jati} ${r.aroh} ${r.avroh} ${r.pakad} ${r.vadi} ${r.samvadi} ${r.rasa} ${diff} ${r.varjitSwar || ""} ${r.nyasSwar || ""} ${r.notesUsed || ""} ${r.season || ""}`,
        body: `${time} ${sig} ${(r.learningTips || []).join(" ")} ${(r.guruQuote && r.guruQuote.text) || ""}`,
        url: `raaga-knowledge.html?raaga=${encodeURIComponent(r.id)}`,
        raagaId: r.id
      });

      (r.compositions || []).forEach((c) => {
        if (!c.title || knownCompTitles.has(normText(c.title))) return;
        knownCompTitles.add(normText(c.title));
        push({
          id: "raag-comp-" + slugify(c.title),
          category: "Compositions",
          title: c.title,
          alt: `${c.type || "Bandish"} in Raag ${r.name}`,
          description: `Raag ${r.name} · ${c.taal || ""} · ${c.type || "Bandish"} (${c.source || ""})`,
          meta: `Raag ${r.name} ${c.taal || ""} ${c.type || ""} ${c.source || ""} ${c.swarNotation || c.notes || ""}`,
          body: c.swarNotation || c.notes || "",
          url: `raaga-knowledge.html?raaga=${encodeURIComponent(r.id)}#compositions`,
          raagaId: r.id
        });
      });
    });

    // Talas (always live-synced with TalaData / localStorage)
    getActiveTalasSnapshot().forEach((t) => {
      push({
        id: t.id,
        category: "Talas",
        title: t.name,
        alt: `${t.devanagari} ${t.altNames}`,
        description: `${t.devanagari} ${t.altNames} · ${t.matras} matras (${t.structure}) · ${t.theka}`,
        meta: `${t.matras} matras ${t.structure} ${t.theka} ${t.tradition} ${t.difficulty}`,
        body: `${t.summary} ${t.characteristics} ${t.applications} ${t.history} ${t.significance} ${t.taliKhaliNote} ${t.mistakes} ${t.practiceTips} ${t.concepts}`,
        url: `tala-library.html?tala=${encodeURIComponent(t.id)}`,
        talaId: t.id
      });
    });

    // Compositions (KPM Vol. 2)
    COMPOSITIONS_DATA.forEach((c) => {
      push({
        id: c.slug,
        category: "Compositions",
        title: c.title,
        alt: `${c.raaga} ${c.type}`,
        description: `${c.raaga} · ${c.taal} · ${c.type} · ${c.diff}`,
        meta: `${c.raaga} ${c.taal} ${c.type} ${c.notes} ${c.composer} ${c.diff}`,
        body: c.notes,
        url: `compositions.html?highlight=${encodeURIComponent(c.slug)}`
      });
    });

    // Practice
    PRACTICE_DATA.forEach((p) => {
      push({
        id: p.id,
        category: "Practice",
        title: p.title,
        alt: p.keywords,
        description: p.desc,
        meta: p.keywords,
        body: p.desc,
        url: p.url
      });
    });

    // Shruti modules + 22 Shrutis
    SHRUTI_MODULES.forEach((m) => {
      push({
        id: m.id,
        category: "Shruti",
        title: m.title,
        alt: m.keywords,
        description: m.desc,
        meta: m.keywords,
        body: m.desc,
        url: m.url
      });
    });

    SHRUTIS_22.forEach((s) => {
      push({
        id: "shruti-note-" + s.num,
        category: "Shruti",
        title: `${s.name} (${s.hindi})`,
        alt: `Shruti ${s.num} ${s.swara} ${s.type}`,
        description: `Shruti #${s.num} · ${s.type} · Ratio ${s.ratio} (${s.cents} cents) · ${s.ragas}`,
        meta: `${s.swara} ${s.type} ${s.ratio} ${s.cents} cents ${s.ragas}`,
        body: s.desc,
        url: `shruti-distribution.html?highlight=${encodeURIComponent(s.name.toLowerCase())}`
      });
    });

    cachedIndex = items;
    lastTalaSig = computeTalaSignature();
    return cachedIndex;
  }

  function ensureFreshIndex() {
    const sig = computeTalaSignature();
    if (!cachedIndex.length || sig !== lastTalaSig) {
      buildIndex();
    }
    return cachedIndex;
  }

  // ---- 2. SearchService ----
  function scoreItem(item, qNorm, qFold, tokensNorm, tokensFold) {
    // Every token must match at least one searchable field (prevents unrelated matches)
    const fullNorm = `${item._titleNorm} ${item._altNorm} ${item._metaNorm} ${item._bodyNorm}`;
    const fullFold = `${item._titleFold} ${item._altFold} ${item._metaFold} ${item._bodyFold}`;

    for (let i = 0; i < tokensNorm.length; i++) {
      if (!fullNorm.includes(tokensNorm[i]) && !fullFold.includes(tokensFold[i])) {
        return 0;
      }
    }

    let score = 0;
    const cleanTitle = item._titleNorm.replace(/^raag\s+/, "");
    const cleanTitleFold = item._titleFold.replace(/^raag\s+/, "");

    if (item._titleNorm === qNorm || cleanTitle === qNorm || item._titleFold === qFold || cleanTitleFold === qFold) {
      score += 500;
    } else if (cleanTitle.startsWith(qNorm) || item._titleNorm.startsWith(qNorm) || cleanTitleFold.startsWith(qFold)) {
      score += 400;
    } else if (item._altNorm === qNorm || item._altFold === qFold) {
      score += 350;
    } else if (new RegExp("(^|\\s)" + qNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(item._titleNorm)) {
      score += 300;
    } else if (item._titleNorm.includes(qNorm) || item._titleFold.includes(qFold)) {
      score += 250;
    }

    if (item._altNorm.includes(qNorm) || item._altFold.includes(qFold)) score += 38;
    if (item._metaNorm.includes(qNorm) || item._metaFold.includes(qFold)) score += 26;
    if (item._bodyNorm.includes(qNorm) || item._bodyFold.includes(qFold)) score += 12;

    // Bonus when all tokens appear in the title/meta
    const titleMeta = `${item._titleFold} ${item._altFold} ${item._metaFold}`;
    if (tokensFold.every((t) => titleMeta.includes(t))) score += 15;

    return score;
  }

  function search(query) {
    const qNorm = normText(query);
    if (!qNorm) return [];
    const qFold = translitFold(qNorm);
    const tokensNorm = qNorm.split(" ").filter(Boolean);
    const tokensFold = qFold.split(" ").filter(Boolean);

    const index = ensureFreshIndex();
    const scored = [];
    for (let i = 0; i < index.length; i++) {
      const s = scoreItem(index[i], qNorm, qFold, tokensNorm, tokensFold);
      if (s > 0) scored.push({ item: index[i], score: s });
    }

    scored.sort((a, b) => {
      const byScore = b.score - a.score;
      if (byScore) return byScore;
      const aCategory = CATEGORY_ORDER.indexOf(a.item.category);
      const bCategory = CATEGORY_ORDER.indexOf(b.item.category);
      const byCategory = (aCategory < 0 ? CATEGORY_ORDER.length : aCategory) -
        (bCategory < 0 ? CATEGORY_ORDER.length : bCategory);
      return byCategory || a.item.title.localeCompare(b.item.title);
    });
    return scored.slice(0, 28).map((x) => x.item);
  }

  // ---- 3. GlobalSearch UI ----
  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightMatch(text, query) {
    const safe = escHtml(text);
    const q = normText(query);
    if (!q || q.length < 1) return safe;
    const tokens = Array.from(new Set(q.split(" ").filter((t) => t.length >= 2)));
    if (!tokens.length) tokens.push(q);
    const pattern = tokens
      .sort((a, b) => b.length - a.length)
      .map((t) => escHtml(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|");
    return safe.replace(new RegExp(`(${pattern})`, "gi"), "<mark>$1</mark>");
  }

  function getResultDescription(item, query) {
    const qNorm = normText(query);
    const qFold = translitFold(qNorm);
    const fields = [item.description, item.alt, item.meta, item.body].filter(Boolean);
    const exact = fields.find((field) =>
      normText(field).includes(qNorm) || translitFold(field).includes(qFold)
    );
    if (exact) return exact.slice(0, 240);

    const tokens = qNorm.split(" ").filter(Boolean);
    const bestMatch = fields
      .map((field) => ({
        field,
        matches: tokens.filter((token) =>
          normText(field).includes(token) || translitFold(field).includes(translitFold(token))
        ).length
      }))
      .sort((a, b) => b.matches - a.matches)[0];
    return bestMatch ? bestMatch.field.slice(0, 240) : item.category;
  }

  function navigateToResult(item) {
    if (!item || !item.url) return;
    const currentFile = (window.location.pathname.split("/").pop() || "").split("?")[0];

    // Fast in-page navigation if already on Raaga Knowledge
    if (currentFile === "raaga-knowledge.html" && item.raagaId && typeof root.loadRaaga === "function" && !item.url.includes("#compositions")) {
      root.loadRaaga(item.raagaId);
      try { history.pushState({}, "", item.url); } catch (e) {}
      const panels = document.getElementById("raaga-panels");
      if (panels) panels.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Fast in-page navigation if already on Tala Library
    if (currentFile === "tala-library.html" && item.talaId && typeof root.openTalaFromSearch === "function") {
      root.openTalaFromSearch(item.talaId);
      return;
    }

    window.location.href = item.url;
  }

  function mount() {
    const container = document.querySelector(".topbar-search");
    if (!container || container.dataset.gsMounted === "true") return;
    const input = container.querySelector("input");
    if (!input) return;

    container.dataset.gsMounted = "true";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("role", "combobox");

    // Clear button (inserted before .kbd if present)
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "global-search-clear";
    clearBtn.setAttribute("aria-label", "Clear search");
    clearBtn.textContent = "×";
    clearBtn.hidden = !input.value;

    const kbd = container.querySelector(".kbd");
    if (kbd) {
      kbd.textContent = "⌘K";
      container.insertBefore(clearBtn, kbd);
    } else {
      container.appendChild(clearBtn);
    }

    // Dropdown container
    const dropdown = document.createElement("div");
    dropdown.className = "global-search-dropdown";
    dropdown.setAttribute("role", "listbox");
    dropdown.hidden = true;
    container.appendChild(dropdown);

    let debounceTimer = null;
    let querySeq = 0;
    let flatItems = [];
    let activeIdx = -1;

    function openDropdown() {
      dropdown.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }

    function closeDropdown() {
      dropdown.hidden = true;
      input.setAttribute("aria-expanded", "false");
      activeIdx = -1;
    }

    function renderPrompt() {
      flatItems = [];
      activeIdx = -1;
      dropdown.innerHTML = `
        <div class="gs-prompt">
          <strong>Search raagas, talas, compositions...</strong><br>
          Try a raaga (<em>Yaman, Bhairav</em>), tala or bol (<em>Teentaal, Dha Dhin</em>), shruti (<em>तीव्रा, Marjani</em>), course, or assignment.
          <div class="gs-hints">
            <button type="button" class="gs-hint-chip" data-gs-hint="Yaman">Yaman</button>
            <button type="button" class="gs-hint-chip" data-gs-hint="Teentaal">Teentaal</button>
            <button type="button" class="gs-hint-chip" data-gs-hint="Kalyan">Kalyan</button>
            <button type="button" class="gs-hint-chip" data-gs-hint="Ektaal">Ektaal</button>
            <button type="button" class="gs-hint-chip" data-gs-hint="Shruti">Shruti</button>
          </div>
        </div>`;
      openDropdown();
    }

    function renderResults(query, results) {
      flatItems = results;
      activeIdx = -1;

      if (!results.length) {
        dropdown.innerHTML = `<div class="gs-empty">No results found.</div>`;
        openDropdown();
        return;
      }

      // Keep categories ordered by the relevance of their best-matching result.
      const groups = new Map();
      results.forEach((item) => {
        if (!groups.has(item.category)) groups.set(item.category, []);
        groups.get(item.category).push(item);
      });

      const orderedFlat = [];
      let html = "";
      groups.forEach((items, cat) => {
        if (!items.length) return;
        html += `<div class="gs-group-title"><span>${escHtml(cat)}</span><span>${items.length}</span></div>`;
        items.forEach((item) => {
          const idx = orderedFlat.length;
          orderedFlat.push(item);
          html += `
            <button type="button" class="gs-item" role="option" data-gs-idx="${idx}">
              <div class="gs-item-main">
                <div class="gs-item-title">${highlightMatch(item.title, query)}</div>
                <div class="gs-item-sub">${highlightMatch(getResultDescription(item, query), query)}</div>
              </div>
              <span class="gs-item-badge">${escHtml(cat)}</span>
            </button>`;
        });
      });

      flatItems = orderedFlat;
      html += `
        <div class="gs-footer-hint">
          <span>↑↓ navigate · Enter open · Esc close</span>
          <span>${flatItems.length} match${flatItems.length === 1 ? "" : "es"}</span>
        </div>`;

      dropdown.innerHTML = html;
      openDropdown();
    }

    function updateSelection(newIdx) {
      const buttons = dropdown.querySelectorAll(".gs-item");
      if (!buttons.length) return;
      if (newIdx < 0) newIdx = buttons.length - 1;
      if (newIdx >= buttons.length) newIdx = 0;
      activeIdx = newIdx;
      buttons.forEach((b, i) => {
        const sel = i === activeIdx;
        b.classList.toggle("is-selected", sel);
        b.setAttribute("aria-selected", String(sel));
        if (sel) b.scrollIntoView({ block: "nearest" });
      });
    }

    function runSearchNow(rawQuery) {
      const seq = ++querySeq;
      const q = rawQuery.trim();
      clearBtn.hidden = !rawQuery.length;
      if (!q) {
        renderPrompt();
        return;
      }
      const results = search(q);
      if (seq !== querySeq) return; // guard against stale updates
      renderResults(q, results);
    }

    input.addEventListener("focus", () => {
      ensureFreshIndex();
      if (!input.value.trim()) renderPrompt();
      else runSearchNow(input.value);
    });

    input.addEventListener("input", () => {
      clearBtn.hidden = !input.value.length;
      clearTimeout(debounceTimer);
      const val = input.value;
      if (!val.trim()) {
        renderPrompt();
        return;
      }
      debounceTimer = setTimeout(() => runSearchNow(val), 300);
    });

    clearBtn.addEventListener("click", () => {
      input.value = "";
      clearBtn.hidden = true;
      input.focus();
      renderPrompt();
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDropdown();
        input.blur();
        return;
      }
      if (dropdown.hidden) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        updateSelection(activeIdx + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        updateSelection(activeIdx - 1);
      } else if (e.key === "Enter") {
        if (flatItems.length) {
          e.preventDefault();
          const chosen = flatItems[activeIdx >= 0 ? activeIdx : 0];
          closeDropdown();
          navigateToResult(chosen);
        }
      }
    });

    dropdown.addEventListener("click", (e) => {
      const hintBtn = e.target.closest("[data-gs-hint]");
      if (hintBtn) {
        input.value = hintBtn.dataset.gsHint;
        input.focus();
        runSearchNow(input.value);
        return;
      }
      const itemBtn = e.target.closest("[data-gs-idx]");
      if (itemBtn) {
        const idx = Number(itemBtn.dataset.gsIdx);
        const item = flatItems[idx];
        closeDropdown();
        navigateToResult(item);
      }
    });

    document.addEventListener("click", (e) => {
      if (!container.contains(e.target)) {
        closeDropdown();
      }
    });

    // Global shortcut: Cmd+K / Ctrl+K
    if (!root.__swaradhyayanShortcutWired) {
      root.__swaradhyayanShortcutWired = true;
      document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          const inp = document.querySelector(".topbar-search input");
          if (inp) {
            e.preventDefault();
            inp.focus();
            inp.select();
          }
        }
      });
    }

    const content = document.querySelector(".content") || document.querySelector("[data-page-content]");
    if (content && typeof MutationObserver !== "undefined") {
      let indexTimer = null;
      const observer = new MutationObserver(() => {
        clearTimeout(indexTimer);
        indexTimer = setTimeout(buildIndex, 150);
      });
      observer.observe(content, { childList: true, subtree: true, characterData: true });
    }
  }

  // Keep SearchIndex automatically updated when content changes
  window.addEventListener("swaradhyayan:tala-updated", () => buildIndex());
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key.startsWith("swaradhyayan_tala_")) buildIndex();
  });

  // Optional non-blocking sync with live BaseX /api/raagas if running
  function trySyncLiveRaagas() {
    if (typeof fetch !== "function" || window.location.protocol === "file:") return;
    fetch("/api/raagas", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.results)) return;
        const byId = new Map(liveRaagas.map((raaga) => [raaga.id, raaga]));
        data.results.forEach((raaga) => {
          if (raaga.id && raaga.name) byId.set(raaga.id, Object.assign({}, byId.get(raaga.id) || {}, raaga));
        });
        liveRaagas = Array.from(byId.values());
        buildIndex();
      })
      .catch(() => {});
  }

  root.SwaradhyayanSearch = {
    mount,
    rebuildIndex: buildIndex,
    search,
    getIndex: () => ensureFreshIndex()
  };

  function applyDeepLinkHighlight(retried) {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("highlight");
    if (!slug) return;

    const candidates = document.querySelectorAll(
      ".composition-card, .assignment-card, .skill-row, .shruti-card, .shruti-node, .shruti-item, [data-shruti], .course-item, #exercise-title-display, tr"
    );
    let target = null;
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      const text = slugify(el.textContent || "");
      if (text.includes(slug)) {
        target = el;
        break;
      }
    }
    if (!target) {
      if (!retried) setTimeout(() => applyDeepLinkHighlight(true), 220);
      return;
    }

    // Ensure card isn't hidden by a filter tab
    target.hidden = false;
    target.classList.add("search-target-highlight");
    setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    setTimeout(() => target.classList.remove("search-target-highlight"), 4500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      buildIndex();
      mount();
      trySyncLiveRaagas();
      applyDeepLinkHighlight();
    });
  } else {
    buildIndex();
    mount();
    trySyncLiveRaagas();
    applyDeepLinkHighlight();
  }
})(window);
