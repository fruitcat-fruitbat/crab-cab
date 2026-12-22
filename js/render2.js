/* CRAB CAB — renderer part 2: scenery, hazards, hero, particles, frame draw */
(function () {
  'use strict';
  const CC = window.CC;
  const Art = CC.Art;
  const R = CC.Render;

  /* ---------- illustrated side panels (wide screens) ---------- */
  R.drawScenery = function (ctx, t) {
    const W = R.W, H = R.H, ox = R.ox;
    if (ox < 26) return;
    for (let side = 0; side < 2; side++) {
      const x0 = side === 0 ? 0 : ox + R.boardW;
      const pw = side === 0 ? ox : W - (ox + R.boardW);
      ctx.save();
      ctx.beginPath(); ctx.rect(x0, 0, pw, H); ctx.clip();
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0f6d7d');
      g.addColorStop(0.45, '#128192');
      g.addColorStop(1, '#0a4c5c');
      ctx.fillStyle = g;
      ctx.fillRect(x0, 0, pw, H);
      // sunburst rays from top outer corner
      const cx = side === 0 ? 0 : W, cy = 0;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 9; i++) {
        ctx.rotate(Math.PI / 2 / 9);
        ctx.fillStyle = i % 2 ? 'rgba(255,220,120,.07)' : 'rgba(255,255,255,.035)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.max(W, H) * 1.2, 0);
        ctx.lineTo(Math.max(W, H) * 1.2 * Math.cos(0.17), Math.max(W, H) * 1.2 * Math.sin(0.17));
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      // big friendly sun
      const sx = side === 0 ? pw * 0.52 : W - pw * 0.52;
      const syy = H * 0.2, sr = Math.min(pw * 0.34, H * 0.16);
      ctx.save();
      ctx.translate(sx, syy);
      ctx.rotate(t * 0.05);
      ctx.fillStyle = 'rgba(255,210,90,.28)';
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath();
        ctx.moveTo(-sr * 0.13, -sr * 1.25); ctx.lineTo(sr * 0.13, -sr * 1.25); ctx.lineTo(0, -sr * 1.62);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = '#ffd257';
      ctx.beginPath(); ctx.arc(sx, syy, sr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe89a';
      ctx.beginPath(); ctx.arc(sx - sr * 0.2, syy - sr * 0.2, sr * 0.72, 0, Math.PI * 2); ctx.fill();
      // subtle diagonal lattice
      ctx.strokeStyle = 'rgba(255,255,255,.045)';
      ctx.lineWidth = 2;
      const gapL = 46;
      for (let d = -H; d < W + H; d += gapL) {
        ctx.beginPath();
        ctx.moveTo(x0 + d, 0); ctx.lineTo(x0 + d + H * 0.6, H);
        ctx.moveTo(x0 + d + H * 0.6, 0); ctx.lineTo(x0 + d, H);
        ctx.stroke();
      }
      // rolling wave bands at the bottom
      for (let band = 0; band < 3; band++) {
        const wy = H * (0.68 + band * 0.115);
        ctx.fillStyle = ['#0c5f70', '#0a5263', '#084656'][band];
        ctx.beginPath();
        ctx.moveTo(x0, H);
        ctx.lineTo(x0, wy);
        const step = Math.min(pw / 3, 86);
        const sh = ((t * (10 + band * 6)) % (step * 2));
        for (let x = x0 - step * 2 - sh; x < x0 + pw + step * 2; x += step * 2) {
          ctx.quadraticCurveTo(x + step * 0.5, wy - step * 0.42, x + step, wy);
          ctx.quadraticCurveTo(x + step * 1.5, wy + step * 0.42, x + step * 2, wy);
        }
        ctx.lineTo(x0 + pw, H);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(190,245,250,.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = x0 - step * 2 - sh; x < x0 + pw + step * 2; x += step * 2) {
          ctx.moveTo(x, wy);
          ctx.quadraticCurveTo(x + step * 0.5, wy - step * 0.42, x + step, wy);
        }
        ctx.stroke();
      }
      // floating hibiscus / starfish motifs
      for (let i = 0; i < 3; i++) {
        const hh = CC.hash(i * 7 + side * 3, 41);
        const h2 = CC.hash(i * 5 + side * 9, 17);
        const fx = x0 + pw * (0.2 + 0.6 * hh);
        const fy = H * (0.36 + 0.28 * h2) + Math.sin(t * 0.8 + i * 2 + side) * 6;
        if (i === 1) {
          Art.drawStar(ctx, fx, fy, Math.min(pw * 0.09, 22), { t, rot: t * 0.2 + i, mood: 'happy' });
        } else {
          drawHibiscus(ctx, fx, fy, Math.min(pw * 0.1, 24), t * 0.15 + i);
        }
      }
      // checker trim hugging the board edge
      const tx = side === 0 ? x0 + pw - 16 : x0 + 2;
      const cell = 14;
      for (let r = 0; r < Math.ceil(H / cell); r++) {
        for (let c = 0; c < 1; c++) {
          ctx.fillStyle = (r + side) % 2 ? '#ffc531' : '#2a1a14';
          ctx.fillRect(tx + c * cell, r * cell, cell, cell + 0.5);
        }
      }
      ctx.fillStyle = 'rgba(42,26,20,.9)';
      ctx.fillRect(side === 0 ? x0 + pw - 20 : x0 + 16, 0, 4, H);
      ctx.fillRect(side === 0 ? x0 + pw - 4 : x0 + 30, 0, 4, H);
      // soft edge shadow onto board
      const eg = ctx.createLinearGradient(side === 0 ? x0 + pw : x0, 0, side === 0 ? x0 + pw - 30 : x0 + 30, 0);
      eg.addColorStop(0, 'rgba(6,30,36,.35)'); eg.addColorStop(1, 'rgba(6,30,36,0)');
      ctx.fillStyle = eg;
      ctx.fillRect(side === 0 ? x0 + pw - 30 : x0, 0, 30, H);
      ctx.restore();
    }
  };

  function drawHibiscus(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.fillStyle = i % 2 ? 'rgba(255,106,138,.75)' : 'rgba(255,140,160,.75)';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.6, r * 0.42, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e23a20';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- obstacles ---------- */
  R.drawObstacle = function (ctx, ob, sx, sy, tile, t) {
    const s = tile / 48;
    const baseY = sy + tile * 0.2;
    const col = ob.kind === 'umbrella' ? (ob.seed > 0.5 ? { a: '#ff5a3a', b: '#fff3d4' } : { a: '#2fb5c4', b: '#ffe36b' }) : null;
    if (ob.kind === 'umbrella') Art.drawUmbrella(ctx, sx, baseY, s * 0.92, t, col);
    else if (ob.kind === 'castle') Art.drawCastle(ctx, sx, baseY, s * 0.95, t);
    else Art.drawBucket(ctx, sx, baseY, s * 0.95, ob.seed > 0.5 ? '#ff6b8a' : '#2fb5c4');
  };

  /* ---------- moving hazards ---------- */
  R.drawHazard = function (ctx, row, h, sy, t) {
    if (row.type === 'road') {
      const dir = h.speed >= 0 ? 1 : -1;
      const col = Object.assign({}, Art.VEH_COLORS[h.col], { skin: h.skin, hair: h.hair });
      ctx.save();
      ctx.translate(R.sx(h.x), sy + R.tile * 0.17);
      ctx.scale(dir, 1);
      Art.drawVehicle(ctx, h.kind, col, t, h.len * R.tile, h.spin);
      ctx.restore();
    } else {
      const bob = Math.sin(t * 2.1 + h.bob) * R.tile * 0.035;
      const tilt = Math.sin(t * 1.6 + h.bob * 2) * 0.035 * (h.speed >= 0 ? 1 : -1);
      ctx.save();
      ctx.translate(R.sx(h.x), sy + bob);
      ctx.rotate(tilt);
      Art.drawBoard(ctx, Art.BOARD_COLORS[h.col], t, h.len * R.tile * 0.96, h.pattern);
      ctx.restore();
    }
  };

  R.drawStarTile = function (ctx, row, sy, t) {
    const st = row.star;
    if (!st || st.taken) return;
    const bob = Math.sin(st.bob * 2.6) * R.tile * 0.05;
    const sx = R.sx(st.col), yy = sy - R.tile * 0.06 + bob;
    // sand dimple
    ctx.fillStyle = 'rgba(120,80,30,.22)';
    ctx.beginPath(); ctx.ellipse(sx + R.tile * 0.05, sy + R.tile * 0.2, R.tile * 0.26, R.tile * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    Art.drawStar(ctx, sx, yy, R.tile * 0.3, { t, wave: 1, glow: 0.65 + 0.35 * Math.sin(st.bob * 3), mood: 'happy' });
  };

  /* ---------- particles ---------- */
  R.drawFX = function (ctx, fx, t) {
    const tile = R.tile;
    for (let i = 0; i < fx.rings.length; i++) {
      const r = fx.rings[i];
      const k = 1 - r.life / r.max;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, k);
      ctx.lineWidth = Math.max(2, tile * 0.07 * k);
      ctx.beginPath();
      ctx.ellipse(R.sx(r.x), R.sy(r.y) - tile * 0.1, r.r * tile, r.r * tile * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < fx.parts.length; i++) {
      const p = fx.parts[i];
      const k = 1 - p.life / p.max;
      const x = R.sx(p.x), y = R.sy(p.y) - p.z * tile;
      const s = p.size * tile;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.6));
      if (p.kind === 'star') {
        ctx.save();
        ctx.translate(x, y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        Art.ink(ctx, Math.max(1.5, s * 0.22));
        CC.starPath(ctx, 0, 0, s, 0.46, 0); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(x, y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-s, -s * 0.55, s * 2, s * 1.1);
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < fx.texts.length; i++) {
      const tx = fx.texts[i];
      const k = tx.life / tx.max;
      const rise = CC.easeOut(Math.min(1, k * 1.6)) * tile * 0.9;
      const pop = k < 0.18 ? 0.6 + (k / 0.18) * 0.55 : 1.15 - Math.min(0.15, (k - 0.18) * 0.5);
      const fs = tile * (tx.big ? 0.62 : 0.46) * pop;
      const x = R.sx(tx.x), y = R.sy(tx.y) - rise;
      ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
      ctx.font = '900 ' + fs.toFixed(1) + 'px "Arial Black","Trebuchet MS",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = Art.INK;
      ctx.lineWidth = Math.max(3, fs * 0.22);
      ctx.strokeText(tx.str, x, y);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.str, x, y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  };

  /* ---------- hero ---------- */
  R.drawPlayer = function (ctx, game, t) {
    const p = game.player;
    const tile = R.tile;
    const u = p.hopT >= 0 ? CC.clamp(p.hopT / CC.HOP_TIME, 0, 1) : 1;
    const moving = p.hopT >= 0;
    const px = moving ? CC.lerp(p.fromX, p.toX, CC.easeInOut(u)) : p.x;
    const rowF = moving ? CC.lerp(p.fromRow, p.toRow, CC.easeInOut(u)) : p.row;
    const arc = moving ? Math.sin(Math.PI * u) : 0;
    const groundY = R.sy(rowF) + tile * 0.2;
    const sx = R.sx(px);
    const sy = R.sy(rowF) + tile * 0.2 - arc * tile * 0.62;

    // shadow stays on the ground and shrinks with height
    const shr = 1 - arc * 0.42;
    ctx.fillStyle = 'rgba(30,18,10,.3)';
    ctx.beginPath();
    ctx.ellipse(sx + tile * 0.05, groundY + tile * 0.02, tile * 0.3 * shr, tile * 0.1 * shr, 0, 0, Math.PI * 2);
    ctx.fill();

    const scale = (tile / 48) * 0.82;
    Art.drawCrab(ctx, {
      x: sx,
      y: sy - (p.face < 0 ? 0 : 0),
      scale: scale,
      face: p.face,
      t: t,
      sq: p.sq,
      mood: p.mood,
      rider: p.rider,
      signGlow: p.signGlow,
      blink: p.blink,
    });
  };

  /* ---------- master frame ---------- */
  R.draw = function (game, t) {
    const ctx = R.ctx, tile = R.tile;
    R.camRow = game.camRow;
    R.begin();
    ctx.fillStyle = '#0d5560';
    ctx.fillRect(0, 0, R.W, R.H);
    R.drawScenery(ctx, t);

    // visible rows
    const topRow = Math.ceil(R.camRow + (R.anchorY + tile) / tile) + 1;
    const botRow = Math.floor(R.camRow - (R.H - R.anchorY + tile) / tile) - 1;
    const w = game.world;
    const rows = [];
    for (let r = botRow; r <= topRow; r++) {
      const row = w.row(r);
      if (row) rows.push(row);
    }
    // surfaces first
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i], sy = R.sy(row.r);
      if (row.type === 'sand') {
        R.sandFill(ctx, sy, tile, row.r, false);
        R.sandGrain(ctx, row, sy, tile);
        R.drawSandDecor(ctx, row, sy, tile, t);
      } else if (row.type === 'road') R.drawRoadRow(ctx, row, sy, tile);
      else if (row.type === 'water') R.drawWaterRow(ctx, row, sy, tile, t);
      else if (row.type === 'pool') R.drawPoolRow(ctx, row, sy, tile, t);
    }
    // board edge shading on sand columns
    const sg = ctx.createLinearGradient(R.ox, 0, R.ox + tile * 0.5, 0);
    sg.addColorStop(0, 'rgba(60,34,16,.16)'); sg.addColorStop(1, 'rgba(60,34,16,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(R.ox, 0, tile * 0.5, R.H);
    const sg2 = ctx.createLinearGradient(R.ox + R.boardW, 0, R.ox + R.boardW - tile * 0.5, 0);
    sg2.addColorStop(0, 'rgba(60,34,16,.16)'); sg2.addColorStop(1, 'rgba(60,34,16,0)');
    ctx.fillStyle = sg2;
    ctx.fillRect(R.ox + R.boardW - tile * 0.5, 0, tile * 0.5, R.H);

    // depth-sorted actors, clipped to the playable board so nothing spills
    // onto the illustrated side panels on wide screens
    ctx.save();
    ctx.beginPath(); ctx.rect(R.ox, 0, R.boardW, R.H); ctx.clip();
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i], sy = R.sy(row.r);
      if (row.type === 'pool') {
        // pool flag marker
        R.drawPoolFlag(ctx, row, sy, tile, t, game);
      }
      for (let k = 0; k < row.obstacles.length; k++) {
        const ob = row.obstacles[k];
        R.drawObstacle(ctx, ob, R.sx(ob.col), sy, tile, t);
      }
      R.drawStarTile(ctx, row, sy, t);
      for (let k = 0; k < row.hazards.length; k++) R.drawHazard(ctx, row, row.hazards[k], sy, t);
    }

    R.drawPlayer(ctx, game, t);
    R.drawFX(ctx, game.fx, t);
    R.drawHint(ctx, game, t);
    ctx.restore();

    // vignette / edge polish
    const vg = ctx.createRadialGradient(R.W / 2, R.H * 0.55, Math.min(R.W, R.H) * 0.4, R.W / 2, R.H * 0.55, Math.max(R.W, R.H) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(6,30,36,.28)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, R.W, R.H);
  };

  // A little bouncing hand-drawn arrow over the first starfish during attract mode
  R.drawHint = function (ctx, game, t) {
    if (!game.attract) return;
    const row = game.world.row(1);
    if (!row || !row.star || row.star.taken) return;
    const tile = R.tile;
    const x = R.sx(row.star.col), y = R.sy(1) - tile * 0.72 - Math.abs(Math.sin(t * 3)) * tile * 0.16;
    ctx.save();
    ctx.translate(x, y);
    Art.ink(ctx, Math.max(3, tile * 0.08));
    ctx.strokeStyle = Art.INK;
    ctx.lineWidth = Math.max(5, tile * 0.13);
    ctx.beginPath(); ctx.moveTo(0, -tile * 0.3); ctx.lineTo(0, tile * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-tile * 0.17, -tile * 0.1); ctx.lineTo(0, tile * 0.12); ctx.lineTo(tile * 0.17, -tile * 0.1); ctx.stroke();
    ctx.strokeStyle = '#ffe36b';
    ctx.lineWidth = Math.max(2.4, tile * 0.06);
    ctx.beginPath(); ctx.moveTo(0, -tile * 0.3); ctx.lineTo(0, tile * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-tile * 0.17, -tile * 0.1); ctx.lineTo(0, tile * 0.12); ctx.lineTo(tile * 0.17, -tile * 0.1); ctx.stroke();
    ctx.restore();
  };

  // Small signpost on pool rows: shows the drop-off reward when riding
  R.drawPoolFlag = function (ctx, row, sy, tile, t, game) {
    const x = R.ox + tile * 0.56, y = sy + tile * 0.02;
    ctx.save();
    ctx.translate(x, y);
    const bob = Math.sin(t * 2.2 + row.r) * tile * 0.03;
    Art.ink(ctx, Math.max(2.2, tile * 0.05));
    ctx.beginPath(); ctx.moveTo(0, tile * 0.22); ctx.lineTo(0, -tile * 0.34); ctx.stroke();
    ctx.fillStyle = game.player.rider ? '#ffe36b' : '#fff3d4';
    ctx.beginPath();
    ctx.moveTo(0, -tile * 0.34 + bob);
    ctx.lineTo(tile * 0.44, -tile * 0.25 + bob);
    ctx.lineTo(0, -tile * 0.14 + bob);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (game.player.rider) {
      ctx.fillStyle = '#b8281a';
      ctx.font = '900 ' + (tile * 0.2).toFixed(1) + 'px "Arial Black",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('+15', tile * 0.17, -tile * 0.24 + bob);
    }
    ctx.restore();
  };
})();
