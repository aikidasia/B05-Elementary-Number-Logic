import type { BalancePoleDef, LevelDef, RoundPhase } from '../types';
import { CAMPAIGN_LEVELS } from '../data/levels';

export interface HudCallbacks {
  onStart: () => void;
  onDecPart: () => void;
  onIncPart: () => void;
  onDecPeg: () => void;
  onIncPeg: () => void;
  onWalk: () => void;
  onCyclePole: () => void;
  onToggleMute: () => void;
  onModalContinue: () => void;
}

export class HudController {
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private uiRoot: HTMLElement;
  private levelEl: HTMLElement;
  private scoreEl: HTMLElement;
  private streakEl: HTMLElement;
  private spanTagEl: HTMLElement;
  private promptEl: HTMLElement;
  private targetNumEl: HTMLElement;
  private targetDenEl: HTMLElement;
  private poleBtn: HTMLButtonElement;
  private poleSwatchEl: HTMLElement;
  private poleNameEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private feedbackEl: HTMLElement;
  private partDecBtn: HTMLButtonElement;
  private partIncBtn: HTMLButtonElement;
  private partValEl: HTMLElement;
  private pegDecBtn: HTMLButtonElement;
  private pegIncBtn: HTMLButtonElement;
  private pegValEl: HTMLElement;
  private pegHintEl: HTMLElement;
  private walkBtn: HTMLButtonElement;
  private modalOverlay: HTMLElement;
  private modalKicker: HTMLElement;
  private modalTitle: HTMLElement;
  private modalPoleBar: HTMLElement;
  private modalBody: HTMLElement;
  private modalBtn: HTMLButtonElement;

  private toastTimeout: number | null = null;

  constructor(callbacks: HudCallbacks) {
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.uiRoot = document.getElementById('ui-root')!;
    this.levelEl = document.getElementById('hud-level')!;
    this.scoreEl = document.getElementById('hud-score')!;
    this.streakEl = document.getElementById('hud-streak')!;
    this.spanTagEl = document.getElementById('hud-span-tag')!;
    this.promptEl = document.getElementById('hud-prompt')!;
    this.targetNumEl = document.getElementById('hud-target-num')!;
    this.targetDenEl = document.getElementById('hud-target-den')!;
    this.poleBtn = document.getElementById('pole-btn') as HTMLButtonElement;
    this.poleSwatchEl = document.getElementById('pole-swatch')!;
    this.poleNameEl = document.getElementById('pole-name')!;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
    this.feedbackEl = document.getElementById('feedback-toast')!;
    this.partDecBtn = document.getElementById('part-dec') as HTMLButtonElement;
    this.partIncBtn = document.getElementById('part-inc') as HTMLButtonElement;
    this.partValEl = document.getElementById('part-val')!;
    this.pegDecBtn = document.getElementById('peg-dec') as HTMLButtonElement;
    this.pegIncBtn = document.getElementById('peg-inc') as HTMLButtonElement;
    this.pegValEl = document.getElementById('peg-val')!;
    this.pegHintEl = document.getElementById('peg-hint')!;
    this.walkBtn = document.getElementById('walk-btn') as HTMLButtonElement;
    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.modalKicker = document.getElementById('modal-kicker')!;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalPoleBar = document.getElementById('modal-pole-bar')!;
    this.modalBody = document.getElementById('modal-body')!;
    this.modalBtn = document.getElementById('modal-btn') as HTMLButtonElement;

    // Device-aware hint
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    this.pegHintEl.textContent = isTouch ? 'Tap ticks or drag peg' : 'Drag peg or arrow keys';

    // Keep start button enabled once ready
    this.startBtn.addEventListener('click', () => callbacks.onStart());
    this.partDecBtn.addEventListener('click', () => callbacks.onDecPart());
    this.partIncBtn.addEventListener('click', () => callbacks.onIncPart());
    this.pegDecBtn.addEventListener('click', () => callbacks.onDecPeg());
    this.pegIncBtn.addEventListener('click', () => callbacks.onIncPeg());
    this.walkBtn.addEventListener('click', () => callbacks.onWalk());
    this.poleBtn.addEventListener('click', () => callbacks.onCyclePole());
    this.muteBtn.addEventListener('click', () => callbacks.onToggleMute());
    this.modalBtn.addEventListener('click', () => callbacks.onModalContinue());
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
    this.modalOverlay.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
  }

