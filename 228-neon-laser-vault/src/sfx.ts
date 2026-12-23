import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

class VaultAudioController {
  public readonly manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'neon_laser_vault_muted',
    });
  }

  public async preloadBgm(): Promise<void> {
    if (this.bgmLoaded) return;
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/bgm_vault.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmStarted) return;
    if (this.bgmLoaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    } else {
      void this.preloadBgm().then(() => {
        if (this.bgmLoaded && !this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
        }
      });
    }
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  public playStep(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  public playValidMultiple(isCommon: boolean): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const notes = isCommon ? [523.25, 659.25, 783.99, 1046.5] : [440, 659.25];
    notes.forEach((freq, idx) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = isCommon ? 'sine' : 'triangle';
      const t = now + idx * 0.035;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(isCommon ? 0.16 : 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playEmitterToggle(active: boolean, freq: number): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const base = 240 + freq * 36;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(active ? base * 0.75 : base * 1.15, now);
    osc.frequency.exponentialRampToValueAtTime(active ? base * 1.35 : base * 0.65, now + 0.11);

    const filter = a.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(filter).connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playAlarm(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.16;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.linearRampToValueAtTime(340, t + 0.14);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.155);
    }
  }

  public playDroneBuzz(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.12);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playGadget(kind: 'jammer' | 'prism' | 'scanner'): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    if (kind === 'jammer') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.34);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    } else if (kind === 'prism') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.22);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    }
    osc.connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playJewelCollect(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, i) => {
      const t = now + i * 0.055;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  public playVaultClear(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      const t = now + i * 0.075;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain).connect(a.out);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playFloorShift(): void {
    const a = this.getCtx();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.4);
    const filter = a.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(filter).connect(gain).connect(a.out);
    osc.start(now);
    osc.stop(now + 0.44);
  }
}

export const vaultAudio = new VaultAudioController();
