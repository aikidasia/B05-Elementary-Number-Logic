import { GreenhouseAudio } from './audio';
import { formatFraction } from './fractions';
import { GreenhouseScene } from './scenes/GreenhouseScene';
import { GameStateSnapshot, LevelConfig, MismatchInfo } from './types';

export class UIController {
  private scene: GreenhouseScene;
  private audio: GreenhouseAudio;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudRound = document.getElementById('hud-round')!;
  private hudBlooms = document.getElementById('hud-blooms')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudPrompt = document.getElementById('hud-prompt')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private btnBenchmark = document.getElementById('btn-benchmark') as HTMLButtonElement;
  private btnGrid = document.getElementById('btn-grid') as HTMLButtonElement;
  private gridStepper = document.getElementById('grid-stepper')!;
  private gridDenLabel = document.getElementById('grid-den-label')!;
  private btnDenDown = document.getElementById('btn-den-down') as HTMLButtonElement;
  private btnDenUp = document.getElementById('btn-den-up') as HTMLButtonElement;
  private btnCheck = document.getElementById('btn-check') as HTMLButtonElement;

  private bloomBanner = document.getElementById('bloom-banner')!;
  private bannerTitle = document.getElementById('banner-title')!;
  private bannerSub = document.getElementById('banner-sub')!;

  private hintCard = document.getElementById('hint-card')!;
  private hintBars = document.getElementById('hint-bars')!;
  private hintFooter = document.getElementById('hint-footer')!;
  private btnHintClose = document.getElementById('btn-hint-close') as HTMLButtonElement;

  private bannerTimeout: number | null = null;
  private isTouch = false;

  constructor(scene: GreenhouseScene, audio: GreenhouseAudio) {
    this.scene = scene;
    this.audio = audio;
    this.isTouch =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;

    this.bindDOM();
    this.bindSceneEvents();
    this.updateMuteIcon();
  }

  private bindDOM(): void {
    const startAction = () => {
      if (this.btnStart.disabled) return;
      this.scene.startGame();
    };
    this.btnStart.addEventListener('click', startAction);

    // Allow tapping anywhere on title overlay to start once ready
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        startAction();
      }
    });

    this.btnBenchmark.addEventListener('click', () => {
      this.scene.toggleBenchmark();
    });

    this.btnGrid.addEventListener('click', () => {
      this.scene.toggleGrid();
    });

    this.btnDenDown.addEventListener('click', () => {
      this.scene.stepGridDenominator(-1);
    });

    this.btnDenUp.addEventListener('click', () => {
      this.scene.stepGridDenominator(1);
    });

    this.btnCheck.addEventListener('click', () => {
      this.scene.checkOrder();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    this.btnHintClose.addEventListener('click', () => {
      this.audio.playClick();
      this.hideHint();
    });
  }

  private bindSceneEvents(): void {
    this.scene.eventsBus.on('ready', (state: GameStateSnapshot) => {
      this.btnStart.disabled = false;
      this.syncState(state);
    });

    this.scene.eventsBus.on('stateChanged', (state: GameStateSnapshot) => {
      this.syncState(state);
    });

    this.scene.eventsBus.on('roundChanged', (level: LevelConfig) => {
      const verb = this.isTouch ? 'Drag/tap' : 'Drag/click';
      this.hudPrompt.innerHTML = `${verb}: <strong>Least → Greatest</strong> • ${level.title}`;
      this.hideHint();
    });

    this.scene.eventsBus.on(
      'bloomSuccess',
      (info: { round: number; gained: number; bloomsAdded: number }) => {
        this.hideHint();
        this.bannerTitle.textContent = `Alchemical Bloom!`;
        this.bannerSub.textContent = `+${info.gained} Essence • ${info.bloomsAdded} rare flowers sprouted`;
        this.bloomBanner.classList.add('visible');
        if (this.bannerTimeout !== null) {
          window.clearTimeout(this.bannerTimeout);
        }
        this.bannerTimeout = window.setTimeout(() => {
          this.bloomBanner.classList.remove('visible');
        }, 1850);
      }
    );

    this.scene.eventsBus.on('mismatch', (mismatch: MismatchInfo) => {
      this.showMismatchHint(mismatch);
    });

    this.scene.eventsBus.on('hideHint', () => {
      this.hideHint();
    });
  }

  private syncState(state: GameStateSnapshot): void {
    const playing = state.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', playing);
    this.hudTop.classList.toggle('visible', playing);
    this.hudBottom.classList.toggle('visible', playing);

    this.hudRound.textContent = String(state.round);
    this.hudBlooms.textContent = String(state.blooms);
    this.hudScore.textContent = String(state.score);

    this.btnBenchmark.classList.toggle('active', state.benchmarkOn);
    this.btnGrid.classList.toggle('active', state.gridOn);
    this.gridStepper.classList.toggle('visible', state.gridOn);
    this.gridDenLabel.textContent = `${state.gridDenominator}ths`;

    this.btnCheck.disabled = state.isEvaluating;
  }

  private showMismatchHint(m: MismatchInfo): void {
    const leftText = formatFraction(m.left);
    const rightText = formatFraction(m.right);
    const leftEquiv = `${m.leftScaled}/${m.commonDen}`;
    const rightEquiv = `${m.rightScaled}/${m.commonDen}`;

    const buildRow = (
      orig: string,
      equiv: string,
      filled: number,
      total: number,
      fillClass: string
    ): string => {
      let segs = '';
      for (let i = 0; i < total; i++) {
        segs += `<div class="hint-seg ${i < filled ? fillClass : ''}"></div>`;
      }
      const label =
        orig === equiv ? `<span>${orig}</span>` : `${orig} = <span>${equiv}</span>`;
      return `
        <div class="hint-bar-row">
          <div class="hint-frac-label">${label}</div>
          <div class="hint-bar-track">${segs}</div>
        </div>
      `;
    };

    this.hintBars.innerHTML =
      buildRow(leftText, leftEquiv, m.leftScaled, m.commonDen, 'filled-amber') +
      buildRow(rightText, rightEquiv, m.rightScaled, m.commonDen, 'filled-emerald');

    this.hintFooter.innerHTML = `<strong>${leftEquiv}</strong> is greater than <strong>${rightEquiv}</strong> — swap them so the smaller fraction comes first!`;
    this.hintCard.classList.add('visible');
  }

  private hideHint(): void {
    this.hintCard.classList.remove('visible');
  }

  private updateMuteIcon(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }
}
