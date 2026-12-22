/* CRAB CAB — tiny synthesized sound engine (Web Audio, no assets) */
(function () {
  'use strict';
  const CC = window.CC;

  const Audio = {
    ctx: null,
    master: null,
    enabled: true,
    _noise: null,

    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      } catch (e) {
        this.ctx = null;
      }
    },

    unlock() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },

    setEnabled(on) {
      this.enabled = !!on;
      if (this.master) {
        this.master.gain.setTargetAtTime(on ? 0.5 : 0, this.ctx.currentTime, 0.02);
      }
    },

    _now() {
      return this.ctx.currentTime;
    },

    tone(freq, dur, opts) {
      if (!this.enabled || !this.ctx) return;
      opts = opts || {};
      const t0 = this._now() + (opts.delay || 0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
      const vol = (opts.vol == null ? 0.25 : opts.vol);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.012, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    },

    noise(dur, opts) {
      if (!this.enabled || !this.ctx) return;
      opts = opts || {};
      const t0 = this._now() + (opts.delay || 0);
      if (!this._noise) {
        const len = Math.floor(this.ctx.sampleRate * 0.5);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this._noise = buf;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = this._noise;
      const f = this.ctx.createBiquadFilter();
      f.type = opts.type || 'bandpass';
      f.frequency.setValueAtTime(opts.freq || 1200, t0);
      if (opts.to) f.frequency.exponentialRampToValueAtTime(Math.max(40, opts.to), t0 + dur);
      f.Q.value = opts.q == null ? 1 : opts.q;
      const g = this.ctx.createGain();
      const vol = opts.vol == null ? 0.2 : opts.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.03);
    },

    // ---- game sounds ----
    hop() {
      this.tone(300, 0.11, { type: 'triangle', to: 560, vol: 0.16 });
      this.noise(0.05, { freq: 2600, type: 'highpass', vol: 0.04 });
    },
    land(isWater) {
      if (isWater) {
        this.noise(0.16, { freq: 900, to: 320, type: 'bandpass', vol: 0.12, q: 0.8 });
        this.tone(180, 0.1, { type: 'sine', to: 120, vol: 0.08 });
      } else {
        this.noise(0.07, { freq: 500, to: 200, type: 'lowpass', vol: 0.12 });
        this.tone(140, 0.07, { type: 'sine', to: 90, vol: 0.1 });
      }
    },
    bump() {
      this.tone(110, 0.08, { type: 'square', vol: 0.04 });
    },
    pickup() {
      // bright rising arpeggio
      const notes = [660, 880, 1175, 1568];
      notes.forEach((n, i) => this.tone(n, 0.14, { type: 'triangle', vol: 0.18, delay: i * 0.055 }));
      this.tone(1568, 0.3, { type: 'sine', vol: 0.07, delay: 0.22 });
    },
    dropoff() {
      // joyful little cab toot-toot + sparkle
      this.toot(0);
      this.toot(0.16);
      const notes = [784, 988, 1175, 1568, 1976];
      notes.forEach((n, i) => this.tone(n, 0.18, { type: 'triangle', vol: 0.14, delay: 0.34 + i * 0.05 }));
      this.noise(0.25, { freq: 5200, type: 'highpass', vol: 0.05, delay: 0.38 });
    },
    toot(delay) {
      const t0 = (this.ctx ? this._now() : 0) + (delay || 0);
      // two detuned reeds make a friendly toy horn
      this.tone(520, 0.13, { type: 'sawtooth', vol: 0.07, delay: delay || 0 });
      this.tone(660, 0.13, { type: 'sawtooth', vol: 0.06, delay: delay || 0 });
      this.tone(1320, 0.1, { type: 'sine', vol: 0.04, delay: delay || 0 });
      void t0;
    },
    bonk() {
      this.tone(240, 0.12, { type: 'square', to: 90, vol: 0.16 });
      this.tone(120, 0.25, { type: 'triangle', to: 50, vol: 0.22, delay: 0.04 });
      this.noise(0.2, { freq: 600, to: 150, type: 'lowpass', vol: 0.2 });
    },
    splash() {
      this.noise(0.38, { freq: 1400, to: 260, type: 'bandpass', vol: 0.26, q: 0.7 });
      this.tone(300, 0.28, { type: 'sine', to: 90, vol: 0.14 });
      this.noise(0.18, { freq: 3200, type: 'highpass', vol: 0.08, delay: 0.06 });
    },
    swept() {
      this.tone(420, 0.5, { type: 'sine', to: 120, vol: 0.16 });
      this.noise(0.45, { freq: 800, to: 180, type: 'bandpass', vol: 0.16 });
    },
    click() {
      this.tone(700, 0.05, { type: 'triangle', to: 900, vol: 0.1 });
    },
    start() {
      this.tone(523, 0.1, { type: 'triangle', vol: 0.14 });
      this.tone(784, 0.16, { type: 'triangle', vol: 0.14, delay: 0.08 });
    },
  };

  CC.Audio = Audio;
})();
