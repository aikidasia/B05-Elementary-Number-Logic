import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'chunk'
  | 'undo'
  | 'stage_ready'
  | 'wrong'
  | 'launch'
  | 'success'
  | 'mist';

export class ExpeditionAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'summit_transport_ledger_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/alpine_theme.mp3',
      click: 'assets/audio/click.wav',
      chunk: 'assets/audio/chunk.wav',
      undo: 'assets/audio/undo.wav',
      stage_ready: 'assets/audio/stage_ready.wav',
      wrong: 'assets/audio/wrong.wav',
      launch: 'assets/audio/launch.wav',
      success: 'assets/audio/success.wav',
      mist: 'assets/audio/mist.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  play(key: SfxKey, rate = 1.0): void {
    this.audio.playSfx(key, { rate, jitter: 0.04 });
  }

  toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next && this.bgmStarted) {
      this.audio.playBgm('bgm', { loop: true, fadeMs: 250 });
    }
    return next;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
