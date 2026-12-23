import { LEVELS } from './levels';
import type { ConstraintStatus, EnclosureRect, LevelDef, ScreenMode } from './types';

export interface UIHandlers {
  onStartGame: () => void;
  onSelectLevel: (index: number) => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onReset: () => void;
  onToggleMute: () => boolean;
  onReplayAll: () => void;
}

export class ParkUI {
  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private clearOverlay = document.getElementById('clear-overlay')!;
  private levelsOverlay = document.getElementById('levels-overlay')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;
  private hintToast = document.getElementById('hint-toast')!;

  private hudLevelBadge = document.getElementById('hud-level-badge')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudLevelSub = document.getElementById('hud-level-sub')!;

  private metricArea = document.getElementById('metric-area')!;
  private hudAreaVal = document.getElementById('hud-area-val')!;
  private hudAreaFormula = document.getElementById('hud-area-formula')!;

  private metricPerim = document.getElementById('metric-perim')!;
  private hudPerimGoalLabel = document.getElementById('hud-perim-goal-label')!;
  private hudPerimVal = document.getElementById('hud-perim-val')!;
  private hudPerimFormula = document.getElementById('hud-perim-formula')!;

  private constraintStrip = document.getElementById('constraint-strip')!;
  private controlHint = document.getElementById('control-hint')!;
  private btnMute = document.getElementById('btn-mute')!;

  private clearTitle = document.getElementById('clear-title')!;
  private clearAreaVal = document.getElementById('clear-area-val')!;
  private clearPerimVal = document.getElementById('clear-perim-val')!;
  private clearInsight = document.getElementById('clear-insight')!;
  private levelsGrid = document.getElementById('levels-grid')!;

  private currentLevel: LevelDef = LEVELS[0];
  private currentLevelIndex = 0;
  private clearedIds = new Set<number>();
  private hintTimer: number | null = null;

