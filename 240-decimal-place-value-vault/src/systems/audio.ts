import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class HorologyAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private tickPhase = 0;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'decimal_vault_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    if (this.bgmLoaded) return;
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/horology_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 650 });
    }
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const next = this.manager.toggleMute();
    if (!next && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return next;
  }

  /** Soft mechanical pocket-watch escapement tick-tock */
  playTick(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    const freq = this.tickPhase % 2 === 0 ? 2250 : 1880;
    this.tickPhase++;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.022);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(3.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    osc.start(now);
    osc.stop(now + 0.03);
  }

  /** Crisp brass gear ratchet click for UI, dragging, or zooming */
  playGearClick(pitchScale = 1.0): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180 * pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(380 * pitchScale, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.056);
  }

  /** Satisfying precision gear-lock chime + harmonic ping */
  playLockChime(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const notes = [880, 1318.5, 1760];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.045;
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.14, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /** Mechanical grinding buzz when gears are out of ascending order */
  playGrind(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(112, now);
    osc1.frequency.linearRampToValueAtTime(84, now + 0.22);
    osc2.frequency.setValueAtTime(147, now);
    osc2.frequency.linearRampToValueAtTime(98, now + 0.22);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.setValueAtTime(2.0, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.25);
    osc2.stop(now + 0.25);
  }

  /** Gentle spring recoil on wrong rounding benchmark */
  playErrorRecoil(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.16);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /** Precision bonus / stage cleared Westminster-style chime */
  playBonusChime(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.065;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  /** Thermal drift shimmer warning */
  playThermalWarn(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.linearRampToValueAtTime(610, now + 0.3);

    lfo.frequency.setValueAtTime(18, now);
    lfoGain.gain.setValueAtTime(24, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.36);
    lfo.stop(now + 0.36);
  }

  /** Cool vent stabilization hiss + chime */
  playCoolVent(): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);

    this.playGearClick(1.45);
  }

  playUpgradeUnlock(): void {
    this.playBonusChime();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
