import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { soundManager } from '../audio/soundManager';
import {
  evaluateEquationAttempt,
  formatEquationDisplay,
  getFactFamilyEquations,
  isValidTriad,
  PUZZLE_LEVELS,
} from '../data/levels';
import {
  DriveOperator,
  EquationDef,
  GamePublicState,
  GameScreen,
  PuzzleLevel,
  PuzzlePhase,
  SaveData,
  SlotRole,
  TriadSlots,
} from '../types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  unlockedOrnaments: [],
  highestLevelCleared: 0,
};

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface SoundRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface MountSlotVisual {
  role: SlotRole;
  container: Phaser.GameObjects.Container;
  socketGfx: Phaser.GameObjects.Graphics;
  gearSprite: Phaser.GameObjects.Image;
  numberText: Phaser.GameObjects.Text;
  roleLabel: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  x: number;
  y: number;
  radius: number;
}

interface TrayTokenVisual {
  trayIndex: number;
  value: number;
  used: boolean;
  container: Phaser.GameObjects.Container;
  gearSprite: Phaser.GameObjects.Image;
  glowCircle: Phaser.GameObjects.Arc;
  numberText: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  dragging: boolean;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  hudH: number;
  boardX: number;
  boardY: number;
  boardW: number;
  boardH: number;
  triCenterX: number;
  triCenterY: number;
  triRadius: number;
  gearSize: number;
  ledgerX: number;
  ledgerY: number;
  ledgerW: number;
  ledgerH: number;
  trayY: number;
  trayGearSize: number;
  bellX: number;
  bellY: number;
  bellScale: number;
}

export class ClockworkScene extends Phaser.Scene {
  // Game state
  private screen: GameScreen = 'title';
  private phase: PuzzlePhase = 'triad';
  private levelIndex = 0;
  private score = 0;
  private highScore = 0;
  private multiplier = 1.0;
  private cleanStreak = 0;
  private ornamentsEarned: number[] = [];
  private triad: TriadSlots = { whole: null, left: null, right: null };
  private triadTraySource: Record<SlotRole, number | null> = { whole: null, left: null, right: null };
  private expectedEquations: EquationDef[] = [];
  private solvedEquationKeys: Set<string> = new Set();
  private activeOperator: DriveOperator = '+';
  private builderNumbers: number[] = [];
  private selectedTrayIndex: number | null = null;
  private frictionCount = 0;
  private levelFriction = 0;
  private helpVisible = false;
  private isPaused = false;

  // Animation timers & physics feel
  private simTime = 0;
  private beltOffset = 0;
  private cogSpeedBoost = 1.0;
  private frictionSlowdown = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private bellSwingAngle = 0;
  private bellSwingVel = 0;
  private triadJammed = false;
  private sparks: Spark[] = [];
  private soundRings: SoundRing[] = [];
  private hintMessage = 'Place 3 brass gears so Part + Part = Whole!';
  private hintTone: 'normal' | 'good' | 'warn' = 'normal';

  // Persistent save cleanup
  private unsubAutoSave: (() => void) | null = null;

  // Layout
  private L!: LayoutMetrics;

  // Scene display layers
  private bgImage!: Phaser.GameObjects.Image;
  private ambientCogs: { sprite: Phaser.GameObjects.Image; speed: number; baseScale: number; rx: number; ry: number }[] = [];
  private bellSprite!: Phaser.GameObjects.Image;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  // Blueprint container (shakes on friction!)
  private blueprintContainer!: Phaser.GameObjects.Container;
  private blueprintBaseX = 0;
  private blueprintBaseY = 0;
  private boardGfx!: Phaser.GameObjects.Graphics;
  private beltGfx!: Phaser.GameObjects.Graphics;
  private mountSlots!: Record<SlotRole, MountSlotVisual>;
  private trayTokens: TrayTokenVisual[] = [];

  // Drive belt toggle & equation UI inside blueprintContainer
  private beltToggleContainer!: Phaser.GameObjects.Container;
  private addBtnBg!: Phaser.GameObjects.Graphics;
  private subBtnBg!: Phaser.GameObjects.Graphics;
  private addBtnText!: Phaser.GameObjects.Text;
  private subBtnText!: Phaser.GameObjects.Text;
  private addBtnZone!: Phaser.GameObjects.Zone;
  private subBtnZone!: Phaser.GameObjects.Zone;

  private ledgerTitleText!: Phaser.GameObjects.Text;
  private equationRowContainers: Phaser.GameObjects.Container[] = [];
  private equationRowBgs: Phaser.GameObjects.Graphics[] = [];
  private equationRowTexts: Phaser.GameObjects.Text[] = [];
  private equationRowChecks: Phaser.GameObjects.Text[] = [];

  private builderContainer!: Phaser.GameObjects.Container;
  private builderBg!: Phaser.GameObjects.Graphics;
  private builderSlotTexts: Phaser.GameObjects.Text[] = [];
  private builderOpText!: Phaser.GameObjects.Text;
  private builderClearBtn!: Phaser.GameObjects.Container;

  private horologistSprite!: Phaser.GameObjects.Image;
  private hintBubbleBg!: Phaser.GameObjects.Graphics;
  private hintBubbleText!: Phaser.GameObjects.Text;

  // Top HUD container
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private hudLevelText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudMultText!: Phaser.GameObjects.Text;
  private hudOrnamentText!: Phaser.GameObjects.Text;
  private hudOrnamentIcons: Phaser.GameObjects.Image[] = [];
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;
  private helpBtnContainer!: Phaser.GameObjects.Container;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private solvedOverlay!: Phaser.GameObjects.Container;
  private gameoverOverlay!: Phaser.GameObjects.Container;
  private helpOverlay!: Phaser.GameObjects.Container;

