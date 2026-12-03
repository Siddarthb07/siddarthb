/* =========================================================
   SB-01 · life
   mascot.js decides what SB-01 says and which face it pulls.
   This layer decides where it is: it perches on the current
   page's panels, flies between them, chases the page when you
   scroll, leans into its turns, edges away from the cursor,
   and dozes off when nobody is around.
   ========================================================= */
(function () {
  'use strict';
  if (matchMedia('(max-width: 720px)').matches) return;          // phones: stays docked
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function start() {
    var root = document.getElementById('sb01');
    if (!root) return;
    var bubble = document.getElementById('sb01Bubble');
    var svg = root.querySelector('.sb01-svg');
    root.classList.add('alive');

    var W = innerWidth, H = innerHeight;
    addEventListener('resize', function () { W = innerWidth; H = innerHeight; });

    var pos = { x: W - 200, y: H - 260 }, vel = { x: 0, y: 0 };
    var box = { w: 160, h: 190 };
    var mouse = { x: -999, y: -999 };
    var lastInput = performance.now();
    var perchIdx = 0, perchUntil = 0, page = -1;

    addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; wake(); }, { passive: true });
    addEventListener('scroll', wake, { passive: true });
    addEventListener('keydown', wake);
    function wake() { lastInput = performance.now(); root.classList.remove('sleep'); }

    function measure() {
      var r = root.getBoundingClientRect();
      if (r.width > 20) { box.w = r.width; box.h = r.height; }
    }
    setInterval(measure, 700);

    function currentPage() {
      return window.__sbSection || null;
    }
    function talking() { return bubble && bubble.classList.contains('show'); }

    /* places to perch on the current page, in visiting order */
    function perches(pg) {
      if (!pg) return [];
      var list = [];
      var add = function (sel, corner) { var el = pg.querySelector(sel); if (el) list.push({ el: el, corner: corner }); };
      add('.head', 'head');
      add('.screen, .op-portrait, .lab-piece', 'top-right');
      add('.case-pull, .thesis, .quote, .stats', 'top-left');
      add('.kpis, .steps, .path-list, .case-meta', 'top-right');
      return list;
    }

    function targetFor(p) {
      var r = p.el.getBoundingClientRect();
      var vis = Math.min(r.bottom, H) - Math.max(r.top, 0);
      if (vis < 140) return null;                                // not really on screen
      var x, y;
      if (p.corner === 'head'){ x = r.right - box.w - 10; y = r.top - box.h * 0.35; }
      else if (p.corner === 'top-left'){ x = r.left - box.w * 0.35; y = r.top - box.h * 0.62; }
      else { x = r.right - box.w * 0.62; y = r.top - box.h * 0.6; }
      return { x: x, y: y };
    }

    function dock() { return { x: W - box.w - 26, y: H - box.h - 22 }; }

    var t0 = performance.now(), last = t0;
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var pg = currentPage();
      var idx = +(document.documentElement.dataset.page || 0);
      if (idx !== page) { page = idx; perchIdx = 0; perchUntil = now + 6500; }

      var list = (idx === 0 || idx === 10) ? [] : perches(pg);   // big-type pages: hang back
      var tgt = null;
      if (talking()) {
        // while talking, sit by the page title so the bubble reads beside it
        tgt = list[0] ? targetFor(list[0]) : null;
        if (!tgt) tgt = { x: W - box.w - 30, y: H - box.h - 70 };
      } else {
        if (now > perchUntil && list.length) { perchIdx = (perchIdx + 1) % list.length; perchUntil = now + 5200 + Math.random() * 3500; }
        for (var k = 0; k < list.length && !tgt; k++) tgt = targetFor(list[(perchIdx + k) % list.length]);
        if (!tgt) tgt = dock();
      }

      // curious but shy: edge away when the cursor gets close
      var cx = pos.x + box.w * 0.7, cy = pos.y + box.h * 0.6;
      var dx = cx - mouse.x, dy = cy - mouse.y, d = Math.hypot(dx, dy);
      if (d < 160 && d > 1 && !talking()) { tgt.x += dx / d * (160 - d) * 0.9; tgt.y += dy / d * (160 - d) * 0.6; }

      // keep inside the viewport, under the HUD
      tgt.x = Math.max(8, Math.min(W - box.w - 8, tgt.x));
      tgt.y = Math.max(64, Math.min(H - box.h - 8, tgt.y));

      // spring flight
      var k1 = reduce ? 1 : 7.5, damp = reduce ? 1 : 5.2;
      vel.x += ((tgt.x - pos.x) * k1 - vel.x * damp) * dt;
      vel.y += ((tgt.y - pos.y) * k1 - vel.y * damp) * dt;
      pos.x += vel.x * dt * (reduce ? 60 : 1) ; pos.y += vel.y * dt * (reduce ? 60 : 1);
      if (reduce) { pos.x = tgt.x; pos.y = tgt.y; }

      root.style.left = pos.x.toFixed(1) + 'px';
      root.style.top = pos.y.toFixed(1) + 'px';
      var side = pos.x + box.w / 2 < W / 2 ? 'left' : 'right';
      if (root.dataset.side !== side) root.dataset.side = side;

      // lean into the flight, thruster works harder when moving
      var speed = Math.hypot(vel.x, vel.y);
      var lean = Math.max(-18, Math.min(18, vel.x * 0.035));
      if (svg) svg.style.transform = 'rotate(' + lean.toFixed(2) + 'deg) scale(' + (1 + Math.min(0.06, speed / 9000)).toFixed(3) + ')';
      root.style.setProperty('--thrust', Math.min(1.8, 1 + speed / 700).toFixed(2));

      // nap after a while
      if (now - lastInput > 22000 && !talking()) root.classList.add('sleep');
      requestAnimationFrame(frame);
    }
    measure();
    requestAnimationFrame(frame);
  }

  // wait for mascot.js to have mounted SB-01
  var tries = 0;
  (function wait() {
    var r = document.getElementById('sb01');
    if (r && (document.getElementById('sb01Text') || {}).textContent) return start();
    if (++tries < 80) setTimeout(wait, 150); else if (r) start();
  })();
})();
