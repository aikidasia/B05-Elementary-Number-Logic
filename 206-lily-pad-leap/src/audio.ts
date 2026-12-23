import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/pond_bgm.mp3',
  hop: 'assets/audio/hop.wav',
  splash: 'assets/audio/splash.wav',
  chime_correct: 'assets/audio/chime_correct.wav',
  chime_chain: 'assets/audio/chime_chain.wav',
  blossom: 'assets/audio/blossom.wav',
  sink_warn: 'assets/audio/sink_warn.wav',
  bubble_pop: 'assets/audio/bubble_pop.wav',
  interval_switch: 'assets/audio/interval_switch.wav',
  stage_clear: 'assets/audio/stage_clear.wav',
};

export class PondAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'lily_pad_leap_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    await this.manager.load(TRACKS);
    this.loaded = true;
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
    }
  }

  ensureBgm(): void {
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 400 });
    }
  }

  playHop(boostTier = 0): void {
    this.manager.playSfx('hop', {
      volume: 0.65,
      rate: 1 + boostTier * 0.08,
      jitter: 0.04,
    });
  }

  playSplash(): void {
    this.manager.playSfx('splash', { volume: 0.78, jitter: 0.05 });
  }

  playCorrect(chain: number): void {
    const rate = Math.min(1.65, 0.96 + Math.max(0, chain - 1) * 0.085);
    if (chain >= 2) {
      this.manager.playSfx('chime_chain', { volume: 0.72, rate });
    } else {
      this.manager.playSfx('chime_correct', { volume: 0.72, rate });
    }
  }

  playBlossom(): void {
    this.manager.playSfx('blossom', { volume: 0.78, jitter: 0.05 });
  }

  playSinkWarn(): void {
    this.manager.playSfx('sink_warn', { volume: 0.75 });
  }

  playBubblePop(): void {
    this.manager.playSfx('bubble_pop', { volume: 0.72, jitter: 0.08 });
  }

  playIntervalSwitch(): void {
    this.manager.playSfx('interval_switch', { volume: 0.68 });
  }

  playStageClear(): void {
    this.manager.playSfx('stage_clear', { volume: 0.8 });
  }

  toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const pondAudio = new PondAudio();
