// TUG! 사운드: WAV 원샷(assets/sfx) + Web Audio 실시간 '끼이익' 장력음
const FILES = [
  'sfx_press', 'sfx_snap', 'sfx_perfect', 'sfx_counter', 'sfx_slip', 'sfx_danger',
  'sfx_coin', 'sfx_enhance_ok', 'sfx_enhance_big', 'sfx_enhance_fail', 'sfx_upgrade',
  'sfx_click', 'sfx_cue', 'sfx_warn', 'sfx_tired', 'sfx_victory', 'sfx_hurt',
];

export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.buffers = {};
    this.muted = false;
    this.ready = false;
    this.creak = null;
    this.loading = null;
  }

  init() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
      return null;
    }
    this.loading = this.preload();
    return this.ctx;
  }

  async preload() {
    if (!this.ctx) return;
    const base = 'assets/sfx/';
    await Promise.all(FILES.map(async (name) => {
      try {
        const res = await fetch(base + name + '.wav');
        const arr = await res.arrayBuffer();
        const buf = await this.ctx.decodeAudioData(arr);
        this.buffers[name] = buf;
      } catch (e) { /* 무음 폴백: 소리 파일을 못 읽어도 게임은 진행 */ }
    }));
    this.ready = true;
  }

  unlock() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  play(name, vol = 1, rate = 1) {
    if (this.muted) return;
    if (!this.ctx) this.init();
    const ctx = this.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const buf = this.buffers[name];
    if (!buf) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      const g = ctx.createGain();
      g.gain.value = vol;
      src.connect(g);
      g.connect(this.master);
      src.start(0);
    } catch (e) { /* ignore */ }
  }

  // 누르고 있는 동안 장력에 따라 피치가 오르는 '끼이익'
  creakStart() {
    if (this.muted) return;
    if (!this.ctx) this.init();
    const ctx = this.ctx;
    if (!ctx || this.creak) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    try {
      const t = ctx.currentTime;
      const o1 = ctx.createOscillator();
      o1.type = 'sawtooth';
      const o2 = ctx.createOscillator();
      o2.type = 'square';
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 23;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 14;
      lfo.connect(lfoGain);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 820;
      bp.Q.value = 2.2;
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      o1.frequency.value = 95;
      o2.frequency.value = 48;
      const mixG = ctx.createGain();
      mixG.gain.value = 0.55;
      lfoGain.connect(o1.frequency);
      lfoGain.connect(o2.frequency);
      o1.connect(mixG);
      o2.connect(mixG);
      mixG.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      o1.start(t); o2.start(t); lfo.start(t);
      this.creak = { o1, o2, lfo, lfoGain, bp, g, mixG };
    } catch (e) { this.creak = null; }
  }

  creakUpdate(tension, brace) {
    if (!this.creak || !this.ctx) return;
    const t = this.ctx.currentTime;
    const k = Math.max(0, Math.min(1.2, tension));
    const freq = brace ? 82 : 90 + k * 300;
    const vol = brace ? 0.10 : 0.035 + k * 0.13;
    try {
      this.creak.o1.frequency.setTargetAtTime(freq, t, 0.03);
      this.creak.o2.frequency.setTargetAtTime(freq * 0.5, t, 0.03);
      this.creak.bp.frequency.setTargetAtTime(700 + k * 900, t, 0.04);
      this.creak.lfoGain.gain.setTargetAtTime(brace ? 7 : 10 + k * 16, t, 0.03);
      this.creak.g.gain.setTargetAtTime(vol, t, 0.03);
    } catch (e) { /* ignore */ }
  }

  creakStop() {
    if (!this.creak || !this.ctx) return;
    const c = this.creak;
    this.creak = null;
    try {
      const t = this.ctx.currentTime;
      c.g.gain.setTargetAtTime(0.0001, t, 0.02);
      c.o1.stop(t + 0.12);
      c.o2.stop(t + 0.12);
      c.lfo.stop(t + 0.12);
    } catch (e) { /* ignore */ }
  }
}
