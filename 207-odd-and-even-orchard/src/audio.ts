import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'pop'
  | 'pair'
  | 'chute_good'
  | 'jam_clang'
  | 'tap_gear'
  | 'squirrel_squeak'
  | 'vip_bell'
  | 'upgrade_chime'
  | 'frost_crack';

class OrchardAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'odd_even_orchard_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/orchard_bgm.mp3',
      click: 'assets/audio/click.wav',
      pop: 'assets/audio/pop.wav',
      pair: 'assets/audio/pair.wav',
      chute_good: 'assets/audio/chute_good.wav',
      jam_clang: 'assets/audio/jam_clang.wav',
      tap_gear: 'assets/audio/tap_gear.wav',
      squirrel_squeak: 'assets/audio/squirrel_squeak.wav',
      vip_bell: 'assets/audio/vip_bell.wav',
      upgrade_chime: 'assets/audio/upgrade_chime.wav',
      frost_crack: 'assets/audio/frost_crack.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 450 });
    }
  }

  play(key: SfxKey, rate = 1, jitter = 0.05): void {
    this.manager.unlock();
    this.manager.playSfx(key, { rate, jitter });
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const orchardAudio = new OrchardAudio();
