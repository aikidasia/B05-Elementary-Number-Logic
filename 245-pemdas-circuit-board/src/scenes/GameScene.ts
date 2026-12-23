import Phaser from 'phaser';
import { SynthAudio } from '../audio/SynthAudio';
import {
  CircuitToken,
  LevelDef,
  SaveData,
} from '../types';
import {
  applyOperator,
  buildPatchedTokens,
  cloneTokens,
  diagnoseWrongOperator,
  evaluateTokensFull,
  getValidOperatorIndices,
} from '../game/CircuitEngine';
import {
  createCuratedLevels,
  generateEndlessLevel,
  OSCILLATOR_LAYERS,
} from '../game/Levels';
import { loadState, saveState } from '@pillowfort/web-kit/platform';

interface NodeLayoutItem {
  index: number;
  x: number;
  y: number;
  size: number;
  token: CircuitToken;
  container: Phaser.GameObjects.Container;
  textObj?: Phaser.GameObjects.Text;
  ringGfx?: Phaser.GameObjects.Graphics;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface ElectricPulse {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  duration: number;
  color: number;
}

export class GameScene extends Phaser.Scene {
  private synth!: SynthAudio;
  private levels: LevelDef[] = [];
  private currentLevelIndex = 0;
  private currentLevel!: LevelDef;
  private isEndless = false;

  // Circuit state
  private tokens: CircuitToken[] = [];
  private faults = 0;
  private score = 0;
  private cleanStreak = 0;
  private totalCleanPatches = 0;
  private stepCombo = 0;
  private isAnimatingStep = false;
  private isLevelCleared = false;
  private isHelpOpen = false;
  private isVictoryOpen = false;

  // Patch mode state
  private patchOpenIdx = 0;
  private patchCloseIdx = 1;
  private patchSelectPendingStart: number | null = null;

  // Voltage spike state
  private spikeTimer = 0;
  private readonly spikeInterval = 2.7; // seconds between erratic value flickers
  private spikeWarningActive = false;

  // Audio knob state
  private filterKnobVal = 0.55;
  private gainKnobVal = 0.72;
  private activeDragKnob: 'filter' | 'gain' | null = null;
  private dragStartY = 0;
  private dragStartVal = 0;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private traceGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private hudContainer!: Phaser.GameObjects.Container;
  private boardContainer!: Phaser.GameObjects.Container;
  private rackContainer!: Phaser.GameObjects.Container;
  private modalContainer!: Phaser.GameObjects.Container;

  // HUD dynamic text refs
  private diagnosticText?: Phaser.GameObjects.Text;
  private diagnosticBg?: Phaser.GameObjects.Graphics;
  private diagnosticColor = 0x00f0ff;
  private diagnosticMsg = '';
  private targetValText?: Phaser.GameObjects.Text;
  private scoreValText?: Phaser.GameObjects.Text;
  private streakValText?: Phaser.GameObjects.Text;
  private muteBtnText?: Phaser.GameObjects.Text;
  private filterKnobSprite?: Phaser.GameObjects.Image;
  private gainKnobSprite?: Phaser.GameObjects.Image;
  private oscLedDots: Phaser.GameObjects.Arc[] = [];

  private nodeItems: NodeLayoutItem[] = [];
  private sparks: SparkParticle[] = [];
  private pulses: ElectricPulse[] = [];
  private elapsed = 0;
  private saveData: SaveData = { highScore: 0, maxLevelReached: 1, bestStreak: 0 };
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: {
    levelIndex?: number;
    score?: number;
    cleanStreak?: number;
    isEndless?: boolean;
  }): void {
    this.levels = createCuratedLevels();
    this.currentLevelIndex = data?.levelIndex ?? 0;
    this.score = data?.score ?? 0;
    this.cleanStreak = data?.cleanStreak ?? 0;
    this.isEndless = data?.isEndless ?? false;
    this.totalCleanPatches = 0;
    this.isAnimatingStep = false;
    this.isLevelCleared = false;
    this.isHelpOpen = false;
    this.isVictoryOpen = false;
    this.sparks = [];
    this.pulses = [];
    this.activeDragKnob = null;
    this.diagnosticText = undefined;
    this.diagnosticBg = undefined;
    this.targetValText = undefined;
    this.scoreValText = undefined;
    this.streakValText = undefined;
    this.muteBtnText = undefined;
    this.filterKnobSprite = undefined;
    this.gainKnobSprite = undefined;
    this.oscLedDots = [];
    this.nodeItems = [];
  }

