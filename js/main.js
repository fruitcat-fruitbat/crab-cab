/* CRAB CAB — game state, loop, rules, HUD */
(function () {
  'use strict';
  const CC = window.CC;
  const R = CC.Render;
  const Audio = CC.Audio;
  const COLS = CC.COLS, CENTER = CC.CENTER;
  const HOP_TIME = (CC.HOP_TIME = 0.15);
  const BUFFER_WINDOW = 0.24;
  const MIN_ROW = (CC.MIN_ROW = -3);
  const OVER_LOCK = 0.55;

  const $ = (id) => document.getElementById(id);

  const Game = (CC.Game = {
    state: 'attract',
    attract: true,
    world: null,
    fx: null,
    player: null,
    camRow: 0.4,
    score: 0,
    best: 0,
    rides: 0,
    bestAtStart: 0,
    newRecord: false,
    overCause: '',
    overTimer: 0,
    t: 0,
    soundOn: true,
    pausedFrom: null,
    prevState: 'playing',
    shake: 0,
    attractTime: 0,
  });

  /* ---------------- persistence ---------------- */
  Game.loadPrefs = function () {
    const b = parseInt(CC.store.get('crabcab.best', '0'), 10);
    Game.best = isFinite(b) && b > 0 ? b : 0;
    Game.soundOn = CC.store.get('crabcab.sound', '1') !== '0';
    Audio.setEnabled(Game.soundOn);
    $('best').textContent = Game.best;
  };

  /* ---------------- setup ---------------- */
  function newPlayer() {
    return {
      x: CENTER, row: 0,
      fromX: CENTER, fromRow: 0, toX: CENTER, toRow: 0,
      hopT: -1, face: 1, sq: 1,
      rider: false, mood: 'idle', moodT: 0,
      blink: false, blinkT: CC.rand(1.5, 4),
      signGlow: 0, onBoard: null, boardDX: 0,
      queued: null, queueAt: -10, highWater: 0, pickupRow: -Infinity,
    };
  }

  Game.resetRun = function () {
    Game.world = new CC.World();
    Game.fx = new CC.FX();
    Game.player = newPlayer();
    Game.camRow = R.attractCam != null ? R.attractCam : 0.35;
    Game.score = 0;
    Game.rides = 0;
    Game.bestAtStart = Game.best;
    Game.newRecord = false;
    Game.overCause = '';
    Game.overTimer = 0;
    Game.shake = 0;
    Game.attractTime = 0;
    Game.player.blinkT = CC.rand(1.2, 2.4);
  };

  Game.toAttract = function () {
    Game.resetRun();
    Game.state = 'attract';
    Game.attract = true;
    $('stage').classList.remove('playing', 'over');
    $('pauseOverlay').hidden = true;
    $('overOverlay').hidden = true;
    Game.setDpad(false);
    if (R.fitAttractCam) { R.fitAttractCam(); Game.camRow = R.attractCam; }
    Game.updateHUD();
  };

  Game.setDpad = function (on) {
    const d = $('dpad');
    if (!d) return;
    d.inert = !on;
    d.setAttribute('aria-hidden', String(!on));
    const btns = d.querySelectorAll('button');
    for (let i = 0; i < btns.length; i++) {
      btns[i].disabled = !on;
      btns[i].tabIndex = on ? 0 : -1;
    }
  };

  Game.startRun = function () {
    Audio.unlock();
    Audio.start();
    const fromAttract = Game.state === 'attract';
    const fresh = fromAttract && Game.world && Game.player &&
      Game.player.row === 0 && Game.player.hopT < 0 && Game.attractTime <= 0.5;
    if (fresh) {
      // keep the live attract scene so starting a run doesn't jump
      Game.score = 0;
      Game.rides = 0;
      Game.bestAtStart = Game.best;
      Game.newRecord = false;
      Game.overCause = '';
      Game.overTimer = 0;
      Game.shake = 0;
      Game.player.queued = null;
      Game.player.rider = false;
      Game.player.onBoard = null;
      Game.player.pickupRow = -Infinity;
    } else {
      Game.resetRun();
    }
    Game.state = 'playing';
    Game.attract = false;
    $('stage').classList.add('playing');
    $('stage').classList.remove('over');
    $('pauseOverlay').hidden = true;
    $('overOverlay').hidden = true;
    Game.setDpad(true);
    Game.updateHUD();
  };

  Game.addScore = function (n) {
    Game.score += n;
    if (Game.score > Game.best) {
      Game.best = Game.score;
      CC.store.set('crabcab.best', Game.best);
    }
  };

  /* ---------------- HUD ---------------- */
  Game.updateHUD = function () {
    $('score').textContent = Game.score;
    $('best').textContent = Game.best;
    const rideEl = $('ride');
    const pill = $('ridePill');
    if (Game.player && Game.player.rider) {
      rideEl.textContent = 'STAR';
      pill.classList.add('has');
    } else {
      rideEl.textContent = '—';
      pill.classList.remove('has');
    }
  };

  /* ---------------- hops ---------------- */
  Game.requestHop = function (dx, dy) {
    const p = Game.player;
    if (Game.state === 'attract') {
      Game.startRun();
      // first input always hops straight ahead
      Game.doHop(0, 1);
      return;
    }
    if (Game.state !== 'playing') return;
    if (p.hopT >= 0) {
      // buffer one input during the bounce
      p.queued = { dx, dy };
      p.queueAt = Game.t;
      return;
    }
    Game.doHop(dx, dy);
  };

  Game.deny = function () {
    const p = Game.player;
    p.sq = 0.86;
    Audio.bump();
  };

  Game.doHop = function (dx, dy) {
    const p = Game.player;
    const baseCol = CC.clamp(Math.round(p.x), 0, COLS - 1);
    let tx, ty;
    if (dx !== 0) {
      tx = baseCol + dx;
      ty = p.row;
    } else {
      tx = baseCol;
      ty = p.row + dy;
    }
    const minRow = Math.max(0, p.highWater - 3);
    if (tx < 0 || tx > COLS - 1 || ty < minRow) { Game.deny(); return; }
    const destRow = Game.world.row(ty);
    if (!destRow) { Game.deny(); return; }
    for (let i = 0; i < destRow.obstacles.length; i++) {
      if (destRow.obstacles[i].col === tx) { Game.deny(); return; }
    }

    p.fromX = p.x; p.fromRow = p.row;
    p.toX = tx; p.toRow = ty;
    p.hopT = 0;
    p.onBoard = null;
    if (dx !== 0) p.face = dx;
    // takeoff dust
    const rowObj = Game.world.row(p.row);
    const wet = rowObj && rowObj.type === 'water';
    if (!wet) Game.fx.dust(p.x, p.row, Game.reduce ? 2 : 4);
    Audio.hop();
  };

  Game.land = function () {
    const p = Game.player;
    const w = Game.world;
    p.x = p.toX; p.row = p.toRow;
    p.hopT = -1;
    p.sq = 0.74;
    const row = w.row(p.row);
    if (!row) return;

    if (row.type === 'water') {
      // find a surfboard under our feet
      let board = null;
      for (let i = 0; i < row.hazards.length; i++) {
        const h = row.hazards[i];
        if (Math.abs(p.x - h.x) <= h.len / 2 - 0.12) { board = h; break; }
      }
      if (board) {
        p.onBoard = board;
        p.boardDX = p.x - board.x;
        Game.fx.splash(p.x, p.row, Game.reduce ? 3 : 6);
        Audio.land(true);
      } else {
        Game.fx.splash(p.x, p.row, 14);
        Game.gameOver('splash');
        return;
      }
    } else if (row.type === 'road') {
      Game.fx.dust(p.x, p.row, Game.reduce ? 2 : 5);
      Audio.land(false);
      if (Game.hitTest(row, p.x)) { Game.gameOver('bonk'); return; }
    } else {
      // sand or pool
      Game.fx.dust(p.x, p.row, Game.reduce ? 2 : 5);
      Audio.land(false);
    }

    // score: new furthest row only
    if (p.row > p.highWater) {
      const gain = p.row - p.highWater;
      p.highWater = p.row;
      Game.addScore(gain);
    }

    // star pickup
    if (row.star && !row.star.taken && row.star.col === p.x && !p.rider) {
      row.star.taken = true;
      p.rider = true;
      p.pickupRow = p.row;
      p.mood = 'joy'; p.moodT = 0.9;
      p.signGlow = 1;
      p.sq = 1.18;
      Game.fx.sparkle(p.x, p.row + 0.5, Game.reduce ? 6 : 12, '#ffe36b');
      Game.fx.ring(p.x, p.row, 'rgba(255,227,107,.95)', 1.2, 0.5);
      Audio.pickup();
    }

    // pool drop-off: only at a pool further up than where the star was picked up
    if (row.type === 'pool' && p.rider && !row.delivered && p.row > p.pickupRow) {
      row.delivered = true;
      p.rider = false;
      p.pickupRow = -Infinity;
      Game.rides++;
      Game.addScore(15);
      p.mood = 'joy'; p.moodT = 1.5;
      p.sq = 1.22;
      p.signGlow = 1;
      Game.fx.confetti(p.x, p.row + 0.4, Game.reduce ? 8 : 22);
      Game.fx.sparkle(p.x, p.row + 0.6, Game.reduce ? 5 : 10, '#ffe36b');
      Game.fx.ring(p.x, p.row, 'rgba(255,255,255,.95)', 1.5, 0.55);
      const popX = p.x + (p.x < COLS - 1.5 ? 0.9 : -0.9);
      Game.fx.text(popX, p.row + 0.35, '+15', '#ffe36b', false, 0.6);
      Audio.dropoff();
    }

    // buffered hop
    if (p.queued && Game.t - p.queueAt <= BUFFER_WINDOW) {
      const q = p.queued;
      p.queued = null;
      Game.doHop(q.dx, q.dy);
    } else {
      p.queued = null;
    }
    Game.updateHUD();
  };

  Game.hitTest = function (row, px) {
    for (let i = 0; i < row.hazards.length; i++) {
      const h = row.hazards[i];
      if (Math.abs(px - h.x) < h.len / 2 + 0.2) return true;
    }
    return false;
  };

  /* ---------------- game over ---------------- */
  Game.gameOver = function (cause) {
    if (Game.state !== 'playing') return;
    const p = Game.player;
    Game.state = 'over';
    Game.overCause = cause;
    Game.overTimer = 0;
    Game.setDpad(false);
    $('stage').classList.add('over');
    p.queued = null;
    p.hopT = -1;
    p.mood = cause === 'bonk' ? 'bonk' : 'soak';
    p.moodT = 99;
    Game.shake = cause === 'bonk' ? 0.35 : 0.18;

    if (cause === 'bonk') {
      Audio.bonk();
      Game.fx.sparkle(p.x, p.row + 0.35, Game.reduce ? 5 : 9, '#ffe36b');
      Game.fx.ring(p.x, p.row, 'rgba(255,227,107,.9)', 1.0, 0.4);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        Game.fx.part({ kind: 'star', x: p.x, y: p.row + 0.4, z: 0.3, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 0.4, vz: 2.0, g: -5, max: 0.7, size: 0.1, color: '#ffe36b', rot: a, vr: 5 });
      }
    } else if (cause === 'splash') {
      Audio.splash();
    } else {
      Audio.swept();
      Game.fx.splash(p.x, p.row, 10);
    }

    if (Game.score > Game.best) {
      Game.best = Game.score;
      CC.store.set('crabcab.best', Game.best);
    }
    Game.newRecord = Game.score > Game.bestAtStart;
    Game.updateHUD();
    $('overScore').textContent = Game.score;
    $('overBest').textContent = Game.best;
    $('overRides').textContent = Game.rides;
    $('newRecord').hidden = !Game.newRecord;
    const titles = { bonk: 'Bonk!', splash: 'Splash!', swept: 'Swept away!' };
    const subs = { bonk: 'A beach buggy got you', splash: 'That wave was deep', swept: 'The tide carried you off' };
    $('overCause').textContent = subs[cause] || 'Ouch';
    $('overTitle').textContent = titles[cause] || 'Splatted';
  };

  Game.showOverOverlay = function () {
    $('overOverlay').hidden = false;
    const btn = $('btnRetry');
    try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  };

  /* ---------------- pause ---------------- */
  Game.pause = function (auto) {
    if (Game.state !== 'playing' && Game.state !== 'attract') return;
    Game.prevState = Game.state;
    Game.state = 'paused';
    Game.autoPaused = !!auto;
    $('pauseOverlay').hidden = false;
    Game.setDpad(false);
    $('pauseTitle').textContent = auto ? 'Paused — come back soon' : Game.prevState === 'attract' ? 'How to play' : 'Paused';
    $('btnResume').textContent = Game.prevState === 'attract' ? 'Back to beach' : 'Resume';
    $('btnRestart').hidden = Game.prevState === 'attract';
    try { $('btnResume').focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  };

  Game.resume = function () {
    if (Game.state !== 'paused') return;
    const back = Game.prevState === 'attract';
    Game.state = back ? 'attract' : 'playing';
    $('pauseOverlay').hidden = true;
    Game.setDpad(!back);
    Game.last = 0;
    Audio.unlock();
  };

  /* ---------------- update ---------------- */
  Game.update = function (dt) {
    Game.t += dt;
    const p = Game.player;
    const active = Game.state === 'playing' || Game.state === 'attract' || Game.state === 'over';

    if (active) {
      if (Game.state === 'attract') Game.attractTime = (Game.attractTime || 0) + dt;
      // on a surfboard: carried along
      if (p.onBoard && (Game.state === 'playing' || Game.state === 'attract')) {
        const b = p.onBoard;
        if (Game.state === 'playing') {
          p.x = b.x + p.boardDX;
          if (p.x < -0.3 || p.x > COLS - 0.7) {
            Game.gameOver('swept');
          }
        }
      }
      // hop motion
      if (p.hopT >= 0 && Game.state === 'playing') {
        p.hopT += dt;
        const u = CC.clamp(p.hopT / HOP_TIME, 0, 1);
        p.sq = u < 0.3 ? CC.lerp(0.86, 1.12, u / 0.3) : CC.lerp(1.12, 1.0, (u - 0.3) / 0.7);
        if (p.hopT >= HOP_TIME) Game.land();
      } else {
        // settle squash toward 1
        p.sq += (1 - p.sq) * Math.min(1, dt * 14);
        if (p.sq < 0.2) p.sq = 0.2;
      }

      // collision while standing on a road
      if (Game.state === 'playing' && p.hopT < 0) {
        const row = Game.world.row(p.row);
        if (row && row.type === 'road' && Game.hitTest(row, p.x)) {
          Game.gameOver('bonk');
        }
      }

      // camera follows the player, low in frame
      const target = Game.state === 'attract'
        ? (R.attractCam != null ? R.attractCam : 0.35)
        : Math.max(-0.7, p.row - 0.15);
      const k = Game.reduce ? 1 : 1 - Math.exp(-dt * 7.5);
      Game.camRow += (target - Game.camRow) * k;

      Game.world.update(dt, Math.round(p.row));

      // mood + blink timers
      if (p.moodT > 0) {
        p.moodT -= dt;
        if (p.moodT <= 0) { p.mood = 'idle'; p.moodT = 0; }
      }
      if (p.signGlow > 0) p.signGlow = Math.max(0, p.signGlow - dt * 1.6);
      p.blinkT -= dt;
      if (p.blinkT <= 0) {
        p.blink = !p.blink;
        p.blinkT = p.blink ? 0.11 : CC.rand(1.6, 4.2);
      }
      Game.fx.update(dt);
    }

    if (Game.state === 'over') {
      Game.overTimer += dt;
      if (Game.overTimer >= OVER_LOCK && $('overOverlay').hidden) Game.showOverOverlay();
    }
    if (Game.shake > 0) Game.shake = Math.max(0, Game.shake - dt * 1.6);
  };

  /* ---------------- main loop ---------------- */
  Game.last = 0;
  Game.frame = function (now) {
    requestAnimationFrame(Game.frame);
    if (!Game.last) Game.last = now;
    let dt = (now - Game.last) / 1000;
    Game.last = now;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;
    if (Game.state === 'paused') {
      // draw frozen frame, no simulation
      R.draw(Game, Game.t);
      return;
    }
    Game.update(dt);
    R.draw(Game, Game.t);
  };

  /* ---------------- boot ---------------- */
  Game.boot = function () {
    R.canvas = $('game');
    R.reduceMotion = CC.prefersReducedMotion();
    Game.reduce = R.reduceMotion;
    R.resize();
    CC.Art.drawTitle($('titleArt'));
    if (R.fitAttractCam) R.fitAttractCam();
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const touch = !!(coarse || ('ontouchstart' in window));
    $('attractPrompt').textContent = touch ? 'Tap to hop' : 'Press ↑ to hop';
    $('attractLine').textContent = touch
      ? 'Swipe to steer · Give starfish a lift to the next tide pool.'
      : 'Give starfish a lift to the next tide pool.';
    Game.loadPrefs();
    Game.resetRun();
    Game.setDpad(false);
    Game.updateHUD();
    CC.Input.bind();
    requestAnimationFrame(Game.frame);
  };

  window.addEventListener('resize', () => {
    R.resize();
    if (R.fitAttractCam) R.fitAttractCam();
    if (Game.state === 'attract' && R.attractCam != null) Game.camRow = R.attractCam;
    R.camRow = Game.camRow;
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      R.resize();
      if (R.fitAttractCam) R.fitAttractCam();
      if (Game.state === 'attract' && R.attractCam != null) Game.camRow = R.attractCam;
    }, 120);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      Game.pause(true);
    }
    Game.last = 0;
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', Game.boot);
  else Game.boot();
})();
