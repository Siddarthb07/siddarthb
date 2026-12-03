/* =========================================================
   SB-01 · dossier guide mascot
   Watches <html data-page> (set by the page observer) and
   narrates each page. Every page has its own face + gesture.
   ========================================================= */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Per-page script.
   state  : the page's pose: unique face + unique gesture, no repeats
            across pages (wave point inspect refuse think care excited
            scan cheer bow)
   pos    : where SB-01 travels to on this page:
            x/y in viewport units, side (which side of the screen it
            sits on; bubble + pointing arm flip), scale
   lines  : [{ t: text }] advanced by click or reading-time timer */
const SCRIPT = [
  { // 00 · intro
    state: 'wave',
    pos: { x: '53vw', y: '66vh', side: 'left', scale: .78, range: [14, 10] },
    lines: [
      { t: 'Hey, I\u2019m SB-01 — Siddarth\u2019s guide on this site.' },
      { t: 'Five projects, two live experiments, and an honest scoreboard. Scroll \u2014 I\u2019ll chime in where it matters.' }
    ]
  },
  { // 01 · origin
    state: 'point',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .8, range: [8, 5] },
    lines: [
      { t: 'Every beat in this story has a public repo behind it. None of it is retroactive storytelling.' },
      { t: 'The particles behind me? They draw every section \u2014 here, four rotors and their wakes. From here I\u2019ll stay quiet. Click me for intel.' }
    ]
  },
  { // 02 · lab
    state: 'excited',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .85, range: [10, 6] },
    lines: [
      { t: 'These sliders drive demo curves. The BEMT-style and vortex-ring solvers live in the linked repos.' },
      { t: 'Drag the descent rate into the unstable zone. Watch it flip to VORTEX RING.' }
    ]
  },
  { // 03 · anima
    state: 'inspect',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .85, range: [10, 8] },
    lines: [
      { t: 'The dashboard is a demo. TinyLlama council score is 94/100 in council_rollup.json — 6 of 9 models meet the ≥60 bar.' },
      { t: 'HaluEval and TruthfulQA runs are guard smoke tests on fixtures. The repo shows how to re-run them.' }
    ]
  },
  { // 04 · bumblebee
    state: 'think',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .85, range: [10, 8] },
    lines: [
      { t: 'Transformer-free stack: encoder, correlator, coverage gate. Cite or refuse.' },
      { t: 'Sealed pack: CEC 0.134 vs BM25 0.133 in-domain F1 — CIs overlap. OOD refuse is the clearer win.' }
    ]
  },
  { // 05 · corvex
    state: 'refuse',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .85, range: [10, 8] },
    lines: [
      { t: 'Correlate first. Live containment stays locked \u2014 dry-run isolate only, until someone arms it on purpose.' },
      { t: 'Press Play attack in the run feed. Synthetic packs, and honest about what they don\u2019t prove.' }
    ]
  },
  { // 06 · godfather
    state: 'care',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .85, range: [10, 8] },
    lines: [
      { t: 'Scout, Risk, and Session share one desk and fuse into one paper ticket.' },
      { t: 'Risk can only cut size or force cash. The swarm is never allowed to raise risk.' }
    ]
  },
  { // 07 · orqis
    state: 'patch',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .85, range: [10, 8] },
    lines: [
      { t: 'Same detect-before-commit instinct, now aimed at agent ops.' },
      { t: 'Runaway loops get explained, patched, and held for human review. Never a silent push to main.' }
    ]
  },
  { // 08 · path
    state: 'scan',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .8, range: [8, 5] },
    lines: [
      { t: 'The NDA internship has a public twin: a clean-room text-to-SQL rebuild on his GitHub.' }
    ]
  },
  { // 09 · about
    state: 'cheer',
    pos: { x: '97vw', y: '74vh', side: 'right', scale: .85, range: [8, 6] },
    lines: [
      { t: 'Check the credentials list: YC Startup School India, Evex, research under review \u2014 and the football podium.' }
    ]
  },
  { // 10 · contact
    state: 'bow',
    pos: { x: '97vw', y: '18vh', side: 'right', scale: .9, range: [10, 8] },
    lines: [
      { t: 'File closed. Now you know the operator.' },
      { t: 'If it resonated, send the signal.' }
    ]
  }
];

const TYPE_MS = 16;
/* auto-advance: base pause + reading time per character, after typing ends */
const advanceDelay = str => Math.max(9000, 5000 + str.length * 60);

/* Full narration by default on the first NARRATE_PAGES pages;
   after that SB-01 docks in the bottom-right corner with a
   "click me" pill and only talks (and travels) when asked. */
const NARRATE_PAGES = 2;
const DOCK = { x: '97vw', y: '80vh', side: 'right', scale: .78, range: [4, 3] };

