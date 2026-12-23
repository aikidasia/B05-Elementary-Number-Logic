import EventEmitter from 'eventemitter3';
import { LEVELS, formatPerimeterEquation } from './levels';
import type { FenceAnalysis, LevelDef, ToolMode } from './types';

export interface UIEvents {
  start: () => void;
  setTool: (mode: ToolMode) => void;
  toggleBlueprint: () => void;
  hint: () => void;
  undo: () => void;
  clear: () => void;
  check: () => void;
  nextLevel: () => void;
  replayLevel: () => void;
  selectLevel: (index: number) => void;
  toggleMute: () => void;
}

export class GameUI extends EventEmitter<UIEvents> {
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleControlsHint = document.getElementById('title-controls-hint')!;
  private hudOverlay = document.getElementById('hud-overlay')!;
  private hudLevelNum = document.getElementById('hud-level-num')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudPlaced = document.getElementById('hud-placed')!;
  private hudRemaining = document.getElementById('hud-remaining')!;
  private hudMeterFill = document.getElementById('hud-meter-fill')!;
  private collieBubble = document.getElementById('collie-bubble')!;

  private btnToolFence = document.getElementById('btn-tool-fence') as HTMLButtonElement;
  private btnToolRope = document.getElementById('btn-tool-rope') as HTMLButtonElement;
  private btnBlueprint = document.getElementById('btn-blueprint') as HTMLButtonElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
  private btnClear = document.getElementById('btn-clear') as HTMLButtonElement;
  private btnCheck = document.getElementById('btn-check') as HTMLButtonElement;
  private btnLevels = document.getElementById('btn-levels') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private victoryModal = document.getElementById('victory-modal')!;
  private victoryTitle = document.getElementById('victory-title')!;
  private victorySubtitle = document.getElementById('victory-subtitle')!;
  private victoryEquation = document.getElementById('victory-equation')!;
  private victoryDeduction = document.getElementById('victory-deduction')!;
  private btnReplayLevel = document.getElementById('btn-replay-level') as HTMLButtonElement;
  private btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

  private levelsModal = document.getElementById('levels-modal')!;
  private levelGrid = document.getElementById('level-grid')!;
  private btnCloseLevels = document.getElementById('btn-close-levels') as HTMLButtonElement;

  private solvedLevels: number[] = [];
  private currentLevelIndex = 0;

  constructor() {
    super();
    this.updateDeviceCopy();
    this.bindEvents();
  }

