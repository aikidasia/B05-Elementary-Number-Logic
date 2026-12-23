import type { GridState, LevelDef, ScreenMode, ValidationResult } from '../types';

export interface HudActions {
  onStart: () => void;
  onReplay: () => void;
  onToggleMute: () => void;
  onAdjustGrid: (partial: Partial<GridState>, kind: 'herb' | 'water' | 'click') => void;
  onActivateSprinklers: () => void;
  onNextLevel: () => void;
}

export class HudController {
  private actions: HudActions;

  private topBar = document.getElementById('top-bar')!;
  private playLayout = document.getElementById('play-layout')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnActivate = document.getElementById('btn-activate') as HTMLButtonElement;

  private hudLevel = document.getElementById('hud-level')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStars = document.getElementById('hud-stars')!;
  private hudStreakPill = document.getElementById('hud-streak-pill')!;
  private hudStreak = document.getElementById('hud-streak')!;

  private orderHerbTitle = document.getElementById('order-herb-title')!;
  private orderPrompt = document.getElementById('order-prompt')!;
  private eqVNum = document.getElementById('eq-vnum')!;
  private eqVDen = document.getElementById('eq-vden')!;
  private eqHNum = document.getElementById('eq-hnum')!;
  private eqHDen = document.getElementById('eq-hden')!;
  private eqRNum = document.getElementById('eq-rnum')!;
  private eqRDen = document.getElementById('eq-rden')!;

  private boxVertical = document.getElementById('box-vertical')!;
  private boxHorizontal = document.getElementById('box-horizontal')!;
  private boxPredict = document.getElementById('box-predict')!;

  private readVFrac = document.getElementById('read-vfrac')!;
  private readHFrac = document.getElementById('read-hfrac')!;
  private valVNum = document.getElementById('val-vnum')!;
  private valVDen = document.getElementById('val-vden')!;
  private valHNum = document.getElementById('val-hnum')!;
  private valHDen = document.getElementById('val-hden')!;
  private valPNum = document.getElementById('val-pnum')!;
  private valPDen = document.getElementById('val-pden')!;

  private feedbackBanner = document.getElementById('feedback-banner')!;

  private vicScore = document.getElementById('vic-score')!;
  private vicStars = document.getElementById('vic-stars')!;
  private vicBest = document.getElementById('vic-best')!;

  private currentScreen: ScreenMode = 'title';
  private grid: GridState = {
    vDen: 2,
    vNum: 1,
    hDen: 2,
    hNum: 1,
    predNum: 1,
    predDen: 4
  };

  private keyHandler: (e: KeyboardEvent) => void;

