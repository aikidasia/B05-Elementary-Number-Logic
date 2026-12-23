import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GalleryAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'venn_gallery_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.mgr.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      const res = await this.mgr.load({
        bgm: 'assets/audio/museum_bgm.mp3',
      });
      if (res.loaded.includes('bgm') && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      }
    } else if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
    freqEnd?: number
  ): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPickup(): void {
    this.tone(420, 0.09, 'sine', 0.16, 0, 560);
    this.tone(630, 0.08, 'triangle', 0.08, 0.02, 740);
  }

  playGateTick(valid: boolean): void {
    if (valid) {
      this.tone(720, 0.05, 'sine', 0.07, 0, 820);
    } else {
      this.tone(310, 0.05, 'triangle', 0.07, 0, 260);
    }
  }

  playValidPlace(depth: number): void {
    const base = 440 + depth * 65;
    this.tone(base, 0.22, 'sine', 0.2);
    this.tone(base * 1.25, 0.26, 'triangle', 0.14, 0.055);
    this.tone(base * 1.5, 0.34, 'sine', 0.12, 0.11);
  }

  playDeeperHint(): void {
    this.tone(490, 0.14, 'triangle', 0.15, 0, 440);
    this.tone(390, 0.18, 'sine', 0.13, 0.08, 460);
  }

  playBounceInvalid(): void {
    this.tone(210, 0.16, 'triangle', 0.22, 0, 125);
    this.tone(155, 0.2, 'sine', 0.18, 0.04, 105);
  }

  playCrack(): void {
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus || this.mgr.isMuted()) return;

    // Crisp ceramic/glass fracture transient
    const bufferSize = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const decay = Math.pow(1 - i / bufferSize, 2.5);
      data[i] = (Math.random() * 2 - 1) * decay;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.value = 0.36;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    noise.start();

    this.tone(1180, 0.09, 'sawtooth', 0.12, 0, 620);
    this.tone(860, 0.11, 'triangle', 0.1, 0.03, 420);
  }

  playGuardShift(): void {
    this.tone(330, 0.08, 'triangle', 0.12, 0, 390);
    this.tone(495, 0.1, 'sine', 0.1, 0.06, 440);
  }

  playWinBrass(): void {
    // Celebratory warm brass + chime chord arpeggio (C5 - E5 - G5 - B5 - C6)
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, idx) => {
      const t = idx * 0.085;
      // Warm brass-like sawtooth softened with triangle
      this.tone(n * 0.5, 0.55, 'sawtooth', 0.075, t);
      this.tone(n, 0.65, 'triangle', 0.16, t);
      this.tone(n * 2, 0.42, 'sine', 0.06, t + 0.02);
    });
  }

  playLoseDim(): void {
    this.tone(349.23, 0.3, 'triangle', 0.15, 0, 311.13);
    this.tone(293.66, 0.42, 'sine', 0.16, 0.16, 233.08);
  }
}
