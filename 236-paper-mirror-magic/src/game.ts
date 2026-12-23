import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { FestivalAudio } from './audio';
import { LEVELS } from './levels';
import { BoardMetrics, FestivalRenderer } from './renderer';
import {
  GridEvalResult,
  axisAngleDiff,
  evaluateGrid,
  isCellLocked,
  matchValidAxis,
  normalizeAxisAngle,
  snapAxisAngle,
} from './symmetry';
import {
  FloatingLantern,
  GameHandle,
  GameScreen,
  GameStateSnapshot,
  LevelConfig,
  LoadedAssets,
  Particle,
} from './types';

const BEST_SCORE_KEY = 'paper_mirror_magic_best_score';

export interface HudElements {
  hudBar: HTMLElement;
  bottomBar: HTMLElement;
  hudLevel: HTMLElement;
  hudScore: HTMLElement;
  fuseTimeText: HTMLElement;
  fuseFill: HTMLElement;
  toolIcon: HTMLImageElement;
  levelTitleText: HTMLElement;
  objectiveHintText: HTMLElement;
  btnAction: HTMLButtonElement;
  btnFold: HTMLButtonElement;
  btnReset: HTMLButtonElement;
  btnMute: HTMLButtonElement;
  feedbackToast: HTMLElement;
  titleScreen: HTMLElement;
  titleBestScore: HTMLElement;
  levelClearScreen: HTMLElement;
  clearTitle: HTMLElement;
  clearSubtitle: HTMLElement;
  clearBase: HTMLElement;
  clearTime: HTMLElement;
  clearLanterns: HTMLElement;
  btnNextLevel: HTMLButtonElement;
  gameoverScreen: HTMLElement;
  overLevel: HTMLElement;
  overScore: HTMLElement;
  overBest: HTMLElement;
  victoryScreen: HTMLElement;
  victoryScore: HTMLElement;
  victoryBest: HTMLElement;
}

