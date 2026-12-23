import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/workshop_bgm.mp3',
  snap: 'assets/audio/rail_snap.wav',
  annex: 'assets/audio/annex_zero.wav',
  click: 'assets/audio/ui_click.wav',
  laser: 'assets/audio/laser_weld.wav',
  success: 'assets/audio/success_chime.wav',
  buckle: 'assets/audio/buckle_fail.wav',
  rumble: 'assets/audio/truck_rumble.wav',
  alert: 'assets/audio/hazard_alert.wav',
};

export class WorkshopAudio {
  private mgr: AudioManager;
  private loaded = false;
  private loadPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'precision_bridge_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    await this.mgr.unlock();
    if (!this.loaded) {
      if (!this.loadPromise) {
        this.loadPromise = this.mgr.load(TRACKS).then(() => {
          this.loaded = true;
        });
      }
      await this.loadPromise;
    }
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  private safePlay(key: string, opts?: { volume?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, opts);
  }

  public playSnap(): void {
    this.safePlay('snap', { volume: 0.78, jitter: 0.05 });
  }

  public playAnnex(): void {
    this.safePlay('annex', { volume: 0.72, jitter: 0.04 });
  }

  public playClick(): void {
    this.safePlay('click', { volume: 0.52, jitter: 0.05 });
  }

  public playLaserWeld(): void {
    this.safePlay('laser', { volume: 0.8 });
  }

  public playSuccess(): void {
    this.safePlay('success', { volume: 0.82 });
  }

  public playBuckle(): void {
    this.safePlay('buckle', { volume: 0.85 });
  }

  public playTruckRumble(): void {
    this.safePlay('rumble', { volume: 0.65 });
  }

  public playHazardAlert(): void {
    this.safePlay('alert', { volume: 0.6 });
  }
}
