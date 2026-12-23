import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'gate_flip'
  | 'scanner'
  | 'stamp'
  | 'bounce'
  | 'crosswind'
  | 'boost'
  | 'wave_clear'
  | 'gameover';

export class AirfieldAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'skyline_geometry_airfield_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_airfield.mp3',
      gate_flip: 'assets/audio/sfx_gate_flip.wav',
      scanner: 'assets/audio/sfx_scanner.wav',
      stamp: 'assets/audio/sfx_stamp.wav',
      bounce: 'assets/audio/sfx_bounce.wav',
      crosswind: 'assets/audio/sfx_crosswind.wav',
      boost: 'assets/audio/sfx_boost.wav',
      wave_clear: 'assets/audio/sfx_wave_clear.wav',
      gameover: 'assets/audio/sfx_gameover.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
