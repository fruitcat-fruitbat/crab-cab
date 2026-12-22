/* CRAB CAB — beach props & hand-lettered title */
(function () {
  'use strict';
  const CC = window.CC;
  const Art = CC.Art;
  const ink = Art.ink;

  Art.drawUmbrella = function (ctx, x, y, s, t, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // cast shadow down-right
    ctx.fillStyle = 'rgba(120,80,30,.22)';
    ctx.beginPath(); ctx.ellipse(16, 4, 34, 11, 0.1, 0, Math.PI * 2); ctx.fill();
    const sway = Math.sin(t * 1.6 + x * 0.05) * 0.035;
    ctx.rotate(sway);
    // pole
    ink(ctx, 5);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, -56); ctx.stroke();
    ink(ctx, 2.4); ctx.strokeStyle = '#fff3d4'; ctx.stroke();
    // canopy
    const top = -66;
    ctx.save();
    ctx.translate(-4, top + 14);
    ctx.rotate(-0.14);
    const cols = [col.a, col.b, col.a, col.b, col.a];
    for (let i = 0; i < 5; i++) {
      const x0 = -36 + i * 14.4;
      const x1 = x0 + 14.4;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.quadraticCurveTo(x0 * 0.6, -20, x0, 0);
      ctx.quadraticCurveTo((x0 + x1) / 2, 6, x1, 0);
      ctx.quadraticCurveTo(x1 * 0.6, -20, 0, -15);
      ctx.closePath();
      ink(ctx, 3);
      ctx.fillStyle = cols[i];
      ctx.fill(); ctx.stroke();
    }
    // scallop dots & highlight
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.beginPath(); ctx.ellipse(-14, -13, 9, 3.2, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col.b;
    ctx.beginPath(); ctx.arc(0, -18, 3.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.4); ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  Art.drawCastle = function (ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(120,80,30,.22)';
    ctx.beginPath(); ctx.ellipse(9, 2, 28, 8, 0.05, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(0, -46, 0, 0);
    g.addColorStop(0, '#ffe7a8'); g.addColorStop(1, '#e0b45a');
    ink(ctx, 3);
    ctx.fillStyle = g;
    // main keep
    CC.roundRect(ctx, -17, -28, 34, 28, 3); ctx.fill(); ctx.stroke();
    // crenellations
    for (let i = 0; i < 4; i++) {
      CC.roundRect(ctx, -17 + i * 9.6, -35, 6, 8, 1.6); ctx.fill(); ctx.stroke();
    }
    // side towers
    CC.roundRect(ctx, -28, -22, 12, 22, 3); ctx.fill(); ctx.stroke();
    CC.roundRect(ctx, 16, -22, 12, 22, 3); ctx.fill(); ctx.stroke();
    // door
    ctx.fillStyle = '#b8742a';
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-6, -10); ctx.arc(0, -10, 6, Math.PI, 0); ctx.lineTo(6, 0); ctx.closePath();
    ctx.fill(); ink(ctx, 2.4); ctx.stroke();
    // flags
    ink(ctx, 2.4);
    ctx.beginPath(); ctx.moveTo(0, -35); ctx.lineTo(0, -48); ctx.stroke();
    ctx.fillStyle = '#ff5a3a';
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(13, -44); ctx.lineTo(0, -40); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // shell ridge lines
    ctx.strokeStyle = 'rgba(138,90,30,.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(-9, -16); ctx.moveTo(9, -12); ctx.lineTo(13, -12); ctx.stroke();
    ctx.restore();
  };

  Art.drawBucket = function (ctx, x, y, s, col) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(120,80,30,.22)';
    ctx.beginPath(); ctx.ellipse(7, 2, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    ink(ctx, 3);
    ctx.fillStyle = col || '#2fb5c4';
    ctx.beginPath();
    ctx.moveTo(-12, -22); ctx.lineTo(12, -22); ctx.lineTo(9, 0); ctx.lineTo(-9, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d4';
    ctx.beginPath(); ctx.ellipse(0, -22, 12, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // handle
    ctx.beginPath(); ctx.arc(0, -22, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    // spade
    ctx.save();
    ctx.translate(17, -4); ctx.rotate(0.35);
    ctx.fillStyle = '#ffd23f';
    CC.roundRect(ctx, -3, -26, 5, 26, 2); ctx.fill(); ctx.stroke();
    CC.roundRect(ctx, -6, -32, 11, 10, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  /* Hand-lettered stacked title on a HiDPI canvas. */
  Art.drawTitle = function (canvas) {
    const W = 660, H = 320;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.aspectRatio = W + ' / ' + H;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';

    const font = (px) => '900 ' + px + 'px "Arial Black","Arial Rounded MT Bold",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';

    function letter(ch, x, y, px, rot, fillA, fillB) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.font = font(px);
      // dimensional coral shadow
      ctx.lineWidth = px * 0.19;
      ctx.strokeStyle = Art.INK;
      ctx.strokeText(ch, 9, 13);
      ctx.fillStyle = '#e23a20';
      ctx.fillText(ch, 9, 13);
      ctx.lineWidth = px * 0.1;
      ctx.strokeStyle = '#e23a20';
      ctx.strokeText(ch, 9, 13);
      // dark ink outline
      ctx.lineWidth = px * 0.2;
      ctx.strokeStyle = Art.INK;
      ctx.strokeText(ch, 0, 0);
      // fill
      const g = ctx.createLinearGradient(0, -px * 0.8, 0, px * 0.08);
      g.addColorStop(0, fillA);
      g.addColorStop(1, fillB);
      ctx.fillStyle = g;
      ctx.fillText(ch, 0, 0);
      // inner top highlight
      ctx.save();
      ctx.beginPath();
      ctx.rect(-px, -px, px * 2, px * 0.8);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.fillText(ch, -2, -3);
      ctx.restore();
      ctx.restore();
    }

    // ---- line 1: CRAB (gently arched) ----
    const l1 = [
      ['C', 128, 128, 122, -0.13],
      ['R', 252, 112, 122, -0.05],
      ['A', 380, 108, 122, 0.03],
      ['B', 506, 116, 122, 0.11],
    ];
    l1.forEach((l, i) => letter(l[0], l[1], l[2], l[3], l[4], i % 2 ? '#ffe36b' : '#fff7e0', i % 2 ? '#ffb01f' : '#ffd88a'));

    // ---- line 2: CAB (staggered, over a checker ribbon) ----
    // checker ribbon
    ctx.save();
    ctx.translate(330, 286);
    ctx.rotate(-0.02);
    const rw = 380, rh = 26;
    ctx.fillStyle = '#fff3d4'; ink(ctx, 4);
    CC.roundRect(ctx, -rw / 2, -rh / 2, rw, rh, 8); ctx.fill(); ctx.stroke();
    ctx.save();
    CC.roundRect(ctx, -rw / 2, -rh / 2, rw, rh, 8); ctx.clip();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 20; c++) {
      if ((r + c) % 2 === 0) { ctx.fillStyle = '#2a1a14'; ctx.fillRect(-rw / 2 + c * 19, -rh / 2 + r * 13, 19, 13); }
    }
    ctx.restore();
    ctx.restore();

    const l2 = [
      ['C', 176, 252, 122, -0.09],
      ['A', 302, 246, 122, 0.0],
      ['B', 428, 252, 122, 0.09],
    ];
    l2.forEach((l, i) => letter(l[0], l[1], l[2], l[3], l[4], i === 1 ? '#ffc531' : '#ffe36b', i === 1 ? '#f08a12' : '#ffb01f'));

    // little cab topper on the B
    ctx.save();
    ctx.translate(428, 148);
    ctx.rotate(0.16);
    ink(ctx, 5);
    ctx.fillStyle = '#ffc531';
    CC.roundRect(ctx, -34, -16, 68, 26, 7); ctx.fill(); ctx.stroke();
    ctx.save();
    CC.roundRect(ctx, -34, -16, 68, 26, 7); ctx.clip();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 0) { ctx.fillStyle = '#2a1a14'; ctx.fillRect(-34 + c * 9, -16 + r * 9, 9, 9); }
    ctx.fillStyle = '#fff3d4'; ctx.fillRect(-34, -1, 68, 12);
    ctx.restore();
    ctx.restore();

    // sparkle stars
    [[56, 76, 14], [604, 190, 12], [88, 206, 9], [590, 70, 10]].forEach((s, i) => {
      ctx.save();
      ctx.translate(s[0], s[1]);
      ctx.rotate(i * 0.5);
      ctx.fillStyle = '#ffe36b'; ink(ctx, 3);
      CC.starPath(ctx, 0, 0, s[2], 0.46, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  };
})();
