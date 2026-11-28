// Base Rate — what a positive result really means.
// No dependencies, no network, no storage. State lives in the URL hash so any view can be shared.

const SRC = {
  gig: { text: 'Gigerenzer, Gaissmaier, Kurz-Milcke, Schwartz & Woloshin (2007), “Helping Doctors and Patients Make Sense of Health Statistics”, Psychological Science in the Public Interest 8(2).', url: 'https://pubmed.ncbi.nlm.nih.gov/26161749/' },
  cochrane: { text: 'Dinnes et al. (2022), “Rapid, point-of-care antigen tests for diagnosis of SARS-CoV-2 infection”, Cochrane Database of Systematic Reviews, CD013705.pub3.', url: 'https://www.cochrane.org/CD013705' },
  gil: { text: 'Gil, Accurti, Santacruz, Plana & Nicolaides (2017), “Analysis of cell-free DNA in maternal blood in screening for aneuploidies: updated meta-analysis”, Ultrasound in Obstetrics & Gynecology 50(3).', url: 'https://pubmed.ncbi.nlm.nih.gov/28397325/' },
  liang: { text: 'Liang, Yuksekgonul, Mao, Wu & Zou (2023), “GPT detectors are biased against non-native English writers”, Patterns 4(7).', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10382961/' },
  nrc: { text: 'National Research Council (2003), “The Polygraph and Lie Detection”, Executive Summary, Table S-1.', url: 'https://www.nationalacademies.org/read/10420/chapter/2' },
};

const PRESETS = [
  { id: 'mammogram', label: 'Screening mammogram', p: 0.01, s: 0.9, f: 0.09,
    units: 'women', ctx: 'having a routine screening mammogram', has: ['has breast cancer', 'have breast cancer'], tool: 'The mammogram', posNoun: 'positive mammograms',
    bigPos: 'chance it is cancer', bigNeg: 'chance of cancer despite a negative result',
    note: 'The textbook version of the problem, exactly as it was put to 160 gynecologists in 2007. Most answered 81% or 90%.',
    src: [['gig', 'Problem as stated in the paper: 1% prevalence, 90% sensitivity, 9% false-positive rate.', 'published']] },
  { id: 'covid-sym', label: 'Rapid COVID test, with symptoms', p: 0.2, s: 0.73, f: 0.009,
    units: 'people with symptoms', ctx: 'taking a rapid antigen test', has: ['has COVID-19', 'have COVID-19'], tool: 'The test', posNoun: 'positive tests',
    bigPos: 'chance it is COVID', bigNeg: 'chance of COVID despite a negative test',
    note: 'With symptoms during a wave, COVID is common among the people testing — so a positive is very believable. Look at the negative tab: that is where rapid tests are weak.',
    src: [['cochrane', 'Average sensitivity 73.0% and specificity 99.1% in people with symptoms.', 'published'], [null, 'The 20% base rate is illustrative — it swings widely with the season.', 'illustrative']] },
  { id: 'covid-nosym', label: 'Rapid COVID test, no symptoms', p: 0.01, s: 0.547, f: 0.003,
    units: 'people without symptoms', ctx: 'taking a rapid antigen test', has: ['has COVID-19', 'have COVID-19'], tool: 'The test', posNoun: 'positive tests',
    bigPos: 'chance it is COVID', bigNeg: 'chance of COVID despite a negative test',
    note: 'Same kind of test, different crowd. Without symptoms far fewer people have it, and the test catches fewer of them.',
    src: [['cochrane', 'Average sensitivity 54.7% and specificity 99.7% in people without symptoms.', 'published'], [null, 'The 1% base rate is illustrative.', 'illustrative']] },
  { id: 'nipt-25', label: 'Prenatal DNA screen, age 25', p: 0.001, s: 0.997, f: 0.0004,
    units: 'pregnancies', who: 'that', ctx: 'screened with a cell-free DNA test (NIPT)', has: ['is affected by Down syndrome', 'are affected by Down syndrome'], tool: 'The screen', posNoun: 'high-risk results',
    bigPos: 'chance the result is right', bigNeg: 'chance of a missed case after a low-risk result',
    note: 'One of the most accurate screening tests there is — and for a younger mother a "high-risk" result is still wrong surprisingly often. That is why it is followed by a diagnostic test.',
    src: [['gil', 'Pooled detection rate 99.7%, false-positive rate 0.04% for trisomy 21 in singleton pregnancies.', 'published'], [null, 'Base rate of roughly 1 in 1,000 at maternal age 25 is an approximation.', 'approximate']] },
  { id: 'nipt-40', label: 'Prenatal DNA screen, age 40', p: 0.01, s: 0.997, f: 0.0004,
    units: 'pregnancies', who: 'that', ctx: 'screened with a cell-free DNA test (NIPT)', has: ['is affected by Down syndrome', 'are affected by Down syndrome'], tool: 'The screen', posNoun: 'high-risk results',
    bigPos: 'chance the result is right', bigNeg: 'chance of a missed case after a low-risk result',
    note: 'The identical test. The only thing that changed is the base rate — about ten times higher at 40 — and the same result now means something quite different.',
    src: [['gil', 'Pooled detection rate 99.7%, false-positive rate 0.04%.', 'published'], [null, 'Base rate of roughly 1 in 100 at maternal age 40 is an approximation.', 'approximate']] },
  { id: 'hiv', label: 'HIV test, low-risk person', p: 0.0001, s: 0.999, f: 0.0001,
    units: 'low-risk people', ctx: 'taking an HIV test', has: ['has HIV', 'have HIV'], tool: 'The test', posNoun: 'positive tests',
    bigPos: 'chance it is HIV', bigNeg: 'chance of HIV despite a negative test',
    note: 'An extraordinarily accurate test meeting an extraordinarily rare condition: about a coin flip. With known risk factors the base rate — and the answer — is entirely different.',
    src: [['gig', 'Teaching example: about 1 in 10,000 low-risk people infected, sensitivity 99.9%, false-positive rate 0.01%, giving roughly 50%.', 'textbook']] },
  { id: 'ai-detector', label: 'AI-writing detector', p: 0.1, s: 0.85, f: 0.01,
    units: 'student essays', who: 'that', ctx: 'run through an AI-writing detector', has: ['was written with AI', 'were written with AI'], tool: 'The detector', posNoun: 'flagged essays',
    bigPos: 'chance a flagged essay really used AI', bigNeg: 'chance an unflagged essay used AI',
    note: 'Taking a vendor-style claim of a 1% false-positive rate at face value: in a course of 1,000 essays, about 9 honest students are accused. Independent studies have found much higher error rates.',
    src: [[null, 'All three numbers are illustrative; a 1% false-positive rate is the order of magnitude vendors have claimed.', 'illustrative']] },
  { id: 'ai-nonnative', label: 'AI detector, non-native English', p: 0.1, s: 0.85, f: 0.55,
    units: 'essays by non-native English writers', who: 'that', ctx: 'run through an AI-writing detector', has: ['was written with AI', 'were written with AI'], tool: 'The detector', posNoun: 'flagged essays',
    bigPos: 'chance a flagged essay really used AI', bigNeg: 'chance an unflagged essay used AI',
    note: 'In one study, detectors labelled more than half of genuine essays by non-native English writers as AI-generated. At that error rate a flag is close to meaningless — and it lands on one group.',
    src: [['liang', 'Seven detectors misclassified more than half of human-written TOEFL essays as AI-generated; 55% is used here.', 'published'], [null, 'Base rate and sensitivity are illustrative.', 'illustrative']] },
  { id: 'polygraph', label: 'Lie-detector screening', p: 0.001, s: 0.8, f: 0.16,
    units: 'employees', ctx: 'given a polygraph security screening', has: ['is a spy', 'are spies'], tool: 'The polygraph', posNoun: 'failed tests',
    bigPos: 'chance someone who fails is a spy', bigNeg: 'chance someone who passes is a spy',
    note: 'The US National Research Council’s own worked example: to catch 8 of 10 spies among 10,000 employees, about 1,600 loyal people fail too.',
    src: [['nrc', 'Hypothetical population of 10,000 with 10 spies: 1,606 fail, of whom 8 are spies.', 'published']] },
  { id: 'custom', label: 'Your own numbers', p: 0.02, s: 0.95, f: 0.05,
    units: 'people', ctx: 'taking the test', has: ['has the condition', 'have the condition'], tool: 'The test', posNoun: 'positive results',
    bigPos: 'chance it is real', bigNeg: 'chance it was missed', note: 'Set the three numbers yourself.', src: [] },
];

const $ = (id) => document.getElementById(id);
const state = { preset: PRESETS[0], p: 0.01, s: 0.9, f: 0.09, tab: 'pos', step: 3, t: 1 };

// ---- number helpers ---------------------------------------------------------------------
const P_MIN = Math.log10(0.00001), P_MAX = Math.log10(0.9);
const F_MIN = Math.log10(0.00001), F_MAX = Math.log10(0.7);
const toSlider = (v, lo, hi) => Math.round(((Math.log10(v) - lo) / (hi - lo)) * 1000);
const fromSlider = (x, lo, hi) => 10 ** (lo + (x / 1000) * (hi - lo));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const nf = new Intl.NumberFormat('en-US');
const sig = (v, n = 3) => Number(v.toPrecision(n));
function pct(v) {
  const x = v * 100;
  if (x >= 99.95) return '>99.9%';
  if (x >= 10) return `${Math.round(x)}%`;
  if (x >= 1) return `${sig(x, 2)}%`;
  if (x >= 0.01) return `${sig(x, 2)}%`;
  if (x <= 0) return '0%';
  return '<0.01%';
}
const oneIn = (v) => (v > 0 ? `1 in ${nf.format(sig(1 / v, 2))}` : 'never');

export function compute(p, s, f) {
  const ppv = (p * s) / (p * s + (1 - p) * f || 1e-300);
  const miss = (p * (1 - s)) / (p * (1 - s) + (1 - p) * (1 - f) || 1e-300); // chance of having it after a negative
  const ppv2 = (ppv * s) / (ppv * s + (1 - ppv) * f || 1e-300);
  return { ppv, miss, ppv2 };
}

/** Pick a crowd size whose whole-number counts tell the same story as the exact maths. */
export function crowd(p, s, f) {
  const { ppv } = compute(p, s, f);
  let best = null;
  for (const N of [100, 1000, 10000, 100000]) {
    const D = Math.round(N * p), H = N - D;
    const TP = Math.round(D * s), FP = Math.round(H * f);
    const c = { N, D, H, TP, FN: D - TP, FP, TN: H - FP };
    best = c;
    if (D < 1 || TP + FP < 1) continue;
    const shown = TP / (TP + FP);
    if (Math.abs(shown - ppv) <= 0.006 && Math.abs(TP / D - s) <= 0.06) return c;
  }
  return best;
}

const notHave = (v) => ({ have: 'do not', are: 'are not', were: 'were not' }[v.has[1].split(' ')[0]] || 'do not');
// ---- story ----------------------------------------------------------------------------------
function story() {
  const { p, s, f, preset: v } = state;
  const c = crowd(p, s, f);
  const m = compute(p, s, f);
  const P = c.TP + c.FP, NEG = c.FN + c.TN;
  const has = (n) => v.has[n === 1 ? 0 : 1];
  const b = (n, cls) => `<b${cls ? ` class="${cls}"` : ''}>${nf.format(n)}</b>`;
  let html, big, label;
  if (state.tab === 'pos') {
    big = pct(m.ppv);
    label = v.bigPos;
    if (c.D < 1) html = `At this base rate fewer than 1 in ${nf.format(c.N)} ${v.units} ${v.has[1]} — too rare to draw. A positive result would be real about ${pct(m.ppv)} of the time (${oneIn(m.ppv)}).`;
    else {
      const missed = c.FN ? ` and misses ${nf.format(c.FN)}` : '';
      const fp = c.FP ? `But it also flags ${b(c.FP, 'flag')} of the ${nf.format(c.H)} ${v.who || 'who'} ${notHave(v)}.`
        : `Among the ${nf.format(c.H)} others it flags almost nobody.`;
      html = `Picture ${b(c.N)} ${v.units} ${v.ctx}. ${b(c.D, 'has')} of them ${has(c.D)}. ${v.tool} ${c.D === 1 && c.TP === 1 ? 'flags that one' : `flags ${b(c.TP, 'has')} of ${c.D === 1 ? 'that one' : `those ${nf.format(c.D)}`}`}${missed}. ${fp} ` +
        `That makes ${b(P)} ${v.posNoun} — and ${c.TP === P ? 'all' : 'only'} ${b(c.TP, 'has')} of them ${c.TP === 1 ? 'is' : 'are'} real.`;
    }
  } else {
    big = pct(m.miss);
    label = v.bigNeg;
    html = `Of the same ${b(c.N)} ${v.units}, ${b(NEG)} get a negative result. ${c.FN ? `${b(c.FN, 'has')} of them ${has(c.FN)} anyway — the test missed ${c.FN === 1 ? 'it' : 'them'}.` : `At this scale essentially none of them ${v.has[1]}.`} ` +
      `After a negative result the chance is about ${pct(m.miss)}${m.miss > 0 && m.miss < 0.2 ? ` (${oneIn(m.miss)})` : ''}, down from ${pct(p)} before the test.`;
  }
  return { c, m, html, big, label };
}

// ---- crowd drawing ----------------------------------------------------------------------------
const canvas = $('crowd');
const ctx = canvas.getContext('2d');
let layout = null;

function mulberry(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function buildLayout(c) {
  const rect = canvas.parentElement.getBoundingClientRect();
  const W = Math.max(200, rect.width), H = Math.max(160, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const N = c.N, P = c.TP + c.FP;
  const LABEL = 20, GAP = 10;
  const usable = H - 2 * LABEL - GAP;
  let cols = Math.max(1, Math.ceil(Math.sqrt((N * W) / usable)));
  let cell;
  for (;;) {
    const rows = Math.ceil(P / cols) + Math.ceil((N - P) / cols);
    cell = Math.min(W / cols, usable / rows, 30);
    if (cell * rows <= usable + 0.5 || cols > N) break;
    cols++;
  }
  const x0 = (W - cols * cell) / 2;
  const rowsP = Math.ceil(P / cols);
  // sorted order: TP, FP | FN, TN
  const types = new Uint8Array(N); // 0 TP, 1 FP, 2 FN, 3 TN
  types.fill(1, c.TP, P); types.fill(2, P, P + c.FN); types.fill(3, P + c.FN);
  const sx = new Float32Array(N), sy = new Float32Array(N), rx = new Float32Array(N), ry = new Float32Array(N);
  const yPos = LABEL, yNeg = LABEL + rowsP * cell + GAP + LABEL;
  for (let i = 0; i < N; i++) {
    const k = i < P ? i : i - P;
    sx[i] = x0 + (k % cols) * cell + cell / 2;
    sy[i] = (i < P ? yPos : yNeg) + Math.floor(k / cols) * cell + cell / 2;
  }
  const perm = Array.from({ length: N }, (_, i) => i);
  const rnd = mulberry(N * 7 + c.D * 13 + P);
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const rowsAll = Math.ceil(N / cols);
  const yScatter = (H - rowsAll * cell) / 2;
  for (let i = 0; i < N; i++) {
    const k = perm[i];
    rx[i] = x0 + (k % cols) * cell + cell / 2;
    ry[i] = yScatter + Math.floor(k / cols) * cell + cell / 2;
  }
  layout = { W, H, N, P, cell, types, sx, sy, rx, ry, yPos, yNeg, x0, c };
}

function draw() {
  if (!layout) return;
  const { W, H, N, cell, types, sx, sy, rx, ry, c } = layout;
  const css = getComputedStyle(document.documentElement);
  const col = { has: css.getPropertyValue('--has').trim(), flag: css.getPropertyValue('--flag').trim(), rest: css.getPropertyValue('--rest').trim(), muted: css.getPropertyValue('--muted').trim() };
  const t = state.t, step = state.step;
  const ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  ctx.clearRect(0, 0, W, H);
  const r = Math.max(0.55, cell * 0.36);
  const tiny = cell < 4.5;
  const focusNeg = state.tab === 'neg' && step === 3;
  const focusPos = state.tab === 'pos' && step === 3;

  for (const type of [3, 1, 2, 0]) {
    // What does this group look like at the current step?
    let fill = col.rest, ring = null, alpha = 1;
    if (type === 0) { if (step >= 2) fill = col.has; else if (step === 1) { fill = null; ring = col.has; } }
    if (type === 2) { if (step >= 1) { fill = null; ring = col.has; } }
    if (type === 1 && step >= 2) fill = col.flag;
    if (focusNeg && type < 2) alpha = 0.22;
    if (focusPos && type >= 2) alpha = type === 3 ? 0.6 : 0.75;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      if (types[i] !== type) continue;
      const x = rx[i] + (sx[i] - rx[i]) * ease, y = ry[i] + (sy[i] - ry[i]) * ease;
      if (tiny && (type === 0 || type === 2) && step >= 1) { const rr = Math.max(r, 2.4); ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, Math.PI * 2); }
      else if (tiny) ctx.rect(x - r, y - r, r * 2, r * 2);
      else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
    }
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    else if (tiny) { ctx.fillStyle = ring; ctx.globalAlpha = alpha * 0.55; ctx.fill(); }
    else { ctx.strokeStyle = ring; ctx.lineWidth = Math.max(1.2, r * 0.42); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  if (step === 3 && t > 0.9) {
    ctx.globalAlpha = (t - 0.9) * 10;
    ctx.fillStyle = col.muted;
    ctx.font = '600 12.5px system-ui, sans-serif';
    ctx.textBaseline = 'alphabetic';
    const v = state.preset;
    ctx.fillText(`${nf.format(c.TP + c.FP)} ${v.posNoun}`, layout.x0, layout.yPos - 6);
    ctx.fillText(`${nf.format(c.FN + c.TN)} negative`, layout.x0, layout.yNeg - 6);
    ctx.globalAlpha = 1;
  }
}

let raf = 0;
function animateTo(target) {
  cancelAnimationFrame(raf);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { state.t = target; draw(); return; }
  const from = state.t, start = performance.now(), dur = 900;
  const tick = (now) => {
    const k = clamp((now - start) / dur, 0, 1);
    state.t = from + (target - from) * k;
    draw();
    if (k < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

// ---- rendering -----------------------------------------------------------------------------------
function captions(c) {
  const v = state.preset;
  const not = v.has[1].replace(/^(have|are|were)\b/, (w) => ({ have: 'do not', are: 'are not', were: 'were not' }[w]));
  return [
    `Here are ${nf.format(c.N)} ${v.units} ${v.ctx}.`,
    `${nf.format(c.D)} of them ${v.has[c.D === 1 ? 0 : 1]} — nobody knows which yet.`,
    `${v.tool} flags ${nf.format(c.TP)} of the ${nf.format(c.D)}. It also flags ${nf.format(c.FP)} of the ${nf.format(c.H)} ${v.who || 'who'} ${not}.`,
    `Line up everyone who was flagged: ${nf.format(c.TP + c.FP)}. Only ${nf.format(c.TP)} ${c.TP === 1 ? 'is' : 'are'} real.`,
  ];
}

function render({ relayout = true } = {}) {
  const st = story();
  $('big-num').textContent = st.big;
  $('big-label').textContent = st.label;
  $('story').innerHTML = st.html;
  document.querySelector('.result').classList.toggle('neg', state.tab === 'neg');
  const c = st.c, v = state.preset;
  $('legend').innerHTML =
    `<li><span class="sw tp"></span><b>${nf.format(c.TP)}</b> flagged correctly</li>` +
    `<li><span class="sw fp"></span><b>${nf.format(c.FP)}</b> flagged by mistake</li>` +
    `<li><span class="sw fn"></span><b>${nf.format(c.FN)}</b> missed by the test</li>` +
    `<li><span class="sw tn"></span><b>${nf.format(c.TN)}</b> correctly cleared</li>`;
  canvas.setAttribute('aria-label', $('story').textContent);
  $('p-hint').textContent = `That is about ${oneIn(state.p)} ${v.units}.`;
  $('again-text').innerHTML = state.tab === 'pos' && st.m.ppv < 0.999
    ? `A first positive moves the chance from ${pct(state.p)} to <b>${pct(st.m.ppv)}</b>. If a second, independent test is also positive, it rises to <b>${pct(st.m.ppv2)}</b>. Each result is a step, not a verdict — the first positive mostly earns you a better test.`
    : `Two independent positives in a row would put the chance at <b>${pct(st.m.ppv2)}</b>.`;
  $('step-caption').textContent = state.walking ? captions(c)[state.step] : '';
  if (relayout || !layout) buildLayout(c);
  draw();
}

function syncInputs() {
  $('p-range').value = toSlider(state.p, P_MIN, P_MAX);
  $('f-range').value = toSlider(state.f, F_MIN, F_MAX);
  $('s-range').value = (state.s * 100).toFixed(1);
  $('p-num').value = sig(state.p * 100, 3);
  $('s-num').value = sig(state.s * 100, 4);
  $('f-num').value = sig(state.f * 100, 3);
}
function writeHash() {
  const q = `p=${sig(state.p * 100, 4)}&s=${sig(state.s * 100, 4)}&f=${sig(state.f * 100, 4)}&k=${state.preset.id}`;
  history.replaceState(null, '', `#${q}`);
}
function setPreset(v, { keepNumbers = false } = {}) {
  state.preset = v;
  if (!keepNumbers) { state.p = v.p; state.s = v.s; state.f = v.f; }
  for (const b of $('presets').children) b.setAttribute('aria-selected', String(b.dataset.id === v.id));
  $('scenario-note').textContent = v.note;
  syncInputs();
}
function changed() { writeHash(); render(); }

function init() {
  for (const v of PRESETS) {
    const b = document.createElement('button');
    b.textContent = v.label;
    b.dataset.id = v.id;
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { setPreset(v); stopWalk(); changed(); });
    $('presets').append(b);
  }
  const seen = new Set();
  for (const v of PRESETS) for (const [key, what, tag] of v.src) {
    const id = v.label + what;
    if (seen.has(id)) continue;
    seen.add(id);
    const li = document.createElement('li');
    const s = key ? SRC[key] : null;
    li.innerHTML = `<strong>${v.label}.</strong> ${what} <span class="tag">${tag}</span>` + (s ? `<br><a href="${s.url}" rel="noopener">${s.text}</a>` : '');
    $('source-list').append(li);
  }

  // URL state
  const h = new URLSearchParams(location.hash.slice(1));
  const fromUrl = PRESETS.find((v) => v.id === h.get('k'));
  setPreset(fromUrl || PRESETS[0]);
  const num = (k, lo, hi) => { const x = parseFloat(h.get(k)); return Number.isFinite(x) ? clamp(x / 100, lo, hi) : null; };
  const hp = num('p', 0.00001, 0.9), hs = num('s', 0.01, 1), hf = num('f', 0.00001, 0.7);
  if (hp !== null) state.p = hp;
  if (hs !== null) state.s = hs;
  if (hf !== null) state.f = hf;
  if (h.has('p')) $('quiz').hidden = true; // arriving via a shared link: go straight to the numbers
  syncInputs();

  const bind = (rangeId, numId, read, write) => {
    $(rangeId).addEventListener('input', (e) => { write(read(parseFloat(e.target.value), true)); syncNums(rangeId); stopWalk(); changed(); });
    $(numId).addEventListener('change', (e) => { const x = parseFloat(e.target.value); if (Number.isFinite(x)) write(read(x, false)); syncInputs(); stopWalk(); changed(); });
  };
  const syncNums = (skip) => { const keep = $(skip).value; syncInputs(); $(skip).value = keep; };
  bind('p-range', 'p-num', (x, slider) => (slider ? fromSlider(x, P_MIN, P_MAX) : clamp(x / 100, 0.00001, 0.9)), (v) => { state.p = sig(v, 3); });
  bind('s-range', 's-num', (x) => clamp(x / 100, 0.01, 1), (v) => { state.s = v; });
  bind('f-range', 'f-num', (x, slider) => (slider ? fromSlider(x, F_MIN, F_MAX) : clamp(x / 100, 0.00001, 0.7)), (v) => { state.f = sig(v, 3); });

  $('tab-pos').addEventListener('click', () => setTab('pos'));
  $('tab-neg').addEventListener('click', () => setTab('neg'));
  $('copy-link').addEventListener('click', async () => {
    writeHash();
    try { await navigator.clipboard.writeText(location.href); $('copied').textContent = 'Copied.'; }
    catch { $('copied').textContent = 'Copy the address from your browser bar.'; }
    setTimeout(() => { $('copied').textContent = ''; }, 2500);
  });
  $('walk').addEventListener('click', () => { state.walking = true; state.tab = 'pos'; setTab('pos', false); goStep(0); });
  $('next').addEventListener('click', () => goStep(Math.min(3, state.step + 1)));
  $('back').addEventListener('click', () => goStep(Math.max(0, state.step - 1)));

  for (const b of document.querySelectorAll('.answers button')) {
    b.addEventListener('click', () => {
      const right = b.dataset.a === '10';
      for (const o of document.querySelectorAll('.answers button')) { o.disabled = true; if (o.dataset.a === '10') o.classList.add('right'); }
      if (!right) b.classList.add('wrong');
      const vd = $('verdict');
      vd.hidden = false;
      vd.innerHTML = (right ? '<strong>Right — about 1 in 10.</strong> ' : '<strong>It is about 10%: 9 of the 98 women who test positive.</strong> ') +
        (right ? 'Only about one in five of the gynecologists got there; most answered 81% or 90%.' : 'You are in good company: most of the 160 gynecologists answered 81% or 90%, and only about one in five chose correctly.') +
        ' The picture below shows where the other 89 positives come from.';
    });
  }

  let resizeTimer;
  new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => render(), 80); }).observe(canvas.parentElement);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => draw());
  render();
}

function setTab(tab, rerender = true) {
  state.tab = tab;
  $('tab-pos').setAttribute('aria-selected', String(tab === 'pos'));
  $('tab-neg').setAttribute('aria-selected', String(tab === 'neg'));
  if (tab === 'neg') stopWalk();
  if (rerender) render({ relayout: false });
}
function goStep(step) {
  const was = state.step;
  state.step = step;
  $('walk').textContent = '↺ Start over';
  $('next').hidden = step === 3;
  $('back').hidden = step === 0;
  render({ relayout: false });
  if (step === 3 && was !== 3) animateTo(1);
  else if (step !== 3 && was === 3) animateTo(0);
  else { cancelAnimationFrame(raf); state.t = step === 3 ? 1 : 0; draw(); }
}
function stopWalk() {
  if (!state.walking) return;
  state.walking = false;
  state.step = 3;
  state.t = 1;
  cancelAnimationFrame(raf);
  $('walk').textContent = '▶ Walk me through it';
  $('next').hidden = true;
  $('back').hidden = true;
}

if (typeof document !== 'undefined') init();