export function initMascot(){
  const root   = document.getElementById('sb01');
  const bubble = document.getElementById('sb01Bubble');
  const textEl = document.getElementById('sb01Text');
  const moreEl = document.getElementById('sb01More');
  const close  = document.getElementById('sb01Close');
  const hint   = document.getElementById('sb01Hint');
  const bot    = document.getElementById('sb01Bot');
  if (!root || !bubble) return;

  let page = -1;
  let line = 0;
  let typeTimer = null;
  let advanceTimer = null;
  let quiet = false;       // current mode
  let userMuted = false;   // user hit ×. stay quiet everywhere until re-opened
  let userOpened = false;  // user clicked the bot. stay open on every page until ×

  function setState(s){ root.dataset.state = s; }

  function stopTimers(){
    clearInterval(typeTimer); typeTimer = null;
    clearTimeout(advanceTimer); advanceTimer = null;
  }

  function typeLine(str, done){
    clearInterval(typeTimer);
    if (reduceMotion){
      textEl.textContent = str;
      done?.();
      return;
    }
    let i = 0;
    textEl.innerHTML = '<span class="caret">▍</span>';
    typeTimer = setInterval(() => {
      i++;
      textEl.innerHTML = str.slice(0, i).replace(/</g, '&lt;') + (i < str.length ? '<span class="caret">▍</span>' : '');
      if (i >= str.length){
        clearInterval(typeTimer); typeTimer = null;
        done?.();
      }
    }, TYPE_MS);
  }

  function showLine(){
    const entry = SCRIPT[page];
    if (!entry) return;
    const l = entry.lines[line];
    if (!l) return;
    setState(entry.state);
    bubble.classList.add('show');
    moreEl.hidden = true;
    typeLine(l.t, () => {
      const hasMore = line < entry.lines.length - 1;
      moreEl.hidden = !hasMore;
      if (hasMore){
        clearTimeout(advanceTimer);
        advanceTimer = setTimeout(next, advanceDelay(l.t));
      }
    });
  }

  function next(){
    const entry = SCRIPT[page];
    if (!entry || line >= entry.lines.length - 1) return;
    line++;
    showLine();
  }

  function collapse(){
    quiet = true;
    stopTimers();
    bubble.classList.remove('show');
    moreEl.hidden = true;
    hint.hidden = false;
    travel(DOCK);
  }

  function openGuide(){
    quiet = false;
    hint.hidden = true;
    line = 0;
    travel(SCRIPT[page]?.pos);
    showLine();
  }

  /* organic drift. slow layered sines inside the page's range box,
     so SB-01 wanders around its anchor instead of hovering on a point */
  const drift = document.getElementById('sb01Drift');
  let rangeX = 24, rangeY = 24;
  if (drift && !reduceMotion){
    const t0 = performance.now();
    (function wander(now){
      const t = (now - t0) / 1000;
      const wx = (Math.sin(t * .33) * .62 + Math.sin(t * .71 + 1.7) * .38) * rangeX;
      const wy = (Math.sin(t * .27 + .9) * .58 + Math.sin(t * .59 + 3.1) * .42) * rangeY;
      const rot = Math.sin(t * .21 + 2.2) * 2.2;
      drift.style.transform = `translate(${wx.toFixed(1)}px, ${wy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
      requestAnimationFrame(wander);
    })(t0);
  }

  function travel(pos){
    if (!pos) return;
    root.style.setProperty('--sb-x', pos.x);
    root.style.setProperty('--sb-y', pos.y);
    root.style.setProperty('--sb-scale', String(pos.scale));
    root.dataset.side = pos.side;
    if (pos.range){ rangeX = pos.range[0]; rangeY = pos.range[1]; }
  }

  function setPage(idx){
    if (idx === page) return;
    page = idx;
    line = 0;
    stopTimers();
    setState(SCRIPT[idx]?.state || 'wave');
    if (!userMuted && (idx < NARRATE_PAGES || userOpened)){
      openGuide();
    } else {
      collapse();
    }
  }

  bubble.addEventListener('click', e => {
    if (e.target === close) return;
    clearTimeout(advanceTimer);
    next();
  });

  close.addEventListener('click', () => {
    userMuted = true;
    userOpened = false;
    collapse();
  });

  [bot, hint].forEach(el => el.addEventListener('click', () => {
    if (quiet){
      userMuted = false;
      userOpened = true;
      openGuide();
    } else {
      userOpened = true; // sticky-open once the visitor engages
      next();
    }
  }));

  // Follow the page observer via <html data-page="N">
  new MutationObserver(() => {
    const idx = +(document.documentElement.dataset.page || 0);
    if (!Number.isNaN(idx)) setPage(idx);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-page'] });

  setPage(+(document.documentElement.dataset.page || 0));
}
