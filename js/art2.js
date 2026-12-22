/* CRAB CAB — vehicles, surfboards, beach props, title lettering */
(function () {
  'use strict';
  const CC = window.CC;
  const Art = CC.Art;
  const ink = Art.ink;

  Art.VEH_COLORS = [
    { body: '#2fb5c4', dark: '#147d8c', trim: '#fff3d4' }, // sea-glass teal
    { body: '#ffd23f', dark: '#e09a12', trim: '#2a1a14' }, // taxi yellow
    { body: '#ff6b8a', dark: '#c9305a', trim: '#fff3d4' }, // hibiscus pink
    { body: '#8b6fe8', dark: '#5a3fb5', trim: '#ffe36b' }, // boardwalk violet
    { body: '#7fd15a', dark: '#3f9434', trim: '#fff3d4' }, // lime cooler
    { body: '#ff8a3d', dark: '#c9531a', trim: '#fff3d4' }, // tangerine
    { body: '#f4ead2', dark: '#c9b88f', trim: '#e23a20' }, // vanilla cream
  ];

  Art.SKIN = ['#ffd3a8', '#f0a878', '#c9804f', '#8a5a3a', '#ffe0bd'];
  Art.HAIR = ['#3a2a1c', '#8a3a1c', '#e0b23a', '#2a2a3a', '#c9502a'];

  function wheel(ctx, x, y, r, spin) {
    ink(ctx, 3.2);
    ctx.fillStyle = '#2a1a14';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d4';
    ctx.beginPath(); ctx.arc(x, y, r * 0.46, 0, Math.PI * 2); ctx.fill();
    ink(ctx, 2);
    ctx.strokeStyle = '#e09a12';
    ctx.beginPath(); ctx.arc(x, y, r * 0.46, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2a1a14';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(spin) * r * 0.3, y + Math.sin(spin) * r * 0.3);
    ctx.lineTo(x - Math.cos(spin) * r * 0.3, y - Math.sin(spin) * r * 0.3);
    ctx.stroke();
  }

  function driver(ctx, x, y, s, skin, hair, shades) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // shoulders
    ink(ctx, 3);
    ctx.fillStyle = CC.pick(['#e23a20', '#1b8f9c', '#ffd23f', '#8b6fe8']);
    CC.roundRect(ctx, -11, 6, 22, 14, 6); ctx.fill(); ctx.stroke();
    // head
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -4, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // hair cap
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -5, 10.5, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(0, -8, -10.2, -4);
    ctx.fill(); ctx.stroke();
    if (shades) {
      ctx.fillStyle = '#2a1a14';
      CC.roundRect(ctx, -8, -6.5, 7.5, 4.5, 1.5); ctx.fill();
      CC.roundRect(ctx, 0.8, -6.5, 7.5, 4.5, 1.5); ctx.fill();
    } else {
      ctx.fillStyle = Art.INK;
      ctx.beginPath(); ctx.arc(-3.6, -4, 1.6, 0, Math.PI * 2); ctx.arc(3.8, -4, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = Art.INK; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 3.4, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  }

  /*
   * drawVehicle(ctx, type, col, t, len, wheelSpin, dist)
   * Local space: 100 wide (x -50..50), y up negative, ground y=0. Facing +x.
   */
  Art.drawVehicle = function (ctx, type, col, t, len, spin) {
    const k = len / 100;
    ctx.save();
    ctx.scale(k, k);
    // ground shadow
    ctx.fillStyle = 'rgba(30,18,10,.26)';
    ctx.beginPath(); ctx.ellipse(5, 0, 46, 7, 0, 0, Math.PI * 2); ctx.fill();

    const wob = Math.sin(t * 14 + spin) * 0.6;
    ctx.translate(0, wob);

    if (type === 'van') {
      // ---- retro camper van ----
      wheel(ctx, -30, -10, 11.5, spin); wheel(ctx, 30, -10, 11.5, spin);
      ink(ctx, 3.6);
      ctx.fillStyle = col.body;
      ctx.beginPath();
      ctx.moveTo(-46, -12);
      ctx.lineTo(-46, -48);
      ctx.quadraticCurveTo(-46, -58, -34, -58);
      ctx.lineTo(26, -58);
      ctx.quadraticCurveTo(44, -58, 47, -34);
      ctx.lineTo(47, -12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // lower trim band
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-46, -12); ctx.lineTo(-46, -48); ctx.quadraticCurveTo(-46, -58, -34, -58);
      ctx.lineTo(26, -58); ctx.quadraticCurveTo(44, -58, 47, -34); ctx.lineTo(47, -12); ctx.closePath();
      ctx.clip();
      ctx.fillStyle = col.trim;
      ctx.fillRect(-50, -30, 100, 8);
      ctx.fillStyle = col.dark;
      ctx.fillRect(-50, -22, 100, 10);
      ctx.restore();
      // windows
      ink(ctx, 3);
      ctx.fillStyle = '#c8eef2';
      CC.roundRect(ctx, -34, -52, 22, 17, 4); ctx.fill(); ctx.stroke();
      CC.roundRect(ctx, -6, -52, 20, 17, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(20, -50); ctx.lineTo(34, -50); ctx.quadraticCurveTo(41, -48, 42, -36); ctx.lineTo(20, -36); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.moveTo(-30, -49); ctx.lineTo(-23, -49); ctx.lineTo(-29, -38); ctx.lineTo(-34, -38); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-2, -49); ctx.lineTo(5, -49); ctx.lineTo(-1, -38); ctx.lineTo(-6, -38); ctx.closePath(); ctx.fill();
      // roof board
      ctx.save();
      ctx.translate(-4, -62);
      ctx.rotate(-0.04);
      ink(ctx, 3);
      ctx.fillStyle = '#ff5a3a';
      CC.roundRect(ctx, -30, -4, 60, 8, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3d4';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
      // door handle + decal
      ctx.fillStyle = Art.INK;
      CC.roundRect(ctx, -10, -32, 8, 3, 1.5); ctx.fill();
      ctx.fillStyle = col.trim;
      ctx.beginPath(); ctx.arc(34, -24, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col.dark;
      ctx.beginPath(); ctx.arc(34, -24, 2, 0, Math.PI * 2); ctx.fill();
      // lights
      ctx.fillStyle = '#fff3a8';
      ctx.beginPath(); ctx.arc(44, -20, 4, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2); ctx.stroke();
      ctx.fillStyle = '#ff5a3a';
      CC.roundRect(ctx, -48, -22, 4, 7, 2); ctx.fill();
      // bumper
      ctx.fillStyle = '#fff3d4'; ink(ctx, 2.6);
      CC.roundRect(ctx, 42, -14, 8, 6, 2); ctx.fill(); ctx.stroke();
      CC.roundRect(ctx, -50, -14, 7, 6, 2); ctx.fill(); ctx.stroke();
    } else if (type === 'pickup') {
      // ---- beach pickup with cargo ----
      wheel(ctx, -29, -10, 11.5, spin); wheel(ctx, 29, -10, 11.5, spin);
      ink(ctx, 3.6);
      // bed
      ctx.fillStyle = col.dark;
      CC.roundRect(ctx, -48, -34, 46, 24, 5); ctx.fill(); ctx.stroke();
      // cargo: watermelon + cooler
      ink(ctx, 2.8);
      ctx.fillStyle = '#3f9434';
      ctx.beginPath(); ctx.arc(-36, -36, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#1f5c1c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-41, -37); ctx.quadraticCurveTo(-36, -42, -31, -37); ctx.stroke();
      ctx.fillStyle = '#fff3d4';
      CC.roundRect(ctx, -24, -44, 18, 14, 3); ctx.fill(); ink(ctx, 2.8); ctx.stroke();
      ctx.fillStyle = col.body; ctx.fillRect(-24, -38, 18, 4);
      // cab
      ctx.fillStyle = col.body;
      ctx.beginPath();
      ctx.moveTo(-2, -12); ctx.lineTo(-2, -52);
      ctx.quadraticCurveTo(-2, -56, 4, -56);
      ctx.lineTo(22, -56);
      ctx.quadraticCurveTo(30, -56, 36, -40);
      ctx.lineTo(42, -36);
      ctx.lineTo(46, -14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // window
      ctx.fillStyle = '#c8eef2';
      ctx.beginPath();
      ctx.moveTo(5, -50); ctx.lineTo(21, -50); ctx.quadraticCurveTo(27, -50, 32, -38); ctx.lineTo(5, -38); ctx.closePath();
      ctx.fill(); ink(ctx, 3); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.moveTo(8, -48); ctx.lineTo(14, -48); ctx.lineTo(9, -39); ctx.lineTo(5, -39); ctx.closePath(); ctx.fill();
      // driver silhouette through window
      ctx.fillStyle = '#8a5a3a';
      ctx.beginPath(); ctx.arc(24, -44, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3d4'; ctx.fillRect(2, -30, 44, 6);
      ctx.fillStyle = '#fff3a8';
      ctx.beginPath(); ctx.arc(43, -22, 3.8, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2); ctx.stroke();
    } else {
      // ---- open-top beach buggy ----
      wheel(ctx, -29, -10, 12, spin); wheel(ctx, 29, -10, 12, spin);
      ink(ctx, 3.6);
      // fenders
      ctx.fillStyle = col.dark;
      ctx.beginPath(); ctx.arc(-29, -10, 17, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(29, -10, 17, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // body tub
      ctx.fillStyle = col.body;
      ctx.beginPath();
      ctx.moveTo(-42, -14);
      ctx.lineTo(-42, -34);
      ctx.quadraticCurveTo(-42, -40, -34, -40);
      ctx.lineTo(26, -40);
      ctx.quadraticCurveTo(38, -40, 44, -28);
      ctx.lineTo(44, -14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // stripe
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-42, -14); ctx.lineTo(-42, -34); ctx.quadraticCurveTo(-42, -40, -34, -40);
      ctx.lineTo(26, -40); ctx.quadraticCurveTo(38, -40, 44, -28); ctx.lineTo(44, -14); ctx.closePath();
      ctx.clip();
      ctx.fillStyle = col.trim;
      ctx.fillRect(-46, -28, 96, 5);
      ctx.fillStyle = col.dark;
      ctx.fillRect(-46, -23, 96, 4);
      ctx.restore();
      // seat back
      ctx.fillStyle = '#5b3a28'; ink(ctx, 3);
      CC.roundRect(ctx, -32, -52, 12, 18, 4); ctx.fill(); ctx.stroke();
      // driver
      driver(ctx, -8, -52, 0.95, col.skin || '#ffd3a8', col.hair || '#3a2a1c', col.shades !== false);
      // windshield
      ctx.save();
      ctx.translate(16, -46);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#c8eef2'; ink(ctx, 3);
      CC.roundRect(ctx, -3, -12, 7, 26, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ctx.fillRect(-1, -9, 2, 12);
      ctx.restore();
      // steering
      ink(ctx, 2.6);
      ctx.beginPath(); ctx.moveTo(6, -40); ctx.lineTo(10, -50); ctx.stroke();
      // headlight
      ctx.fillStyle = '#fff3a8';
      ctx.beginPath(); ctx.arc(40, -24, 5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
      // exhaust puff
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath(); ctx.arc(-46 - ((spin * 6) % 8), -16 - ((spin * 3) % 5), 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  /*
   * drawBoard(ctx, col, t, len, dirSign)
   * Top-down floating surfboard, pointing along +x.
   */
  Art.BOARD_COLORS = [
    { a: '#ff5a3a', b: '#fff3d4', c: '#ffd23f' },
    { a: '#2fb5c4', b: '#fff3d4', c: '#ff5a8a' },
    { a: '#ffd23f', b: '#e23a20', c: '#fff3d4' },
    { a: '#8b6fe8', b: '#ffe36b', c: '#fff3d4' },
    { a: '#7fd15a', b: '#fff3d4', c: '#ff8a3d' },
    { a: '#ff8a3d', b: '#2fb5c4', c: '#fff3d4' },
  ];

  Art.drawBoard = function (ctx, col, t, len, pattern) {
    const L = len, W = len * 0.36;
    ctx.save();
    // water shadow / thickness
    ctx.fillStyle = 'rgba(8,50,60,.35)';
    CC.roundRect(ctx, -L / 2 + 3, -W / 2 + 6, L, W, W / 2);
    ctx.fill();
    // hull
    const g = ctx.createLinearGradient(0, -W / 2, 0, W / 2);
    g.addColorStop(0, col.a);
    g.addColorStop(1, col.a);
    ink(ctx, 3);
    ctx.fillStyle = col.a;
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L / 2 + L * 0.08, -W * 0.72, L * 0.28, -W * 0.66, L / 2 - 4, 0);
    ctx.bezierCurveTo(L * 0.28, W * 0.66, -L / 2 + L * 0.08, W * 0.72, -L / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    if (pattern === 0) {
      // centre stripe + tip
      ctx.fillStyle = col.b;
      ctx.fillRect(-L / 2, -W * 0.11, L, W * 0.22);
      ctx.fillStyle = col.c;
      ctx.fillRect(L * 0.24, -W, W * 0.3, W * 2);
    } else if (pattern === 1) {
      // diagonal bands
      ctx.fillStyle = col.b;
      for (let i = -3; i < 5; i++) {
        ctx.save();
        ctx.translate(-L * 0.1 + i * W * 0.62, 0);
        ctx.rotate(0.5);
        ctx.fillRect(-W * 0.13, -W, W * 0.26, W * 2);
        ctx.restore();
      }
    } else {
      // racing stripe down the middle + chevrons
      ctx.fillStyle = col.b;
      ctx.fillRect(-L / 2, -W * 0.2, L, W * 0.09);
      ctx.fillRect(-L / 2, W * 0.11, L, W * 0.09);
      ctx.fillStyle = col.c;
      ctx.beginPath();
      ctx.moveTo(L * 0.16, -W * 0.5); ctx.lineTo(L * 0.34, 0); ctx.lineTo(L * 0.16, W * 0.5);
      ctx.lineTo(L * 0.24, W * 0.5); ctx.lineTo(L * 0.42, 0); ctx.lineTo(L * 0.24, -W * 0.5);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // outline again on top
    ink(ctx, 3);
    ctx.beginPath();
    ctx.moveTo(-L / 2, 0);
    ctx.bezierCurveTo(-L / 2 + L * 0.08, -W * 0.72, L * 0.28, -W * 0.66, L / 2 - 4, 0);
    ctx.bezierCurveTo(L * 0.28, W * 0.66, -L / 2 + L * 0.08, W * 0.72, -L / 2, 0);
    ctx.closePath();
    ctx.stroke();
    // shine
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath();
    ctx.ellipse(-L * 0.16, -W * 0.22, L * 0.16, W * 0.05, -0.08, 0, Math.PI * 2);
    ctx.fill();
    // sticker
    ctx.fillStyle = col.c; ink(ctx, 2);
    ctx.beginPath(); ctx.arc(L * 0.1, W * 0.12, W * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  };
})();
