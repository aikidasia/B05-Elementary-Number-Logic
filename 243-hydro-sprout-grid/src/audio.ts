import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GreenhouseAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'hydro-sprout-grid-muted',
      defaultSfxMinGapMs: 40
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/greenhouse_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      herb: 'assets/audio/sfx_herb.wav',
      water: 'assets/audio/sfx_water.wav',
      sprinkler: 'assets/audio/sfx_sprinkler.wav',
      success: 'assets/audio/sfx_success.wav',
      error: 'assets/audio/sfx_error.wav'
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.manager.playSfx('click', { volume: 0.65, jitter: 0.08 });
  }

  playHerb(): void {
    this.manager.playSfx('herb', { volume: 0.7, jitter: 0.1 });
  }

  playWater(): void {
    this.manager.playSfx('water', { volume: 0.7, jitter: 0.1 });
  }

  playSprinkler(): void {
    this.manager.playSfx('sprinkler', { volume: 0.75 });
  }

  playSuccess(): void {
    this.manager.playSfx('success', { volume: 0.8 });
  }

  playError(): void {
    this.manager.playSfx('error', { volume: 0.65 });
  }

  toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
