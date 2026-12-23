import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_spaceport.mp3',
  thrusterUp: 'assets/audio/sfx_thruster_up.wav',
  thrusterDown: 'assets/audio/sfx_thruster_down.wav',
  tileSlide: 'assets/audio/sfx_tile_slide.wav',
  zeroChime: 'assets/audio/sfx_zero_chime.wav',
  dockLock: 'assets/audio/sfx_dock_lock.wav',
  overshoot: 'assets/audio/sfx_overshoot.wav',
  uiClick: 'assets/audio/sfx_ui_click.wav',
};

export class SoundManager {
  private audio: AudioManager;
  private loading = false;
  private ready = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'cosmic_place_shifter_mute',
      defaultSfxMinGapMs: 40,
    });
  }

  async unlockAndStart(): Promise<void> {
    try {
      await this.audio.unlock();
      if (!this.loading) {
        this.loading = true;
        await this.audio.load(TRACKS);
        this.ready = true;
      }
      if (this.ready && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Ignore audio errors in headless or restricted environments
    }
  }

  playThruster(direction: 'up' | 'down'): void {
    if (!this.ready) return;
    this.audio.playSfx(direction === 'up' ? 'thrusterUp' : 'thrusterDown', {
      volume: 0.7,
      jitter: 0.04,
    });
  }

  playTileSlide(): void {
    if (!this.ready) return;
    this.audio.playSfx('tileSlide', { volume: 0.55, jitter: 0.05 });
  }

  playZeroChime(): void {
    if (!this.ready) return;
    this.audio.playSfx('zeroChime', { volume: 0.6, jitter: 0.03 });
  }

  playDockLock(): void {
    if (!this.ready) return;
    this.audio.playSfx('dockLock', { volume: 0.85 });
  }

  playOvershoot(): void {
    if (!this.ready) return;
    this.audio.playSfx('overshoot', { volume: 0.75 });
  }

  playClick(): void {
    if (!this.ready) return;
    this.audio.playSfx('uiClick', { volume: 0.5 });
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
