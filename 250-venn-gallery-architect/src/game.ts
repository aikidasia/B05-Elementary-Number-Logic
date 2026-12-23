import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GalleryAudio } from './audio';
import { CHAMBER_RULES, evaluatePlacement } from './geometry';
import {
  computeLayout,
  getChamberSlotPosition,
  hitTestChamber,
  type GalleryLayout,
} from './layout';
import { LEVELS } from './levels';
import { renderGallery } from './renderer';
import type {
  ChamberId,
  ConfettiPiece,
  DustParticle,
  FeedbackBanner,
  GameScreen,
  LevelConfig,
  SaveProgress,
  SculptureEntity,
  Vec2,
} from './types';

export interface HudCallbacks {
  onStateChange: () => void;
  onWin: (stars: number, movesUsed: number, maxMoves: number, score: number, hasNext: boolean) => void;
  onLose: (reason: string) => void;
}

const SAVE_KEY = 'venn_gallery_architect_v1';

export class VennGalleryGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private audio: GalleryAudio;
  private callbacks: HudCallbacks;

  public screen: GameScreen = 'title';
  public levelIndex = 0;
  public score = 0;
  public movesLeft = 7;
  public maxMoves = 7;
  public lockedChambers: ChamberId[] = [];
  public progress: SaveProgress = {
    completedStars: {},
    bestScore: 0,
    highestUnlocked: 0,
  };

  private layout: GalleryLayout;
  private sculptures: SculptureEntity[] = [];
  private activeSculpture: SculptureEntity | null = null;
  private isDragging = false;
  private pointer: Vec2 = { x: 0, y: 0 };
  private hoveredChamber: ChamberId | null = null;
  private lastHoveredChamber: ChamberId | null = null;
  private banner: FeedbackBanner | null = null;
  private confetti: ConfettiPiece[] = [];
  private particles: DustParticle[] = [];
  private winSpotlight = 0;
  private time = 0;
  private paused = false;
  private rafId = 0;
  private lastFrameMs = 0;
  private turnCounter = 0;
  private isCoarsePointer = false;
  private gamepadCooldown = 0;

  constructor(
    canvas: HTMLCanvasElement,
    audio: GalleryAudio,
    callbacks: HudCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;
    this.audio = audio;
    this.callbacks = callbacks;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches === true;

    this.layout = computeLayout(
      window.innerWidth || 1280,
      window.innerHeight || 720,
      LEVELS[0].shapes.length
    );

    this.loadLevel(0, false);
    this.resize();
    this.bindInput();
    this.hydrateProgress();
  }

  private async hydrateProgress(): Promise<void> {
    try {
      const saved = await loadState<SaveProgress>(SAVE_KEY, this.progress);
      if (saved && typeof saved === 'object') {
        this.progress = {
          completedStars: saved.completedStars ?? {},
          bestScore: saved.bestScore ?? 0,
          highestUnlocked: saved.highestUnlocked ?? 0,
        };
        this.callbacks.onStateChange();
      }
    } catch {
      // Fallback already initialized
    }
  }

  private persistProgress(): void {
    saveState(SAVE_KEY, this.progress).catch(() => {
      // Ignore storage failures
    });
  }

  public getCurrentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  public getPlacedCount(): number {
    return this.sculptures.filter((s) => s.placedChamber !== null).length;
  }

  public getTotalShapes(): number {
    return this.sculptures.length;
  }

  public getLives(): number {
    const hasShattered = this.sculptures.some((s) => s.shattered);
    return hasShattered || (this.screen === 'gameover' && this.movesLeft <= 0) ? 0 : 1;
  }

  public startGame(levelIdx = this.levelIndex): void {
    this.audio.initAndUnlock();
    this.screen = 'playing';
    this.loadLevel(levelIdx, true);
  }

  public loadLevel(index: number, notify = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.getCurrentLevel();
    this.maxMoves = lvl.maxMoves;
    this.movesLeft = lvl.maxMoves;
    this.activeSculpture = null;
    this.isDragging = false;
    this.hoveredChamber = null;
    this.lastHoveredChamber = null;
    this.banner = null;
    this.confetti = [];
    this.particles = [];
    this.winSpotlight = 0;
    this.turnCounter = 0;

    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.layout = computeLayout(w, h, lvl.shapes.length);

    this.sculptures = lvl.shapes.map((spec, idx) => {
      const ped = this.layout.pedestals[idx] ?? { x: 100, y: 200 };
      return {
        spec,
        x: ped.x,
        y: ped.y,
        homeX: ped.x,
        homeY: ped.y,
        targetX: ped.x,
        targetY: ped.y,
        placedChamber: null,
        placedSlotIndex: 0,
        lift: 0,
        scale: 1,
        cracks: 0,
        shattered: false,
        shakeTimer: 0,
        glowTimer: 0,
      };
    });

    this.rollGuards(false);

    if (notify) {
      this.callbacks.onStateChange();
    }
  }

  public restartLevel(): void {
    this.audio.initAndUnlock();
    this.screen = 'playing';
    this.loadLevel(this.levelIndex, true);
  }

  public nextLevel(): void {
    const next = (this.levelIndex + 1) % LEVELS.length;
    this.startGame(next);
  }

  public shiftGuardsAction(): void {
    if (this.screen !== 'playing') return;
    const lvl = this.getCurrentLevel();
    if (lvl.guardCount <= 0 || this.movesLeft <= 0) return;

    this.audio.initAndUnlock();
    this.movesLeft = Math.max(0, this.movesLeft - 1);
    this.turnCounter++;
    this.rollGuards(true);
    this.audio.playGuardShift();
    this.showBanner('Gallery Patrol Shifted', 'Guards moved to new chambers', 'info', 2.0);
    this.checkOutOfMoves();
    this.callbacks.onStateChange();
  }

  private rollGuards(avoidPrevious: boolean): void {
    const lvl = this.getCurrentLevel();
    if (lvl.guardCount <= 0 || lvl.guardPool.length === 0) {
      this.lockedChambers = [];
      return;
    }

    // Only pick from chambers that still have unplaced sculptures OR any in pool, ensuring variety
    const unplacedTargets = new Set(
      this.sculptures
        .filter((s) => s.placedChamber === null)
        .map((s) => s.spec.deepestChamber)
    );

    const pool = [...lvl.guardPool];
    const picked: ChamberId[] = [];
    // Deterministic-friendly pseudo-random seeded by level & turn so guards shift predictably/fairly
    let seed = (lvl.id * 97 + this.turnCounter * 31 + 13) % 997;
    const nextRand = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };

    // Never lock ALL remaining unplaced target chambers at once if we have >=2 unplaced targets
    let guardTries = 0;
    while (picked.length < lvl.guardCount && guardTries < 30) {
      guardTries++;
      const candidate = pool[Math.floor(nextRand() * pool.length)];
      if (picked.includes(candidate)) continue;
      if (avoidPrevious && this.lockedChambers.includes(candidate) && pool.length > lvl.guardCount) {
        continue;
      }
      // Avoid locking every single needed target chamber simultaneously when multiple remain
      if (unplacedTargets.size >= 2) {
        const wouldLockAll = [...unplacedTargets].every(
          (t) => t === candidate || picked.includes(t)
        );
        if (wouldLockAll) continue;
      }
      picked.push(candidate);
    }

    this.lockedChambers = picked;
  }

  public resize(): void {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const lvl = this.getCurrentLevel();
    this.layout = computeLayout(w, h, lvl.shapes.length);

    this.sculptures.forEach((sc, idx) => {
      const ped = this.layout.pedestals[idx] ?? { x: 100, y: 200 };
      sc.homeX = ped.x;
      sc.homeY = ped.y;
      if (sc.placedChamber) {
        const slot = getChamberSlotPosition(
          sc.placedChamber,
          sc.placedSlotIndex,
          this.layout
        );
        sc.targetX = slot.x;
        sc.targetY = slot.y;
        sc.x = slot.x;
        sc.y = slot.y;
      } else if (sc !== this.activeSculpture || !this.isDragging) {
        sc.targetX = ped.x;
        sc.targetY = ped.y;
        sc.x = ped.x;
        sc.y = ped.y;
      }
    });
  }

  public startLoop(): void {
    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
    this.lastFrameMs = performance.now();
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.step(dt);
    }
    this.render();
  }

  private step(dt: number): void {
    this.time += dt;
    this.pollGamepad(dt);

    // Smoothly spring sculptures toward target positions
    const lerpRate = Math.min(1, dt * 14);
    for (const sc of this.sculptures) {
      if (sc === this.activeSculpture && this.isDragging) {
        sc.x += (this.pointer.x - sc.x) * Math.min(1, dt * 28);
        sc.y += (this.pointer.y - sc.y) * Math.min(1, dt * 28);
        sc.lift += (1 - sc.lift) * Math.min(1, dt * 16);
      } else {
        sc.x += (sc.targetX - sc.x) * lerpRate;
        sc.y += (sc.targetY - sc.y) * lerpRate;
        const targetLift = sc === this.activeSculpture ? 0.65 : 0;
        sc.lift += (targetLift - sc.lift) * Math.min(1, dt * 14);
      }

      if (sc.shakeTimer > 0) sc.shakeTimer = Math.max(0, sc.shakeTimer - dt);
      if (sc.glowTimer > 0) sc.glowTimer = Math.max(0, sc.glowTimer - dt);
    }

    if (this.banner) {
      this.banner.timer -= dt;
      if (this.banner.timer <= 0) {
        this.banner = null;
      }
    }

    if (this.screen === 'win') {
      this.winSpotlight = Math.min(1, this.winSpotlight + dt * 1.8);
    }

    // Update dust particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Update confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 120 * dt;
      c.vx *= 0.99;
      c.angle += c.vAngle * dt;
      c.life -= dt;
      if (c.life <= 0 || c.y > this.layout.height + 40) {
        this.confetti.splice(i, 1);
      }
    }
  }

  public render(): void {
    const lvl = this.getCurrentLevel();
    const lightRatio =
      this.screen === 'title'
        ? 1
        : this.maxMoves > 0
        ? this.movesLeft / this.maxMoves
        : 1;

    renderGallery(this.ctx, {
      layout: this.layout,
      sculptures: this.sculptures,
      activeSculpture: this.activeSculpture,
      hoveredChamber: this.hoveredChamber,
      lockedChambers: this.lockedChambers,
      lightRatio,
      pointer: this.pointer,
      time: this.time,
      banner: this.banner,
      confetti: this.confetti,
      particles: this.particles,
      winSpotlight: this.winSpotlight,
      levelHint: lvl.hint,
      isCoarsePointer: this.isCoarsePointer,
    });
  }

  // ---------- Placement Logic (shared by pointer, tap, keyboard, and debug API) ----------

  public attemptPlacement(sculpture: SculptureEntity, chamberId: ChamberId): string {
    if (this.screen !== 'playing' || sculpture.placedChamber !== null) {
      return 'ignored';
    }

    // Check if chamber is locked by a shifting gallery guard
    if (this.lockedChambers.includes(chamberId)) {
      sculpture.targetX = sculpture.homeX;
      sculpture.targetY = sculpture.homeY;
      sculpture.shakeTimer = 0.3;
      this.audio.playBounceInvalid();
      this.showBanner(
        `${CHAMBER_RULES[chamberId].name} is Locked by Guard`,
        'Place another sculpture first or tap Shift Patrol',
        'warn',
        2.6
      );
      return 'locked';
    }

    const evalRes = evaluatePlacement(sculpture.spec, chamberId);

    // Every placement attempt into an unlocked chamber consumes 1 move
    this.movesLeft = Math.max(0, this.movesLeft - 1);
    this.turnCounter++;

    if (evalRes.isDeepest) {
      // Valid & deepest placement!
      const existingInChamber = this.sculptures.filter(
        (s) => s.placedChamber === chamberId
      ).length;
      const slot = getChamberSlotPosition(chamberId, existingInChamber, this.layout);
      sculpture.placedChamber = chamberId;
      sculpture.placedSlotIndex = existingInChamber;
      sculpture.targetX = slot.x;
      sculpture.targetY = slot.y;
      sculpture.glowTimer = 0.9;

      const depthBonus = CHAMBER_RULES[chamberId].depth * 40;
      const delicateBonus = sculpture.spec.delicate ? 60 : 0;
      this.score += 100 + depthBonus + delicateBonus;

      this.audio.playValidPlace(CHAMBER_RULES[chamberId].depth);
      this.spawnDustBurst(slot.x, slot.y, '#e3b857', 16);
      this.showBanner(
        `${sculpture.spec.name} Curated!`,
        `Deepest chamber: ${CHAMBER_RULES[chamberId].name}`,
        'success',
        2.1
      );

      if (this.getPlacedCount() >= this.getTotalShapes()) {
        this.handleWin();
      } else {
        this.rollGuards(true);
        this.checkOutOfMoves();
      }
      this.callbacks.onStateChange();
      return 'placed';
    }

    // Bounce back to marble pedestal
    sculpture.targetX = sculpture.homeX;
    sculpture.targetY = sculpture.homeY;
    sculpture.shakeTimer = 0.35;

    if (evalRes.valid && !evalRes.isDeepest) {
      // Valid outer chamber, but can go deeper! Does not crack delicate artifacts.
      this.audio.playDeeperHint();
      this.showBanner(
        'Can Go Deeper!',
        evalRes.deepestHint,
        'warn',
        3.0
      );
      this.rollGuards(true);
      this.checkOutOfMoves();
      this.callbacks.onStateChange();
      return 'not_deepest';
    }

    // Invalid chamber placement
    const reason = evalRes.failingReasons[0] ?? 'Does not meet chamber rules';
    this.spawnDustBurst(sculpture.x, sculpture.y, '#d6654e', 10);

    if (sculpture.spec.delicate) {
      sculpture.cracks += 1;
      this.audio.playCrack();
      if (sculpture.cracks >= 2) {
        sculpture.shattered = true;
        this.screen = 'gameover';
        this.audio.playLoseDim();
        this.showBanner(
          'Delicate Artifact Shattered!',
          reason,
          'error',
          3.5
        );
        this.callbacks.onStateChange();
        this.callbacks.onLose(
          `The delicate ${sculpture.spec.name} shattered after two invalid placements (${reason}).`
        );
        return 'shattered';
      } else {
        this.showBanner(
          `Invalid: ${reason}`,
          'Delicate artifact cracked (1/2) — one more mistake will shatter it!',
          'error',
          3.4
        );
      }
    } else {
      this.audio.playBounceInvalid();
      this.showBanner(
        `Invalid for ${CHAMBER_RULES[chamberId].name}`,
        reason,
        'error',
        3.0
      );
    }

    this.rollGuards(true);
    this.checkOutOfMoves();
    this.callbacks.onStateChange();
    return 'invalid';
  }

  public placeShapeById(shapeId: string, chamberId: ChamberId): string {
    const sc = this.sculptures.find((s) => s.spec.id === shapeId);
    if (!sc) return 'not_found';
    return this.attemptPlacement(sc, chamberId);
  }

  private checkOutOfMoves(): void {
    if (
      this.screen === 'playing' &&
      this.movesLeft <= 0 &&
      this.getPlacedCount() < this.getTotalShapes()
    ) {
      this.screen = 'gameover';
      this.audio.playLoseDim();
      this.callbacks.onStateChange();
      this.callbacks.onLose(
        'The gallery lights dimmed out before all sculptures reached their chambers.'
      );
    }
  }

  private handleWin(): void {
    this.screen = 'win';
    this.lockedChambers = [];
    this.activeSculpture = null;
    this.isDragging = false;

    const movesUsed = this.maxMoves - this.movesLeft;
    const perfectMoves = this.getTotalShapes();
    const anyCracks = this.sculptures.some((s) => s.cracks > 0);
    let stars = 1;
    if (movesUsed <= perfectMoves + 1 && !anyCracks) stars = 3;
    else if (movesUsed <= perfectMoves + 3) stars = 2;

    const efficiencyBonus = this.movesLeft * 35;
    this.score += efficiencyBonus;

    const lvlId = this.getCurrentLevel().id;
    const prevStars = this.progress.completedStars[lvlId] ?? 0;
    this.progress.completedStars[lvlId] = Math.max(prevStars, stars);
    this.progress.bestScore = Math.max(this.progress.bestScore, this.score);
    this.progress.highestUnlocked = Math.max(
      this.progress.highestUnlocked,
      Math.min(LEVELS.length - 1, this.levelIndex + 1)
    );
    this.persistProgress();

    this.audio.playWinBrass();
    this.spawnCelebrationConfetti();
    this.callbacks.onStateChange();
    this.callbacks.onWin(
      stars,
      movesUsed,
      this.maxMoves,
      this.score,
      this.levelIndex < LEVELS.length - 1
    );
  }

  private showBanner(
    text: string,
    subtext: string | undefined,
    tone: FeedbackBanner['tone'],
    duration: number
  ): void {
    this.banner = { text, subtext, tone, timer: duration, maxTimer: duration };
  }

  private spawnDustBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 40 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 2.5 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  private spawnCelebrationConfetti(): void {
    const colors = ['#e6b85c', '#2b7a78', '#d97b54', '#9c6fa8', '#4c8cb5', '#fff8e8'];
    const kinds: ConfettiPiece['kind'][] = ['square', 'rhombus', 'rect'];
    const cx = this.layout.venn.x + this.layout.venn.w * 0.5;
    const cy = this.layout.venn.y + this.layout.venn.h * 0.32;

    for (let i = 0; i < 68; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.4;
      const spd = 120 + Math.random() * 260;
      this.confetti.push({
        x: cx + (Math.random() - 0.5) * 140,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 6 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 9,
        color: colors[i % colors.length],
        kind: kinds[i % kinds.length],
        life: 2.6 + Math.random() * 1.6,
      });
    }
  }

  // ---------- Pointer, Touch, Keyboard & Gamepad Controls ----------

  private bindInput(): void {
    const getCanvasPos = (e: PointerEvent): Vec2 => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing') return;
      this.audio.initAndUnlock();
      const pos = getCanvasPos(e);
      this.pointer = pos;

      // 1. Check if grabbing an unplaced sculpture
      const hit = this.hitTestSculpture(pos.x, pos.y);
      if (hit) {
        this.activeSculpture = hit;
        this.isDragging = true;
        this.hoveredChamber = hitTestChamber(pos.x, pos.y, this.layout);
        this.audio.playPickup();
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events
        }
        return;
      }

      // 2. Tap-to-place support: if a sculpture is already selected, tapping a chamber places it!
      if (this.activeSculpture && !this.isDragging) {
        const ch = hitTestChamber(pos.x, pos.y, this.layout);
        if (ch) {
          const sc = this.activeSculpture;
          this.activeSculpture = null;
          this.hoveredChamber = null;
          this.attemptPlacement(sc, ch);
        } else {
          this.activeSculpture = null;
          this.hoveredChamber = null;
        }
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pos = getCanvasPos(e);
      this.pointer = pos;
      if (this.screen !== 'playing') return;

      const ch = hitTestChamber(pos.x, pos.y, this.layout);
      this.hoveredChamber = ch;

      if (this.isDragging && this.activeSculpture && ch !== this.lastHoveredChamber) {
        this.lastHoveredChamber = ch;
        if (ch) {
          const ev = evaluatePlacement(this.activeSculpture.spec, ch);
          this.audio.playGateTick(ev.valid && !this.lockedChambers.includes(ch));
        }
      }

      // Cursor affordance
      if (this.isDragging) {
        this.canvas.style.cursor = 'grabbing';
      } else if (this.hitTestSculpture(pos.x, pos.y)) {
        this.canvas.style.cursor = 'grab';
      } else {
        this.canvas.style.cursor = 'default';
      }
    });

    const releasePointer = (e: PointerEvent) => {
      if (!this.isDragging || !this.activeSculpture) return;
      const pos = getCanvasPos(e);
      this.pointer = pos;
      const sc = this.activeSculpture;
      this.isDragging = false;
      this.canvas.style.cursor = 'default';

      const ch = hitTestChamber(pos.x, pos.y, this.layout);
      if (ch) {
        this.activeSculpture = null;
        this.hoveredChamber = null;
        this.attemptPlacement(sc, ch);
      } else {
        // Keep selected if barely dragged (tap-to-select), otherwise return home
        const distFromHome = Math.hypot(pos.x - sc.homeX, pos.y - sc.homeY);
        sc.targetX = sc.homeX;
        sc.targetY = sc.homeY;
        if (distFromHome > 38) {
          this.activeSculpture = null;
        }
      }
    };

    this.canvas.addEventListener('pointerup', releasePointer);
    this.canvas.addEventListener('pointercancel', releasePointer);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'r' || e.key === 'R') {
        if (this.screen === 'playing' || this.screen === 'gameover') {
          this.restartLevel();
        }
      } else if (e.key === 'Tab' && this.screen === 'playing') {
        e.preventDefault();
        this.cycleSelectedSculpture(e.shiftKey ? -1 : 1);
      } else if (e.key === ' ' && this.screen === 'playing') {
        const lvl = this.getCurrentLevel();
        if (lvl.guardCount > 0) {
          e.preventDefault();
          this.shiftGuardsAction();
        }
      }
    });
  }

  private cycleSelectedSculpture(dir: number): void {
    const unplaced = this.sculptures.filter((s) => s.placedChamber === null);
    if (unplaced.length === 0) return;
    const idx = this.activeSculpture ? unplaced.indexOf(this.activeSculpture) : -1;
    const nextIdx = (idx + dir + unplaced.length) % unplaced.length;
    this.activeSculpture = unplaced[nextIdx];
    this.audio.playPickup();
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || typeof navigator === 'undefined' || !navigator.getGamepads) {
      return;
    }
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    const ax = Math.abs(gp.axes[0] ?? 0) > 0.2 ? gp.axes[0] : 0;
    const ay = Math.abs(gp.axes[1] ?? 0) > 0.2 ? gp.axes[1] : 0;
    if (ax !== 0 || ay !== 0) {
      this.pointer.x = Math.max(0, Math.min(this.layout.width, this.pointer.x + ax * 420 * dt));
      this.pointer.y = Math.max(0, Math.min(this.layout.height, this.pointer.y + ay * 420 * dt));
      this.hoveredChamber = hitTestChamber(this.pointer.x, this.pointer.y, this.layout);
    }

    if (this.gamepadCooldown <= 0) {
      if (gp.buttons[4]?.pressed || gp.buttons[5]?.pressed) {
        this.cycleSelectedSculpture(gp.buttons[5]?.pressed ? 1 : -1);
        this.gamepadCooldown = 0.25;
      } else if (gp.buttons[0]?.pressed && this.activeSculpture && this.hoveredChamber) {
        const sc = this.activeSculpture;
        this.activeSculpture = null;
        this.attemptPlacement(sc, this.hoveredChamber);
        this.gamepadCooldown = 0.3;
      }
    }
  }

  private hitTestSculpture(x: number, y: number): SculptureEntity | null {
    const hitR = Math.max(this.layout.shapeRadius * 1.35, 32);
    for (let i = this.sculptures.length - 1; i >= 0; i--) {
      const sc = this.sculptures[i];
      if (sc.placedChamber !== null) continue;
      if (Math.hypot(x - sc.x, y - sc.y) <= hitR) {
        return sc;
      }
    }
    return null;
  }

  public getPointer(): Vec2 {
    return this.pointer;
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
  }
}
