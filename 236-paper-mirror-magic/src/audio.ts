import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class FestivalAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'paper_mirror_magic_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.mgr.load({
        bgm: 'assets/audio/festival_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.38, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || ctx.state === 'suspended') return null;
    return { ctx, out };
  }

  /** Crisp brass scissors snip / axis lock */
  public playSnip(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Short filtered noise burst for paper snip
    const len = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.Q.setValueAtTime(1.8, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(filter);
    filter.connect(g);
    g.connect(out);
    noise.start(now);

    // Metallic brass ring
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.16, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(og);
    og.connect(out);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** Soft ink brush tap/stroke */
  public playBrush(paintOn: boolean): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const baseFreq = paintOn ? 520 : 370;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(paintOn ? 680 : 280, now + 0.075);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Gentle red shimmer warning when axis is asymmetrical */
  public playMismatch(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.22);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Golden pentatonic chime + sparkle burst on symmetry match */
  public playMatch(fullClear = false): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // D major pentatonic notes: D5, E5, F#5, A5, B5, D6
    const notes = fullClear
      ? [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]
      : [587.33, 739.99, 880.0, 1174.66];

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      const og = ctx.createGain();
      og.gain.setValueAtTime(0.05, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

      osc.connect(g);
      overtone.connect(og);
      g.connect(out);
      og.connect(out);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.58);
      overtone.stop(t + 0.32);
    });
  }

  /** Warm airy lantern lift whoosh */
  public playLanternLaunch(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.55);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.45);
    filter.Q.setValueAtTime(2.5, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    noise.connect(filter);
    filter.connect(g);
    g.connect(out);
    noise.start(now);
  }

  /** Soft ember crackle tick when fuse is low */
  public playFuseTick(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Gentle descending cue when fuse burns out */
  public playFuseOut(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const notes = [440, 392, 329.63, 293.66];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.13;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  /** Light paper-tap UI click */
  public playClick(): void {
    const audio = this.getCtxAndOut();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}