  public create(): void {
    this.synth = this.registry.get('synth') as SynthAudio;
    this.synth.unlock();

    this.bgImage = this.add.image(0, 0, 'pcb_board').setOrigin(0.5);
    this.traceGfx = this.add.graphics();
    this.boardContainer = this.add.container(0, 0);
    this.fxGfx = this.add.graphics();
    this.hudContainer = this.add.container(0, 0);
    this.rackContainer = this.add.container(0, 0);
    this.modalContainer = this.add.container(0, 0);

    // Load save data
    loadState<SaveData>('pemdas_circuit_save_v1', {
      highScore: 0,
      maxLevelReached: 1,
      bestStreak: 0,
    }).then((d) => {
      this.saveData = d;
    });

    // Global pointer move/up for rotary Bakelite knobs
    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (!this.activeDragKnob) return;
      const dy = this.dragStartY - ptr.y;
      const nextVal = Phaser.Math.Clamp(this.dragStartVal + dy / 110, 0, 1);
      if (this.activeDragKnob === 'filter') {
        this.filterKnobVal = nextVal;
        this.synth.setFilterKnob(nextVal);
        this.filterKnobSprite?.setRotation(Phaser.Math.Linear(-2.2, 2.2, nextVal));
      } else {
        this.gainKnobVal = nextVal;
        this.synth.setVolumeKnob(nextVal);
        this.gainKnobSprite?.setRotation(Phaser.Math.Linear(-2.2, 2.2, nextVal));
      }
    });
    this.input.on('pointerup', () => {
      this.activeDragKnob = null;
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.isHelpOpen && !this.isVictoryOpen && !this.isLevelCleared) {
        this.resetCurrentCircuit(true);
      }
    });
    this.input.keyboard?.on('keydown-H', () => {
      this.toggleHelpModal();
    });
    this.input.keyboard?.on('keydown-M', () => {
      this.toggleMute();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.isLevelCleared && !this.isVictoryOpen) {
        this.advanceToNextLevel();
      } else if (this.currentLevel?.mode === 'patch' && !this.isAnimatingStep && !this.isHelpOpen) {
        this.runPatchTest();
      }
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.isLevelCleared && !this.isVictoryOpen) {
        this.advanceToNextLevel();
      } else if (this.currentLevel?.mode === 'patch' && !this.isAnimatingStep && !this.isHelpOpen) {
        this.runPatchTest();
      }
    });

    this.resizeHandler = () => {
      if (!this.scene.isActive('GameScene')) return;
      this.relayoutAll();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.input.keyboard?.removeAllListeners();
    });

    // Register debug / deterministic playtest hooks on window.game
    this.bindGameHandleHooks();

    // Load starting level
    this.loadLevel(this.currentLevelIndex);
  }

  private bindGameHandleHooks(): void {
    if (!window.game) return;
    window.game.startLevel = (levelNum: number) => {
      this.isEndless = levelNum > this.levels.length;
      this.loadLevel(Math.max(0, levelNum - 1));
    };
    window.game.getValidOps = () => getValidOperatorIndices(this.tokens);
    window.game.tapOp = (tokenIndex: number) => {
      if (this.currentLevel.mode !== 'sequence' || this.isAnimatingStep || this.isLevelCleared) {
        return false;
      }
      this.handleSequenceOperatorTap(tokenIndex);
      return true;
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const evalNow = evaluateTokensFull(this.tokens);
    window.game.state = {
      screen: this.isVictoryOpen ? 'victory' : 'playing',
      score: this.score,
      lives: Math.max(0, 3 - this.faults),
      level: this.currentLevelIndex + 1,
      totalLevels: this.levels.length,
      mode: this.currentLevel?.mode ?? 'sequence',
      faults: this.faults,
      cleanStreak: this.cleanStreak,
      oscillatorsActive: this.synth.getActiveLayers(),
      targetVoltage: this.currentLevel?.targetVoltage ?? evalNow.value,
      currentVoltage: evalNow.value,
      isEndless: this.isEndless,
      player: {
        x: Math.round(this.scale.width * 0.5),
        y: Math.round(this.scale.height * 0.5),
      },
    };
  }

  private loadLevel(index: number): void {
    this.currentLevelIndex = index;
    if (index < this.levels.length) {
      this.currentLevel = this.levels[index];
      this.isEndless = false;
    } else {
      this.currentLevel = generateEndlessLevel(index + 1);
      this.isEndless = true;
    }

    this.faults = 0;
    this.stepCombo = 0;
    this.isAnimatingStep = false;
    this.isLevelCleared = false;
    this.isVictoryOpen = false;
    this.patchSelectPendingStart = null;
    this.spikeTimer = 0;
    this.spikeWarningActive = false;
    this.modalContainer.removeAll(true);

    // Oscillator layers unlocked = at least 1, plus 1 for each completed early circuit (up to 6)
    const activeLayers = Math.min(6, Math.max(1, index + 1));
    this.synth.setActiveLayers(activeLayers);

    this.resetTokensFromLevel();
    this.setDiagnostic(this.currentLevel.hint, 0x00f0ff);
    this.relayoutAll();
    this.syncWindowState();
  }

  private resetTokensFromLevel(): void {
    if (this.currentLevel.mode === 'sequence' && this.currentLevel.tokens) {
      this.tokens = cloneTokens(this.currentLevel.tokens);
    } else if (
      this.currentLevel.mode === 'patch' &&
      this.currentLevel.patchNumbers &&
      this.currentLevel.patchOps
    ) {
      const initP = this.currentLevel.initialParen ?? [0, 1];
      this.patchOpenIdx = initP[0];
      this.patchCloseIdx = initP[1];
      this.tokens = buildPatchedTokens(
        this.currentLevel.patchNumbers,
        this.currentLevel.patchOps,
        this.patchOpenIdx,
        this.patchCloseIdx
      );
    }
  }

  private resetCurrentCircuit(playSfx: boolean): void {
    if (playSfx) this.synth.playClick();
    this.isAnimatingStep = false;
    this.stepCombo = 0;
    this.patchSelectPendingStart = null;
    this.resetTokensFromLevel();
    this.setDiagnostic('CIRCUIT LINE RESET — READY FOR SIGNAL', 0xffaa33);
    this.rebuildBoard();
    this.syncWindowState();
  }

  private setDiagnostic(msg: string, color: number): void {
    this.diagnosticMsg = msg;
    this.diagnosticColor = color;
    if (this.diagnosticText) {
      this.diagnosticText.setText(msg);
      this.diagnosticText.setColor('#' + color.toString(16).padStart(6, '0'));
    }
  }

  private relayoutAll(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgImage.setPosition(w * 0.5, h * 0.5);
    const sx = w / this.bgImage.width;
    const sy = h / this.bgImage.height;
    this.bgImage.setScale(Math.max(sx, sy));

    this.rebuildHud();
    this.rebuildRack();
    this.rebuildBoard();

    if (this.isHelpOpen) {
      this.renderHelpModal();
    } else if (this.isVictoryOpen) {
      this.renderVictoryModal();
    } else if (this.isLevelCleared) {
      this.renderLevelCompleteModal();
    }
  }

  // ==================== TOP HUD ====================
  private rebuildHud(): void {
    this.hudContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 720;
    const padX = compact ? 14 : 24;
    const topY = compact ? 10 : 16;
    const barH = compact ? 52 : 66;

    // Backing anodized HUD bar
    const bar = this.add.graphics();
    bar.fillStyle(0x090f17, 0.9);
    bar.fillRoundedRect(padX, topY, w - padX * 2, barH, 10);
    bar.lineStyle(1.5, 0xc87533, 0.72);
    bar.strokeRoundedRect(padX, topY, w - padX * 2, barH, 10);
    this.hudContainer.add(bar);

    const midY = topY + barH * 0.5;

    // Left: Level Title + Mode Badge
    const lvlStr = this.isEndless
      ? `ENDLESS #${this.currentLevelIndex + 1}`
      : `CIRCUIT ${String(this.currentLevelIndex + 1).padStart(2, '0')}/${this.levels.length}`;
    const modeColor = this.currentLevel.mode === 'patch' ? '#ff4fd8' : '#00f0ff';
    const modeLabel = this.currentLevel.mode === 'patch' ? 'PATCH ( ) MODE' : 'PEMDAS SEQUENCE';

    const lvlText = this.add
      .text(padX + 14, midY - (compact ? 9 : 11), lvlStr, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '14px' : '18px',
        color: '#ffffff',
      })
      .setOrigin(0, 0.5);
    const modeText = this.add
      .text(padX + 14, midY + (compact ? 10 : 12), modeLabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '10px' : '12px',
        color: modeColor,
      })
      .setOrigin(0, 0.5);
    this.hudContainer.add([lvlText, modeText]);

    // Center: 3 LED Readout Plates (TARGET / SCORE / STREAK)
    const centerX = w * 0.5 - (compact ? 16 : 24);
    const plateGap = compact ? 8 : 14;
    const plateW = compact ? 84 : 116;
    const plateH = compact ? 38 : 48;

    const makeLedPlate = (
      x: number,
      label: string,
      value: string,
      accent: string
    ): Phaser.GameObjects.Text => {
      const g = this.add.graphics();
      g.fillStyle(0x05090e, 0.96);
      g.fillRoundedRect(x - plateW / 2, midY - plateH / 2, plateW, plateH, 6);
      g.lineStyle(1, 0x264152, 0.9);
      g.strokeRoundedRect(x - plateW / 2, midY - plateH / 2, plateW, plateH, 6);
      this.hudContainer.add(g);

      const lbl = this.add
        .text(x, midY - plateH * 0.25, label, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '9px' : '10px',
          color: '#7da3b0',
        })
        .setOrigin(0.5);
      const val = this.add
        .text(x, midY + plateH * 0.19, value, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '14px' : '18px',
          color: accent,
        })
        .setOrigin(0.5);
      this.hudContainer.add([lbl, val]);
      return val;
    };

    const targetDisplay =
      this.currentLevel.mode === 'patch'
        ? `${this.currentLevel.targetVoltage}V`
        : `${evaluateTokensFull(this.tokens).value ?? '--'}V`;
    const targetLabel = this.currentLevel.mode === 'patch' ? 'TARGET' : 'CIRCUIT';

    this.targetValText = makeLedPlate(
      centerX - (plateW + plateGap),
      targetLabel,
      targetDisplay,
      this.currentLevel.mode === 'patch' ? '#ff4fd8' : '#39ff88'
    );
    this.scoreValText = makeLedPlate(centerX, 'SCORE', String(this.score), '#00f0ff');
    this.streakValText = makeLedPlate(
      centerX + (plateW + plateGap),
      'CLEAN',
      `×${this.cleanStreak}`,
      '#ffaa33'
    );

    // Right: Compact tactile buttons (PEMDAS, AUDIO, RESET) — all >= 44px tap targets
    const btnH = compact ? 38 : 44;
    const btnGap = compact ? 6 : 8;
    const rightEdge = w - padX - 10;

    const addHudBtn = (
      xRight: number,
      btnW: number,
      label: string,
      colorHex: number,
      onClick: () => void
    ): Phaser.GameObjects.Text => {
      const bx = xRight - btnW / 2;
      const c = this.add.container(bx, midY);
      const bg = this.add.graphics();
      const draw = (hi: boolean) => {
        bg.clear();
        bg.fillStyle(hi ? colorHex : 0x101c28, hi ? 0.9 : 0.95);
        bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 7);
        bg.lineStyle(1.5, colorHex, 0.9);
        bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 7);
      };
      draw(false);
      const txt = this.add
        .text(0, 0, label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '12px' : '13px',
          color: '#e8f6f8',
        })
        .setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(Math.max(44, btnW), Math.max(44, btnH));
      c.setInteractive({ useHandCursor: true });
      c.on('pointerover', () => {
        draw(true);
        txt.setColor('#071219');
      });
      c.on('pointerout', () => {
        draw(false);
        txt.setColor('#e8f6f8');
      });
      c.on('pointerdown', onClick);
      this.hudContainer.add(c);
      return txt;
    };

    const resetW = compact ? 52 : 64;
    const audioW = compact ? 52 : 66;
    const helpW = compact ? 66 : 84;

    addHudBtn(rightEdge, resetW, 'RESET', 0xffaa33, () => {
      if (!this.isHelpOpen && !this.isVictoryOpen && !this.isLevelCleared) {
        this.resetCurrentCircuit(true);
      }
    });
    this.muteBtnText = addHudBtn(
      rightEdge - resetW - btnGap,
      audioW,
      this.synth.isMuted() ? 'MUTE' : 'SFX ON',
      0x39ff88,
      () => this.toggleMute()
    );
    addHudBtn(
      rightEdge - resetW - audioW - btnGap * 2,
      helpW,
      'PEMDAS',
      0x00f0ff,
      () => this.toggleHelpModal()
    );
  }

  // ==================== BOTTOM ANALOG SYNTH RACK ====================
  private rebuildRack(): void {
    this.rackContainer.removeAll(true);
    this.oscLedDots = [];
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 720;
    const padX = compact ? 14 : 24;
    const rackH = compact ? 74 : 96;
    const rackY = h - rackH - (compact ? 10 : 16);

    // Rack chassis plate
    const plate = this.add.graphics();
    plate.fillStyle(0x090f17, 0.92);
    plate.fillRoundedRect(padX, rackY, w - padX * 2, rackH, 10);
    plate.lineStyle(1.5, 0xc87533, 0.72);
    plate.strokeRoundedRect(padX, rackY, w - padX * 2, rackH, 10);
    this.rackContainer.add(plate);

    // Left: 6 Oscillator Layer LEDs
    const oscStartX = padX + (compact ? 18 : 26);
    const oscSpacing = compact ? 38 : 50;
    const oscY = rackY + rackH * 0.58;
    const activeCount = this.synth.getActiveLayers();

    const oscHeader = this.add
      .text(oscStartX - 6, rackY + (compact ? 12 : 16), 'OSCILLATOR LAYERS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '9px' : '11px',
        color: '#c87533',
      })
      .setOrigin(0, 0.5);
    this.rackContainer.add(oscHeader);

    OSCILLATOR_LAYERS.forEach((layer, idx) => {
      const lx = oscStartX + idx * oscSpacing + 10;
      const powered = idx < activeCount;
      const ring = this.add.circle(lx, oscY - 4, compact ? 9 : 11, 0x16222e, 1);
      ring.setStrokeStyle(1.5, powered ? layer.color : 0x304554, 0.9);
      const dot = this.add.circle(
        lx,
        oscY - 4,
        compact ? 5.5 : 7,
        powered ? layer.color : 0x1f2d38,
        powered ? 1 : 0.6
      );
      const lbl = this.add
        .text(lx, oscY + (compact ? 16 : 20), layer.short, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '9px' : '10px',
          color: powered ? '#e6f4f1' : '#4f6573',
        })
        .setOrigin(0.5);
      this.rackContainer.add([ring, dot, lbl]);
      this.oscLedDots.push(dot);
    });

    // Center: Diagnostic / Hint LED Strip
    const leftBlockEnd = oscStartX + OSCILLATOR_LAYERS.length * oscSpacing + 12;
    const rightKnobsW = compact ? 136 : 184;
    const diagX = leftBlockEnd;
    const diagW = Math.max(150, w - padX - rightKnobsW - diagX - 10);
    const diagH = rackH - (compact ? 18 : 24);
    const diagY = rackY + (rackH - diagH) / 2;

    this.diagnosticBg = this.add.graphics();
    this.diagnosticBg.fillStyle(0x050a10, 0.96);
    this.diagnosticBg.fillRoundedRect(diagX, diagY, diagW, diagH, 8);
    this.diagnosticBg.lineStyle(1, 0x264152, 0.9);
    this.diagnosticBg.strokeRoundedRect(diagX, diagY, diagW, diagH, 8);
    this.rackContainer.add(this.diagnosticBg);

    this.diagnosticText = this.add
      .text(diagX + diagW / 2, diagY + diagH / 2, this.diagnosticMsg, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#' + this.diagnosticColor.toString(16).padStart(6, '0'),
        align: 'center',
        wordWrap: { width: diagW - 18 },
      })
      .setOrigin(0.5);
    this.rackContainer.add(this.diagnosticText);

    // Right: 2 Interactive Bakelite Rotary Knobs (FILTER & GAIN)
    const knobSize = compact ? 44 : 58;
    const knobScale = knobSize / 256;
    const knobY = rackY + rackH * 0.43;
    const filterX = w - padX - rightKnobsW + (compact ? 34 : 46);
    const gainX = w - padX - (compact ? 34 : 46);

    const makeKnob = (
      x: number,
      label: string,
      which: 'filter' | 'gain',
      val: number
    ): Phaser.GameObjects.Image => {
      const sprite = this.add
        .image(x, knobY, 'bakelite_knob')
        .setOrigin(0.5)
        .setScale(knobScale)
        .setRotation(Phaser.Math.Linear(-2.2, 2.2, val))
        .setInteractive({ useHandCursor: true });

      sprite.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
        this.synth.unlock();
        this.synth.playClick();
        this.activeDragKnob = which;
        this.dragStartY = ptr.y;
        this.dragStartVal = which === 'filter' ? this.filterKnobVal : this.gainKnobVal;
      });

      const txt = this.add
        .text(x, rackY + rackH - (compact ? 11 : 14), label, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '9px' : '10px',
          color: '#b89a7a',
        })
        .setOrigin(0.5);

      this.rackContainer.add([sprite, txt]);
      return sprite;
    };

    this.filterKnobSprite = makeKnob(filterX, 'FILTER', 'filter', this.filterKnobVal);
    this.gainKnobSprite = makeKnob(gainX, 'GAIN', 'gain', this.gainKnobVal);
  }

  // ==================== CIRCUIT BOARD WORKSPACE ====================
  private rebuildBoard(): void {
    this.boardContainer.removeAll(true);
    this.nodeItems = [];

    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 720;

    // Workspace vertical center between top HUD and bottom rack
    const topSafe = compact ? 72 : 94;
    const botSafe = h - (compact ? 94 : 122);
    const boardCy = (topSafe + botSafe) * 0.5 - (this.currentLevel.mode === 'patch' ? (compact ? 22 : 28) : 0);

    // Subtle circuit title banner above nodes
    const subBanner = this.add
      .text(w * 0.5, topSafe + (compact ? 14 : 22), `${this.currentLevel.title}  •  ${this.currentLevel.subtitle}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#88b4c4',
      })
      .setOrigin(0.5);
    this.boardContainer.add(subBanner);

    // Compute token slot widths so long nested expressions fit comfortably without clipping
    const maxAvailW = w - (compact ? 44 : 96);
    const weights = this.tokens.map((t) => (t.type === 'open' || t.type === 'close' ? 0.58 : 1.0));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const gapPx = compact ? 6 : 10;
    const totalGaps = Math.max(0, this.tokens.length - 1) * gapPx;
    const baseSize = Phaser.Math.Clamp(
      (maxAvailW - totalGaps) / Math.max(1, totalWeight),
      compact ? 40 : 48,
      compact ? 68 : 88
    );

    const slotWidths = weights.map((wt) => baseSize * wt);
    const totalRowW = slotWidths.reduce((a, b) => a + b, 0) + totalGaps;
    let curX = (w - totalRowW) * 0.5;

    // Draw main glowing copper bus trace behind the nodes
    this.traceGfx.clear();
    const traceY = boardCy;
    this.traceGfx.lineStyle(6, 0x3b2210, 0.9);
    this.traceGfx.beginPath();
    this.traceGfx.moveTo(Math.max(24, curX - 32), traceY);
    this.traceGfx.lineTo(Math.min(w - 24, curX + totalRowW + 32), traceY);
    this.traceGfx.strokePath();

    this.traceGfx.lineStyle(2.5, 0xe88b3c, 0.85);
    this.traceGfx.beginPath();
    this.traceGfx.moveTo(Math.max(24, curX - 32), traceY);
    this.traceGfx.lineTo(Math.min(w - 24, curX + totalRowW + 32), traceY);
    this.traceGfx.strokePath();

    // Terminal power nodes on left and right ends of the copper bus
    const leftTermX = Math.max(24, curX - 32);
    const rightTermX = Math.min(w - 24, curX + totalRowW + 32);
    this.traceGfx.fillStyle(0x00f0ff, 1);
    this.traceGfx.fillCircle(leftTermX, traceY, 6);
    this.traceGfx.fillStyle(0x39ff88, 1);
    this.traceGfx.fillCircle(rightTermX, traceY, 6);

    // Track number index for Patch Mode tap-to-place
    let numOrdinal = 0;

    this.tokens.forEach((tok, idx) => {
      const slotW = slotWidths[idx];
      const cx = curX + slotW * 0.5;
      curX += slotW + gapPx;

      const nodeContainer = this.add.container(cx, boardCy);

      if (tok.type === 'open' || tok.type === 'close') {
        // Color-coded grouping symbol: () cyan, [] amber, {} magenta
        const bColor =
          tok.bracket === '(' || tok.bracket === ')'
            ? '#00f0ff'
            : tok.bracket === '[' || tok.bracket === ']'
              ? '#ffaa33'
              : '#ff4fd8';
        const bHex =
          tok.bracket === '(' || tok.bracket === ')'
            ? 0x00f0ff
            : tok.bracket === '[' || tok.bracket === ']'
              ? 0xffaa33
              : 0xff4fd8;

        const plate = this.add.graphics();
        plate.fillStyle(0x07121b, 0.85);
        plate.fillRoundedRect(-slotW * 0.44, -baseSize * 0.52, slotW * 0.88, baseSize * 1.04, 8);
        plate.lineStyle(2, bHex, 0.9);
        plate.strokeRoundedRect(-slotW * 0.44, -baseSize * 0.52, slotW * 0.88, baseSize * 1.04, 8);

        const sym = this.add
          .text(0, -2, tok.bracket, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: `${Math.round(baseSize * 0.62)}px`,
            color: bColor,
          })
          .setOrigin(0.5);

        nodeContainer.add([plate, sym]);
        this.boardContainer.add(nodeContainer);
        this.nodeItems.push({ index: idx, x: cx, y: boardCy, size: slotW, token: tok, container: nodeContainer, textObj: sym });
      } else if (tok.type === 'num') {
        const myNumOrd = numOrdinal;
        numOrdinal += 1;

        const socket = this.add
          .image(0, 0, 'circuit_socket')
          .setOrigin(0.5)
          .setScale((baseSize * 1.04) / 256);

        const isSpike = Boolean(tok.spikeValues && tok.spikeValues.length > 1);
        const ringGfx = this.add.graphics();
        if (isSpike) {
          ringGfx.lineStyle(2.5, 0xff4fd8, 0.95);
          ringGfx.strokeRoundedRect(-baseSize * 0.5, -baseSize * 0.5, baseSize, baseSize, 10);
        } else if (tok.isEvaluated) {
          ringGfx.lineStyle(2.5, 0x39ff88, 0.95);
          ringGfx.strokeRoundedRect(-baseSize * 0.5, -baseSize * 0.5, baseSize, baseSize, 10);
        }

        const valStr = String(tok.value);
        const fontSize = valStr.length >= 3 ? Math.round(baseSize * 0.34) : Math.round(baseSize * 0.42);
        const txt = this.add
          .text(0, 0, valStr, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: `${fontSize}px`,
            color: isSpike ? '#ff8ef0' : tok.isEvaluated ? '#5dff9f' : '#e9faff',
          })
          .setOrigin(0.5);

        nodeContainer.add([socket, ringGfx, txt]);

        if (isSpike) {
          const badge = this.add
            .text(0, -baseSize * 0.64, '⚡SPIKE', {
              fontFamily: 'SpaceMono, monospace',
              fontSize: compact ? '9px' : '11px',
              color: '#ff66e0',
              backgroundColor: '#1a0a1f',
              padding: { x: 4, y: 2 },
            })
            .setOrigin(0.5);
          nodeContainer.add(badge);
        }

        // In Patch Mode, clicking a number node lets players click-to-place parentheses!
        if (this.currentLevel.mode === 'patch' && !this.isAnimatingStep && !this.isLevelCleared) {
          const hitSize = Math.max(44, baseSize);
          nodeContainer.setSize(hitSize, hitSize);
          nodeContainer.setInteractive({ useHandCursor: true });
          nodeContainer.on('pointerdown', () => {
            this.handlePatchNumberTap(myNumOrd);
          });
          if (this.patchSelectPendingStart === myNumOrd) {
            ringGfx.lineStyle(3, 0x00f0ff, 1);
            ringGfx.strokeRoundedRect(-baseSize * 0.52, -baseSize * 0.52, baseSize * 1.04, baseSize * 1.04, 10);
          }
        }

        this.boardContainer.add(nodeContainer);
        this.nodeItems.push({
          index: idx,
          x: cx,
          y: boardCy,
          size: baseSize,
          token: tok,
          container: nodeContainer,
          textObj: txt,
          ringGfx,
        });
      } else if (tok.type === 'op') {
        // Operator node
        const isSeq = this.currentLevel.mode === 'sequence';
        const opSize = baseSize * 0.88;

        const opBg = this.add.graphics();
        const drawOp = (hovered: boolean) => {
          opBg.clear();
          opBg.fillStyle(hovered ? 0x00f0ff : 0x16222e, 0.96);
          opBg.fillRoundedRect(-opSize / 2, -opSize / 2, opSize, opSize, 14);
          opBg.lineStyle(2.5, hovered ? 0xffffff : isSeq ? 0xffa834 : 0x5c778a, 1);
          opBg.strokeRoundedRect(-opSize / 2, -opSize / 2, opSize, opSize, 14);
        };
        drawOp(false);

        const opTxt = this.add
          .text(0, -1, tok.op, {
            fontFamily: 'ChakraPetch, sans-serif',
            fontSize: `${Math.round(baseSize * 0.48)}px`,
            color: isSeq ? '#ffd27d' : '#9bb4c2',
          })
          .setOrigin(0.5);

        nodeContainer.add([opBg, opTxt]);

        if (isSeq && !this.isAnimatingStep && !this.isLevelCleared) {
          const hitSize = Math.max(46, opSize);
          nodeContainer.setSize(hitSize, hitSize);
          nodeContainer.setInteractive({ useHandCursor: true });
          nodeContainer.on('pointerover', () => {
            drawOp(true);
            opTxt.setColor('#05141c');
          });
          nodeContainer.on('pointerout', () => {
            drawOp(false);
            opTxt.setColor('#ffd27d');
          });
          nodeContainer.on('pointerdown', () => {
            this.handleSequenceOperatorTap(idx);
          });
        }

        this.boardContainer.add(nodeContainer);
        this.nodeItems.push({
          index: idx,
          x: cx,
          y: boardCy,
          size: opSize,
          token: tok,
          container: nodeContainer,
          textObj: opTxt,
          ringGfx: opBg,
        });
      }
    });

    // If Patch Mode, render the movable parenthesis nudge controls & TEST PATCH button below the expression
    if (this.currentLevel.mode === 'patch' && !this.isLevelCleared) {
      this.buildPatchControls(w, boardCy + baseSize * 0.82 + (compact ? 18 : 26), compact);
    }

    // Update target / nodes-left LED readout
    if (this.targetValText) {
      const opsLeft = this.tokens.filter((t) => t.type === 'op').length;
      const targetDisplay =
        this.currentLevel.mode === 'patch'
          ? `${this.currentLevel.targetVoltage}V`
          : opsLeft > 0
            ? `${opsLeft} ${opsLeft === 1 ? 'OP' : 'OPS'}`
            : `${this.tokens[0]?.type === 'num' ? this.tokens[0].value : '--'}V`;
      this.targetValText.setText(targetDisplay);
    }
  }

  private buildPatchControls(w: number, ctrlY: number, compact: boolean): void {
    const cx = w * 0.5;
    const btnH = compact ? 42 : 46;
    const nudgeW = compact ? 44 : 48;

    const makeCtrlBtn = (
      x: number,
      bw: number,
      label: string,
      color: number,
      onClick: () => void
    ) => {
      const c = this.add.container(x, ctrlY);
      const bg = this.add.graphics();
      const draw = (hi: boolean) => {
        bg.clear();
        bg.fillStyle(hi ? color : 0x0d1b26, hi ? 0.95 : 0.95);
        bg.fillRoundedRect(-bw / 2, -btnH / 2, bw, btnH, 8);
        bg.lineStyle(2, color, 0.95);
        bg.strokeRoundedRect(-bw / 2, -btnH / 2, bw, btnH, 8);
      };
      draw(false);
      const t = this.add
        .text(0, 0, label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '14px' : '16px',
          color: '#e8faff',
        })
        .setOrigin(0.5);
      c.add([bg, t]);
      c.setSize(Math.max(44, bw), Math.max(44, btnH));
      c.setInteractive({ useHandCursor: true });
      c.on('pointerover', () => {
        draw(true);
        t.setColor('#05141c');
      });
      c.on('pointerout', () => {
        draw(false);
        t.setColor('#e8faff');
      });
      c.on('pointerdown', onClick);
      this.boardContainer.add(c);
    };

    const testW = compact ? 154 : 186;
    const gap = compact ? 8 : 12;
    const leftGroupX = cx - testW / 2 - gap - nudgeW * 1.5;
    const rightGroupX = cx + testW / 2 + gap + nudgeW * 1.5;

    // Left clip controls: ◀ ( and ( ▶
    makeCtrlBtn(leftGroupX - nudgeW * 0.55, nudgeW, '◀ (', 0x00f0ff, () => this.nudgeParen('open', -1));
    makeCtrlBtn(leftGroupX + nudgeW * 0.55, nudgeW, '( ▶', 0x00f0ff, () => this.nudgeParen('open', 1));

    // Center TEST PATCH button
    makeCtrlBtn(cx, testW, '⚡ TEST PATCH', 0x39ff88, () => this.runPatchTest());

    // Right clip controls: ◀ ) and ) ▶
    makeCtrlBtn(rightGroupX - nudgeW * 0.55, nudgeW, '◀ )', 0x00f0ff, () => this.nudgeParen('close', -1));
    makeCtrlBtn(rightGroupX + nudgeW * 0.55, nudgeW, ') ▶', 0x00f0ff, () => this.nudgeParen('close', 1));

    // Subtle tip text
    const tip = this.add
      .text(cx, ctrlY + (compact ? 30 : 34), 'Tap two numbers or use ◀ ( ▶ / ◀ ) ▶ clips to move parentheses', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '10px' : '11px',
        color: '#7aa4b5',
      })
      .setOrigin(0.5);
    this.boardContainer.add(tip);
  }

  private nudgeParen(which: 'open' | 'close', delta: number): void {
    if (this.isAnimatingStep || this.isLevelCleared || !this.currentLevel.patchNumbers) return;
    const maxIdx = this.currentLevel.patchNumbers.length - 1;
    let nextOpen = this.patchOpenIdx;
    let nextClose = this.patchCloseIdx;

    if (which === 'open') {
      nextOpen = Phaser.Math.Clamp(nextOpen + delta, 0, nextClose - 1);
    } else {
      nextClose = Phaser.Math.Clamp(nextClose + delta, nextOpen + 1, maxIdx);
    }

    if (nextOpen !== this.patchOpenIdx || nextClose !== this.patchCloseIdx) {
      this.patchOpenIdx = nextOpen;
      this.patchCloseIdx = nextClose;
      this.patchSelectPendingStart = null;
      this.synth.playBracketSnap();
      this.tokens = buildPatchedTokens(
        this.currentLevel.patchNumbers,
        this.currentLevel.patchOps!,
        this.patchOpenIdx,
        this.patchCloseIdx
      );
      this.rebuildBoard();
      this.syncWindowState();
    }
  }

  private handlePatchNumberTap(numOrd: number): void {
    if (this.isAnimatingStep || this.isLevelCleared || !this.currentLevel.patchNumbers) return;
    this.synth.playClick();
    if (this.patchSelectPendingStart === null) {
      this.patchSelectPendingStart = numOrd;
      this.setDiagnostic('NOW TAP A SECOND NUMBER TO CLOSE ( )', 0x00f0ff);
      this.rebuildBoard();
      return;
    }
    if (this.patchSelectPendingStart === numOrd) {
      this.patchSelectPendingStart = null;
      this.rebuildBoard();
      return;
    }
    this.patchOpenIdx = Math.min(this.patchSelectPendingStart, numOrd);
    this.patchCloseIdx = Math.max(this.patchSelectPendingStart, numOrd);
    this.patchSelectPendingStart = null;
    this.synth.playBracketSnap();
    this.tokens = buildPatchedTokens(
      this.currentLevel.patchNumbers,
      this.currentLevel.patchOps!,
      this.patchOpenIdx,
      this.patchCloseIdx
    );
    this.setDiagnostic('PARENTHESES PATCHED — PRESS TEST PATCH ⚡', 0x39ff88);
    this.rebuildBoard();
    this.syncWindowState();
  }

  private runPatchTest(): void {
    if (this.isAnimatingStep || this.isLevelCleared || !this.currentLevel.patchNumbers) return;
    this.synth.unlock();
    const res = evaluateTokensFull(this.tokens);
    const target = this.currentLevel.targetVoltage ?? 0;

    if (res.value === null) {
      this.triggerShortCircuit(this.scale.width * 0.5, this.scale.height * 0.45, 'SHORT CIRCUIT! INVALID DIVISION');
      return;
    }

    // Animate step-by-step evaluation pulse through the patched circuit
    this.isAnimatingStep = true;
    this.stepCombo = 0;

    const runNextStep = () => {
      const validOps = getValidOperatorIndices(this.tokens);
      if (validOps.length === 0 || this.tokens.length <= 1) {
        const finalVal = this.tokens[0]?.type === 'num' ? this.tokens[0].value : null;
        if (finalVal === target) {
          this.isAnimatingStep = false;
          this.handleCircuitCompleted(finalVal);
        } else {
          const cx = this.nodeItems[0]?.x ?? this.scale.width * 0.5;
          const cy = this.nodeItems[0]?.y ?? this.scale.height * 0.45;
          this.triggerShortCircuit(
            cx,
            cy,
            `OUTPUT ${finalVal}V ≠ TARGET ${target}V — ADJUST ( ) AND RE-TEST`
          );
        }
        return;
      }

      const opIdx = validOps[0];
      const opNode = this.nodeItems[opIdx];
      const leftNode = this.nodeItems[opIdx - 1];
      const rightNode = this.nodeItems[opIdx + 1];
      const stepRes = applyOperator(this.tokens, opIdx);
      if (!stepRes) {
        this.isAnimatingStep = false;
        return;
      }

      this.synth.playValidPulse(this.stepCombo);
      this.stepCombo += 1;
      if (leftNode && opNode && rightNode) {
        this.spawnPulse(leftNode.x, leftNode.y, opNode.x, opNode.y, 0x00f0ff, 0.24);
        this.spawnPulse(rightNode.x, rightNode.y, opNode.x, opNode.y, 0x00f0ff, 0.24);
      }
      this.setDiagnostic(
        `PULSE: ${stepRes.leftVal} ${stepRes.op} ${stepRes.rightVal} = ${stepRes.result}V`,
        0x39ff88
      );

      this.time.delayedCall(260, () => {
        if (!this.scene.isActive('GameScene')) return;
        this.tokens = stepRes.nextTokens;
        this.rebuildBoard();
        this.syncWindowState();
        this.time.delayedCall(180, runNextStep);
      });
    };

    runNextStep();
  }

  // ==================== SEQUENCE MODE INTERACTION ====================
  private handleSequenceOperatorTap(opIdx: number): void {
    if (this.isAnimatingStep || this.isLevelCleared) return;
    this.synth.unlock();

    const validOps = getValidOperatorIndices(this.tokens);
    const opNode = this.nodeItems[opIdx];

    if (!validOps.includes(opIdx)) {
      const diag = diagnoseWrongOperator(this.tokens, opIdx);
      this.triggerShortCircuit(
        opNode?.x ?? this.scale.width * 0.5,
        opNode?.y ?? this.scale.height * 0.48,
        diag
      );
      return;
    }

    // Valid PEMDAS operator tapped!
    const step = applyOperator(this.tokens, opIdx);
    if (!step) return;

    this.isAnimatingStep = true;
    this.synth.playValidPulse(this.stepCombo);
    this.stepCombo += 1;

    const leftNode = this.nodeItems[opIdx - 1];
    const rightNode = this.nodeItems[opIdx + 1];
    if (leftNode && opNode && rightNode) {
      this.spawnPulse(leftNode.x, leftNode.y, opNode.x, opNode.y, 0x00f0ff, 0.24);
      this.spawnPulse(rightNode.x, rightNode.y, opNode.x, opNode.y, 0x00f0ff, 0.24);
      this.spawnSparks(opNode.x, opNode.y, 12, 0x00f0ff);
    }

    // Award per-step points
    this.score += 50;
    this.scoreValText?.setText(String(this.score));

    const bracketMsg = step.strippedBrackets > 0 ? ' • GROUP CLEARED!' : '';
    this.setDiagnostic(
      `${step.leftVal} ${step.op} ${step.rightVal} = ${step.result}V${bracketMsg}`,
      0x39ff88
    );

    this.time.delayedCall(240, () => {
      if (!this.scene.isActive('GameScene')) return;
      this.tokens = step.nextTokens;
      this.isAnimatingStep = false;
      this.rebuildBoard();
      this.syncWindowState();

      // Check if expression is fully reduced to a single voltage value
      if (this.tokens.length === 1 && this.tokens[0].type === 'num') {
        this.handleCircuitCompleted(this.tokens[0].value);
      }
    });
  }

  private triggerShortCircuit(x: number, y: number, reason: string): void {
    this.isAnimatingStep = true;
    this.faults += 1;
    this.cleanStreak = 0;
    this.streakValText?.setText('×0');
    this.synth.playShortCircuit();
    this.cameras.main.shake(220, 0.0085);
    this.spawnSparks(x, y, 28, 0xff5522);
    this.spawnSparks(x, y, 16, 0xffee55);
    this.setDiagnostic(reason, 0xff5252);
    this.syncWindowState();

    // Reset the expression line after brief spark beat
    this.time.delayedCall(650, () => {
      if (!this.scene.isActive('GameScene')) return;
      this.isAnimatingStep = false;
      this.stepCombo = 0;
      this.resetTokensFromLevel();
      this.rebuildBoard();
      this.syncWindowState();
    });
  }

  private handleCircuitCompleted(finalVoltage: number): void {
    this.isLevelCleared = true;
    const isClean = this.faults === 0;
    if (isClean) {
      this.cleanStreak += 1;
      this.totalCleanPatches += 1;
      this.score += 150 + this.cleanStreak * 25;
    } else {
      this.score += 100;
    }

    // Unlock next oscillator layer if applicable
    const nextLayers = Math.min(6, Math.max(this.synth.getActiveLayers(), this.currentLevelIndex + 2));
    this.synth.setActiveLayers(nextLayers);
    this.synth.playCircuitComplete(isClean);

    // Burst celebration sparks from center node
    const cx = this.nodeItems[0]?.x ?? this.scale.width * 0.5;
    const cy = this.nodeItems[0]?.y ?? this.scale.height * 0.46;
    this.spawnSparks(cx, cy, 32, isClean ? 0x39ff88 : 0x00f0ff);

    this.scoreValText?.setText(String(this.score));
    this.streakValText?.setText(`×${this.cleanStreak}`);
    this.rebuildRack();

    // Persist high score & best streak
    const updatedSave: SaveData = {
      highScore: Math.max(this.saveData.highScore, this.score),
      maxLevelReached: Math.max(this.saveData.maxLevelReached, this.currentLevelIndex + 2),
      bestStreak: Math.max(this.saveData.bestStreak, this.cleanStreak),
    };
    this.saveData = updatedSave;
    saveState('pemdas_circuit_save_v1', updatedSave);

    this.setDiagnostic(
      isClean
        ? `CLEAN PATCH! OUTPUT LOCKED AT ${finalVoltage}V (+${150 + this.cleanStreak * 25} PTS)`
        : `CIRCUIT ONLINE: ${finalVoltage}V`,
      0x39ff88
    );
    this.syncWindowState();

    // If Level 10 just finished (not yet endless), show Victory & Endless Lab unlock modal
    if (!this.isEndless && this.currentLevelIndex === this.levels.length - 1) {
      this.isVictoryOpen = true;
      this.syncWindowState();
      this.renderVictoryModal();
    } else {
      this.renderLevelCompleteModal();
    }
  }

  private advanceToNextLevel(): void {
    this.synth.playClick();
    this.loadLevel(this.currentLevelIndex + 1);
  }

  // ==================== MODALS (COMPLETE / VICTORY / PEMDAS HELP) ====================
  private renderLevelCompleteModal(): void {
    this.modalContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 640;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const mw = Math.min(w - 40, compact ? 420 : 480);
    const mh = compact ? 236 : 276;

    const backdrop = this.add.rectangle(cx, cy, w, h, 0x04070c, 0.65).setInteractive();
    const card = this.add.graphics();
    card.fillStyle(0x09111b, 0.96);
    card.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);
    card.lineStyle(2.5, this.faults === 0 ? 0x39ff88 : 0x00f0ff, 1);
    card.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);

    const header = this.add
      .text(cx, cy - mh * 0.34, this.faults === 0 ? '⚡ CLEAN PATCH BONUS!' : 'CIRCUIT ONLINE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '22px' : '28px',
        color: this.faults === 0 ? '#39ff88' : '#00f0ff',
      })
      .setOrigin(0.5);

    const bonusLine =
      this.faults === 0
        ? `Zero short-circuits! Clean Streak ×${this.cleanStreak} (+${150 + this.cleanStreak * 25} pts)`
        : `Patched with ${this.faults} short-circuit${this.faults > 1 ? 's' : ''} (+100 pts)`;

    const sub = this.add
      .text(cx, cy - mh * 0.12, bonusLine, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '12px' : '14px',
        color: '#d4e8f0',
        align: 'center',
        wordWrap: { width: mw - 36 },
      })
      .setOrigin(0.5);

    const oscInfo = this.currentLevel.oscillatorName
      ? `OSCILLATOR ONLINE: ${this.currentLevel.oscillatorName}`
      : `ALL ${this.synth.getActiveLayers()} SYNTH LAYERS HUMMING`;
    const oscTxt = this.add
      .text(cx, cy + mh * 0.06, oscInfo, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '12px' : '13px',
        color: '#ffaa33',
      })
      .setOrigin(0.5);

    const btnW = compact ? 200 : 230;
    const btnH = compact ? 44 : 50;
    const btn = this.add.container(cx, cy + mh * 0.3);
    const btnBg = this.add.graphics();
    const draw = (hi: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hi ? 0x39ff88 : 0x0b3a2c, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
      btnBg.lineStyle(2, 0x39ff88, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
    };
    draw(false);
    const btnLbl = this.add
      .text(0, 0, 'NEXT CIRCUIT ▶', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '18px' : '20px',
        color: '#eafff5',
      })
      .setOrigin(0.5);
    btn.add([btnBg, btnLbl]);
    btn.setSize(btnW, btnH);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => {
      draw(true);
      btnLbl.setColor('#051910');
    });
    btn.on('pointerout', () => {
      draw(false);
      btnLbl.setColor('#eafff5');
    });
    btn.on('pointerdown', () => this.advanceToNextLevel());

    this.modalContainer.add([backdrop, card, header, sub, oscTxt, btn]);
  }

  private renderVictoryModal(): void {
    this.modalContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 640;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const mw = Math.min(w - 36, compact ? 460 : 540);
    const mh = compact ? 270 : 320;

    const backdrop = this.add.rectangle(cx, cy, w, h, 0x04070c, 0.75).setInteractive();
    const card = this.add.graphics();
    card.fillStyle(0x09111b, 0.97);
    card.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);
    card.lineStyle(2.5, 0xffaa33, 1);
    card.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);

    const title = this.add
      .text(cx, cy - mh * 0.35, 'SYNTH BOARD FULLY POWERED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '22px' : '28px',
        color: '#ffaa33',
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy - mh * 0.08,
        `FINAL SCORE: ${this.score}   •   HIGH SCORE: ${this.saveData.highScore}\nCLEAN PATCHES: ${this.totalCleanPatches}/10   •   ALL 6 OSCILLATORS ONLINE`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '14px',
          color: '#d4f0f5',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const btnH = compact ? 44 : 48;
    const btnW = compact ? 180 : 206;
    const makeBtn = (x: number, label: string, color: number, cb: () => void) => {
      const b = this.add.container(x, cy + mh * 0.28);
      const g = this.add.graphics();
      const draw = (hi: boolean) => {
        g.clear();
        g.fillStyle(hi ? color : 0x0f1f2b, 1);
        g.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
        g.lineStyle(2, color, 1);
        g.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
      };
      draw(false);
      const t = this.add
        .text(0, 0, label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '15px' : '17px',
          color: '#ffffff',
        })
        .setOrigin(0.5);
      b.add([g, t]);
      b.setSize(btnW, btnH);
      b.setInteractive({ useHandCursor: true });
      b.on('pointerover', () => {
        draw(true);
        t.setColor('#05141c');
      });
      b.on('pointerout', () => {
        draw(false);
        t.setColor('#ffffff');
      });
      b.on('pointerdown', cb);
      return b;
    };

    const endlessBtn = makeBtn(cx - btnW * 0.56, '⚡ ENDLESS LAB', 0x39ff88, () => {
      this.synth.playClick();
      this.loadLevel(this.levels.length);
    });
    const replayBtn = makeBtn(cx + btnW * 0.56, 'REPLAY 01–10', 0x00f0ff, () => {
      this.synth.playClick();
      this.score = 0;
      this.cleanStreak = 0;
      this.totalCleanPatches = 0;
      this.loadLevel(0);
    });

    this.modalContainer.add([backdrop, card, title, stats, endlessBtn, replayBtn]);
  }

  private toggleHelpModal(): void {
    this.synth.playClick();
    this.isHelpOpen = !this.isHelpOpen;
    if (this.isHelpOpen) {
      this.renderHelpModal();
    } else {
      this.modalContainer.removeAll(true);
      if (this.isVictoryOpen) this.renderVictoryModal();
      else if (this.isLevelCleared) this.renderLevelCompleteModal();
    }
  }

  private renderHelpModal(): void {
    this.modalContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 640;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const mw = Math.min(w - 36, compact ? 480 : 560);
    const mh = Math.min(h - 32, compact ? 296 : 340);

    const backdrop = this.add.rectangle(cx, cy, w, h, 0x04070c, 0.72).setInteractive();
    backdrop.on('pointerdown', () => this.toggleHelpModal());

    const card = this.add.graphics();
    card.fillStyle(0x09111b, 0.97);
    card.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);
    card.lineStyle(2, 0x00f0ff, 0.95);
    card.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);

    const title = this.add
      .text(cx, cy - mh * 0.39, 'PEMDAS CIRCUIT REFERENCE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '24px',
        color: '#00f0ff',
      })
      .setOrigin(0.5);

    const rules = [
      '1. GROUPING FIRST: Innermost ( ) → [ ] → { }',
      '2. MULTIPLY & DIVIDE: Tap × and ÷ left to right',
      '3. ADD & SUBTRACT: Tap + and - left to right',
      '4. PATCH MODE: Place ( ) around terms to hit TARGET V',
      '5. VOLTAGE SPIKES: Flickering ⚡ nodes cycle values!',
    ].join('\n');

    const body = this.add
      .text(cx, cy - mh * 0.02, rules, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '12px' : '14px',
        color: '#dff4fa',
        lineSpacing: compact ? 8 : 11,
        wordWrap: { width: mw - 42 },
      })
      .setOrigin(0.5);

    const closeBtn = this.add
      .text(cx, cy + mh * 0.37, '[ CLOSE REFERENCE ]', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '15px' : '17px',
        color: '#ffaa33',
        backgroundColor: '#13202d',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => this.toggleHelpModal());

    this.modalContainer.add([backdrop, card, title, body, closeBtn]);
  }

  private toggleMute(): void {
    const muted = this.synth.toggleMute();
    this.muteBtnText?.setText(muted ? 'MUTE' : 'SFX ON');
  }

  // ==================== PARTICLES & PULSES ====================
  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.35,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  private spawnPulse(x0: number, y0: number, x1: number, y1: number, color: number, duration: number): void {
    this.pulses.push({ x0, y0, x1, y1, t: 0, duration, color });
  }

  // ==================== UPDATE LOOP ====================
  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Pulse active oscillator LEDs gently in rhythm
    const activeCount = this.synth.getActiveLayers();
    for (let i = 0; i < this.oscLedDots.length; i++) {
      if (i < activeCount) {
        const beat = 0.72 + 0.28 * Math.sin(this.elapsed * 5.2 + i * 0.9);
        this.oscLedDots[i].setAlpha(beat);
      }
    }

    // Update Voltage Spike nodes (if any exist in current expression)
    if (!this.isAnimatingStep && !this.isLevelCleared && !this.isHelpOpen) {
      const hasSpike = this.tokens.some((t) => t.type === 'num' && t.spikeValues && t.spikeValues.length > 1);
      if (hasSpike) {
        this.spikeTimer += dt;
        const warnWindow = this.spikeInterval - 0.55;
        if (this.spikeTimer >= warnWindow && !this.spikeWarningActive) {
          this.spikeWarningActive = true;
        }
        if (this.spikeTimer >= this.spikeInterval) {
          this.spikeTimer = 0;
          this.spikeWarningActive = false;
          let changed = false;
          for (let i = 0; i < this.tokens.length; i++) {
            const t = this.tokens[i];
            if (t.type === 'num' && t.spikeValues && t.spikeValues.length > 1) {
              const nextIdx = ((t.spikeIndex ?? 0) + 1) % t.spikeValues.length;
              t.spikeIndex = nextIdx;
              t.value = t.spikeValues[nextIdx];
              const item = this.nodeItems[i];
              if (item?.textObj) {
                item.textObj.setText(String(t.value));
                this.spawnSparks(item.x, item.y, 7, 0xff4fd8);
              }
              changed = true;
            }
          }
          if (changed) {
            this.synth.playSpikeGlitch();
            this.syncWindowState();
          }
        }
      }
    }

    // Draw sparks & electric pulses
    this.fxGfx.clear();

    // Draw subtle ambient electrical current moving along the main copper bus
    if (this.nodeItems.length > 1) {
      const first = this.nodeItems[0];
      const last = this.nodeItems[this.nodeItems.length - 1];
      const prog = (this.elapsed * 0.45) % 1;
      const px = Phaser.Math.Linear(first.x - 30, last.x + 30, prog);
      this.fxGfx.fillStyle(0x00f0ff, 0.75);
      this.fxGfx.fillCircle(px, first.y, 3.5);
    }

    // Update & render active electric pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.t += dt;
      const u = Math.min(1, p.t / p.duration);
      const px = Phaser.Math.Linear(p.x0, p.x1, u);
      const py = Phaser.Math.Linear(p.y0, p.y1, u);
      this.fxGfx.fillStyle(p.color, 0.95);
      this.fxGfx.fillCircle(px, py, 8 * (1 - u * 0.35));
      this.fxGfx.lineStyle(3, 0xffffff, 0.85 * (1 - u * 0.5));
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(p.x0, p.y0);
      this.fxGfx.lineTo(px, py);
      this.fxGfx.strokePath();
      if (p.t >= p.duration) {
        this.pulses.splice(i, 1);
      }
    }

    // Update & render spark particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 320 * dt; // subtle gravity
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      this.fxGfx.fillStyle(s.color, alpha);
      this.fxGfx.fillCircle(s.x, s.y, s.size * alpha + 0.8);
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
      }
    }
  }
}
