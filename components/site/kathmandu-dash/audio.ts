/** Tiny synthesised sound effects (WebAudio). No audio files to download. */
export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private rollGain: GainNode | null = null;
  muted: boolean;

  constructor(muted: boolean) {
    this.muted = muted;
  }

  /** Must be called from a user gesture (browsers block autoplay). */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC =
      typeof window !== "undefined"
        ? window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      this.startRoll();
    } catch {
      this.ctx = null;
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.02);
  }

  private tone(type: OscillatorType, f0: number, f1: number, dur: number, vol = 0.25, delay = 0) {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noiseBuffer(seconds: number) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  private startRoll() {
    if (!this.ctx || !this.master) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(1);
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 260;
    this.rollGain = this.ctx.createGain();
    this.rollGain.gain.value = 0;
    src.connect(filter).connect(this.rollGain).connect(this.master);
    src.start();
  }

  /** Skateboard rumble level, 0 (off) to 1. */
  roll(level: number) {
    if (!this.ctx || !this.rollGain) return;
    this.rollGain.gain.setTargetAtTime(level * 0.12, this.ctx.currentTime, 0.05);
  }

  jump() {
    this.tone("square", 220, 520, 0.14, 0.12);
  }

  pickup(kind: "coin" | "bell" | "wheel" | "token") {
    if (kind === "bell") {
      this.tone("triangle", 1320, 1300, 0.5, 0.2);
      this.tone("sine", 2640, 2600, 0.35, 0.08);
    } else if (kind === "wheel") {
      this.tone("triangle", 660, 880, 0.1, 0.18);
      this.tone("triangle", 880, 1180, 0.14, 0.18, 0.08);
    } else if (kind === "token") {
      [523, 659, 784, 1046].forEach((f, i) => this.tone("square", f, f, 0.12, 0.1, i * 0.06));
    } else {
      this.tone("square", 988, 988, 0.06, 0.1);
      this.tone("square", 1318, 1318, 0.12, 0.1, 0.05);
    }
  }

  crash() {
    if (!this.ctx || !this.master || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.35);
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    src.connect(g).connect(this.master);
    src.start();
    this.tone("sawtooth", 180, 50, 0.35, 0.15);
  }

  destroy() {
    void this.ctx?.close();
    this.ctx = null;
  }
}
