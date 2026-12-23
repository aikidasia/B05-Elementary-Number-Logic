import Phaser from 'phaser';
import { SynthAudio } from '../audio/SynthAudio';
import { OSCILLATOR_LAYERS } from '../game/Levels';
import { loadState } from '@pillowfort/web-kit/platform';
import { SaveData } from '../types';

export class TitleScene extends Phaser.Scene {
  private synth!: SynthAudio;
  private saveData: SaveData = { highScore: 0, maxLevelReached: 1, bestStreak: 0 };
  private bgImage!: Phaser.GameObjects.Image;
  private traceGfx!: Phaser.GameObjects.Graphics;
  private pulseGfx!: Phaser.GameObjects.Graphics;
  private uiContainer!: Phaser.GameObjects.Container;
  private leftKnob!: Phaser.GameObjects.Image;
  private rightKnob!: Phaser.GameObjects.Image;
  private pulseTime = 0;
  private _starting = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this._starting = false;
  }

  public preload(): void {
    if (!this.textures.exists('pcb_board')) {
      this.load.image('pcb_board', 'assets/backgrounds/pcb_board.png');
    }
    if (!this.textures.exists('bakelite_knob')) {
      this.load.image('bakelite_knob', 'assets/sprites/bakelite_knob.png');
    }
    if (!this.textures.exists('circuit_socket')) {
      this.load.image('circuit_socket', 'assets/sprites/circuit_socket.png');
    }
  }

  public create(): void {
    this._starting = false;
    this.synth = this.registry.get('synth') as SynthAudio;
    this.pulseTime = 0;

    // Update window.game state
    if (window.game) {
      window.game.state.screen = 'title';
    }

    this.bgImage = this.add.image(0, 0, 'pcb_board').setOrigin(0.5);
    this.traceGfx = this.add.graphics();
    this.pulseGfx = this.add.graphics();
    this.uiContainer = this.add.container(0, 0);

    // Decorative rotary knobs
    this.leftKnob = this.add.image(0, 0, 'bakelite_knob').setOrigin(0.5);
    this.rightKnob = this.add.image(0, 0, 'bakelite_knob').setOrigin(0.5);

    this.buildLayout(this.scale.width, this.scale.height);

    // Load saved high score asynchronously
    loadState<SaveData>('pemdas_circuit_save_v1', {
      highScore: 0,
      maxLevelReached: 1,
      bestStreak: 0,
    }).then((data) => {
      if (!this.scene.isActive('TitleScene')) return;
      this.saveData = data;
      this.buildLayout(this.scale.width, this.scale.height);
    });

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive('TitleScene')) return;
      this.buildLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Keyboard start
    this.input.keyboard?.on('keydown-SPACE', () => this.startGame());
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame());

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.input.keyboard?.removeAllListeners();
    });
  }

  private buildLayout(w: number, h: number): void {
    this.bgImage.setPosition(w * 0.5, h * 0.5);
    const scaleX = w / this.bgImage.width;
    const scaleY = h / this.bgImage.height;
    this.bgImage.setScale(Math.max(scaleX, scaleY));

    const compact = h < 480 || w < 640;
    const knobSize = compact ? 64 : Math.min(104, w * 0.085);
    const knobScale = knobSize / 256;
    this.leftKnob
      .setPosition(w * 0.14, h * 0.76)
      .setScale(knobScale)
      .setRotation(-0.45);
    this.rightKnob
      .setPosition(w * 0.86, h * 0.76)
      .setScale(knobScale)
      .setRotation(0.55);

    this.drawAmbientTraces(w, h);

    // Rebuild UI container
    this.uiContainer.removeAll(true);

    const cx = w * 0.5;
    const cy = h * 0.5;

    // Subtle dark recessed synth faceplate behind title for crystal-clear contrast
    const panelW = Math.min(w - 36, compact ? 540 : 680);
    const panelH = Math.min(h - 32, compact ? 310 : 410);
    const plate = this.add.graphics();
    plate.fillStyle(0x090e15, 0.86);
    plate.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
    plate.lineStyle(2, 0xc87533, 0.85);
    plate.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
    plate.lineStyle(1, 0x00f0ff, 0.28);
    plate.strokeRoundedRect(cx - panelW / 2 + 6, cy - panelH / 2 + 6, panelW - 12, panelH - 12, 12);
    this.uiContainer.add(plate);

    // Top mini-label
    const topBadge = this.add
      .text(cx, cy - panelH * 0.37, 'ANALOG SYNTHESIS // GRADE 5 ORDER OF OPERATIONS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#ffaa44',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5);
    this.uiContainer.add(topBadge);

    // Main title
    const titleSize = compact ? 30 : Math.min(50, Math.floor(w * 0.044));
    const title = this.add
      .text(cx, cy - panelH * 0.21, 'PEMDAS CIRCUIT BOARD', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: `${titleSize}px`,
        color: '#00f0ff',
        stroke: '#041a24',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.uiContainer.add(title);

    // Decorative formula strip showing the 2 modes
    const formulaY = cy - panelH * 0.03;
    const formulaText = this.add
      .text(cx, formulaY, '{ [ ( ) ] }  →  ×  ÷  →  +  -', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '15px' : '20px',
        color: '#e8f6f8',
        backgroundColor: '#0e1926',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5);
    this.uiContainer.add(formulaText);

    // Short pitch line
    const pitch = this.add
      .text(
        cx,
        cy + panelH * 0.11,
        'Tap operators in PEMDAS order or patch ( ) to hit target voltage.\nEach completed circuit powers up a live analog synth layer.',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '13px' : '16px',
          color: '#b7cdd6',
          align: 'center',
          lineSpacing: 4,
          wordWrap: { width: panelW - 48 },
        }
      )
      .setOrigin(0.5);
    this.uiContainer.add(pitch);

    // POWER ON button
    const btnW = compact ? 220 : 270;
    const btnH = compact ? 48 : 58;
    const btnY = cy + panelH * 0.28;

    const btnContainer = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (hovered: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hovered ? 0x00f0ff : 0x0b3b49, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      btnBg.lineStyle(2.5, hovered ? 0xffffff : 0x00f0ff, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
    };
    drawBtn(false);

    const btnLabel = this.add
      .text(0, 0, '⚡ POWER ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '24px',
        color: '#e8ffff',
      })
      .setOrigin(0.5);

    btnContainer.add([btnBg, btnLabel]);
    btnContainer.setSize(btnW, btnH);
    btnContainer.setInteractive({ useHandCursor: true });
    btnContainer.on('pointerover', () => {
      drawBtn(true);
      btnLabel.setColor('#05141c');
    });
    btnContainer.on('pointerout', () => {
      drawBtn(false);
      btnLabel.setColor('#e8ffff');
    });
    btnContainer.on('pointerdown', () => {
      this.startGame();
    });
    this.uiContainer.add(btnContainer);

    // Bottom status / oscillator preview + high score
    const footY = cy + panelH * 0.42;
    const hsStr =
      this.saveData.highScore > 0
        ? `HIGH SCORE: ${this.saveData.highScore}  •  BEST STREAK: ${this.saveData.bestStreak}`
        : '6 ANALOG OSCILLATORS READY  •  10 CIRCUITS + ENDLESS LAB';
    const footer = this.add
      .text(cx, footY, hsStr, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '11px' : '12px',
        color: '#7da3b0',
      })
      .setOrigin(0.5);
    this.uiContainer.add(footer);

    // Oscillator LED preview indicators with crisp labels along top of panel
    const ledSpacing = compact ? 54 : 74;
    const ledStartX = cx - ((OSCILLATOR_LAYERS.length - 1) * ledSpacing) / 2;
    const ledY = cy - panelH / 2 - (compact ? 18 : 26);
    if (ledY > 22) {
      OSCILLATOR_LAYERS.forEach((osc, i) => {
        const lx = ledStartX + i * ledSpacing;
        const dot = this.add.circle(lx, ledY - 4, 4.5, osc.color, 0.95);
        const lbl = this.add
          .text(lx, ledY + 8, osc.short, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: compact ? '9px' : '10px',
            color: '#9ec2cf',
          })
          .setOrigin(0.5);
        this.uiContainer.add([dot, lbl]);
      });
    }
  }

  private drawAmbientTraces(w: number, h: number): void {
    this.traceGfx.clear();
    this.traceGfx.lineStyle(2.5, 0xc87533, 0.42);

    // Left copper trace path
    this.traceGfx.beginPath();
    this.traceGfx.moveTo(w * 0.06, h * 0.26);
    this.traceGfx.lineTo(w * 0.14, h * 0.26);
    this.traceGfx.lineTo(w * 0.18, h * 0.36);
    this.traceGfx.lineTo(w * 0.18, h * 0.66);
    this.traceGfx.lineTo(w * 0.14, h * 0.76);
    this.traceGfx.strokePath();

    // Right copper trace path
    this.traceGfx.beginPath();
    this.traceGfx.moveTo(w * 0.94, h * 0.26);
    this.traceGfx.lineTo(w * 0.86, h * 0.26);
    this.traceGfx.lineTo(w * 0.82, h * 0.36);
    this.traceGfx.lineTo(w * 0.82, h * 0.66);
    this.traceGfx.lineTo(w * 0.86, h * 0.76);
    this.traceGfx.strokePath();
  }

  private startGame(): void {
    if (this._starting) return;
    this._starting = true;
    this.synth.unlock();
    this.synth.playClick();
    this.synth.playValidPulse(2);
    this.scene.start('GameScene', { levelIndex: 0, score: 0, cleanStreak: 0, isEndless: false });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.pulseTime += dt;

    // Gentle rotary breathing on title knobs
    if (this.leftKnob && this.rightKnob) {
      this.leftKnob.setRotation(-0.45 + Math.sin(this.pulseTime * 1.1) * 0.22);
      this.rightKnob.setRotation(0.55 + Math.cos(this.pulseTime * 0.9) * 0.22);
    }

    // Animated traveling electric pulse along side traces
    const w = this.scale.width;
    const h = this.scale.height;
    this.pulseGfx.clear();
    const t = (this.pulseTime * 0.55) % 1;
    const py = Phaser.Math.Linear(h * 0.28, h * 0.72, t);
    this.pulseGfx.fillStyle(0x00f0ff, 0.85);
    this.pulseGfx.fillCircle(w * 0.18, py, 4.5);
    this.pulseGfx.fillStyle(0xffaa33, 0.85);
    this.pulseGfx.fillCircle(w * 0.82, h - py, 4.5);
  }
}
