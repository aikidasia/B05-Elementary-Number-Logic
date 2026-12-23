import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_clockwork.mp3',
  gear_pickup: 'assets/audio/gear_pickup.wav',
  gear_clink: 'assets/audio/gear_clink.wav',
  belt_snap: 'assets/audio/belt_snap.wav',
  friction_grind: 'assets/audio/friction_grind.wav',
  warning_bell: 'assets/audio/warning_bell.wav',
  chime_1: 'assets/audio/chime_note_1.wav',
  chime_2: 'assets/audio/chime_note_2.wav',
  chime_3: 'assets/audio/chime_note_3.wav',
  chime_4: 'assets/audio/chime_note_4.wav',
  chime_5: 'assets/audio/chime_note_5.wav',
  victory: 'assets/audio/victory_fanfare.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'clockwork_fact_families_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Audio loading failures should never block gameplay
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const next = this.audio.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  playUiClick(): void {
    this.audio.playSfx('ui_click', { volume: 0.55, jitter: 0.04 });
  }

  playGearPickup(): void {
    this.audio.playSfx('gear_pickup', { volume: 0.6, jitter: 0.05 });
  }

  playGearClink(): void {
    this.audio.playSfx('gear_clink', { volume: 0.7, jitter: 0.04 });
  }

  playBeltSnap(): void {
    this.audio.playSfx('belt_snap', { volume: 0.65, jitter: 0.03 });
  }

  playFrictionWarning(): void {
    this.audio.playSfx('friction_grind', { volume: 0.68, jitter: 0.02 });
    this.audio.playSfx('warning_bell', { volume: 0.75, minGapMs: 120 });
  }

  playChimeStep(stepIndex: number): void {
    const clamped = Math.max(1, Math.min(5, stepIndex));
    this.audio.playSfx(`chime_${clamped}`, { volume: 0.78 });
  }

  playVictoryFanfare(): void {
    this.audio.playSfx('victory', { volume: 0.85 });
  }
}

export const soundManager = new SoundManager();
