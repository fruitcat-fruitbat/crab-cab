/* CRAB CAB — particles, popup text, rings (all in tile space) */
(function () {
  'use strict';
  const CC = window.CC;

  function FX() {
    this.parts = [];
    this.rings = [];
    this.texts = [];
  }

  FX.prototype.clear = function () {
    this.parts.length = 0;
    this.rings.length = 0;
    this.texts.length = 0;
  };

  FX.prototype.part = function (o) {
    if (this.parts.length > 220) return;
    this.parts.push({
      kind: o.kind || 'dot',
      x: o.x, y: o.y, z: o.z || 0,
      vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0,
      g: o.g == null ? -7 : o.g,
      life: 0, max: o.max || 0.5,
      size: o.size || 0.08, color: o.color || '#fff3d4',
      rot: o.rot || 0, vr: o.vr || 0,
      grow: o.grow || 0,
    });
  };

  FX.prototype.ring = function (x, y, color, maxR, life) {
    this.rings.push({ x, y, color: color || '#fff3d4', r: 0.15, maxR: maxR || 1.1, life: 0, max: life || 0.45 });
  };

  FX.prototype.text = function (x, y, str, color, big, life) {
    this.texts.push({ x, y, str, color: color || '#ffe36b', life: 0, max: life || 0.9, big: !!big });
  };

  // --- emitters (tile-space coordinates) ---
  FX.prototype.dust = function (x, y, n) {
    for (let i = 0; i < (n || 5); i++) {
      const a = Math.random() * Math.PI * 2;
      this.part({
        kind: 'dot', x, y, z: 0.05, vx: Math.cos(a) * CC.rand(0.3, 1.1), vy: 0.1,
        vz: CC.rand(0.2, 0.7), g: -1.6, max: CC.rand(0.3, 0.5), size: CC.rand(0.07, 0.14),
        color: i % 2 ? '#f7e2b0' : '#e6c98c', grow: 0.5,
      });
    }
  };

  FX.prototype.splash = function (x, y, n) {
    for (let i = 0; i < (n || 8); i++) {
      const a = -Math.PI / 2 + CC.rand(-1.0, 1.0);
      const sp = CC.rand(1.2, 3.0);
      this.part({
        kind: 'drop', x, y, z: 0.05, vx: Math.cos(a) * sp * 0.7, vy: 0.15,
        vz: -Math.sin(a) * sp, g: -8, max: CC.rand(0.35, 0.6), size: CC.rand(0.06, 0.12),
        color: i % 3 === 0 ? '#e8fbff' : '#9fe6ee',
      });
    }
    this.ring(x, y, 'rgba(230,250,255,.9)', 0.9, 0.45);
  };

  FX.prototype.sparkle = function (x, y, n, color) {
    for (let i = 0; i < (n || 7); i++) {
      const a = CC.rand(0, Math.PI * 2);
      const sp = CC.rand(0.6, 2.2);
      this.part({
        kind: 'star', x, y, z: CC.rand(0.2, 0.6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.35,
        vz: CC.rand(0.6, 1.8), g: -3.5, max: CC.rand(0.4, 0.7), size: CC.rand(0.07, 0.13),
        color: color || '#ffe36b', rot: CC.rand(0, 6), vr: CC.rand(-6, 6),
      });
    }
  };

  FX.prototype.confetti = function (x, y, n) {
    const cols = ['#ff5a3a', '#ffd23f', '#2fb5c4', '#fff3d4', '#8b6fe8', '#7fd15a', '#ff6b8a'];
    for (let i = 0; i < (n || 18); i++) {
      const a = CC.rand(0, Math.PI * 2);
      const sp = CC.rand(0.8, 2.8);
      this.part({
        kind: 'confetti', x, y, z: 0.4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.35,
        vz: CC.rand(1.4, 3.2), g: -7, max: CC.rand(0.6, 1.0), size: CC.rand(0.07, 0.12),
        color: cols[i % cols.length], rot: CC.rand(0, 6), vr: CC.rand(-10, 10),
      });
    }
  };

  FX.prototype.update = function (dt) {
    const P = this.parts;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life += dt;
      if (p.life >= p.max) { P.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.vz += p.g * dt;
      if (p.z < 0) { p.z = 0; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; }
      p.rot += p.vr * dt;
      p.size += p.grow * dt * 0.1;
    }
    const R = this.rings;
    for (let i = R.length - 1; i >= 0; i--) {
      const r = R[i];
      r.life += dt;
      if (r.life >= r.max) { R.splice(i, 1); continue; }
      const k = r.life / r.max;
      r.r = CC.lerp(0.15, r.maxR, CC.easeOut(k));
    }
    const T = this.texts;
    for (let i = T.length - 1; i >= 0; i--) {
      const t = T[i];
      t.life += dt;
      if (t.life >= t.max) T.splice(i, 1);
    }
  };

  CC.FX = FX;
})();