  // Resize listener ref
  private onResizeBound!: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ClockworkScene' });
  }

  init(): void {
    this.screen = 'title';
    this.phase = 'triad';
    this.levelIndex = 0;
    this.score = 0;
    this.multiplier = 1.0;
    this.cleanStreak = 0;
    this.ornamentsEarned = [];
    this.triad = { whole: null, left: null, right: null };
    this.triadTraySource = { whole: null, left: null, right: null };
    this.expectedEquations = [];
    this.solvedEquationKeys = new Set();
    this.activeOperator = '+';
    this.builderNumbers = [];
    this.selectedTrayIndex = null;
    this.frictionCount = 0;
    this.levelFriction = 0;
    this.helpVisible = false;
    this.isPaused = false;
    this.simTime = 0;
    this.beltOffset = 0;
    this.cogSpeedBoost = 1.0;
    this.frictionSlowdown = 0;
    this.shakeTimer = 0;
    this.bellSwingAngle = 0;
    this.bellSwingVel = 0;
    this.triadJammed = false;
    this.sparks = [];
    this.soundRings = [];
    this.trayTokens = [];
    this.ambientCogs = [];
    this.equationRowContainers = [];
    this.equationRowBgs = [];
    this.equationRowTexts = [];
    this.equationRowChecks = [];
    this.builderSlotTexts = [];
    this.hudOrnamentIcons = [];
  }

  create(): void {
    this.L = this.computeLayout(this.scale.width, this.scale.height);

    // 1. Background & decorative ambient gears
    this.bgImage = this.add.image(0, 0, 'workshop_bg').setOrigin(0.5);
    this.createAmbientCogs();

    // 2. Hanging chiming tower bell
    this.bellSprite = this.add.image(0, 0, 'tower_bell').setOrigin(0.5, 0.14).setDepth(20);

    // 3. Main blueprint board container (shakes when jammed)
    this.blueprintContainer = this.add.container(0, 0).setDepth(10);
    this.boardGfx = this.add.graphics();
    this.beltGfx = this.add.graphics();
    this.blueprintContainer.add([this.boardGfx, this.beltGfx]);

    this.createMountSlots();
    this.createBeltToggle();
    this.createEquationLedger();
    this.createEquationBuilder();
    this.createHorologistHint();

    // 4. FX layer (sparks + bell sound waves)
    this.fxGraphics = this.add.graphics().setDepth(30);

    // 5. Top HUD bar
    this.createHud();
    this.hudContainer.setDepth(25);

    // 6. Overlays
    this.createTitleOverlay();
    this.createSolvedOverlay();
    this.createGameOverOverlay();
    this.createHelpOverlay();

    // 7. Load initial level data (visible live behind title)
    this.loadLevel(0, false);

    // 8. Apply responsive layout
    this.applyLayout();

    // 9. Keyboard shortcuts
    this.setupKeyboard();

    // 10. Storage hydration + auto-save
    void this.hydrateSave();

    // 11. Resize handler
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.L = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
    });

    // 12. Register window.game handle
    this.registerWindowHandle();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const saved = await loadState<SaveData>('clockwork_save', DEFAULT_SAVE);
      if (saved && typeof saved === 'object') {
        this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
      }
      this.unsubAutoSave = registerAutoSave(
        () => ({
          clockwork_save: {
            schemaVersion: 1,
            highScore: Math.max(this.highScore, this.score),
            unlockedOrnaments: [...this.ornamentsEarned],
            highestLevelCleared: this.levelIndex,
          } as SaveData,
        }),
        { intervalMs: 12000 },
      );
    } catch {
      // Ignore storage errors
    }
  }

  private persistProgress(): void {
    this.highScore = Math.max(this.highScore, this.score);
    void saveState('clockwork_save', {
      schemaVersion: 1,
      highScore: this.highScore,
      unlockedOrnaments: [...this.ornamentsEarned],
      highestLevelCleared: Math.max(0, this.levelIndex + (this.phase === 'solved' ? 1 : 0)),
    } as SaveData);
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = w < 900 || h < 500;
    const hudH = compact ? 46 : 56;
    const padX = Math.max(12, Math.min(36, w * 0.03));
    const padBottom = Math.max(10, Math.min(24, h * 0.025));

    const availW = w - padX * 2;
    const availH = h - hudH - padBottom - (compact ? 10 : 18);
    const boardW = Math.min(availW, compact ? availW : 1120);
    const boardH = Math.min(availH, compact ? availH : 610);
    const boardX = (w - boardW) / 2;
    const boardY = hudH + (h - hudH - boardH) * 0.54;

    const leftColW = boardW * 0.47;
    const triCenterX = leftColW * 0.52;
    const triCenterY = compact ? boardH * 0.44 : boardH * 0.42;
    const triRadius = compact
      ? Math.min(leftColW * 0.24, boardH * 0.21, 70)
      : Math.min(leftColW * 0.27, boardH * 0.245, 118);
    const gearSize = compact
      ? Math.max(52, Math.min(66, triRadius * 0.94))
      : Math.max(66, Math.min(112, triRadius * 0.98));

    const ledgerX = leftColW + boardW * 0.03;
    const ledgerW = boardW - ledgerX - boardW * 0.035;
    const ledgerY = compact ? boardH * 0.05 : boardH * 0.07;
    const ledgerH = boardH * 0.65;

    const trayY = compact ? boardH * 0.885 : boardH * 0.875;
    const trayGearSize = compact
      ? Math.max(46, Math.min(52, boardH * 0.16))
      : Math.max(54, Math.min(84, boardW * 0.078));

    const bellX = w * 0.5;
    const bellY = hudH - (compact ? 6 : 2);
    const bellScale = compact ? 0.28 : 0.42;

    return {
      w,
      h,
      compact,
      hudH,
      boardX,
      boardY,
      boardW,
      boardH,
      triCenterX,
      triCenterY,
      triRadius,
      gearSize,
      ledgerX,
      ledgerY,
      ledgerW,
      ledgerH,
      trayY,
      trayGearSize,
      bellX,
      bellY,
      bellScale,
    };
  }

  private createAmbientCogs(): void {
    const specs = [
      { key: 'gear_copper', rx: 0.06, ry: 0.24, speed: 0.26, scale: 0.65 },
      { key: 'gear_brass_gold', rx: 0.94, ry: 0.24, speed: -0.22, scale: 0.7 },
      { key: 'gear_brass_gold', rx: 0.05, ry: 0.82, speed: -0.32, scale: 0.55 },
      { key: 'gear_copper', rx: 0.95, ry: 0.82, speed: 0.3, scale: 0.6 },
    ];
    for (const s of specs) {
      const sprite = this.add.image(0, 0, s.key).setAlpha(0.55);
      this.ambientCogs.push({ sprite, speed: s.speed, baseScale: s.scale, rx: s.rx, ry: s.ry });
    }
  }

  private createMountSlots(): void {
    const roles: SlotRole[] = ['whole', 'left', 'right'];
    const labels: Record<SlotRole, string> = {
      whole: 'WHOLE',
      left: 'PART',
      right: 'PART',
    };
    const slots = {} as Record<SlotRole, MountSlotVisual>;

    for (const role of roles) {
      const container = this.add.container(0, 0);
      const socketGfx = this.add.graphics();
      const gearSprite = this.add
        .image(0, 0, role === 'whole' ? 'gear_brass_gold' : 'gear_copper')
        .setVisible(false);
      const numberText = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '36px',
          fontStyle: 'bold',
          color: '#3b210c',
        })
        .setOrigin(0.5)
        .setVisible(false);
      const roleLabel = this.add
        .text(0, 0, labels[role], {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#6b4722',
        })
        .setOrigin(0.5);
      const hitZone = this.add.zone(0, 0, 110, 110).setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => this.handleSlotClick(role));

      container.add([socketGfx, gearSprite, numberText, roleLabel, hitZone]);
      this.blueprintContainer.add(container);

      slots[role] = {
        role,
        container,
        socketGfx,
        gearSprite,
        numberText,
        roleLabel,
        hitZone,
        x: 0,
        y: 0,
        radius: 50,
      };
    }

    this.mountSlots = slots;
  }

  private createBeltToggle(): void {
    this.beltToggleContainer = this.add.container(0, 0);

    this.addBtnBg = this.add.graphics();
    this.subBtnBg = this.add.graphics();

    this.addBtnText = this.add
      .text(0, 0, '+  ADD BELT', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fef6e4',
      })
      .setOrigin(0.5);

    this.subBtnText = this.add
      .text(0, 0, '−  SUBTRACT', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fef6e4',
      })
      .setOrigin(0.5);

    this.addBtnZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true });
    this.subBtnZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true });

    this.addBtnZone.on('pointerdown', () => this.setOperator('+'));
    this.subBtnZone.on('pointerdown', () => this.setOperator('-'));

    this.beltToggleContainer.add([
      this.addBtnBg,
      this.subBtnBg,
      this.addBtnText,
      this.subBtnText,
      this.addBtnZone,
      this.subBtnZone,
    ]);
    this.blueprintContainer.add(this.beltToggleContainer);
  }

  private createEquationLedger(): void {
    this.ledgerTitleText = this.add
      .text(0, 0, 'FACT FAMILY BLUEPRINT (0 / 4)', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#4a2b11',
      })
      .setOrigin(0.5, 0);
    this.blueprintContainer.add(this.ledgerTitleText);

    for (let i = 0; i < 4; i++) {
      const row = this.add.container(0, 0);
      const bg = this.add.graphics();
      const txt = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#5b3a1c',
        })
        .setOrigin(0.5);
      const chk = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#2e6f3e',
        })
        .setOrigin(0.5);

      row.add([bg, txt, chk]);
      this.blueprintContainer.add(row);
      this.equationRowContainers.push(row);
      this.equationRowBgs.push(bg);
      this.equationRowTexts.push(txt);
      this.equationRowChecks.push(chk);
    }
  }

  private createEquationBuilder(): void {
    this.builderContainer = this.add.container(0, 0);
    this.builderBg = this.add.graphics();
    this.builderContainer.add(this.builderBg);

    for (let i = 0; i < 3; i++) {
      const t = this.add
        .text(0, 0, '?', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#3b210c',
        })
        .setOrigin(0.5);
      this.builderSlotTexts.push(t);
      this.builderContainer.add(t);
    }

    this.builderOpText = this.add
      .text(0, 0, '+', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#1f6a44',
      })
      .setOrigin(0.5);
    this.builderContainer.add(this.builderOpText);

    const eqSign = this.add
      .text(0, 0, '=', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#4a2b11',
      })
      .setOrigin(0.5)
      .setName('eqSign');
    this.builderContainer.add(eqSign);

    // Clear button
    this.builderClearBtn = this.makeBrassButton(0, 0, 74, 38, 'Clear', 15, () => {
      soundManager.playUiClick();
      this.builderNumbers = [];
      this.refreshEquationBuilder();
    });
    this.builderContainer.add(this.builderClearBtn);

    this.blueprintContainer.add(this.builderContainer);
  }

  private createHorologistHint(): void {
    this.hintBubbleBg = this.add.graphics();
    this.horologistSprite = this.add.image(0, 0, 'horologist').setOrigin(0.5, 0.5);
    this.hintBubbleText = this.add
      .text(0, 0, this.hintMessage, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#3c2410',
        wordWrap: { width: 260 },
      })
      .setOrigin(0, 0.5);

    this.blueprintContainer.add([this.hintBubbleBg, this.horologistSprite, this.hintBubbleText]);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0);
    this.hudBg = this.add.graphics();
    this.hudContainer.add(this.hudBg);

    this.hudLevelText = this.add
      .text(0, 0, 'Lv 1/12 • Morning Chime', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f8ebd0',
      })
      .setOrigin(0, 0.5);

    this.hudScoreText = this.add
      .text(0, 0, 'Score: 0', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f8d37a',
      })
      .setOrigin(0.5, 0.5);

    this.hudMultText = this.add
      .text(0, 0, '×1.0', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#9ee8a8',
      })
      .setOrigin(0, 0.5);

    this.hudOrnamentText = this.add
      .text(0, 0, '0', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#f8ebd0',
      })
      .setOrigin(0, 0.5);

    for (let i = 0; i < 4; i++) {
      const icon = this.add
        .image(0, 0, 'ornaments_sheet', i)
        .setOrigin(0.5)
        .setAlpha(0.28);
      this.hudOrnamentIcons.push(icon);
      this.hudContainer.add(icon);
    }

    this.muteBtnContainer = this.makeBrassButton(0, 0, 74, 34, 'Sound', 14, () => {
      const muted = soundManager.toggleMute();
      this.muteBtnText.setText(muted ? 'Muted' : 'Sound');
    });
    this.muteBtnText = this.muteBtnContainer.getByName('label') as Phaser.GameObjects.Text;

    this.helpBtnContainer = this.makeBrassButton(0, 0, 38, 34, '?', 17, () => {
      soundManager.playUiClick();
      this.helpVisible = !this.helpVisible;
      this.helpOverlay.setVisible(this.helpVisible);
    });

    this.hudContainer.add([
      this.hudLevelText,
      this.hudScoreText,
      this.hudMultText,
      this.hudOrnamentText,
      this.muteBtnContainer,
      this.helpBtnContainer,
    ]);
  }

  private makeBrassButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fontSize: number,
    onClick: () => void,
    variant: 'brass' | 'emerald' = 'brass',
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    const draw = (pressed: boolean) => {
      bg.clear();
      const fill =
        variant === 'emerald'
          ? pressed
            ? 0x1d5b3a
            : 0x28784d
          : pressed
            ? 0x7c4f21
            : 0x9f6a2e;
      const border = variant === 'emerald' ? 0xd9b86c : 0xe9c472;
      bg.fillStyle(0x2a1708, 0.5);
      bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 9);
      bg.fillStyle(fill, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      bg.lineStyle(2, border, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    };
    draw(false);

    const text = this.add
      .text(0, 0, label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color: '#fff6e0',
        shadow: { offsetX: 0, offsetY: 1, color: '#2b1606', blur: 2, fill: true },
      })
      .setOrigin(0.5)
      .setName('label');

    const zone = this.add
      .zone(0, 0, Math.max(w, 44), Math.max(h, 44))
      .setInteractive({ useHandCursor: true });

    zone.on('pointerdown', () => {
      draw(true);
      onClick();
    });
    zone.on('pointerup', () => draw(false));
    zone.on('pointerout', () => draw(false));

    c.add([bg, text, zone]);
    return c;
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(50);

    const backdrop = this.add.rectangle(0, 0, 1280, 720, 0x1c1108, 0.62).setName('backdrop');
    backdrop.setInteractive(); // absorbs clicks behind modal

    const card = this.add.container(0, 0).setName('card');
    const cardBg = this.add.graphics().setName('cardBg');
    const portrait = this.add.image(-195, 6, 'horologist').setScale(0.72).setName('portrait');
    const gearDeco = this.add.image(210, -82, 'gear_brass_gold').setScale(0.32).setAlpha(0.85).setName('gearDeco');

    const title = this.add
      .text(32, -82, 'Clockwork\nFact Families', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#3c200a',
        align: 'center',
        lineSpacing: -4,
      })
      .setOrigin(0.5)
      .setName('title');

    const subtitle = this.add
      .text(32, 6, 'Slot three brass gears into the triangular mount,\nthen build all four addition & subtraction equations!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        color: '#5a3818',
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5)
      .setName('subtitle');

    const startBtn = this.makeBrassButton(
      32,
      82,
      220,
      54,
      'Start Tuning',
      22,
      () => this.startGame(),
      'emerald',
    ).setName('startBtn');

    card.add([cardBg, gearDeco, portrait, title, subtitle, startBtn]);
    this.titleOverlay.add([backdrop, card]);
  }

  private createSolvedOverlay(): void {
    this.solvedOverlay = this.add.container(0, 0).setDepth(45).setVisible(false);
    const backdrop = this.add.rectangle(0, 0, 1280, 720, 0x1a1008, 0.45).setName('backdrop');
    backdrop.setInteractive();

    const card = this.add.container(0, 0).setName('card');
    const cardBg = this.add.graphics().setName('cardBg');
    const heading = this.add
      .text(0, -96, 'Chimes Ring True!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#3b200a',
      })
      .setOrigin(0.5)
      .setName('heading');

    const ornamentImg = this.add
      .image(0, -28, 'ornaments_sheet', 0)
      .setOrigin(0.5, 0.76)
      .setScale(0.32)
      .setName('ornamentImg');
    const rewardText = this.add
      .text(0, 38, 'Earned: Brass Astrolabe', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#6b4118',
      })
      .setOrigin(0.5)
      .setName('rewardText');

    const bonusText = this.add
      .text(0, 62, '+250 pts  •  Clockwork Speed ×1.5', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: '#2d683d',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setName('bonusText');

    const nextBtn = this.makeBrassButton(
      0,
      104,
      220,
      46,
      'Next Clockwork',
      20,
      () => this.nextLevel(),
      'emerald',
    ).setName('nextBtn');

    card.add([cardBg, heading, ornamentImg, rewardText, bonusText, nextBtn]);
    this.solvedOverlay.add([backdrop, card]);
  }

  private createGameOverOverlay(): void {
    this.gameoverOverlay = this.add.container(0, 0).setDepth(55).setVisible(false);
    const backdrop = this.add.rectangle(0, 0, 1280, 720, 0x1a1008, 0.65).setName('backdrop');
    backdrop.setInteractive();

    const card = this.add.container(0, 0).setName('card');
    const cardBg = this.add.graphics().setName('cardBg');
    const heading = this.add
      .text(0, -102, 'Master Horologist!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#3b200a',
      })
      .setOrigin(0.5);

    const summary = this.add
      .text(0, -22, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '19px',
        color: '#5a3818',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5)
      .setName('summary');

    const replayBtn = this.makeBrassButton(
      0,
      86,
      210,
      50,
      'Play Again',
      21,
      () => {
        soundManager.playUiClick();
        this.restartRun();
      },
      'emerald',
    );

    card.add([cardBg, heading, summary, replayBtn]);
    this.gameoverOverlay.add([backdrop, card]);
  }

  private createHelpOverlay(): void {
    this.helpOverlay = this.add.container(0, 0).setDepth(60).setVisible(false);
    const backdrop = this.add.rectangle(0, 0, 1280, 720, 0x180f07, 0.58).setName('backdrop');
    backdrop.setInteractive();
    backdrop.on('pointerdown', () => {
      this.helpVisible = false;
      this.helpOverlay.setVisible(false);
    });

    const card = this.add.container(0, 0).setName('card');
    const cardBg = this.add.graphics().setName('cardBg');
    const title = this.add
      .text(0, -96, 'How to Tune the Bell Tower', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#3c200a',
      })
      .setOrigin(0.5);

    const body = this.add
      .text(
        0,
        -6,
        '1. Slot 3 Gears: Drag or tap brass gears into the triangle\n' +
          '    so that Bottom Part + Bottom Part = Top Whole.\n' +
          '2. Toggle Drive Belts: Switch between + (Add) and − (Subtract).\n' +
          '3. Build 4 Equations: Tap the 3 spinning gears in order to\n' +
          '    unlock both addition and both subtraction facts!',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          color: '#4f3014',
          lineSpacing: 6,
        },
      )
      .setOrigin(0.5);

    const closeBtn = this.makeBrassButton(0, 96, 150, 44, 'Got It!', 18, () => {
      soundManager.playUiClick();
      this.helpVisible = false;
      this.helpOverlay.setVisible(false);
    });

    card.add([cardBg, title, body, closeBtn]);
    this.helpOverlay.add([backdrop, card]);
  }

  private setupKeyboard(): void {
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.phase === 'equations') {
        if (ev.key === '+' || ev.key === '=') {
          this.setOperator('+');
        } else if (ev.key === '-' || ev.key === '_') {
          this.setOperator('-');
        } else if (ev.key === ' ') {
          this.setOperator(this.activeOperator === '+' ? '-' : '+');
        } else if (ev.key === 'Backspace' || ev.key === 'Escape') {
          this.builderNumbers = [];
          this.refreshEquationBuilder();
        } else if (ev.key === '1' && this.triad.left !== null) {
          this.pickEquationNumber(this.triad.left);
        } else if (ev.key === '2' && this.triad.right !== null) {
          this.pickEquationNumber(this.triad.right);
        } else if (ev.key === '3' && this.triad.whole !== null) {
          this.pickEquationNumber(this.triad.whole);
        }
      } else if (this.phase === 'solved' && (ev.key === 'Enter' || ev.key === ' ')) {
        this.nextLevel();
      }
    });
  }

  public startGame(): void {
    soundManager.unlockAndStartBgm();
    soundManager.playChimeStep(1);
    this.screen = 'playing';
    this.titleOverlay.setVisible(false);
    this.gameoverOverlay.setVisible(false);
    this.solvedOverlay.setVisible(false);
    this.loadLevel(0, true);
  }

  private restartRun(): void {
    this.score = 0;
    this.multiplier = 1.0;
    this.cleanStreak = 0;
    this.ornamentsEarned = [];
    this.frictionCount = 0;
    this.screen = 'playing';
    this.gameoverOverlay.setVisible(false);
    this.solvedOverlay.setVisible(false);
    this.loadLevel(0, true);
  }

  private currentLevel(): PuzzleLevel {
    return PUZZLE_LEVELS[Math.min(this.levelIndex, PUZZLE_LEVELS.length - 1)];
  }

  private loadLevel(index: number, resetHint = true): void {
    this.levelIndex = Math.max(0, Math.min(index, PUZZLE_LEVELS.length - 1));
    this.phase = 'triad';
    this.triad = { whole: null, left: null, right: null };
    this.triadTraySource = { whole: null, left: null, right: null };
    this.expectedEquations = [];
    this.solvedEquationKeys.clear();
    this.activeOperator = '+';
    this.builderNumbers = [];
    this.selectedTrayIndex = null;
    this.triadJammed = false;
    this.levelFriction = 0;
    this.solvedOverlay.setVisible(false);

    if (resetHint) {
      this.setHint('Slot 3 gears into the triangle: Part + Part = Whole!', 'normal');
    }

    this.rebuildTrayTokens();
    this.refreshMountSlots();
    this.refreshEquationLedger();
    this.refreshEquationBuilder();
    this.refreshBeltToggle();
    this.refreshHud();
    this.applyLayout();
  }

  private rebuildTrayTokens(): void {
    for (const tok of this.trayTokens) {
      tok.container.destroy();
    }
    this.trayTokens = [];

    const lvl = this.currentLevel();
    lvl.tray.forEach((value, idx) => {
      const container = this.add.container(0, 0);
      const glowCircle = this.add.circle(0, 0, 44, 0xf6c95c, 0).setStrokeStyle(3, 0xf6c95c, 0);
      const gearSprite = this.add.image(0, 0, 'gear_copper');
      const numberText = this.add
        .text(0, 0, String(value), {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '28px',
          fontStyle: 'bold',
          color: '#3b210c',
        })
        .setOrigin(0.5);

      container.add([glowCircle, gearSprite, numberText]);
      container.setSize(88, 88);
      container.setInteractive({ useHandCursor: true, draggable: true });

      const token: TrayTokenVisual = {
        trayIndex: idx,
        value,
        used: false,
        container,
        gearSprite,
        glowCircle,
        numberText,
        homeX: 0,
        homeY: 0,
        dragging: false,
      };

      let dragMoved = false;

      container.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.phase !== 'triad' || token.used) return;
        soundManager.unlockAndStartBgm();
        soundManager.playGearPickup();
        dragMoved = false;
        this.selectedTrayIndex = this.selectedTrayIndex === idx ? null : idx;
        this.refreshTrayHighlights();
      });

      container.on('dragstart', () => {
        if (this.screen !== 'playing' || this.phase !== 'triad' || token.used) return;
        token.dragging = true;
        this.selectedTrayIndex = idx;
        this.blueprintContainer.bringToTop(container);
        container.setScale(1.1);
        this.refreshTrayHighlights();
      });

      container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (!token.dragging) return;
        if (Phaser.Math.Distance.Between(dragX, dragY, token.homeX, token.homeY) > 10) {
          dragMoved = true;
        }
        container.setPosition(dragX, dragY);
      });

      container.on('dragend', () => {
        if (!token.dragging) return;
        token.dragging = false;
        container.setScale(1);

        if (dragMoved) {
          const dropRole = this.findClosestMountSlot(container.x, container.y);
          if (dropRole) {
            this.assignTrayTokenToSlot(idx, dropRole);
            return;
          }
        }
        // Snap back home
        this.tweens.add({
          targets: container,
          x: token.homeX,
          y: token.homeY,
          duration: 140,
          ease: 'Back.Out',
        });
      });

      this.blueprintContainer.add(container);
      this.trayTokens.push(token);
    });
  }

  private findClosestMountSlot(localX: number, localY: number): SlotRole | null {
    const roles: SlotRole[] = ['whole', 'left', 'right'];
    let best: SlotRole | null = null;
    let bestDist = Infinity;
    for (const r of roles) {
      const slot = this.mountSlots[r];
      const d = Phaser.Math.Distance.Between(localX, localY, slot.x, slot.y);
      if (d < slot.radius * 1.45 && d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  }

  private handleSlotClick(role: SlotRole): void {
    if (this.screen !== 'playing') return;
    soundManager.unlockAndStartBgm();

    if (this.phase === 'triad') {
      if (this.selectedTrayIndex !== null) {
        this.assignTrayTokenToSlot(this.selectedTrayIndex, role);
        return;
      }
      // If slot already has a gear, pop it back to tray
      if (this.triad[role] !== null) {
        this.clearSlotToTray(role);
        soundManager.playGearPickup();
        this.triadJammed = false;
        this.setHint('Gear returned! Choose another number for the triad.', 'normal');
        this.refreshMountSlots();
        this.refreshTrayHighlights();
      }
    } else if (this.phase === 'equations') {
      const val = this.triad[role];
      if (val !== null) {
        this.pickEquationNumber(val, role);
      }
    }
  }

  private clearSlotToTray(role: SlotRole): void {
    const srcIdx = this.triadTraySource[role];
    if (srcIdx !== null && this.trayTokens[srcIdx]) {
      const tok = this.trayTokens[srcIdx];
      tok.used = false;
      tok.container.setVisible(true);
      tok.container.setPosition(tok.homeX, tok.homeY);
    }
    this.triad[role] = null;
    this.triadTraySource[role] = null;
  }

  private assignTrayTokenToSlot(trayIndex: number, role: SlotRole): void {
    const tok = this.trayTokens[trayIndex];
    if (!tok || tok.used) return;

    // If slot is occupied, return existing gear to tray first
    if (this.triad[role] !== null) {
      this.clearSlotToTray(role);
    }

    tok.used = true;
    tok.container.setVisible(false);
    this.triad[role] = tok.value;
    this.triadTraySource[role] = trayIndex;
    this.selectedTrayIndex = null;
    this.triadJammed = false;

    soundManager.playGearClink();
    this.animateSlotPop(role);
    this.refreshMountSlots();
    this.refreshTrayHighlights();
    this.checkTriadState();
  }

  public placeGear(role: SlotRole, value: number): void {
    if (this.screen !== 'playing' || this.phase !== 'triad') return;
    const idx = this.trayTokens.findIndex((t) => !t.used && t.value === value);
    if (idx !== -1) {
      this.assignTrayTokenToSlot(idx, role);
    }
  }

  private animateSlotPop(role: SlotRole): void {
    const slot = this.mountSlots[role];
    slot.container.setScale(0.84);
    this.tweens.add({
      targets: slot.container,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Back.Out',
    });
  }

  private checkTriadState(): void {
    if (this.triad.whole === null || this.triad.left === null || this.triad.right === null) {
      return;
    }

    if (isValidTriad(this.triad)) {
      this.triadJammed = false;
      this.phase = 'equations';
      this.expectedEquations = getFactFamilyEquations(this.triad);
      this.solvedEquationKeys.clear();
      this.builderNumbers = [];
      this.activeOperator = '+';
      this.cogSpeedBoost = Math.min(2.6, this.cogSpeedBoost + 0.35);

      soundManager.playChimeStep(1);
      this.ringTowerBell(0.28);
      this.setHint('Gears meshed! Toggle + / − and tap the 3 gears to build all 4 equations!', 'good');

      // Hide unused tray tokens cleanly during Phase 2
      for (const tok of this.trayTokens) {
        tok.container.setVisible(false);
      }

      this.applyLayout();
      this.refreshMountSlots();
      this.refreshBeltToggle();
      this.refreshEquationLedger();
      this.refreshEquationBuilder();
      this.refreshHud();
    } else {
      // Invalid triad -> lock gears with friction sparks, shake blueprint, low warning bell!
      this.triadJammed = true;
      this.frictionCount++;
      this.levelFriction++;
      this.cleanStreak = 0;
      this.multiplier = Math.max(1.0, Math.round((this.multiplier - 0.2) * 10) / 10);
      this.triggerFrictionFeedback();

      const sum = this.triad.left + this.triad.right;
      if (this.triad.left === this.triad.right) {
        this.setHint('Gears jammed! Use two different Parts to make all 4 facts.', 'warn');
      } else {
        this.setHint(
          `Gears jammed! ${this.triad.left} + ${this.triad.right} = ${sum}, not ${this.triad.whole}. Tap a gear to swap it!`,
          'warn',
        );
      }
      this.refreshMountSlots();
      this.refreshHud();
    }
  }

  private triggerFrictionFeedback(): void {
    soundManager.playFrictionWarning();
    this.shakeTimer = 0.42;
    this.shakeIntensity = 7;
    this.frictionSlowdown = 1.6;
    this.bellSwingVel = -1.6;

    // Emit friction sparks at the mesh points between the 3 gears
    const bx = this.blueprintBaseX;
    const by = this.blueprintBaseY;
    const wSlot = this.mountSlots.whole;
    const lSlot = this.mountSlots.left;
    const rSlot = this.mountSlots.right;

    const points = [
      { x: bx + (wSlot.x + lSlot.x) / 2, y: by + (wSlot.y + lSlot.y) / 2 },
      { x: bx + (wSlot.x + rSlot.x) / 2, y: by + (wSlot.y + rSlot.y) / 2 },
      { x: bx + (lSlot.x + rSlot.x) / 2, y: by + (lSlot.y + rSlot.y) / 2 },
    ];

    for (const p of points) {
      for (let i = 0; i < 8; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 140;
        this.sparks.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          size: 2.5 + Math.random() * 3,
          color: Math.random() > 0.4 ? 0xffae33 : 0xff5a1f,
        });
      }
    }

    if (navigator.vibrate) {
      try {
        navigator.vibrate(25);
      } catch {
        // Ignore
      }
    }
  }

  private ringTowerBell(strength: number): void {
    this.bellSwingVel = strength * 10;
    this.soundRings.push({
      x: this.L.bellX,
      y: this.L.bellY + 46 * this.L.bellScale * 2.2,
      radius: 18,
      maxRadius: this.L.compact ? 120 : 190,
      alpha: 0.85,
    });
  }

  public setOperator(op: DriveOperator): void {
    if (this.screen !== 'playing' || this.phase !== 'equations') return;
    if (this.activeOperator !== op) {
      soundManager.playBeltSnap();
    }
    this.activeOperator = op;
    this.builderNumbers = [];
    this.refreshBeltToggle();
    this.refreshEquationBuilder();
  }

  public pickEquationNumber(value: number, role?: SlotRole): void {
    if (this.screen !== 'playing' || this.phase !== 'equations') return;
    if (this.builderNumbers.length >= 3) return;

    soundManager.playGearClink();
    if (role) {
      this.animateSlotPop(role);
    }

    this.builderNumbers.push(value);
    this.refreshEquationBuilder();

    if (this.builderNumbers.length === 3) {
      const res = evaluateEquationAttempt(
        this.builderNumbers,
        this.activeOperator,
        this.expectedEquations,
        this.solvedEquationKeys,
      );

      if (res.status === 'valid' && res.matched) {
        this.solvedEquationKeys.add(res.matched.key);
        const solvedCount = this.solvedEquationKeys.size;
        const pts = Math.round(50 * this.multiplier);
        this.score += pts;
        this.cogSpeedBoost = Math.min(3.2, this.cogSpeedBoost + 0.3);

        soundManager.playChimeStep(solvedCount + 1);
        this.ringTowerBell(0.32 + solvedCount * 0.08);
        this.setHint(
          `Chime ${solvedCount}/4! ${formatEquationDisplay(res.matched)} (+${pts} pts)`,
          'good',
        );

        // Auto-switch belt to '-' if both '+' equations are done
        const plusDone = this.expectedEquations
          .filter((e) => e.op === '+')
          .every((e) => this.solvedEquationKeys.has(e.key));
        const minusDone = this.expectedEquations
          .filter((e) => e.op === '-')
          .every((e) => this.solvedEquationKeys.has(e.key));
        if (this.activeOperator === '+' && plusDone && !minusDone) {
          this.activeOperator = '-';
        } else if (this.activeOperator === '-' && minusDone && !plusDone) {
          this.activeOperator = '+';
        }

        this.builderNumbers = [];
        this.refreshBeltToggle();
        this.refreshEquationLedger();
        this.refreshEquationBuilder();
        this.refreshHud();

        if (solvedCount === 4) {
          this.completeCurrentLevel();
        }
      } else if (res.status === 'duplicate') {
        soundManager.playUiClick();
        this.setHint(res.hint ?? 'Already built that equation!', 'normal');
        this.time.delayedCall(220, () => {
          this.builderNumbers = [];
          this.refreshEquationBuilder();
        });
      } else {
        this.frictionCount++;
        this.levelFriction++;
        this.triggerFrictionFeedback();
        this.setHint(res.hint ?? 'Try another order for those gears!', 'warn');
        this.time.delayedCall(320, () => {
          this.builderNumbers = [];
          this.refreshEquationBuilder();
        });
      }
    }
  }

  private completeCurrentLevel(): void {
    this.phase = 'solved';
    const lvl = this.currentLevel();

    if (this.levelFriction === 0) {
      this.cleanStreak++;
      this.multiplier = Math.min(3.0, Math.round((1.0 + this.cleanStreak * 0.5) * 10) / 10);
    } else {
      this.cleanStreak = 0;
    }

    const levelBonus = Math.round(150 * this.multiplier);
    this.score += levelBonus;
    this.ornamentsEarned.push(lvl.ornamentFrame);
    this.persistProgress();

    soundManager.playVictoryFanfare();
    this.ringTowerBell(0.65);
    this.cogSpeedBoost = 3.5;

    this.refreshHud();

    // Show celebratory solved overlay
    const card = this.solvedOverlay.getByName('card') as Phaser.GameObjects.Container;
    const ornamentImg = card.getByName('ornamentImg') as Phaser.GameObjects.Image;
    const rewardText = card.getByName('rewardText') as Phaser.GameObjects.Text;
    const bonusText = card.getByName('bonusText') as Phaser.GameObjects.Text;
    const nextBtn = card.getByName('nextBtn') as Phaser.GameObjects.Container;
    const nextLabel = nextBtn.getByName('label') as Phaser.GameObjects.Text;

    ornamentImg.setFrame(lvl.ornamentFrame);
    rewardText.setText(`Workshop Ornament: ${lvl.ornamentName}`);
    bonusText.setText(`+${levelBonus} Bonus  •  Clockwork Multiplier ×${this.multiplier.toFixed(1)}`);
    nextLabel.setText(
      this.levelIndex >= PUZZLE_LEVELS.length - 1 ? 'Finish Tour' : 'Next Clockwork',
    );

    this.solvedOverlay.setVisible(true);
    card.setScale(0.86);
    this.tweens.add({
      targets: card,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: 'Back.Out',
    });
  }

  public nextLevel(): void {
    if (this.screen !== 'playing') return;
    soundManager.playUiClick();
    this.solvedOverlay.setVisible(false);
    if (this.levelIndex >= PUZZLE_LEVELS.length - 1) {
      this.screen = 'gameover';
      this.persistProgress();
      const card = this.gameoverOverlay.getByName('card') as Phaser.GameObjects.Container;
      const summary = card.getByName('summary') as Phaser.GameObjects.Text;
      summary.setText(
        `All 12 Bell Tower Clockworks Tuned!\n` +
          `Final Score: ${this.score}   •   Best: ${this.highScore}\n` +
          `Brass Ornaments Collected: ${this.ornamentsEarned.length}`,
      );
      this.gameoverOverlay.setVisible(true);
      return;
    }
    this.loadLevel(this.levelIndex + 1, true);
  }

  private setHint(message: string, tone: 'normal' | 'good' | 'warn'): void {
    this.hintMessage = message;
    this.hintTone = tone;
    this.hintBubbleText.setText(message);
    const color = tone === 'good' ? '#1e5c34' : tone === 'warn' ? '#8c2214' : '#3c2410';
    this.hintBubbleText.setColor(color);
  }

  private refreshMountSlots(): void {
    const roles: SlotRole[] = ['whole', 'left', 'right'];
    for (const role of roles) {
      const slot = this.mountSlots[role];
      const val = this.triad[role];
      const hasVal = val !== null;

      slot.gearSprite.setVisible(hasVal);
      slot.numberText.setVisible(hasVal);
      if (hasVal) {
        slot.numberText.setText(String(val));
        if (this.triadJammed) {
          slot.gearSprite.setTint(0xff9977);
        } else {
          slot.gearSprite.clearTint();
        }
      }

      // Draw socket guide circle
      slot.socketGfx.clear();
      const r = slot.radius;
      slot.socketGfx.fillStyle(role === 'whole' ? 0xe9d3a3 : 0xe4cca0, 0.72);
      slot.socketGfx.fillCircle(0, 0, r * 0.88);
      slot.socketGfx.lineStyle(
        3,
        this.triadJammed ? 0xb5341c : role === 'whole' ? 0xb8842a : 0x8f5d2c,
        0.95,
      );
      slot.socketGfx.strokeCircle(0, 0, r * 0.88);
    }
  }

  private refreshTrayHighlights(): void {
    for (const tok of this.trayTokens) {
      const selected = !tok.used && this.selectedTrayIndex === tok.trayIndex;
      tok.glowCircle.setFillStyle(0xf6c95c, selected ? 0.34 : 0);
      tok.glowCircle.setStrokeStyle(3, 0xd89328, selected ? 1 : 0);
    }
  }

  private refreshBeltToggle(): void {
    const visible = this.phase === 'equations';
    this.beltToggleContainer.setVisible(visible);
    if (!visible) return;

    const btnW = this.L.compact ? 114 : 138;
    const btnH = this.L.compact ? 38 : 44;
    const gap = 12;

    const drawBtn = (g: Phaser.GameObjects.Graphics, cx: number, active: boolean, activeFill: number) => {
      g.clear();
      g.fillStyle(active ? activeFill : 0x7b6043, 1);
      g.fillRoundedRect(cx - btnW / 2, -btnH / 2, btnW, btnH, 10);
      g.lineStyle(active ? 3 : 2, active ? 0xf6d57a : 0x523920, 1);
      g.strokeRoundedRect(cx - btnW / 2, -btnH / 2, btnW, btnH, 10);
    };

    const leftCx = -(btnW / 2 + gap / 2);
    const rightCx = btnW / 2 + gap / 2;

    drawBtn(this.addBtnBg, leftCx, this.activeOperator === '+', 0x267549);
    drawBtn(this.subBtnBg, rightCx, this.activeOperator === '-', 0xa34924);

    this.addBtnText.setPosition(leftCx, 0).setAlpha(this.activeOperator === '+' ? 1 : 0.78);
    this.subBtnText.setPosition(rightCx, 0).setAlpha(this.activeOperator === '-' ? 1 : 0.78);
    this.addBtnZone.setPosition(leftCx, 0).setSize(btnW, Math.max(44, btnH));
    this.subBtnZone.setPosition(rightCx, 0).setSize(btnW, Math.max(44, btnH));
  }

  private refreshEquationLedger(): void {
    const solvedCount = this.solvedEquationKeys.size;
    this.ledgerTitleText.setText(`FACT FAMILY EQUATIONS (${solvedCount} / 4)`);

    const rowW = this.L.ledgerW - 20;
    const rowH = this.L.compact ? 33 : 52;

    for (let i = 0; i < 4; i++) {
      const bg = this.equationRowBgs[i];
      const txt = this.equationRowTexts[i];
      const chk = this.equationRowChecks[i];
      const eq = this.expectedEquations[i];
      const isSolved = eq ? this.solvedEquationKeys.has(eq.key) : false;
      const isAdd = i < 2;

      bg.clear();
      bg.fillStyle(isSolved ? 0xd9ecd4 : 0xf4e4c4, 0.96);
      bg.fillRoundedRect(-rowW / 2, -rowH / 2, rowW, rowH, 10);
      bg.lineStyle(2, isSolved ? 0x3b8a52 : isAdd ? 0x8d6c41 : 0x995838, 1);
      bg.strokeRoundedRect(-rowW / 2, -rowH / 2, rowW, rowH, 10);

      if (isSolved && eq) {
        txt.setText(formatEquationDisplay(eq));
        txt.setColor('#1f5932');
        chk.setText('✓');
      } else {
        const opSym = isAdd ? '+' : '−';
        txt.setText(`[ ? ]  ${opSym}  [ ? ]  =  [ ? ]`);
        txt.setColor(this.phase === 'equations' ? '#5c3c1e' : '#8d7050');
        chk.setText(isAdd ? 'ADD' : 'SUB');
        chk.setColor(isAdd ? '#2f6e49' : '#964927');
      }
      chk.setPosition(rowW / 2 - 34, 0);
      chk.setFontSize(isSolved ? (this.L.compact ? 22 : 26) : (this.L.compact ? 11 : 13));
    }
  }

  private refreshEquationBuilder(): void {
    const show = this.phase === 'equations';
    this.builderContainer.setVisible(show);
    if (!show) return;

    const w = this.L.ledgerW - 20;
    const h = this.L.compact ? 52 : 62;
    this.builderBg.clear();
    this.builderBg.fillStyle(0xe8d2a6, 0.96);
    this.builderBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    this.builderBg.lineStyle(2.5, 0xa87630, 1);
    this.builderBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);

    const startX = -w / 2 + 44;
    const step = Math.min(54, (w - 130) / 4.2);

    const xs = [startX, startX + step * 2, startX + step * 4];
    for (let i = 0; i < 3; i++) {
      const val = this.builderNumbers[i];
      const boxW = this.L.compact ? 38 : 44;
      const boxH = this.L.compact ? 34 : 40;
      const isNext = i === this.builderNumbers.length;
      this.builderBg.fillStyle(val !== undefined ? 0xfff8e7 : 0xf4e6c9, 1);
      this.builderBg.fillRoundedRect(xs[i] - boxW / 2, -boxH / 2, boxW, boxH, 8);
      this.builderBg.lineStyle(isNext ? 2.5 : 1.5, isNext ? 0xd08924 : 0x8a6436, 1);
      this.builderBg.strokeRoundedRect(xs[i] - boxW / 2, -boxH / 2, boxW, boxH, 8);

      this.builderSlotTexts[i]
        .setPosition(xs[i], 0)
        .setText(val !== undefined ? String(val) : '?')
        .setColor(val !== undefined ? '#381e0a' : '#9c7e5a');
    }

    this.builderOpText
      .setPosition(startX + step, 0)
      .setText(this.activeOperator === '+' ? '+' : '−')
      .setColor(this.activeOperator === '+' ? '#1f6a44' : '#9d3f1d');

    const eqSign = this.builderContainer.getByName('eqSign') as Phaser.GameObjects.Text;
    eqSign.setPosition(startX + step * 3, 0);

    this.builderClearBtn.setPosition(w / 2 - 46, 0);
  }

  private refreshHud(): void {
    const lvl = this.currentLevel();
    this.hudLevelText.setText(
      this.L.compact
        ? `Lv ${lvl.id}/${PUZZLE_LEVELS.length} • ${lvl.tier}`
        : `Level ${lvl.id}/${PUZZLE_LEVELS.length} • ${lvl.title} (${lvl.tier})`,
    );
    this.hudScoreText.setText(`Score: ${this.score}`);
    this.hudMultText.setText(`×${this.multiplier.toFixed(1)}`);
    this.hudOrnamentText.setText(`${this.ornamentsEarned.length}`);

    for (let i = 0; i < 4; i++) {
      const unlocked = this.ornamentsEarned.includes(i);
      this.hudOrnamentIcons[i].setAlpha(unlocked ? 1 : 0.25);
    }
  }

  private applyLayout(): void {
    const L = this.L;

    // 1. Background cover
    const bgScale = Math.max(L.w / 2048, L.h / 1024);
    this.bgImage.setPosition(L.w / 2, L.h / 2).setScale(bgScale);

    // 2. Ambient cogs
    const cogScaleFactor = L.compact ? 0.55 : 0.82;
    for (const c of this.ambientCogs) {
      c.sprite
        .setPosition(L.w * c.rx, L.h * c.ry)
        .setScale(c.baseScale * cogScaleFactor);
    }

    // 3. Tower bell
    this.bellSprite.setPosition(L.bellX, L.bellY).setScale(L.bellScale);

    // 4. Blueprint board container
    this.blueprintBaseX = L.boardX;
    this.blueprintBaseY = L.boardY;
    this.blueprintContainer.setPosition(this.blueprintBaseX, this.blueprintBaseY);

    this.boardGfx.clear();
    // Outer brass shadow + riveted border
    this.boardGfx.fillStyle(0x1f1107, 0.42);
    this.boardGfx.fillRoundedRect(4, 6, L.boardW, L.boardH, 18);
    this.boardGfx.fillStyle(0x8c622d, 1);
    this.boardGfx.fillRoundedRect(0, 0, L.boardW, L.boardH, 16);
    this.boardGfx.lineStyle(3, 0xd8b163, 1);
    this.boardGfx.strokeRoundedRect(1.5, 1.5, L.boardW - 3, L.boardH - 3, 15);

    // Inner aged parchment blueprint surface
    const inset = L.compact ? 9 : 13;
    this.boardGfx.fillStyle(0xf2e1be, 0.96);
    this.boardGfx.fillRoundedRect(inset, inset, L.boardW - inset * 2, L.boardH - inset * 2, 10);
    this.boardGfx.lineStyle(1.5, 0xb8955c, 0.8);
    this.boardGfx.strokeRoundedRect(
      inset + 6,
      inset + 6,
      L.boardW - (inset + 6) * 2,
      L.boardH - (inset + 6) * 2,
      7,
    );

    // Subtle blueprint drafting grid lines
    this.boardGfx.lineStyle(1, 0xc9af82, 0.28);
    const gridStep = L.compact ? 28 : 36;
    for (let gx = inset + gridStep; gx < L.boardW - inset; gx += gridStep) {
      this.boardGfx.lineBetween(gx, inset + 8, gx, L.boardH - inset - 8);
    }
    for (let gy = inset + gridStep; gy < L.boardH - inset; gy += gridStep) {
      this.boardGfx.lineBetween(inset + 8, gy, L.boardW - inset - 8, gy);
    }

    // Corner brass rivets
    const rivetPts = [
      [inset * 0.5, inset * 0.5],
      [L.boardW - inset * 0.5, inset * 0.5],
      [inset * 0.5, L.boardH - inset * 0.5],
      [L.boardW - inset * 0.5, L.boardH - inset * 0.5],
    ];
    for (const [rx, ry] of rivetPts) {
      this.boardGfx.fillStyle(0xe8c474, 1);
      this.boardGfx.fillCircle(rx, ry, 4);
      this.boardGfx.lineStyle(1, 0x4f3212, 1);
      this.boardGfx.strokeCircle(rx, ry, 4);
    }

    // Divider line between Triangular Mount and Equation Ledger
    const divX = L.ledgerX - L.boardW * 0.015;
    this.boardGfx.lineStyle(1.5, 0xb48f56, 0.55);
    this.boardGfx.lineBetween(divX, inset + 16, divX, L.boardH * 0.76);

    // 5. Triangular mount slot coordinates
    const r = L.triRadius;
    const slotCoords: Record<SlotRole, { x: number; y: number }> = {
      whole: { x: L.triCenterX, y: L.triCenterY - r * 0.92 },
      left: { x: L.triCenterX - r * 0.95, y: L.triCenterY + r * 0.68 },
      right: { x: L.triCenterX + r * 0.95, y: L.triCenterY + r * 0.68 },
    };

    const gearScale = L.gearSize / 256;
    for (const role of ['whole', 'left', 'right'] as SlotRole[]) {
      const slot = this.mountSlots[role];
      slot.x = slotCoords[role].x;
      slot.y = slotCoords[role].y;
      slot.radius = (L.gearSize * (role === 'whole' ? 1.08 : 1.0)) / 2;
      slot.container.setPosition(slot.x, slot.y);
      slot.gearSprite.setScale(gearScale * (role === 'whole' ? 1.08 : 1.0));
      slot.numberText.setFontSize(L.compact ? 26 : 36);
      slot.roleLabel.setPosition(0, role === 'whole' ? -slot.radius - 12 : slot.radius + 13);
      slot.roleLabel.setFontSize(L.compact ? 11 : 13);
      slot.hitZone.setSize(Math.max(64, slot.radius * 2.1), Math.max(64, slot.radius * 2.1));
    }

    // 6. Drive belt toggle position (under triangle)
    this.beltToggleContainer.setPosition(
      L.triCenterX,
      slotCoords.left.y + L.gearSize * 0.68 + (L.compact ? 24 : 34),
    );
    this.refreshBeltToggle();

    // 7. Equation ledger & builder on the right
    const ledgerCx = L.ledgerX + L.ledgerW / 2;
    this.ledgerTitleText
      .setPosition(ledgerCx, L.ledgerY)
      .setFontSize(L.compact ? 14 : 19);

    const rowSpacing = L.compact ? 37 : 60;
    const firstRowY = L.ledgerY + (L.compact ? 34 : 54);
    for (let i = 0; i < 4; i++) {
      this.equationRowContainers[i].setPosition(ledgerCx, firstRowY + i * rowSpacing);
      this.equationRowTexts[i].setFontSize(L.compact ? 17 : 25);
    }
    this.refreshEquationLedger();

    this.builderContainer.setPosition(ledgerCx, firstRowY + 4 * rowSpacing + (L.compact ? 6 : 18));
    this.refreshEquationBuilder();

    // 8. Horologist portrait + hint bubble (bottom-left of board in Phase 2, or under ledger in Phase 1)
    const hintH = L.compact ? 36 : 56;
    const hintW = Math.min(L.boardW * 0.44, 430);
    const hintX = L.compact ? 18 : 28;
    const hintY = L.boardH - hintH / 2 - (L.compact ? 10 : 16);

    if (this.phase === 'triad') {
      // Place hint bubble nicely under ledger on right so bottom tray has full width
      const rx = L.ledgerX + 10;
      const rw = L.ledgerW - 20;
      const ry = firstRowY + 4 * rowSpacing + (L.compact ? 4 : 16);
      this.positionHorologistHint(rx, ry, rw, hintH);
    } else {
      this.positionHorologistHint(hintX, hintY, hintW, hintH);
    }

    // 9. Numbered gear tray across the bottom
    const trayCount = this.trayTokens.length;
    const traySpan = Math.min(L.boardW * 0.72, trayCount * (L.trayGearSize + 24));
    const trayStartX = L.boardW / 2 - traySpan / 2 + traySpan / (trayCount * 2);
    const trayStep = traySpan / Math.max(1, trayCount);
    const trayScale = L.trayGearSize / 256;

    this.trayTokens.forEach((tok, idx) => {
      tok.homeX = trayStartX + idx * trayStep;
      tok.homeY = L.trayY;
      if (!tok.dragging) {
        tok.container.setPosition(tok.homeX, tok.homeY);
      }
      tok.gearSprite.setScale(trayScale);
      tok.glowCircle.setRadius(L.trayGearSize * 0.54);
      tok.numberText.setFontSize(L.compact ? 21 : 28);
      tok.container.setSize(Math.max(54, L.trayGearSize), Math.max(54, L.trayGearSize));
      tok.container.setVisible(this.phase === 'triad' && !tok.used);
    });

    // 10. Top HUD bar
    this.hudBg.clear();
    this.hudBg.fillStyle(0x2d1b0d, 0.94);
    this.hudBg.fillRect(0, 0, L.w, L.hudH);
    this.hudBg.lineStyle(2, 0xc79948, 0.9);
    this.hudBg.lineBetween(0, L.hudH, L.w, L.hudH);

    const hudMidY = L.hudH / 2;
    const leftSafe = L.compact ? 54 : 22; // keep clear of mobile host top-left button
    this.hudLevelText.setPosition(leftSafe, hudMidY).setFontSize(L.compact ? 14 : 18);
    this.hudScoreText.setPosition(L.w * 0.52, hudMidY).setFontSize(L.compact ? 14 : 18);
    this.hudMultText
      .setPosition(L.w * 0.52 + (L.compact ? 52 : 68), hudMidY)
      .setFontSize(L.compact ? 13 : 16);

    // Ornament mini shelf backing pill + icons
    const ornIconScale = L.compact ? 0.068 : 0.088;
    const ornStep = L.compact ? 26 : 34;
    const ornStartX = L.w - (L.compact ? 248 : 310);
    const pillW = ornStep * 4 + 34;
    const pillH = L.compact ? 30 : 36;
    this.hudBg.fillStyle(0x4a3019, 0.9);
    this.hudBg.fillRoundedRect(ornStartX - 18, hudMidY - pillH / 2, pillW, pillH, 9);
    this.hudBg.lineStyle(1.5, 0xc89b4b, 0.85);
    this.hudBg.strokeRoundedRect(ornStartX - 18, hudMidY - pillH / 2, pillW, pillH, 9);

    for (let i = 0; i < 4; i++) {
      this.hudOrnamentIcons[i].setPosition(ornStartX + i * ornStep, hudMidY - 1).setScale(ornIconScale);
    }
    this.hudOrnamentText
      .setPosition(ornStartX + 4 * ornStep - 4, hudMidY)
      .setFontSize(L.compact ? 14 : 17);

    this.muteBtnContainer.setPosition(L.w - (L.compact ? 84 : 96), hudMidY);
    this.helpBtnContainer.setPosition(L.w - (L.compact ? 26 : 32), hudMidY);

    // 11. Center overlays & redraw parchment modal cards
    this.layoutModal(this.titleOverlay, Math.min(L.w - 32, 620), Math.min(L.h - 32, 300));
    this.layoutModal(this.solvedOverlay, Math.min(L.w - 32, 460), Math.min(L.h - 32, 320));
    this.layoutModal(this.gameoverOverlay, Math.min(L.w - 32, 500), Math.min(L.h - 32, 290));
    this.layoutModal(this.helpOverlay, Math.min(L.w - 32, 540), Math.min(L.h - 32, 280));

    this.refreshMountSlots();
    this.refreshHud();
  }

  private positionHorologistHint(x: number, y: number, w: number, h: number): void {
    this.hintBubbleBg.clear();
    const bgFill =
      this.hintTone === 'good' ? 0xdff0d8 : this.hintTone === 'warn' ? 0xf8dcd2 : 0xf9edd4;
    const stroke =
      this.hintTone === 'good' ? 0x3b8a52 : this.hintTone === 'warn' ? 0xb5341c : 0xb88b48;
    this.hintBubbleBg.fillStyle(bgFill, 0.96);
    this.hintBubbleBg.fillRoundedRect(x, y - h / 2, w, h, 10);
    this.hintBubbleBg.lineStyle(2, stroke, 1);
    this.hintBubbleBg.strokeRoundedRect(x, y - h / 2, w, h, 10);

    const avatarSize = h * 0.92;
    this.horologistSprite.setPosition(x + avatarSize * 0.56, y).setScale(avatarSize / 256);
    this.hintBubbleText
      .setPosition(x + avatarSize + 10, y)
      .setFontSize(this.L.compact ? 12 : 14)
      .setWordWrapWidth(Math.max(120, w - avatarSize - 20));
  }

  private layoutModal(overlay: Phaser.GameObjects.Container, cw: number, ch: number): void {
    const backdrop = overlay.getByName('backdrop') as Phaser.GameObjects.Rectangle | null;
    const card = overlay.getByName('card') as Phaser.GameObjects.Container | null;
    if (backdrop) {
      backdrop.setPosition(this.L.w / 2, this.L.h / 2).setSize(this.L.w, this.L.h);
    }
    if (card) {
      card.setPosition(this.L.w / 2, this.L.h / 2);
      const scaleFit = Math.min(1, cw / 580, ch / 290);
      card.setScale(this.L.compact ? Math.max(0.76, scaleFit) : 1);
      const cardBg = card.getByName('cardBg') as Phaser.GameObjects.Graphics | null;
      if (cardBg) {
        const bw = 580;
        const bh = 290;
        cardBg.clear();
        cardBg.fillStyle(0x1e1107, 0.55);
        cardBg.fillRoundedRect(-bw / 2 + 5, -bh / 2 + 7, bw, bh, 20);
        cardBg.fillStyle(0x8e632d, 1);
        cardBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
        cardBg.lineStyle(3, 0xe8c574, 1);
        cardBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
        cardBg.fillStyle(0xf6e6c5, 1);
        cardBg.fillRoundedRect(-bw / 2 + 12, -bh / 2 + 12, bw - 24, bh - 24, 12);
        cardBg.lineStyle(1.5, 0xb89052, 0.85);
        cardBg.strokeRoundedRect(-bw / 2 + 18, -bh / 2 + 18, bw - 36, bh - 36, 9);
      }
    }
  }

  update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;

    // Smoothly decay friction slowdown & cog speed boost
    if (this.frictionSlowdown > 0) {
      this.frictionSlowdown = Math.max(0, this.frictionSlowdown - dt * 1.2);
    }
    const targetBoost = 1.0 + (this.multiplier - 1.0) * 0.75;
    this.cogSpeedBoost = Phaser.Math.Linear(this.cogSpeedBoost, targetBoost, dt * 1.5);
    const effectiveSpeed = this.cogSpeedBoost * (this.frictionSlowdown > 0 ? 0.25 : 1.0);

    // 1. Rotate decorative ambient cogs
    for (const c of this.ambientCogs) {
      c.sprite.rotation += c.speed * effectiveSpeed * dt;
    }

    // 2. Rotate title gear deco if visible
    if (this.titleOverlay.visible) {
      const card = this.titleOverlay.getByName('card') as Phaser.GameObjects.Container;
      const gd = card?.getByName('gearDeco') as Phaser.GameObjects.Image | null;
      if (gd) gd.rotation += 0.45 * dt;
    }

    // 3. Rotate mounted triad gears when valid!
    const gearsTurning = this.phase === 'equations' || this.phase === 'solved';
    if (gearsTurning && !this.triadJammed) {
      const dir = this.activeOperator === '+' ? 1 : -1;
      const spd = 0.85 * effectiveSpeed * dir;
      this.mountSlots.whole.gearSprite.rotation += spd * dt;
      this.mountSlots.left.gearSprite.rotation -= spd * 1.08 * dt;
      this.mountSlots.right.gearSprite.rotation -= spd * 1.08 * dt;
      this.beltOffset = (this.beltOffset + dt * 42 * effectiveSpeed) % 24;
    }

    // 4. Blueprint shake on friction
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const mag = (this.shakeTimer / 0.42) * this.shakeIntensity;
      this.blueprintContainer.setPosition(
        this.blueprintBaseX + (Math.random() * 2 - 1) * mag,
        this.blueprintBaseY + (Math.random() * 2 - 1) * mag * 0.6,
      );
    } else {
      this.blueprintContainer.setPosition(this.blueprintBaseX, this.blueprintBaseY);
    }

    // 5. Tower bell pendulum physics
    const springK = 22;
    const damping = 2.6;
    const accel = -springK * this.bellSwingAngle - damping * this.bellSwingVel;
    this.bellSwingVel += accel * dt;
    this.bellSwingAngle += this.bellSwingVel * dt;
    // Subtle ambient sway
    const idleSway = Math.sin(this.simTime * 1.4) * 0.025;
    this.bellSprite.rotation = this.bellSwingAngle + idleSway;

    // 6. Redraw triangular drive belts
    this.drawDriveBelts(gearsTurning);

    // 7. Update & render sparks + bell sound rings
    this.updateAndDrawFx(dt);
  }

  private drawDriveBelts(active: boolean): void {
    const g = this.beltGfx;
    g.clear();

    const w = this.mountSlots.whole;
    const l = this.mountSlots.left;
    const r = this.mountSlots.right;

    // Base leather/brass triangular frame tracks
    const beltColor = this.triadJammed
      ? 0xb5341c
      : active
        ? this.activeOperator === '+'
          ? 0x2b7a4b
          : 0xb24e24
        : 0x8e6b3d;

    g.lineStyle(this.L.compact ? 8 : 11, 0x4d3116, 0.45);
    g.lineBetween(l.x, l.y, w.x, w.y);
    g.lineBetween(r.x, r.y, w.x, w.y);
    g.lineBetween(l.x, l.y, r.x, r.y);

    g.lineStyle(this.L.compact ? 4 : 6, beltColor, active ? 0.92 : 0.65);
    g.lineBetween(l.x, l.y, w.x, w.y);
    g.lineBetween(r.x, r.y, w.x, w.y);
    g.lineBetween(l.x, l.y, r.x, r.y);

    // Animated brass rivets / beads along the drive belts showing flow direction
    if (active && !this.triadJammed) {
      const edges: [number, number, number, number][] =
        this.activeOperator === '+'
          ? [
              [l.x, l.y, w.x, w.y],
              [r.x, r.y, w.x, w.y],
            ]
          : [
              [w.x, w.y, l.x, l.y],
              [w.x, w.y, r.x, r.y],
            ];

      g.fillStyle(0xffe18c, 0.95);
      for (const [x1, y1, x2, y2] of edges) {
        const len = Phaser.Math.Distance.Between(x1, y1, x2, y2);
        for (let d = this.beltOffset; d < len; d += 24) {
          const t = d / len;
          const px = Phaser.Math.Linear(x1, x2, t);
          const py = Phaser.Math.Linear(y1, y2, t);
          g.fillCircle(px, py, 3.2);
        }
      }
    }

    // Center emblem inside triangle showing current operator
    const cx = (w.x + l.x + r.x) / 3;
    const cy = (w.y + l.y + r.y) / 3 + 4;
    g.fillStyle(0xf8ebd0, 0.92);
    g.fillCircle(cx, cy, this.L.compact ? 15 : 19);
    g.lineStyle(2, beltColor, 1);
    g.strokeCircle(cx, cy, this.L.compact ? 15 : 19);

    // Draw + or - inside center emblem
    g.lineStyle(3, beltColor, 1);
    g.lineBetween(cx - 7, cy, cx + 7, cy);
    if (!active || this.activeOperator === '+') {
      g.lineBetween(cx, cy - 7, cx, cy + 7);
    }
  }

  private updateAndDrawFx(dt: number): void {
    const g = this.fxGraphics;
    g.clear();

    // Update & draw sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy += 320 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const alpha = Math.max(0, s.life / s.maxLife);
      g.fillStyle(s.color, alpha);
      g.fillCircle(s.x, s.y, s.size * alpha + 1);
    }

    // Update & draw golden bell sound rings
    for (let i = this.soundRings.length - 1; i >= 0; i--) {
      const ring = this.soundRings[i];
      ring.radius += 160 * dt;
      ring.alpha -= 1.05 * dt;
      if (ring.alpha <= 0 || ring.radius >= ring.maxRadius) {
        this.soundRings.splice(i, 1);
        continue;
      }
      g.lineStyle(3, 0xf7d36f, ring.alpha);
      g.strokeCircle(ring.x, ring.y, ring.radius);
    }
  }

  public getPublicState(): GamePublicState {
    return {
      screen: this.screen,
      phase: this.phase,
      levelIndex: this.levelIndex,
      levelCount: PUZZLE_LEVELS.length,
      score: this.score,
      highScore: this.highScore,
      multiplier: this.multiplier,
      lives: 3,
      ornamentsCount: this.ornamentsEarned.length,
      triad: { ...this.triad },
      activeOperator: this.activeOperator,
      solvedEquations: Array.from(this.solvedEquationKeys),
      builderNumbers: [...this.builderNumbers],
      frictionCount: this.frictionCount,
      muted: soundManager.isMuted(),
      player: {
        name: 'Apprentice Horologist',
        selectedTrayIndex: this.selectedTrayIndex,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GamePublicState {
        return self.getPublicState();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause(): void {
        self.isPaused = true;
      },
      resume(): void {
        self.isPaused = false;
      },
      startGame(): void {
        self.startGame();
      },
      placeGear(role: SlotRole, value: number): void {
        self.placeGear(role, value);
      },
      setOperator(op: DriveOperator): void {
        self.setOperator(op);
      },
      pickEquationNumber(value: number): void {
        self.pickEquationNumber(value);
      },
      nextLevel(): void {
        self.nextLevel();
      },
    };
  }
}
