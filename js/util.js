/* CRAB CAB — shared helpers */
(function () {
  'use strict';
  const CC = (window.CC = window.CC || {});

  CC.TAU = Math.PI * 2;
  CC.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  CC.lerp = (a, b, t) => a + (b - a) * t;
  CC.rand = (a, b) => a + Math.random() * (b - a);
  CC.randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  CC.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  CC.chance = (p) => Math.random() < p;
  CC.easeOut = (t) => 1 - (1 - t) * (1 - t);
  CC.easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // deterministic hash -> 0..1 for stable per-tile decoration
  CC.hash = function (x, y) {
    let h = (x | 0) * 374761393 + (y | 0) * 668265263;
    h = (h ^ (h >>> 13)) * 1274126177;
    h = h ^ (h >>> 16);
    return ((h >>> 0) % 100000) / 100000;
  };

  CC.roundRect = function (ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  // five-pointed star path, outer radius r
  CC.starPath = function (ctx, cx, cy, r, inner, rot) {
    const ri = r * (inner || 0.46);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (rot || 0) + (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : ri;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  // safe localStorage wrapper (blocked storage must never crash the game)
  CC.store = {
    get(key, fallback) {
      try {
        const v = window.localStorage.getItem(key);
        return v === null ? fallback : v;
      } catch (e) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        window.localStorage.setItem(key, String(val));
      } catch (e) {
        /* ignore */
      }
    },
  };

  CC.prefersReducedMotion = function () {
    try {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };
})();
