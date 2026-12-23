import { ArchLevel, GameStateSnapshot } from './types';
import { ARCH_LEVELS, MAX_DENOMINATOR, MIN_DENOMINATOR, describeFractionRelation } from './levels';

export interface UICallbacks {
  onPlay: () => void;
  onAdjustNumerator: (tankIndex: number, delta: number) => void;
  onScaleTank: (tankIndex: number, op: 'mul2' | 'mul3' | 'div2' | 'div3') => void;
  onPullSluice: () => void;
  onToggleTool: (tool: 'calipers' | 'pendulum' | 'tablet') => void;
  onResetArch: () => void;
  onToggleMute: () => void;
  onSelectArch: (index: number) => void;
  onNextArch: () => void;
}

export class GameUI {
  private callbacks: UICallbacks;

  private titleOverlay: HTMLElement;
  private btnPlay: HTMLButtonElement;
  private hudArchName: HTMLElement;
  private hudArchSkill: HTMLElement;
  private hudPressure: HTMLElement;
  private hudScore: HTMLElement;
  private btnMute: HTMLButtonElement;
  private feedbackBanner: HTMLElement;
  private tankControlsRow: HTMLElement;

  private btnCalipers: HTMLButtonElement;
  private btnPendulum: HTMLButtonElement;
  private btnTablet: HTMLButtonElement;
  private btnSluice: HTMLButtonElement;

  private scribeTablet: HTMLElement;
  private scribeTabletBody: HTMLElement;

  private modalArches: HTMLElement;
  private archGrid: HTMLElement;
  private modalComplete: HTMLElement;
  private completeTitle: HTMLElement;
  private completeStars: HTMLElement;
  private completeDesc: HTMLElement;
  private btnCompleteNext: HTMLButtonElement;
  private modalGameover: HTMLElement;

  private feedbackTimeout?: number;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
    this.hudArchName = document.getElementById('hud-arch-name')!;
    this.hudArchSkill = document.getElementById('hud-arch-skill')!;
    this.hudPressure = document.getElementById('hud-pressure')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.feedbackBanner = document.getElementById('feedback-banner')!;
    this.tankControlsRow = document.getElementById('tank-controls-row')!;

    this.btnCalipers = document.getElementById('btn-tool-calipers') as HTMLButtonElement;
    this.btnPendulum = document.getElementById('btn-tool-pendulum') as HTMLButtonElement;
    this.btnTablet = document.getElementById('btn-tool-tablet') as HTMLButtonElement;
    this.btnSluice = document.getElementById('btn-sluice') as HTMLButtonElement;

    this.scribeTablet = document.getElementById('scribe-tablet')!;
    this.scribeTabletBody = document.getElementById('scribe-tablet-body')!;

