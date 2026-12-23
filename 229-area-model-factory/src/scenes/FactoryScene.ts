import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import type {
  ActiveBuffs,
  ActiveSlotId,
  AssemblyPhase,
  BeltJamState,
  BoxSlotId,
  FactorySnapshot,
  GameScreen,
  MultiplicationOrder,
  PowerUpInventory,
  PowerUpType,
  RailSlotId,
} from '../types';
import { generateOrder, getBoxEquation, getRailHint } from '../mathOrders';
import type { FactoryAudio } from '../audioManager';

interface BayLayout {
  playW: number;
  topSafe: number;
  bottomSafe: number;
  bayX: number;
  bayY: number;
  bayW: number;
  bayH: number;
  railThick: number;
  gridX: number;
  gridY: number;
  gridW: number;
  gridH: number;
  splitX: number;
  splitY: number;
  beltY: number;
  beltH: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface FloatingText {
  textObj: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const BOX_COLORS: Record<BoxSlotId, { fill: number; border: number; label: string }> = {
  tt: { fill: 0x0c4a6e, border: 0x38bdf8, label: 'TENS × TENS' },
  ot: { fill: 0x064e3b, border: 0x34d399, label: 'ONES × TENS' },
  to: { fill: 0x78350f, border: 0xfbbf24, label: 'TENS × ONES' },
  oo: { fill: 0x831843, border: 0xf472b6, label: 'ONES × ONES' },
};

const RAIL_ORDER: RailSlotId[] = ['topTens', 'topOnes', 'leftTens', 'leftOnes'];
const BOX_ORDER: BoxSlotId[] = ['tt', 'ot', 'to', 'oo'];

export class FactoryScene extends Phaser.Scene {
  public eventsBus = new EventEmitter();
  private audio!: FactoryAudio;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private bestScore = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private streak = 0;
  private maxStreak = 0;
  private cratesShipped = 0;
  private phase: AssemblyPhase = 'rails';
  private order: MultiplicationOrder = generateOrder(1);
  private activeSlot: ActiveSlotId = 'topTens';
  private inputBuffer = '';
  private railValues: Record<RailSlotId, number | null> = {
    topTens: null,
    topOnes: null,
    leftTens: null,
    leftOnes: null,
  };
  private railLocked: Record<RailSlotId, boolean> = {
    topTens: false,
    topOnes: false,
    leftTens: false,
    leftOnes: false,
  };
  private boxValues: Record<BoxSlotId, number | null> = {
    tt: null,
    ot: null,
    to: null,
    oo: null,
  };
  private mismatchedBoxes: BoxSlotId[] = [];
  private mismatchShake = 0;
  private boxExpandAnim = 0; // 0 -> 1 when rails lock
  private weldTimer = 0;
  private weldMatched = false;
  private launchTimer = 0;
  private jam: BeltJamState = { active: false, progress: 0, timeLeft: 0, maxTime: 13 };
  private powerUps: PowerUpInventory = { overclock: 1, magnet: 2, shield: 1 };
  private buffs: ActiveBuffs = { overclockCratesLeft: 0, shieldActive: false };
  private coachMessage = 'Split 24 into tens and ones along the Top Rail.';
  private coachTone: 'info' | 'warn' | 'success' = 'info';
  private simClock = 0;
  private conveyorOffset = 0;
  private isPaused = false;
  private ordersUntilJam = 2;

  // Display objects
  private floorTile!: Phaser.GameObjects.TileSprite;
  private beltGfx!: Phaser.GameObjects.Graphics;
  private bayGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private leftArm!: Phaser.GameObjects.Image;
  private rightArm!: Phaser.GameObjects.Image;
  private crateSprite!: Phaser.GameObjects.Image;
  private jamSprite!: Phaser.GameObjects.Image;
  private jamLabel!: Phaser.GameObjects.Text;
  private railTexts!: Record<RailSlotId, Phaser.GameObjects.Text>;
  private railSubTexts!: Record<RailSlotId, Phaser.GameObjects.Text>;
  private railPlusTexts!: { top: Phaser.GameObjects.Text; left: Phaser.GameObjects.Text };
  private boxEqTexts!: Record<BoxSlotId, Phaser.GameObjects.Text>;
  private boxValTexts!: Record<BoxSlotId, Phaser.GameObjects.Text>;
  private sumPromptText!: Phaser.GameObjects.Text;
  private sumValText!: Phaser.GameObjects.Text;

  private layout!: BayLayout;
  private sparks: Spark[] = [];
  private floatingTexts: FloatingText[] = [];
  private leftArmPos = { x: 0, y: 0, rot: 0 };
  private rightArmPos = { x: 0, y: 0, rot: Math.PI };
  private lastSwipeMs = 0;
  private jamPointerDown = false;
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'FactoryScene' });
  }

  public attachAudio(audio: FactoryAudio, savedBestScore: number): void {
    this.audio = audio;
    this.bestScore = savedBestScore;
  }

  public preload(): void {
    this.load.image('factory_floor', 'assets/backgrounds/factory_floor.png');
    this.load.image('robotic_arm', 'assets/sprites/robotic_arm.png');
    this.load.image('crate_completed', 'assets/sprites/crate_completed.png');
    this.load.image('jam_gear', 'assets/sprites/jam_gear.png');
    this.load.image('powerup_overclock', 'assets/sprites/powerup_overclock.png');
    this.load.image('powerup_magnet', 'assets/sprites/powerup_magnet.png');
    this.load.image('powerup_shield', 'assets/sprites/powerup_shield.png');
  }

  public create(): void {
    this.sparks = [];
    this.floatingTexts = [];
    this.simClock = 0;
    this.conveyorOffset = 0;
    this.isPaused = false;

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Tileable futuristic factory floor
    this.floorTile = this.add.tileSprite(0, 0, w, h, 'factory_floor').setOrigin(0, 0);
    this.floorTile.setTint(0x9fb2c7);
    this.floorTile.setTileScale(0.38, 0.38);

    // 2. Graphics layers
    this.beltGfx = this.add.graphics();
    this.bayGfx = this.add.graphics();

    // 3. Rail & Box text labels (positioned dynamically in layout)
    const fontFamily = '"Chakra Petch", sans-serif';
    this.railTexts = {
      topTens: this.add.text(0, 0, '?', { fontFamily, fontSize: '24px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
      topOnes: this.add.text(0, 0, '?', { fontFamily, fontSize: '24px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
      leftTens: this.add.text(0, 0, '?', { fontFamily, fontSize: '24px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
      leftOnes: this.add.text(0, 0, '?', { fontFamily, fontSize: '24px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
    };
    this.railSubTexts = {
      topTens: this.add.text(0, 0, 'TENS', { fontFamily, fontSize: '10px', fontStyle: 'bold', color: '#7dd3fc' }).setOrigin(0.5),
      topOnes: this.add.text(0, 0, 'ONES', { fontFamily, fontSize: '10px', fontStyle: 'bold', color: '#6ee7b7' }).setOrigin(0.5),
      leftTens: this.add.text(0, 0, 'TENS', { fontFamily, fontSize: '10px', fontStyle: 'bold', color: '#7dd3fc' }).setOrigin(0.5),
      leftOnes: this.add.text(0, 0, 'ONES', { fontFamily, fontSize: '10px', fontStyle: 'bold', color: '#fcd34d' }).setOrigin(0.5),
    };
    this.railPlusTexts = {
      top: this.add.text(0, 0, '+', { fontFamily, fontSize: '22px', fontStyle: 'bold', color: '#38bdf8' }).setOrigin(0.5),
      left: this.add.text(0, 0, '+', { fontFamily, fontSize: '22px', fontStyle: 'bold', color: '#38bdf8' }).setOrigin(0.5),
    };

    this.boxEqTexts = {
      tt: this.add.text(0, 0, '', { fontFamily, fontSize: '15px', fontStyle: 'bold', color: '#bae6fd' }).setOrigin(0.5),
      ot: this.add.text(0, 0, '', { fontFamily, fontSize: '14px', fontStyle: 'bold', color: '#a7f3d0' }).setOrigin(0.5),
      to: this.add.text(0, 0, '', { fontFamily, fontSize: '14px', fontStyle: 'bold', color: '#fde68a' }).setOrigin(0.5),
      oo: this.add.text(0, 0, '', { fontFamily, fontSize: '13px', fontStyle: 'bold', color: '#fbcfe8' }).setOrigin(0.5),
    };
    this.boxValTexts = {
      tt: this.add.text(0, 0, '', { fontFamily, fontSize: '30px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
      ot: this.add.text(0, 0, '', { fontFamily, fontSize: '24px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
      to: this.add.text(0, 0, '', { fontFamily, fontSize: '24px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
      oo: this.add.text(0, 0, '', { fontFamily, fontSize: '20px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5),
    };

    // 4. Completed Crate sprite (shown during launch)
    this.crateSprite = this.add.image(0, 0, 'crate_completed').setVisible(false).setDepth(15);

    // 5. Final Sum overlay texts (drawn on top of welded crate during summing phase)
    this.sumPromptText = this.add
      .text(0, 0, '', {
        fontFamily,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#bae6fd',
        stroke: '#07101d',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(18)
      .setVisible(false);
    this.sumValText = this.add
      .text(0, 0, '', {
        fontFamily,
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#fde047',
        stroke: '#07101d',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(18)
      .setVisible(false);

    // 6. Overhead Robotic Assembly Arms (left & right gantries)
    this.leftArm = this.add.image(0, 0, 'robotic_arm').setOrigin(0.14, 0.5).setDepth(20);
    this.rightArm = this.add.image(0, 0, 'robotic_arm').setOrigin(0.14, 0.5).setDepth(20);

    // 7. Belt Jam Hazard Sprite
    this.jamSprite = this.add
      .image(0, 0, 'jam_gear')
      .setDepth(24)
      .setVisible(false)
      .setInteractive({ useHandCursor: true });
    this.jamLabel = this.add
      .text(0, 0, 'JAM! TAP / SWIPE', {
        fontFamily,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#991b1b',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setVisible(false);

    // 8. Top FX graphics (sparks, weld arcs, shield dome, jam progress ring)
    this.fxGfx = this.add.graphics().setDepth(30);

    // Pointer interaction for direct slot selection & belt jam tap/swipe
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.isPaused) return;
      if (this.jam.active) {
        const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.jamSprite.x, this.jamSprite.y);
        if (dist <= this.jamSprite.displayWidth * 0.72) {
          this.jamPointerDown = true;
          this.hitBeltJam(22, pointer.x, pointer.y);
          return;
        }
      }
      this.handleCanvasTap(pointer.x, pointer.y);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.isPaused || !this.jam.active) return;
      if (!pointer.isDown && !this.jamPointerDown) return;
      const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.jamSprite.x, this.jamSprite.y);
      const now = performance.now();
      if (dist <= this.jamSprite.displayWidth * 0.75 && now - this.lastSwipeMs > 120) {
        this.lastSwipeMs = now;
        this.hitBeltJam(18, pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', () => {
      this.jamPointerDown = false;
    });

    this.computeLayout();
    this.resetArmsToRest();
    this.drawScene();

    this.onResizeBound = () => {
      this.computeLayout();
      this.drawScene();
    };
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.eventsBus.emit('ready');
    this.emitSnapshot();
  }

  public startNewShift(): void {
    this.screen = 'playing';
    this.score = 0;
    this.lives = this.maxLives;
    this.streak = 0;
    this.maxStreak = 0;
    this.cratesShipped = 0;
    this.powerUps = { overclock: 1, magnet: 2, shield: 1 };
    this.buffs = { overclockCratesLeft: 0, shieldActive: false };
    this.jam = { active: false, progress: 0, timeLeft: 0, maxTime: 13 };
    this.ordersUntilJam = 2;
    this.isPaused = false;
    this.loadOrder(1);
    this.audio?.unlockAndStartBgm();
    this.audio?.play('snap');
    this.emitSnapshot();
  }

  private loadOrder(orderNum: number): void {
    this.order = generateOrder(orderNum);
    this.phase = 'rails';
    this.activeSlot = 'topTens';
    this.inputBuffer = '';
    this.railValues = { topTens: null, topOnes: null, leftTens: null, leftOnes: null };
    this.railLocked = { topTens: false, topOnes: false, leftTens: false, leftOnes: false };
    this.boxValues = { tt: null, ot: null, to: null, oo: null };
    this.mismatchedBoxes = [];
    this.mismatchShake = 0;
    this.boxExpandAnim = 0;
    this.weldTimer = 0;
    this.launchTimer = 0;
    this.crateSprite.setVisible(false);
    this.sumPromptText.setVisible(false);
    this.sumValText.setVisible(false);
    this.setCoach(`Step 1: Split ${this.order.factorA} into tens + ones on the Top Rail.`, 'info');
    this.computeLayout();
    this.emitSnapshot();
  }

  public getSnapshot(): FactorySnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.lives,
      maxLives: this.maxLives,
      streak: this.streak,
      maxStreak: this.maxStreak,
      cratesShipped: this.cratesShipped,
      phase: this.phase,
      order: this.order,
      activeSlot: this.activeSlot,
      inputBuffer: this.inputBuffer,
      railValues: { ...this.railValues },
      railLocked: { ...this.railLocked },
      boxValues: { ...this.boxValues },
      mismatchedBoxes: [...this.mismatchedBoxes],
      jam: { ...this.jam },
      powerUps: { ...this.powerUps },
      buffs: { ...this.buffs },
      coachMessage: this.coachMessage,
      coachTone: this.coachTone,
      player: { x: Math.round(this.leftArmPos.x), y: Math.round(this.leftArmPos.y) },
    };
  }

  private emitSnapshot(): void {
    this.eventsBus.emit('state', this.getSnapshot());
  }

  private setCoach(msg: string, tone: 'info' | 'warn' | 'success'): void {
    this.coachMessage = msg;
    this.coachTone = tone;
  }

  // ==================== INPUT ACTIONS ====================

  public inputDigit(digit: string): void {
    if (this.screen !== 'playing' || this.isPaused) return;
    if (this.phase === 'welding' || this.phase === 'launching') return;
    const maxLen = this.phase === 'rails' ? 2 : 4;
    if (this.inputBuffer.length >= maxLen) return;
    if (this.inputBuffer === '0') {
      this.inputBuffer = digit;
    } else {
      this.inputBuffer += digit;
    }
    this.audio?.play('click');
    this.emitSnapshot();
  }

  public inputBackspace(): void {
    if (this.screen !== 'playing' || this.isPaused) return;
    if (this.inputBuffer.length > 0) {
      this.inputBuffer = this.inputBuffer.slice(0, -1);
      this.audio?.play('click', 0.85);
      this.emitSnapshot();
    }
  }

  public selectSlot(slot: ActiveSlotId): void {
    if (this.screen !== 'playing' || this.isPaused) return;
    if (this.phase === 'rails' && RAIL_ORDER.includes(slot as RailSlotId)) {
      const rSlot = slot as RailSlotId;
      if (this.railLocked[rSlot]) return;
      this.activeSlot = rSlot;
      this.inputBuffer = this.railValues[rSlot] !== null ? String(this.railValues[rSlot]) : '';
      this.audio?.play('click', 1.1);
      this.emitSnapshot();
    } else if (this.phase === 'boxes' && BOX_ORDER.includes(slot as BoxSlotId)) {
      const bSlot = slot as BoxSlotId;
      // Save current buffer if non-empty before switching
      if (BOX_ORDER.includes(this.activeSlot as BoxSlotId) && this.inputBuffer !== '') {
        this.boxValues[this.activeSlot as BoxSlotId] = parseInt(this.inputBuffer, 10);
      }
      this.activeSlot = bSlot;
      this.inputBuffer = this.boxValues[bSlot] !== null ? String(this.boxValues[bSlot]) : '';
      this.audio?.play('click', 1.1);
      this.emitSnapshot();
    }
  }

  public confirmCurrentInput(): void {
    if (this.screen !== 'playing' || this.isPaused) return;
    if (this.jam.active) {
      this.hitBeltJam(25, this.jamSprite.x, this.jamSprite.y);
      return;
    }

    if (this.phase === 'rails') {
      this.confirmRailSlot();
    } else if (this.phase === 'boxes') {
      this.confirmBoxSlot();
    } else if (this.phase === 'summing') {
      this.confirmFinalSum();
    }
  }

  public triggerPrimaryAction(): void {
    if (this.screen !== 'playing' || this.isPaused) return;
    if (this.jam.active) {
      this.hitBeltJam(26, this.jamSprite.x, this.jamSprite.y);
      return;
    }
    if (this.phase === 'rails') {
      this.confirmRailSlot();
    } else if (this.phase === 'boxes') {
      // Commit active input if any
      if (BOX_ORDER.includes(this.activeSlot as BoxSlotId) && this.inputBuffer !== '') {
        this.boxValues[this.activeSlot as BoxSlotId] = parseInt(this.inputBuffer, 10);
        this.inputBuffer = '';
      }
      if (this.areAllBoxesFilled()) {
        this.triggerSummingPress();
      } else {
        this.setCoach('Fill all 4 proportional sub-modules before firing the Summing Press!', 'warn');
        this.audio?.play('weld_fail', 1.1);
        this.emitSnapshot();
      }
    } else if (this.phase === 'summing') {
      this.confirmFinalSum();
    }
  }

  private confirmRailSlot(): void {
    if (this.inputBuffer === '') return;
    const slot = this.activeSlot as RailSlotId;
    const val = parseInt(this.inputBuffer, 10);
    const expected = this.order[slot];
    const factor = slot.startsWith('top') ? this.order.factorA : this.order.factorB;

    if (val === expected) {
      this.railValues[slot] = val;
      this.railLocked[slot] = true;
      this.inputBuffer = '';
      this.audio?.play('snap');
      const pt = this.getSlotCenter(slot);
      this.spawnSparks(pt.x, pt.y, 12, 0x38bdf8);

      // Advance to next unlocked rail slot
      const next = RAIL_ORDER.find((r) => !this.railLocked[r]);
      if (next) {
        this.activeSlot = next;
        const nextFactor = next.startsWith('top') ? this.order.factorA : this.order.factorB;
        const sideLabel = next.startsWith('top') ? 'Top Rail' : 'Left Rail';
        this.setCoach(`Locked ${val}! Now enter the ${next.endsWith('Tens') ? 'tens' : 'ones'} part of ${nextFactor} on the ${sideLabel}.`, 'success');
      } else {
        // All 4 rails locked -> expand proportional 4-region area model!
        this.phase = 'boxes';
        this.boxExpandAnim = 0;
        this.activeSlot = 'tt';
        this.inputBuffer = '';
        this.setCoach(`Rails locked! Fill all 4 partial products, then fire the WELD PRESS.`, 'success');
      }
    } else {
      this.audio?.play('weld_fail', 1.15);
      const pt = this.getSlotCenter(slot);
      this.spawnSparks(pt.x, pt.y, 10, 0xf87171);
      this.setCoach(getRailHint(slot, val, expected, factor), 'warn');
      this.inputBuffer = '';
    }
    this.emitSnapshot();
  }

  private confirmBoxSlot(): void {
    const slot = this.activeSlot as BoxSlotId;
    if (this.inputBuffer !== '') {
      this.boxValues[slot] = parseInt(this.inputBuffer, 10);
      // Clear mismatch highlight on this box once edited
      this.mismatchedBoxes = this.mismatchedBoxes.filter((b) => b !== slot);
      this.inputBuffer = '';
      this.audio?.play('snap', 0.95);
    }

    // Move to next empty or mismatched box
    const nextMismatch = this.mismatchedBoxes[0];
    if (nextMismatch) {
      this.activeSlot = nextMismatch;
      this.inputBuffer = '';
      this.emitSnapshot();
      return;
    }

    const idx = BOX_ORDER.indexOf(slot);
    const nextEmpty =
      BOX_ORDER.slice(idx + 1).find((b) => this.boxValues[b] === null) ??
      BOX_ORDER.find((b) => this.boxValues[b] === null);

    if (nextEmpty) {
      this.activeSlot = nextEmpty;
      this.inputBuffer = '';
      this.setCoach(`Set ${getBoxEquation(this.order, nextEmpty)} in the highlighted module.`, 'info');
    } else {
      // All 4 filled -> ready for Summing Press (pressing Enter again fires it!)
      this.setCoach('All 4 modules loaded! Hit WELD & SUM PRESS (or press Enter) to weld!', 'success');
      // If user hit Enter with empty buffer and all 4 filled, trigger weld immediately
      this.triggerSummingPress();
      return;
    }
    this.emitSnapshot();
  }

  public areAllBoxesFilled(): boolean {
    return BOX_ORDER.every((b) => this.boxValues[b] !== null);
  }

  private triggerSummingPress(): void {
    this.phase = 'welding';
    this.weldTimer = 0.65;
    const wrong = BOX_ORDER.filter((b) => this.boxValues[b] !== this.order.partials[b]);
    this.weldMatched = wrong.length === 0;
    this.mismatchedBoxes = wrong;

    if (this.weldMatched) {
      this.audio?.play('weld_ok');
      this.setCoach('WELDING FLUSH! All four partial products match!', 'success');
      this.spawnSparks(this.layout.splitX, this.layout.splitY, 26, 0x38bdf8);
    } else {
      this.audio?.play('weld_fail');
      this.mismatchShake = 0.55;
      this.streak = 0;
      for (const b of wrong) {
        const pt = this.getSlotCenter(b);
        this.spawnSparks(pt.x, pt.y, 18, 0xf97316);
      }
      const eq = getBoxEquation(this.order, wrong[0]);
      this.setCoach(`MISMATCH! Module ${eq} physically refused to weld flush — fix highlighted region!`, 'warn');
    }
    this.emitSnapshot();
  }

  private confirmFinalSum(): void {
    if (this.inputBuffer === '') return;
    const val = parseInt(this.inputBuffer, 10);
    if (val === this.order.total) {
      this.launchCompletedCrate();
    } else {
      this.audio?.play('weld_fail', 1.05);
      this.spawnSparks(this.layout.gridX + this.layout.gridW / 2, this.layout.gridY + this.layout.gridH / 2, 16, 0xf87171);
      const p = this.order.partials;
      this.setCoach(`Not quite ${val}! Add ${p.tt} + ${p.ot} + ${p.to} + ${p.oo} carefully.`, 'warn');
      this.inputBuffer = '';
      this.emitSnapshot();
    }
  }

  private launchCompletedCrate(): void {
    this.phase = 'launching';
    this.launchTimer = 1.15;
    this.cratesShipped += 1;
    this.streak += 1;
    if (this.streak > this.maxStreak) this.maxStreak = this.streak;

    const basePts = 150 + this.order.orderNumber * 20;
    const streakMult = Math.min(4, 1 + Math.floor((this.streak - 1) / 2));
    const overclockMult = this.buffs.overclockCratesLeft > 0 ? 2 : 1;
    const earned = basePts * streakMult * overclockMult;
    this.score += earned;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.eventsBus.emit('bestScore', this.bestScore);
    }

    if (this.buffs.overclockCratesLeft > 0) {
      this.buffs.overclockCratesLeft -= 1;
    }

    // Reward power-ups on streak milestones
    let bonusMsg = '';
    if (this.streak > 0 && this.streak % 3 === 0) {
      this.powerUps.overclock += 1;
      bonusMsg = ' +1 OVERCLOCK!';
    } else if (this.cratesShipped % 2 === 0) {
      this.powerUps.magnet += 1;
      bonusMsg = ' +1 MAGNET!';
    }

    // Position completed crate over the grid
    const cx = this.layout.gridX + this.layout.gridW / 2;
    const cy = this.layout.gridY + this.layout.gridH / 2;
    this.crateSprite.setPosition(cx, cy);
    const targetScale = Math.min(this.layout.gridW, this.layout.gridH) / 340;
    this.crateSprite.setScale(targetScale).setVisible(true).setAlpha(1);
    this.sumPromptText.setVisible(false);
    this.sumValText.setVisible(false);

    this.audio?.play('launch');
    this.spawnSparks(cx, cy, 30, 0x34d399);
    this.spawnFloatingText(cx, cy - 30, `+${earned}${overclockMult > 1 ? ' (2× OVERCLOCK!)' : ''}`, '#fde047');
    this.setCoach(`CRATE SHIPPED! ${this.order.factorA} × ${this.order.factorB} = ${this.order.total}!${bonusMsg}`, 'success');
    this.emitSnapshot();
  }

  // ==================== POWER-UPS & BELT JAMS ====================

  public usePowerUp(type: PowerUpType): void {
    if (this.screen !== 'playing' || this.isPaused) return;
    if (this.powerUps[type] <= 0) return;

    if (type === 'overclock') {
      this.powerUps.overclock -= 1;
      this.buffs.overclockCratesLeft += 2;
      this.audio?.play('powerup');
      this.spawnSparks(this.layout.gridX + this.layout.gridW / 2, this.layout.gridY + this.layout.gridH / 2, 24, 0xfbbf24);
      this.setCoach('OVERCLOCK ACTIVE! 2× score on the next 2 crates!', 'success');
      this.emitSnapshot();
    } else if (type === 'shield') {
      if (this.buffs.shieldActive) {
        this.setCoach('Shield Generator is already active on the conveyor!', 'info');
        this.emitSnapshot();
        return;
      }
      this.powerUps.shield -= 1;
      this.buffs.shieldActive = true;
      this.audio?.play('powerup', 1.15);
      if (this.jam.active) {
        this.clearBeltJam(true);
      } else {
        this.setCoach('SHIELD GENERATOR ONLINE! Next Belt Jam will be vaporized.', 'success');
      }
      this.emitSnapshot();
    } else if (type === 'magnet') {
      if (this.phase === 'welding' || this.phase === 'launching') return;
      this.powerUps.magnet -= 1;
      this.audio?.play('powerup', 1.25);
      if (this.phase === 'rails') {
        const slot = this.activeSlot as RailSlotId;
        this.inputBuffer = String(this.order[slot]);
        this.confirmRailSlot();
      } else if (this.phase === 'boxes') {
        const slot = (this.mismatchedBoxes[0] ?? this.activeSlot) as BoxSlotId;
        this.activeSlot = slot;
        this.inputBuffer = String(this.order.partials[slot]);
        const pt = this.getSlotCenter(slot);
        this.spawnSparks(pt.x, pt.y, 18, 0x22d3ee);
        this.confirmBoxSlot();
      } else if (this.phase === 'summing') {
        this.inputBuffer = String(this.order.total);
        this.confirmFinalSum();
      }
    }
  }

  public triggerBeltJam(): void {
    if (this.screen !== 'playing' || this.jam.active) return;

    if (this.buffs.shieldActive) {
      this.buffs.shieldActive = false;
      this.score += 100;
      this.audio?.play('jam_clear');
      const jx = this.layout.gridX + this.layout.gridW + 30;
      const jy = this.layout.beltY;
      this.spawnSparks(jx, jy, 26, 0x34d399);
      this.spawnFloatingText(jx - 40, jy - 30, 'SHIELD BLOCKED JAM! +100', '#34d399');
      this.setCoach('Shield Generator vaporized an incoming Belt Jam! (+100)', 'success');
      this.emitSnapshot();
      return;
    }

    this.jam = { active: true, progress: 0, timeLeft: 13, maxTime: 13 };
    this.audio?.play('jam_alarm');
    this.setCoach('BELT JAM DETECTED! Tap or swipe the jammed gear (or press SPACE) to reset pressure!', 'warn');
    this.emitSnapshot();
  }

  public hitBeltJam(amount: number, fxX?: number, fxY?: number): void {
    if (!this.jam.active) return;
    this.jam.progress = Math.min(100, this.jam.progress + amount);
    this.audio?.play('jam_tap');
    const sx = fxX ?? this.jamSprite.x;
    const sy = fxY ?? this.jamSprite.y;
    this.spawnSparks(sx, sy, 10, 0xfbbf24);
    this.jamSprite.setScale(this.jamSprite.scaleX * 0.9);
    if (navigator.vibrate) {
      try {
        navigator.vibrate(12);
      } catch {
        // ignore
      }
    }
    if (this.jam.progress >= 100) {
      this.clearBeltJam(false);
    } else {
      this.emitSnapshot();
    }
  }

  private clearBeltJam(viaShield: boolean): void {
    this.jam.active = false;
    this.jam.progress = 0;
    this.jamSprite.setVisible(false);
    this.jamLabel.setVisible(false);
    const bonus = viaShield ? 100 : 75;
    this.score += bonus;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.eventsBus.emit('bestScore', this.bestScore);
    }
    this.powerUps.shield = Math.min(3, this.powerUps.shield + (viaShield ? 0 : 1));
    this.audio?.play('jam_clear');
    this.spawnSparks(this.jamSprite.x, this.jamSprite.y, 24, 0x34d399);
    this.spawnFloatingText(this.jamSprite.x - 30, this.jamSprite.y - 35, `PRESSURE RESET! +${bonus}`, '#34d399');
    this.setCoach(`Belt Jam cleared! +${bonus} pts & +1 Shield module.`, 'success');
    this.emitSnapshot();
  }

  // ==================== SIMULATION & UPDATE ====================

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public stepSim(seconds: number): void {
    const dt = Math.min(Math.max(seconds, 0), 0.1);
    let remaining = seconds;
    while (remaining > 0) {
      const step = Math.min(remaining, 0.05);
      this.advanceLogic(step);
      remaining -= step;
    }
    this.drawScene();
  }

  public override update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.advanceLogic(dt);
    this.drawScene();
  }

  private advanceLogic(dt: number): void {
    this.simClock += dt;

    // Scroll conveyor belt
    const beltSpeed = this.jam.active ? 0 : this.phase === 'launching' ? 420 : this.buffs.overclockCratesLeft > 0 ? 75 : 42;
    this.conveyorOffset = (this.conveyorOffset + beltSpeed * dt) % 48;

    // Smoothly expand 4 proportional boxes once rails are locked
    if (this.phase !== 'rails' && this.boxExpandAnim < 1) {
      this.boxExpandAnim = Math.min(1, this.boxExpandAnim + dt * 3.6);
    }

    if (this.mismatchShake > 0) {
      this.mismatchShake = Math.max(0, this.mismatchShake - dt);
    }

    // Welding press timer
    if (this.phase === 'welding') {
      this.weldTimer -= dt;
      if (this.weldTimer <= 0) {
        if (this.weldMatched) {
          this.phase = 'summing';
          this.activeSlot = 'sum';
          this.inputBuffer = '';
          const p = this.order.partials;
          this.setCoach(`Weld flush! Now add all 4 parts: ${p.tt} + ${p.ot} + ${p.to} + ${p.oo} = ?`, 'success');
        } else {
          this.phase = 'boxes';
          this.activeSlot = this.mismatchedBoxes[0] ?? 'tt';
          this.inputBuffer = '';
        }
        this.emitSnapshot();
      }
    }

    // Crate launch animation
    if (this.phase === 'launching') {
      this.launchTimer -= dt;
      const progress = 1 - Math.max(0, this.launchTimer) / 1.15;
      const startX = this.layout.gridX + this.layout.gridW / 2;
      const endX = this.layout.playW + 180;
      const eased = progress * progress;
      this.crateSprite.x = Phaser.Math.Linear(startX, endX, eased);
      this.crateSprite.y = this.layout.gridY + this.layout.gridH / 2;

      if (this.launchTimer <= 0) {
        this.ordersUntilJam -= 1;
        this.loadOrder(this.order.orderNumber + 1);
        if (this.ordersUntilJam <= 0) {
          this.ordersUntilJam = 2;
          this.triggerBeltJam();
        }
      }
    }

    // Belt Jam overheat countdown
    if (this.screen === 'playing' && this.jam.active) {
      this.jam.timeLeft -= dt;
      if (this.jam.timeLeft <= 0) {
        this.jam.active = false;
        this.jamSprite.setVisible(false);
        this.jamLabel.setVisible(false);
        this.lives = Math.max(0, this.lives - 1);
        this.streak = 0;
        this.audio?.play('weld_fail', 0.8);
        if (this.lives <= 0) {
          this.screen = 'gameover';
          this.setCoach('Conveyor Integrity depleted! Shift complete.', 'warn');
        } else {
          this.setCoach('Belt Jam overheated! -1 Integrity. Emergency pressure reset engaged.', 'warn');
        }
        this.emitSnapshot();
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
      } else {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
      }
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.textObj.y += ft.vy * dt;
      ft.textObj.setAlpha(Math.max(0, ft.life / ft.maxLife));
      if (ft.life <= 0) {
        ft.textObj.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }

    // Animate robotic arms smoothly toward target
    this.updateRoboticArms(dt);
  }

  private updateRoboticArms(dt: number): void {
    const L = this.layout;
    const armScale = Phaser.Math.Clamp(L.bayW / 820, 0.34, 0.56);
    const armReach = 340 * armScale;
    const baseLX = Math.max(-24, L.bayX - armReach * 0.68);
    const baseLY = L.gridY + L.gridH * 0.42;
    const baseRX = Math.min(L.playW + 24, L.bayX + L.bayW + armReach * 0.68);
    const baseRY = L.gridY + L.gridH * 0.52;

    let targetLX = baseLX;
    let targetLY = baseLY;
    let targetLRot = 0;
    let targetRX = baseRX;
    let targetRY = baseRY;
    let targetRRot = Math.PI;

    if (this.screen === 'title') {
      targetLRot = Math.sin(this.simClock * 1.3) * 0.22;
      targetRRot = Math.PI - Math.sin(this.simClock * 1.1 + 1) * 0.22;
    } else if (this.phase === 'welding') {
      const recoil = !this.weldMatched && this.weldTimer < 0.4 ? -45 : 0;
      targetLX = L.bayX - 18 + recoil;
      targetLY = L.splitY;
      targetLRot = 0;
      targetRX = L.bayX + L.bayW + 18 - recoil;
      targetRY = L.splitY;
      targetRRot = Math.PI;
    } else if (this.jam.active) {
      targetRX = this.jamSprite.x + armReach * 0.72;
      targetRY = this.jamSprite.y;
      targetRRot = Math.PI + Math.sin(this.simClock * 18) * 0.1;
    } else if (this.phase === 'rails' || this.phase === 'boxes') {
      const pt = this.getSlotCenter(this.activeSlot);
      if (pt.x <= L.gridX + L.gridW * 0.55) {
        targetLRot = Phaser.Math.Clamp(Math.atan2(pt.y - baseLY, pt.x - baseLX), -0.55, 0.55);
        targetLY = Phaser.Math.Linear(baseLY, pt.y, 0.45);
      } else {
        targetRRot = Math.atan2(pt.y - baseRY, pt.x - baseRX);
        targetRY = Phaser.Math.Linear(baseRY, pt.y, 0.45);
      }
    }

    const lerp = Math.min(1, dt * (this.buffs.overclockCratesLeft > 0 ? 14 : 9));
    this.leftArmPos.x = Phaser.Math.Linear(this.leftArmPos.x, targetLX, lerp);
    this.leftArmPos.y = Phaser.Math.Linear(this.leftArmPos.y, targetLY, lerp);
    this.leftArmPos.rot = Phaser.Math.Angle.RotateTo(this.leftArmPos.rot, targetLRot, dt * 6);

    this.rightArmPos.x = Phaser.Math.Linear(this.rightArmPos.x, targetRX, lerp);
    this.rightArmPos.y = Phaser.Math.Linear(this.rightArmPos.y, targetRY, lerp);
    this.rightArmPos.rot = Phaser.Math.Angle.RotateTo(this.rightArmPos.rot, targetRRot, dt * 6);

    this.leftArm.setPosition(this.leftArmPos.x, this.leftArmPos.y).setRotation(this.leftArmPos.rot).setScale(armScale);
    this.rightArm.setPosition(this.rightArmPos.x, this.rightArmPos.y).setRotation(this.rightArmPos.rot).setScale(armScale);
  }

  private resetArmsToRest(): void {
    const L = this.layout;
    const armScale = Phaser.Math.Clamp(L.bayW / 820, 0.34, 0.56);
    const armReach = 340 * armScale;
    this.leftArmPos = { x: Math.max(-24, L.bayX - armReach * 0.68), y: L.gridY + L.gridH * 0.42, rot: 0 };
    this.rightArmPos = { x: Math.min(L.playW + 24, L.bayX + L.bayW + armReach * 0.68), y: L.gridY + L.gridH * 0.52, rot: Math.PI };
  }

  // ==================== LAYOUT & RENDERING ====================

  private computeLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.floorTile.setSize(w, h);

    const isCompactPhone = h <= 460;
    const consoleReserve =
      this.screen === 'playing'
        ? isCompactPhone
          ? 236
          : w <= 900
            ? 230
            : Math.min(288, Math.max(222, w * 0.25))
        : 0;

    const playW = Math.max(300, w - consoleReserve);
    const topSafe = isCompactPhone ? 48 : 68;
    const bottomSafe = isCompactPhone ? 40 : 54;
    const availH = Math.max(180, h - topSafe - bottomSafe);
    const availW = Math.max(240, playW - 44);

    const bayW = Math.min(availW * 0.88, availH * 1.24, 580);
    const bayH = Math.min(availH * 0.9, bayW * 0.82, 430);
    const bayX = (playW - bayW) / 2;
    const bayY = topSafe + (availH - bayH) / 2;

    const railThick = Phaser.Math.Clamp(bayH * 0.175, 42, 64);
    const gridX = bayX + railThick + 10;
    const gridY = bayY + railThick + 10;
    const gridW = bayW - railThick - 10;
    const gridH = bayH - railThick - 10;

    const ratioX = Phaser.Math.Clamp(this.order.topTens / this.order.factorA, 0.58, 0.74);
    const ratioY = Phaser.Math.Clamp(this.order.leftTens / this.order.factorB, 0.58, 0.74);

    this.layout = {
      playW,
      topSafe,
      bottomSafe,
      bayX,
      bayY,
      bayW,
      bayH,
      railThick,
      gridX,
      gridY,
      gridW,
      gridH,
      splitX: gridX + gridW * ratioX,
      splitY: gridY + gridH * ratioY,
      beltY: gridY + gridH / 2,
      beltH: Math.min(gridH * 0.92, 260),
    };
  }

  private getSlotRect(slot: RailSlotId | BoxSlotId): Phaser.Geom.Rectangle {
    const L = this.layout;
    const wLeft = L.splitX - L.gridX;
    const wRight = L.gridX + L.gridW - L.splitX;
    const hTop = L.splitY - L.gridY;
    const hBot = L.gridY + L.gridH - L.splitY;

    switch (slot) {
      case 'topTens':
        return new Phaser.Geom.Rectangle(L.gridX, L.bayY, wLeft - 10, L.railThick);
      case 'topOnes':
        return new Phaser.Geom.Rectangle(L.splitX + 10, L.bayY, wRight - 10, L.railThick);
      case 'leftTens':
        return new Phaser.Geom.Rectangle(L.bayX, L.gridY, L.railThick, hTop - 10);
      case 'leftOnes':
        return new Phaser.Geom.Rectangle(L.bayX, L.splitY + 10, L.railThick, hBot - 10);
      case 'tt':
        return new Phaser.Geom.Rectangle(L.gridX, L.gridY, wLeft, hTop);
      case 'ot':
        return new Phaser.Geom.Rectangle(L.splitX, L.gridY, wRight, hTop);
      case 'to':
        return new Phaser.Geom.Rectangle(L.gridX, L.splitY, wLeft, hBot);
      case 'oo':
        return new Phaser.Geom.Rectangle(L.splitX, L.splitY, wRight, hBot);
    }
  }

  private getSlotCenter(slot: ActiveSlotId): { x: number; y: number } {
    if (slot === 'sum') {
      return { x: this.layout.gridX + this.layout.gridW / 2, y: this.layout.gridY + this.layout.gridH / 2 };
    }
    const r = this.getSlotRect(slot);
    return { x: r.centerX, y: r.centerY };
  }

  private handleCanvasTap(x: number, y: number): void {
    if (this.phase === 'rails') {
      for (const r of RAIL_ORDER) {
        if (this.getSlotRect(r).contains(x, y)) {
          this.selectSlot(r);
          return;
        }
      }
    } else if (this.phase === 'boxes') {
      for (const b of BOX_ORDER) {
        if (this.getSlotRect(b).contains(x, y)) {
          this.selectSlot(b);
          return;
        }
      }
    }
  }

  private drawScene(): void {
    const L = this.layout;
    this.beltGfx.clear();
    this.bayGfx.clear();
    this.fxGfx.clear();

    // 1. Conveyor Belt running horizontally behind the assembly bay
    const beltTop = L.beltY - L.beltH / 2;
    this.beltGfx.fillStyle(0x0d1726, 0.92);
    this.beltGfx.fillRect(0, beltTop, this.scale.width, L.beltH);

    // Metallic top & bottom conveyor rails
    this.beltGfx.fillStyle(0x334e6e, 1);
    this.beltGfx.fillRect(0, beltTop - 10, this.scale.width, 10);
    this.beltGfx.fillRect(0, beltTop + L.beltH, this.scale.width, 10);
    this.beltGfx.lineStyle(2, this.buffs.overclockCratesLeft > 0 ? 0xfbbf24 : 0x38bdf8, 0.6);
    this.beltGfx.lineBetween(0, beltTop - 2, this.scale.width, beltTop - 2);
    this.beltGfx.lineBetween(0, beltTop + L.beltH + 2, this.scale.width, beltTop + L.beltH + 2);

    // Moving conveyor chevron rollers
    this.beltGfx.lineStyle(3, 0x263b54, 0.9);
    for (let x = -48 + this.conveyorOffset; x < this.scale.width + 48; x += 48) {
      this.beltGfx.lineBetween(x, beltTop + 10, x + 16, L.beltY);
      this.beltGfx.lineBetween(x + 16, L.beltY, x, beltTop + L.beltH - 10);
    }

    // 2. Assembly Bay Frame & Corner Anchor
    this.bayGfx.fillStyle(0x0b1524, 0.88);
    this.bayGfx.fillRoundedRect(L.bayX - 10, L.bayY - 10, L.bayW + 20, L.bayH + 20, 14);
    this.bayGfx.lineStyle(2.5, this.buffs.overclockCratesLeft > 0 ? 0xfbbf24 : 0x4b77a3, 0.85);
    this.bayGfx.strokeRoundedRect(L.bayX - 10, L.bayY - 10, L.bayW + 20, L.bayH + 20, 14);

    // Corner multiplication emblem (×)
    this.bayGfx.fillStyle(0x162840, 1);
    this.bayGfx.fillRoundedRect(L.bayX, L.bayY, L.railThick, L.railThick, 8);
    this.bayGfx.lineStyle(1.5, 0x38bdf8, 0.5);
    this.bayGfx.strokeRoundedRect(L.bayX, L.bayY, L.railThick, L.railThick, 8);
    const cx = L.bayX + L.railThick / 2;
    const cy = L.bayY + L.railThick / 2;
    this.bayGfx.lineStyle(3, 0x38bdf8, 0.9);
    this.bayGfx.lineBetween(cx - 8, cy - 8, cx + 8, cy + 8);
    this.bayGfx.lineBetween(cx + 8, cy - 8, cx - 8, cy + 8);

    // 3. Top & Left Place-Value Rails
    this.railPlusTexts.top.setPosition(L.splitX, L.bayY + L.railThick / 2);
    this.railPlusTexts.left.setPosition(L.bayX + L.railThick / 2, L.splitY);

    const railFontPx = L.railThick < 48 ? 18 : 23;
    for (const r of RAIL_ORDER) {
      const rect = this.getSlotRect(r);
      const isActive = this.screen === 'playing' && this.phase === 'rails' && this.activeSlot === r;
      const locked = this.railLocked[r];

      const fill = locked ? 0x0e3a54 : isActive ? 0x1d3b5e : 0x132236;
      const border = locked ? 0x34d399 : isActive ? 0xfbbf24 : 0x476a8f;
      this.bayGfx.fillStyle(fill, 0.96);
      this.bayGfx.fillRoundedRect(rect.x, rect.y, rect.width, rect.height, 8);
      this.bayGfx.lineStyle(isActive ? 3 : 1.5, border, 1);
      this.bayGfx.strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, 8);

      const displayVal = locked
        ? String(this.railValues[r])
        : isActive && this.inputBuffer !== ''
          ? this.inputBuffer
          : '?';

      this.railTexts[r]
        .setText(displayVal)
        .setFontSize(railFontPx)
        .setColor(locked ? '#6ee7b7' : isActive ? '#fde047' : '#94a3b8')
        .setPosition(rect.centerX, rect.centerY + 4);

      this.railSubTexts[r]
        .setPosition(rect.centerX, rect.y + 9)
        .setVisible(rect.height >= 40);
    }

    // 4. Four Proportional Sub-Module Regions
    const showBoxes = this.phase !== 'launching';
    const gap = this.phase === 'summing' || (this.phase === 'welding' && this.weldMatched) ? 2 : 8;
    const expand = this.phase === 'rails' ? 0.25 : 0.25 + 0.75 * this.boxExpandAnim;

    for (const b of BOX_ORDER) {
      const rect = this.getSlotRect(b);
      const isMismatched = this.mismatchedBoxes.includes(b);
      const isActive = this.screen === 'playing' && this.phase === 'boxes' && this.activeSlot === b;
      const cfg = BOX_COLORS[b];

      // Physical bounce-back offset if mismatched!
      let offX = 0;
      let offY = 0;
      if (isMismatched) {
        const dirX = b === 'tt' || b === 'to' ? -1 : 1;
        const dirY = b === 'tt' || b === 'ot' ? -1 : 1;
        const shake = this.mismatchShake > 0 ? Math.sin(this.simClock * 55) * 6 : 0;
        offX = dirX * 9 + shake;
        offY = dirY * 9;
      }

      const inset = gap / 2;
      const bx = rect.x + inset + offX;
      const by = rect.y + inset + offY;
      const bw = Math.max(20, (rect.width - gap) * (this.phase === 'rails' ? 1 : expand));
      const bh = Math.max(20, (rect.height - gap) * (this.phase === 'rails' ? 1 : expand));

      if (showBoxes) {
        const alpha = this.phase === 'rails' ? 0.28 : 0.94;
        this.bayGfx.fillStyle(isMismatched ? 0x5c1420 : cfg.fill, alpha);
        this.bayGfx.fillRoundedRect(bx, by, bw, bh, 8);

        const borderColor = isMismatched ? 0xf87171 : isActive ? 0xfde047 : cfg.border;
        this.bayGfx.lineStyle(isActive || isMismatched ? 3.5 : 2, borderColor, this.phase === 'rails' ? 0.35 : 1);
        this.bayGfx.strokeRoundedRect(bx, by, bw, bh, 8);

        // Metallic inner corner brackets
        if (this.phase !== 'rails') {
          this.bayGfx.fillStyle(0xffffff, 0.14);
          this.bayGfx.fillRect(bx + 6, by + 6, bw - 12, 3);
        }
      }

      const visibleText = showBoxes && this.phase !== 'rails' && this.phase !== 'summing';
      this.boxEqTexts[b].setVisible(visibleText);
      this.boxValTexts[b].setVisible(visibleText);

      if (visibleText) {
        const eq = getBoxEquation(this.order, b);
        const rawVal = isActive && this.inputBuffer !== '' ? this.inputBuffer : this.boxValues[b] !== null ? String(this.boxValues[b]) : '?';
        const valFont = b === 'tt' ? Math.min(30, bh * 0.34) : Math.min(24, bh * 0.34);
        const eqFont = Math.min(15, Math.max(11, bh * 0.18));

        this.boxEqTexts[b]
          .setText(eq)
          .setFontSize(Math.round(eqFont))
          .setPosition(bx + bw / 2, by + bh * 0.28);

        this.boxValTexts[b]
          .setText(rawVal)
          .setFontSize(Math.round(valFont))
          .setColor(isMismatched ? '#fca5a5' : isActive ? '#fde047' : rawVal === '?' ? '#94a3b8' : '#ffffff')
          .setPosition(bx + bw / 2, by + bh * 0.64);
      }
    }

    // 5. Welding Plasma Arcs & Summing Phase Readout
    if (this.phase === 'welding' && this.weldMatched) {
      this.fxGfx.lineStyle(5, 0xe0f2fe, 0.95);
      this.fxGfx.lineBetween(L.gridX, L.splitY, L.gridX + L.gridW, L.splitY);
      this.fxGfx.lineBetween(L.splitX, L.gridY, L.splitX, L.gridY + L.gridH);
      this.fxGfx.lineStyle(12, 0x38bdf8, 0.35);
      this.fxGfx.lineBetween(L.gridX, L.splitY, L.gridX + L.gridW, L.splitY);
      this.fxGfx.lineBetween(L.splitX, L.gridY, L.splitX, L.gridY + L.gridH);
    }

    if (this.phase === 'summing') {
      const gx = L.gridX + L.gridW / 2;
      const gy = L.gridY + L.gridH / 2;
      this.bayGfx.fillStyle(0x071222, 0.86);
      this.bayGfx.fillRoundedRect(L.gridX + 10, L.gridY + 10, L.gridW - 20, L.gridH - 20, 10);
      this.bayGfx.lineStyle(3, 0x38bdf8, 0.95);
      this.bayGfx.strokeRoundedRect(L.gridX + 10, L.gridY + 10, L.gridW - 20, L.gridH - 20, 10);

      const p = this.order.partials;
      this.sumPromptText
        .setText(`${p.tt} + ${p.ot} + ${p.to} + ${p.oo} =`)
        .setFontSize(L.gridW < 290 ? 15 : 20)
        .setPosition(gx, gy - 26)
        .setVisible(true);
      this.sumValText
        .setText(this.inputBuffer !== '' ? this.inputBuffer : '?')
        .setFontSize(L.gridW < 290 ? 30 : 40)
        .setPosition(gx, gy + 24)
        .setVisible(true);
    } else {
      this.sumPromptText.setVisible(false);
      this.sumValText.setVisible(false);
    }

    // 6. Shield Generator Forcefield Overlay
    if (this.buffs.shieldActive) {
      const pulse = 0.35 + Math.sin(this.simClock * 4) * 0.12;
      this.fxGfx.lineStyle(3, 0x34d399, pulse + 0.35);
      this.fxGfx.strokeRoundedRect(L.bayX - 16, L.bayY - 16, L.bayW + 32, L.bayH + 32, 18);
    }

    // 7. Belt Jam Hazard Rendering
    if (this.jam.active) {
      const jx = Math.min(L.playW - 62, L.bayX + L.bayW + 4);
      const jy = L.beltY;
      const baseScale = Phaser.Math.Clamp(L.bayH / 760, 0.34, 0.5);
      const jitterX = Math.sin(this.simClock * 42) * 3;
      const jitterY = Math.cos(this.simClock * 36) * 2;
      this.jamSprite
        .setVisible(true)
        .setPosition(jx + jitterX, jy + jitterY)
        .setScale(Phaser.Math.Linear(this.jamSprite.scaleX || baseScale, baseScale, 0.25))
        .setRotation(this.simClock * 1.4);

      this.jamLabel
        .setVisible(true)
        .setPosition(jx, jy - this.jamSprite.displayHeight * 0.62);

      // Circular clear progress ring + red overheat arc
      const r = this.jamSprite.displayWidth * 0.58;
      this.fxGfx.lineStyle(6, 0x7f1d1d, 0.85);
      this.fxGfx.strokeCircle(jx, jy, r);

      const timeFrac = Phaser.Math.Clamp(this.jam.timeLeft / this.jam.maxTime, 0, 1);
      this.fxGfx.lineStyle(4, 0xf87171, 0.9);
      this.fxGfx.beginPath();
      this.fxGfx.arc(jx, jy, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * timeFrac, false);
      this.fxGfx.strokePath();

      if (this.jam.progress > 0) {
        this.fxGfx.lineStyle(6, 0x34d399, 1);
        this.fxGfx.beginPath();
        this.fxGfx.arc(jx, jy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (this.jam.progress / 100), false);
        this.fxGfx.strokePath();
      }
    } else {
      this.jamSprite.setVisible(false);
      this.jamLabel.setVisible(false);
    }

    // 8. Sparks
    for (const s of this.sparks) {
      const a = Math.max(0, s.life / s.maxLife);
      this.fxGfx.fillStyle(s.color, a);
      this.fxGfx.fillCircle(s.x, s.y, s.size * a);
    }
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 190;
      const maxLife = 0.25 + Math.random() * 0.35;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const t = this.add
      .text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color,
        stroke: '#07101d',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(35);
    this.floatingTexts.push({ textObj: t, vy: -52, life: 1.25, maxLife: 1.25 });
  }
}
