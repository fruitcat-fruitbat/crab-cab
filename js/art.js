/* CRAB CAB — hero art: crab, starfish, shared paint helpers */
(function () {
  'use strict';
  const CC = window.CC;
  const Art = (CC.Art = {});

  Art.INK = '#2a1a14';
  Art.CREAM = '#fff3d4';

  Art.ink = function (ctx, w) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = Art.INK;
    ctx.lineWidth = w || 3;
  };

  Art.ellipse = function (ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  };

  // Painted pincer. Origin at claw base, points "up".
  Art.claw = function (ctx, x, y, rot, open, s, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    const g = ctx.createLinearGradient(-14, -34, 14, 4);
    g.addColorStop(0, fill || '#ff7a52');
    g.addColorStop(1, '#d9341c');
    // arm
    Art.ink(ctx, 9);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(0, -6, 0, -12);
    ctx.stroke();
    Art.ink(ctx, 4.5);
    ctx.strokeStyle = '#e23a20';
    ctx.stroke();
    // lower finger (fixed)
    Art.ink(ctx, 3.2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.bezierCurveTo(-16, -14, -15, -36, -4 + open * 3, -40);
    ctx.bezierCurveTo(0, -28, 1, -16, 4, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // upper finger (opens)
    ctx.save();
    ctx.translate(2, -8);
    ctx.rotate(open * 0.42);
    ctx.beginPath();
    ctx.moveTo(-1, 2);
    ctx.bezierCurveTo(6, -10, 17, -24, 15, -34);
    ctx.bezierCurveTo(4, -36, -4, -22, -4, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // highlight
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.ellipse(-7, -24, 2.6, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  /*
   * drawCrab(ctx, o)
   * o: x,y (feet centre), scale, face (1|-1), t, sq (squash 0.7..1.3), lift(0..1),
   *    mood: 'idle'|'joy'|'bonk'|'soak'|'wow', rider: bool, signGlow: 0..1, blink
   */
  Art.drawCrab = function (ctx, o) {
    const s = (o.scale || 1) * 1.0;
    const t = o.t || 0;
    const mood = o.mood || 'idle';
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.scale((o.face || 1) * s, s);
    const sq = o.sq == null ? 1 : o.sq;
    ctx.scale(1 / Math.sqrt(sq), sq);

    const bob = Math.sin(t * 3.2) * 0.8;
    ctx.translate(0, bob - (o.lift || 0) * 6);

    const coral = '#ff5a3a';
    const coralD = '#d9341c';
    const g = ctx.createLinearGradient(0, -46, 0, -4);
    g.addColorStop(0, '#ff7f57');
    g.addColorStop(0.55, coral);
    g.addColorStop(1, coralD);

    // ---- legs (3 per side) ----
    const step = mood === 'idle' ? Math.sin(t * 5) * 1.6 : 0;
    ctx.lineCap = 'round';
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 3; i++) {
        const lx = side * (15 + i * 3);
        const ly = -17 + i * 5;
        const w = (i - 1) * 6 + step * side * (i % 2 ? 1 : -1);
        Art.ink(ctx, 7.5);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.quadraticCurveTo(lx + side * 12, ly + 2, lx + side * 15 + w * 0.4, -2 + (i === 2 ? 1 : 0));
        ctx.stroke();
        Art.ink(ctx, 3.8);
        ctx.strokeStyle = '#e23a20';
        ctx.stroke();
      }
    }

    // ---- rear claws (behind body) ----
    const wave = Math.sin(t * 3.2) * 0.12;
    const open = mood === 'joy' ? 0.85 + Math.sin(t * 12) * 0.15 : 0.35 + Math.sin(t * 2.4) * 0.1;
    Art.claw(ctx, -25, -24, -0.75 + wave, open, 0.82);
    Art.claw(ctx, 25, -24, 0.75 - wave, open, 0.82);

    // ---- body ----
    Art.ink(ctx, 3.4);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-27, -20);
    ctx.bezierCurveTo(-28, -40, -12, -45, 0, -45);
    ctx.bezierCurveTo(12, -45, 28, -40, 27, -20);
    ctx.bezierCurveTo(27, -6, 14, -3, 0, -3);
    ctx.bezierCurveTo(-14, -3, -27, -6, -27, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // belly shine
    ctx.fillStyle = 'rgba(255,214,160,.45)';
    ctx.beginPath();
    ctx.ellipse(-8, -15, 12, 6.5, -0.18, 0, Math.PI * 2);
    ctx.fill();
    // shell speckles
    ctx.fillStyle = 'rgba(180,40,20,.45)';
    [[-16, -9, 1.6], [-10, -7, 1.2], [17, -12, 1.5], [12, -8, 1.1], [20, -24, 1.3]].forEach((p) => {
      ctx.beginPath();
      ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2);
      ctx.fill();
    });

    // ---- cab sign ----
    ctx.save();
    ctx.translate(0, -49);
    ctx.rotate(-0.06 + Math.sin(t * 2.2) * 0.04);
    // pole
    Art.ink(ctx, 4);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -2);
    ctx.stroke();
    // sign plate
    Art.ink(ctx, 2.8);
    ctx.fillStyle = '#ffc531';
    CC.roundRect(ctx, -17, -14, 34, 15, 4);
    ctx.fill();
    ctx.stroke();
    // checker band
    ctx.save();
    CC.roundRect(ctx, -17, -14, 34, 15, 4);
    ctx.clip();
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = r === 0 ? '#2a1a14' : '#2a1a14';
          ctx.fillRect(-18 + c * 5, -14 + r * 5, 5, 5);
        }
      }
    }
    ctx.fillStyle = '#ffc531';
    ctx.fillRect(-18, -6, 36, 8);
    ctx.restore();
    ctx.fillStyle = '#fff8e3';
    ctx.beginPath();
    ctx.ellipse(-9, -11.5, 5, 1.6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    if (o.signGlow) {
      ctx.fillStyle = 'rgba(255,255,220,' + (0.55 * o.signGlow) + ')';
      CC.roundRect(ctx, -17, -14, 34, 15, 4);
      ctx.fill();
    }
    ctx.restore();

    // ---- eye stalks ----
    const eyeY = -62;
    const blink = o.blink ? 1 : 0;
    const stalkWob = Math.sin(t * 4 + 0.6) * 1.2;
    for (let side = -1; side <= 1; side += 2) {
      const bx = side * 9;
      const ex = side * 11 + stalkWob * side * 0.4 + (mood === 'bonk' ? side * 3 : 0);
      Art.ink(ctx, 6.5);
      ctx.beginPath();
      ctx.moveTo(bx, -41);
      ctx.quadraticCurveTo(bx + side * 2, -52, ex, eyeY + 2);
      ctx.stroke();
      Art.ink(ctx, 3.2);
      ctx.strokeStyle = '#e23a20';
      ctx.stroke();
      // eyeball
      Art.ink(ctx, 2.8);
      ctx.fillStyle = '#fffdf5';
      ctx.beginPath();
      ctx.arc(ex, eyeY, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (mood === 'joy') {
        // happy ^ ^ eyes
        ctx.strokeStyle = Art.INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(ex, eyeY + 2.5, 4.2, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      } else if (mood === 'bonk') {
        ctx.strokeStyle = Art.INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(ex - 3.6, eyeY - 3.6); ctx.lineTo(ex + 3.6, eyeY + 3.6);
        ctx.moveTo(ex + 3.6, eyeY - 3.6); ctx.lineTo(ex - 3.6, eyeY + 3.6);
        ctx.stroke();
      } else if (blink) {
        ctx.strokeStyle = Art.INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ex - 4.5, eyeY);
        ctx.lineTo(ex + 4.5, eyeY);
        ctx.stroke();
      } else {
        const look = mood === 'wow' ? 0 : 2.2;
        ctx.fillStyle = Art.INK;
        ctx.beginPath();
        ctx.arc(ex + look, eyeY + (mood === 'soak' ? 1.5 : 0.5), 3.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(ex + look + 1.3, eyeY - 1.2, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ---- mouth ----
    ctx.strokeStyle = Art.INK;
    ctx.fillStyle = Art.INK;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    if (mood === 'joy') {
      ctx.beginPath();
      ctx.moveTo(-8, -28);
      ctx.quadraticCurveTo(0, -15, 8, -28);
      ctx.closePath();
      ctx.fillStyle = '#5b1710';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff8f7a';
      ctx.beginPath();
      ctx.ellipse(0, -21.5, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mood === 'bonk') {
      ctx.beginPath();
      ctx.moveTo(-7, -22);
      ctx.quadraticCurveTo(-3, -27, 0, -22);
      ctx.quadraticCurveTo(3, -17, 7, -22);
      ctx.stroke();
    } else if (mood === 'soak') {
      ctx.beginPath();
      ctx.ellipse(0, -21, 4, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, -27, 7, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
    }
    // cheeks
    ctx.fillStyle = 'rgba(255,120,110,.55)';
    ctx.beginPath();
    ctx.ellipse(-15, -25, 4.2, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -25, 4.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // rider starfish rides on the sign
    if (o.rider) {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.scale((o.face || 1) * s, s);
      ctx.scale(1 / Math.sqrt(sq), sq);
      ctx.translate(0, bob - (o.lift || 0) * 6);
      const cheer = mood === 'joy' ? 1 : 0;
      Art.drawStar(ctx, 0, -74 - (cheer ? Math.abs(Math.sin(t * 10)) * 5 : 0), 12.5, {
        t: t,
        wave: 1,
        mood: cheer ? 'joy' : 'happy',
        rot: Math.sin(t * 3.2) * 0.16,
      });
      ctx.restore();
    }
  };

  /*
   * drawStar(ctx, x, y, r, {t, wave, mood:'happy'|'joy'|'sad', rot, glow})
   */
  Art.drawStar = function (ctx, x, y, r, o) {
    o = o || {};
    const t = o.t || 0;
    const rot = (o.rot || 0) + Math.sin(t * 2.6) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    // soft glow
    if (o.glow) {
      ctx.fillStyle = 'rgba(255,226,110,' + (0.35 * o.glow) + ')';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.75, 0, Math.PI * 2);
      ctx.fill();
    }
    // dimple shadow under star
    ctx.fillStyle = 'rgba(150,90,30,.28)';
    ctx.beginPath();
    ctx.ellipse(r * 0.18, r * 0.22, r * 0.9, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#fff08a');
    g.addColorStop(0.5, '#ffd23f');
    g.addColorStop(1, '#ff9d1c');
    Art.ink(ctx, Math.max(2.2, r * 0.2));
    ctx.fillStyle = g;
    CC.starPath(ctx, 0, 0, r, 0.5, 0);
    ctx.fill();
    ctx.stroke();
    // highlight
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.34, r * 0.2, r * 0.11, -0.6, 0, Math.PI * 2);
    ctx.fill();
    // face
    const ey = -r * 0.02;
    ctx.fillStyle = Art.INK;
    if (o.mood === 'joy') {
      ctx.strokeStyle = Art.INK;
      ctx.lineWidth = Math.max(1.6, r * 0.14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-r * 0.24, ey + r * 0.08, r * 0.13, Math.PI * 1.1, Math.PI * 1.9);
      ctx.arc(r * 0.24, ey + r * 0.08, r * 0.13, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-r * 0.25, ey, r * 0.11, 0, Math.PI * 2);
      ctx.arc(r * 0.25, ey, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
    // cheeks
    ctx.fillStyle = 'rgba(255,120,80,.5)';
    ctx.beginPath();
    ctx.arc(-r * 0.44, r * 0.2, r * 0.11, 0, Math.PI * 2);
    ctx.arc(r * 0.44, r * 0.2, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    // smile
    ctx.strokeStyle = Art.INK;
    ctx.lineWidth = Math.max(1.6, r * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (o.mood === 'sad') ctx.arc(0, r * 0.42, r * 0.2, Math.PI * 1.15, Math.PI * 1.85);
    else ctx.arc(0, r * 0.16, r * 0.24, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    ctx.restore();
  };
})();