  constructor(private handlers: UIHandlers) {
    // Device-aware control hint copy
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.controlHint.textContent = 'Drag handles to resize • Drag inside to move';
    } else {
      this.controlHint.textContent = 'Drag handles to resize • Drag inside to move (or Arrows + Shift)';
    }

    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.handlers.onStartGame();
    });

    document.getElementById('btn-title-levels')!.addEventListener('click', () => {
      this.openLevelsModal();
    });

    document.getElementById('btn-levels')!.addEventListener('click', () => {
      this.openLevelsModal();
    });

    document.getElementById('btn-close-levels')!.addEventListener('click', () => {
      this.closeLevelsModal();
    });

    document.getElementById('btn-hint')!.addEventListener('click', () => {
      this.showHint(this.currentLevel.hint);
    });

    document.getElementById('btn-reset')!.addEventListener('click', () => {
      this.handlers.onReset();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.handlers.onToggleMute();
      this.setMutedVisual(muted);
    });

    document.getElementById('btn-next-level')!.addEventListener('click', () => {
      this.clearOverlay.classList.add('hidden');
      this.handlers.onNextLevel();
    });

    document.getElementById('btn-replay-level')!.addEventListener('click', () => {
      this.clearOverlay.classList.add('hidden');
      this.handlers.onReplayLevel();
    });

    document.getElementById('btn-victory-replay')!.addEventListener('click', () => {
      this.victoryOverlay.classList.add('hidden');
      this.handlers.onReplayAll();
    });

    document.getElementById('btn-victory-levels')!.addEventListener('click', () => {
      this.victoryOverlay.classList.add('hidden');
      this.openLevelsModal();
    });
  }

  public setClearedIds(ids: number[]): void {
    this.clearedIds = new Set(ids);
  }

  public setMutedVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
  }

  public sync(
    level: LevelDef,
    levelIndex: number,
    rect: EnclosureRect,
    status: ConstraintStatus,
    screen: ScreenMode
  ): void {
    this.currentLevel = level;
    this.currentLevelIndex = levelIndex;

    // Show/hide overlays
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.uiLayer.classList.toggle('hidden', screen === 'title');
    this.clearOverlay.classList.toggle('hidden', screen !== 'levelclear');
    this.victoryOverlay.classList.toggle('hidden', screen !== 'victory');

    // Header
    this.hudLevelBadge.textContent = `LVL ${levelIndex + 1}/${LEVELS.length}`;
    this.hudLevelName.textContent = level.name;
    this.hudLevelSub.textContent = level.subtitle;

    // Area Metric
    this.hudAreaVal.textContent = `${status.area} / ${level.targetArea} sq`;
    this.hudAreaFormula.textContent = `${rect.w} × ${rect.h} = ${status.area}`;
    this.metricArea.classList.remove('ok', 'warn', 'bad');
    this.metricArea.classList.add(status.areaMatch ? 'ok' : 'warn');

    // Perimeter Metric
    const goalOp = level.perimeterGoalType === 'min' ? '≤' : '≥';
    const goalName = level.perimeterGoalType === 'min' ? 'Shortest Fence' : 'Longest Fence';
    this.hudPerimGoalLabel.textContent = goalName;
    this.hudPerimVal.textContent = `${status.perimeter} (${goalOp} ${level.perimeterTarget})`;
    this.hudPerimFormula.textContent = `2 × (${rect.w} + ${rect.h}) = ${status.perimeter}`;
    this.metricPerim.classList.remove('ok', 'warn', 'bad');
    if (status.areaMatch && status.perimeterMatch) {
      this.metricPerim.classList.add('ok');
    } else if (status.perimeterMatch) {
      this.metricPerim.classList.add('warn');
    }

    // Dynamic Spatial Constraint Chips
    const chips: Array<{ text: string; state: 'ok' | 'warn' | 'bad' }> = [];

    if (level.boardwalk.length > 0) {
      chips.push({
        text: status.boardwalkClear ? 'Boardwalk Clear' : 'Off Boardwalk!',
        state: status.boardwalkClear ? 'ok' : 'bad',
      });
    }

    if (level.viewingDecks.length > 0) {
      const label =
        level.viewingDecks.length === 1
          ? status.viewingDecksTouched
            ? 'Viewing Deck Connected'
            : 'Touch Viewing Deck'
          : `Viewing Decks: ${status.touchedDeckCount}/${status.totalDeckCount}`;
      chips.push({
        text: label,
        state: status.viewingDecksTouched ? 'ok' : 'warn',
      });
    }

    if (level.shadeTiles.length > 0) {
      chips.push({
        text: status.shadeIncluded ? 'Cool Shade Included' : 'Include Shade Tree',
        state: status.shadeIncluded ? 'ok' : 'warn',
      });
    }

    if (level.heatwaveTiles.length > 0) {
      chips.push({
        text: status.heatwaveClear ? 'Heatwave Avoided' : 'Avoid Heatwave!',
        state: status.heatwaveClear ? 'ok' : 'bad',
      });
    }

    this.constraintStrip.innerHTML = '';
    for (const chip of chips) {
      const el = document.createElement('div');
      el.className = `rule-chip ${chip.state}`;
      el.innerHTML = `<span class="rule-dot"></span><span>${chip.text}</span>`;
      this.constraintStrip.appendChild(el);
    }
  }

  public showLevelClear(level: LevelDef, rect: EnclosureRect, status: ConstraintStatus): void {
    this.clearTitle.textContent = level.name;
    this.clearAreaVal.textContent = `${rect.w} × ${rect.h} = ${status.area}`;
    this.clearPerimVal.textContent = `${status.perimeter} units`;
    this.clearInsight.textContent = level.mathInsight;
  }

  public openLevelsModal(): void {
    this.levelsGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const cleared = this.clearedIds.has(lvl.id);
      const btn = document.createElement('button');
      btn.className = `level-card-btn${idx === this.currentLevelIndex ? ' current' : ''}${
        cleared ? ' cleared' : ''
      }`;
      const goalOp = lvl.perimeterGoalType === 'min' ? '≤' : '≥';
      btn.innerHTML = `
        <div class="level-card-top">
          <span>${idx + 1}. ${lvl.name}</span>
          <span class="star-badge">${cleared ? '★ Cleared' : ''}</span>
        </div>
        <div class="level-card-meta">Area ${lvl.targetArea} • Fence ${goalOp} ${lvl.perimeterTarget} • ${lvl.subtitle}</div>
      `;
      btn.addEventListener('click', () => {
        this.closeLevelsModal();
        this.handlers.onSelectLevel(idx);
      });
      this.levelsGrid.appendChild(btn);
    });
    this.levelsOverlay.classList.remove('hidden');
  }

  public closeLevelsModal(): void {
    this.levelsOverlay.classList.add('hidden');
  }

  public showHint(text: string): void {
    this.hintToast.textContent = text;
    this.hintToast.classList.remove('hidden');
    if (this.hintTimer !== null) {
      window.clearTimeout(this.hintTimer);
    }
    this.hintTimer = window.setTimeout(() => {
      this.hintToast.classList.add('hidden');
      this.hintTimer = null;
    }, 5200);
  }
}
