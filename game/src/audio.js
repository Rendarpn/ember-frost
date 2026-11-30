// EMBER & FROST — tiny WebAudio synth: hit thuds, sword rings, fire whooshes,
// ice chimes. No audio files, no network; everything is synthesized, and a
// missing AudioContext can never break the game.
export class Audio {
  constructor() { this.ctx = null; }
  ensure() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    } catch { this.ctx = null; }
  }
  blip(freq, dur, type, vol, slideTo) {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch { /* audio is cosmetic */ }
  }
  hit(heavy) { this.blip(heavy ? 90 : 160, heavy ? 0.22 : 0.1, 'square', 0.16, 50); }
  slash() { this.blip(900, 0.12, 'sawtooth', 0.08, 300); }
  fire() { this.blip(220, 0.4, 'sawtooth', 0.12, 60); }
  ice() { this.blip(1200, 0.35, 'sine', 0.12, 1800); }
  ko() { this.blip(60, 0.7, 'square', 0.2, 30); }
  block() { this.blip(440, 0.08, 'triangle', 0.1, 330); }
}
