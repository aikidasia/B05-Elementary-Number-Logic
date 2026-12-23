import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/sawmill_bgm.mp3',
  saw_whir: 'assets/audio/saw_whir.wav',
  wood_split: 'assets/audio/wood_split.wav',
  prime_chime: 'assets/audio/prime_chime.wav',
  jam_clank: 'assets/audio/jam_clank.wav',
  steam_hiss: 'assets/audio/steam_hiss.wav',
  log_pickup: 'assets/audio/log_pickup.wav',
  log_drop: 'assets/audio/log_drop.wav',
  tree_complete: 'assets/audio/tree_complete.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

class SawmillAudio {
  private mgr: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.85,
      muteStorageKey: 'timber_prime_sawmill_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public unlockAndStart(): void {
    this.mgr.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.mgr
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Graceful fallback if audio unavailable
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
  }

  public playSawWhir(): void {
    this.mgr.playSfx('saw_whir', { volume: 0.65, jitter: 0.05 });
  }

  public playWoodSplit(): void {
    this.mgr.playSfx('wood_split', { volume: 0.9, jitter: 0.08 });
  }

  public playPrimeChime(comboStep = 0): void {
    const rate = Math.min(1.35, 1 + comboStep * 0.06);
    this.mgr.playSfx('prime_chime', { volume: 0.85, rate });
  }

  public playJamClank(): void {
    this.mgr.playSfx('jam_clank', { volume: 0.9, jitter: 0.04 });
  }

  public playSteamHiss(): void {
    this.mgr.playSfx('steam_hiss', { volume: 0.82, jitter: 0.05 });
  }

  public playPickup(): void {
    this.mgr.playSfx('log_pickup', { volume: 0.65, jitter: 0.08 });
  }

  public playDrop(): void {
    this.mgr.playSfx('log_drop', { volume: 0.72, jitter: 0.06 });
  }

  public playTreeComplete(): void {
    this.mgr.playSfx('tree_complete', { volume: 0.9 });
  }

  public playClick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.55, jitter: 0.05 });
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const sawmillAudio = new SawmillAudio();