export class PaperMirrorGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private assets: LoadedAssets;
  private audio: FestivalAudio;
  private renderer: FestivalRenderer;
  private hud: HudElements;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private metrics: BoardMetrics;

  private screen: GameScreen = 'title';
  private paused = false;
  private time = 0;

  private levelIndex = 0;
  private score = 0;
  private bestScore = 0;
  private fuseRemaining = 60;
  private fuseMax = 60;
  private lastFuseTickSec = -1;

  // Axis mode state
  private axisAngleDeg = 25;
  private foundAxes: number[] = [];
  private isDraggingAxis = false;
  private mismatchFlash = 0;

  // Grid mode state
  private grid: number[][] = [];
  private gridEval: GridEvalResult | null = null;
  private isPaintingGrid = false;
  private paintValue = 1;
  private hoverCell: [number, number] | null = null;
  private hintCell: [number, number] | null = null;
  private hintTimer = 0;

  // Animations & VFX
  private foldPreviewActive = false;
  private foldPreviewProgress = 0;
  private celebrationGlow = 0;
  private particles: Particle[] = [];
  private lanterns: FloatingLantern[] = [];
  private toastTimer = 0;
  private levelClearDelay = 0;
  private pendingClearStats: { base: number; timeBonus: number; lanternBonus: number } | null = null;

  private pointerPos = { x: 0, y: 0 };

  constructor(
    canvas: HTMLCanvasElement,
    assets: LoadedAssets,
    audio: FestivalAudio,
    hud: HudElements,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.assets = assets;
    this.audio = audio;
    this.hud = hud;
    this.renderer = new FestivalRenderer();

    this.resize();
    this.metrics = this.renderer.computeBoardMetrics(this.width, this.height, LEVELS[0]);
    this.initAmbientLanterns();
    this.bindInputs();
    this.hydrateBestScore();
    this.syncHudVisibility();
    this.registerWindowHandle();
  }

  private async hydrateBestScore(): Promise<void> {
    try {
      const saved = await loadState<number>(BEST_SCORE_KEY, 0);
      if (Number.isFinite(saved) && saved > 0) {
        this.bestScore = Math.floor(saved);
        this.hud.titleBestScore.textContent = `Best Festival Score: ${this.bestScore}`;
      }
    } catch {
      // ignore storage errors
    }
  }

  private async persistBestScore(): Promise<void> {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.hud.titleBestScore.textContent = `Best Festival Score: ${this.bestScore}`;
      try {
        await saveState(BEST_SCORE_KEY, this.bestScore);
      } catch {
        // ignore
      }
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.metrics = this.renderer.computeBoardMetrics(this.width, this.height, this.currentLevel);
  }

  public get currentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  private initAmbientLanterns(): void {
    this.lanterns = [];
    for (let i = 0; i < 7; i++) {
      this.lanterns.push({
        x: ((i + 0.5) / 7) * this.width,
        y: Math.random() * this.height,
        vy: -(12 + Math.random() * 14),
        swayAmp: 10 + Math.random() * 14,
        swaySpeed: 0.6 + Math.random() * 0.6,
        swayPhase: Math.random() * Math.PI * 2,
        scale: 0.42 + Math.random() * 0.35,
        variant: i % 2 === 0 ? 'vermilion' : 'gold',
        alpha: 0.48 + Math.random() * 0.25,
        isCelebration: false,
      });
    }
  }

  public startNewGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.score = 0;
    this.loadLevel(0);
  }

  public loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.currentLevel;

    this.screen = 'playing';
    this.fuseMax = lvl.fuseSeconds;
    this.fuseRemaining = lvl.fuseSeconds;
    this.lastFuseTickSec = -1;
    this.foldPreviewActive = false;
    this.foldPreviewProgress = 0;
    this.celebrationGlow = 0;
    this.mismatchFlash = 0;
    this.levelClearDelay = 0;
    this.pendingClearStats = null;
    this.hintCell = null;
    this.hintTimer = 0;

    if (lvl.mode === 'axis') {
      this.axisAngleDeg = normalizeAxisAngle(lvl.startAngle);
      this.foundAxes = [];
      this.isDraggingAxis = false;
      this.grid = [];
      this.gridEval = null;
      this.hud.toolIcon.src = 'assets/sprites/brass_scissors.png';
      this.hud.btnAction.textContent = 'Cut & Check';
    } else {
      this.foundAxes = [];
      this.isPaintingGrid = false;
      this.grid = Array.from({ length: lvl.gridSize }, (_, r) =>
        Array.from({ length: lvl.gridSize }, (_, c) =>
          isCellLocked(r, c, lvl.gridSize, lvl.mirrorType) ? lvl.targetGrid[r][c] : 0,
        ),
      );
      if (lvl.initialErrors) {
        for (const [er, ec] of lvl.initialErrors) {
          if (!isCellLocked(er, ec, lvl.gridSize, lvl.mirrorType)) {
            this.grid[er][ec] = 1 - lvl.targetGrid[er][ec];
          }
        }
      }
      this.gridEval = evaluateGrid(lvl, this.grid);
      this.hud.toolIcon.src = 'assets/sprites/ink_brush.png';
      this.hud.btnAction.textContent = 'Hint';
    }

    this.hud.levelTitleText.textContent = `${lvl.id}. ${lvl.name}`;
    this.hud.objectiveHintText.textContent = lvl.subtitle;
    this.metrics = this.renderer.computeBoardMetrics(this.width, this.height, lvl);
    this.syncHudVisibility();
    this.updateHudCounters();
  }

  public retryLevel(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.loadLevel(this.levelIndex);
  }

  public nextLevel(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    if (this.levelIndex + 1 < LEVELS.length) {
      this.loadLevel(this.levelIndex + 1);
    } else {
      this.screen = 'victory';
      this.persistBestScore();
      this.hud.victoryScore.textContent = `${this.score}`;
      this.hud.victoryBest.textContent = `${Math.max(this.bestScore, this.score)}`;
      this.spawnCelebrationLanterns(10);
      this.syncHudVisibility();
    }
  }

  public triggerFoldPreview(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.foldPreviewActive = true;
    this.foldPreviewProgress = 0;
  }

  public triggerPrimaryAction(): void {
    this.audio.unlockAndStartBgm();
    if (this.screen !== 'playing' || this.levelClearDelay > 0) return;
    const lvl = this.currentLevel;
    if (lvl.mode === 'axis') {
      this.attemptLockAxis();
    } else {
      this.showGridHint();
    }
  }

  private showGridHint(): void {
    const lvl = this.currentLevel;
    if (lvl.mode !== 'grid' || !this.gridEval) return;
    for (let r = 0; r < lvl.gridSize; r++) {
      for (let c = 0; c < lvl.gridSize; c++) {
        if (this.gridEval.mismatched[r][c]) {
          this.hintCell = [r, c];
          this.hintTimer = 2.4;
          this.audio.playClick();
          const shouldPaint = lvl.targetGrid[r][c] === 1;
          this.showToast(
            shouldPaint ? 'Paint the highlighted golden cell!' : 'Erase the highlighted extra ink cell!',
            'info',
          );
          return;
        }
      }
    }
  }

  private attemptLockAxis(): void {
    const lvl = this.currentLevel;
    if (lvl.mode !== 'axis') return;

    const matched = matchValidAxis(this.axisAngleDeg, lvl.validAngles, 5.5);
    if (matched === null) {
      this.mismatchFlash = 1.0;
      this.audio.playMismatch();
      this.showToast('Not symmetric! Watch the red shimmering edges.', 'error');
      return;
    }

    const alreadyFound = this.foundAxes.some((a) => axisAngleDiff(a, matched) < 2);
    if (alreadyFound) {
      this.audio.playClick();
      this.showToast('Already found that line! Rotate to find another.', 'info');
      return;
    }

    this.foundAxes.push(matched);
    this.axisAngleDeg = matched;
    this.audio.playSnip();
    this.spawnGoldenSparkles(this.metrics.cx, this.metrics.cy, 26);

    if (this.foundAxes.length >= lvl.validAngles.length) {
      this.completeCurrentLevel();
    } else {
      this.audio.playMatch(false);
      const remaining = lvl.validAngles.length - this.foundAxes.length;
      this.showToast(
        `Mirror line locked! ${remaining} more ${remaining === 1 ? 'axis' : 'axes'} to find.`,
        'success',
      );
      // Nudge active handle slightly so player sees they can rotate for the next axis
      this.axisAngleDeg = normalizeAxisAngle(matched + 30);
    }
  }

  private completeCurrentLevel(): void {
    if (this.levelClearDelay > 0) return;
    const lvl = this.currentLevel;
    const base = 300;
    const timeBonus = Math.round(this.fuseRemaining * 10);
    const lanternCount = 5 + (this.levelIndex % 3);
    const lanternBonus = lanternCount * 40;

    this.score += base + timeBonus + lanternBonus;
    this.persistBestScore();
    this.celebrationGlow = 1.0;
    this.pendingClearStats = { base, timeBonus, lanternBonus };
    this.levelClearDelay = 1.45;

    this.audio.playMatch(true);
    this.audio.playLanternLaunch();
    this.spawnGoldenSparkles(this.metrics.cx, this.metrics.cy, 48);
    this.spawnCelebrationLanterns(lanternCount);
    this.showToast(`Perfect Symmetry! +${base + timeBonus + lanternBonus}`, 'success');
    this.updateHudCounters();
  }

  public solveCurrentLevel(): void {
    if (this.screen !== 'playing') return;
    const lvl = this.currentLevel;
    if (lvl.mode === 'axis') {
      this.foundAxes = [...lvl.validAngles];
      this.axisAngleDeg = lvl.validAngles[0];
    } else {
      this.grid = lvl.targetGrid.map((row) => [...row]);
      this.gridEval = evaluateGrid(lvl, this.grid);
    }
    this.completeCurrentLevel();
  }

  private spawnGoldenSparkles(x: number, y: number, count: number): void {
    const colors = ['#FFD700', '#FFF3B0', '#F4C430', '#FF9F43'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 210;
      const maxLife = 0.65 + Math.random() * 0.7;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 5 + Math.random() * 8,
        alpha: 1,
        life: maxLife,
        maxLife,
        color: colors[i % colors.length],
        kind: i % 3 === 0 ? 'confetti' : 'sparkle',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
      });
    }
  }

  private spawnCelebrationLanterns(count: number): void {
    for (let i = 0; i < count; i++) {
      const spread = Math.min(this.width * 0.7, 560);
      const lx = this.metrics.cx + (Math.random() - 0.5) * spread;
      const ly = this.height * 0.72 + Math.random() * 140;
      this.lanterns.push({
        x: lx,
        y: ly,
        vy: -(55 + Math.random() * 45),
        swayAmp: 14 + Math.random() * 18,
        swaySpeed: 1.1 + Math.random() * 0.8,
        swayPhase: Math.random() * Math.PI * 2,
        scale: 0.75 + Math.random() * 0.45,
        variant: i % 2 === 0 ? 'vermilion' : 'gold',
        alpha: 0.96,
        isCelebration: true,
      });
    }
  }

  private showToast(message: string, kind: 'info' | 'error' | 'success'): void {
    const el = this.hud.feedbackToast;
    el.textContent = message;
    el.className = `show ${kind === 'info' ? '' : kind}`.trim();
    this.toastTimer = 2.2;
  }

  private syncHudVisibility(): void {
    const isPlaying = this.screen === 'playing';
    const showHud = isPlaying || this.screen === 'level_clear';
    this.hud.hudBar.classList.toggle('visible', showHud);
    this.hud.bottomBar.classList.toggle('visible', isPlaying);

    this.hud.titleScreen.classList.toggle('visible', this.screen === 'title');
    this.hud.levelClearScreen.classList.toggle('visible', this.screen === 'level_clear');
    this.hud.gameoverScreen.classList.toggle('visible', this.screen === 'gameover');
    this.hud.victoryScreen.classList.toggle('visible', this.screen === 'victory');
  }

  private updateHudCounters(): void {
    this.hud.hudLevel.textContent = `${this.levelIndex + 1} / ${LEVELS.length}`;
    this.hud.hudScore.textContent = `${this.score}`;

    const sec = Math.max(0, Math.ceil(this.fuseRemaining));
    this.hud.fuseTimeText.textContent = `${sec}s`;
    this.hud.fuseTimeText.classList.toggle('urgent', sec <= 10);

    const pct = Math.max(0, Math.min(100, (this.fuseRemaining / this.fuseMax) * 100));
    this.hud.fuseFill.style.width = `${pct.toFixed(1)}%`;
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(dt, 0.1);
    this.time += clampedDt;

    // Toast timeout
    if (this.toastTimer > 0) {
      this.toastTimer -= clampedDt;
      if (this.toastTimer <= 0) {
        this.hud.feedbackToast.classList.remove('show');
      }
    }

    // Hint timer
    if (this.hintTimer > 0) {
      this.hintTimer = Math.max(0, this.hintTimer - clampedDt);
    }

    // Mismatch flash decay
    if (this.mismatchFlash > 0) {
      this.mismatchFlash = Math.max(0, this.mismatchFlash - clampedDt * 2.2);
    }

    // Fold preview animation
    if (this.foldPreviewActive) {
      this.foldPreviewProgress += clampedDt * 1.15;
      if (this.foldPreviewProgress >= 1) {
        this.foldPreviewProgress = 0;
        this.foldPreviewActive = false;
      }
    }

    // Fuse timer during active play (paused once medallion is completed)
    if (this.screen === 'playing' && this.levelClearDelay <= 0) {
      this.fuseRemaining = Math.max(0, this.fuseRemaining - clampedDt);
      this.updateHudCounters();

      const sec = Math.ceil(this.fuseRemaining);
      if (sec <= 8 && sec > 0 && sec !== this.lastFuseTickSec) {
        this.lastFuseTickSec = sec;
        this.audio.playFuseTick();
      }

      if (this.fuseRemaining <= 0) {
        this.screen = 'gameover';
        this.audio.playFuseOut();
        this.hud.overLevel.textContent = `${this.levelIndex + 1} / ${LEVELS.length}`;
        this.hud.overScore.textContent = `${this.score}`;
        this.hud.overBest.textContent = `${Math.max(this.bestScore, this.score)}`;
        this.syncHudVisibility();
      }
    }

    // Delayed transition to Level Clear modal so player enjoys the lantern lift
    if (this.levelClearDelay > 0) {
      this.levelClearDelay -= clampedDt;
      if (this.levelClearDelay <= 0 && this.pendingClearStats) {
        const stats = this.pendingClearStats;
        this.pendingClearStats = null;
        this.screen = 'level_clear';
        this.hud.clearTitle.innerHTML = `${this.currentLevel.name} <span>Complete!</span>`;
        this.hud.clearSubtitle.textContent =
          this.levelIndex + 1 < LEVELS.length
            ? 'Glowing lanterns lift into the indigo night sky!'
            : 'All 8 festival medallions are complete!';
        this.hud.clearBase.textContent = `+${stats.base}`;
        this.hud.clearTime.textContent = `+${stats.timeBonus}`;
        this.hud.clearLanterns.textContent = `+${stats.lanternBonus}`;
        this.hud.btnNextLevel.textContent =
          this.levelIndex + 1 < LEVELS.length ? 'Next Medallion' : 'See Festival Finale';
        this.syncHudVisibility();
      }
    }

    // Update lanterns
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i];
      l.y += l.vy * clampedDt;
      if (l.y < -120) {
        if (l.isCelebration) {
          this.lanterns.splice(i, 1);
        } else {
          l.y = this.height + 90;
          l.x = Math.random() * this.width;
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= clampedDt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vy += 95 * clampedDt;
      p.vx *= 0.98;
      p.rotation += p.vRot * clampedDt;
      p.alpha = p.life / p.maxLife;
    }
  }

  public draw(): void {
    this.metrics = this.renderer.render(this.ctx, this.assets, {
      width: this.width,
      height: this.height,
      time: this.time,
      screen: this.screen,
      level: this.currentLevel,
      axisAngleDeg: this.axisAngleDeg,
      foundAxes: this.foundAxes,
      isDraggingAxis: this.isDraggingAxis,
      mismatchFlash: this.mismatchFlash,
      grid: this.grid,
      gridEval: this.gridEval,
      hoverCell: this.hoverCell,
      hintCell: this.hintCell,
      hintTimer: this.hintTimer,
      foldPreviewProgress: this.foldPreviewProgress,
      celebrationGlow: this.celebrationGlow,
      particles: this.particles,
      lanterns: this.lanterns,
    });
  }

  private getCanvasPoint(ev: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
    };
  }

  private getGridCellAt(x: number, y: number): [number, number] | null {
    const lvl = this.currentLevel;
    if (lvl.mode !== 'grid') return null;
    const { gridLeft, gridTop, cellPx } = this.metrics;
    const c = Math.floor((x - gridLeft) / cellPx);
    const r = Math.floor((y - gridTop) / cellPx);
    if (r >= 0 && r < lvl.gridSize && c >= 0 && c < lvl.gridSize) {
      return [r, c];
    }
    return null;
  }

  private updateAxisFromPointer(x: number, y: number): void {
    const dx = x - this.metrics.cx;
    const dy = y - this.metrics.cy;
    if (Math.hypot(dx, dy) < 12) return;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    this.axisAngleDeg = snapAxisAngle(deg, 4.5);
  }

  private paintCell(r: number, c: number, val: number): void {
    const lvl = this.currentLevel;
    if (lvl.mode !== 'grid') return;
    if (isCellLocked(r, c, lvl.gridSize, lvl.mirrorType)) return;
    if (this.grid[r][c] === val) return;

    this.grid[r][c] = val;
    this.audio.playBrush(val === 1);
    this.gridEval = evaluateGrid(lvl, this.grid);

    const cx = this.metrics.gridLeft + (c + 0.5) * this.metrics.cellPx;
    const cy = this.metrics.gridTop + (r + 0.5) * this.metrics.cellPx;
    if (!this.gridEval.mismatched[r][c]) {
      this.spawnGoldenSparkles(cx, cy, 6);
    }

    if (this.gridEval.solved) {
      this.isPaintingGrid = false;
      this.completeCurrentLevel();
    }
  }

  private bindInputs(): void {
    this.canvas.addEventListener('pointerdown', (ev) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.levelClearDelay > 0) return;

      const pt = this.getCanvasPoint(ev);
      this.pointerPos = pt;
      const lvl = this.currentLevel;

      if (lvl.mode === 'axis') {
        const dist = Math.hypot(pt.x - this.metrics.cx, pt.y - this.metrics.cy);
        if (dist <= this.metrics.radius * 1.25) {
          this.isDraggingAxis = true;
          this.canvas.setPointerCapture(ev.pointerId);
          this.updateAxisFromPointer(pt.x, pt.y);
        }
      } else {
        const cell = this.getGridCellAt(pt.x, pt.y);
        if (cell) {
          const [r, c] = cell;
          if (!isCellLocked(r, c, lvl.gridSize, lvl.mirrorType)) {
            this.isPaintingGrid = true;
            this.paintValue = this.grid[r][c] === 1 ? 0 : 1;
            this.canvas.setPointerCapture(ev.pointerId);
            this.paintCell(r, c, this.paintValue);
          } else {
            this.showToast('Gold-studded tiles are the fixed pattern. Paint the mirror side!', 'info');
          }
        }
      }
    });

    this.canvas.addEventListener('pointermove', (ev) => {
      const pt = this.getCanvasPoint(ev);
      this.pointerPos = pt;
      if (this.screen !== 'playing' || this.levelClearDelay > 0) return;

      const lvl = this.currentLevel;
      if (lvl.mode === 'axis') {
        if (this.isDraggingAxis) {
          this.updateAxisFromPointer(pt.x, pt.y);
        }
      } else {
        const cell = this.getGridCellAt(pt.x, pt.y);
        this.hoverCell = cell;
        if (this.isPaintingGrid && cell) {
          this.paintCell(cell[0], cell[1], this.paintValue);
        }
      }
    });

    const endPointer = () => {
      if (this.isDraggingAxis) {
        this.isDraggingAxis = false;
        // Auto-lock when released right on an undiscovered valid symmetry line!
        const lvl = this.currentLevel;
        if (lvl.mode === 'axis') {
          const matched = matchValidAxis(this.axisAngleDeg, lvl.validAngles, 4.5);
          if (matched !== null && !this.foundAxes.some((a) => axisAngleDiff(a, matched) < 2)) {
            this.attemptLockAxis();
          }
        }
      }
      this.isPaintingGrid = false;
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);

    // Keyboard controls
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'm' || ev.key === 'M') {
        const muted = this.audio.toggleMute();
        this.hud.btnMute.textContent = muted ? '🔇' : '🔊';
        return;
      }

      if (this.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.startNewGame();
        return;
      }
      if (this.screen === 'level_clear' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.nextLevel();
        return;
      }
      if (this.screen === 'gameover' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.retryLevel();
        return;
      }
      if (this.screen === 'victory' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.startNewGame();
        return;
      }

      if (this.screen !== 'playing' || this.levelClearDelay > 0) return;

      if (this.currentLevel.mode === 'axis') {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          ev.preventDefault();
          this.axisAngleDeg = normalizeAxisAngle(this.axisAngleDeg - 5);
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          ev.preventDefault();
          this.axisAngleDeg = normalizeAxisAngle(this.axisAngleDeg + 5);
        } else if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.attemptLockAxis();
        }
      }

      if (ev.key === 'f' || ev.key === 'F') {
        this.triggerFoldPreview();
      } else if (ev.key === 'r' || ev.key === 'R') {
        this.retryLevel();
      }
    });
  }

  private getStateSnapshot(): GameStateSnapshot {
    const lvl = this.currentLevel;
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.screen === 'gameover' ? 0 : 1,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      levelName: lvl.name,
      mode: lvl.mode,
      fuseRemaining: Math.round(this.fuseRemaining * 10) / 10,
      fuseMax: this.fuseMax,
      mismatchedCount: this.gridEval ? this.gridEval.mismatchCount : 0,
      foundAxesCount: this.foundAxes.length,
      requiredAxesCount: lvl.mode === 'axis' ? lvl.validAngles.length : 0,
      currentAngleDeg: Math.round(this.axisAngleDeg),
      player: {
        x: Math.round(this.pointerPos.x),
        y: Math.round(this.pointerPos.y),
        mode: lvl.mode,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    const handle: GameHandle = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const stepSize = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepSize, remaining);
          self.step(dt);
          remaining -= dt;
        }
        self.draw();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startNewGame();
        self.draw();
      },
      loadLevel(index: number) {
        self.loadLevel(index);
        self.draw();
      },
      solveCurrentLevel() {
        self.solveCurrentLevel();
        self.draw();
      },
    };
    window.game = handle;
  }
}
