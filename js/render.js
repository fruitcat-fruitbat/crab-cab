/* CRAB CAB — renderer part 1: layout, rows, beach surfaces */
(function () {
  'use strict';
  const CC = window.CC;
  const Art = CC.Art;

  const R = (CC.Render = {
    canvas: null, ctx: null,
    W: 0, H: 0, dpr: 1,
    tile: 48, ox: 0, boardW: 432, anchorY: 500,
    camRow: 0,
    reduceMotion: false,
  });

  R.resize = function () {
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (W === R.W && H === R.H && dpr === R.dpr) return;
    R.W = W; R.H = H; R.dpr = dpr;
    const c = R.canvas;
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
    c.style.width = W + 'px';
    c.style.height = H + 'px';
    R.ctx = c.getContext('2d');
    R.tile = CC.clamp(Math.min(W / 9.7, H / 11.2), 24, 86);
    R.boardW = R.tile * CC.COLS;
    R.ox = (W - R.boardW) / 2;
    R.anchorY = Math.round(H * (H < 560 ? 0.66 : 0.71));
  };

  R.sx = function (x) { return R.ox + (x + 0.5) * R.tile; };
  R.sy = function (row) { return R.anchorY - (row - R.camRow) * R.tile; };

  // Choose an attract camera so the start crab sits above the prompt and the
  // first tide pool (row 6) is visible below the title when there is room.
  R.attractCam = 0.35;
  R.fitAttractCam = function () {
    const title = document.getElementById('titleWrap');
    const att = document.getElementById('attract');
    if (!title || !att) { R.attractCam = 0.35; return; }
    const tr = title.getBoundingClientRect();
    const ar = att.getBoundingClientRect();
    const t = R.tile;
    const topLimit = tr.bottom + t * 0.55;
    const botLimit = ar.top - t * 0.5;
    const cMin = 6 - (R.anchorY - topLimit) / t;
    const cMax = (botLimit - R.anchorY) / t;
    const c = cMin <= cMax ? (cMin + cMax) / 2 : cMax;
    R.attractCam = CC.clamp(c, -0.2, 4);
  };

  R.begin = function () {
    const ctx = R.ctx;
    ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
  };

  /* ---------- sand base ---------- */
  R.sandFill = function (ctx, sy, tile, seed, full) {
    const x = full ? 0 : R.ox, w = full ? R.W : R.boardW;
    const y0 = sy - tile / 2 - 0.6, h = tile + 1.2;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    const v = (seed % 2 === 0);
    g.addColorStop(0, v ? '#f8e3ae' : '#f6dea4');
    g.addColorStop(1, v ? '#f1d79a' : '#f3dba0');
    ctx.fillStyle = g;
    ctx.fillRect(x, y0, w, h);
  };

  R.sandGrain = function (ctx, row, sy, tile) {
    const y0 = sy - tile / 2, x0 = R.ox;
    // speckles
    for (let i = 0; i < 16; i++) {
      const h1 = CC.hash(i * 7 + 1, row.r * 13);
      const h2 = CC.hash(i * 11 + 3, row.r * 17 + 5);
      const px = x0 + h1 * R.boardW;
      const py = y0 + h2 * tile;
      const r = tile * (0.014 + 0.018 * CC.hash(i, row.r));
      ctx.fillStyle = i % 3 === 0 ? 'rgba(170,120,60,.32)' : i % 3 === 1 ? 'rgba(255,250,225,.7)' : 'rgba(205,150,85,.28)';
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    // wavy wind lines
    ctx.strokeStyle = 'rgba(190,140,80,.22)';
    ctx.lineWidth = Math.max(1.4, tile * 0.035);
    for (let i = 0; i < 2; i++) {
      const h = CC.hash(row.r * 5 + i, 91);
      const yy = y0 + tile * (0.28 + 0.45 * h);
      const xx = x0 + CC.hash(row.r + i, 33) * R.boardW * 0.6 + R.boardW * 0.08;
      const len = tile * (1.2 + h * 1.1);
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.quadraticCurveTo(xx + len * 0.3, yy - tile * 0.08, xx + len * 0.55, yy);
      ctx.quadraticCurveTo(xx + len * 0.8, yy + tile * 0.08, xx + len, yy);
      ctx.stroke();
    }
  };

  R.drawSandDecor = function (ctx, row, sy, tile, t) {
    const x0 = R.ox, y0 = sy - tile / 2;
    const v = row.variant;
    const put = (fx, fy) => [x0 + fx * R.boardW, y0 + fy * tile];
    if (v === 'shell') {
      const p = put(0.16 + CC.hash(row.r, 3) * 0.68, 0.62 + CC.hash(row.r, 9) * 0.2);
      drawShell(ctx, p[0], p[1], tile * 0.2, CC.hash(row.r, 5));
      const q = put(0.12 + CC.hash(row.r, 13) * 0.74, 0.22 + CC.hash(row.r, 17) * 0.2);
      drawShell(ctx, q[0], q[1], tile * 0.13, CC.hash(row.r, 7) + 2);
    } else if (v === 'grass') {
      for (let i = 0; i < 2; i++) {
        const p = put(0.08 + CC.hash(row.r, i * 3 + 1) * 0.84, 0.68 + CC.hash(row.r, i * 5 + 2) * 0.16);
        drawGrass(ctx, p[0], p[1], tile * 0.34, t, i + row.r);
      }
    } else if (v === 'pebble') {
      for (let i = 0; i < 3; i++) {
        const p = put(0.08 + CC.hash(row.r, i * 4 + 1) * 0.84, 0.25 + CC.hash(row.r, i * 4 + 3) * 0.55);
        const r = tile * (0.06 + 0.05 * CC.hash(row.r, i + 20));
        ctx.fillStyle = 'rgba(150,110,70,.25)';
        ctx.beginPath(); ctx.ellipse(p[0] + r * 0.3, p[1] + r * 0.4, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i % 2 ? '#d9c4a0' : '#bfa684';
        Art.ink(ctx, Math.max(1.4, tile * 0.035));
        ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.72, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (v === 'towels') {
      // striped beach towel + tiny flip flops on the start row
      const tw = tile * 1.5, th = tile * 0.52;
      const cx = x0 + R.boardW * 0.5, cy = y0 + tile * 0.74;
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(-0.05);
      ctx.fillStyle = 'rgba(120,80,30,.2)';
      CC.roundRect(ctx, -tw / 2 + 5, -th / 2 + 5, tw, th, 6); ctx.fill();
      Art.ink(ctx, Math.max(2, tile * 0.05));
      ctx.fillStyle = '#fff3d4';
      CC.roundRect(ctx, -tw / 2, -th / 2, tw, th, 6); ctx.fill(); ctx.stroke();
      ctx.save();
      CC.roundRect(ctx, -tw / 2, -th / 2, tw, th, 6); ctx.clip();
      ctx.fillStyle = '#2fb5c4';
      for (let i = 0; i < 6; i++) ctx.fillRect(-tw / 2 + i * tw / 6 + tw / 24, -th / 2, tw / 12, th);
      ctx.restore();
      ctx.restore();
    }
  };

  function drawShell(ctx, x, y, r, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((seed - 1) * 0.5);
    ctx.fillStyle = 'rgba(120,80,30,.2)';
    ctx.beginPath(); ctx.ellipse(r * 0.2, r * 0.3, r, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    Art.ink(ctx, Math.max(1.6, r * 0.22));
    ctx.fillStyle = seed % 1 > 0.5 ? '#ffd9c2' : '#fff0dc';
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.5);
    ctx.quadraticCurveTo(-r * 1.05, -r * 0.7, 0, -r * 0.85);
    ctx.quadraticCurveTo(r * 1.05, -r * 0.7, r, r * 0.5);
    ctx.quadraticCurveTo(0, r * 0.85, -r, r * 0.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(180,100,70,.55)';
    ctx.lineWidth = Math.max(1, r * 0.12);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * r * 0.38, r * 0.55); ctx.lineTo(i * r * 0.32, -r * 0.68); ctx.stroke();
    }
    ctx.restore();
  }

  function drawGrass(ctx, x, y, h, t, seed) {
    ctx.save();
    ctx.translate(x, y);
    const sway = Math.sin(t * 1.7 + seed * 1.3) * 0.09;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.24 + sway * (1 + i * 0.2));
      Art.ink(ctx, Math.max(2, h * 0.14));
      ctx.strokeStyle = '#3f9434';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(i * h * 0.1, -h * 0.55, i * h * 0.12, -h * (0.8 + (i % 2 ? 0.1 : 0.22)));
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(120,80,30,.18)';
    ctx.beginPath(); ctx.ellipse(h * 0.15, 2, h * 0.4, h * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  R.drawShell = drawShell;
  R.drawGrass = drawGrass;

  /* ---------- road (wooden promenade) ---------- */
  R.drawRoadRow = function (ctx, row, sy, tile) {
    const x0 = R.ox, y0 = sy - tile / 2, h = tile;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, '#d59a5c');
    g.addColorStop(0.5, '#c98a4e');
    g.addColorStop(1, '#b87a40');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0 - 0.5, R.boardW, h + 1);
    // planks
    const plank = tile * 0.5;
    const n = Math.ceil(R.boardW / plank);
    for (let i = 0; i < n; i++) {
      const px = x0 + i * plank;
      const hh = CC.hash(i + row.r * 31, row.r * 7 + 1);
      if (hh > 0.55) {
        ctx.fillStyle = 'rgba(255,225,170,' + (0.05 + 0.07 * hh) + ')';
        ctx.fillRect(px, y0, plank, h);
      } else if (hh < 0.3) {
        ctx.fillStyle = 'rgba(90,50,20,' + (0.05 + 0.08 * hh) + ')';
        ctx.fillRect(px, y0, plank, h);
      }
      ctx.strokeStyle = 'rgba(96,54,24,.42)';
      ctx.lineWidth = Math.max(1.2, tile * 0.03);
      ctx.beginPath();
      ctx.moveTo(px + (CC.hash(i, row.r * 3) - 0.5) * tile * 0.1, y0);
      ctx.lineTo(px + (CC.hash(i + 5, row.r * 3) - 0.5) * tile * 0.1, y0 + h);
      ctx.stroke();
      // nail heads
      if (hh > 0.4) {
        ctx.fillStyle = 'rgba(70,40,20,.55)';
        ctx.beginPath();
        ctx.arc(px + plank * 0.5, y0 + h * 0.2, tile * 0.022, 0, Math.PI * 2);
        ctx.arc(px + plank * 0.5, y0 + h * 0.8, tile * 0.022, 0, Math.PI * 2);
        ctx.fill();
      }
      // grain
      if (i % 3 === 0) {
        ctx.strokeStyle = 'rgba(110,62,28,.25)';
        ctx.beginPath();
        const gy = y0 + h * (0.3 + hh * 0.4);
        ctx.moveTo(px + plank * 0.15, gy);
        ctx.quadraticCurveTo(px + plank * 0.5, gy + tile * 0.06, px + plank * 0.85, gy);
        ctx.stroke();
      }
    }
    // lane edge lines (top and bottom)
    const dash = tile * 0.42, gapD = tile * 0.26;
    const off = ((row.r % 2) ? dash * 0.5 : 0);
    ctx.lineCap = 'butt';
    for (let side = -1; side <= 1; side += 2) {
      const ly = sy + side * tile * 0.41;
      ctx.strokeStyle = 'rgba(70,40,20,.35)';
      ctx.lineWidth = Math.max(3, tile * 0.085);
      ctx.setLineDash([dash, gapD]);
      ctx.lineDashOffset = -off;
      ctx.beginPath(); ctx.moveTo(x0, ly + 2); ctx.lineTo(x0 + R.boardW, ly + 2); ctx.stroke();
      ctx.strokeStyle = '#ffe9b0';
      ctx.lineWidth = Math.max(2.4, tile * 0.062);
      ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x0 + R.boardW, ly); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineCap = 'round';
    // soft top/bottom ink border
    ctx.strokeStyle = 'rgba(60,34,16,.5)';
    ctx.lineWidth = Math.max(1.6, tile * 0.035);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + R.boardW, y0); ctx.moveTo(x0, y0 + h); ctx.lineTo(x0 + R.boardW, y0 + h); ctx.stroke();
  };

  /* ---------- water channel ---------- */
  R.drawWaterRow = function (ctx, row, sy, tile, t) {
    const x0 = R.ox, y0 = sy - tile / 2, h = tile;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, '#1f9fae');
    g.addColorStop(0.5, '#178b9c');
    g.addColorStop(1, '#0f7488');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0 - 0.5, R.boardW, h + 1);
    // caustic wave strokes
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, R.boardW, h); ctx.clip();
    const dir = row.hazards.length ? Math.sign(row.hazards[0].speed) : 1;
    for (let i = 0; i < 5; i++) {
      const hh = CC.hash(i * 3 + row.r, row.r * 5 + i);
      const yy = y0 + h * (0.16 + i * 0.17);
      const len = tile * (0.9 + hh * 0.8);
      const span = R.boardW + len;
      let xx = ((hh * span + dir * t * tile * (0.35 + 0.1 * i)) % span + span) % span - len;
      ctx.strokeStyle = i % 2 ? 'rgba(140,235,240,.34)' : 'rgba(8,80,100,.26)';
      ctx.lineWidth = Math.max(1.6, tile * 0.045);
      ctx.beginPath();
      ctx.moveTo(x0 + xx, yy);
      ctx.quadraticCurveTo(x0 + xx + len * 0.25, yy - tile * 0.06, x0 + xx + len * 0.5, yy);
      ctx.quadraticCurveTo(x0 + xx + len * 0.75, yy + tile * 0.06, x0 + xx + len, yy);
      ctx.stroke();
    }
    ctx.restore();
    // scalloped foam along top and bottom edges
    const rad = tile * 0.17, step = rad * 2.05;
    const shift = ((t * tile * 0.22 * (dir || 1)) % step + step) % step;
    for (let edge = 0; edge < 2; edge++) {
      const ey = edge === 0 ? y0 + 1 : y0 + h - 1;
      const sgn = edge === 0 ? 1 : -1;
      for (let side = -1; side <= 1; side += 2) {
        ctx.fillStyle = side === sgn ? '#e9fbff' : 'rgba(233,251,255,.75)';
        ctx.beginPath();
        for (let x = x0 - step - shift; x < x0 + R.boardW + step; x += step) {
          ctx.moveTo(x, ey);
          ctx.arc(x + rad, ey, rad, Math.PI, 0, side === 1);
        }
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(10,80,98,.5)';
      ctx.fillRect(x0, edge === 0 ? y0 - 0.5 : y0 + h - 1, R.boardW, 1.5);
    }
    // sparkles
    for (let i = 0; i < 3; i++) {
      const hh = CC.hash(i + 20, row.r * 9);
      const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + hh * 20 + row.r);
      if (tw < 0.35) continue;
      const px = x0 + hh * R.boardW;
      const py = y0 + h * (0.25 + 0.5 * CC.hash(i + 40, row.r));
      const s = tile * 0.09 * tw;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 * tw) + ')';
      ctx.lineWidth = Math.max(1.4, tile * 0.035);
      ctx.beginPath();
      ctx.moveTo(px - s, py); ctx.lineTo(px + s, py);
      ctx.moveTo(px, py - s); ctx.lineTo(px, py + s);
      ctx.stroke();
    }
  };

  /* ---------- tide pool (safe destination) ---------- */
  R.drawPoolRow = function (ctx, row, sy, tile, t) {
    R.sandFill(ctx, sy, tile, row.r, false);
    R.sandGrain(ctx, row, sy, tile);
    const x0 = R.ox, y0 = sy - tile / 2;
    const bx = x0 + tile * 0.1, bw = R.boardW - tile * 0.2;
    const by = y0 + tile * 0.2, bh = tile * 0.6, rad = bh * 0.5;
    // water body
    const g = ctx.createLinearGradient(0, by, 0, by + bh);
    g.addColorStop(0, '#7fe3df');
    g.addColorStop(0.5, '#43c3cc');
    g.addColorStop(1, '#259fb2');
    Art.ink(ctx, Math.max(2.4, tile * 0.06));
    ctx.fillStyle = g;
    CC.roundRect(ctx, bx, by, bw, bh, rad);
    ctx.fill();
    ctx.save();
    CC.roundRect(ctx, bx, by, bw, bh, rad);
    ctx.clip();
    // shimmer bands
    for (let i = 0; i < 7; i++) {
      const hh = CC.hash(i * 5 + 1, row.r * 3 + 2);
      const span = bw;
      const xx = ((hh * span + t * tile * 0.3) % span);
      ctx.strokeStyle = 'rgba(255,255,255,.4)';
      ctx.lineWidth = Math.max(1.6, tile * 0.045);
      ctx.beginPath();
      ctx.moveTo(bx + xx, by + bh * 0.32);
      ctx.quadraticCurveTo(bx + xx + tile * 0.18, by + bh * 0.22, bx + xx + tile * 0.36, by + bh * 0.32);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(20,120,140,.3)';
      ctx.beginPath();
      ctx.moveTo(bx + span - xx, by + bh * 0.7);
      ctx.quadraticCurveTo(bx + span - xx + tile * 0.18, by + bh * 0.6, bx + span - xx + tile * 0.36, by + bh * 0.7);
      ctx.stroke();
    }
    // foam scallops on inner edge
    const frad = tile * 0.1, step = frad * 2.2;
    const sh = ((t * tile * 0.18) % step + step) % step;
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    for (let x = bx - step - sh; x < bx + bw + step; x += step) {
      ctx.moveTo(x, by + 1); ctx.arc(x + frad, by + 1, frad, Math.PI, 0, false);
      ctx.moveTo(x + step, by + bh - 1); ctx.arc(x + frad + step, by + bh - 1, frad, 0, Math.PI, true);
    }
    ctx.fill();
    ctx.restore();
    // ink rim
    Art.ink(ctx, Math.max(2.4, tile * 0.06));
    ctx.strokeStyle = 'rgba(42,26,20,.55)';
    CC.roundRect(ctx, bx, by, bw, bh, rad);
    ctx.stroke();
    // little pool pebbles + flag
    const px = x0 + tile * 0.16, py = sy + tile * 0.02;
    ctx.fillStyle = '#d9c4a0'; Art.ink(ctx, Math.max(1.8, tile * 0.045));
    ctx.beginPath(); ctx.ellipse(px, py + tile * 0.12, tile * 0.12, tile * 0.08, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bfa684';
    ctx.beginPath(); ctx.ellipse(px + tile * 0.2, py + tile * 0.2, tile * 0.08, tile * 0.055, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // palm-ish frond landmark on right edge
    R.poolLandmark(ctx, row, x0 + R.boardW - tile * 0.22, sy - tile * 0.05, tile, t);
  };

  R.poolLandmark = function (ctx, row, x, y, tile, t) {
    ctx.save();
    ctx.translate(x, y);
    const sway = Math.sin(t * 1.8 + row.r) * 0.06;
    // rock
    Art.ink(ctx, Math.max(2, tile * 0.05));
    ctx.fillStyle = '#b8a48a';
    ctx.beginPath();
    ctx.moveTo(-tile * 0.2, tile * 0.2);
    ctx.quadraticCurveTo(-tile * 0.22, -tile * 0.04, -tile * 0.05, -tile * 0.1);
    ctx.quadraticCurveTo(tile * 0.16, -tile * 0.14, tile * 0.2, tile * 0.2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath(); ctx.ellipse(-tile * 0.04, -tile * 0.02, tile * 0.08, tile * 0.035, -0.3, 0, Math.PI * 2); ctx.fill();
    // fronds
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.translate(0, -tile * 0.08);
      ctx.rotate(i * 0.75 + sway);
      ctx.fillStyle = i === 0 ? '#2f8f5a' : '#3faa66';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(tile * 0.08, -tile * 0.34, tile * 0.42, -tile * 0.42);
      ctx.quadraticCurveTo(tile * 0.2, -tile * 0.18, 0, 0);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
})();
