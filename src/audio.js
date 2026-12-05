export class AudioCtl {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noise = null;
    this.muted = false;
    this.ambientGain = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    this.master.connect(this.ctx.destination);
    this._buildNoise();
    this._ambient();
  }

  _buildNoise() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    this.noise = buf;
  }

  _ambient() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 480;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 60;
    const g = ctx.createGain();
    g.gain.value = 0.045;
    src.connect(hp).connect(lp).connect(g).connect(this.master);
    src.start();

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(g.gain);
    lfo.start();
    this.ambientGain = g;

    const air = ctx.createBufferSource();
    air.buffer = this.noise;
    air.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 0.6;
    const ag = ctx.createGain();
    ag.gain.value = 0.006;
    air.connect(bp).connect(ag).connect(this.master);
    air.start();
  }

  _env(node, t0, attack, decay, peak) {
    const g = node.gain;
    g.cancelScheduledValues(t0);
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
    g.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
  }

  step() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 1.6 + Math.random() * 0.5;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1500 + Math.random() * 500;
    bp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(bp).connect(g).connect(this.master);
    this._env(g, t0, 0.012, 0.09, 0.055);
    src.start(t0, Math.random() * 2);
    src.stop(t0 + 0.18);
  }

  jump() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(340, t0);
    o.frequency.exponentialRampToValueAtTime(170, t0 + 0.16);
    const g = ctx.createGain();
    o.connect(g).connect(this.master);
    this._env(g, t0, 0.015, 0.17, 0.05);
    o.start(t0);
    o.stop(t0 + 0.22);
  }

  land() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    const g = ctx.createGain();
    src.connect(lp).connect(g).connect(this.master);
    this._env(g, t0, 0.008, 0.14, 0.075);
    src.start(t0);
    src.stop(t0 + 0.2);

    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(120, t0);
    o.frequency.exponentialRampToValueAtTime(80, t0 + 0.1);
    const og = ctx.createGain();
    o.connect(og).connect(this.master);
    this._env(og, t0, 0.01, 0.12, 0.035);
    o.start(t0);
    o.stop(t0 + 0.16);
  }

  chime(n = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.02;
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
    const base = notes[Math.min(n, notes.length - 1)];
    for (const [mult, gain, decay] of [
      [1, 0.09, 1.7],
      [2.01, 0.035, 1.1],
      [3.02, 0.018, 0.8],
      [4.98, 0.008, 0.55],
    ]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = base * mult;
      const g = ctx.createGain();
      o.connect(g).connect(this.master);
      this._env(g, t0, 0.006, decay, gain);
      o.start(t0);
      o.stop(t0 + decay + 0.2);
    }
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = base * 1.5;
    const g2 = ctx.createGain();
    o2.connect(g2).connect(this.master);
    this._env(g2, t0 + 0.12, 0.01, 0.55, 0.012);
    o2.start(t0 + 0.12);
    o2.stop(t0 + 0.8);
  }

  raise() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, t0);
    o.frequency.exponentialRampToValueAtTime(760, t0 + 0.35);
    const g = ctx.createGain();
    o.connect(g).connect(this.master);
    this._env(g, t0, 0.06, 0.4, 0.022);
    o.start(t0);
    o.stop(t0 + 0.5);
  }

  windGust() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(600, t0);
    bp.frequency.exponentialRampToValueAtTime(1800, t0 + 0.9);
    bp.Q.value = 0.5;
    const g = ctx.createGain();
    src.connect(bp).connect(g).connect(this.master);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2);
    src.start(t0);
    src.stop(t0 + 2.3);
  }

  finale() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.1;
    const notes = [392, 523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      const start = t0 + i * 0.13;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      o.connect(g).connect(this.master);
      this._env(g, start, 0.01, 2.4, 0.055);
      o.start(start);
      o.stop(start + 2.6);
    });
    const pad = ctx.createOscillator();
    pad.type = 'triangle';
    pad.frequency.value = 196;
    const pf = ctx.createBiquadFilter();
    pf.type = 'lowpass';
    pf.frequency.value = 900;
    const pg = ctx.createGain();
    pad.connect(pf).connect(pg).connect(this.master);
    pg.gain.setValueAtTime(0.0001, t0);
    pg.gain.exponentialRampToValueAtTime(0.03, t0 + 1.2);
    pg.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.5);
    pad.start(t0);
    pad.stop(t0 + 6);
  }

  toggleMute() {
    if (!this.ctx) return this.muted;
    this.muted = !this.muted;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.55, this.ctx.currentTime, 0.1);
    return this.muted;
  }
}
