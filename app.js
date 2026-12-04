(() => {
  'use strict';

  const STORAGE_KEY = 'ut_v5_state';
  const START_DATE = { y: 2026, m: 12, d: 1 }; // Anchor Day 0 = Dec 1, 2026 (runs perpetually past Day 13!)

  const PRESETS = {
    brand_new: { m: 0.10, s: 0.08, d: 0.60, u: 0.95, lr: 1 },
    in_class:  { m: 0.35, s: 0.22, d: 0.50, u: 0.75, lr: 2 },
    shaky:     { m: 0.45, s: 0.18, d: 0.65, u: 0.90, lr: 1 },
    refresh:   { m: 0.72, s: 0.52, d: 0.30, u: 0.40, lr: 3 }
  };

  const RANKS = [
    [0, 'Starter'], [250, 'Builder'], [700, 'Locked In'], [1500, 'Scholar'],
    [2800, 'Distinction'], [4800, 'A* Contender'], [7500, 'Master'], [12000, 'Grandmaster']
  ];

  // Strictly curated textbook/exam diagrams only (shown answer-side-only on cards where the visual genuinely teaches!)
  const MEDIA_META = {
    flower:         { src: 'assets/flower.jpg',         cap: 'Insect-Pollinated Flower' },
    placenta:       { src: 'assets/placenta.jpg',       cap: 'Placental Exchange' },
    meiosis:        { src: 'assets/meiosis.jpg',        cap: 'Meiosis: 2n → 4 Haploid Gametes' },
    leaf_section:   { src: 'assets/leaf_section.png',   cap: 'Dicot Leaf Cross-Section' },
    distillation:   { src: 'assets/distillation.jpg',   cap: 'Fractional Distillation of Petroleum' },
    chromatography: { src: 'assets/chromatography.jpg', cap: 'Paper Chromatography & Rf' },
    energy_profile: { src: 'assets/energy_profile.png', cap: 'Reaction Pathway: Ea, ΔH & Catalyst' },
    wave_graph:     { src: 'assets/wave_graph.png',     cap: 'Displacement–Distance Wave Graph' },
    refraction:     { src: 'assets/refraction.png',     cap: "Refraction & Snell's Law" },
    lens_ray:       { src: 'assets/lens_ray.png',       cap: 'Converging Lens Ray Diagram (Real Image)' },
    motor:          { src: 'assets/motor.jpg',          cap: 'DC Motor & Split-Ring Commutator' },
    fleming:        { src: 'assets/fleming.jpg',        cap: "Fleming's Left-Hand Rule" },
    transformer:    { src: 'assets/transformer.jpg',    cap: 'Step-Up Transformer' }
  };

  // Complete Finals + AP World Unit 1 Dec 31 Long-Term Memory Baseline Rollout
  const SCHEDULE_DAYS = [
    { day: 0,  date: 'Dec 1',  label: 'Chem Ch 11 (Organic) + Bio Ch 16 + Phys Ch 4 + 1 Arabic + 1 Eng' },
    { day: 1,  date: 'Dec 2',  label: 'Chem Ch 4 (Electrochem) & 6.4 (Redox) + CS Ch 1, 7–8 + 1 Arabic' },
    { day: 2,  date: 'Dec 3',  label: 'Chem 7.1–7.2 (Acids/Bases/Oxides) + 1 Arabic + 1 Eng + Reviews' },
    { day: 3,  date: 'Dec 4 (Fri)', label: 'This Week Weak-Spot Focus: Chem 12.5, 7.3, 5 (Energetics), 4, 6.4, 11 + Bio Ch 1–2 + Phys Ch 1–2 & 4 + 4 AP World U1 + 1 Arabic' },
    { day: 4,  date: 'Dec 5 (Sat)', label: 'This Week Full Coverage: Chem weak spots review + Bio Ch 3–6 + Phys Ch 3 (completes Phys Ch 1–4!) + 4 AP World U1 + 1 Arabic + 1 Eng' },
    { day: 5,  date: 'Dec 6 (Sun)', label: 'Weekend Consolidation: Chem (4, 5, 6.4, 7, 11, 12.5) + Bio (1–6) + Phys (1–4) review + 4 AP World U1 + 1 Arabic' },
    { day: 6,  date: 'Dec 7',  label: 'Bio Ch 7–8 & Ch 17 + Spaced Reviews (Phys 1–4 & Chem weak spots) + 4 AP World U1 + 1 Arabic' },
    { day: 7,  date: 'Dec 8',  label: 'Solidify Chem Basics: Chem Ch 1 + Day+7 Reviews + 4 AP World U1 + 1 Arabic + 1 Eng' },
    { day: 8,  date: 'Dec 9',  label: 'Solidify Chem Basics: Chem Ch 2 + Bio Ch 9–10 + CS Ch 2–3 + 4 AP World U1 + 1 Arabic' },
    { day: 9,  date: 'Dec 10', label: 'Chem Ch 3 & 6.1–6.3 + 4 AP World U1 + 1 Arabic + 1 Eng' },
    { day: 10, date: 'Dec 11', label: 'Solidify Chem Basics: Chem Ch 8 (Periodic Table) + Bio Ch 11–13 + 4 AP World U1 + 1 Arabic' },
    { day: 11, date: 'Dec 12', label: 'Solidify Chem Basics: Chem Ch 9 (Metals) + CS Ch 4, 9–10 + 4 AP World U1 + 1 Arabic + 1 Eng' },
    { day: 12, date: 'Dec 13', label: 'Chem 12.1–12.4 + Bio Ch 14–15 + 4 AP World U1 + 1 Arabic' },
    { day: 13, date: 'Dec 14', label: 'Bio Ch 18 + Full IGCSE Finals Sweep + 4 AP World U1 + 1 Arabic' },
    { day: 14, date: 'Dec 15–27', label: 'Post-Finals AP World Unit 1 Baseline Ramp: full rollout of Topics 1.1–1.7 (all facts big & small) + spaced reviews.' },
    { day: 27, date: 'Dec 28–31', label: 'AP World Unit 1 Long-Term Memory Lock-In (0 new U1 facts — pure spaced consolidation ready for Jan 1!).' }
  ];

  // Dynamic Computational Generators (randomized numbers every rep)
  const PROCEDURAL_GENS = [
    () => {
      const vp = [12, 24, 50, 100, 120, 240][randInt(0, 5)];
      const np = [50, 100, 200, 400][randInt(0, 3)];
      const mult = [2, 3, 4, 5, 0.5][randInt(0, 4)];
      const ns = Math.round(np * mult);
      const vs = +(vp * ns / np).toFixed(1);
      const wrongs = [+(vp * np / ns).toFixed(1), +(vs * 2).toFixed(1), +(vs / 2).toFixed(1)].filter(x => x !== vs);
      return makeProc('Phys 0625 · Calc', '4.5', `A transformer has Vp = ${vp} V, Np = ${np} turns, and Ns = ${ns} turns. Calculate Vs.`, `${vs} V`, wrongs.map(x => `${x} V`), `Vs = Vp × (Ns / Np) = ${vp} × (${ns} / ${np}) = ${vs} V.`);
    },
    () => {
      const r = [4, 5, 6, 8, 10, 12][randInt(0, 5)];
      const i = [0.5, 1.5, 2, 2.5, 3][randInt(0, 4)];
      const p = +(i * i * r).toFixed(1);
      return makeProc('Phys 0625 · Calc', '4.2', `A ${r} Ω resistor carries a current of ${i} A. Calculate the power dissipated (P = I²R).`, `${p} W`, [`${+(i * r).toFixed(1)} W`, `${+(r / i).toFixed(1)} W`, `${+(p * 2).toFixed(1)} W`], `P = I²R = (${i})² × ${r} = ${p} W.`);
    },
    () => {
      const i = [0.5, 1.5, 2, 3, 4][randInt(0, 4)];
      const t = [20, 30, 45, 60, 120][randInt(0, 4)];
      const q = +(i * t).toFixed(1);
      return makeProc('Phys 0625 · Calc', '4.2', `A current of ${i} A flows for ${t} s. Calculate the total charge passed (Q = I × t).`, `${q} C`, [`${+(t / i).toFixed(1)} C`, `${+(q / 2).toFixed(1)} C`, `${+(q * 2).toFixed(1)} C`], `Q = I × t = ${i} × ${t} = ${q} C.`);
    },
    () => {
      const y = [8, 10, 12, 16][randInt(0, 3)];
      const x = +(y * [0.25, 0.4, 0.5, 0.75][randInt(0, 3)]).toFixed(1);
      const rf = +(x / y).toFixed(2);
      return makeProc('Chem 0620 · Calc', '12.3', `In chromatography, a spot moves ${x} cm and the solvent front moves ${y} cm. Calculate Rf.`, `${rf}`, [`${+(y / x).toFixed(2)}`, `${+(rf / 2).toFixed(2)}`, `${+((y - x) / y).toFixed(2)}`], `Rf = spot distance ÷ solvent front = ${x} ÷ ${y} = ${rf}.`);
    },
    () => {
      const mr = [40, 56, 100, 44][randInt(0, 3)];
      const n = [0.25, 0.5, 1.5, 2][randInt(0, 3)];
      const m = +(n * mr).toFixed(1);
      return makeProc('Chem 0620 · Calc', '3.3', `Calculate the moles in ${m} g of a substance with Mr = ${mr}.`, `${n} mol`, [`${+(m * mr).toFixed(1)} mol`, `${+(mr / m).toFixed(2)} mol`, `${+(n * 2).toFixed(2)} mol`], `n = mass ÷ Mr = ${m} ÷ ${mr} = ${n} mol.`);
    },
    () => {
      const dec = randInt(19, 240);
      const hex = dec.toString(16).toUpperCase().padStart(2, '0');
      const w1 = ((dec + 16) & 0xFF).toString(16).toUpperCase().padStart(2, '0');
      const w2 = Math.max(1, dec - 1).toString(16).toUpperCase().padStart(2, '0');
      const w3 = (dec ^ 0x0F).toString(16).toUpperCase().padStart(2, '0');
      return makeProc('CS 0478 · Calc', '1.1', `Convert denary ${dec} to 2-digit hexadecimal.`, hex, [w1, w2, w3], `${dec} ÷ 16 = ${Math.floor(dec / 16)} remainder ${dec % 16} → ${hex}.`);
    },
    () => {
      const kib = [2, 3, 4, 5, 8][randInt(0, 4)];
      const bytes = kib * 1024;
      return makeProc('CS 0478 · Calc', '1.3', `Using CIE IEC binary units, how many bytes are in ${kib} KiB?`, `${bytes} bytes`, [`${kib * 1000} bytes`, `${kib * 512} bytes`, `${kib * 2048} bytes`], `1 KiB = 1024 bytes, so ${kib} × 1024 = ${bytes} bytes.`);
    }
  ];

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function makeProc(subj, sub, q, ans, wrongs, why) {
    const opts = [ans];
    for (const w of wrongs) if (!opts.includes(w)) opts.push(w);
    while (opts.length < 4) opts.push(`${randInt(1, 99)}`);
    const shuffled = shuffleArray(opts.slice(0, 4));
    return {
      id: '__proc_' + Date.now() + '_' + randInt(10, 99),
      isProc: true, subj, tag: 'proc', sub,
      mcq: { q, opts: shuffled, ans: shuffled.indexOf(ans), why }
    };
  }

  // === STATE & STORAGE ===
  function defaultState() {
    return {
      v: 5,
      dayKey: '',
      activeDay: 0,      // Uncapped! Dec 1 = 0, Dec 14 = 13, Dec 15 = 14, Jan 1 = 31...
      doneRound: 1,
      dailyPace: 25,     // Balanced default pace (adjustable 15..100 or All Due for full-force weekend sprints!)
      extraNewToday: 0,  // Incremented by "+ Load 15 More"
      todayQueueIds: [], // Stable locked list of concept IDs for today's session
      seenTodayIds: [],  // Tracks concepts seen during today's session/round for the Seen → Done dual slider!
      drillIds: null,    // Temporary drill subset (Weakest 15 / Topic Drill)
      drillDoneIds: [],  // Isolated drill completion (never corrupts real FSRS cs.dn / cs.dd!)
      drillSeenIds: [],  // Isolated drill seen-progress
      drillLabel: '',
      combo: 0,
      bestCombo: 0,
      repsToday: 0,
      okToday: 0,
      totalRecallMs: 0,  // Intrinsic speed tracking (median/avg recall speed)
      recallSamples: 0,
      xpTotal: 0,
      xpToday: 0,
      dayStreak: 0,
      bestDayStreak: 0,
      lastStudiedKey: '',
      activityLog: {},   // { "2026-12-01": 42, ... } — synced heatmap!
      currentCardId: null,
      addedSubs: {},     // { "Chem 0620|Ch 12: ...": "brand_new" }
      pausedSubs: {},    // { "Bio 0610|Ch 1: ...": true } — archive/pause finished exams forever!
      dayCompleted: {},
      redemptionQueue: [], // Metcalfe Hypercorrection 3–5 card lag re-queue: [{ id, at }]
      soundOn: true,       // Optional synthesized tactile micro-audio (Web Audio API)
      cards: {},         // { [id]: { su, fa, r, lr, s, d, m, u, dn, dd, t } } (dd = next dueDay index!)
      customCards: [],
      updatedAt: Date.now()
    };
  }

  let state = defaultState();
  let allCards = [];
  let cardById = new Map();
  let currentCard = null;
  let lastShownCard = null;
  let lastCardWasHard = false;
  let currentMode = 'fc';
  let revealed = false;
  let cardShownAt = 0;
  let lastRecallMs = 0;
  let mcqOrder = [0, 1, 2, 3];
  let selectedPreset = 'brand_new';
  let undoStack = [];
  const MAX_UNDO = 25;

  // === STUDIO-GRADE ACOUSTIC KALIMBA & CARDSTOCK AUDIO ENGINE (0 KB external files, warm low-pass master) ===
  let audioCtx = null;
  let masterBus = null;
  let noiseBuf = null;

  function getAudioBus() {
    if (!state.soundOn) return null;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    try {
      if (!audioCtx) {
        audioCtx = new AC();
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3200;
        lp.Q.value = 0.6;
        const mg = audioCtx.createGain();
        mg.gain.value = 0.9;
        lp.connect(mg);
        mg.connect(audioCtx.destination);
        masterBus = lp;
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return { ctx: audioCtx, out: masterBus };
    } catch { return null; }
  }

  function playKalimba(freq, dur, vol, delay) {
    const bus = getAudioBus();
    if (!bus) return;
    try {
      const { ctx, out } = bus;
      const now = ctx.currentTime + (delay || 0);
      const v = vol || 0.055;

      // Fundamental warm body
      const o1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      o1.type = 'sine';
      o1.frequency.setValueAtTime(freq, now);
      g1.gain.setValueAtTime(0.0001, now);
      g1.gain.linearRampToValueAtTime(v, now + 0.006);
      g1.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o1.connect(g1); g1.connect(out);
      o1.start(now); o1.stop(now + dur + 0.02);

      // Soft 2nd harmonic woody warmth (decays faster)
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(v * 0.18, now + 0.004);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.45);
      o2.connect(g2); g2.connect(out);
      o2.start(now); o2.stop(now + dur * 0.5);

      // Subtle 3rd harmonic pluck attack transient
      const o3 = ctx.createOscillator();
      const g3 = ctx.createGain();
      o3.type = 'sine';
      o3.frequency.setValueAtTime(freq * 3, now);
      g3.gain.setValueAtTime(0.0001, now);
      g3.gain.linearRampToValueAtTime(v * 0.06, now + 0.002);
      g3.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      o3.connect(g3); g3.connect(out);
      o3.start(now); o3.stop(now + 0.045);
    } catch {}
  }

  function playCardBrush() {
    const bus = getAudioBus();
    if (!bus) return;
    try {
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      if (!noiseBuf) {
        const len = Math.floor(ctx.sampleRate * 0.04);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, now);
      bp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.032, now + 0.005);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);
      src.connect(bp); bp.connect(ng); ng.connect(out);
      src.start(now);
    } catch {}
  }

  function playWoodKnock(startFreq, endFreq, dur, vol, delay) {
    const bus = getAudioBus();
    if (!bus) return;
    try {
      const { ctx, out } = bus;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      lp.type = 'lowpass';
      lp.frequency.value = 650;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol || 0.042, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(lp); lp.connect(g); g.connect(out);
      osc.start(now); osc.stop(now + dur + 0.015);
    } catch {}
  }

  const SoundFX = {
    flip() {
      playCardBrush();
      playWoodKnock(270, 195, 0.038, 0.024, 0);
    },
    good(combo) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
      const c = Math.max(1, combo || 1);
      const idx = Math.min(scale.length - 1, (c - 1) % scale.length);
      const f = scale[idx];
      playKalimba(f, 0.19, 0.055, 0);
      // Shimmering fifth accent on milestone combos (x5, x10, x15...)
      if (c >= 5 && c % 5 === 0) {
        playKalimba(f * 1.498, 0.24, 0.038, 0.048);
      }
    },
    lock() {
      // Warm major-7th chord bloom when a concept locks in
      playKalimba(659.25, 0.22, 0.052, 0);
      playKalimba(830.61, 0.22, 0.040, 0.055);
      playKalimba(987.77, 0.30, 0.054, 0.11);
    },
    miss() {
      // Soft, non-punishing muted wooden double-tap
      playWoodKnock(205, 150, 0.065, 0.040, 0);
      playWoodKnock(165, 128, 0.075, 0.032, 0.055);
    },
    undo() {
      playKalimba(392.0, 0.09, 0.032, 0);
      playKalimba(523.25, 0.11, 0.034, 0.04);
    },
    done() {
      // Serene Peak-End ascending major-9th resolve
      [523.25, 659.25, 783.99, 987.77, 1174.66, 1046.5].forEach((f, i) => {
        playKalimba(f, i === 5 ? 0.45 : 0.22, 0.048, i * 0.068);
      });
    }
  };

  function haptic(pattern) {
    try { if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(pattern); } catch {}
  }

  function stripHtmlLen(html) {
    return String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().length;
  }

  // Defensive HTML sanitizer: preserves intended formatting tags (<br>, <b>, <i>, <sub>, <sup>, <code>, <em>, <strong>, <span>)
  // while escaping any raw angle-bracket placeholders like <condition> or <table_name> so nothing ever vanishes!
  function safeCardHtml(html) {
    return String(html || '').replace(/<(?!(?:br\s*\/?>|\/?(?:b|i|sub|sup|code|em|strong|span|div|ul|li|p)\b))([a-zA-Z][^>]*)>/g, '&lt;$1&gt;');
  }

  // Sweller's Chunking: format dense numbered points ("1) ... 2) ... 3) ...") into clean scannable rows
  function formatAnswerHtml(html) {
    const s = safeCardHtml(html);
    if (stripHtmlLen(s) < 170) return s;
    const parts = s.split(/(?=(?:^|\s)\d+\)\s)/).map(p => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return `<div class="ans-points">${parts.map(p => `<div class="ans-pt">${p}</div>`).join('')}</div>`;
    }
    return s;
  }

  function updateSoundBtn() {
    const btn = document.getElementById('soundBtn');
    if (!btn) return;
    btn.textContent = state.soundOn ? '🔊' : '🔇';
    btn.classList.toggle('is-muted', !state.soundOn);
    btn.title = state.soundOn ? 'Sound on (V to mute)' : 'Sound muted (V to unmute)';
  }

  function safeLoad() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('ut_v4_state');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state = Object.assign(defaultState(), parsed);
          state.cards = state.cards || {};
          state.addedSubs = state.addedSubs || {};
          state.pausedSubs = state.pausedSubs || {};
          state.activityLog = state.activityLog || {};
          state.dayCompleted = state.dayCompleted || {};
          state.customCards = Array.isArray(state.customCards) ? state.customCards : [];
          state.todayQueueIds = Array.isArray(state.todayQueueIds) ? state.todayQueueIds : [];
          state.seenTodayIds = Array.isArray(state.seenTodayIds) ? state.seenTodayIds : [];
          state.drillDoneIds = Array.isArray(state.drillDoneIds) ? state.drillDoneIds : [];
          state.drillSeenIds = Array.isArray(state.drillSeenIds) ? state.drillSeenIds : [];
          state.redemptionQueue = Array.isArray(state.redemptionQueue) ? state.redemptionQueue : [];
          if (state.dailyPace === 30 || state.dailyPace === 18) state.dailyPace = 25; // Map legacy defaults cleanly to 25/day pill
          if (typeof state.soundOn !== 'boolean') state.soundOn = true;
        }
      }
    } catch (e) { console.warn('Load skipped:', e); }
  }

  function safeSave() {
    state.updatedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { console.warn('Save failed:', e); }
  }

  function rebuildDeck() {
    const map = new Map();
    for (const c of (window.TRAINER_DECK || [])) map.set(c.id, c);
    for (const c of (state.customCards || [])) map.set(c.id, c);
    allCards = Array.from(map.values());
    cardById = map;
  }

  // === PERPETUAL DATE & 8:30 AM / 1:00 AM ROLLOVER (NO FINALS CAP!) ===
  function getCalendarDayIndex(dateObj) {
    const start = new Date(START_DATE.y, START_DATE.m - 1, START_DATE.d);
    const cur = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    return Math.max(0, Math.floor((cur - start) / 86400000)); // Uncapped forever!
  }

  function formatDateKey(dateObj) {
    return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
  }

  function formatShortDate(dateObj) {
    return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function parseDateKey(key) {
    const [y, m, d] = (key || '').split('-').map(Number);
    return (y && m && d) ? new Date(y, m - 1, d) : new Date();
  }

  function resolveTodaySchedule() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yestKey = formatDateKey(yest);
    const hasProgress = Object.keys(state.cards).length > 0;
    const prevDone = !!state.dayCompleted[yestKey] || !hasProgress;

    let effectiveDate = now;
    if (mins < 60) effectiveDate = yest;
    else if (mins < 510) effectiveDate = prevDone ? now : yest;

    const effKey = formatDateKey(effectiveDate);
    const effIdx = getCalendarDayIndex(effectiveDate);

    if (state.dayKey !== effKey) {
      const prevIdx = state.activeDay || 0;
      const daysElapsed = Math.max(1, effIdx - prevIdx);
      state.dayKey = effKey;
      state.activeDay = effIdx;
      state.doneRound = 1;
      state.repsToday = 0;
      state.okToday = 0;
      state.totalRecallMs = 0;
      state.recallSamples = 0;
      state.xpToday = 0;
      state.extraNewToday = 0;
      state.combo = 0;
      state.currentCardId = null;
      state.drillIds = null;
      state.drillDoneIds = [];
      state.drillSeenIds = [];
      state.drillLabel = '';
      state.todayQueueIds = [];
      state.seenTodayIds = [];
      state.redemptionQueue = [];

      // Real multi-day FSRS decay: reopen cards whose dueDay <= today
      for (const id of Object.keys(state.cards)) {
        const cs = state.cards[id];
        const due = typeof cs.dd === 'number' ? cs.dd : effIdx;
        if (due <= effIdx) {
          cs.dn = false;
          cs.r = (cs.r || 0) + Math.min(12, daysElapsed * 3);
        }
      }
      safeSave();
    } else {
      state.activeDay = effIdx;
    }

    ensureTodayQueue();
  }

  function chapterKey(card) {
    return `${card.subj}|${card.ch || card.sub}`;
  }
  function subtopicKey(card) {
    return `${card.subj}|${card.ch || card.sub}|${card.sub}`;
  }
  function cardKey(card) {
    return `card:${card.id}`;
  }

  function isPaused(card) {
    return !!(
      state.pausedSubs[cardKey(card)] ||
      state.pausedSubs[subtopicKey(card)] ||
      state.pausedSubs[chapterKey(card)] ||
      state.pausedSubs[`${card.subj}|ALL`]
    );
  }

  function getAddedPreset(card) {
    return (
      state.addedSubs[cardKey(card)] ||
      state.addedSubs[subtopicKey(card)] ||
      state.addedSubs[chapterKey(card)] ||
      state.addedSubs[`${card.subj}|ALL`] ||
      null
    );
  }

  function isExplicitlyAdded(card) {
    return !!getAddedPreset(card);
  }

  function ensureCardState(card) {
    if (!state.cards[card.id]) {
      const presetKey = getAddedPreset(card);
      const p = presetKey ? PRESETS[presetKey] : null;
      const init = card.init || {};
      const isArab = card.tag === 'arab';
      state.cards[card.id] = {
        su: 0, fa: 0, r: 6,
        lr: p ? p.lr : (init.lr ?? 2),
        s:  p ? p.s  : (init.s  ?? (isArab ? 0.18 : 0.25)),
        d:  p ? p.d  : (init.d  ?? (isArab ? 0.55 : 0.45)),
        m:  p ? p.m  : (init.m  ?? (isArab ? 0.20 : 0.25)),
        u:  p ? p.u  : (init.u  ?? 0.70),
        ema: p ? p.m : (init.m  ?? 0.45), // Exponential Moving Average momentum (0..1)
        st: 0,                            // Consecutive-correct streak (misclick shield!)
        dn: false,
        dd: state.activeDay,
        t: 0
      };
    } else {
      const cs = state.cards[card.id];
      if (typeof cs.ema !== 'number') cs.ema = clamp(cs.m || 0.45, 0.15, 0.85);
      if (typeof cs.st !== 'number') cs.st = (cs.fa === 0 && cs.su >= 2) ? Math.floor(cs.su) : 0;
    }
    return state.cards[card.id];
  }

  function getLangCaps() {
    const day = state.activeDay || 0;
    const dow = day % 7;
    return {
      maxArab: 1, // Ultra-light 1 new Paper 2 Arabic word/day (prevents root interference)
      maxEng: (dow === 0 || dow === 2 || dow === 4) ? 1 : 0, // 3x/week high-utility English vocab
      maxMath: (day >= 15 && day % 4 === 0) ? 1 : 0, // Ultra-low concentration Math Facts: 0 during Finals, max 1 every 4 days after!
      // During IGCSE Finals (Dec 4–14, Days 3–13): gentle 4 fast AP World U1 facts/day so Finals grades stay #1!
      // Post-Finals (Dec 15–31, Day 14+): uncapped ramp so all Unit 1 facts lock into long-term memory by Dec 31!
      maxApwh: day <= 13 ? 4 : 999
    };
  }

  function computeNewBudget(dueCount) {
    const pace = state.dailyPace || 25;
    if (pace >= 999) return 9999;
    const base = pace + (state.extraNewToday || 0);
    // Gentle scaling when overdue reviews exist, without blocking full-force weekend catch-up sprints!
    const throttle = pace >= 60 ? 0.25 : 0.40;
    return Math.max(8, base - Math.floor(dueCount * throttle));
  }

  // Non-destructive queue reconciliation: preserves 100% of touched/answered cards & progress,
  // while pruning orphaned IDs, excess unseen language cards, or untouched overflow beyond daily pace!
  function reconcileTodayQueue() {
    if (!Array.isArray(state.todayQueueIds) || !state.todayQueueIds.length) return;
    const { maxArab, maxEng, maxMath, maxApwh } = getLangCaps();

    let touchedDueCount = 0;
    for (const id of state.todayQueueIds) {
      const cs = state.cards[id];
      if (cs && (cs.su > 0 || cs.fa > 0 || cs.t > 0) && !cs.dn) touchedDueCount++;
    }
    const maxUnseen = computeNewBudget(touchedDueCount);

    let unseenArab = 0, unseenEng = 0, unseenMath = 0, unseenApwh = 0, unseenTotal = 0;
    let changed = false;
    const kept = [];

    for (const id of state.todayQueueIds) {
      const card = cardById.get(id);
      if (!card) { changed = true; continue; }
      const cs = state.cards[id];
      const touched = cs && (cs.su > 0 || cs.fa > 0 || cs.t > 0 || cs.dn);
      if (touched || isExplicitlyAdded(card)) {
        kept.push(id);
        continue;
      }
      // If a schedule update shifted an untouched card to a future week (e.g., Chem basics next week), prune it cleanly!
      if ((card.day ?? 0) > state.activeDay) { changed = true; continue; }
      if (unseenTotal >= maxUnseen) { changed = true; continue; }
      if (card.tag === 'arab') {
        if (unseenArab < maxArab) { kept.push(id); unseenArab++; unseenTotal++; }
        else { changed = true; }
      } else if (card.tag === 'eng') {
        if (unseenEng < maxEng) { kept.push(id); unseenEng++; unseenTotal++; }
        else { changed = true; }
      } else if (card.tag === 'math') {
        if (unseenMath < maxMath) { kept.push(id); unseenMath++; unseenTotal++; }
        else { changed = true; }
      } else if (card.tag === 'apwh' && maxApwh < 999) {
        if (unseenApwh < maxApwh) { kept.push(id); unseenApwh++; unseenTotal++; }
        else { changed = true; }
      } else {
        kept.push(id);
        unseenTotal++;
      }
    }

    // Guarantee ANY already-seen due card (even from off-schedule / earlier-studied chapters) gets pulled in for review & mastery!
    const keptSet = new Set(kept);
    let missingDueSeen = false;
    for (const [id, cs] of Object.entries(state.cards || {})) {
      if (keptSet.has(id)) continue;
      if (!cs || cs.dn || !(cs.su > 0 || cs.fa > 0 || cs.t > 0)) continue;
      const card = cardById.get(id);
      if (!card || isPaused(card)) continue;
      const due = typeof cs.dd === 'number' ? cs.dd : state.activeDay;
      if (due <= state.activeDay) { missingDueSeen = true; break; }
    }

    if (changed || missingDueSeen) {
      state.todayQueueIds = kept;
      if (state.currentCardId && !cardById.has(state.currentCardId)) state.currentCardId = null;
      ensureTodayQueue(true);
      safeSave();
    }
  }

  // Build today's queue: weakest overdue reviews first (capped at 20), then fast core concepts with strict language caps!
  function ensureTodayQueue(forceTopUp) {
    if (state.todayQueueIds.length && !forceTopUp) {
      reconcileTodayQueue();
      return;
    }

    const existingSet = new Set(state.todayQueueIds);
    const eligible = allCards.filter(c => {
      if (isPaused(c)) return false;
      if (isExplicitlyAdded(c)) return true;
      const cs = state.cards[c.id];
      if (cs && (cs.su > 0 || cs.fa > 0 || cs.t > 0)) return true; // Never drop already-studied cards from spaced review!
      return (c.day ?? 0) <= state.activeDay;
    });

    // 1) Due previously-seen cards (weak / 1–3 day recovery & missed-day reviews ALWAYS come first, capped at 20 per session!)
    const dueReviews = [];
    const unseenBySubj = new Map();

    for (const c of eligible) {
      if (existingSet.has(c.id)) continue;
      const cs = state.cards[c.id];
      const seen = cs && (cs.su > 0 || cs.fa > 0 || cs.t > 0);
      if (seen) {
        const due = typeof cs.dd === 'number' ? cs.dd : state.activeDay;
        if (!cs.dn && due <= state.activeDay) dueReviews.push(c);
      } else {
        if (!unseenBySubj.has(c.subj)) unseenBySubj.set(c.subj, []);
        unseenBySubj.get(c.subj).push(c);
      }
    }

    // Prioritize weak recently-missed & overdue cards (low EMA / overdue days / higher failures) at top of due reviews
    dueReviews.sort((a, b) => {
      const sa = ensureCardState(a), sb = ensureCardState(b);
      const ovA = Math.max(0, state.activeDay - (typeof sa.dd === 'number' ? sa.dd : state.activeDay));
      const ovB = Math.max(0, state.activeDay - (typeof sb.dd === 'number' ? sb.dd : state.activeDay));
      const wa = scoreCard(sa, 1, a).score + (1 - (sa.ema ?? 0.5)) * 1.4 + (sa.fa > 0 ? 0.6 : 0) + Math.min(2, ovA * 0.25);
      const wb = scoreCard(sb, 1, b).score + (1 - (sb.ema ?? 0.5)) * 1.4 + (sb.fa > 0 ? 0.6 : 0) + Math.min(2, ovB * 0.25);
      return wb - wa;
    });
    const paceVal = state.dailyPace || 25;
    const DUE_CAP = paceVal >= 999 ? 120 : Math.max(20, Math.min(80, Math.round(paceVal * 0.85)));
    const existingDueCount = state.todayQueueIds.filter(id => {
      const cs = state.cards[id];
      return cs && (cs.su > 0 || cs.fa > 0 || cs.t > 0) && !cs.dn;
    }).length;
    const dueSlots = Math.max(0, DUE_CAP - existingDueCount);
    let dueAdded = 0;
    for (const c of dueReviews.slice(0, dueSlots)) {
      if (!existingSet.has(c.id)) { state.todayQueueIds.push(c.id); existingSet.add(c.id); dueAdded++; }
    }

    // 2) Interleave fresh unseen concepts: inversely throttled by due reviews; strict caps on Arabic (1/day) & English (3x/week)
    const totalDueInQueue = existingDueCount + dueAdded;
    const budget = computeNewBudget(totalDueInQueue);
    const isUnseenId = (id) => {
      const cs = state.cards[id];
      return !cs || (cs.su === 0 && cs.fa === 0 && !cs.t);
    };
    // If adding overdue reviews lowered our new-concept budget, gently trim untouched non-explicitly-added overflow!
    if (budget < 999) {
      let seenNewCount = 0;
      state.todayQueueIds = state.todayQueueIds.filter(id => {
        const c = cardById.get(id);
        if (!c) return false;
        if (!isUnseenId(id) || isExplicitlyAdded(c)) return true;
        if (seenNewCount < budget) { seenNewCount++; return true; }
        return false;
      });
    }
    const alreadyNewIds = state.todayQueueIds.filter(id => {
      const c = cardById.get(id);
      return c && !isExplicitlyAdded(c) && isUnseenId(id);
    });
    let remainingBudget = Math.max(0, budget - alreadyNewIds.length);

    let newArabToday = alreadyNewIds.filter(id => (cardById.get(id) || {}).tag === 'arab').length;
    let newEngToday  = alreadyNewIds.filter(id => (cardById.get(id) || {}).tag === 'eng').length;
    let newMathToday = alreadyNewIds.filter(id => (cardById.get(id) || {}).tag === 'math').length;
    let newApwhToday = alreadyNewIds.filter(id => (cardById.get(id) || {}).tag === 'apwh').length;
    const { maxArab: MAX_NEW_ARAB, maxEng: MAX_NEW_ENG, maxMath: MAX_NEW_MATH, maxApwh: MAX_NEW_APWH } = getLangCaps();

    // Order each subject's unseen list: today's rollout day first, then chronological chapter order,
    // with crisp fast-recall foundational cards (<=105 chars) first for smooth flow!
    const promptLen = (c) => stripHtmlLen((c.fc && c.fc.q) || (c.mcq && c.mcq.q) || '');
    for (const [subj, list] of unseenBySubj.entries()) {
      list.sort((a, b) => {
        const aToday = (a.day === state.activeDay) ? 0 : 1;
        const bToday = (b.day === state.activeDay) ? 0 : 1;
        if (aToday !== bToday) return aToday - bToday;
        const dDiff = (a.day ?? 0) - (b.day ?? 0);
        if (dDiff !== 0) return dDiff;
        const aQuick = promptLen(a) <= 105 ? 0 : 1;
        const bQuick = promptLen(b) <= 105 ? 0 : 1;
        return aQuick - bQuick;
      });
    }

    // Core subjects dominate; languages, post-finals Math Facts & Finals-period AP World drip follow strict daily caps
    const coreQueues = [];
    const cappedQueues = [];
    for (const [subj, list] of unseenBySubj.entries()) {
      const tag = list[0] ? list[0].tag : '';
      if (tag === 'arab' || tag === 'eng' || tag === 'math' || (tag === 'apwh' && MAX_NEW_APWH < 999)) cappedQueues.push({ tag, list });
      else coreQueues.push({ tag, list });
    }

    let added = 0;
    // Add strictly capped drips first (1 Arabic, 0-1 English, 0-1 Math post-finals, and during Finals: at most 4 AP World U1 facts/day)
    for (const q of cappedQueues) {
      while (remainingBudget > 0 && q.list.length > 0) {
        if (q.tag === 'arab' && newArabToday >= MAX_NEW_ARAB) break;
        if (q.tag === 'eng'  && newEngToday  >= MAX_NEW_ENG)  break;
        if (q.tag === 'math' && newMathToday >= MAX_NEW_MATH) break;
        if (q.tag === 'apwh' && newApwhToday >= MAX_NEW_APWH) break;
        const pick = q.list.shift();
        if (!existingSet.has(pick.id)) {
          state.todayQueueIds.push(pick.id);
          existingSet.add(pick.id);
          remainingBudget--;
          added++;
          if (q.tag === 'arab') newArabToday++;
          if (q.tag === 'eng')  newEngToday++;
          if (q.tag === 'math') newMathToday++;
          if (q.tag === 'apwh') newApwhToday++;
        }
      }
    }

    // Fill the entire remaining daily budget (>90%) with round-robin Core Subjects (Sciences, Math, CS, History)!
    while (remainingBudget > 0 && coreQueues.some(q => q.list.length > 0)) {
      for (const q of coreQueues) {
        if (remainingBudget <= 0) break;
        if (q.list.length > 0) {
          const pick = q.list.shift();
          if (!existingSet.has(pick.id)) {
            state.todayQueueIds.push(pick.id);
            existingSet.add(pick.id);
            remainingBudget--;
            added++;
          }
        }
      }
    }
    if (added > 0 || dueReviews.length > 0) safeSave();
  }

  function getActiveCards() {
    if (Array.isArray(state.drillIds) && state.drillIds.length) {
      return state.drillIds.map(id => cardById.get(id)).filter(Boolean);
    }
    ensureTodayQueue();
    return state.todayQueueIds.map(id => cardById.get(id)).filter(c => c && !isPaused(c));
  }

  // === MALEK'S SCORE_AND_CHANCE ENGINE + EMA SMOOTHING + ARABIC CURVE + WEAK 1–3d WEIGHTING ===
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }

  function Score_and_Chance(subjectCode, mastery, difficulty, stability, urgency, examUrgency, examTime, success, failures, repsSinceLast, lastRating, ema) {
    // Malek's rating scale inside Score_and_Chance: 4 = Again (hardest), 3 = Hard, 2 = Good, 1 = Easy (easiest)
    const invRating = clamp(5 - (lastRating || 2), 1, 4);
    const TotalRating = Math.pow(invRating / 2, 1.25);
    const HistoryBonusWeight = 2;

    let HoursRemaining = -1;
    if (examTime != null) {
      const Exam_ms = new Date(examTime).getTime();
      HoursRemaining = Math.ceil((Exam_ms - Date.now()) / 3600000);
    }
    const AddedExamUrgency = (HoursRemaining >= 0 && HoursRemaining < 24)
      ? Math.max(Math.pow(1.25, 24 - HoursRemaining), 5) + Math.pow(1.05, 24 - HoursRemaining)
      : 1;

    // Blend mastery with EMA momentum so lucky guesses don't mask weak cards and misclicks don't panic-spike strong cards
    const smoothEma = typeof ema === 'number' ? ema : clamp(mastery, 0.15, 0.85);
    const effMastery = clamp(0.60 * mastery + 0.40 * smoothEma, 0.05, 0.99);

    const MasteryRating = clamp(Math.pow(1.01 - effMastery, 1.25), 0.05, 2);
    const StabilityRating = clamp(Math.pow(1.1 - stability, 2), 0.05, 2);
    let TotalUrgency = Math.max(0.15, urgency * 3) * Math.max(0.5, (examUrgency || 2) / 3) * MasteryRating + Math.pow(StabilityRating, 4);

    // Core IGCSE Finals subjects stay #1 priority during Finals (Days 0-13); AP World stays light during Finals and ramps up Dec 15-31; Math Facts ultra-light!
    const apwhWeight = (state.activeDay || 0) <= 13 ? 0.78 : 1.05;
    const subjWeight = subjectCode === 'eng' ? 0.68
      : subjectCode === 'math' ? 0.65
      : subjectCode === 'arab' ? 0.82
      : subjectCode === 'apwh' ? apwhWeight
      : 1.0;
    // Boost weak / low-EMA cards so they resurface quickly across the next 1–3 days
    const weakBoost = smoothEma < 0.55 ? 1.28 : (smoothEma < 0.70 ? 1.12 : 1.0);

    const Struggle = failures;
    const Importance = clamp((urgency * 3) * MasteryRating * StabilityRating * (1 - difficulty) * TotalRating, 0.5, 2);
    const Solid = (Math.pow(StabilityRating, 1.5) + Math.min(success / 3, 3)) / (Math.max(1, failures) * TotalRating);
    const HighestFactor = Math.max(MasteryRating, StabilityRating, TotalUrgency, examUrgency || 2, AddedExamUrgency, urgency * 3, Importance, Solid, repsSinceLast / 5);
    const Score = clamp((Importance * TotalUrgency + (MasteryRating * Struggle / 3) * Math.pow(HighestFactor, 2)) * weakBoost, 0, 3);
    let Chance = Score * ((repsSinceLast + 1) * Math.max(Math.min(failures, 2), 0.2)) / (Solid + Math.min(success, 3)) * Math.pow(1.1, Math.min(20, repsSinceLast));
    Chance = (Math.pow(Math.max(0.0001, Chance), 1 / 3.5) - 0.1) * subjWeight;
    Chance += AddedExamUrgency / 5;
    return { score: Score, chance: Math.max(0.05, Chance) };
  }

  function isDrillMode() {
    return Array.isArray(state.drillIds) && state.drillIds.length > 0;
  }

  // Authoritative session-completion check:
  // - In normal study, checks cs.dn directly (so reopened due reviews NEVER ghost-auto-complete before you review them!)
  // - In temporary drills, checks isolated state.drillDoneIds (so drilling never mutates real FSRS cs.dn / cs.dd!)
  function isCardDoneInSession(card) {
    if (!card || card.isProc) return false;
    if (isDrillMode()) return Array.isArray(state.drillDoneIds) && state.drillDoneIds.includes(card.id);
    const cs = state.cards[card.id];
    return !!(cs && cs.dn);
  }

  function isCardSeenInSession(card) {
    if (!card || card.isProc) return false;
    if (isCardDoneInSession(card)) return true;
    const arr = isDrillMode() ? state.drillSeenIds : state.seenTodayIds;
    return Array.isArray(arr) && arr.includes(card.id);
  }

  function scoreCard(cs, round, card) {
    const tag = card ? card.tag : '';
    const { score, chance } = Score_and_Chance(tag, cs.m, cs.d, cs.s, cs.u, 2, null, cs.su, cs.fa, cs.r || 0, cs.lr || 2, cs.ema);
    const roundTight = Math.max(0.55, 1 - (round - 1) * 0.16);
    const minSu = (tag === 'arab' ? 2.2 : 2.0) + (round - 1) * 1.2;

    // Require minimum EMA momentum (>= 0.52) so a single lucky guess can't retire a weak card prematurely.
    // NOTE: meetsLock is ONLY evaluated AFTER an actual Good/Easy answer inside applyRating()!
    const emaOk = (typeof cs.ema !== 'number') || cs.ema >= 0.52 || cs.su >= 4;
    const meetsLock = (
      emaOk && cs.su >= minSu && (
        chance < (0.30 * roundTight) ||
        (cs.su > 5 && score < 1) ||
        (cs.su * (1 / Math.max(score, 0.1)) > (5 / roundTight)) ||
        (cs.su * (1 / Math.max(chance, 0.05)) > (3 / roundTight)) ||
        (cs.su > 5 && cs.lr === 4)
      )
    );
    return { score, chance, meetsLock, isDone: !!cs.dn };
  }

  function computeNextIntervalDays(cs, card) {
    const isArab = card && card.tag === 'arab';
    const ema = typeof cs.ema === 'number' ? cs.ema : 0.55;

    // Prioritize next 1–3 days for any card with recent struggles or low EMA momentum
    if (cs.fa >= 2 || cs.lr === 1 || ema < 0.45) return 1;
    if (cs.fa === 1 || cs.lr === 2 || ema < 0.62) return cs.s < 0.48 ? 1 : 2;
    if (ema < 0.74) return cs.s < 0.55 ? 2 : 3;

    // Arabic steeper learning curve: slower interval growth (1d → 2d → 4d → 8d → 16d)
    if (isArab) {
      if (cs.s < 0.35) return 1;
      if (cs.s < 0.52) return 2;
      if (cs.s < 0.70) return 4;
      if (cs.s < 0.85) return 8;
      return 16;
    }

    // Core conceptual subjects: 1d → 3d → 7d → 16d → 35d
    if (cs.s < 0.38) return 1;
    if (cs.s < 0.56) return 3;
    if (cs.s < 0.74) return 7;
    if (cs.s < 0.87) return 16;
    return 35;
  }

  // Shared memory transition (EMA smoothing + honest effort grading + streak misclick shield + Arabic curve)
  // Key anti-inflation rule: Good and Easy advance today's session progress at the EXACT same rate so there is
  // zero incentive to click Easy just to "get done with it"; Easy only adjusts long-term stability/difficulty.
  function simulateMemoryStep(src, rating, card) {
    const cs = Object.assign({}, src);
    const isArab = card && card.tag === 'arab';
    const prevEma = typeof cs.ema === 'number' ? cs.ema : clamp(cs.m || 0.45, 0.15, 0.85);
    const prevStreak = cs.st || 0;
    const outcome = rating === 4 ? 1.0 : rating === 3 ? 0.88 : rating === 2 ? 0.58 : 0.0;
    cs.ema = +(0.65 * prevEma + 0.35 * outcome).toFixed(3);

    // Brand-new cards (su === 0) don't get an artificial spacing jump on Rep 1, preventing 1-tap Easy skip!
    const isFirstRep = (cs.su || 0) < 0.5 && !cs.t;
    const spacingBonus = isFirstRep ? 1.0 : (1 + Math.min(1.5, (cs.r || 0) / 3));
    let shielded = false;

    if (rating >= 3) {
      // Lucky-guess protection: dampen single-rep jump if card is weak/unproven
      const luckyDamp = (cs.su < 2 || prevEma < 0.55) ? 0.65 : 1.0;
      const arabPace  = isArab ? 0.78 : 1.0;
      const gainMult  = luckyDamp * arabPace;
      // Same baseSu for Good & Easy so Easy NEVER shortens today's session relative to Good!
      const baseSu    = spacingBonus * (prevEma < 0.50 ? 0.85 : 1.0);

      cs.su = +(cs.su + baseSu).toFixed(2);
      cs.fa = Math.floor((cs.fa || 0) / 2);
      cs.st = prevStreak + 1;
      cs.s  = +Math.min(0.99, cs.s + (rating === 4 ? 0.19 : 0.14) * gainMult * (1 - cs.s * 0.4)).toFixed(3);
      cs.m  = +Math.min(0.99, cs.m + (rating === 4 ? 0.16 : 0.12) * gainMult).toFixed(3);
      cs.d  = +Math.max(0.10, cs.d - (rating === 4 ? 0.07 : 0.04)).toFixed(3);
    } else if (rating === 2) {
      // Hard = honest effortful recall (NOT a failure): gentle forward progress + 1-day reinforcement without punishment!
      cs.su = +(cs.su + 0.55).toFixed(2);
      cs.s  = +clamp(cs.s + 0.02, 0.12, 0.65).toFixed(3);
      cs.m  = +clamp(cs.m + 0.02, 0.15, 0.80).toFixed(3);
      cs.d  = +Math.min(0.95, cs.d + 0.03).toFixed(3);
    } else {
      // Again = forgot: Misclick/streak shield softens 1 slip on established cards; Arabic gets softer decay
      const hasShield = prevStreak >= 3 || (cs.s >= 0.62 && prevEma >= 0.72 && cs.fa === 0);
      cs.fa = (cs.fa || 0) + 1;
      cs.st = 0;

      if (hasShield) {
        shielded = true;
        cs.su = +Math.max(0.5, cs.su * 0.72).toFixed(2);
        cs.s  = +Math.max(0.26, cs.s * 0.80).toFixed(3);
        cs.m  = +Math.max(0.22, cs.m - 0.07).toFixed(3);
        cs.d  = +Math.min(0.95, cs.d + 0.05).toFixed(3);
      } else if (isArab) {
        cs.su = +Math.max(0, cs.su * 0.65).toFixed(2);
        cs.s  = +Math.max(0.08, cs.s * 0.72).toFixed(3);
        cs.m  = +Math.max(0.10, cs.m - 0.10).toFixed(3);
        cs.d  = +Math.min(0.95, cs.d + 0.07).toFixed(3);
      } else {
        cs.su = Math.floor(cs.su / 2);
        cs.s  = +Math.max(0.08, cs.s * 0.55).toFixed(3);
        cs.m  = +Math.max(0.10, cs.m - 0.15).toFixed(3);
        cs.d  = +Math.min(0.95, cs.d + 0.10).toFixed(3);
      }
    }
    cs.lr = rating;
    cs.r = 0;
    return { next: cs, shielded };
  }

  // Calm honesty cues (never dangle "Lock +3d" / "Reset" shortcuts that tempt rating inflation!)
  function previewRatingHint(card, rating) {
    if (rating === 1) return 'Forgot';
    if (rating === 2) return 'Took effort';
    if (rating === 3) return 'Recalled';
    return 'Effortless';
  }

  function recordDailyActivity(xpGain) {
    state.xpTotal = (state.xpTotal || 0) + xpGain;
    state.xpToday = (state.xpToday || 0) + xpGain;
    state.activityLog[state.dayKey] = (state.activityLog[state.dayKey] || 0) + 1;

    if (state.lastStudiedKey !== state.dayKey) {
      const todayD = parseDateKey(state.dayKey);
      const yestD = new Date(todayD.getFullYear(), todayD.getMonth(), todayD.getDate() - 1);
      const yestKey = formatDateKey(yestD);
      state.dayStreak = (state.lastStudiedKey === yestKey) ? (state.dayStreak || 0) + 1 : 1;
      state.bestDayStreak = Math.max(state.bestDayStreak || 0, state.dayStreak);
      state.lastStudiedKey = state.dayKey;
    }
  }

  let whisperTimer = null;
  function showWhisper(text, cls) {
    const el = document.getElementById('hudWhisper');
    if (!el) return;
    el.textContent = text;
    el.className = 'whisper show' + (cls ? ' ' + cls : '');
    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(() => { el.classList.remove('show'); }, 950);
  }

  function updateUndoUI() {
    const n = undoStack.length;
    const btn = document.getElementById('undoBtn');
    const lbl = document.getElementById('undoLabel');
    if (btn) btn.disabled = n === 0;
    if (lbl) lbl.textContent = n > 1 ? `Undo (${n})` : 'Undo';
    const doneUndo = document.getElementById('doneUndoBtn');
    if (doneUndo) doneUndo.disabled = n === 0;
  }

  function saveUndoSnapshot(card, restoreRevealed, incrementedIds) {
    undoStack.push({
      cardId: card.isProc ? null : card.id,
      cardObj: card.isProc ? card : null,
      mode: currentMode,
      restoreRevealed: !!restoreRevealed,
      mcqOrder: mcqOrder.slice(),
      incrementedIds: incrementedIds || [],
      prevCardState: card.isProc ? null : JSON.parse(JSON.stringify(state.cards[card.id] || null)),
      prevRedeem: JSON.parse(JSON.stringify(state.redemptionQueue || [])),
      prevSeenToday: Array.isArray(state.seenTodayIds) ? state.seenTodayIds.slice() : [],
      prevDrillDone: Array.isArray(state.drillDoneIds) ? state.drillDoneIds.slice() : [],
      prevDrillSeen: Array.isArray(state.drillSeenIds) ? state.drillSeenIds.slice() : [],
      meta: {
        combo: state.combo, bestCombo: state.bestCombo,
        repsToday: state.repsToday, okToday: state.okToday,
        totalRecallMs: state.totalRecallMs || 0, recallSamples: state.recallSamples || 0,
        xpTotal: state.xpTotal, xpToday: state.xpToday,
        dayStreak: state.dayStreak, bestDayStreak: state.bestDayStreak,
        lastStudiedKey: state.lastStudiedKey,
        actToday: state.activityLog[state.dayKey] || 0,
        dayCompletedToday: !!state.dayCompleted[state.dayKey],
        currentCardId: state.currentCardId
      }
    });
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    updateUndoUI();
  }

  function performUndo() {
    if (!undoStack.length) return;
    const snap = undoStack.pop();
    if (snap.incrementedIds && snap.incrementedIds.length) {
      for (const id of snap.incrementedIds) {
        if (state.cards[id]) state.cards[id].r = Math.max(0, (state.cards[id].r || 0) - 1);
      }
    }
    if (snap.cardId) {
      if (snap.prevCardState) state.cards[snap.cardId] = snap.prevCardState;
      else delete state.cards[snap.cardId];
    }
    state.redemptionQueue = snap.prevRedeem || [];
    if (Array.isArray(snap.prevSeenToday)) state.seenTodayIds = snap.prevSeenToday;
    if (Array.isArray(snap.prevDrillDone)) state.drillDoneIds = snap.prevDrillDone;
    if (Array.isArray(snap.prevDrillSeen)) state.drillSeenIds = snap.prevDrillSeen;
    state.combo = snap.meta.combo;
    state.bestCombo = snap.meta.bestCombo;
    state.repsToday = snap.meta.repsToday;
    state.okToday = snap.meta.okToday;
    state.totalRecallMs = snap.meta.totalRecallMs;
    state.recallSamples = snap.meta.recallSamples;
    state.xpTotal = snap.meta.xpTotal;
    state.xpToday = snap.meta.xpToday;
    state.dayStreak = snap.meta.dayStreak;
    state.bestDayStreak = snap.meta.bestDayStreak;
    state.lastStudiedKey = snap.meta.lastStudiedKey;
    state.activityLog[state.dayKey] = snap.meta.actToday;
    if (snap.meta.dayCompletedToday) state.dayCompleted[state.dayKey] = true;
    else delete state.dayCompleted[state.dayKey];
    state.currentCardId = snap.cardId;
    safeSave();
    updateUndoUI();
    SoundFX.undo();
    haptic(6);
    showWhisper('Undone', 'is-miss');
    renderStudy(snap.cardId, snap.cardObj, snap.mode, {
      restoreRevealed: snap.restoreRevealed,
      savedMcqOrder: snap.mcqOrder
    });
  }

  function applyRating(card, rating, opts) {
    const restoreRevealed = opts && typeof opts.restoreRevealed === 'boolean'
      ? opts.restoreRevealed
      : (currentMode === 'fc');

    const incrementedIds = [];
    if (!card.isProc) {
      for (const c of getActiveCards()) {
        if (c.id !== card.id && state.cards[c.id]) incrementedIds.push(c.id);
      }
    }
    saveUndoSnapshot(card, restoreRevealed, incrementedIds);

    // No time-to-flip penalties or stopwatch pressure (external factors shouldn't distort memory ratings!)
    if (card.isProc) {
      state.repsToday++;
      if (rating >= 3) {
        state.okToday++; state.combo++; state.bestCombo = Math.max(state.bestCombo, state.combo);
        recordDailyActivity(12);
        SoundFX.good(state.combo); haptic(10);
        showWhisper('+12 XP');
      } else {
        state.combo = 0; recordDailyActivity(8);
        SoundFX.miss(); haptic([16, 22, 16]);
        showWhisper('Retry soon', 'is-miss');
      }
      lastShownCard = card;
      safeSave();
      return;
    }

    const cs = ensureCardState(card);
    for (const id of incrementedIds) {
      state.cards[id].r = (state.cards[id].r || 0) + 1;
    }

    // Check Metcalfe Hypercorrection redemption status
    state.redemptionQueue = state.redemptionQueue || [];
    const wasRedeem = state.redemptionQueue.some(item => item.id === card.id);
    if (wasRedeem) {
      state.redemptionQueue = state.redemptionQueue.filter(item => item.id !== card.id);
    }

    const { next, shielded } = simulateMemoryStep(cs, rating, card);
    Object.assign(cs, next);
    cs.lm = currentMode; // Track last mode so FC ↔ MCQ alternates cleanly for objective verification!

    const inDrill = isDrillMode();
    const activeBefore = getActiveCards();
    const prevSeenCount = activeBefore.filter(c => isCardSeenInSession(c)).length;

    if (inDrill) {
      state.drillSeenIds = Array.isArray(state.drillSeenIds) ? state.drillSeenIds : [];
      state.drillDoneIds = Array.isArray(state.drillDoneIds) ? state.drillDoneIds : [];
      if (!state.drillSeenIds.includes(card.id)) state.drillSeenIds.push(card.id);
    } else {
      state.seenTodayIds = Array.isArray(state.seenTodayIds) ? state.seenTodayIds : [];
      if (!state.seenTodayIds.includes(card.id)) state.seenTodayIds.push(card.id);
    }

    if (rating >= 3) {
      state.okToday++;
      state.combo++;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
    } else if (rating === 2) {
      // Hard is honest effortful recall: keep accuracy & combo intact (no punishment for honesty!)
      state.okToday++;
    } else {
      state.combo = 0;
      const lag = 3 + (state.repsToday % 3);
      state.redemptionQueue.push({ id: card.id, at: state.repsToday + 1 + lag });
    }

    cs.t = Date.now();
    const wasDone = isCardDoneInSession(card);
    // Card ONLY locks after an actual Good/Easy recall that meets lock threshold (never ghost-locks unreviewed cards!)
    const nowLocked = (rating >= 3) && (inDrill
      ? (scoreCard(cs, 1, card).meetsLock || cs.st >= 2)
      : scoreCard(cs, state.doneRound, card).meetsLock);

    const nextDays = computeNextIntervalDays(cs, card);
    if (inDrill) {
      if (nowLocked && !state.drillDoneIds.includes(card.id)) state.drillDoneIds.push(card.id);
      // Strengthen real FSRS schedule too if user nailed it, without breaking existing future due dates
      if (nowLocked && cs.dn) cs.dd = Math.max(cs.dd || state.activeDay, state.activeDay + nextDays);
    } else {
      cs.dn = nowLocked;
      if (cs.dn) cs.dd = state.activeDay + nextDays;
      else cs.dd = state.activeDay;
    }

    const justSawAll = activeBefore.length > 0 && prevSeenCount < activeBefore.length &&
      activeBefore.every(c => isCardSeenInSession(c));

    // Effort-based XP: Easy NEVER pays more than Good; honest Again/Hard earn real credit; Recovery earns a bonus!
    const redeemBonus = (wasRedeem && rating >= 2) ? 7 : 0;
    const baseXp = rating >= 3 ? 10 : (rating === 2 ? 9 : 8);
    const lockBonus = (!wasDone && nowLocked) ? 10 : 0;
    const xp = baseXp + lockBonus + redeemBonus;
    recordDailyActivity(xp);
    state.repsToday++;
    state.currentCardId = null;
    lastShownCard = card;
    const qStr = (currentMode === 'mcq' && card.mcq) ? card.mcq.q : (card.fc ? card.fc.q : '');
    lastCardWasHard = (rating <= 2) || (stripHtmlLen(qStr) > 100);

    // Crisp, clutter-free audiovisual + haptic feedback (rewarding honesty, Seen milestone & recovery)
    if (justSawAll && !nowLocked) {
      SoundFX.good(state.combo + 1); haptic([10, 20, 10]);
      showWhisper(`All ${activeBefore.length} seen · Locking in!`, 'is-lock');
    } else if (!wasDone && nowLocked) {
      SoundFX.lock(); haptic([10, 26, 14]);
      showWhisper(inDrill ? 'Drilled ✓' : `Locked +${nextDays}d ✓`, 'is-lock');
    } else if (wasRedeem && rating >= 2) {
      SoundFX.good(state.combo + 1); haptic(12);
      showWhisper('Learned it ✓');
    } else if (rating >= 3) {
      SoundFX.good(state.combo); haptic(8);
      showWhisper(`+${xp} XP`);
    } else if (rating === 2) {
      SoundFX.flip(); haptic(8);
      showWhisper('Noted · Reinforcing');
    } else {
      SoundFX.miss(); haptic([14, 18]);
      showWhisper(shielded ? 'Buffered · Back soon' : 'Back in 3–5', 'is-miss');
    }

    safeSave();
  }

  function seededRand(seed) {
    let t = (seed + 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function pickNextCard() {
    const active = getActiveCards();
    const pending = active.filter(c => !isCardDoneInSession(c));
    if (!pending.length) return null;

    const pendingById = new Map(pending.map(c => [c.id, c]));

    // 1) Metcalfe Hypercorrection Redemption: bring back missed card after 3–5 reps lag
    if (Array.isArray(state.redemptionQueue) && state.redemptionQueue.length) {
      const dueRedeem = state.redemptionQueue.find(item =>
        item.at <= state.repsToday && pendingById.has(item.id) && (!currentCard || item.id !== currentCard.id)
      );
      if (dueRedeem) return pendingById.get(dueRedeem.id);
    }

    // 2) Procedural calculation every 12 reps (kept light for smooth flow)
    if (state.repsToday > 0 && state.repsToday % 12 === 0 && !isDrillMode()) {
      const gen = PROCEDURAL_GENS[Math.floor(seededRand(state.repsToday * 97 + state.activeDay) * PROCEDURAL_GENS.length)];
      return gen();
    }

    // 3) NATURAL FULL-QUEUE FLOW (NO strict 7-card cage!):
    // Sweep smoothly across all unseen-today concepts so the Seen slider advances constantly,
    // while already-seen cards resurface naturally once spaced (r >= 4) for genuine retrieval!
    const unseenToday = [];
    const seenPending = [];
    for (const c of pending) {
      if (isCardSeenInSession(c)) seenPending.push(c);
      else unseenToday.push(c);
    }

    // Fresh-day crisp opener (quick momentum win)
    if (state.repsToday === 0 && !state.drillIds && unseenToday.length) {
      const crisp = unseenToday.filter(c => {
        const q = (c.mcq ? c.mcq.q : (c.fc ? c.fc.q : ''));
        return stripHtmlLen(q) <= 105;
      });
      if (crisp.length) return crisp[0];
    }

    let working;
    if (unseenToday.length > 0) {
      // Only resurface seen cards that have had genuine spacing (r >= 4); blend ~65% unseen / ~35% spaced reinforcement
      const spacedReady = seenPending.filter(c => (ensureCardState(c).r || 0) >= 4);
      const roll = seededRand(state.repsToday * 7919 + state.activeDay * 131 + state.doneRound * 37);
      working = (spacedReady.length > 0 && roll >= 0.65) ? spacedReady : unseenToday;
    } else {
      // Phase 2 (All cards seen!): work naturally across all remaining cards, avoiding back-to-back repeats
      const spaced = seenPending.filter(c => (ensureCardState(c).r || 0) >= 2);
      working = spaced.length >= 2 ? spaced : seenPending;
    }

    const pool = working.length > 1 && currentCard ? working.filter(c => c.id !== currentCard.id) : working;
    const prev = lastShownCard || currentCard;
    const hasOtherSubj = prev && pool.some(c => c.subj !== prev.subj);
    const hasOtherCh = prev && pool.some(c => (c.ch || c.sub) !== (prev.ch || prev.sub));

    // 4) Score_and_Chance + Bjork Interleaving + Smooth Rhythmic Flow
    const weights = pool.map(c => {
      const cs = ensureCardState(c);
      let w = scoreCard(cs, state.doneRound, c).chance;
      if (prev) {
        if (hasOtherCh && (c.ch || c.sub) === (prev.ch || prev.sub)) w *= 0.35;
        else if (hasOtherSubj && c.subj === prev.subj) w *= 0.65;
      }
      if (lastCardWasHard) {
        const qLen = stripHtmlLen(c.fc ? c.fc.q : (c.mcq ? c.mcq.q : ''));
        if (qLen <= 95 || cs.su >= 1) w *= 1.65;
      }
      return Math.max(0.01, w);
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let r = seededRand(state.repsToday * 31337 + state.activeDay * 101 + state.doneRound * 17) * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  // === CROSS-DEVICE SYNC (FSRS Memory + Mid-Session + Gamification + Heatmap!) ===
  function toBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromBase64Url(str) {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function encodeSyncPayload() {
    const compactCards = {};
    for (const [id, cs] of Object.entries(state.cards)) {
      if (cs.su > 0 || cs.fa > 0 || cs.dn || cs.t > 0) {
        compactCards[id] = [
          cs.su, cs.fa, cs.r, cs.lr, cs.s, cs.d, cs.m, cs.u,
          cs.dn ? 1 : 0, cs.dd ?? state.activeDay, cs.t || 0,
          typeof cs.ema === 'number' ? cs.ema : clamp(cs.m || 0.45, 0.15, 0.85),
          cs.st || 0,
          cs.lm === 'mcq' ? 1 : (cs.lm === 'fc' ? 0 : -1)
        ];
      }
    }
    // Keep last 60 days of activity heatmap so URL stays super compact
    const recentAct = {};
    const keys = Object.keys(state.activityLog || {}).sort().slice(-60);
    for (const k of keys) recentAct[k] = state.activityLog[k];

    const payload = {
      v: 5, dk: state.dayKey, ad: state.activeDay, dr: state.doneRound,
      dp: state.dailyPace, en: state.extraNewToday, tq: state.todayQueueIds, stq: state.seenTodayIds || [],
      co: state.combo, bc: state.bestCombo, rt: state.repsToday, ot: state.okToday,
      xp: state.xpTotal, xt: state.xpToday, ds: state.dayStreak, bds: state.bestDayStreak,
      ls: state.lastStudiedKey, al: recentAct, cc: state.currentCardId,
      as: state.addedSubs, ps: state.pausedSubs, dc: state.dayCompleted,
      c: compactCards, u: Date.now()
    };
    const rawBytes = new TextEncoder().encode(JSON.stringify(payload));
    if (typeof CompressionStream !== 'undefined') {
      try {
        const cs = new CompressionStream('deflate-raw');
        const writer = cs.writable.getWriter();
        writer.write(rawBytes); writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        return 'UT2.' + toBase64Url(new Uint8Array(buf));
      } catch {}
    }
    return 'UT1.' + toBase64Url(rawBytes);
  }

  async function decodeSyncPayload(token) {
    if (!token) return null;
    const isComp = token.startsWith('UT2.');
    const isRaw = token.startsWith('UT1.');
    if (!isComp && !isRaw) return null;
    const bytes = fromBase64Url(token.slice(4));
    let jsonStr;
    if (isComp) {
      if (typeof DecompressionStream === 'undefined') throw new Error('No DecompressionStream');
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes); writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      jsonStr = new TextDecoder().decode(buf);
    } else {
      jsonStr = new TextDecoder().decode(bytes);
    }
    return JSON.parse(jsonStr);
  }

  // Normalize either a compact UT1/UT2 sync payload OR a full .json backup into one clean state shape
  function normalizeIncomingSave(p) {
    if (!p || typeof p !== 'object') return null;
    if (p.c && typeof p.c === 'object' && !p.cards) {
      const cards = {};
      for (const [id, arr] of Object.entries(p.c)) {
        if (!Array.isArray(arr) || arr.length < 8) continue;
        cards[id] = {
          su: arr[0], fa: arr[1], r: arr[2], lr: arr[3],
          s: arr[4], d: arr[5], m: arr[6], u: arr[7], dn: !!arr[8],
          dd: arr.length >= 11 ? arr[9] : (p.ad ?? state.activeDay),
          t:  arr.length >= 11 ? arr[10] : (arr[9] || p.u || Date.now()),
          ema: arr.length >= 12 ? arr[11] : clamp(arr[6] || 0.45, 0.15, 0.85),
          st:  arr.length >= 13 ? arr[12] : (arr[1] === 0 && arr[0] >= 2 ? Math.floor(arr[0]) : 0),
          lm:  arr.length >= 14 ? (arr[13] === 1 ? 'mcq' : arr[13] === 0 ? 'fc' : undefined) : undefined
        };
      }
      return {
        dayKey: p.dk || '', activeDay: typeof p.ad === 'number' ? p.ad : null,
        doneRound: typeof p.dr === 'number' ? p.dr : null,
        dailyPace: typeof p.dp === 'number' ? p.dp : null,
        extraNewToday: typeof p.en === 'number' ? p.en : 0,
        todayQueueIds: Array.isArray(p.tq) ? p.tq : [],
        seenTodayIds: Array.isArray(p.stq) ? p.stq : [],
        combo: typeof p.co === 'number' ? p.co : 0,
        bestCombo: typeof p.bc === 'number' ? p.bc : 0,
        repsToday: typeof p.rt === 'number' ? p.rt : 0,
        okToday: typeof p.ot === 'number' ? p.ot : 0,
        xpTotal: typeof p.xp === 'number' ? p.xp : 0,
        xpToday: typeof p.xt === 'number' ? p.xt : 0,
        dayStreak: typeof p.ds === 'number' ? p.ds : 0,
        bestDayStreak: typeof p.bds === 'number' ? p.bds : 0,
        lastStudiedKey: p.ls || '',
        activityLog: p.al && typeof p.al === 'object' ? p.al : {},
        currentCardId: p.cc || null,
        addedSubs: p.as && typeof p.as === 'object' ? p.as : {},
        pausedSubs: p.ps && typeof p.ps === 'object' ? p.ps : {},
        dayCompleted: p.dc && typeof p.dc === 'object' ? p.dc : {},
        customCards: [],
        cards,
        updatedAt: p.u || Date.now()
      };
    }
    if (p.cards && typeof p.cards === 'object') {
      const cards = {};
      for (const [id, cs] of Object.entries(p.cards)) {
        if (!cs || typeof cs !== 'object') continue;
        cards[id] = Object.assign({
          su: 0, fa: 0, r: 0, lr: 2, s: 0.25, d: 0.45, m: 0.25, u: 0.7, dn: false,
          dd: p.activeDay ?? state.activeDay, t: 0,
          ema: clamp(cs.m || 0.45, 0.15, 0.85),
          st: (cs.fa === 0 && cs.su >= 2) ? Math.floor(cs.su) : 0
        }, cs);
      }
      return {
        dayKey: p.dayKey || '', activeDay: typeof p.activeDay === 'number' ? p.activeDay : null,
        doneRound: typeof p.doneRound === 'number' ? p.doneRound : null,
        dailyPace: typeof p.dailyPace === 'number' ? p.dailyPace : null,
        extraNewToday: typeof p.extraNewToday === 'number' ? p.extraNewToday : 0,
        todayQueueIds: Array.isArray(p.todayQueueIds) ? p.todayQueueIds : [],
        seenTodayIds: Array.isArray(p.seenTodayIds) ? p.seenTodayIds : [],
        combo: typeof p.combo === 'number' ? p.combo : 0,
        bestCombo: typeof p.bestCombo === 'number' ? p.bestCombo : 0,
        repsToday: typeof p.repsToday === 'number' ? p.repsToday : 0,
        okToday: typeof p.okToday === 'number' ? p.okToday : 0,
        xpTotal: typeof p.xpTotal === 'number' ? p.xpTotal : 0,
        xpToday: typeof p.xpToday === 'number' ? p.xpToday : 0,
        dayStreak: typeof p.dayStreak === 'number' ? p.dayStreak : 0,
        bestDayStreak: typeof p.bestDayStreak === 'number' ? p.bestDayStreak : 0,
        lastStudiedKey: p.lastStudiedKey || '',
        activityLog: p.activityLog && typeof p.activityLog === 'object' ? p.activityLog : {},
        currentCardId: p.currentCardId || null,
        addedSubs: p.addedSubs && typeof p.addedSubs === 'object' ? p.addedSubs : {},
        pausedSubs: p.pausedSubs && typeof p.pausedSubs === 'object' ? p.pausedSubs : {},
        dayCompleted: p.dayCompleted && typeof p.dayCompleted === 'object' ? p.dayCompleted : {},
        customCards: Array.isArray(p.customCards) ? p.customCards : [],
        cards,
        updatedAt: p.updatedAt || Date.now()
      };
    }
    return null;
  }

  // Lossless smart merge: never drops progress from either save; newer card timestamps win,
  // touched cards beat untouched cards, heatmaps take per-day max, queues & custom cards union cleanly!
  function mergeSaveIntoState(inc) {
    let addedCards = 0, updatedCards = 0;
    for (const [id, incCs] of Object.entries(inc.cards || {})) {
      const cur = state.cards[id];
      const incTouched = (incCs.su > 0 || incCs.fa > 0 || incCs.t > 0 || incCs.dn);
      if (!cur) {
        if (incTouched) { state.cards[id] = Object.assign({}, incCs); addedCards++; }
        continue;
      }
      const curTouched = (cur.su > 0 || cur.fa > 0 || cur.t > 0 || cur.dn);
      if (!curTouched && incTouched) {
        state.cards[id] = Object.assign({}, incCs);
        updatedCards++;
      } else if (curTouched && incTouched) {
        const curT = cur.t || 0, incT = incCs.t || 0;
        if (incT > curT || (incT === curT && (incCs.su + incCs.fa) > (cur.su + cur.fa))) {
          state.cards[id] = Object.assign({}, incCs);
          updatedCards++;
        }
      }
    }

    const incNewerDay = inc.dayKey && (!state.dayKey || inc.dayKey > state.dayKey);
    const sameDay = inc.dayKey && inc.dayKey === state.dayKey;

    if (incNewerDay) {
      state.dayKey = inc.dayKey;
      if (typeof inc.activeDay === 'number') state.activeDay = inc.activeDay;
      if (typeof inc.doneRound === 'number') state.doneRound = inc.doneRound;
      state.repsToday = inc.repsToday || 0;
      state.okToday = inc.okToday || 0;
      state.xpToday = inc.xpToday || 0;
      state.combo = inc.combo || 0;
      if (inc.todayQueueIds.length) state.todayQueueIds = inc.todayQueueIds.slice();
      state.seenTodayIds = Array.isArray(inc.seenTodayIds) ? inc.seenTodayIds.slice() : [];
      if (inc.currentCardId) state.currentCardId = inc.currentCardId;
    } else if (sameDay || !state.dayKey) {
      if (inc.dayKey) state.dayKey = inc.dayKey;
      if (typeof inc.activeDay === 'number') state.activeDay = Math.max(state.activeDay || 0, inc.activeDay);
      if (typeof inc.doneRound === 'number') state.doneRound = Math.max(state.doneRound || 1, inc.doneRound);
      state.repsToday = Math.max(state.repsToday || 0, inc.repsToday || 0);
      state.okToday = Math.max(state.okToday || 0, inc.okToday || 0);
      state.xpToday = Math.max(state.xpToday || 0, inc.xpToday || 0);
      if ((inc.updatedAt || 0) >= (state.updatedAt || 0)) {
        state.combo = inc.combo || state.combo;
        if (inc.currentCardId) state.currentCardId = inc.currentCardId;
      }
      // Deduplicated union of today's queues & seen-today IDs
      const qSet = new Set(state.todayQueueIds || []);
      for (const id of (inc.todayQueueIds || [])) {
        if (!qSet.has(id)) { state.todayQueueIds.push(id); qSet.add(id); }
      }
      const sSet = new Set(state.seenTodayIds || []);
      for (const id of (inc.seenTodayIds || [])) {
        if (!sSet.has(id)) { state.seenTodayIds.push(id); sSet.add(id); }
      }
    }

    if (typeof inc.dailyPace === 'number' && (inc.updatedAt || 0) >= (state.updatedAt || 0)) {
      state.dailyPace = (inc.dailyPace === 30 || inc.dailyPace === 18) ? 25 : inc.dailyPace;
    }
    state.extraNewToday = Math.max(state.extraNewToday || 0, inc.extraNewToday || 0);
    state.bestCombo = Math.max(state.bestCombo || 0, inc.bestCombo || 0);
    state.xpTotal = Math.max(state.xpTotal || 0, inc.xpTotal || 0);
    state.dayStreak = Math.max(state.dayStreak || 0, inc.dayStreak || 0);
    state.bestDayStreak = Math.max(state.bestDayStreak || 0, inc.bestDayStreak || 0);
    if (inc.lastStudiedKey && (!state.lastStudiedKey || inc.lastStudiedKey > state.lastStudiedKey)) {
      state.lastStudiedKey = inc.lastStudiedKey;
    }
    for (const [k, v] of Object.entries(inc.activityLog || {})) {
      state.activityLog[k] = Math.max(state.activityLog[k] || 0, Number(v) || 0);
    }
    state.addedSubs = Object.assign({}, state.addedSubs, inc.addedSubs || {});
    state.pausedSubs = Object.assign({}, state.pausedSubs, inc.pausedSubs || {});
    state.dayCompleted = Object.assign({}, state.dayCompleted, inc.dayCompleted || {});

    if (Array.isArray(inc.customCards) && inc.customCards.length) {
      const cm = new Map((state.customCards || []).map(c => [c.id, c]));
      for (const c of inc.customCards) if (c && c.id) cm.set(c.id, c);
      state.customCards = Array.from(cm.values());
    }

    const totalStudied = Object.values(state.cards).filter(cs => cs.su > 0 || cs.fa > 0 || cs.t > 0 || cs.dn).length;
    return { addedCards, updatedCards, totalStudied };
  }

  // Parse 1 or MANY pasted saves from text: full URLs (#sync=UT2...), bare UT2/UT1 codes, OR raw JSON backups!
  async function parseSavesFromText(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return [];
    const results = [];

    // 1) Try full JSON first if text starts with '{' or '['
    if (text.startsWith('{') || text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of arr) {
          const norm = normalizeIncomingSave(item);
          if (norm) results.push(norm);
        }
        if (results.length) return results;
      } catch {
        // Support multiple newline-separated JSON saves pasted together!
        for (const line of text.split(/\r?\n/)) {
          const t = line.trim();
          if (!t.startsWith('{')) continue;
          try {
            const norm = normalizeIncomingSave(JSON.parse(t));
            if (norm) results.push(norm);
          } catch {}
        }
      }
    }

    // 2) Extract all UT2./UT1. tokens (works whether wrapped in full https://...#sync= URLs or bare codes, 1 per line or space-separated!)
    const tokens = text.match(/UT[12]\.[A-Za-z0-9_-]+/g) || [];
    const seenTok = new Set();
    for (const tok of tokens) {
      if (seenTok.has(tok)) continue;
      seenTok.add(tok);
      try {
        const dec = await decodeSyncPayload(tok);
        const norm = normalizeIncomingSave(dec);
        if (norm) results.push(norm);
      } catch {}
    }
    return results;
  }

  async function checkIncomingSyncUrl() {
    let token = '';
    const hash = location.hash || '';
    const q = new URLSearchParams(location.search);
    if (hash.includes('sync=')) token = decodeURIComponent(hash.split('sync=')[1].split('&')[0]);
    else if (q.has('sync')) token = q.get('sync');
    if (!token) return false;

    try {
      const p = await decodeSyncPayload(token);
      const norm = normalizeIncomingSave(p);
      if (!norm) return false;
      mergeSaveIntoState(norm);
      rebuildDeck();
      safeSave();
      try { history.replaceState(null, '', location.pathname + (q.has('sync') ? '' : location.search)); } catch {}
      toast('Synced & merged cleanly!');
      return true;
    } catch (e) {
      console.error('Sync decode failed:', e);
      toast('Sync link could not be read.');
      return false;
    }
  }

  async function buildShareUrl() {
    const token = await encodeSyncPayload();
    const base = location.origin === 'null' ? location.href.split('#')[0].split('?')[0] : `${location.origin}${location.pathname}`;
    return `${base}#sync=${token}`;
  }

  async function refreshSyncPreview() {
    const out = document.getElementById('syncLinkOut');
    if (!out) return;
    try { out.value = await buildShareUrl(); } catch {}
  }

  async function copySaveCode() {
    const token = await encodeSyncPayload();
    const out = document.getElementById('syncLinkOut');
    if (out) out.value = token;
    try { await navigator.clipboard.writeText(token); toast('Compact save code copied!'); }
    catch { if (out) { out.focus(); out.select(); } toast('Save code ready in box — tap Copy'); }
  }

  async function shareSyncLink(useNativeShare) {
    const url = await buildShareUrl();
    const out = document.getElementById('syncLinkOut');
    if (out) out.value = url;
    if (useNativeShare && navigator.share) {
      try { await navigator.share({ title: 'Mastery Trainer Sync', url }); toast('Sync link shared!'); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); toast('Sync link copied!'); }
    catch { if (out) { out.focus(); out.select(); } toast('Link ready in box — tap Copy'); }
  }

  // === RANK HELPER ===
  function getRankInfo(xp) {
    let lvl = 1, name = RANKS[0][1], curFloor = 0, nextReq = RANKS[1][0];
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i][0]) {
        lvl = i + 1; name = RANKS[i][1]; curFloor = RANKS[i][0];
        nextReq = RANKS[i + 1] ? RANKS[i + 1][0] : RANKS[i][0] + 5000;
      }
    }
    const pct = Math.min(100, Math.round(((xp - curFloor) / Math.max(1, nextReq - curFloor)) * 100));
    return { lvl, name, pct };
  }

  // === UI RENDERING ===
  const views = {
    start: document.getElementById('startView'),
    study: document.getElementById('studyView'),
    done:  document.getElementById('doneView')
  };

  function showView(name) {
    for (const [k, el] of Object.entries(views)) el.classList.toggle('hidden', k !== name);
  }

  function renderStart() {
    document.body.classList.remove('wide-media');
    const dObj = parseDateKey(state.dayKey);
    const pill = document.getElementById('startDayPill');
    pill.innerHTML = `<b>Day ${state.activeDay + 1}</b> · ${formatShortDate(dObj)}${state.dayStreak ? ` · 🔥 ${state.dayStreak}d` : ''}`;
    document.getElementById('startBtn').textContent = state.repsToday > 0 ? 'Continue' : 'Start';

    // Zeigarnik Effect: calm closure pull when mid-session
    const hint = document.getElementById('startHint');
    if (hint) {
      const active = getActiveCards();
      const doneCount = active.filter(c => isCardDoneInSession(c)).length;
      const seenCount = active.filter(c => isCardSeenInSession(c)).length;
      const left = Math.max(0, active.length - doneCount);
      if (isDrillMode() && left > 0) {
        hint.textContent = `Drill: ${state.drillLabel} · ${left} left`;
        hint.classList.remove('hidden');
      } else if ((state.repsToday > 0 || seenCount > 0) && left > 0) {
        hint.textContent = seenCount < active.length
          ? `Seen ${seenCount}/${active.length} · ${left} left to lock`
          : `${left} card${left === 1 ? '' : 's'} left to lock today's round`;
        hint.classList.remove('hidden');
      } else if (active.length > 0 && left === 0) {
        hint.textContent = `Today's round locked ✓ · tap to load more or drill`;
        hint.classList.remove('hidden');
      } else {
        hint.classList.add('hidden');
      }
    }
    showView('start');
  }

  function renderMedia(mediaKey) {
    const wrap = document.getElementById('cardMediaWrap');
    const cardEl = document.getElementById('cardEl');
    const pillBtn = document.getElementById('mediaPillBtn');
    wrap.innerHTML = '';
    if (!mediaKey || !MEDIA_META[mediaKey]) {
      wrap.classList.add('hidden');
      if (pillBtn) pillBtn.classList.add('hidden');
      cardEl.classList.remove('has-media');
      document.body.classList.remove('wide-media');
      return;
    }
    const m = MEDIA_META[mediaKey];
    const box = document.createElement('div');
    box.className = 'media-box';

    if (m.src) {
      const img = document.createElement('img');
      img.src = m.src;
      img.alt = m.cap || 'Diagram';
      box.appendChild(img);
    } else if (m.svg) {
      box.innerHTML = m.svg;
    }
    if (m.cap) {
      const cap = document.createElement('div');
      cap.className = 'media-cap';
      cap.textContent = m.cap + ' · tap to zoom';
      box.appendChild(cap);
    }
    const openZoom = (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      openLightbox(box.innerHTML);
    };
    box.onclick = openZoom;
    wrap.appendChild(box);
    wrap.classList.remove('hidden');
    cardEl.classList.add('has-media');
    document.body.classList.add('wide-media');

    // On narrow phones in MCQ mode, show 1-tap View Diagram pill so the question & all 4 options stay 100% readable!
    if (pillBtn) {
      pillBtn.textContent = `🖼 ${m.cap || 'View Diagram'}`;
      pillBtn.onclick = openZoom;
      pillBtn.classList.toggle('hidden', currentMode !== 'mcq');
    }
  }

  function updateHudProgress(active) {
    const list = active || getActiveCards();
    const doneCount = list.filter(c => isCardDoneInSession(c)).length;
    const seenCount = list.filter(c => isCardSeenInSession(c)).length;
    const total = list.length;
    const seenPct = total ? Math.round((seenCount / total) * 100) : 0;
    const donePct = total ? Math.round((doneCount / total) * 100) : 0;

    const dObj = parseDateKey(state.dayKey);
    document.getElementById('hudDay').textContent = state.drillLabel || `Day ${state.activeDay + 1} · ${formatShortDate(dObj)}`;

    // Dual-Stage HUD label: Phase 1 tracks Seen (immediate progress on every card!), Phase 2 tracks Done once all seen!
    const doneEl = document.getElementById('hudDone');
    if (seenCount < total) {
      doneEl.textContent = doneCount > 0 ? `Seen ${seenCount}/${total} · ${doneCount}✓` : `Seen ${seenCount}/${total}`;
    } else {
      doneEl.textContent = `Done ${doneCount}/${total}`;
    }

    // Quiet HUD: only display streak/combo/round pills when meaningful (zero clutter!)
    const streakEl = document.getElementById('hudStreak');
    streakEl.textContent = `🔥 ${state.dayStreak || 0}d`;
    streakEl.classList.toggle('hidden', !(state.dayStreak > 0));

    const comboEl = document.getElementById('hudCombo');
    comboEl.textContent = `×${state.combo || 0}`;
    comboEl.classList.toggle('hidden', (state.combo || 0) < 2);
    if ((state.combo || 0) >= 2) {
      comboEl.classList.remove('pop');
      if (comboEl.offsetWidth !== undefined) void comboEl.offsetWidth;
      comboEl.classList.add('pop');
    }

    const roundEl = document.getElementById('hudRound');
    roundEl.textContent = `R${state.doneRound}`;
    roundEl.classList.toggle('hidden', state.doneRound <= 1);

    // Dual-Layer Progress Slider: sky-blue Seen layer underneath + emerald/orange Done layer gliding on top!
    const seenBar = document.getElementById('progressSeen');
    if (seenBar) seenBar.style.width = `${seenPct}%`;
    const fill = document.getElementById('progressFill');
    fill.style.width = `${donePct}%`;
    fill.classList.toggle('near', donePct >= 65 && donePct < 82);
    fill.classList.toggle('sprint', donePct >= 82);

    return { doneCount, seenCount, total };
  }

  function computeCardDensity(promptHtml, answerHtml) {
    const pLen = stripHtmlLen(promptHtml);
    const aLen = stripHtmlLen(answerHtml);
    if (pLen > 135 || aLen > 260) return 'long';
    if (pLen <= 68 && aLen <= 140) return 'short';
    return 'med';
  }

  function renderStudy(resumeId, forceCardObj, forceMode, restoreOpts) {
    const active = getActiveCards();
    const { doneCount, total } = updateHudProgress(active);

    if (!forceCardObj && !(restoreOpts && resumeId) && doneCount >= total) { renderDone(); return; }

    if (forceCardObj) currentCard = forceCardObj;
    else if (resumeId) {
      const found = restoreOpts
        ? (active.find(c => c.id === resumeId) || cardById.get(resumeId))
        : active.find(c => c.id === resumeId && !isCardDoneInSession(c));
      currentCard = found || pickNextCard();
    } else {
      currentCard = pickNextCard();
    }
    if (!currentCard) { renderDone(); return; }

    if (!currentCard.isProc) { state.currentCardId = currentCard.id; safeSave(); }

    const cs = currentCard.isProc ? { su: 0, fa: 0 } : ensureCardState(currentCard);
    if (forceMode) currentMode = forceMode;
    else if (currentCard.isProc || !currentCard.fc) currentMode = 'mcq';
    else if (!currentCard.mcq) currentMode = 'fc';
    else if (cs.lm === 'fc') currentMode = 'mcq'; // Verify self-rated flashcards objectively with MCQ!
    else if (cs.lm === 'mcq') currentMode = 'fc';
    else currentMode = (state.repsToday % 2 === 0) ? 'fc' : 'mcq';

    revealed = false;
    lastRecallMs = 0;
    cardShownAt = Date.now();

    const cardEl = document.getElementById('cardEl');
    const cardFlow = document.getElementById('cardFlow');
    const cardScroll = document.getElementById('cardScroll');
    cardEl.classList.remove('flash-ok', 'flash-bad', 'is-revealed');
    cardEl.classList.toggle('is-mcq', currentMode === 'mcq');

    const promptHtml = currentMode === 'mcq' ? currentCard.mcq.q : currentCard.fc.q;
    const previewAns = currentMode === 'fc' ? (currentCard.fc.a || '') : '';
    cardEl.dataset.len = computeCardDensity(promptHtml, previewAns);
    cardEl.dataset.clickable = currentMode === 'fc' ? 'true' : 'false';

    if (cardFlow) {
      cardFlow.classList.remove('enter');
      if (cardFlow.offsetWidth !== undefined) void cardFlow.offsetWidth;
      cardFlow.classList.add('enter');
    }
    if (cardScroll) cardScroll.scrollTop = 0;

    const subjEl = document.getElementById('cardSubj');
    subjEl.className = 'subj-tag ' + (currentCard.tag || '');
    subjEl.textContent = `${currentCard.subj} · ${currentCard.sub}`;

    const isRedeem = !currentCard.isProc && (state.redemptionQueue || []).some(item => item.id === currentCard.id);
    const redeemEl = document.getElementById('cardRedeem');
    if (redeemEl) redeemEl.classList.toggle('hidden', !isRedeem);

    const sfEl = document.getElementById('cardSF');
    sfEl.innerHTML = currentCard.isProc
      ? `<span style="color:var(--orange)">Calc</span>`
      : `<span class="ok">✓ ${cs.su.toFixed(1).replace(/\.0$/, '')}</span><span class="no">✗ ${cs.fa}</span>`;

    document.getElementById('cardPrompt').innerHTML = safeCardHtml(promptHtml);
    // Never show labelled diagrams on the front before answering (avoids spoilers & phone clutter!)
    renderMedia(null);

    const ansWrap = document.getElementById('answerWrap');
    const ansEl = document.getElementById('cardAnswer');
    const whyEl = document.getElementById('cardWhy');
    const mcqDock = document.getElementById('mcqDock');
    const dock = document.getElementById('controlsWrap');
    const railHint = document.getElementById('railHint');

    ansWrap.classList.add('hidden');
    ansEl.classList.remove('hidden', 'ok-verdict', 'bad-verdict');
    whyEl.classList.add('hidden');
    dock.innerHTML = '';
    mcqDock.innerHTML = '';

    if (currentMode === 'mcq') {
      mcqDock.classList.remove('hidden');
      dock.className = 'dock hidden';
      const opts = currentCard.mcq.opts;
      const savedOrder = restoreOpts && Array.isArray(restoreOpts.savedMcqOrder) && restoreOpts.savedMcqOrder.length === opts.length
        ? restoreOpts.savedMcqOrder.slice()
        : null;
      mcqOrder = savedOrder || shuffleArray(opts.map((_, i) => i));

      // Adaptive layout: 2x2 equal grid ONLY when all 4 options are compact (<=50 chars), otherwise full-width equal-spaced rows (ZERO truncation!)
      const maxOptLen = Math.max(...opts.map(stripHtmlLen));
      mcqDock.classList.toggle('grid-2x2', maxOptLen <= 50);

      mcqOrder.forEach((origIdx, pos) => {
        const btn = document.createElement('button');
        btn.className = 'opt-btn';
        btn.dataset.pos = pos;
        btn.innerHTML = `<span class="opt-key">${pos + 1}</span><span class="opt-txt">${safeCardHtml(opts[origIdx])}</span>`;
        btn.onclick = () => handleMcqPick(pos);
        mcqDock.appendChild(btn);
      });
      if (railHint) railHint.textContent = 'Pick 1–4';
    } else {
      mcqDock.classList.add('hidden');
      dock.className = 'dock single-action';
      const revBtn = document.createElement('button');
      revBtn.className = 'dock-btn';
      revBtn.id = 'revealBtn';
      revBtn.textContent = 'Reveal Answer';
      revBtn.onclick = () => revealFlashcard(false);
      dock.appendChild(revBtn);
      if (railHint) railHint.textContent = 'Tap card or Space';
    }

    updateUndoUI();
    showView('study');

    // Smart context-aware Undo: if undoing a flashcard rating, open already revealed for 1-tap re-rate!
    if (restoreOpts && restoreOpts.restoreRevealed && currentMode === 'fc') {
      revealFlashcard(true);
    }
  }

  function revealFlashcard(silent) {
    if (revealed || currentMode !== 'fc') return;
    revealed = true;
    lastRecallMs = Math.min(30000, Math.max(250, Date.now() - cardShownAt));
    if (!silent) { SoundFX.flip(); haptic(6); }

    const cardEl = document.getElementById('cardEl');
    cardEl.classList.add('is-revealed');
    cardEl.dataset.clickable = 'false';
    // Show clean raster diagram ONLY on the answer side to reinforce visual memory!
    renderMedia(currentCard.media);

    const ansEl = document.getElementById('cardAnswer');
    ansEl.classList.remove('hidden', 'ok-verdict', 'bad-verdict');
    ansEl.innerHTML = formatAnswerHtml(currentCard.fc.a);
    const whyEl = document.getElementById('cardWhy');
    if (currentCard.fc.why) {
      whyEl.innerHTML = `<b>Note:</b> ${safeCardHtml(currentCard.fc.why)}`;
      whyEl.classList.remove('hidden');
    } else {
      whyEl.classList.add('hidden');
    }
    document.getElementById('answerWrap').classList.remove('hidden');

    const railHint = document.getElementById('railHint');
    if (railHint) {
      railHint.textContent = silent ? 'Re-rate (1–4)' : 'Rate honestly · 1–4';
    }

    const h1 = previewRatingHint(currentCard, 1);
    const h2 = previewRatingHint(currentCard, 2);
    const h3 = previewRatingHint(currentCard, 3);
    const h4 = previewRatingHint(currentCard, 4);

    // Ergonomic 4-across equal-spaced horizontal thumb strip (L→R: Again · Hard · Good · Easy)
    const dock = document.getElementById('controlsWrap');
    dock.className = 'dock';
    dock.innerHTML = `
      <button class="rate-btn r1" data-r="1"><span>Again</span><span class="r-sub">${h1}</span></button>
      <button class="rate-btn r2" data-r="2"><span>Hard</span><span class="r-sub">${h2}</span></button>
      <button class="rate-btn r3" data-r="3"><span>Good</span><span class="r-sub">${h3}</span></button>
      <button class="rate-btn r4" data-r="4"><span>Easy</span><span class="r-sub">${h4}</span></button>
    `;
    dock.querySelectorAll('.rate-btn').forEach(b => {
      b.onclick = () => {
        if (!revealed) return; // Guard against accidental double-taps
        revealed = false;
        applyRating(currentCard, Number(b.dataset.r), { restoreRevealed: true });
        renderStudy();
      };
    });
  }

  function handleMcqPick(pos) {
    if (revealed || currentMode !== 'mcq') return;
    revealed = true;
    lastRecallMs = Math.min(30000, Math.max(250, Date.now() - cardShownAt));

    const pickedOrig = mcqOrder[pos];
    const correctOrig = currentCard.mcq.ans;
    const isCorrect = pickedOrig === correctOrig;

    const cardEl = document.getElementById('cardEl');
    cardEl.classList.add('is-revealed', isCorrect ? 'flash-ok' : 'flash-bad');
    // Show clean raster diagram ONLY after picking an option (zero spoilers, zero phone crowding!)
    renderMedia(currentCard.media);

    // Keep all 4 options IN PLACE (spatial memory + Metcalfe Hypercorrection contrast!)
    const mcqDock = document.getElementById('mcqDock');
    mcqDock.querySelectorAll('.opt-btn').forEach((btn, idx) => {
      const orig = mcqOrder[idx];
      btn.disabled = true;
      const keyEl = btn.querySelector('.opt-key');
      if (orig === correctOrig) {
        btn.classList.add('is-correct');
        if (keyEl) keyEl.textContent = '✓';
      } else if (idx === pos && !isCorrect) {
        btn.classList.add('is-wrong');
        if (keyEl) keyEl.textContent = '✗';
      } else {
        btn.classList.add('is-dim');
      }
    });

    // Show crisp Why explanation inside card (zero fluff labels!)
    const ansWrap = document.getElementById('answerWrap');
    const ansEl = document.getElementById('cardAnswer');
    const whyEl = document.getElementById('cardWhy');
    ansEl.classList.add('hidden');
    if (currentCard.mcq.why) {
      whyEl.innerHTML = `<b>Why:</b> ${safeCardHtml(currentCard.mcq.why)}`;
      whyEl.classList.remove('hidden');
      ansWrap.classList.remove('hidden');
    } else {
      whyEl.classList.add('hidden');
      ansWrap.classList.add('hidden');
    }

    // Undo for MCQ restores unanswered MCQ with the exact same option order!
    applyRating(currentCard, isCorrect ? 3 : 1, { restoreRevealed: false });
    updateHudProgress();

    const railHint = document.getElementById('railHint');
    if (railHint) railHint.textContent = 'Space for Next';

    // Locked 58px ergonomic Next button right below the utility rail
    const dock = document.getElementById('controlsWrap');
    dock.className = 'dock single-action';
    const nextBtn = document.createElement('button');
    nextBtn.className = 'dock-btn primary-blue';
    nextBtn.id = 'nextBtn';
    nextBtn.textContent = 'Next →';
    nextBtn.onclick = () => renderStudy();
    dock.innerHTML = '';
    dock.appendChild(nextBtn);
  }

  function renderDone() {
    document.body.classList.remove('wide-media');
    if (!state.drillIds) {
      if (!state.dayCompleted[state.dayKey]) {
        state.dayCompleted[state.dayKey] = true;
        recordDailyActivity(50); // Round completion bonus XP
      }
      safeSave();
    }
    const acc = state.repsToday ? Math.round((state.okToday / state.repsToday) * 100) : 100;
    const lockedCount = getActiveCards().filter(c => isCardDoneInSession(c)).length;
    const rank = getRankInfo(state.xpTotal || 0);
    document.getElementById('doneTitle').textContent = state.drillLabel
      ? `${state.drillLabel} Complete`
      : `Day ${state.activeDay + 1} · Round ${state.doneRound} Locked`;
    document.getElementById('doneSub').textContent = 'Every active concept locked into spaced review.';
    document.getElementById('dsReps').textContent = state.repsToday;
    document.getElementById('dsAcc').textContent = `${acc}%`;
    const lockedEl = document.getElementById('dsLocked');
    if (lockedEl) lockedEl.textContent = lockedCount;
    document.getElementById('dsCombo').textContent = `×${state.bestCombo || 0}`;
    const xpLine = document.getElementById('doneXpLine');
    if (xpLine) xpLine.textContent = `+${state.xpToday || 0} XP today · Level ${rank.lvl} ${rank.name}${state.dayStreak ? ` · 🔥 ${state.dayStreak}d` : ''}`;
    updateUndoUI();
    SoundFX.done();
    haptic([12, 30, 12, 30, 20]);
    showView('done');
  }

  // === MENU TABS ===
  function openMenu(tabName) {
    document.getElementById('menuBackdrop').classList.remove('hidden');
    switchTab(tabName || 'sync');
  }
  function closeMenu() { document.getElementById('menuBackdrop').classList.add('hidden'); }

  // Friendly CIE subtopic labels (so e.g. Chem 12.5 shows "12.5 · Identification of Ions & Gases")
  const SUBTOPIC_NAMES = {
    'Chem 0620|12.1': 'Experimental Design', 'Chem 0620|12.2': 'Acid–Base Titrations',
    'Chem 0620|12.3': 'Chromatography', 'Chem 0620|12.4': 'Separation & Purification',
    'Chem 0620|12.5': 'Identification of Ions & Gases',
    'Chem 0620|11.1': 'Formulae & Functional Groups', 'Chem 0620|11.2': 'Naming Organic Compounds',
    'Chem 0620|11.3': 'Fuels & Petroleum', 'Chem 0620|11.4': 'Alkanes',
    'Chem 0620|11.5': 'Alkenes', 'Chem 0620|11.6': 'Alcohols',
    'Chem 0620|11.7': 'Carboxylic Acids', 'Chem 0620|11.8': 'Polymers',
    'Chem 0620|7.1': 'Properties of Acids & Bases', 'Chem 0620|7.2': 'Oxides', 'Chem 0620|7.3': 'Preparation of Salts',
    'Phys 0625|4.1': 'Magnetism', 'Phys 0625|4.2': 'Electrical Quantities', 'Phys 0625|4.3': 'Electric Circuits',
    'Phys 0625|4.4': 'Electrical Safety', 'Phys 0625|4.5': 'Electromagnetic Effects',
    'CS 0478|1.1': 'Number Systems', 'CS 0478|1.2': 'Text, Sound & Images', 'CS 0478|1.3': 'Data Storage & Compression',
    'CS 0478|3.1': 'Computer Architecture', 'CS 0478|3.2': 'Input & Output Devices', 'CS 0478|3.3': 'Data Storage', 'CS 0478|3.4': 'Network Hardware',
    'AP World|1.1': 'Developments in East Asia', 'AP World|1.2': 'Developments in Dar al-Islam',
    'AP World|1.3': 'South & Southeast Asia', 'AP World|1.4': 'State Building in the Americas',
    'AP World|1.5': 'State Building in Africa', 'AP World|1.6': 'Developments in Europe',
    'AP World|1.7': 'Comparison (c. 1200–1450)'
  };

  let topicNav = { subj: null, ch: null, sub: null };

  function natCmp(a, b) {
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
  }

  function addCardsToToday(cards, label, scopeKey, limit) {
    if (!cards.length) { toast('No concepts to add'); return; }
    const p = PRESETS[selectedPreset] || PRESETS.brand_new;
    const qSet = new Set(state.todayQueueIds);

    // When adding a partial batch (+1 or +5), pick unseen / unqueued cards first!
    let chosen = cards;
    if (typeof limit === 'number' && limit > 0) {
      const unqueued = cards.filter(c => !qSet.has(c.id) && !(state.cards[c.id] && state.cards[c.id].dn));
      chosen = (unqueued.length ? unqueued : cards.filter(c => !qSet.has(c.id))).slice(0, limit);
      if (!chosen.length) {
        // All already in today's queue: reopen first N so user can study them now
        chosen = cards.slice(0, limit);
      }
      for (const c of chosen) {
        delete state.pausedSubs[cardKey(c)];
        state.addedSubs[cardKey(c)] = selectedPreset;
      }
    } else if (scopeKey) {
      delete state.pausedSubs[scopeKey];
      state.addedSubs[scopeKey] = selectedPreset;
      for (const c of chosen) delete state.pausedSubs[cardKey(c)];
    }

    for (const c of chosen) {
      const cs = ensureCardState(c);
      // Preserve strong already-studied progress unless user is refreshing; initialize fresh cards with preset
      if (cs.su === 0 && cs.fa === 0 && !cs.t) {
        cs.m = p.m; cs.s = p.s; cs.d = p.d; cs.u = p.u; cs.lr = p.lr; cs.ema = p.m;
      }
      cs.dn = false;
      cs.dd = state.activeDay;
      if (!qSet.has(c.id)) { state.todayQueueIds.push(c.id); qSet.add(c.id); }
    }
    state.drillIds = null; state.drillDoneIds = []; state.drillSeenIds = []; state.drillLabel = '';
    safeSave();
    toast(`Added ${chosen.length} from ${label} to today!`);
    renderTopicsPanel();
  }

  function startTopicDrill(cards, label) {
    if (!cards.length) { toast('No concepts here'); return; }
    state.drillIds = cards.map(c => c.id);
    state.drillDoneIds = [];
    state.drillSeenIds = [];
    state.drillLabel = label;
    for (const c of cards) {
      delete state.pausedSubs[cardKey(c)];
      ensureCardState(c);
    }
    safeSave();
    closeMenu();
    renderStudy(cards[0].id);
  }

  function switchTab(name) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    ['sync', 'topics', 'progress', 'plan', 'data'].forEach(id => {
      document.getElementById('tab-' + id).classList.toggle('hidden', id !== name);
    });
    if (name === 'sync') refreshSyncPreview();
    if (name === 'topics') renderTopicsPanel();
    if (name === 'progress') renderProgressPanel();
    if (name === 'plan') renderScheduleList();
    if (name === 'data') {
      document.getElementById('deckStatsNote').textContent =
        `Full Bank: ${allCards.length} atomic concepts (${(state.customCards || []).length} custom/imported).`;
    }
  }

  function renderTopicCrumbs() {
    const el = document.getElementById('topicCrumbs');
    if (!el) return;
    el.innerHTML = '';
    const parts = [{ label: 'All Subjects', onClick: () => { topicNav = { subj: null, ch: null, sub: null }; renderTopicsPanel(); } }];
    if (topicNav.subj) {
      parts.push({ label: topicNav.subj, onClick: () => { topicNav = { subj: topicNav.subj, ch: null, sub: null }; renderTopicsPanel(); } });
    }
    if (topicNav.ch) {
      const shortCh = topicNav.ch.length > 26 ? topicNav.ch.slice(0, 25) + '…' : topicNav.ch;
      parts.push({ label: shortCh, onClick: () => { topicNav = { subj: topicNav.subj, ch: topicNav.ch, sub: null }; renderTopicsPanel(); } });
    }
    if (topicNav.sub) {
      parts.push({ label: topicNav.sub, onClick: null });
    }
    parts.forEach((pt, idx) => {
      if (idx > 0) {
        const sep = document.createElement('span');
        sep.className = 'crumb-sep';
        sep.textContent = '›';
        el.appendChild(sep);
      }
      const btn = document.createElement('button');
      btn.className = 'crumb-btn' + (idx === parts.length - 1 ? ' is-cur' : '');
      btn.textContent = pt.label;
      if (idx < parts.length - 1 && pt.onClick) btn.onclick = pt.onClick;
      el.appendChild(btn);
    });
  }

  function renderConceptRow(list, c) {
    const qSet = new Set(state.todayQueueIds || []);
    const cs = state.cards[c.id];
    const inQ = qSet.has(c.id);
    const locked = !!(cs && cs.dn);
    const paused = isPaused(c);
    const rawQ = (c.fc ? c.fc.q : (c.mcq ? c.mcq.q : c.id)).replace(/<[^>]*>/g, '').trim();
    const preview = rawQ.length > 88 ? rawQ.slice(0, 86) + '…' : rawQ;
    const status = paused ? 'Paused' : locked ? 'Locked ✓' : inQ ? 'In Today' : 'Not Queued';

    const row = document.createElement('div');
    row.className = 'sub-row';

    const main = document.createElement('div');
    main.className = 'sub-main';
    main.innerHTML = `<div class="sub-title">${preview}</div><div class="sub-meta">${c.subj} · ${c.sub} · ${status}</div>`;

    const actions = document.createElement('div');
    actions.className = 'sub-actions';

    const addBtn = document.createElement('button');
    addBtn.className = 'mini-btn' + (inQ && !locked ? ' ok' : '');
    addBtn.textContent = inQ && !locked ? 'In Today' : '+ Today';
    addBtn.onclick = () => addCardsToToday([c], c.sub, cardKey(c));

    const studyBtn = document.createElement('button');
    studyBtn.className = 'mini-btn drill';
    studyBtn.textContent = 'Study';
    studyBtn.onclick = () => {
      delete state.pausedSubs[cardKey(c)];
      state.addedSubs[cardKey(c)] = selectedPreset;
      ensureCardState(c).dn = false;
      if (!qSet.has(c.id)) state.todayQueueIds.push(c.id);
      safeSave();
      closeMenu();
      renderStudy(c.id, c);
    };

    const pBtn = document.createElement('button');
    pBtn.className = 'mini-btn ' + (paused ? 'paused' : 'muted');
    pBtn.textContent = paused ? 'Paused' : 'Pause';
    pBtn.onclick = () => {
      const k = cardKey(c);
      if (state.pausedSubs[k]) delete state.pausedSubs[k];
      else state.pausedSubs[k] = true;
      safeSave();
      renderTopicsPanel();
    };

    actions.appendChild(addBtn);
    actions.appendChild(studyBtn);
    actions.appendChild(pBtn);
    row.appendChild(main);
    row.appendChild(actions);
    list.appendChild(row);
  }

  function renderTopicsPanel() {
    document.querySelectorAll('.pace-pill').forEach(p => {
      p.classList.toggle('active', Number(p.dataset.pace) === (state.dailyPace || 25));
    });
    renderTopicCrumbs();

    const q = (document.getElementById('subtopicSearch').value || '').trim().toLowerCase();
    const list = document.getElementById('subtopicList');
    list.innerHTML = '';

    // Filter pool to current drill-down scope
    const scoped = allCards.filter(c => {
      if (topicNav.subj && c.subj !== topicNav.subj) return false;
      if (topicNav.ch && (c.ch || c.sub) !== topicNav.ch) return false;
      if (topicNav.sub && String(c.sub) !== topicNav.sub) return false;
      return true;
    });

    // If user typed a search filter, show matching concepts directly within current scope!
    if (q) {
      const hits = scoped.filter(c => {
        const hay = `${c.subj} ${c.ch || ''} ${c.sub || ''} ${SUBTOPIC_NAMES[`${c.subj}|${c.sub}`] || ''} ${c.fc ? c.fc.q : ''} ${c.mcq ? c.mcq.q : ''}`.toLowerCase();
        return hay.includes(q);
      });
      if (!hits.length) {
        list.innerHTML = `<div style="font-size:12.5px;color:var(--muted);padding:10px;text-align:center;">No matches for "${q}"</div>`;
        return;
      }
      hits.slice(0, 60).forEach(c => renderConceptRow(list, c));
      if (hits.length > 60) {
        const note = document.createElement('div');
        note.style.cssText = 'font-size:11.5px;color:var(--muted);text-align:center;padding:4px;';
        note.textContent = `Showing first 60 of ${hits.length} matches — refine filter or drill into a chapter.`;
        list.appendChild(note);
      }
      return;
    }

    // LEVEL 1: ALL SUBJECTS
    if (!topicNav.subj) {
      const bySubj = new Map();
      for (const c of scoped) {
        if (!bySubj.has(c.subj)) bySubj.set(c.subj, []);
        bySubj.get(c.subj).push(c);
      }
      const order = ['Chem 0620', 'Bio 0610', 'Phys 0625', 'CS 0478', 'AP World', 'Arabic 0544', 'English 0500', 'Math Facts'];
      const keys = Array.from(bySubj.keys()).sort((a, b) => {
        const ia = order.indexOf(a), ib = order.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || natCmp(a, b);
      });
      for (const subj of keys) {
        const cards = bySubj.get(subj);
        const locked = cards.filter(c => state.cards[c.id] && state.cards[c.id].dn).length;
        const chCount = new Set(cards.map(c => c.ch || c.sub)).size;
        const sKey = `${subj}|ALL`;
        const paused = !!state.pausedSubs[sKey];

        const row = document.createElement('div');
        row.className = 'sub-row';
        const main = document.createElement('button');
        main.className = 'sub-main drillable';
        main.innerHTML = `<div class="sub-title">${subj} ▸</div><div class="sub-meta">${chCount} topic${chCount === 1 ? '' : 's'} · ${locked}/${cards.length} mastered</div>`;
        main.onclick = () => { topicNav = { subj, ch: null, sub: null }; renderTopicsPanel(); };

        const actions = document.createElement('div');
        actions.className = 'sub-actions';

        const b1 = document.createElement('button');
        b1.className = 'mini-btn soft'; b1.textContent = '+1'; b1.title = 'Add 1 concept to today';
        b1.onclick = () => addCardsToToday(cards, subj, null, 1);

        const b5 = document.createElement('button');
        b5.className = 'mini-btn'; b5.textContent = '+5'; b5.title = 'Add 5 concepts to today';
        b5.onclick = () => addCardsToToday(cards, subj, null, 5);

        const pBtn = document.createElement('button');
        pBtn.className = 'mini-btn ' + (paused ? 'paused' : 'muted');
        pBtn.textContent = paused ? 'Paused' : 'Pause';
        pBtn.onclick = () => {
          if (paused) delete state.pausedSubs[sKey]; else state.pausedSubs[sKey] = true;
          safeSave(); renderTopicsPanel();
        };

        actions.appendChild(b1); actions.appendChild(b5); actions.appendChild(pBtn);
        row.appendChild(main); row.appendChild(actions);
        list.appendChild(row);
      }
      return;
    }

    // LEVEL 2: CHAPTERS / TOPICS INSIDE SUBJECT
    if (!topicNav.ch) {
      const byCh = new Map();
      for (const c of scoped) {
        const ch = c.ch || c.sub;
        if (!byCh.has(ch)) byCh.set(ch, []);
        byCh.get(ch).push(c);
      }
      for (const ch of Array.from(byCh.keys()).sort(natCmp)) {
        const cards = byCh.get(ch);
        const locked = cards.filter(c => state.cards[c.id] && state.cards[c.id].dn).length;
        const subs = new Set(cards.map(c => String(c.sub)));
        const key = `${topicNav.subj}|${ch}`;
        const paused = !!state.pausedSubs[key];
        const added = !!state.addedSubs[key];

        const row = document.createElement('div');
        row.className = 'sub-row';
        const main = document.createElement('button');
        main.className = 'sub-main drillable';
        const subHint = subs.size > 1 ? `${subs.size} subtopics · ` : '';
        main.innerHTML = `<div class="sub-title">${ch} ▸</div><div class="sub-meta">${subHint}${locked}/${cards.length} mastered</div>`;
        main.onclick = () => {
          // If chapter has only 1 subtopic, skip straight to individual concepts!
          if (subs.size <= 1) topicNav = { subj: topicNav.subj, ch, sub: Array.from(subs)[0] };
          else topicNav = { subj: topicNav.subj, ch, sub: null };
          renderTopicsPanel();
        };

        const actions = document.createElement('div');
        actions.className = 'sub-actions';

        const b1 = document.createElement('button');
        b1.className = 'mini-btn soft'; b1.textContent = '+1'; b1.title = 'Add 1 concept from this topic';
        b1.onclick = () => addCardsToToday(cards, ch, null, 1);

        const bAll = document.createElement('button');
        bAll.className = 'mini-btn' + (added ? ' ok' : '');
        bAll.textContent = added ? 'Active' : '+All';
        bAll.onclick = () => addCardsToToday(cards, ch, key);

        const bDrill = document.createElement('button');
        bDrill.className = 'mini-btn drill'; bDrill.textContent = 'Drill';
        bDrill.onclick = () => startTopicDrill(cards, ch.split(':')[0]);

        const pBtn = document.createElement('button');
        pBtn.className = 'mini-btn ' + (paused ? 'paused' : 'muted');
        pBtn.textContent = paused ? 'Paused' : 'Pause';
        pBtn.onclick = () => {
          if (paused) delete state.pausedSubs[key]; else state.pausedSubs[key] = true;
          safeSave(); renderTopicsPanel();
        };

        actions.appendChild(b1); actions.appendChild(bAll); actions.appendChild(bDrill); actions.appendChild(pBtn);
        row.appendChild(main); row.appendChild(actions);
        list.appendChild(row);
      }
      return;
    }

    // LEVEL 3: SUBTOPICS INSIDE CHAPTER
    if (!topicNav.sub) {
      const bySub = new Map();
      for (const c of scoped) {
        const s = String(c.sub);
        if (!bySub.has(s)) bySub.set(s, []);
        bySub.get(s).push(c);
      }
      for (const sub of Array.from(bySub.keys()).sort(natCmp)) {
        const cards = bySub.get(sub);
        const locked = cards.filter(c => state.cards[c.id] && state.cards[c.id].dn).length;
        const key = `${topicNav.subj}|${topicNav.ch}|${sub}`;
        const paused = !!state.pausedSubs[key];
        const added = !!state.addedSubs[key];
        const niceName = SUBTOPIC_NAMES[`${topicNav.subj}|${sub}`];
        const label = niceName ? `${sub} · ${niceName}` : sub;

        const row = document.createElement('div');
        row.className = 'sub-row';
        const main = document.createElement('button');
        main.className = 'sub-main drillable';
        main.innerHTML = `<div class="sub-title">${label} ▸</div><div class="sub-meta">${locked}/${cards.length} mastered</div>`;
        main.onclick = () => { topicNav = { subj: topicNav.subj, ch: topicNav.ch, sub }; renderTopicsPanel(); };

        const actions = document.createElement('div');
        actions.className = 'sub-actions';

        const b1 = document.createElement('button');
        b1.className = 'mini-btn soft'; b1.textContent = '+1'; b1.title = 'Add 1 concept from this subtopic';
        b1.onclick = () => addCardsToToday(cards, label, null, 1);

        const bAll = document.createElement('button');
        bAll.className = 'mini-btn' + (added ? ' ok' : '');
        bAll.textContent = added ? 'Active' : '+Subtopic';
        bAll.onclick = () => addCardsToToday(cards, label, key);

        const bDrill = document.createElement('button');
        bDrill.className = 'mini-btn drill'; bDrill.textContent = 'Drill';
        bDrill.onclick = () => startTopicDrill(cards, `${topicNav.subj} ${sub}`);

        const pBtn = document.createElement('button');
        pBtn.className = 'mini-btn ' + (paused ? 'paused' : 'muted');
        pBtn.textContent = paused ? 'Paused' : 'Pause';
        pBtn.onclick = () => {
          if (paused) delete state.pausedSubs[key]; else state.pausedSubs[key] = true;
          safeSave(); renderTopicsPanel();
        };

        actions.appendChild(b1); actions.appendChild(bAll); actions.appendChild(bDrill); actions.appendChild(pBtn);
        row.appendChild(main); row.appendChild(actions);
        list.appendChild(row);
      }
      return;
    }

    // LEVEL 4: INDIVIDUAL ATOMIC CONCEPTS INSIDE SUBTOPIC
    scoped.forEach(c => renderConceptRow(list, c));
  }

  function renderProgressPanel() {
    const rank = getRankInfo(state.xpTotal || 0);
    document.getElementById('xpRankLabel').textContent = `Level ${rank.lvl} · ${rank.name}`;
    document.getElementById('xpTotalLabel').textContent = `${state.xpTotal || 0} XP`;
    document.getElementById('xpFill').style.width = `${rank.pct}%`;
    document.getElementById('progDayStreak').textContent = `🔥 ${state.dayStreak || 0}d`;
    document.getElementById('progBestStreak').textContent = `Best ${state.bestDayStreak || 0}d`;

    // 28-day activity heatmap (2 rows × 14 cols)
    const hm = document.getElementById('heatmapGrid');
    const base = parseDateKey(state.dayKey);
    const cells = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      const k = formatDateKey(d);
      const n = (state.activityLog || {})[k] || 0;
      const lvl = n === 0 ? '' : n < 15 ? 'l1' : n < 40 ? 'l2' : n < 80 ? 'l3' : 'l4';
      cells.push(`<div class="hm-cell ${lvl}" title="${formatShortDate(d)}: ${n} reps"></div>`);
    }
    hm.innerHTML = cells.join('');

    // Full-syllabus mastery per subject across all atomic concepts
    const bySubj = new Map();
    for (const c of allCards) {
      if (!bySubj.has(c.subj)) bySubj.set(c.subj, { total: 0, locked: 0, seen: 0 });
      const b = bySubj.get(c.subj);
      b.total++;
      const cs = state.cards[c.id];
      if (cs && cs.dn) b.locked++;
      else if (cs && (cs.su > 0 || cs.fa > 0)) b.seen++;
    }
    document.getElementById('masteryList').innerHTML = Array.from(bySubj.entries()).map(([subj, b]) => {
      const pDone = Math.round((b.locked / b.total) * 100);
      const pLearn = Math.round((b.seen / b.total) * 100);
      return `<div class="mastery-row">
        <div class="mastery-head"><span>${subj}</span><span style="color:var(--muted)">${b.locked} / ${b.total} mastered (${pDone}%)</span></div>
        <div class="mastery-bar"><div class="mb-done" style="width:${pDone}%"></div><div class="mb-learn" style="width:${pLearn}%"></div></div>
      </div>`;
    }).join('');
  }

  function renderScheduleList() {
    document.getElementById('scheduleList').innerHTML = SCHEDULE_DAYS.map(s => {
      const isToday = (s.day === state.activeDay) || (s.day === 14 && state.activeDay >= 14 && state.activeDay <= 26) || (s.day === 27 && state.activeDay >= 27);
      return `<div class="sched-row ${isToday ? 'today' : ''}">
        <b>${s.day < 14 ? `Day ${s.day + 1} (${s.date})` : s.date}${isToday ? ' · ACTIVE' : ''}</b><br/>
        <span style="color:var(--muted)">${s.label}</span>
      </div>`;
    }).join('');
  }

  // === IMPORT CARD_BANK JSONS ===
  function normalizeExternalCard(raw) {
    if (!raw || !raw.id) return null;
    const sc = String(raw.subject || '');
    const subj = sc.includes('APWH') || sc.toLowerCase().includes('ap world') ? 'AP World'
      : sc.includes('0470') ? 'History 0470'
      : sc.includes('0508') || sc.includes('0544') ? 'Arabic 0544'
      : sc.includes('0500') ? 'English 0500'
      : sc.includes('0620') ? 'Chem 0620'
      : sc.includes('0625') ? 'Phys 0625'
      : sc.includes('0478') ? 'CS 0478'
      : sc.includes('0610') ? 'Bio 0610' : (raw.subjectName || sc || 'Imported');
    const tag = sc.includes('APWH') || sc.toLowerCase().includes('ap world') ? 'apwh'
      : sc.includes('0470') ? 'hist' : sc.includes('0508') ? 'arab' : sc.includes('0500') ? 'eng'
      : sc.includes('0620') ? 'chem' : sc.includes('0625') ? 'phys' : sc.includes('0478') ? 'cs' : 'bio';
    return {
      id: raw.id, subj, tag,
      ch: `Imported · ${raw.subtopic || raw.chapter || 'General'}`,
      sub: String(raw.subtopic || raw.chapter || 'General'),
      trap: !!raw.trap,
      day: state.activeDay,
      fc: raw.type === 'flashcard' ? { q: raw.prompt, a: raw.answer, why: raw.why || '' } : null,
      mcq: raw.type === 'multiple-choice' ? { q: raw.prompt, opts: raw.options || [], ans: Number(raw.answer) || 0, why: raw.why || '' } : null
    };
  }

  // === LIGHTBOX & TOAST ===
  function openLightbox(html) {
    document.getElementById('lightbox-inner').innerHTML = html;
    document.getElementById('lightbox').classList.remove('hidden');
  }
  function closeLightbox() { document.getElementById('lightbox').classList.add('hidden'); }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // === EVENT WIRING ===
  document.getElementById('startBtn').onclick = () => renderStudy(state.currentCardId);
  document.getElementById('homeBtn').onclick = () => renderStart();
  document.getElementById('homeBtn').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); renderStart(); }
  });
  document.getElementById('menuBtn').onclick = () => openMenu('sync');
  document.getElementById('quickShareBtn').onclick = () => shareSyncLink(true);
  document.getElementById('soundBtn').onclick = () => {
    state.soundOn = !state.soundOn;
    safeSave();
    updateSoundBtn();
    if (state.soundOn) SoundFX.flip();
    toast(state.soundOn ? 'Sound on' : 'Sound muted');
  };
  document.getElementById('closeMenuBtn').onclick = closeMenu;
  document.getElementById('menuBackdrop').onclick = (e) => { if (e.target.id === 'menuBackdrop') closeMenu(); };
  document.getElementById('lightbox').onclick = closeLightbox;
  document.getElementById('undoBtn').onclick = performUndo;
  document.getElementById('doneUndoBtn').onclick = performUndo;

  // Fitts's Law: tap anywhere on the unrevealed flashcard face to reveal answer!
  document.getElementById('cardEl').onclick = (e) => {
    if (currentMode === 'fc' && !revealed) {
      if (e && e.target && e.target.closest && (e.target.closest('.media-box') || e.target.closest('.media-pill'))) return;
      revealFlashcard(false);
    }
  };

  document.querySelectorAll('.tab').forEach(t => t.onclick = () => switchTab(t.dataset.tab));
  document.querySelectorAll('.preset-btn').forEach(b => {
    b.onclick = () => {
      selectedPreset = b.dataset.preset;
      document.querySelectorAll('.preset-btn').forEach(x => x.classList.toggle('selected', x === b));
    };
  });
  document.querySelectorAll('.pace-pill').forEach(p => {
    p.onclick = () => {
      state.dailyPace = Number(p.dataset.pace);
      reconcileTodayQueue();
      ensureTodayQueue(true);
      safeSave();
      renderTopicsPanel();
      if (!views.study.classList.contains('hidden')) updateHudProgress();
      else renderStart();
      toast(`Daily pace set to ${state.dailyPace > 999 ? 'All Due' : state.dailyPace + '/day'}`);
    };
  });
  document.getElementById('subtopicSearch').oninput = renderTopicsPanel;
  document.getElementById('shareLinkBtn').onclick = () => shareSyncLink(true);
  document.getElementById('copyLinkBtn').onclick = () => shareSyncLink(false);
  document.getElementById('copyCodeBtn').onclick = () => copySaveCode();

  // Paste & Merge (supports 1 or multiple Sync Links, UT2/UT1 save codes, or JSON backups!)
  document.getElementById('mergePasteBtn').onclick = async () => {
    const inp = document.getElementById('pasteSaveInput');
    const sumBox = document.getElementById('mergeSummaryBox');
    const raw = (inp && inp.value || '').trim();
    if (!raw) { toast('Paste a Sync Link, Save Code, or JSON first'); return; }
    const saves = await parseSavesFromText(raw);
    if (!saves.length) { toast('No valid save link, UT2 code, or JSON found'); return; }
    let totAdded = 0, totUpdated = 0, totalStudied = 0;
    for (const s of saves) {
      const res = mergeSaveIntoState(s);
      totAdded += res.addedCards;
      totUpdated += res.updatedCards;
      totalStudied = res.totalStudied;
    }
    rebuildDeck();
    reconcileTodayQueue();
    safeSave();
    await refreshSyncPreview();
    if (sumBox) {
      sumBox.textContent = `Merged ${saves.length} save${saves.length === 1 ? '' : 's'}: +${totAdded} new, ${totUpdated} updated, ${totalStudied} total studied cards preserved (0 lost).`;
      sumBox.classList.remove('hidden');
    }
    if (inp) inp.value = '';
    if (!views.study.classList.contains('hidden')) updateHudProgress();
    else renderStart();
    toast(`Merged ${saves.length} save${saves.length === 1 ? '' : 's'}!`);
  };

  // Paste & Replace (explicit overwrite with confirmation)
  document.getElementById('replacePasteBtn').onclick = async () => {
    const inp = document.getElementById('pasteSaveInput');
    const raw = (inp && inp.value || '').trim();
    if (!raw) { toast('Paste a Sync Link, Save Code, or JSON first'); return; }
    const saves = await parseSavesFromText(raw);
    if (!saves.length) { toast('No valid save link, UT2 code, or JSON found'); return; }
    if (!confirm('Replace ALL local progress on this device with the pasted save?')) return;
    state = defaultState();
    undoStack = [];
    for (const s of saves) mergeSaveIntoState(s);
    rebuildDeck();
    resolveTodaySchedule();
    safeSave();
    await refreshSyncPreview();
    if (inp) inp.value = '';
    renderStart();
    toast('Local progress replaced!');
  };

  document.getElementById('exportJsonBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mastery-trainer-save-${state.dayKey || 'export'}.json`;
    a.click();
    toast('Backup .json downloaded');
  };
  document.getElementById('importBackupBtn').onclick = () => document.getElementById('backupFileInput').click();
  document.getElementById('backupFileInput').onchange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let mergedCount = 0, totAdded = 0, totUpdated = 0, totalStudied = 0;
    for (const file of files) {
      try {
        const text = await file.text();
        const saves = await parseSavesFromText(text);
        for (const s of saves) {
          const res = mergeSaveIntoState(s);
          mergedCount++;
          totAdded += res.addedCards;
          totUpdated += res.updatedCards;
          totalStudied = res.totalStudied;
        }
      } catch {}
    }
    e.target.value = '';
    if (!mergedCount) { toast('No valid backup JSON found'); return; }
    rebuildDeck();
    reconcileTodayQueue();
    safeSave();
    await refreshSyncPreview();
    const sumBox = document.getElementById('mergeSummaryBox');
    if (sumBox) {
      sumBox.textContent = `Merged ${mergedCount} backup file${mergedCount === 1 ? '' : 's'}: +${totAdded} new, ${totUpdated} updated, ${totalStudied} total studied cards preserved.`;
      sumBox.classList.remove('hidden');
    }
    if (!views.study.classList.contains('hidden')) updateHudProgress();
    else renderStart();
    toast(`Merged ${mergedCount} backup file${mergedCount === 1 ? '' : 's'}!`);
  };

  // Quick "+ Create 1 Custom Concept" handler
  document.getElementById('createCustomBtn').onclick = () => {
    const subjVal = (document.getElementById('custSubj').value || 'Chem 0620|chem').split('|');
    const subj = subjVal[0], tag = subjVal[1] || 'bio';
    const sub = (document.getElementById('custSub').value || 'Custom').trim();
    const q = (document.getElementById('custQ').value || '').trim();
    const a = (document.getElementById('custA').value || '').trim();
    if (!q || !a) { toast('Enter both a question and answer'); return; }
    const newCard = {
      id: 'custom_' + Date.now() + '_' + randInt(10, 99),
      subj, tag,
      ch: topicNav.ch || `Custom · ${sub}`,
      sub,
      day: state.activeDay,
      fc: { q, a, why: '' }
    };
    state.customCards = state.customCards || [];
    state.customCards.push(newCard);
    rebuildDeck();
    addCardsToToday([newCard], sub, cardKey(newCard));
    document.getElementById('custQ').value = '';
    document.getElementById('custA').value = '';
    toast('Custom concept added to today!');
  };

  document.getElementById('importCardsBtn').onclick = () => document.getElementById('cardsFileInput').click();
  document.getElementById('cardsFileInput').onchange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const merged = new Map((state.customCards || []).map(c => [c.id, c]));
    let added = 0;
    for (const f of files) {
      try {
        const data = JSON.parse(await f.text());
        const arr = Array.isArray(data) ? data : (data.cards || []);
        for (const raw of arr) {
          const norm = normalizeExternalCard(raw);
          if (!norm) continue;
          const prev = merged.get(norm.id);
          if (prev) { if (norm.fc) prev.fc = norm.fc; if (norm.mcq) prev.mcq = norm.mcq; }
          else { merged.set(norm.id, norm); added++; }
        }
      } catch {}
    }
    state.customCards = Array.from(merged.values());
    safeSave(); rebuildDeck(); ensureTodayQueue(true);
    toast(`Imported ${added} concepts`);
    e.target.value = '';
  };

  document.getElementById('resetTodayBtn').onclick = () => {
    if (!confirm('Reset all local progress on this device?')) return;
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    undoStack = [];
    lastShownCard = null;
    rebuildDeck();
    resolveTodaySchedule();
    updateSoundBtn();
    updateUndoUI();
    closeMenu();
    renderStart();
    toast('Progress reset');
  };

  // Done Screen Actions
  document.getElementById('loadMoreBtn').onclick = () => {
    state.drillIds = null; state.drillDoneIds = []; state.drillSeenIds = []; state.drillLabel = '';
    state.extraNewToday = (state.extraNewToday || 0) + 15;
    ensureTodayQueue(true);
    safeSave();
    renderStudy();
  };
  document.getElementById('nextRoundBtn').onclick = () => {
    state.drillIds = null; state.drillDoneIds = []; state.drillSeenIds = []; state.drillLabel = '';
    state.doneRound++;
    state.seenTodayIds = [];
    for (const c of getActiveCards()) ensureCardState(c).dn = false;
    safeSave();
    renderStudy();
  };
  document.getElementById('weakReviewBtn').onclick = () => {
    state.drillIds = null; state.drillDoneIds = []; state.drillSeenIds = []; state.drillLabel = '';
    const active = getActiveCards();
    const ranked = active.slice().sort((a, b) => {
      const sa = ensureCardState(a), sb = ensureCardState(b);
      const wa = scoreCard(sa, 1, a).score + (1 - (sa.ema ?? 0.5)) * 1.5;
      const wb = scoreCard(sb, 1, b).score + (1 - (sb.ema ?? 0.5)) * 1.5;
      return wb - wa;
    });
    state.drillIds = ranked.slice(0, 15).map(c => c.id);
    state.drillDoneIds = [];
    state.drillSeenIds = [];
    state.drillLabel = 'Weakest 15';
    safeSave();
    renderStudy();
  };
  document.getElementById('doneShareBtn').onclick = () => shareSyncLink(true);
  document.getElementById('doneStopBtn').onclick = () => { state.drillIds = null; state.drillDoneIds = []; state.drillSeenIds = []; state.drillLabel = ''; safeSave(); renderStart(); };

  // === KEYBOARD SHORTCUTS ===
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (e.key === 'Escape') closeMenu();
      return;
    }
    if (!document.getElementById('lightbox').classList.contains('hidden')) {
      if (e.key === 'Escape' || e.key === ' ') { e.preventDefault(); closeLightbox(); }
      return;
    }
    if (!document.getElementById('menuBackdrop').classList.contains('hidden')) {
      if (e.key === 'Escape') closeMenu();
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'm' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openMenu('sync'); return; }
    if (k === 'v' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      document.getElementById('soundBtn').click();
      return;
    }
    const onStudyOrDone = !views.study.classList.contains('hidden') || !views.done.classList.contains('hidden');
    if ((k === 'z' || ((e.metaKey || e.ctrlKey) && k === 'z')) && undoStack.length && onStudyOrDone) {
      e.preventDefault(); performUndo(); return;
    }
    if (!views.start.classList.contains('hidden')) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); renderStudy(state.currentCardId); }
      return;
    }
    if (!views.study.classList.contains('hidden')) {
      if (e.key === 'Escape') { e.preventDefault(); renderStart(); return; }
      if (currentMode === 'fc') {
        if (!revealed && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || k === 'w')) {
          e.preventDefault(); revealFlashcard(false);
        } else if (revealed) {
          const map = { '1': 1, 'a': 1, 'arrowleft': 1, '2': 2, 's': 2, 'arrowdown': 2, '3': 3, 'd': 3, 'arrowright': 3, '4': 4, 'f': 4 };
          if (map[k]) { e.preventDefault(); revealed = false; applyRating(currentCard, map[k], { restoreRevealed: true }); renderStudy(); }
        }
      } else if (currentMode === 'mcq') {
        if (!revealed) {
          const map = { '1': 0, 'a': 0, '2': 1, 'b': 1, '3': 2, 'c': 2, '4': 3, 'd': 3 };
          if (map[k] !== undefined && map[k] < mcqOrder.length) { e.preventDefault(); handleMcqPick(map[k]); }
        } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault(); renderStudy();
        }
      }
    }
  });

  // === BOOT ===
  (async function boot() {
    safeLoad();
    rebuildDeck();
    updateSoundBtn();
    updateUndoUI();
    const synced = await checkIncomingSyncUrl();
    resolveTodaySchedule();
    if (synced && state.currentCardId) renderStudy(state.currentCardId);
    else renderStart();
  })();
})();
