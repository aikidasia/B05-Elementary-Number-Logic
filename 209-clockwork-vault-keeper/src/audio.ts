import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'place'
  | 'bundle'
  | 'break'
  | 'steam'
  | 'boing'
  | 'unlock'
  | 'fireworks';

export class VaultAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'clockwork_vault_keeper_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_clockwork.mp3',
      click: 'assets/audio/sfx_click.wav',
      place: 'assets/audio/sfx_place.wav',
      bundle: 'assets/audio/sfx_bundle.wav',
      break: 'assets/audio/sfx_break.wav',
      steam: 'assets/audio/sfx_steam.wav',
      boing: 'assets/audio/sfx_boing.wav',
      unlock: 'assets/audio/sfx_unlock.wav',
      fireworks: 'assets/audio/sfx_fireworks.wav',
    });
    this.loaded = true;
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.75,
      rate: opts?.rate ?? 1.0,
      jitter: opts?.jitter ?? 0.04,
    });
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
