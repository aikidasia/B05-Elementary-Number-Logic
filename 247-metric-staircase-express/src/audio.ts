import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'shift_mul'
  | 'shift_div'
  | 'pickup'
  | 'clear'
  | 'bounce'
  | 'glitch'
  | 'resync'
  | 'powerup'
  | 'click';

class StationAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'metric_staircase_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_station.mp3',
      shift_mul: 'assets/audio/sfx_shift_mul.wav',
      shift_div: 'assets/audio/sfx_shift_div.wav',
      pickup: 'assets/audio/sfx_pickup.wav',
      clear: 'assets/audio/sfx_clear.wav',
      bounce: 'assets/audio/sfx_bounce.wav',
      glitch: 'assets/audio/sfx_glitch.wav',
      resync: 'assets/audio/sfx_resync.wav',
      powerup: 'assets/audio/sfx_powerup.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: SfxKey, rate = 1): void {
    this.mgr.playSfx(key, { rate, jitter: 0.03 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const stationAudio = new StationAudio();
