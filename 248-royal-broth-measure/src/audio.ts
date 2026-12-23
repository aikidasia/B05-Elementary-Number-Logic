import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/medieval_kitchen_bgm.mp3',
  pour: 'assets/audio/pour_liquid.wav',
  clink: 'assets/audio/clink_copper.wav',
  sizzle: 'assets/audio/sizzle_spill.wav',
  chime: 'assets/audio/etching_chime.wav',
  fanfare: 'assets/audio/taster_fanfare.wav',
  grumble: 'assets/audio/chef_grumble.wav',
  click: 'assets/audio/ui_click.wav',
  empty: 'assets/audio/empty_splash.wav',
};

export class KitchenAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'royal_broth_measure_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager
          .load(TRACKS)
          .then(() => {
            this.loaded = true;
          })
          .catch(() => {
            this.loaded = true;
          });
      }
      await this.loadingPromise;
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public preload(): void {
    if (!this.loadingPromise) {
      this.loadingPromise = this.manager
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
        })
        .catch(() => {
          this.loaded = true;
        });
    }
  }

  public playPour(): void {
    this.manager.playSfx('pour', { volume: 0.75, jitter: 0.08 });
  }

  public playClink(): void {
    this.manager.playSfx('clink', { volume: 0.55, jitter: 0.1 });
  }

  public playSizzle(): void {
    this.manager.playSfx('sizzle', { volume: 0.85, jitter: 0.05 });
  }

  public playChime(): void {
    this.manager.playSfx('chime', { volume: 0.72, jitter: 0.03 });
  }

  public playFanfare(): void {
    this.manager.playSfx('fanfare', { volume: 0.8 });
  }

  public playGrumble(): void {
    this.manager.playSfx('grumble', { volume: 0.78 });
  }

  public playClick(): void {
    this.manager.playSfx('click', { volume: 0.55, jitter: 0.06 });
  }

  public playEmpty(): void {
    this.manager.playSfx('empty', { volume: 0.65, jitter: 0.08 });
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const kitchenAudio = new KitchenAudio();
