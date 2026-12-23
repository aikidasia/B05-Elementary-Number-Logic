import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/circus_bgm.mp3',
  creak: 'assets/audio/sfx_creak.wav',
  bear_hop: 'assets/audio/sfx_bear_hop.wav',
  bear_remove: 'assets/audio/sfx_bear_remove.wav',
  wedge_lock: 'assets/audio/sfx_wedge_lock.wav',
  fanfare: 'assets/audio/sfx_fanfare.wav',
  tumble: 'assets/audio/sfx_tumble.wav',
  boing: 'assets/audio/sfx_boing.wav',
  dove_coo: 'assets/audio/sfx_dove_coo.wav',
  click: 'assets/audio/sfx_click.wav',
  ticket: 'assets/audio/sfx_ticket.wav',
};

class CircusAudio {
  private mgr: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'balance_beam_bears_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public unlockAndStartBgm(): void {
    void this.mgr.unlock();
    if (!this.loaded && !this.loadingPromise) {
      this.loadingPromise = this.mgr.load(TRACKS).then(() => {
        this.loaded = true;
        if (!this.bgmStarted && !this.mgr.isMuted()) {
          this.bgmStarted = true;
          this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
        }
      });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
    }
  }

  public preload(): void {
    if (!this.loaded && !this.loadingPromise) {
      this.loadingPromise = this.mgr.load(TRACKS).then(() => {
        this.loaded = true;
      });
    }
  }

  public playSfx(key: keyof typeof TRACKS, volume = 0.8, jitter = 0.06): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, { volume, jitter });
  }

  public toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    if (!muted && this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const circusAudio = new CircusAudio();
