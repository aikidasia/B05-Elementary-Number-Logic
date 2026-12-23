import { CHAMBERS } from './levels';
import { classifyAngle, formatAngleClass } from './geometry';
import { ChamberConfig } from './types';

export interface UICallbacks {
  onStart: () => void;
  onStepAngle: (delta: number) => void;
  onFire: () => void;
  onReset: () => void;
  onSelectChamber: (index: number) => void;
  onNextChamber: () => void;
  onReplayChamber: () => void;
  onToggleMute: () => void;
}

export class ObservatoryUI {
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private chamberTitle = document.getElementById('hud-chamber-title')!;
  private chamberGoal = document.getElementById('hud-chamber-goal')!;
  private angleDegEl = document.getElementById('angle-deg')!;
  private angleClassEl = document.getElementById('angle-class')!;
  private hintToast = document.getElementById('hint-toast')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private winModal = document.getElementById('win-modal')!;
  private winEyebrow = document.getElementById('win-eyebrow')!;
  private winTitle = document.getElementById('win-title')!;
  private winSummary = document.getElementById('win-summary')!;
  private btnNext = document.getElementById('btn-next') as HTMLButtonElement;
  private levelsModal = document.getElementById('levels-modal')!;
  private levelGrid = document.getElementById('level-grid')!;

  private toastTimer: number | null = null;
  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    document.getElementById('btn-minus-5')!.addEventListener('click', () => this.callbacks.onStepAngle(-5));
    document.getElementById('btn-minus-1')!.addEventListener('click', () => this.callbacks.onStepAngle(-1));
    document.getElementById('btn-plus-1')!.addEventListener('click', () => this.callbacks.onStepAngle(1));
    document.getElementById('btn-plus-5')!.addEventListener('click', () => this.callbacks.onStepAngle(5));
    document.getElementById('btn-fire')!.addEventListener('click', () => this.callbacks.onFire());
    document.getElementById('btn-reset')!.addEventListener('click', () => this.callbacks.onReset());
    document.getElementById('btn-replay')!.addEventListener('click', () => {
      this.hideWinModal();
      this.callbacks.onReplayChamber();
    });
    this.btnNext.addEventListener('click', () => {
      this.hideWinModal();
      this.callbacks.onNextChamber();
    });
    document.getElementById('btn-chambers')!.addEventListener('click', () => {
      this.levelsModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-levels')!.addEventListener('click', () => {
      this.levelsModal.classList.add('hidden');
    });
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
  }

  public setReady(): void {
    this.btnStart.disabled = false;
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.hideWinModal();
    this.levelsModal.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  public updateChamberInfo(chamber: ChamberConfig, completed: Set<number>): void {
    this.chamberTitle.textContent = `Chamber ${chamber.roman}: ${chamber.name}`;
    this.chamberGoal.textContent = chamber.goalText;
    this.rebuildLevelGrid(chamber.index, completed);
  }

  public updateAngleReadout(angleDeg: number): void {
    const rounded = Math.round(angleDeg);
    const cls = classifyAngle(rounded);
    this.angleDegEl.textContent = `${rounded}°`;
    this.angleClassEl.textContent = formatAngleClass(cls);
    this.angleClassEl.className = `angle-class-tag ${cls}`;
  }

  public updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public showHint(message: string, durationMs = 3600): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.hintToast.textContent = message;
    this.hintToast.classList.add('visible');
    this.toastTimer = window.setTimeout(() => {
      this.hintToast.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  public clearHint(): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.hintToast.classList.remove('visible');
  }

  public showWinModal(chamber: ChamberConfig, isFinal: boolean): void {
    this.winEyebrow.textContent = isFinal ? 'Observatory Mastered' : 'Crystal Awakened';
    this.winTitle.textContent = isFinal ? 'All Chambers Complete!' : `Chamber ${chamber.roman} Cleared!`;
    this.winSummary.textContent = chamber.winText;
    this.btnNext.textContent = isFinal ? 'Play From Chamber I' : 'Next Chamber';
    this.winModal.classList.remove('hidden');
  }

  public hideWinModal(): void {
    this.winModal.classList.add('hidden');
  }

  private rebuildLevelGrid(activeIndex: number, completed: Set<number>): void {
    this.levelGrid.innerHTML = '';
    for (const c of CHAMBERS) {
      const btn = document.createElement('button');
      btn.className = 'level-btn';
      if (c.index === activeIndex) btn.classList.add('active');
      if (completed.has(c.index)) btn.classList.add('completed');

      const head = document.createElement('div');
      head.className = 'level-btn-head';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = `${c.roman}. ${c.name}`;
      const statusSpan = document.createElement('span');
      statusSpan.textContent = completed.has(c.index) ? '★' : '';
      statusSpan.style.color = '#38d39f';
      head.appendChild(titleSpan);
      head.appendChild(statusSpan);

      const skill = document.createElement('div');
      skill.className = 'level-btn-skill';
      skill.textContent = c.skillBadge;

      btn.appendChild(head);
      btn.appendChild(skill);

      btn.addEventListener('click', () => {
        this.levelsModal.classList.add('hidden');
        this.hideWinModal();
        this.callbacks.onSelectChamber(c.index);
      });
      this.levelGrid.appendChild(btn);
    }
  }
}
