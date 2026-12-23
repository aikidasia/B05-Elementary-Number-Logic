import { Howl, Howler } from 'howler';

export type SfxName =
  | 'snap'
  | 'pickup'
  | 'honk'
  | 'camera'
  | 'error'
  | 'bird'
  | 'victory'
  | 'click';

class DerbyAudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private unlocked = false;
  private muted = false;

  public init(initialMuted = false): void {
    this.muted = initialMuted;
    Howler.mute(this.muted);

    if (!this.bgm) {
      this.bgm = new Howl({
        src: ['assets/audio/derby_theme.mp3'],
        loop: true,
        volume: 0.34,
        preload: true,
      });
    }

    const sfxMap: Record<SfxName, { src: string; vol: number }> = {
      snap: { src: 'assets/audio/sfx_snap.wav', vol: 0.58 },
      pickup: { src: 'assets/audio/sfx_pickup.wav', vol: 0.45 },
      honk: { src: 'assets/audio/sfx_honk.wav', vol: 0.48 },
      camera: { src: 'assets/audio/sfx_camera.wav', vol: 0.65 },
      error: { src: 'assets/audio/sfx_error.wav', vol: 0.55 },
      bird: { src: 'assets/audio/sfx_bird.wav', vol: 0.62 },
      victory: { src: 'assets/audio/sfx_victory.wav', vol: 0.72 },
      click: { src: 'assets/audio/sfx_click.wav', vol: 0.42 },
    };

    (Object.keys(sfxMap) as SfxName[]).forEach((key) => {
      if (!this.sfx[key]) {
        this.sfx[key] = new Howl({
          src: [sfxMap[key].src],
          volume: sfxMap[key].vol,
          preload: true,
        });
      }
    });
  }

  public unlockAndStartMusic(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(name: SfxName, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx[name];
    if (!sound) return;
    const id = sound.play();
    if (rate !== 1.0) {
      sound.rate(rate, id);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}

export const derbyAudio = new DerbyAudioManager();
