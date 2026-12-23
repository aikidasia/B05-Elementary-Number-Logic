import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.34,
  sfxVolume: 0.72,
  muteStorageKey: 'arithmetic_mill_muted',
  defaultSfxMinGapMs: 40,
});

let loaded = false;
let bgmStarted = false;

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/bgm_woodland_mill.mp3',
    drop: 'assets/audio/sfx_drop.wav',
    gearSnap: 'assets/audio/sfx_gear_snap.wav',
    gearTick: 'assets/audio/sfx_gear_tick.wav',
    stamp: 'assets/audio/sfx_stamp.wav',
    smoke: 'assets/audio/sfx_smoke.wav',
    gateOpen: 'assets/audio/sfx_gate_open.wav',
    click: 'assets/audio/sfx_click.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, fadeMs: 600 });
  }
}

export function playDrop(): void {
  audio.playSfx('drop', { volume: 0.8, jitter: 0.08 });
}

export function playGearSnap(): void {
  audio.playSfx('gearSnap', { volume: 0.85, jitter: 0.06 });
}

export function playGearTick(): void {
  audio.playSfx('gearTick', { volume: 0.55, jitter: 0.1, minGapMs: 70 });
}

export function playStamp(): void {
  audio.playSfx('stamp', { volume: 0.85, jitter: 0.05 });
}

export function playSmoke(): void {
  audio.playSfx('smoke', { volume: 0.85 });
}

export function playGateOpen(): void {
  audio.playSfx('gateOpen', { volume: 0.92 });
}

export function playClick(): void {
  audio.playSfx('click', { volume: 0.65, jitter: 0.06 });
}

export function toggleMute(): boolean {
  audio.unlock();
  return audio.toggleMute();
}

export function setMuted(muted: boolean): void {
  audio.setMuted(muted);
}

export function isMuted(): boolean {
  return audio.isMuted();
}
