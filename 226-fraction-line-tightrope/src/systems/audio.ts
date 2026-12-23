import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'fraction_tightrope_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_carnival.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      pegSlide: 'assets/audio/sfx_peg_slide.wav',
      hammer: 'assets/audio/sfx_hammer.wav',
      sagBoing: 'assets/audio/sfx_sag_boing.wav',
      spotlight: 'assets/audio/sfx_spotlight.wav',
      cheer: 'assets/audio/sfx_cheer.wav',
      unlock: 'assets/audio/sfx_unlock.wav',
      click: 'assets/audio/sfx_ui_click.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playTick(rate = 1): void {
    this.mgr.playSfx('tick', { volume: 0.65, rate, minGapMs: 35 });
  }

  public playPegSlide(rate = 1): void {
    this.mgr.playSfx('pegSlide', { volume: 0.55, rate, minGapMs: 30 });
  }

  public playHammer(): void {
    this.mgr.playSfx('hammer', { volume: 0.85 });
  }

  public playSagBoing(): void {
    this.mgr.playSfx('sagBoing', { volume: 0.85 });
  }

  public playSpotlight(): void {
    this.mgr.playSfx('spotlight', { volume: 0.78 });
  }

  public playCheer(): void {
    this.mgr.playSfx('cheer', { volume: 0.8 });
  }

  public playUnlock(): void {
    this.mgr.playSfx('unlock', { volume: 0.85 });
  }

  public playClick(): void {
    this.mgr.playSfx('click', { volume: 0.5 });
  }

  public toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