    this.modalArches = document.getElementById('modal-arches')!;
    this.archGrid = document.getElementById('arch-grid')!;
    this.modalComplete = document.getElementById('modal-complete')!;
    this.completeTitle = document.getElementById('complete-title')!;
    this.completeStars = document.getElementById('complete-stars')!;
    this.completeDesc = document.getElementById('complete-desc')!;
    this.btnCompleteNext = document.getElementById('btn-complete-next') as HTMLButtonElement;
    this.modalGameover = document.getElementById('modal-gameover')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnPlay.addEventListener('click', () => this.callbacks.onPlay());
    // Allow tapping anywhere on the title overlay card or backdrop to start
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.callbacks.onPlay();
      }
    });

    this.btnCalipers.addEventListener('click', () => this.callbacks.onToggleTool('calipers'));
    this.btnPendulum.addEventListener('click', () => this.callbacks.onToggleTool('pendulum'));
    this.btnTablet.addEventListener('click', () => this.callbacks.onToggleTool('tablet'));
    document.getElementById('btn-tablet-close')?.addEventListener('click', () => {
      this.callbacks.onToggleTool('tablet');
    });

    this.btnSluice.addEventListener('click', () => this.callbacks.onPullSluice());
    document.getElementById('btn-reset')?.addEventListener('click', () => this.callbacks.onResetArch());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());

    document.getElementById('btn-arches')?.addEventListener('click', () => {
      this.modalArches.classList.add('open');
    });
    document.getElementById('btn-arches-close')?.addEventListener('click', () => {
      this.modalArches.classList.remove('open');
    });

    document.getElementById('btn-complete-replay')?.addEventListener('click', () => {
      this.modalComplete.classList.remove('open');
      this.callbacks.onResetArch();
    });
    this.btnCompleteNext.addEventListener('click', () => {
      this.modalComplete.classList.remove('open');
      this.callbacks.onNextArch();
    });

    document.getElementById('btn-gameover-retry')?.addEventListener('click', () => {
      this.modalGameover.classList.remove('open');
      this.callbacks.onResetArch();
    });
  }

  setPlayReady(ready: boolean): void {
    this.btnPlay.disabled = !ready;
  }

  render(snapshot: GameStateSnapshot, level: ArchLevel): void {
    const uiRoot = document.getElementById('ui-root');
    // Title visibility
    if (snapshot.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      uiRoot?.classList.add('on-title');
    } else {
      this.titleOverlay.classList.add('hidden');
      uiRoot?.classList.remove('on-title');
    }

    // Gameover modal
    if (snapshot.screen === 'gameover') {
      this.modalGameover.classList.add('open');
    } else {
      this.modalGameover.classList.remove('open');
    }

    // Top HUD
    this.hudArchName.textContent = `Arch ${level.id}: ${level.name}`;
    this.hudArchSkill.textContent = level.skillTag;
    this.hudScore.textContent = String(snapshot.score);
    this.hudPressure.textContent =
      '💧'.repeat(Math.max(0, snapshot.lives)) + '○'.repeat(Math.max(0, 3 - snapshot.lives));
    this.btnMute.textContent = snapshot.muted ? '🔇' : '🔊';

    // Tool active states
    this.btnCalipers.classList.toggle('active', snapshot.tools.calipers);
    this.btnPendulum.classList.toggle('active', snapshot.tools.pendulum);
    this.btnTablet.classList.toggle('active', snapshot.tools.tablet);
    this.scribeTablet.classList.toggle('open', snapshot.tools.tablet && snapshot.screen === 'playing');

    // Rebuild per-tank workbench controls
    this.renderTankControls(snapshot);

    // Update Scribe Tablet equations
    this.renderScribeTablet(snapshot, level);

    // Update Arch Selector grid
    this.renderArchGrid(snapshot);
  }

  private renderTankControls(snapshot: GameStateSnapshot): void {
    this.tankControlsRow.innerHTML = '';

    snapshot.tanks.forEach((tank, idx) => {
      const card = document.createElement('div');
      card.className = `tank-ctrl-card${tank.goalMet ? ' aligned' : ''}`;

      const goalText =
        tank.goalType === 'lowest_terms'
          ? 'Lowest Terms'
          : `Goal: ${tank.targetDenominator} parts`;

      const head = document.createElement('div');
      head.className = 'tank-ctrl-head';
      head.innerHTML = `
        <span class="tank-ctrl-name">Tank ${idx + 1}</span>
        <span class="tank-goal-tag${tank.goalMet ? ' met' : ''}">${goalText}${tank.goalMet ? ' ✓' : ''}</span>
      `;
      card.appendChild(head);

      const main = document.createElement('div');
      main.className = 'tank-ctrl-main';

      // Flow Stepper (- / + numerator)
      const stepper = document.createElement('div');
      stepper.className = 'flow-stepper';

      const btnMinus = document.createElement('button');
      btnMinus.className = 'step-btn';
      btnMinus.textContent = '−';
      btnMinus.title = 'Lower water flow';
      btnMinus.disabled = tank.numerator <= 1;
      btnMinus.addEventListener('click', () => this.callbacks.onAdjustNumerator(idx, -1));

      const readout = document.createElement('span');
      readout.className = 'frac-readout';
      readout.textContent = `${tank.numerator}/${tank.denominator}`;

      const btnPlus = document.createElement('button');
      btnPlus.className = 'step-btn';
      btnPlus.textContent = '+';
      btnPlus.title = 'Raise water flow';
      btnPlus.disabled = tank.numerator >= tank.denominator;
      btnPlus.addEventListener('click', () => this.callbacks.onAdjustNumerator(idx, 1));

      stepper.append(btnMinus, readout, btnPlus);

      // Bronze Divider Scale Gates (×2, ×3, ÷2, ÷3)
      const gates = document.createElement('div');
      gates.className = 'scale-gates';

      const ops: Array<{ key: 'mul2' | 'mul3' | 'div2' | 'div3'; label: string; enabled: boolean }> = [
        {
          key: 'mul2',
          label: '×2',
          enabled: tank.denominator * 2 <= MAX_DENOMINATOR,
        },
        {
          key: 'mul3',
          label: '×3',
          enabled: tank.denominator * 3 <= MAX_DENOMINATOR,
        },
        {
          key: 'div2',
          label: '÷2',
          enabled:
            tank.numerator % 2 === 0 &&
            tank.denominator % 2 === 0 &&
            tank.denominator / 2 >= MIN_DENOMINATOR,
        },
        {
          key: 'div3',
          label: '÷3',
          enabled:
            tank.numerator % 3 === 0 &&
            tank.denominator % 3 === 0 &&
            tank.denominator / 3 >= MIN_DENOMINATOR,
        },
      ];

      for (const op of ops) {
        const b = document.createElement('button');
        b.className = 'gate-btn';
        b.textContent = op.label;
        b.disabled = !op.enabled;
        b.title = `Scale numerator & denominator by ${op.label}`;
        b.addEventListener('click', () => this.callbacks.onScaleTank(idx, op.key));
        gates.appendChild(b);
      }

      main.append(stepper, gates);
      card.appendChild(main);
      this.tankControlsRow.appendChild(card);
    });
  }

  private renderScribeTablet(snapshot: GameStateSnapshot, level: ArchLevel): void {
    const resN = level.reservoirNumerator;
    const resD = level.reservoirDenominator;

    const rowsHtml = snapshot.tanks
      .map((tank, idx) => {
        const rel = describeFractionRelation(
          resN,
          resD,
          tank.numerator,
          tank.denominator,
          tank.goalType,
          tank.targetDenominator
        );
        return `
          <div class="tablet-row">
            <div><strong>Tank ${idx + 1}</strong> vs Reservoir (${resN}/${resD})</div>
            <div class="tablet-eq">${rel.equation}</div>
            <div class="tablet-tip">${rel.tip}</div>
          </div>
        `;
      })
      .join('');

    this.scribeTabletBody.innerHTML = `
      ${rowsHtml}
      <div class="tablet-tip" style="margin-top:6px;">
        <strong>Rule:</strong> Multiplying or dividing both top and bottom by the same nonzero number keeps water height equal!
      </div>
    `;
  }

  private renderArchGrid(snapshot: GameStateSnapshot): void {
    this.archGrid.innerHTML = '';
    ARCH_LEVELS.forEach((lvl, idx) => {
      const unlocked = idx <= snapshot.unlockedArch;
      const stars = snapshot.starsByArch[lvl.id] ?? 0;
      const tile = document.createElement('button');
      tile.className = `arch-tile${idx === snapshot.levelIndex ? ' current' : ''}${unlocked ? '' : ' locked'}`;
      tile.disabled = !unlocked;
      tile.innerHTML = `
        <span class="arch-tile-num">Arch ${lvl.id}</span>
        <span class="arch-tile-frac">${lvl.reservoirNumerator}/${lvl.reservoirDenominator}</span>
        <span class="arch-tile-stars">${unlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒'}</span>
      `;
      if (unlocked) {
        tile.addEventListener('click', () => {
          this.modalArches.classList.remove('open');
          this.callbacks.onSelectArch(idx);
        });
      }
      this.archGrid.appendChild(tile);
    });
  }

  showFeedback(message: string, tone: 'info' | 'warn' | 'success' = 'info', durationMs = 3400): void {
    this.feedbackBanner.textContent = message;
    this.feedbackBanner.className = `visible ${tone === 'warn' ? 'warn' : tone === 'success' ? 'success' : ''}`;
    if (this.feedbackTimeout) {
      window.clearTimeout(this.feedbackTimeout);
    }
    this.feedbackTimeout = window.setTimeout(() => {
      this.feedbackBanner.classList.remove('visible');
    }, durationMs);
  }

  showArchComplete(level: ArchLevel, stars: number, scoreEarned: number, isFinalArch: boolean): void {
    this.completeTitle.textContent = isFinalArch
      ? 'Aqueduct Mastered!'
      : `Arch ${level.id} Equalized!`;
    this.completeStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    this.completeDesc.textContent = isFinalArch
      ? `Every Roman arch flows in perfect harmony! The desert oasis blooms with sparkling turquoise water. (+${scoreEarned} pts)`
      : `Pressure equalized across ${level.name}! Water rushes to the oasis below. (+${scoreEarned} pts)`;
    this.btnCompleteNext.textContent = isFinalArch ? 'Play Again from Arch 1' : 'Next Arch';
    this.modalComplete.classList.add('open');
  }

  hideModals(): void {
    this.modalComplete.classList.remove('open');
    this.modalGameover.classList.remove('open');
    this.modalArches.classList.remove('open');
  }
}