  constructor(actions: HudActions) {
    this.actions = actions;
    this.bindButtons();

    this.keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') {
        this.actions.onToggleMute();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        if (this.currentScreen === 'title' && !this.btnStart.disabled) {
          e.preventDefault();
          this.actions.onStart();
        } else if (this.currentScreen === 'playing') {
          e.preventDefault();
          this.actions.onActivateSprinklers();
        } else if (this.currentScreen === 'level_complete') {
          e.preventDefault();
          this.actions.onNextLevel();
        } else if (this.currentScreen === 'gameover') {
          e.preventDefault();
          this.actions.onReplay();
        }
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  private bindButtons(): void {
    this.btnStart.addEventListener('click', () => this.actions.onStart());
    this.btnReplay.addEventListener('click', () => this.actions.onReplay());
    this.btnMute.addEventListener('click', () => this.actions.onToggleMute());

    this.btnActivate.addEventListener('click', () => {
      if (this.currentScreen === 'level_complete') {
        this.actions.onNextLevel();
      } else if (this.currentScreen === 'playing') {
        this.actions.onActivateSprinklers();
      }
    });

    // Vertical herb partition steppers
    document.getElementById('btn-vnum-dec')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ vNum: Math.max(1, this.grid.vNum - 1) }, 'herb');
    });
    document.getElementById('btn-vnum-inc')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ vNum: Math.min(this.grid.vDen, this.grid.vNum + 1) }, 'herb');
    });
    document.getElementById('btn-vden-dec')!.addEventListener('click', () => {
      const nextDen = Math.max(2, this.grid.vDen - 1);
      this.actions.onAdjustGrid({ vDen: nextDen, vNum: Math.min(this.grid.vNum, nextDen) }, 'click');
    });
    document.getElementById('btn-vden-inc')!.addEventListener('click', () => {
      const nextDen = Math.min(8, this.grid.vDen + 1);
      this.actions.onAdjustGrid({ vDen: nextDen }, 'click');
    });

    // Horizontal water partition steppers
    document.getElementById('btn-hnum-dec')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ hNum: Math.max(1, this.grid.hNum - 1) }, 'water');
    });
    document.getElementById('btn-hnum-inc')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ hNum: Math.min(this.grid.hDen, this.grid.hNum + 1) }, 'water');
    });
    document.getElementById('btn-hden-dec')!.addEventListener('click', () => {
      const nextDen = Math.max(2, this.grid.hDen - 1);
      this.actions.onAdjustGrid({ hDen: nextDen, hNum: Math.min(this.grid.hNum, nextDen) }, 'click');
    });
    document.getElementById('btn-hden-inc')!.addEventListener('click', () => {
      const nextDen = Math.min(8, this.grid.hDen + 1);
      this.actions.onAdjustGrid({ hDen: nextDen }, 'click');
    });

    // Predicted product fraction steppers
    document.getElementById('btn-pnum-dec')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ predNum: Math.max(1, this.grid.predNum - 1) }, 'click');
    });
    document.getElementById('btn-pnum-inc')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ predNum: Math.min(64, this.grid.predNum + 1) }, 'click');
    });
    document.getElementById('btn-pden-dec')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ predDen: Math.max(1, this.grid.predDen - 1) }, 'click');
    });
    document.getElementById('btn-pden-inc')!.addEventListener('click', () => {
      this.actions.onAdjustGrid({ predDen: Math.min(64, this.grid.predDen + 1) }, 'click');
    });
  }

  public setReady(): void {
    this.btnStart.disabled = false;
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
    this.btnMute.setAttribute('aria-label', muted ? 'Unmute Sound' : 'Mute Sound');
  }

  public render(params: {
    screen: ScreenMode;
    level: LevelDef;
    levelIndex: number;
    totalLevels: number;
    score: number;
    stars: number;
    streak: number;
    bestScore: number;
    grid: GridState;
    lastValidation?: ValidationResult | null;
  }): void {
    this.currentScreen = params.screen;
    this.grid = { ...params.grid };

    // Toggle major screens
    this.titleOverlay.classList.toggle('hidden', params.screen !== 'title');
    this.victoryOverlay.classList.toggle('hidden', params.screen !== 'gameover');
    const inPlay = params.screen === 'playing' || params.screen === 'level_complete';
    this.topBar.classList.toggle('hidden', !inPlay);
    this.playLayout.classList.toggle('hidden', !inPlay);

    // Top HUD stats
    this.hudLevel.textContent = `${params.levelIndex + 1} / ${params.totalLevels}`;
    this.hudScore.textContent = String(params.score);
    this.hudStars.textContent = `${params.stars} ★`;
    if (params.streak >= 2) {
      this.hudStreakPill.style.display = 'inline-flex';
      this.hudStreak.textContent = `${params.streak}×`;
    } else {
      this.hudStreakPill.style.display = 'none';
    }

    // Order card
    const lv = params.level;
    this.orderHerbTitle.textContent = `Tray #${lv.id}: ${lv.herbName}`;
    const verbText = lv.promptVerb === 'harvest' ? 'harvest' : 'water';
    this.orderPrompt.innerHTML = `Plant <strong class="herb-hl">${lv.vNum}/${lv.vDen}</strong> of the bed with ${lv.herbName}, then ${verbText} <strong class="water-hl">${lv.hNum}/${lv.hDen}</strong> of that section.`;

    this.eqVNum.textContent = String(lv.vNum);
    this.eqVDen.textContent = String(lv.vDen);
    this.eqHNum.textContent = String(lv.hNum);
    this.eqHDen.textContent = String(lv.hDen);

    if (params.screen === 'level_complete' && params.lastValidation?.ok) {
      this.eqRNum.textContent = String(params.lastValidation.expectedNum);
      this.eqRDen.textContent = String(params.lastValidation.expectedDen);
    } else {
      this.eqRNum.textContent = String(params.grid.predNum);
      this.eqRDen.textContent = String(params.grid.predDen);
    }

    // Partition & prediction readouts
    this.readVFrac.textContent = `${params.grid.vNum}/${params.grid.vDen}`;
    this.readHFrac.textContent = `${params.grid.hNum}/${params.grid.hDen}`;
    this.valVNum.textContent = String(params.grid.vNum);
    this.valVDen.textContent = String(params.grid.vDen);
    this.valHNum.textContent = String(params.grid.hNum);
    this.valHDen.textContent = String(params.grid.hDen);
    this.valPNum.textContent = String(params.grid.predNum);
    this.valPDen.textContent = String(params.grid.predDen);

    // Primary CTA button mode
    if (params.screen === 'level_complete') {
      const isLast = params.levelIndex >= params.totalLevels - 1;
      this.btnActivate.textContent = isLast ? 'View Harvest Summary' : 'Next Seed Tray →';
      this.btnActivate.classList.add('next-btn');
    } else {
      this.btnActivate.textContent = 'Activate Sprinklers';
      this.btnActivate.classList.remove('next-btn');
    }

    // Feedback & highlight state
    const val = params.lastValidation;
    this.boxVertical.classList.toggle('needs-fix', Boolean(val && !val.ok && !val.verticalOk));
    this.boxHorizontal.classList.toggle('needs-fix', Boolean(val && !val.ok && !val.horizontalOk));
    this.boxPredict.classList.toggle(
      'needs-fix',
      Boolean(val && !val.ok && val.verticalOk && val.horizontalOk && !val.productOk)
    );

    this.feedbackBanner.classList.remove('warn', 'success');
    if (val) {
      this.feedbackBanner.textContent = val.message;
      this.feedbackBanner.classList.add(val.ok ? 'success' : 'warn');
    } else {
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      this.feedbackBanner.textContent = isTouch
        ? 'Tap the raised bed or use +/− to slice & shade!'
        : 'Click/drag the raised bed or use +/− to slice & shade!';
    }

    // Victory stats
    if (params.screen === 'gameover') {
      this.vicScore.textContent = String(params.score);
      this.vicStars.textContent = `${params.stars} / ${params.totalLevels * 3}`;
      this.vicBest.textContent = String(params.bestScore);
    }
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.keyHandler);
  }
}
