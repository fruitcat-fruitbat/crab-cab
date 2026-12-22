/* CRAB CAB — endless beach layout: rows, lanes, stars, pools */
(function () {
  'use strict';
  const CC = window.CC;
  const COLS = 9;
  const CENTER = 4;
  const MARGIN = 3.2; // tiles a hazard travels off-screen before wrapping
  const SAND_VARIANTS = ['plain', 'shell', 'grass', 'pebble', 'towels', 'plain', 'shell'];
  const OB_KINDS = ['umbrella', 'castle', 'bucket'];

  function mkRow(r, type, extra) {
    return Object.assign(
      { r, type, hazards: [], obstacles: [], star: null, variant: 'plain', poolIndex: -1, landmark: null, touched: false },
      extra || {}
    );
  }

  function World() {
    this.rows = new Map();
    this.maxRow = -1;
    this.poolCount = 0;
    this.stretchCount = 0;
    this._buildOpening();
  }

  World.prototype.row = function (r) {
    return this.rows.get(r) || null;
  };

  World.prototype._add = function (row) {
    this.rows.set(row.r, row);
    if (row.r > this.maxRow) this.maxRow = row.r;
    return row;
  };

  World.prototype._sand = function (r, variant) {
    return this._add(mkRow(r, 'sand', { variant: variant || CC.pick(SAND_VARIANTS) }));
  };

  World.prototype._pool = function (r) {
    const row = this._add(mkRow(r, 'pool', { poolIndex: this.poolCount++, landmark: this.poolCount % 4 }));
    return row;
  };

  /* ---------- authored opening: teaches by play ---------- */
  World.prototype._buildOpening = function () {
    this._sand(0, 'towels');
    const r1 = this._sand(1, 'shell');
    r1.star = { col: CENTER, taken: false, bob: 0 };
    this._sand(-1, 'grass');
    this._sand(-2, 'plain');
    this._sand(-3, 'shell');

    // lane 1: gentle buggies rolling right, fixed train spacing 4.4
    // phase keeps the centre tile clear until ~2.0s (one car just past centre, one left)
    const lane1 = this._add(mkRow(2, 'road'));
    lane1.hazards = [
      { x: 0.7, speed: 1.15, len: 1.5, kind: 'buggy', col: 0, gap: 2.9, spin: 0.3 },
      { x: 5.1, speed: 1.15, len: 1.5, kind: 'buggy', col: 1, gap: 2.9, spin: 1.1 },
      { x: 9.5, speed: 1.15, len: 1.5, kind: 'buggy', col: 3, gap: 2.9, spin: 1.8 },
    ];
    lane1.laneL = 13.2;
    // lane 2: slow vans cruising left, fixed spacing 4.8; centre clear until ~2.4s
    const lane2 = this._add(mkRow(3, 'road'));
    lane2.hazards = [
      { x: 2.8, speed: -1.0, len: 1.95, kind: 'van', col: 2, gap: 2.85, spin: 0.2 },
      { x: 7.6, speed: -1.0, len: 1.95, kind: 'van', col: 4, gap: 2.85, spin: 0.9 },
      { x: 12.4, speed: -1.0, len: 1.95, kind: 'van', col: 5, gap: 2.85, spin: 1.5 },
    ];
    lane2.laneL = 14.4;

    const bar = this._sand(4, 'grass');
    bar.landmark = 'sandbar';

    // gentle channel with broad, slow surfboards; fixed spacing 4.4, phase
    // keeps a board under the centre tile until ~2.5s. Every board has a bob.
    const water = this._add(mkRow(5, 'water'));
    water.hazards = [
      { x: -1.4, speed: 0.85, len: 2.4, col: 0, pattern: 0, gap: 2.0, bob: 0.4 },
      { x: 3.0, speed: 0.85, len: 2.4, col: 1, pattern: 1, gap: 2.0, bob: 2.1 },
      { x: 7.4, speed: 0.85, len: 2.4, col: 2, pattern: 2, gap: 2.0, bob: 4.3 },
    ];
    water.laneL = 13.2;

    this._pool(6);
  };

  /* ---------- procedural stretches ---------- */
  World.prototype.addStretch = function () {
    const start = this.maxRow + 1; // first row after the last pool
    const d = CC.clamp(start / 45, 0, 1); // difficulty ramp
    this.stretchCount++;

    // distance between pools 7..10  =>  a + b + 4 = distance, a,b in 1..3
    let dist = CC.randInt(7, 10);
    if (this.stretchCount === 1) dist = 8;
    let a = CC.randInt(1, 3);
    let b = CC.clamp(dist - 4 - a, 1, 3);
    // re-balance so a+b+4 === dist when clamping trimmed it
    if (a + b + 4 !== dist) {
      a = CC.clamp(dist - 4 - b, 1, 3);
    }

    const runA = CC.chance(0.5) ? 'road' : 'water';
    const runB = CC.chance(0.68) ? (runA === 'road' ? 'water' : 'road') : runA;

    // breathing sand row
    const breathe = this._sand(start);
    this._clutter(breathe, d, 0, 2, -1);

    let r = start + 1;
    for (let i = 0; i < a; i++) this._hazardRow(r++, runA, d, i === 0);

    // star sand row — detour from the direct path
    const starRow = this._sand(r++, CC.pick(['shell', 'grass', 'plain']));
    const side = CC.chance(0.5) ? -1 : 1;
    const off = CC.pick([2, 2, 3, 3, 4]);
    const starCol = CC.clamp(CENTER + side * off, 0, COLS - 1);
    starRow.star = { col: starCol, taken: false, bob: 0 };
    // star rows stay clear of obstacles so the pickup is always reachable

    for (let i = 0; i < b; i++) this._hazardRow(r++, runB, d, i === 0);

    // approach sand row before the pool
    const approach = this._sand(r++);
    this._clutter(approach, d, 0, 2, -1);

    this._pool(r);
  };

  World.prototype._clutter = function (row, d, min, max, avoidCol) {
    const n = CC.randInt(min, max);
    const used = new Set();
    if (avoidCol >= 0) { used.add(avoidCol); }
    for (let i = 0; i < n; i++) {
      let col;
      let tries = 0;
      do {
        col = CC.randInt(0, COLS - 1);
        tries++;
      } while ((used.has(col) || used.has(col - 1) || used.has(col + 1) || col === CENTER) && tries < 30);
      if (used.has(col) || col === CENTER) continue;
      used.add(col);
      row.obstacles.push({ col, kind: CC.pick(OB_KINDS), seed: CC.hash(col, row.r) });
    }
  };

  World.prototype._hazardRow = function (r, type, d, firstInRun) {
    const row = this._add(mkRow(r, type));
    if (type === 'road') {
      // lane train: one shared speed, 3 cars evenly spaced around a cycle
      const mag = CC.clamp(CC.lerp(1.15, 2.15, d) * CC.rand(0.92, 1.08), 1.0, 2.3);
      const sign = CC.chance(0.5) ? 1 : -1;
      const count = 3;
      const spacing = CC.clamp(CC.lerp(5.7, 4.3, d) * CC.rand(0.97, 1.03), 4.3, 5.7);
      const L = count * spacing;
      const phase = CC.rand(0, L);
      const kinds = ['buggy', 'van', 'pickup'];
      const laneCol = CC.randInt(0, CC.Art.VEH_COLORS.length - 1);
      for (let i = 0; i < count; i++) {
        const kind = CC.pick(kinds);
        const len = kind === 'van' ? 1.95 : kind === 'pickup' ? 1.75 : 1.5;
        row.hazards.push({
          x: -2 + ((phase + i * spacing) % L),
          speed: mag * sign,
          len,
          kind,
          col: laneCol,
          gap: spacing - len,
          spin: CC.rand(0, 6),
          skin: CC.pick(CC.Art.SKIN),
          hair: CC.pick(CC.Art.HAIR),
        });
      }
      row.laneL = L;
    } else {
      // surfboard train: 3-4 equal boards, shared speed, even centre spacing
      const mag = CC.clamp(CC.lerp(0.82, 1.4, d) * CC.rand(0.94, 1.06), 0.82, 1.4);
      const sign = CC.chance(0.5) ? 1 : -1;
      const count = CC.randInt(3, 4);
      const spacing = CC.clamp(CC.lerp(4.4, 4.0, d) * CC.rand(0.98, 1.02), 4.0, 4.4);
      const L = count * spacing;
      const phase = CC.rand(0, L);
      const len = CC.rand(2.4, 2.5);
      for (let i = 0; i < count; i++) {
        row.hazards.push({
          x: -2 + ((phase + i * spacing) % L),
          speed: mag * sign,
          len,
          col: CC.randInt(0, CC.Art.BOARD_COLORS.length - 1),
          pattern: CC.randInt(0, 2),
          gap: spacing - len,
          bob: CC.rand(0, 6),
        });
      }
      row.laneL = L;
    }
    void firstInRun;
    return row;
  };

  /* ---------- runtime ---------- */
  World.prototype.ensure = function (upTo) {
    let guard = 0;
    while (this.maxRow < upTo && guard++ < 40) this.addStretch();
  };

  World.prototype.prune = function (below) {
    const kill = [];
    this.rows.forEach((row, r) => { if (r < below) kill.push(r); });
    kill.forEach((r) => this.rows.delete(r));
  };

  World.prototype.update = function (dt, focusRow) {
    this.ensure(focusRow + 18);
    this.prune(focusRow - 9);
    const lo = focusRow - 6, hi = focusRow + 20;
    this.rows.forEach((row) => {
      if (row.r < lo || row.r > hi) return;
      if (row.star) row.star.bob += dt;
      if (!row.hazards.length) return;
      const isWater = row.type === 'water';
      const L = row.laneL;
      for (let i = 0; i < row.hazards.length; i++) {
        const h = row.hazards[i];
        h.x += h.speed * dt;
        if (!isWater) h.spin += Math.abs(h.speed) * dt * 2.4;
        const half = h.len / 2;
        if (L) {
          // wrap the whole train on a common cycle, keeping the overshoot
          if (h.speed > 0 && h.x > L - 2) h.x -= L;
          else if (h.speed < 0 && h.x < -2) h.x += L;
        } else if (h.speed > 0 && h.x - half > COLS + MARGIN) {
          h.x = -MARGIN - half - h.gap;
        } else if (h.speed < 0 && h.x + half < -MARGIN) {
          h.x = COLS + MARGIN + half + h.gap;
        }
      }
    });
  };

  World.prototype.initialSpeedHint = function () { return 0; };

  CC.World = World;
  CC.COLS = COLS;
  CC.CENTER = CENTER;
})();
