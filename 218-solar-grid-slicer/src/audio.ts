import { Howl, Howler } from 'howler';
import { gameEvents } from './events';
import { loadSavedValue, saveValue } from './platform';

type SfxKey = 'snap' | 'slice' | 'tap' | 'success' | 'error' | 'warn';

class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private muted = false;
  private unlocked = false;
  private initialized = false;

  public init(): void {
    if (this.initialized) return;
    this.initialized = true;

    loadSavedValue('muted').then((val) => {
      if (val === '1') {
        this.muted = true;
        Howler.mute(true);
        gameEvents.emit('audio:muted', true);
      }
    });

    this.bgm = new Howl({
      src: ['assets/audio/bgm_blueprint.mp3'],
      loop: true,
      volume: 0.28,
      preload: true,
    });

    const sfxFiles: Record<SfxKey, { src: string; vol: number }> = {
      snap: { src: 'assets/audio/sfx_laser_snap.wav', vol: 0.36 },
      slice: { src: 'assets/audio/sfx_laser_slice.wav', vol: 0.52 },
      tap: { src: 'assets/audio/sfx_key_tap.wav', vol: 0.34 },
      success: { src: 'assets/audio/sfx_zap_success.wav', vol: 0.58 },
      error: { src: 'assets/audio/sfx_error_buzz.wav', vol: 0.45 },
      warn: { src: 'assets/audio/sfx_overload_warn.wav', vol: 0.32 },
    };

    (Object.keys(sfxFiles) as SfxKey[]).forEach((key) => {
      this.sfx[key] = new Howl({
        src: [sfxFiles[key].src],
        volume: sfxFiles[key].vol,
        preload: true,
      });
    });

    gameEvents.on('ui:toggle-mute', () => this.toggleMute());
  }

  public unlockAndStartMusic(): void {
    if (!this.initialized) this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          Howler.ctx.resume().catch(() => {});
        }
      } catch {
        // ignore audio context restrictions in headless environments
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      try {
        this.bgm.play();
      } catch {
        // ignore autoplay rejections
      }
    }
  }

  public playSfx(key: SfxKey): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx[key];
    if (sound) {
      try {
        sound.play();
      } catch {
        // ignore
      }
    }
  }

  public toggleMute(): void {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    saveValue('muted', this.muted ? '1' : '0');
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      try {
        this.bgm.play();
      } catch {
        // ignore
      }
    }
    gameEvents.emit('audio:muted', this.muted);
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const audioManager = new AudioManager();