  private updateDeviceCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    if (isTouch) {
      this.titleControlsHint.textContent =
        'Tap or drag grid edges to build fences • Tap Rope to measure';
    } else {
      this.titleControlsHint.textContent =
        'Click or drag grid edges to build fences • R for Measuring Rope';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.emit('start'));
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay && !this.btnStart.disabled) {
        this.emit('start');
      }
    });

    this.btnToolFence.addEventListener('click', () => this.emit('setTool', 'fence'));
    this.btnToolRope.addEventListener('click', () => this.emit('setTool', 'rope'));
    this.btnBlueprint.addEventListener('click', () => this.emit('toggleBlueprint'));
    this.btnHint.addEventListener('click', () => this.emit('hint'));
    this.btnUndo.addEventListener('click', () => this.emit('undo'));
    this.btnClear.addEventListener('click', () => this.emit('clear'));
    this.btnCheck.addEventListener('click', () => this.emit('check'));
    this.btnMute.addEventListener('click', () => this.emit('toggleMute'));

    this.btnReplayLevel.addEventListener('click', () => {
      this.hideVictory();
      this.emit('replayLevel');
    });
    this.btnNextLevel.addEventListener('click', () => {
      this.hideVictory();
      this.emit('nextLevel');
    });

    this.btnLevels.addEventListener('click', () => this.openLevelsModal());
    this.btnCloseLevels.addEventListener('click', () => this.closeLevelsModal());
    this.levelsModal.addEventListener('click', (e) => {
      if (e.target === this.levelsModal) this.closeLevelsModal();
    });
  }

  setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Patrol!';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudOverlay.classList.add('hidden');
    this.victoryModal.classList.add('hidden');
    this.levelsModal.classList.add('hidden');
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudOverlay.classList.remove('hidden');
    this.victoryModal.classList.add('hidden');
    this.levelsModal.classList.add('hidden');
  }

  setLevelInfo(index: number, level: LevelDef, solvedLevels: number[]): void {
    this.currentLevelIndex = index;
    this.solvedLevels = solvedLevels;
    this.hudLevelNum.textContent = `Pasture ${index + 1}/${LEVELS.length}`;
    this.hudLevelName.textContent = level.name;
    this.setCollieMessage(level.collieIntro, 'normal');
  }

  updatePerimeterMeter(analysis: FenceAnalysis): void {
    const { placedCount, targetPerimeter, remaining } = analysis;
    this.hudPlaced.textContent = `${placedCount} / ${targetPerimeter} m`;
    this.hudPlaced.classList.remove('exact', 'over');
    this.hudRemaining.classList.remove('exact', 'over');
    this.hudMeterFill.classList.remove('over');

    if (remaining === 0) {
      this.hudPlaced.classList.add('exact');
      this.hudRemaining.classList.add('exact');
      this.hudRemaining.textContent = '0 m left ✓';
    } else if (remaining < 0) {
      this.hudPlaced.classList.add('over');
      this.hudRemaining.classList.add('over');
      this.hudMeterFill.classList.add('over');
      this.hudRemaining.textContent = `${Math.abs(remaining)} m over!`;
    } else {
      this.hudRemaining.textContent = `${remaining} m left`;
    }

    const pct = Math.min(100, Math.round((placedCount / Math.max(1, targetPerimeter)) * 100));
    this.hudMeterFill.style.width = `${pct}%`;
  }

  setToolMode(mode: ToolMode): void {
    if (mode === 'fence') {
      this.btnToolFence.classList.add('active-tool');
      this.btnToolFence.classList.remove('secondary');
      this.btnToolRope.classList.remove('active-tool');
      this.btnToolRope.classList.add('secondary');
    } else {
      this.btnToolRope.classList.add('active-tool');
      this.btnToolRope.classList.remove('secondary');
      this.btnToolFence.classList.remove('active-tool');
      this.btnToolFence.classList.add('secondary');
    }
  }

  setBlueprintVisible(visible: boolean): void {
    this.btnBlueprint.textContent = visible ? '📐 Grid: On' : '📐 Grid: Off';
  }

  setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  setCollieMessage(text: string, tone: 'normal' | 'success' | 'alert' = 'normal'): void {
    this.collieBubble.textContent = text;
    this.collieBubble.classList.remove('success', 'alert');
    if (tone === 'success') this.collieBubble.classList.add('success');
    else if (tone === 'alert') this.collieBubble.classList.add('alert');
  }

  showVictory(levelIndex: number, level: LevelDef, solvedLevels: number[]): void {
    this.solvedLevels = solvedLevels;
    const isLast = levelIndex >= LEVELS.length - 1;
    this.victoryTitle.textContent = isLast ? 'Sanctuary Complete!' : `Pasture ${level.id} Secured!`;
    this.victorySubtitle.textContent = isLast
      ? 'You mastered perimeter & missing side lengths across all 6 pastures!'
      : `${level.name} is fenced with exact perimeter—every sheep is safe!`;
    this.victoryEquation.textContent = `Perimeter = ${formatPerimeterEquation(level)}`;
    if (level.victoryDeduction) {
      this.victoryDeduction.textContent = level.victoryDeduction;
      this.victoryDeduction.classList.remove('hidden');
    } else {
      this.victoryDeduction.classList.add('hidden');
    }
    this.btnNextLevel.textContent = isLast ? 'Play From Pasture 1' : 'Next Pasture →';
    this.victoryModal.classList.remove('hidden');
  }

  hideVictory(): void {
    this.victoryModal.classList.add('hidden');
  }

  private openLevelsModal(): void {
    this.levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      const solved = this.solvedLevels.includes(lvl.id);
      const isCurrent = idx === this.currentLevelIndex;
      btn.className = `wood-btn level-pick-btn ${isCurrent ? 'active-tool' : 'secondary'}`;
      const badge = solved ? '★ ' : '';
      btn.innerHTML = `<span>${badge}Pasture ${lvl.id}</span><span class="level-pick-sub">${lvl.name}</span>`;
      btn.addEventListener('click', () => {
        this.closeLevelsModal();
        this.emit('selectLevel', idx);
      });
      this.levelGrid.appendChild(btn);
    });
    this.levelsModal.classList.remove('hidden');
  }

  closeLevelsModal(): void {
    this.levelsModal.classList.add('hidden');
  }
}
