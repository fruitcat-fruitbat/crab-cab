/* CRAB CAB — input: tap, swipe, keyboard, on-screen pad, buttons */
(function () {
  'use strict';
  const CC = window.CC;
  const Game = CC.Game;
  const Audio = CC.Audio;
  const $ = (id) => document.getElementById(id);

  const Input = (CC.Input = {
    pid: null, sx: 0, sy: 0, st: 0, fired: false,
  });

  function tapUp() {
    if (Game.state === 'over') {
      if (Game.overTimer >= 0.55) retry();
      return;
    }
    Audio.unlock();
    Game.requestHop(0, 1);
  }

  function retry() {
    if (Game.state !== 'over' || Game.overTimer < 0.55) return;
    Game.startRun();
  }

  function hop(dx, dy) {
    Audio.unlock();
    Game.requestHop(dx, dy);
  }

  function swipeDir(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) return [Math.sign(dx), 0];
    return [0, dy < 0 ? 1 : -1]; // screen up = hop forward
  }

  function trapTab(e, overlay) {
    const all = overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const els = [];
    for (let i = 0; i < all.length; i++) {
      if (!all[i].disabled && !all[i].hidden && all[i].offsetParent !== null) els.push(all[i]);
    }
    if (!els.length) { e.preventDefault(); return; }
    const first = els[0], last = els[els.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !overlay.contains(active)) { e.preventDefault(); last.focus(); }
    } else if (active === last || !overlay.contains(active)) {
      e.preventDefault(); first.focus();
    }
  }

  Input.bind = function () {
    const stage = $('stage');

    // ---- taps & swipes on the board ----
    stage.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('button, .overlay')) return;
      if (e.button != null && e.button > 0) return;
      Input.pid = e.pointerId;
      Input.sx = e.clientX; Input.sy = e.clientY;
      Input.st = performance.now();
      Input.fired = false;
    }, { passive: true });

    window.addEventListener('pointermove', (e) => {
      if (Input.pid !== e.pointerId || Input.fired) return;
      const dx = e.clientX - Input.sx, dy = e.clientY - Input.sy;
      if (Math.hypot(dx, dy) < 22) return;
      Input.fired = true;
      if (Game.state === 'over') return;
      const d = swipeDir(dx, dy);
      hop(d[0], d[1]);
    }, { passive: true });

    const end = (e) => {
      if (Input.pid !== e.pointerId) return;
      Input.pid = null;
      if (Input.fired) return;
      if (e.type === 'pointercancel') return;
      const dx = e.clientX - Input.sx, dy = e.clientY - Input.sy;
      if (Math.hypot(dx, dy) < 22) tapUp();
      else if (Game.state !== 'over') {
        const d = swipeDir(dx, dy);
        hop(d[0], d[1]);
      }
    };
    window.addEventListener('pointerup', end, { passive: true });
    window.addEventListener('pointercancel', end, { passive: true });

    // block context menu / long-press selection on the board
    stage.addEventListener('contextmenu', (e) => e.preventDefault());

    // ---- on-screen direction pad ----
    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      const dir = btn.getAttribute('data-dir');
      const go = () => {
        btn.classList.add('down');
        setTimeout(() => btn.classList.remove('down'), 110);
        if (dir === 'up') hop(0, 1);
        else if (dir === 'down') hop(0, -1);
        else if (dir === 'left') hop(-1, 0);
        else hop(1, 0);
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        go();
      });
      btn.addEventListener('click', (e) => {
        if (!e.pointerType && e.detail === 0) go(); // keyboard activation
      });
    });

    // ---- HUD buttons ----
    $('btnSound').addEventListener('click', () => {
      Game.soundOn = !Game.soundOn;
      Audio.unlock();
      Audio.setEnabled(Game.soundOn);
      CC.store.set('crabcab.sound', Game.soundOn ? '1' : '0');
      $('btnSound').classList.toggle('off', !Game.soundOn);
      $('btnSound').setAttribute('aria-pressed', String(Game.soundOn));
      if (Game.soundOn) Audio.click();
    });
    $('btnPause').addEventListener('click', () => {
      if (Game.state === 'paused') Game.resume();
      else Game.pause(false);
    });
    $('btnResume').addEventListener('click', () => { Audio.click(); Game.resume(); });
    $('btnRestart').addEventListener('click', () => { Audio.click(); Game.startRun(); });
    $('btnRetry').addEventListener('click', () => { retry(); });

    // sync sound icon with stored preference
    $('btnSound').classList.toggle('off', !Game.soundOn);
    $('btnSound').setAttribute('aria-pressed', String(Game.soundOn));

    // ---- keyboard ----
    window.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      const onButton = tag === 'BUTTON';
      const k = e.key;

      if (k === 'Tab' && (Game.state === 'paused' || Game.state === 'over')) {
        const ov = Game.state === 'paused' ? $('pauseOverlay') : $('overOverlay');
        if (ov && !ov.hidden) { trapTab(e, ov); return; }
      }

      if (k === 'p' || k === 'P' || k === 'Escape') {
        if (Game.state === 'paused') { e.preventDefault(); Game.resume(); }
        else if (Game.state === 'playing' || Game.state === 'attract') { e.preventDefault(); Game.pause(false); }
        return;
      }

      if (Game.state === 'paused') {
        if (k === 'Enter' && !onButton) { e.preventDefault(); Game.resume(); }
        return;
      }

      if (Game.state === 'over') {
        if ((k === 'Enter' || k === ' ') && !onButton) {
          e.preventDefault();
          if (!e.repeat) retry();
        }
        return;
      }

      let dir = null;
      if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') dir = [0, 1];
      else if (k === 'ArrowDown' || k === 's' || k === 'S') dir = [0, -1];
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') dir = [-1, 0];
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') dir = [1, 0];
      else if (k === 'Enter') dir = [0, 1];

      if (!dir) return;
      if (onButton && (k === ' ' || k === 'Enter')) return; // let buttons activate natively
      e.preventDefault();
      if (e.repeat) return;
      hop(dir[0], dir[1]);
    });

    // stop double-tap zoom / gesture zoom outside the game's own controls
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
  };
})();