  public updateStats(
    levelIndex: number,
    levelDef: LevelDef,
    score: number,
    streak: number,
    partitionsPerWhole: number,
    pegTick: number,
    phase: RoundPhase,
  ): void {
    const roundNum = levelIndex + 1;
    this.levelEl.textContent =
      roundNum <= CAMPAIGN_LEVELS.length ? `${roundNum} / ${CAMPAIGN_LEVELS.length}` : `Encore ${roundNum}`;
    this.scoreEl.textContent = String(score);
    this.streakEl.textContent = streak > 0 ? `${streak}x` : '0';

    this.spanTagEl.textContent = levelDef.actTitle;
    this.promptEl.textContent =
      levelDef.maxWhole === 2
        ? 'Split each whole & lock peg at'
        : 'Split 0–1 & lock peg at';
    this.targetNumEl.textContent = String(levelDef.numerator);
    this.targetDenEl.textContent = String(levelDef.denominator);

    this.partValEl.textContent = String(partitionsPerWhole);
    this.pegValEl.textContent = `${pegTick}/${partitionsPerWhole}`;

    const locked = phase !== 'setup';
    const maxTick = levelDef.maxWhole * partitionsPerWhole;
    this.partDecBtn.disabled = locked || partitionsPerWhole <= 1;
    this.partIncBtn.disabled = locked || partitionsPerWhole >= 8;
    this.pegDecBtn.disabled = locked || pegTick <= 0;
    this.pegIncBtn.disabled = locked || pegTick >= maxTick;
    this.walkBtn.disabled = locked;
    this.walkBtn.textContent = locked ? 'On the Wire...' : 'Hammer & Walk!';
  }

  public updatePole(pole: BalancePoleDef, unlockedCount: number): void {
    this.poleSwatchEl.style.background = pole.swatchHex;
    this.poleNameEl.textContent = unlockedCount > 1 ? `${pole.name} (${unlockedCount})` : pole.name;
  }

  public updateMute(muted: boolean): void {
    this.muteBtn.textContent = muted ? 'Muted' : 'Sound On';
  }

  public showToast(message: string, kind: 'info' | 'error' | 'success', durationMs = 4200): void {
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
    this.feedbackEl.textContent = message;
    this.feedbackEl.classList.remove('hidden', 'toast-info', 'toast-error', 'toast-success');
    this.feedbackEl.classList.add(`toast-${kind}`);
    if (durationMs > 0) {
      this.toastTimeout = window.setTimeout(() => {
        this.feedbackEl.classList.add('hidden');
        this.toastTimeout = null;
      }, durationMs);
    }
  }

  public hideToast(): void {
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
    this.feedbackEl.classList.add('hidden');
  }

  public showPoleUnlockModal(pole: BalancePoleDef, isGrandFinale: boolean): void {
    this.modalKicker.textContent = isGrandFinale
      ? 'Grand Finale Complete!'
      : 'New Trick Balance Pole Unlocked!';
    this.modalTitle.textContent = pole.name;
    this.modalPoleBar.style.background = pole.cssGradient;
    this.modalPoleBar.style.color = pole.swatchHex;
    this.modalPoleBar.classList.remove('hidden');
    this.modalBody.textContent = isGrandFinale
      ? `${pole.description} You conquered fractions on 0–1 and beyond 1! Keep playing Encore Rounds to push your high score!`
      : `${pole.description} Equipped automatically — tap the pole button anytime to switch styles.`;
    this.modalBtn.textContent = isGrandFinale ? 'Play Encore Round' : 'Next Round';
    this.modalOverlay.classList.remove('hidden');
  }

  public hideModal(): void {
    this.modalOverlay.classList.add('hidden');
  }

  public isModalOpen(): boolean {
    return !this.modalOverlay.classList.contains('hidden');
  }
}
