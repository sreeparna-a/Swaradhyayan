/* ============================================================
   Swaradhyayan — Shruti Subpages Content Registry
   Enables instant, zero-reload, butter-smooth transitions
   between all 9 Shruti subpages on both HTTP and file:// protocols.
   ============================================================ */

window.SHRUTI_SUBPAGES = {
  "shruti.html": {
    title: "1. Introduction to Shruti (श्रुति) — Swaradhyayan",
    subId: "shruti.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">1. Introduction</span>
      </nav>

      <div class="shruti-section-badge">Section 1 · Foundation</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>1. Introduction to Shruti (श्रुति)</h1>
        <p class="page-sub">The subtle microtonal intervals forming the ancient acoustic foundation of Hindustani classical swaras and ragas.</p>
      </div>

      <div class="shruti-hero-banner">
        <div style="position:relative; z-index:2; max-width:820px;">
          <span style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.08em; color:var(--gold-soft); font-weight:700;">Classical Treatise · Natya Shastra &amp; Sangita Ratnakara</span>
          <div class="shruti-shloka-box">
            <p class="shruti-shloka-text">चतुश्चतुश्चतुश्चैव षड्जमध्यमपञ्चमाः ।<br>द्वे द्वे निषादगान्धारौ त्रिस्त्री ऋषभधैवतौ ॥</p>
            <p class="shruti-shloka-sub">"Four, four, and four shrutis belong to Shadja, Madhyama, and Panchama; two each to Nishada and Gandhara; three each to Rishabha and Dhaivata." — Bharata Muni (Natya Shastra 28.24)</p>
          </div>
          <p style="font-size:0.88rem; color:rgba(255,255,255,0.9); line-height:1.6; margin-top:10px;">
            In Indian classical music, a <em>shruti</em> (from Sanskrit <em>śru</em>, "to hear") is the finest perceptible step in pitch that human ears and voices can discern with musical intention. The 22 Shrutis are not 22 mechanical notes played sequentially; rather, they are acoustic stations upon which the twelve notes (Swaras) find their expressive and emotional placements.
          </p>
        </div>
      </div>

      <div class="shruti-info-grid" style="margin-bottom:28px;">
        <article class="shruti-info-card">
          <h3>The Essence of Microtonality</h3>
          <p>
            Unlike Western equal temperament where an octave is split into 12 identical 100-cent semitones, Hindustani music recognizes that natural acoustic intervals are based on harmonic integer ratios. A note like Gandhar (Ga) or Rishabh (Re) is never a single static pitch: its placement subtly rises or drops depending on whether the raga conveys solemn majesty, tender grief, or dawn awakening.
          </p>
        </article>

        <article class="shruti-info-card">
          <h3>Hearing with Musical Intention</h3>
          <p>
            Bharata Muni made a crucial distinction: sound can be infinite in gradation, but a <em>shruti</em> is that which is distinct, memorable, and musically actionable. Across the 22 shrutis, masters through centuries have codified the exact microtonal shadings that give life to gharana traditions.
          </p>
        </article>
      </div>

      <div class="shruti-callout-box">
        <div class="shruti-callout-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Study Path: Navigating the 9 Shruti Modules
        </div>
        <div class="shruti-callout-body">
          Each chapter in this module explores an essential dimension of Shruti — from acoustic physics and ancient treatises to interactive tone generation, ear training, and knowledge verification. You can navigate through the curriculum sequentially or jump to any chapter via the sidebar.
        </div>
      </div>

      <h2 style="font-size:1.35rem; color:var(--maroon-dark); margin: 30px 0 14px;">Curriculum Overview</h2>
      <div class="shruti-roadmap-grid">
        <a href="shruti-what-is.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 2</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">What is Shruti?</div>
          <p class="shruti-roadmap-desc">Discover the 4 stages of sound (Dhvani → Nada → Shruti → Swara) and the Five Jatis (Dipta, Ayata, Karuna, Mridu, Madhya).</p>
        </a>

        <a href="shruti-tradition.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 3</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">Shruti in Indian Tradition</div>
          <p class="shruti-roadmap-desc">Bharata Muni's landmark Sarana Chatushtayi experiment on two 22-string vinas and the Three Ancient Gramas.</p>
        </a>

        <a href="shruti-distribution.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 4</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">22 Shrutis &amp; Distribution</div>
          <p class="shruti-roadmap-desc">The master interactive lab with real harmonium and tanpura recordings, Adhara Sa pitch selector, drone toggle, and 22 microtones grid.</p>
        </a>

        <a href="shruti-western-comparison.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 5</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">Shruti vs Western Semitone</div>
          <p class="shruti-roadmap-desc">Comparative musicology: 12-TET equal temperament vs Indian Just Intonation with cents breakdown and raga usages.</p>
        </a>

        <a href="shruti-listening.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 6</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">Listening &amp; Identification</div>
          <p class="shruti-roadmap-desc">Ear training with audio demonstrations of Darbari Kanada's oscillating Ga, Bhairav's trembling Re, and Yaman's sharp Ma.</p>
        </a>

        <a href="shruti-practice.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 7</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">Interactive Practice (Trainer)</div>
          <p class="shruti-roadmap-desc">Dual-tone comparison tool: Play two shrutis sequentially or harmonically to train your ear to discern micro-intervals.</p>
        </a>

        <a href="shruti-quiz.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 8</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">Shruti Quiz</div>
          <p class="shruti-roadmap-desc">Test your understanding of Natya Shastra shlokas, Sarana experiments, raga microtones, and medieval treatise codifications.</p>
        </a>

        <a href="shruti-further-reading.html" class="shruti-roadmap-card">
          <div class="shruti-roadmap-top">
            <span class="shruti-roadmap-badge">Section 9</span>
            <span class="shruti-roadmap-arrow">→</span>
          </div>
          <div class="shruti-roadmap-title">Further Reading &amp; Treatises</div>
          <p class="shruti-roadmap-desc">Curated classical scriptures (Natya Shastra, Sangita Ratnakara, Brihaddeshi) and authoritative modern musicology research.</p>
        </a>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <div></div>
        <a href="shruti-what-is.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">2. What is Shruti? (Acoustic Science)</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-what-is.html": {
    title: "2. What is Shruti? — Swaradhyayan",
    subId: "shruti-what-is.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">2. What is Shruti?</span>
      </nav>

      <div class="shruti-section-badge">Section 2 · Acoustic Science &amp; Jatis</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>2. What is Shruti? (ध्वनि, नाद, श्रुति, स्वर)</h1>
        <p class="page-sub">Understanding the acoustic progression of musical sound, the five aesthetic temperaments (Jatis), and how swaras rest upon microtonal foundations.</p>
      </div>

      <h2 style="font-size:1.3rem; color:var(--maroon-dark); margin: 24px 0 14px;">The Four Stages of Sound in Indian Musicology</h2>
      <p style="font-size:0.9rem; color:var(--ink-soft); line-height:1.6; margin-bottom:18px;">
        Ancient musicologists did not view pitch as an arbitrary frequency number. Instead, they mapped the transformation of consciousness and breath into melodic expression through four ascending stages:
      </p>

      <div class="sarana-steps-grid" style="grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); margin-bottom:28px;">
        <article class="sarana-step-card">
          <span class="sarana-step-num">Stage 1</span>
          <div class="sarana-step-title">Dhvani (ध्वनि)</div>
          <p class="sarana-step-desc">The raw acoustic phenomenon. Physical air vibrations produced by striking, friction, or vocal cord disturbance before musical organization.</p>
        </article>

        <article class="sarana-step-card">
          <span class="sarana-step-num">Stage 2</span>
          <div class="sarana-step-title">Nada (नाद)</div>
          <p class="sarana-step-desc">Conscious musical sound. Sound purified by mental focus, harmonic resonance, and human emotional intent (from <em>Na</em> = breath, <em>Da</em> = fire).</p>
        </article>

        <article class="sarana-step-card">
          <span class="sarana-step-num">Stage 3</span>
          <div class="sarana-step-title">Shruti (श्रुति)</div>
          <p class="sarana-step-desc">A defined, audible microtonal step. The smallest interval perceptible by human ears and vocal apparatus that possesses precise melodic identity.</p>
        </article>

        <article class="sarana-step-card">
          <span class="sarana-step-num">Stage 4</span>
          <div class="sarana-step-title">Swara (स्वर)</div>
          <p class="sarana-step-desc">A self-shining, emotionally captivating musical note (<em>svayam ranjayati</em>). Each Swara encompasses and blossoms upon multiple constituent Shrutis.</p>
        </article>
      </div>

      <div class="shruti-info-grid" style="margin-bottom:28px;">
        <article class="shruti-info-card">
          <h3>The Five Shruti Jatis (Aesthetic Characteristics)</h3>
          <p style="margin-bottom:12px;">Sharngadeva in the 13th-century <em>Sangita Ratnakara</em> categorized every shruti into one of five intrinsic expressive temperaments (Jatis):</p>
          <ul style="padding-left:18px; line-height:1.65; font-size:0.86rem; color:var(--ink-soft);">
            <li style="margin-bottom:8px;"><strong>Dipta (दीप्ता - Radiant / Brilliant):</strong> High-energy, forward, and incisive microtones (e.g., Tivra, Raktika, Raudri, Ugra). Associated with Vir (valour) and Raudra (fury) rasas.</li>
            <li style="margin-bottom:8px;"><strong>Ayata (आयता - Expansive / Long):</strong> Broad, sustained, and spacious intervals (e.g., Kumudvati, Prasarini, Rohini). Creates an open, panoramic acoustic landscape.</li>
            <li style="margin-bottom:8px;"><strong>Karuna (करुणा - Compassionate / Tender):</strong> Pathos-laden, melancholic, and deeply evocative microtones (e.g., Dayavati, Alapini, Madanti). Associated with Karuna (sorrow) and Bhakti (devotion).</li>
            <li style="margin-bottom:8px;"><strong>Mridu (मृदु - Gentle / Subtle):</strong> Soft, peaceful, and intimate microtones (e.g., Manda, Priti, Kshiti). Conveys Shanta (tranquility) and Sringara (tenderness).</li>
            <li><strong>Madhya (मध्या - Centered / Balanced):</strong> Neutral, harmonic, and structurally poised (e.g., Chandovati, Ranjani, Ramya, Kshobhini). Provides harmonic stability.</li>
          </ul>
        </article>

        <article class="shruti-info-card">
          <h3>Swara vs. Shruti: "The Bed of Pearls"</h3>
          <p style="margin-bottom:12px;">
            An ancient musicological proverb states: <em>"Shrutis are the silk threads, while Swaras are the radiant jewels strung upon them."</em>
          </p>
          <p style="margin-bottom:12px;">
            In equal temperament, the key "E" on a piano is forever 400 cents above C. But in Hindustani music, <strong>Gandhar (Ga)</strong> is living and modal:
          </p>
          <div style="background:var(--cream-2); border:1px solid var(--border); border-radius:8px; padding:12px 14px; font-size:0.84rem; line-height:1.5; margin-bottom:10px;">
            <strong>• In Raag Darbari Kanada:</strong> Ga is rendered on the 8th Shruti (<em>Raudri</em>, 294¢) — an ati-komal (extra-flat) microtone held with deep, slow andolan oscillation.<br><br>
            <strong>• In Raag Bhoopali:</strong> Ga is rested on the 9th Shruti (<em>Krodha</em>, 386¢) — a pure, bright just-intonation major third radiating serene bliss.<br><br>
            Both are called "Ga", yet their inner shruti placements produce fundamentally different psychological and aesthetic states.
          </div>
        </article>
      </div>

      <div class="shruti-callout-box">
        <div class="shruti-callout-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          The Living Grammar of Riyaz
        </div>
        <div class="shruti-callout-body">
          A musician does not mentally calculate shrutis as cent values during performance. Through disciplined listening (<em>shravana</em>) and gurumukhi practice, the vocal cords and fingers intuitively settle on the exact shruti appropriate to the raga's chalan, vadi-samvadi relationships, and emotional pulse.
        </div>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">1. Introduction to Shruti</span>
        </a>
        <a href="shruti-tradition.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">3. Shruti in Indian Tradition</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-tradition.html": {
    title: "3. Shruti in Indian Tradition — Swaradhyayan",
    subId: "shruti-tradition.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">3. Tradition &amp; Lineage</span>
      </nav>

      <div class="shruti-section-badge">Section 3 · Lineage &amp; Treatises</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>3. Shruti in Indian Tradition (सारणा चतुष्टयी &amp; ग्राम)</h1>
        <p class="page-sub">Bharata Muni’s landmark two-vina acoustic experiment, the empirical proof of 22 Shrutis, and the ancient master scales (Gramas).</p>
      </div>

      <p style="font-size:0.92rem; color:var(--ink-soft); line-height:1.65; margin-bottom:22px;">
        The study of shruti spans over three millennia, beginning with the tonal accents of Vedic chant (<em>Udatta</em>, <em>Anudatta</em>, and <em>Svarita</em> in the Samaveda) and reaching scientific maturity in Chapter 28 of Bharata Muni's <em>Natya Shastra</em> (c. 200 BCE – 200 CE).
      </p>

      <div class="shruti-info-grid" style="margin-bottom:24px;">
        <article class="shruti-info-card" style="grid-column: 1 / -1;">
          <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:8px;">
            <h3 style="margin-bottom:0;">Bharata's Sarana Chatushtayi (सारणा चतुष्टयी)</h3>
            <span style="font-size:0.75rem; font-weight:700; color:var(--maroon); background:rgba(139,26,46,0.08); padding:2px 8px; border-radius:4px;">Natya Shastra 28.24–28</span>
          </div>
          <p style="margin-bottom:14px;">
            To empirically prove that exactly 22 audible microtones constitute an octave, Bharata Muni designed an experiment utilizing two identical 22-stringed harps (vinas), tuned perfectly in unison to the Shadja Grama:
          </p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:14px; margin-bottom:16px;">
            <div style="background:var(--cream-2); border:1px solid var(--border); border-radius:8px; padding:14px;">
              <strong style="color:var(--maroon); font-size:0.95rem;">1. Dhruva Vina (ध्रुव वीणा — Unmoving):</strong>
              <p style="font-size:0.84rem; color:var(--ink-soft); margin-top:4px; line-height:1.45;">Kept strictly untouched throughout the experiment to serve as the constant acoustic reference standard.</p>
            </div>
            <div style="background:var(--cream-2); border:1px solid var(--border); border-radius:8px; padding:14px;">
              <strong style="color:var(--maroon); font-size:0.95rem;">2. Chala Vina (चल वीणा — Variable):</strong>
              <p style="font-size:0.84rem; color:var(--ink-soft); margin-top:4px; line-height:1.45;">Lowered progressively in four successive tuning shifts (Saranas) to demonstrate the microtonal interval values.</p>
            </div>
          </div>
        </article>
      </div>

      <h3 style="font-size:1.15rem; color:var(--maroon-dark); margin: 24px 0 12px;">The Four Successive Tuning Shifts (Saranas)</h3>
      <div class="sarana-steps-grid" style="margin-bottom:28px;">
        <article class="sarana-step-card">
          <span class="sarana-step-num">Sarana 1</span>
          <div class="sarana-step-title">Pramana Shruti Discovered</div>
          <p class="sarana-step-desc">
            All Chala Vina strings lowered slightly until its Pancham matches Madhyama Grama Pa. The subtle gap produced is the <strong>Pramana Shruti</strong> (~21.5¢, identical to the syntonic comma 81/80).
          </p>
        </article>

        <article class="sarana-step-card">
          <span class="sarana-step-num">Sarana 2</span>
          <div class="sarana-step-title">Two-Shruti Verification</div>
          <p class="sarana-step-desc">
            Strings lowered another Pramana Shruti. Chala Vina’s Gandhara (Ga) and Nishada (Ni) merge identically with the Rishabha and Dhaivata of the Dhruva Vina, proving Ga and Ni possess <strong>2 shrutis</strong>.
          </p>
        </article>

        <article class="sarana-step-card">
          <span class="sarana-step-num">Sarana 3</span>
          <div class="sarana-step-title">Three-Shruti Verification</div>
          <p class="sarana-step-desc">
            Strings lowered a third Pramana Shruti. Chala Vina’s Rishabha (Re) and Dhaivata (Dha) now coincide with Shadja and Panchama of the Dhruva Vina, confirming Re and Dha possess <strong>3 shrutis</strong>.
          </p>
        </article>

        <article class="sarana-step-card">
          <span class="sarana-step-num">Sarana 4</span>
          <div class="sarana-step-title">Four-Shruti Confirmation</div>
          <p class="sarana-step-desc">
            Lowered a fourth time. Shadja (Sa), Madhyama (Ma), and Panchama (Pa) coincide with the lower notes Ni, Ga, and Ma, definitively confirming Sa, Ma, Pa possess <strong>4 shrutis each</strong>.
          </p>
        </article>
      </div>

      <div class="shruti-info-grid" style="margin-bottom:28px;">
        <article class="shruti-info-card">
          <h3>The Three Ancient Gramas (ग्राम)</h3>
          <p style="margin-bottom:12px;">Ancient Indian scales were organized into three master scale systems (Gramas):</p>
          <ul style="padding-left:18px; line-height:1.65; font-size:0.86rem; color:var(--ink-soft);">
            <li style="margin-bottom:10px;">
              <strong>Shadja Grama (षड्ज ग्राम):</strong><br>
              Distribution: 4-3-2-4-4-3-2 (Sa-Re-Ga-Ma-Pa-Dha-Ni). The foundational earthly scale of human music, maintaining consonances (samvaditva) between Sa–Ma and Sa–Pa.
            </li>
            <li style="margin-bottom:10px;">
              <strong>Madhyama Grama (मध्यम ग्राम):</strong><br>
              Distribution: 4-3-2-4-3-4-2. Differs solely by reducing Panchama by one Pramana Shruti (making Pa a 3-shruti note, Trishruti Pa), creating a pure consonant fourth with Rishabha.
            </li>
            <li>
              <strong>Gandhara Grama (गान्धार ग्राम):</strong><br>
              An esoteric scale beginning on Gandhara, traditionally held in treatises to belong to the Gandharvas (celestial musicians) and preserved in Vedic chanting.
            </li>
          </ul>
        </article>

        <article class="shruti-info-card">
          <h3>From Grama-Murchhana to Modern Thaat</h3>
          <p style="margin-bottom:12px;">
            In ancient times, different scales (<em>murchhanas</em>) were derived by shifting the starting note across the Grama strings (similar to Greek and modal scales).
          </p>
          <p style="margin-bottom:12px;">
            Over centuries, with the widespread adoption of the drone instrument (the <strong>Tanpura</strong>), Indian music underwent a monumental synthesis: the root tonic was fixed forever at <strong>Adhara Shadja (Sa)</strong>.
          </p>
          <p>
            Instead of shifting string tunings, musicians rendered all 22 Shrutis in continuous harmonic dialogue with an unshakeable, resonant Sa drone.
          </p>
        </article>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti-what-is.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">2. What is Shruti? (Acoustic Science)</span>
        </a>
        <a href="shruti-distribution.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">4. 22 Shrutis &amp; Distribution (Interactive Grid)</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-distribution.html": {
    title: "4. 22 Shrutis and their Distribution — Swaradhyayan",
    subId: "shruti-distribution.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">4. 22 Shrutis Distribution</span>
      </nav>

      <div class="shruti-section-badge">Section 4 · Master Interactive Grid</div>
      <div class="page-intro" style="margin-bottom:16px;">
        <h1>4. 22 Shrutis and their Distribution</h1>
        <p class="page-sub">Listen to and explore each of the 22 microtones relative to your chosen root tonic (Adhara Shadja) using real harmonium recordings and a real tanpura drone.</p>
      </div>

      <div class="shruti-audio-bar">
        <div class="shruti-pitch-selector">
          <label for="shruti-base-pitch"><strong>Base Tonic (Sa):</strong></label>
          <select id="shruti-base-pitch" aria-label="Base Tonic Sa pitch selector">
            <option value="254.3" selected>C♯ / Kali 1 (254.3 Hz — Traditional)</option>
            <option value="240.0">C / Safed 1 (240.0 Hz)</option>
            <option value="270.0">D / Safed 2 (270.0 Hz)</option>
            <option value="288.0">D♯ / Kali 2 (288.0 Hz)</option>
          </select>
        </div>
        <div class="shruti-audio-actions">
          <button id="btn-drone-toggle" class="btn-drone" type="button" aria-label="Toggle Sa drone">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Sa Drone: OFF
          </button>
          <span style="font-size:0.78rem; color:var(--ink-faint)">Turn on Sa drone to hear intervals in modal acoustic resonance</span>
        </div>
      </div>

      <div class="swara-dist-bar" role="tablist" aria-label="Swara distribution categories">
        <button class="swara-dist-chip active" data-swara="all" type="button" role="tab" aria-selected="true">
          <div class="swara-chip-name">All</div>
          <div class="swara-chip-count">22 Shrutis</div>
        </button>
        <button class="swara-dist-chip" data-swara="Sa" type="button" role="tab" aria-selected="false">
          <div class="swara-chip-name">Sa (षड्ज)</div>
          <div class="swara-chip-count">4 Shrutis</div>
        </button>
        <button class="swara-dist-chip" data-swara="Re" type="button" role="tab" aria-selected="false">
          <div class="swara-chip-name">Re (ऋषभ)</div>
          <div class="swara-chip-count">3 Shrutis</div>
        </button>
        <button class="swara-dist-chip" data-swara="Ga" type="button" role="tab" aria-selected="false">
          <div class="swara-chip-name">Ga (गान्धार)</div>
          <div class="swara-chip-count">2 Shrutis</div>
        </button>
        <button class="swara-dist-chip" data-swara="Ma" type="button" role="tab" aria-selected="false">
          <div class="swara-chip-name">Ma (मध्यम)</div>
          <div class="swara-chip-count">4 Shrutis</div>
        </button>
        <button class="swara-dist-chip" data-swara="Pa" type="button" role="tab" aria-selected="false">
          <div class="swara-chip-name">Pa (पञ्चम)</div>
          <div class="swara-chip-count">4 Shrutis</div>
        </button>
        <button class="swara-dist-chip" data-swara="Dha" type="button" role="tab" aria-selected="false">
          <div class="swara-chip-name">Dha (धैवत)</div>
          <div class="swara-chip-count">3 Shrutis</div>
        </button>
        <button class="swara-dist-chip" data-swara="Ni" type="button" role="tab" aria-selected="false">
          <div class="swara-chip-name">Ni (निषाद)</div>
          <div class="swara-chip-count">2 Shrutis</div>
        </button>
      </div>

      <div class="toolbar" style="margin-bottom:18px;">
        <div class="filter-pills" role="group" aria-label="Filter shrutis by swara">
          <button class="filter-pill active" data-swara="all" type="button">All (22)</button>
          <button class="filter-pill" data-swara="Sa" type="button">Sa (4)</button>
          <button class="filter-pill" data-swara="Re" type="button">Re (3)</button>
          <button class="filter-pill" data-swara="Ga" type="button">Ga (2)</button>
          <button class="filter-pill" data-swara="Ma" type="button">Ma (4)</button>
          <button class="filter-pill" data-swara="Pa" type="button">Pa (4)</button>
          <button class="filter-pill" data-swara="Dha" type="button">Dha (3)</button>
          <button class="filter-pill" data-swara="Ni" type="button">Ni (2)</button>
        </div>

        <label class="page-search" aria-label="Search shrutis">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="shruti-search" aria-label="Search shrutis" placeholder="Search by name, swara, raga, or ratio...">
        </label>
      </div>

      <div id="shruti-grid" class="shruti-grid" aria-live="polite"></div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti-tradition.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">3. Shruti in Indian Tradition</span>
        </a>
        <a href="shruti-western-comparison.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">5. Shruti vs Western Semitone</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-western-comparison.html": {
    title: "5. Shruti vs Western Semitone — Swaradhyayan",
    subId: "shruti-western-comparison.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">5. Western Comparison</span>
      </nav>

      <div class="shruti-section-badge">Section 5 · Comparative Musicology</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>5. Shruti vs Western Semitone</h1>
        <p class="page-sub">Contrasting the mathematical and aesthetic principles of Western 12-Tone Equal Temperament (12-TET) with Indian Just Intonation and microtonal inflection.</p>
      </div>

      <div class="shruti-info-grid" style="margin-bottom:26px;">
        <article class="shruti-info-card">
          <h3>Western Equal Temperament (12-TET)</h3>
          <p style="margin-bottom:10px;">
            Western 12-TET divides the octave into 12 mathematically equal semitones of exactly 100 cents each (using the 12th root of two, 2<sup>1/12</sup>).
          </p>
          <p style="font-size:0.86rem; color:var(--ink-soft); line-height:1.55;">
            This system was engineered primarily for polyphonic keyboard instruments (piano, organ, harpsichord) to enable modulations across 24 keys without retuning strings. However, this convenience compromises acoustic purity: third intervals are ~14 cents sharp, causing acoustic interference beats.
          </p>
        </article>

        <article class="shruti-info-card">
          <h3>Indian Classical Modal Just Intonation</h3>
          <p style="margin-bottom:10px;">
            In Indian classical music, modulation between keys does not exist. The singer or instrumentalist anchors themselves unshakeably to a single root tonic: <strong>Adhara Shadja (Sa)</strong>.
          </p>
          <p style="font-size:0.86rem; color:var(--ink-soft); line-height:1.55;">
            Because the tonic is fixed, Indian music never compromises interval purity. Instead, it utilizes pure harmonic rational intervals (Just Intonation) and microtonal variations (Shrutis) to maximize acoustic resonance and awaken specific aesthetic emotions (Rasas).
          </p>
        </article>
      </div>

      <h2 style="font-size:1.3rem; color:var(--maroon-dark); margin: 24px 0 14px;">Detailed Swara-by-Swara Acoustic Comparison</h2>
      <div class="shruti-comp-table-wrap" style="margin-bottom:28px;">
        <table class="shruti-comp-table">
          <thead>
            <tr>
              <th>Swara / Note</th>
              <th>Equal Temperament (12-TET)</th>
              <th>Indian Shruti Ratio &amp; Cents</th>
              <th>Acoustic Difference</th>
              <th>Artistic Application</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Shadja (Sa)</strong></td>
              <td>0 cents (1:1)</td>
              <td>Chandovati — 0¢ (1/1)</td>
              <td>Identical root tonic</td>
              <td>Unmovable home of meditation and universal anchor</td>
            </tr>
            <tr>
              <td><strong>Komal Re (Ati-Komal)</strong></td>
              <td>100 cents (D♭)</td>
              <td>Dayavati — 90¢ (256/243)</td>
              <td>10 cents flatter than piano D♭</td>
              <td>Dawn surrender and serene awakening in Raag Bhairav &amp; Todi</td>
            </tr>
            <tr>
              <td><strong>Shuddha Re</strong></td>
              <td>200 cents (D)</td>
              <td>Raktika — 204¢ (9/8)</td>
              <td>4 cents sharper (pure major 2nd)</td>
              <td>Radiant, expansive illumination in Raag Yaman &amp; Bilawal</td>
            </tr>
            <tr>
              <td><strong>Komal Ga (Ati-Komal)</strong></td>
              <td>300 cents (E♭)</td>
              <td>Raudri — 294¢ (32/27)</td>
              <td>6 cents flatter, with slow andolan swing</td>
              <td>Royal gravity and profound solitude in Raag Darbari Kanada</td>
            </tr>
            <tr>
              <td><strong>Shuddha Ga</strong></td>
              <td>400 cents (E)</td>
              <td>Krodha — 386¢ (5/4)</td>
              <td>14 cents flatter (pure harmonic 3rd)</td>
              <td>Blissful sweetness and beat-less calm in Bhoopali &amp; Bihag</td>
            </tr>
            <tr>
              <td><strong>Shuddha Ma</strong></td>
              <td>500 cents (F)</td>
              <td>Prasarini — 498¢ (4/3)</td>
              <td>2 cents flatter (pure consonant 4th)</td>
              <td>Calm, soothing stability in Bageshree &amp; Bhimpalasi</td>
            </tr>
            <tr>
              <td><strong>Teevra Ma</strong></td>
              <td>600 cents (F♯)</td>
              <td>Marjani — 590¢ (45/32)</td>
              <td>10 cents flatter, sharp melodic vector</td>
              <td>Upward devotional pull in Yaman, Puriya &amp; Marwa</td>
            </tr>
            <tr>
              <td><strong>Pancham (Pa)</strong></td>
              <td>700 cents (G)</td>
              <td>Alapini — 702¢ (3/2)</td>
              <td>2 cents sharper (pure natural 5th)</td>
              <td>Universal consonant anchor note, immovable consonance</td>
            </tr>
            <tr>
              <td><strong>Komal Dha</strong></td>
              <td>800 cents (A♭)</td>
              <td>Rohini — 814¢ (8/5)</td>
              <td>14 cents sharper (pure minor 6th)</td>
              <td>Pensive yearning and tender pathos in Asavari &amp; Bhairavi</td>
            </tr>
            <tr>
              <td><strong>Shuddha Dha</strong></td>
              <td>900 cents (A)</td>
              <td>Ramya — 884¢ (5/3)</td>
              <td>16 cents flatter (pure major 6th)</td>
              <td>Restful, radiant consonance in Yaman, Bhoopali &amp; Desh</td>
            </tr>
            <tr>
              <td><strong>Komal Ni</strong></td>
              <td>1000 cents (B♭)</td>
              <td>Ugra — 996¢ (16/9)</td>
              <td>4 cents flatter (pure minor 7th)</td>
              <td>Poignant yearning in Kafi, Bageshree &amp; Khamaj</td>
            </tr>
            <tr>
              <td><strong>Shuddha Ni (Kakali)</strong></td>
              <td>1100 cents (B)</td>
              <td>Kshobhini — 1088¢ (15/8)</td>
              <td>12 cents flatter (pure major 7th)</td>
              <td>Tender leading note leaning into Tar Sa in Yaman &amp; Bihag</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="shruti-callout-box">
        <div class="shruti-callout-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          Why Harmonicas and Keyboards Sound "Stiff" in Indian Classical Music
        </div>
        <div class="shruti-callout-body">
          Harmoniums tuned to 12-TET are often criticized by purists because their major thirds (400¢) beat noticeably against a natural Tanpura drone (386¢), and their flat notes cannot glide (meend) or oscillate (andolan). Traditional vocalists, sitarists, and sarod players manually deflect strings or bend their vocal tract to realize the authentic pure shrutis.
        </div>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti-distribution.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">4. 22 Shrutis &amp; Distribution</span>
        </a>
        <a href="shruti-listening.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">6. Listening &amp; Identification</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-listening.html": {
    title: "6. Listening and Identification — Swaradhyayan",
    subId: "shruti-listening.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">6. Listening &amp; Ears</span>
      </nav>

      <div class="shruti-section-badge">Section 6 · Ear Training &amp; Audio Recognition</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>6. Listening and Identification (श्रवण एवं स्वर साधना)</h1>
        <p class="page-sub">Shruti is recognized through trained listening and vocal realization. Pay special attention to these three iconic raga microtones with interactive real-harmonium playback.</p>
      </div>

      <p style="font-size:0.92rem; color:var(--ink-soft); line-height:1.65; margin-bottom:24px;">
        Click the audio playback buttons below to audition each signature microtonal pitch. Notice how subtle 10 to 14-cent variations radically transform the mood of the note relative to the Adhara Shadja.
      </p>

      <div class="shruti-raga-examples-grid" style="margin-bottom:28px;">
        <article class="shruti-info-card" style="display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div style="font-weight:700; color:var(--maroon); font-size:1.15rem; margin-bottom:4px;">Raag Darbari Kanada</div>
            <div style="font-size:0.8rem; font-weight:700; color:var(--gold); margin-bottom:10px; text-transform:uppercase; letter-spacing:0.04em;">Ati-Komal Gandhar &amp; Dhaivat</div>
            <p style="font-size:0.86rem; color:var(--ink-soft); line-height:1.55; margin-bottom:14px;">
              In Darbari, Gandhar (Ga) is sung on the 8th Shruti (<strong>Raudri</strong>, 294¢) — 6 cents lower than an equal-tempered E♭. It is rendered with a slow, solemn oscillation (<em>Andolan</em>) born of midnight contemplation and royal solitude.
            </p>
          </div>
          <button class="btn-play-shruti" data-num="8" type="button" style="width:100%; justify-content:center;">
            ▶ Listen to Raudri (Ati-Komal Ga — 294¢)
          </button>
        </article>

        <article class="shruti-info-card" style="display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div style="font-weight:700; color:var(--teal-dark); font-size:1.15rem; margin-bottom:4px;">Raag Bhairav</div>
            <div style="font-size:0.8rem; font-weight:700; color:var(--teal); margin-bottom:10px; text-transform:uppercase; letter-spacing:0.04em;">The Trembling Rishabh (Dayavati)</div>
            <p style="font-size:0.86rem; color:var(--ink-soft); line-height:1.55; margin-bottom:14px;">
              In Bhairav, Rishabh sweeps gracefully between the 5th Shruti (<strong>Dayavati</strong>, 90¢) and Shadja (Chandovati, 0¢). This 10-cent flat microtone creates a dawn aura of quiet devotion, awakening, and sacred surrender.
            </p>
          </div>
          <button class="btn-play-shruti" data-num="5" type="button" style="width:100%; justify-content:center;">
            ▶ Listen to Dayavati (Komal Re — 90¢)
          </button>
        </article>

        <article class="shruti-info-card" style="display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div style="font-weight:700; color:var(--maroon-dark); font-size:1.15rem; margin-bottom:4px;">Raag Yaman</div>
            <div style="font-size:0.8rem; font-weight:700; color:var(--maroon); margin-bottom:10px; text-transform:uppercase; letter-spacing:0.04em;">Teevra Madhyam (Marjani)</div>
            <p style="font-size:0.86rem; color:var(--ink-soft); line-height:1.55; margin-bottom:14px;">
              Yaman’s sharp Teevra Ma rests on the 13th Shruti (<strong>Marjani</strong>, 590¢). Its steep upward melodic pull leans magnetically toward Pancham (<strong>Alapini</strong>, 702¢), producing luminous evening joy.
            </p>
          </div>
          <button class="btn-play-shruti" data-num="13" type="button" style="width:100%; justify-content:center;">
            ▶ Listen to Marjani (Teevra Ma — 590¢)
          </button>
        </article>
      </div>

      <div class="shruti-callout-box">
        <div class="shruti-callout-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          Ear Training Protocol: Riyaz with the Tanpura
        </div>
        <div class="shruti-callout-body">
          <ol style="margin:6px 0 0 16px; padding:0; line-height:1.6;">
            <li><strong>Sustain the Root:</strong> Sing or play your Adhara Sa until your voice merges completely with the drone strings without producing acoustic beating.</li>
            <li><strong>Approach from Below:</strong> Slide gently from Sa into Dayavati (90¢) to feel the microtonal pull before stabilizing.</li>
            <li><strong>A-B Verification:</strong> In Section 7, use the dual-tone trainer to play sequential intervals and test your vocal placement.</li>
          </ol>
        </div>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti-western-comparison.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">5. Shruti vs Western Semitone</span>
        </a>
        <a href="shruti-practice.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">7. Interactive Practice (Trainer)</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-practice.html": {
    title: "7. Interactive Practice (Ear Trainer) — Swaradhyayan",
    subId: "shruti-practice.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">7. Practice Trainer</span>
      </nav>

      <div class="shruti-section-badge">Section 7 · Dual-Tone Comparison Lab</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>7. Interactive Practice (Ear Trainer)</h1>
        <p class="page-sub">Compare any two Shrutis sequentially or simultaneously to train your ear to discern subtle micro-intervals and acoustic beats.</p>
      </div>

      <div class="practice-presets-bar">
        <span style="font-size:0.8rem; font-weight:700; color:var(--maroon); text-transform:uppercase; letter-spacing:0.04em;">Quick Presets:</span>
        <button class="preset-chip" data-s1="5" data-s2="6" type="button">Pramana Shruti (22¢ — Dayavati vs Ranjani)</button>
        <button class="preset-chip" data-s1="4" data-s2="5" type="button">Ati-Komal Lift (90¢ — Sa vs Dayavati)</button>
        <button class="preset-chip" data-s1="8" data-s2="9" type="button">Minor vs Major Third (92¢ — Raudri vs Krodha)</button>
        <button class="preset-chip" data-s1="4" data-s2="17" type="button">Pure Consonant Fifth (702¢ — Sa vs Alapini Pa)</button>
      </div>

      <div class="trainer-container" style="margin-bottom:28px;">
        <div class="trainer-selector-row">
          <div class="trainer-slot">
            <label for="trainer-shruti-1">First Shruti (A)</label>
            <select id="trainer-shruti-1" aria-label="Select first shruti for comparison">
              <option value="1">#1 Tivra — Shuddha Sa lift (90¢)</option>
              <option value="2">#2 Kumudvati — Shuddha Sa (112¢)</option>
              <option value="3">#3 Manda — Shuddha Sa (182¢)</option>
              <option value="4">#4 Chandovati — Sthira Adhara Sa (0¢)</option>
              <option value="5">#5 Dayavati — Ati-Komal Re (90¢)</option>
              <option value="6" selected>#6 Ranjani — Komal Re (112¢)</option>
              <option value="7">#7 Raktika — Shuddha Re (204¢)</option>
              <option value="8">#8 Raudri — Ati-Komal Ga (294¢)</option>
              <option value="9">#9 Krodha — Shuddha Ga (386¢)</option>
              <option value="10">#10 Vajrika — Tivra Ga (408¢)</option>
              <option value="11">#11 Prasarini — Shuddha Ma (498¢)</option>
              <option value="12">#12 Priti — Shuddha Ma (520¢)</option>
              <option value="13">#13 Marjani — Teevra Ma (590¢)</option>
              <option value="14">#14 Kshiti — Teevratara Ma (612¢)</option>
              <option value="15">#15 Rakta — Mridu Pa (680¢)</option>
              <option value="16">#16 Sandipini — Madhyama Grama Pa (680¢)</option>
              <option value="17">#17 Alapini — Achala Pancham (702¢)</option>
              <option value="18">#18 Madanti — Ati-Komal Dha (792¢)</option>
              <option value="19">#19 Rohini — Komal Dha (814¢)</option>
              <option value="20">#20 Ramya — Shuddha Dha (884¢)</option>
              <option value="21">#21 Ugra — Komal Ni (996¢)</option>
              <option value="22">#22 Kshobhini — Kakali Shuddha Ni (1088¢)</option>
            </select>
          </div>

          <div class="trainer-slot">
            <label for="trainer-shruti-2">Second Shruti (B)</label>
            <select id="trainer-shruti-2" aria-label="Select second shruti for comparison">
              <option value="1">#1 Tivra — Shuddha Sa lift (90¢)</option>
              <option value="2">#2 Kumudvati — Shuddha Sa (112¢)</option>
              <option value="3">#3 Manda — Shuddha Sa (182¢)</option>
              <option value="4">#4 Chandovati — Sthira Adhara Sa (0¢)</option>
              <option value="5" selected>#5 Dayavati — Ati-Komal Re (90¢)</option>
              <option value="6">#6 Ranjani — Komal Re (112¢)</option>
              <option value="7">#7 Raktika — Shuddha Re (204¢)</option>
              <option value="8">#8 Raudri — Ati-Komal Ga (294¢)</option>
              <option value="9">#9 Krodha — Shuddha Ga (386¢)</option>
              <option value="10">#10 Vajrika — Tivra Ga (408¢)</option>
              <option value="11">#11 Prasarini — Shuddha Ma (498¢)</option>
              <option value="12">#12 Priti — Shuddha Ma (520¢)</option>
              <option value="13">#13 Marjani — Teevra Ma (590¢)</option>
              <option value="14">#14 Kshiti — Teevratara Ma (612¢)</option>
              <option value="15">#15 Rakta — Mridu Pa (680¢)</option>
              <option value="16">#16 Sandipini — Madhyama Grama Pa (680¢)</option>
              <option value="17">#17 Alapini — Achala Pancham (702¢)</option>
              <option value="18">#18 Madanti — Ati-Komal Dha (792¢)</option>
              <option value="19">#19 Rohini — Komal Dha (814¢)</option>
              <option value="20">#20 Ramya — Shuddha Dha (884¢)</option>
              <option value="21">#21 Ugra — Komal Ni (996¢)</option>
              <option value="22">#22 Kshobhini — Kakali Shuddha Ni (1088¢)</option>
            </select>
          </div>
        </div>

        <div class="trainer-action-row">
          <button id="btn-play-compare-seq" class="btn btn-primary" type="button">▶ Play Sequentially (A → B)</button>
          <button id="btn-play-compare-sim" class="btn btn-ghost" type="button">♫ Play Harmony (A + B)</button>
          <button id="btn-stop-compare" class="btn-drone" type="button">■ Stop</button>
          <div id="trainer-diff-readout" class="trainer-readout" aria-live="polite">Interval difference: 22 cents (Pramana Shruti)</div>
        </div>
      </div>

      <div class="shruti-info-grid" style="margin-bottom:28px;">
        <article class="shruti-info-card">
          <h3>How to Use Sequential Playback (A → B)</h3>
          <p>
            When notes are played back-to-back, train your ear to gauge the pitch step. When comparing <strong>#5 Dayavati (90¢)</strong> and <strong>#6 Ranjani (112¢)</strong>, listen for the tiny upward leap of 22 cents — the fundamental Pramana Shruti discovered by Bharata Muni.
          </p>
        </article>

        <article class="shruti-info-card">
          <h3>How to Listen in Harmony (A + B): Acoustic Beats</h3>
          <p>
            When two closely pitched microtones sound together, their waveforms constructively and destructively interfere, producing an audible rhythmic pulsing known as an <strong>acoustic beat</strong>. The closer two shrutis are, the slower the beat frequency becomes.
          </p>
        </article>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti-listening.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">6. Listening &amp; Identification</span>
        </a>
        <a href="shruti-quiz.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">8. Shruti Quiz (Knowledge Check)</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-quiz.html": {
    title: "8. Shruti Quiz — Swaradhyayan",
    subId: "shruti-quiz.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">8. Quiz</span>
      </nav>

      <div class="shruti-section-badge">Section 8 · Knowledge Check</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>8. Shruti Quiz (ज्ञान परीक्षा)</h1>
        <p class="page-sub">Test your understanding of the 22 Shrutis, Sanskrit treatises, historical experiments, and microtonal nuances in ragas.</p>
      </div>

      <div class="quiz-container" style="margin-bottom:28px;">
        <article class="quiz-card" data-correct="1">
          <div class="quiz-question-title">1. In the classical Natya Shastra formula, how many Shrutis belong to Shadja, Madhyama, and Panchama?</div>
          <div class="quiz-options">
            <button class="quiz-opt-btn" data-opt="0" type="button">3 Shrutis each</button>
            <button class="quiz-opt-btn" data-opt="1" type="button">4 Shrutis each (चतुश्चतुश्चतुश्चैव)</button>
            <button class="quiz-opt-btn" data-opt="2" type="button">2 Shrutis each</button>
            <button class="quiz-opt-btn" data-opt="3" type="button">Variable depending on season</button>
          </div>
          <div class="quiz-feedback" aria-live="polite"></div>
        </article>

        <article class="quiz-card" data-correct="2">
          <div class="quiz-question-title">2. What was the pivotal microtonal interval discovered in Bharata Muni's first Sarana experiment?</div>
          <div class="quiz-options">
            <button class="quiz-opt-btn" data-opt="0" type="button">Pythagorean Comma (24¢)</button>
            <button class="quiz-opt-btn" data-opt="1" type="button">Kakali Nishad (1088¢)</button>
            <button class="quiz-opt-btn" data-opt="2" type="button">Pramana Shruti (~22¢ syntonic comma 81/80)</button>
            <button class="quiz-opt-btn" data-opt="3" type="button">Sadharana Gandhar (316¢)</button>
          </div>
          <div class="quiz-feedback" aria-live="polite"></div>
        </article>

        <article class="quiz-card" data-correct="0">
          <div class="quiz-question-title">3. In Raag Darbari Kanada, which note is rendered noticeably lower with a characteristic oscillation (Andolan)?</div>
          <div class="quiz-options">
            <button class="quiz-opt-btn" data-opt="0" type="button">Gandhar (Ga) on Raudri shruti (294¢)</button>
            <button class="quiz-opt-btn" data-opt="1" type="button">Pancham (Pa) on Alapini shruti (702¢)</button>
            <button class="quiz-opt-btn" data-opt="2" type="button">Shuddha Madhyam (Ma)</button>
            <button class="quiz-opt-btn" data-opt="3" type="button">Teevra Madhyam (Ma)</button>
          </div>
          <div class="quiz-feedback" aria-live="polite"></div>
        </article>

        <article class="quiz-card" data-correct="3">
          <div class="quiz-question-title">4. Which 13th-century treatise codified the 22 Sanskrit names and the 5 Jatis (Dipta, Ayata, Karuna, Mridu, Madhya)?</div>
          <div class="quiz-options">
            <button class="quiz-opt-btn" data-opt="0" type="button">Brihaddeshi by Matanga Muni</button>
            <button class="quiz-opt-btn" data-opt="1" type="button">Sangeet Parijat by Ahobala</button>
            <button class="quiz-opt-btn" data-opt="2" type="button">Kramik Pustak Malika by Pt. Bhatkhande</button>
            <button class="quiz-opt-btn" data-opt="3" type="button">Sangita Ratnakara by Sharngadeva</button>
          </div>
          <div class="quiz-feedback" aria-live="polite"></div>
        </article>

        <article class="quiz-card" data-correct="1">
          <div class="quiz-question-title">5. Why does Indian Classical Music preserve Just Intonation ratios instead of 12-Tone Equal Temperament?</div>
          <div class="quiz-options">
            <button class="quiz-opt-btn" data-opt="0" type="button">Because equal temperament is technically illegal under Indian copyright law</button>
            <button class="quiz-opt-btn" data-opt="1" type="button">Because the tonic (Adhara Sa) is fixed, demanding pure harmonic consonance with the drone</button>
            <button class="quiz-opt-btn" data-opt="2" type="button">Because Indian instruments only have twelve strings</button>
            <button class="quiz-opt-btn" data-opt="3" type="button">Because medieval kings forbade key modulation</button>
          </div>
          <div class="quiz-feedback" aria-live="polite"></div>
        </article>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti-practice.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">7. Interactive Practice (Trainer)</span>
        </a>
        <a href="shruti-further-reading.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Next Section →</span>
          <span class="shruti-pager-title">9. Further Reading &amp; Treatises</span>
        </a>
      </nav>
    </div>`
  },

  "shruti-further-reading.html": {
    title: "9. Further Reading & Treatises — Swaradhyayan",
    subId: "shruti-further-reading.html",
    html: `
    <div class="shruti-subpage-container">
      <nav class="shruti-breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="crumb-sep">/</span>
        <a href="shruti.html">Shruti</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">9. Further Reading</span>
      </nav>

      <div class="shruti-section-badge">Section 9 · Treatises &amp; Scholarship</div>
      <div class="page-intro" style="margin-bottom:20px;">
        <h1>9. Further Reading &amp; Classical Treatises</h1>
        <p class="page-sub">Deepen your study of Indian acoustic theory through these essential classical scriptures and authoritative modern research.</p>
      </div>

      <div class="reading-grid" style="margin-bottom:28px;">
        <article class="reading-card">
          <h4>Natya Shastra (नाट्यशास्त्र)</h4>
          <div class="reading-author">Bharata Muni · c. 200 BCE – 200 CE</div>
          <p class="reading-desc">Chapters 28 to 33 form the bedrock of Indian musical science, describing the Sarana Chatushtayi experiment, Gramas, Murchhanas, and the classical 4-3-2-4-4-3-2 distribution formula.</p>
        </article>

        <article class="reading-card">
          <h4>Brihaddeshi (बृहद्देशी)</h4>
          <div class="reading-author">Matanga Muni · c. 6th–8th Century</div>
          <p class="reading-desc">The seminal treatise that first explicitly defines the concept of <em>Raga</em> ("that sound which colors the mind") and traces the acoustic genesis of Nada from the naval center to the throat and vocal tract.</p>
        </article>

        <article class="reading-card">
          <h4>Sangita Ratnakara (सङ्गीतरत्नाकर)</h4>
          <div class="reading-author">Sharngadeva · 13th Century</div>
          <p class="reading-desc">The master medieval bridge between ancient and modern music, detailing the 22 named Shrutis, their emotional Jatis (Dipta, Ayata, Karuna, Mridu, Madhya), and harmonic mathematics.</p>
        </article>

        <article class="reading-card">
          <h4>Sangeet Parijat (सङ्गीत पारिजात)</h4>
          <div class="reading-author">Pt. Ahobala · 17th Century</div>
          <p class="reading-desc">A landmark scientific work that was the first in Indian musicology to define the exact physical lengths of vina strings corresponding to each swara and microtone.</p>
        </article>

        <article class="reading-card">
          <h4>Hindustani Sangit Paddhati</h4>
          <div class="reading-author">Pt. Vishnu Narayan Bhatkhande · 1910–1932</div>
          <p class="reading-desc">The monumental four-volume revival connecting historical Sanskrit treatises with living gharana performance practice, defining the modern 10-thaat classification framework.</p>
        </article>

        <article class="reading-card">
          <h4>Music and the 22 Shrutis</h4>
          <div class="reading-author">Alain Daniélou &amp; Dr. Lalmani Misra</div>
          <p class="reading-desc">Detailed mathematical and acoustic analyses of shruti ratios, cent values, harmonic fifths/thirds, and their psycho-acoustic impact on human consciousness.</p>
        </article>
      </div>

      <div class="shruti-callout-box">
        <div class="shruti-callout-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/></svg>
          Recommended Reading Sequence
        </div>
        <div class="shruti-callout-body">
          For performers: Begin with Pt. Bhatkhande's commentary on practical raga intonation. For musicologists: Read Chapter 28 of the Natya Shastra followed by the Svaragatadhyaya of Sangita Ratnakara to understand the evolution of Gramas into the fixed Adhara Sa paradigm.
        </div>
      </div>

      <nav class="shruti-pager" aria-label="Page navigation">
        <a href="shruti-quiz.html" class="shruti-pager-card">
          <span class="shruti-pager-label">← Previous Section</span>
          <span class="shruti-pager-title">8. Shruti Quiz (Knowledge Check)</span>
        </a>
        <a href="shruti.html" class="shruti-pager-card next">
          <span class="shruti-pager-label">Return to Start ↺</span>
          <span class="shruti-pager-title">1. Introduction to Shruti</span>
        </a>
      </nav>
    </div>`
  }
};
