/* ============================================================
   Zero-dependency Web Audio API Sound Engine
   Warm dreamy celesta/music-box loop + tactile SFX:
   - lantern whoosh & harp glint
   - soft typewriter crystal tick
   - rocket launch & firework boom
   - confetti pop
   - harmonic champagne glass clink
   - polaroid chime
   - finale radiant chord
   ============================================================ */

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicPlaying = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.52 : 0;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.enabled ? 0.52 : 0, this.ctx.currentTime, 0.08);
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  startMusic() {
    if (this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.musicPlaying = true;

    // Gentle New Year music-box progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
    const chords = [
      [349.23, 440.0, 523.25, 659.25],
      [329.63, 392.0, 493.88, 587.33],
      [293.66, 349.23, 440.0, 523.25],
      [261.63, 329.63, 392.0, 493.88],
    ];

    const playNote = () => {
      if (!this.musicPlaying) return;
      if (this.enabled && this.ctx && this.ctx.state === 'running') {
        const chordIdx = Math.floor(this.musicStep / 4) % chords.length;
        const noteIdx = this.musicStep % 4;
        const freq = chords[chordIdx][noteIdx];
        const t = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        overtone.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        overtone.frequency.setValueAtTime(freq * 2, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.055, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.3);

        const overGain = this.ctx.createGain();
        overGain.gain.value = 0.015;

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(this.master);

        osc.start(t);
        overtone.start(t);
        osc.stop(t + 2.4);
        overtone.stop(t + 2.4);
      }
      this.musicStep++;
    };

    playNote();
    this.musicTimer = setInterval(playNote, 680);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playWhoosh() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.9), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, t);
    filter.frequency.exponentialRampToValueAtTime(1100, t + 0.5);
    filter.frequency.exponentialRampToValueAtTime(320, t + 0.85);
    filter.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.16, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
  }

  playFirework() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;

    // Warm thump
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.35);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.44);

    // Delicate crackle burst
    const len = Math.floor(ctx.sampleRate * 0.55);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.1);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.18, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.master);
    noise.start(t);
  }

  playTick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1100 + Math.random() * 220, t);
    g.gain.setValueAtTime(0.015, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  playPop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.045);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.14);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.16);
    setTimeout(() => this.playChime(1046.5, 0.06), 60);
  }

  playClink() {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    // Authentic glass harmonic overtones
    [2160, 3290, 4410].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.11 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2 - i * 0.25);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 1.25);
    });
  }

  playChime(freq = 784, vol = 0.09) {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 1.15);
  }

  playFinaleChord() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      setTimeout(() => this.playChime(f, 0.075), idx * 90);
    });
  }
}
