import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { LEVELS, TILES } from '../levels';
import { DEFAULT_SAVE, registerAutoSave, writeSave } from '../platform';
import { GameScreen, LevelDef, SaveData, TileType } from '../types';

interface GameInitData {
  levelIndex?: number;
  score?: number;
}

interface PlankSlot {
  index: number;
  isGap: boolean;
  expected: TileType;
  placed: TileType | null;
  x: number;
  y: number;
  sprite?: Phaser.GameObjects.Image;
  slotFrame?: Phaser.GameObjects.Graphics;
  questionMark?: Phaser.GameObjects.Text;
  pinDot?: Phaser.GameObjects.Arc;
  hitZone?: Phaser.GameObjects.Zone;
}

export class GameScene extends Phaser.Scene {
  private levelIndex = 0;
  private levelDef!: LevelDef;
  private score = 0;
  private mistakesOnLevel = 0;
  private phase: GameScreen = 'playing';

  private saveData!: SaveData;
  private audio!: AudioManager;
  private unsubAutoSave?: () => void;

  // World display objects
  private sky!: Phaser.GameObjects.Image;
  private mesas!: Phaser.GameObjects.TileSprite;
  private leftCliff!: Phaser.GameObjects.Image;
  private rightCliff!: Phaser.GameObjects.Image;
  private lanternGlows: Phaser.GameObjects.Image[] = [];
  private bridgeGfx!: Phaser.GameObjects.Graphics;
  private hintGfx!: Phaser.GameObjects.Graphics;
  private selectRingGfx!: Phaser.GameObjects.Graphics;

  private slots: PlankSlot[] = [];
  private selectedGapIndex = -1;
  private selectedTile: TileType = 0;
  private hintVisible = false;

  // Characters
  private weaver!: Phaser.GameObjects.Sprite;
  private weaverTargetX = 0;
  private weaverWalking = false;
  private cart!: Phaser.GameObjects.Image;
  private cartLanternGlow!: Phaser.GameObjects.Image;
  private bird!: Phaser.GameObjects.Sprite;

  // Fireflies & toast
  private fireflies: { sp: Phaser.GameObjects.Image; bx: number; by: number; phase: number; spd: number }[] = [];
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerText!: Phaser.GameObjects.Text;

  // HUD
  private hudTopLeft!: Phaser.GameObjects.Container;
  private hudTopLeftBg!: Phaser.GameObjects.Graphics;
  private hudLevelLabel!: Phaser.GameObjects.Text;
  private hudPatternLabel!: Phaser.GameObjects.Text;

  private hudTopRight!: Phaser.GameObjects.Container;
  private hudScoreBg!: Phaser.GameObjects.Graphics;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hintBtn!: Phaser.GameObjects.Container;
  private hintBtnBg!: Phaser.GameObjects.Graphics;
  private hintBtnText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Bottom Satchel Dock
  private dockContainer!: Phaser.GameObjects.Container;
  private dockBg!: Phaser.GameObjects.Graphics;
  private paletteButtons: {
    tile: TileType;
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    icon: Phaser.GameObjects.Image;
    label: Phaser.GameObjects.Text;
    keyBadge?: Phaser.GameObjects.Text;
  }[] = [];
  private sendBtn!: Phaser.GameObjects.Container;
  private sendBtnBg!: Phaser.GameObjects.Graphics;
  private sendBtnText!: Phaser.GameObjects.Text;
  private hintRibbon!: Phaser.GameObjects.Container;
  private hintRibbonBg!: Phaser.GameObjects.Graphics;
  private hintRibbonText!: Phaser.GameObjects.Text;

  // Level Clear overlay (in-canvas)
  private clearOverlay?: Phaser.GameObjects.Container;

  // Bridge geometry cache
  private spanLeft = 180;
  private spanRight = 1100;
  private bridgeY = 440;
  private bridgeSag = 20;
  private plankSize = 72;
  private charScale = 0.45;
  private elapsed = 0;

  // Input
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private gamepadCooldown = 0;
  private isCoarsePointer = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: GameInitData): void {
    this.levelIndex = Phaser.Math.Clamp(data?.levelIndex ?? 0, 0, LEVELS.length - 1);
    this.score = data?.score ?? 0;
    this.levelDef = LEVELS[this.levelIndex];
    this.mistakesOnLevel = 0;
    this.phase = 'playing';
    this.hintVisible = false;
    this.selectedTile = this.levelDef.palette[0] ?? 0;
    this.selectedGapIndex = this.levelDef.gaps[0] ?? -1;
    this.elapsed = 0;
    this.weaverWalking = false;
    this.clearOverlay = undefined;
    this.isCoarsePointer = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  }

  create(): void {
    this.slots = [];
    this.lanternGlows = [];
    this.fireflies = [];
    this.paletteButtons = [];

    this.saveData = (this.registry.get('saveData') as SaveData | undefined) ?? structuredClone(DEFAULT_SAVE);
    this.audio = (this.registry.get('audioManager') as AudioManager | undefined) ?? new AudioManager(this, this.saveData.muted);
    this.registry.set('audioManager', this.audio);

    this.unsubAutoSave = registerAutoSave(() => this.saveData);

    // 1. World scenery
    this.sky = this.add.image(0, 0, 'canyon_sky').setOrigin(0.5).setDepth(0);
    this.mesas = this.add.tileSprite(0, 0, 2048, 1024, 'canyon_mid').setOrigin(0.5, 1).setDepth(1);
    this.bridgeGfx = this.add.graphics().setDepth(3);
    this.hintGfx = this.add.graphics().setDepth(5);
    this.selectRingGfx = this.add.graphics().setDepth(8);

    this.leftCliff = this.add.image(0, 0, 'cliff_ledge').setOrigin(0.5).setDepth(6);
    this.rightCliff = this.add.image(0, 0, 'cliff_ledge').setOrigin(0.5).setFlipX(true).setDepth(6);

    for (let i = 0; i < 2; i++) {
      this.lanternGlows.push(
        this.add.image(0, 0, 'glow_orb').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.65).setDepth(7)
      );
    }

    // 2. Build bridge plank slots
    this.buildSlots();

    // 3. Characters (Cart on left cliff, Weaver on bridge, Rescue Bird off-screen)
    this.cart = this.add.image(0, 0, 'lantern_cart').setOrigin(0.5, 0.94).setDepth(10);
    this.cartLanternGlow = this.add.image(0, 0, 'glow_orb').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55).setDepth(9);
    this.weaver = this.add.sprite(0, 0, 'weaver').setOrigin(0.5, 0.96).setDepth(11);
    this.bird = this.add.sprite(-200, -200, 'rescue_bird_fly', 2).setOrigin(0.5).setDepth(14).setVisible(false);

    // 4. Fireflies
    for (let i = 0; i < 14; i++) {
      const sp = this.add.image(0, 0, 'glow_orb').setBlendMode(Phaser.BlendModes.ADD).setDepth(12);
      this.fireflies.push({
        sp,
        bx: Math.random(),
        by: 0.14 + Math.random() * 0.56,
        phase: Math.random() * Math.PI * 2,
        spd: 0.6 + Math.random() * 0.9,
      });
    }

    // 5. Build HUD & Satchel Dock
    this.buildHud();
    this.buildDock();
    this.buildBanner();

    // 6. Keyboard controls
    this.bindKeyboard();

    // 7. Initial layout + resize subscription
    this.layout();
    this.placeWeaverAtSlot(this.selectedGapIndex >= 0 ? this.selectedGapIndex : 0, true);
    this.resetCartPosition();

    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.layout, this);
      this.unsubAutoSave?.();
    });

    // Register interactive helpers on window.game
    this.syncHandle();
    if (window.game) {
      window.game.startLevel = (idx: number) => {
        this.scene.start('GameScene', { levelIndex: Phaser.Math.Clamp(idx, 0, LEVELS.length - 1), score: this.score });
      };
      window.game.placeTile = (gapIndex: number, tileType: TileType) => {
        this.placeTileInGap(gapIndex, tileType);
      };
      window.game.sendCaravan = () => {
        this.trySendCaravan();
      };
    }
  }

  private buildSlots(): void {
    const gapSet = new Set(this.levelDef.gaps);
    for (let i = 0; i < this.levelDef.sequence.length; i++) {
      const expected = this.levelDef.sequence[i];
      const isGap = gapSet.has(i);
      const slot: PlankSlot = {
        index: i,
        isGap,
        expected,
        placed: isGap ? null : expected,
        x: 0,
        y: 0,
      };

      if (!isGap) {
        slot.sprite = this.add.image(0, 0, 'plank_tiles', expected).setOrigin(0.5).setDepth(7);
        slot.pinDot = this.add.circle(0, 0, 4, 0x3b2a1e, 0.85).setStrokeStyle(1.5, 0xf4b942, 0.9).setDepth(8);
      } else {
        slot.slotFrame = this.add.graphics().setDepth(6);
        slot.questionMark = this.add.text(0, 0, '?', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '32px',
          color: '#ffe29c',
          stroke: '#1b2347',
          strokeThickness: 5,
        }).setOrigin(0.5).setDepth(7);

        slot.hitZone = this.add.zone(0, 0, 72, 72).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(13);
        slot.hitZone.on('pointerdown', () => this.onGapClicked(i));
      }

      this.slots.push(slot);
    }
  }

  private buildHud(): void {
    // Top-left level badge (leaves safe left padding for mobile host menu)
    this.hudTopLeft = this.add.container(0, 0).setDepth(30);
    this.hudTopLeftBg = this.add.graphics();
    this.hudLevelLabel = this.add.text(0, -10, `Span ${this.levelDef.id} / ${LEVELS.length}  •  ${this.levelDef.title}`, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '20px',
      color: '#fff6dc',
      stroke: '#1b1633',
      strokeThickness: 4,
    }).setOrigin(0, 0.5);
    this.hudPatternLabel = this.add.text(0, 12, `${this.levelDef.patternLabel}`, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#ffd166',
    }).setOrigin(0, 0.5);
    this.hudTopLeft.add([this.hudTopLeftBg, this.hudLevelLabel, this.hudPatternLabel]);
    this.hudTopLeft.setScrollFactor(0, 0, true);

    // Top-right score + Hint + Mute
    this.hudTopRight = this.add.container(0, 0).setDepth(30);
    this.hudScoreBg = this.add.graphics();
    this.hudScoreText = this.add.text(0, 0, `★ ${this.score}`, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '20px',
      color: '#ffe29c',
      stroke: '#1b1633',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Hint button
    this.hintBtn = this.add.container(0, 0);
    this.hintBtnBg = this.add.graphics();
    this.hintBtnText = this.add.text(0, 0, 'Hint', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#fff6dc',
    }).setOrigin(0.5);
    this.hintBtn.add([this.hintBtnBg, this.hintBtnText]);
    this.hintBtn.setInteractive(new Phaser.Geom.Rectangle(-40, -22, 80, 44), Phaser.Geom.Rectangle.Contains);
    this.hintBtn.input!.cursor = 'pointer';
    this.hintBtn.on('pointerdown', () => this.toggleHint());

    // Mute button
    this.muteBtn = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add.text(0, 0, this.audio.muted ? 'SFX Off' : 'SFX On', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#d6e4ff',
    }).setOrigin(0.5);
    this.muteBtn.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtn.setInteractive(new Phaser.Geom.Rectangle(-38, -22, 76, 44), Phaser.Geom.Rectangle.Contains);
    this.muteBtn.input!.cursor = 'pointer';
    this.muteBtn.on('pointerdown', () => {
      const m = this.audio.toggleMute();
      this.saveData.muted = m;
      writeSave(this.saveData);
      this.muteBtnText.setText(m ? 'SFX Off' : 'SFX On');
      this.drawHudChrome();
    });

    this.hudTopRight.add([this.hudScoreBg, this.hudScoreText, this.hintBtn, this.muteBtn]);
    this.hudTopRight.setScrollFactor(0, 0, true);

    // Hint ribbon (shown below top bar when Hint is toggled)
    this.hintRibbon = this.add.container(0, 0).setDepth(29).setVisible(false);
    this.hintRibbonBg = this.add.graphics();
    this.hintRibbonText = this.add.text(0, 0, this.levelDef.hintText, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '16px',
      color: '#fff6dc',
      stroke: '#1b1633',
      strokeThickness: 3,
    }).setOrigin(0.5);
    this.hintRibbon.add([this.hintRibbonBg, this.hintRibbonText]);
    this.hintRibbon.setScrollFactor(0, 0, true);
  }

  private buildDock(): void {
    this.dockContainer = this.add.container(0, 0).setDepth(30);
    this.dockBg = this.add.graphics();
    this.dockContainer.add(this.dockBg);

    for (let i = 0; i < this.levelDef.palette.length; i++) {
      const tileType = this.levelDef.palette[i];
      const meta = TILES[tileType];
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const icon = this.add.image(0, -8, 'plank_tiles', meta.frame).setOrigin(0.5);
      const label = this.add.text(0, 26, meta.shortLabel, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#fff6dc',
        stroke: '#181c36',
        strokeThickness: 3,
      }).setOrigin(0.5);

      const children: Phaser.GameObjects.GameObject[] = [bg, icon, label];
      let keyBadge: Phaser.GameObjects.Text | undefined;
      if (!this.isCoarsePointer) {
        keyBadge = this.add.text(-26, -28, `${i + 1}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '13px',
          color: '#ffd166',
          stroke: '#181c36',
          strokeThickness: 3,
        }).setOrigin(0.5);
        children.push(keyBadge);
      }

      container.add(children);
      container.setInteractive(new Phaser.Geom.Rectangle(-38, -38, 76, 76), Phaser.Geom.Rectangle.Contains);
      container.input!.cursor = 'pointer';
      container.on('pointerdown', () => this.onPaletteTileClicked(tileType));

      this.dockContainer.add(container);
      this.paletteButtons.push({ tile: tileType, container, bg, icon, label, keyBadge });
    }

    // Send Cart CTA button
    this.sendBtn = this.add.container(0, 0);
    this.sendBtnBg = this.add.graphics();
    this.sendBtnText = this.add.text(0, 0, 'Send Cart', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '22px',
      color: '#2a1808',
    }).setOrigin(0.5);
    this.sendBtn.add([this.sendBtnBg, this.sendBtnText]);
    this.sendBtn.setInteractive(new Phaser.Geom.Rectangle(-74, -28, 148, 56), Phaser.Geom.Rectangle.Contains);
    this.sendBtn.input!.cursor = 'pointer';
    this.sendBtn.on('pointerdown', () => this.trySendCaravan());

    this.dockContainer.add(this.sendBtn);
    this.dockContainer.setScrollFactor(0, 0, true);
  }

  private buildBanner(): void {
    this.bannerContainer = this.add.container(0, 0).setDepth(35).setAlpha(0);
    this.bannerBg = this.add.graphics();
    this.bannerText = this.add.text(0, 0, '', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '22px',
      color: '#fff6dc',
      stroke: '#1e1636',
      strokeThickness: 4,
    }).setOrigin(0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerText]);
    this.bannerContainer.setScrollFactor(0, 0, true);
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    kb.on('keydown-LEFT', () => this.stepGapSelection(-1));
    kb.on('keydown-RIGHT', () => this.stepGapSelection(1));
    kb.on('keydown-A', () => this.stepGapSelection(-1));
    kb.on('keydown-D', () => this.stepGapSelection(1));

    kb.on('keydown-ONE', () => this.triggerPaletteShortcut(0));
    kb.on('keydown-TWO', () => this.triggerPaletteShortcut(1));
    kb.on('keydown-THREE', () => this.triggerPaletteShortcut(2));
    kb.on('keydown-FOUR', () => this.triggerPaletteShortcut(3));

    kb.on('keydown-SPACE', () => {
      if (this.phase !== 'playing') return;
      if (this.allGapsFilled()) {
        this.trySendCaravan();
      } else if (this.selectedGapIndex >= 0) {
        this.placeTileInGap(this.selectedGapIndex, this.selectedTile);
      }
    });
    kb.on('keydown-ENTER', () => {
      if (this.phase === 'playing') this.trySendCaravan();
    });
    kb.on('keydown-BACKSPACE', () => {
      if (this.phase === 'playing' && this.selectedGapIndex >= 0) {
        this.clearGap(this.selectedGapIndex);
      }
    });
    kb.on('keydown-H', () => this.toggleHint());
    kb.on('keydown-R', () => {
      if (this.phase === 'playing') {
        for (const gIdx of this.levelDef.gaps) this.clearGap(gIdx, true);
        this.audio.play('sfx_remove', 0.5);
        this.selectNextEmptyGap();
      }
    });
  }

  private triggerPaletteShortcut(palettePos: number): void {
    if (this.phase !== 'playing') return;
    const tile = this.levelDef.palette[palettePos];
    if (tile !== undefined) {
      this.onPaletteTileClicked(tile);
    }
  }

  private stepGapSelection(dir: -1 | 1): void {
    if (this.phase !== 'playing') return;
    const gaps = this.levelDef.gaps;
    if (gaps.length === 0) return;
    const curPos = gaps.indexOf(this.selectedGapIndex);
    const nextPos = curPos < 0 ? 0 : (curPos + dir + gaps.length) % gaps.length;
    this.selectedGapIndex = gaps[nextPos];
    this.audio.play('sfx_pick', 0.45);
    this.placeWeaverAtSlot(this.selectedGapIndex, false);
    this.syncHandle();
  }

  private onGapClicked(slotIndex: number): void {
    if (this.phase !== 'playing') return;
    this.audio.unlockAndStartBgm();
    const slot = this.slots[slotIndex];
    if (!slot || !slot.isGap) return;

    if (this.selectedGapIndex === slotIndex && slot.placed !== null) {
      // Clicking an already-selected filled gap clears it for easy swapping
      this.clearGap(slotIndex);
      return;
    }

    this.selectedGapIndex = slotIndex;
    this.audio.play('sfx_pick', 0.55);
    this.placeWeaverAtSlot(slotIndex, false);
    this.drawDockChrome();
    this.syncHandle();
  }

  private onPaletteTileClicked(tileType: TileType): void {
    if (this.phase !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.selectedTile = tileType;
    this.drawDockChrome();

    // If a gap is selected, place immediately! Otherwise pick first empty gap.
    let targetGap = this.selectedGapIndex;
    if (targetGap < 0 || !this.slots[targetGap]?.isGap) {
      targetGap = this.findFirstEmptyGap();
    }
    if (targetGap >= 0) {
      this.placeTileInGap(targetGap, tileType);
    } else {
      this.audio.play('sfx_pick', 0.5);
    }
  }

  private placeTileInGap(slotIndex: number, tileType: TileType): void {
    if (this.phase !== 'playing') return;
    const slot = this.slots[slotIndex];
    if (!slot || !slot.isGap) return;

    slot.placed = tileType;
    if (!slot.sprite) {
      slot.sprite = this.add.image(slot.x, slot.y, 'plank_tiles', tileType).setOrigin(0.5).setDepth(7);
    } else {
      slot.sprite.setFrame(tileType).setVisible(true).setAlpha(1).setAngle(0);
    }
    const targetScale = this.plankSize / 256;
    slot.sprite.setPosition(slot.x, slot.y - 14).setScale(targetScale * 0.72);
    this.tweens.add({
      targets: slot.sprite,
      y: slot.y,
      scale: targetScale,
      duration: 180,
      ease: 'Back.Out',
    });

    slot.questionMark?.setVisible(false);
    this.audio.play('sfx_place', 0.7);
    this.spawnSparkles(slot.x, slot.y, TILES[tileType].glowInt, 7);
    if (navigator.vibrate) navigator.vibrate(12);

    this.placeWeaverAtSlot(slotIndex, false);
    this.selectNextEmptyGap();
    this.drawDockChrome();
    this.syncHandle();
  }

  private clearGap(slotIndex: number, silent = false): void {
    const slot = this.slots[slotIndex];
    if (!slot || !slot.isGap || slot.placed === null) return;
    slot.placed = null;
    slot.sprite?.setVisible(false);
    slot.questionMark?.setVisible(true);
    if (!silent) this.audio.play('sfx_remove', 0.55);
    this.drawDockChrome();
    this.syncHandle();
  }

  private findFirstEmptyGap(): number {
    for (const g of this.levelDef.gaps) {
      if (this.slots[g]?.placed === null) return g;
    }
    return this.levelDef.gaps[0] ?? -1;
  }

  private selectNextEmptyGap(): void {
    for (const g of this.levelDef.gaps) {
      if (this.slots[g]?.placed === null) {
        this.selectedGapIndex = g;
        return;
      }
    }
  }

  private allGapsFilled(): boolean {
    return this.levelDef.gaps.every((g) => this.slots[g]?.placed !== null);
  }

  private toggleHint(): void {
    this.audio.unlockAndStartBgm();
    this.hintVisible = !this.hintVisible;
    this.hintRibbon.setVisible(this.hintVisible);
    if (this.hintVisible) {
      this.audio.play('sfx_hint', 0.65);
    } else {
      this.audio.play('sfx_click', 0.45);
    }
    this.drawHudChrome();
    this.drawHintBracket();
  }

  private showBanner(msg: string, colorHex = '#fff6dc', durationMs = 2000): void {
    this.tweens.killTweensOf(this.bannerContainer);
    this.bannerText.setText(msg).setColor(colorHex);
    const padX = 28;
    const bw = Math.max(240, this.bannerText.width + padX * 2);
    const bh = 48;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(0x1b2347, 0.92);
    this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
    this.bannerBg.lineStyle(3, 0xf4b942, 0.95);
    this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);

    this.bannerContainer.setAlpha(0).setScale(0.92);
    this.tweens.add({
      targets: this.bannerContainer,
      alpha: 1,
      scale: 1,
      duration: 180,
      ease: 'Back.Out',
      onComplete: () => {
        this.time.delayedCall(durationMs, () => {
          this.tweens.add({ targets: this.bannerContainer, alpha: 0, duration: 280 });
        });
      },
    });
  }

  private trySendCaravan(): void {
    if (this.phase !== 'playing') return;
    this.audio.unlockAndStartBgm();
    if (!this.allGapsFilled()) {
      this.audio.play('sfx_click', 0.5);
      this.showBanner('Fill all the bridge gaps first!', '#ffd166', 1600);
      this.selectNextEmptyGap();
      return;
    }

    this.phase = 'testing';
    this.audio.play('sfx_cart_roll', 0.65);
    this.drawDockChrome();
    this.syncHandle();

    // Move weaver safely onto the right cliff to cheer the caravan across
    this.weaverTargetX = this.spanRight + 26;
    this.weaverWalking = true;
    this.weaver.setFlipX(false);
    this.weaver.play('weaver-walk', true);

    // Find first wrong plank (if any)
    let firstWrongIdx = -1;
    for (let i = 0; i < this.slots.length; i++) {
      if (this.slots[i].placed !== this.slots[i].expected) {
        firstWrongIdx = i;
        break;
      }
    }

    this.rollCartStep(0, firstWrongIdx);
  }

  private rollCartStep(slotIdx: number, firstWrongIdx: number): void {
    if (this.phase !== 'testing') return;

    if (slotIdx >= this.slots.length) {
      // Crossed every plank safely! Roll onto right cliff and celebrate!
      this.tweens.add({
        targets: this.cart,
        x: this.spanRight + 48,
        y: this.bridgeY - 4,
        angle: 0,
        duration: 420,
        ease: 'Sine.Out',
        onComplete: () => this.onLevelCleared(),
      });
      return;
    }

    const slot = this.slots[slotIdx];
    const targetX = slot.x;
    const targetY = slot.y - this.plankSize * 0.28;

    this.tweens.add({
      targets: this.cart,
      x: targetX,
      y: targetY,
      angle: Math.sin(slotIdx * 1.1) * 2.5,
      duration: 280,
      ease: 'Linear',
      onComplete: () => {
        if (slotIdx === firstWrongIdx) {
          this.triggerPlankCollapseAndRescue(slot);
        } else {
          // Good plank chime + sparkle!
          this.audio.play('sfx_pick', 0.45);
          this.spawnSparkles(slot.x, slot.y, TILES[slot.expected].glowInt, 5);
          this.rollCartStep(slotIdx + 1, firstWrongIdx);
        }
      },
    });
  }

  private triggerPlankCollapseAndRescue(badSlot: PlankSlot): void {
    this.phase = 'rescue';
    this.mistakesOnLevel++;
    this.score = Math.max(0, this.score - 25);
    this.hudScoreText.setText(`★ ${this.score}`);
    this.audio.play('sfx_collapse', 0.75);
    this.syncHandle();

    // Tumble the wrong plank down into the twilight canyon
    if (badSlot.sprite) {
      const fallingPlank = badSlot.sprite;
      this.tweens.add({
        targets: fallingPlank,
        y: this.scale.height + 120,
        angle: Phaser.Math.Between(-65, 65),
        alpha: 0.2,
        duration: 620,
        ease: 'Quad.In',
        onComplete: () => {
          badSlot.placed = null;
          fallingPlank.setVisible(false).setAngle(0).setAlpha(1);
          badSlot.questionMark?.setVisible(true);
        },
      });
    }

    // Cart tips playfully on the gap edge
    this.tweens.add({
      targets: this.cart,
      y: this.cart.y + 18,
      angle: 14,
      duration: 240,
      ease: 'Bounce.Out',
    });

    this.showBanner('Oops! Friendly owl to the rescue!', '#ffd166', 2100);

    // Friendly Canyon Rescue Bird swoops in from the right!
    this.audio.play('sfx_bird_rescue', 0.78);
    this.bird
      .setVisible(true)
      .setFlipX(true)
      .setPosition(this.scale.width + 80, this.bridgeY - 190)
      .setScale(this.charScale * 0.56);
    this.bird.play('bird-fly', true);

    // Swoop down to the cart
    this.tweens.add({
      targets: this.bird,
      x: this.cart.x + 12,
      y: this.cart.y - 62 * this.charScale * 2,
      duration: 540,
      ease: 'Sine.Out',
      onComplete: () => {
        // Carry cart gently back to the left cliff ledge
        const homeX = this.spanLeft - 52;
        const homeY = this.bridgeY - 4;
        this.tweens.add({
          targets: this.cart,
          x: homeX,
          y: homeY,
          angle: 0,
          duration: 650,
          ease: 'Sine.InOut',
        });
        this.tweens.add({
          targets: this.bird,
          x: homeX - 180,
          y: this.bridgeY - 210,
          duration: 780,
          ease: 'Sine.InOut',
          onComplete: () => {
            this.bird.setVisible(false);
            this.bird.stop();
            // Return control cleanly with the bad gap selected and all good planks preserved!
            this.phase = 'playing';
            this.selectedGapIndex = badSlot.index;
            this.placeWeaverAtSlot(badSlot.index, false);
            this.drawDockChrome();
            this.syncHandle();
          },
        });
      },
    });
  }

  private onLevelCleared(): void {
    this.phase = 'level_clear';
    this.audio.play('sfx_success', 0.8);

    const starsEarned = this.mistakesOnLevel === 0 ? 3 : this.mistakesOnLevel === 1 ? 2 : 1;
    const levelBonus = 100 + starsEarned * 50;
    this.score += levelBonus;
    this.hudScoreText.setText(`★ ${this.score}`);

    // Save progress
    const prevStars = this.saveData.starsPerLevel[this.levelDef.id] ?? 0;
    this.saveData.starsPerLevel[this.levelDef.id] = Math.max(prevStars, starsEarned);
    this.saveData.highestUnlocked = Math.max(this.saveData.highestUnlocked, Math.min(LEVELS.length, this.levelDef.id + 1));
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
    this.registry.set('saveData', this.saveData);
    writeSave(this.saveData);

    // Joyful fireworks across the completed bridge
    for (let i = 0; i < this.slots.length; i++) {
      this.time.delayedCall(i * 65, () => {
        const s = this.slots[i];
        this.spawnSparkles(s.x, s.y - 16, TILES[s.expected].glowInt, 8);
      });
    }

    // Weaver celebratory hop
    this.tweens.add({
      targets: this.weaver,
      y: this.weaver.y - 24,
      duration: 220,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.Out',
    });

    this.syncHandle();
    this.time.delayedCall(520, () => this.showClearOverlay(starsEarned, levelBonus));
  }

  private showClearOverlay(starsEarned: number, bonus: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 700;

    const overlay = this.add.container(w / 2, h * 0.45).setDepth(40);
    const bg = this.add.graphics();
    const pw = Math.min(w - 40, 440);
    const ph = 240;
    bg.fillStyle(0x1b2347, 0.94);
    bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 24);
    bg.lineStyle(4, 0xf4b942, 1);
    bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 24);

    const starStr = '★'.repeat(starsEarned) + '☆'.repeat(3 - starsEarned);
    const title = this.add.text(0, -78, 'Span Complete!', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '38px',
      color: '#fff6dc',
      stroke: '#161229',
      strokeThickness: 6,
    }).setOrigin(0.5);

    const starsText = this.add.text(0, -26, starStr, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '42px',
      color: '#ffd166',
      stroke: '#2a1808',
      strokeThickness: 5,
    }).setOrigin(0.5);

    const sub = this.add.text(0, 22, `${this.levelDef.patternLabel} mastered!  +${bonus} pts`, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '17px',
      color: '#d6e4ff',
    }).setOrigin(0.5);

    const isLast = this.levelIndex >= LEVELS.length - 1;
    const nextBtn = this.add.container(0, 76);
    const nextBg = this.add.graphics();
    nextBg.fillStyle(0xf4b942, 1);
    nextBg.fillRoundedRect(-105, -26, 210, 52, 16);
    nextBg.lineStyle(3, 0xfff7dc, 1);
    nextBg.strokeRoundedRect(-102, -23, 204, 46, 13);
    const nextLabel = this.add.text(0, 0, isLast ? 'Celebrate!' : 'Next Span', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '26px',
      color: '#2a1808',
    }).setOrigin(0.5);
    nextBtn.add([nextBg, nextLabel]);
    nextBtn.setInteractive(new Phaser.Geom.Rectangle(-105, -26, 210, 52), Phaser.Geom.Rectangle.Contains);
    nextBtn.input!.cursor = 'pointer';
    nextBtn.on('pointerdown', () => {
      this.audio.play('sfx_click', 0.7);
      if (isLast) {
        const totalStars = Object.values(this.saveData.starsPerLevel).reduce((a, b) => a + b, 0);
        this.scene.start('VictoryScene', { score: this.score, totalStars });
      } else {
        this.scene.start('GameScene', { levelIndex: this.levelIndex + 1, score: this.score });
      }
    });

    overlay.add([bg, title, starsText, sub, nextBtn]);
    overlay.setScrollFactor(0, 0, true);
    overlay.setScale(compact ? 0.78 : 0.85).setAlpha(0);
    this.clearOverlay = overlay;

    this.tweens.add({
      targets: overlay,
      alpha: 1,
      scale: compact ? 0.84 : 1,
      duration: 240,
      ease: 'Back.Out',
    });
  }

  private spawnSparkles(x: number, y: number, colorInt: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.image(x, y, 'glow_orb')
        .setTint(colorInt)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.32)
        .setDepth(15);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 22 + Math.random() * 34;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 10,
        alpha: 0,
        scale: 0.05,
        duration: 380 + Math.random() * 180,
        ease: 'Quad.Out',
        onComplete: () => p.destroy(),
      });
    }
  }

  private placeWeaverAtSlot(slotIndex: number, instant: boolean): void {
    const slot = this.slots[slotIndex];
    if (!slot) return;
    const targetX = slot.x;
    const targetY = slot.y - this.plankSize * 0.25;

    if (instant) {
      this.weaver.setPosition(targetX, targetY);
      this.weaverTargetX = targetX;
      this.weaverWalking = false;
      this.weaver.stop();
      this.weaver.setTexture('weaver');
    } else {
      this.weaverTargetX = targetX;
      if (Math.abs(this.weaver.x - targetX) > 8) {
        this.weaver.setFlipX(targetX < this.weaver.x);
        this.weaverWalking = true;
        this.weaver.play('weaver-walk', true);
      }
    }
  }

  private resetCartPosition(): void {
    this.cart.setPosition(this.spanLeft - 52, this.bridgeY - 4).setAngle(0);
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;

    // 1. Background
    const skyScale = Math.max(w / 2048, h / 1024);
    this.sky.setPosition(w / 2, h / 2).setScale(skyScale);
    const mesaScale = Math.max(w / 2048, (h * 0.55) / 1024);
    this.mesas.setPosition(w / 2, h + 10).setSize(w / mesaScale, 1024).setScale(mesaScale);

    // 2. Cliffs & bridge geometry
    const cliffScale = Phaser.Math.Clamp(h / 720, 0.42, 0.88);
    this.bridgeY = h * (compact ? 0.56 : 0.57);
    this.bridgeSag = compact ? 14 : 22;
    const cliffMargin = Math.max(66, w * 0.095);

    this.leftCliff.setPosition(cliffMargin, this.bridgeY + 18 * cliffScale).setScale(cliffScale);
    this.rightCliff.setPosition(w - cliffMargin, this.bridgeY + 18 * cliffScale).setScale(cliffScale);

    this.lanternGlows[0].setPosition(cliffMargin + 92 * cliffScale, this.bridgeY - 90 * cliffScale).setScale(1.7 * cliffScale);
    this.lanternGlows[1].setPosition(w - cliffMargin - 92 * cliffScale, this.bridgeY - 90 * cliffScale).setScale(1.7 * cliffScale);

    this.spanLeft = cliffMargin + 86 * cliffScale;
    this.spanRight = w - cliffMargin - 86 * cliffScale;
    const spanW = Math.max(220, this.spanRight - this.spanLeft);
    const n = this.slots.length;
    this.plankSize = Math.min((spanW / n) * 0.86, compact ? 54 : 78);

    for (let i = 0; i < n; i++) {
      const slot = this.slots[i];
      const t = (i + 0.5) / n;
      slot.x = this.spanLeft + t * spanW;
      slot.y = this.bridgeY + Math.sin(t * Math.PI) * this.bridgeSag;

      const sScale = this.plankSize / 256;
      if (slot.sprite) {
        slot.sprite.setPosition(slot.x, slot.y).setScale(sScale);
      }
      if (slot.pinDot) {
        slot.pinDot.setPosition(slot.x, slot.y + this.plankSize * 0.46);
      }
      if (slot.slotFrame) {
        this.drawGapFrame(slot);
      }
      if (slot.questionMark) {
        slot.questionMark.setPosition(slot.x, slot.y).setFontSize(compact ? '24px' : '32px');
      }
      if (slot.hitZone) {
        const hitSize = Math.max(48, this.plankSize * 1.08);
        slot.hitZone.setPosition(slot.x, slot.y).setSize(hitSize, hitSize);
      }
    }

    // 3. Characters scale (uniform 1:1 base scale)
    this.charScale = Phaser.Math.Clamp(h / 720, 0.38, 0.78) * 0.52;
    this.weaver.setScale(this.charScale * 0.88);
    this.cart.setScale(this.charScale * 0.94);
    this.cartLanternGlow.setScale(this.charScale * 2.2);

    if (this.phase === 'playing') {
      this.resetCartPosition();
      const activeSlot = this.slots[this.selectedGapIndex >= 0 ? this.selectedGapIndex : 0];
      if (activeSlot) {
        this.weaver.y = activeSlot.y - this.plankSize * 0.25;
        if (!this.weaverWalking) this.weaver.x = activeSlot.x;
      }
    }

    // 4. HUD positioning (safe margins for phone host Play menu on top-left)
    const topSafeY = compact ? 30 : 38;
    const leftSafeX = compact ? 64 : 24;
    this.hudTopLeft.setPosition(leftSafeX, topSafeY);
    this.hudLevelLabel.setFontSize(compact ? '15px' : '20px').setPosition(14, compact ? -8 : -10);
    this.hudPatternLabel.setFontSize(compact ? '12px' : '14px').setPosition(14, compact ? 9 : 12);

    this.hudTopRight.setPosition(w - 18, topSafeY);
    this.muteBtn.setPosition(-42, 0);
    this.hintBtn.setPosition(-128, 0);
    this.hudScoreText.setPosition(-218, 0).setFontSize(compact ? '16px' : '20px');

    this.hintRibbon.setPosition(w / 2, topSafeY + (compact ? 42 : 52));
    this.hintRibbonText.setFontSize(compact ? '13px' : '16px');
    this.drawHudChrome();
    this.drawHintBracket();

    // 5. Bottom Satchel Dock
    const dockH = compact ? 86 : 104;
    this.dockContainer.setPosition(w / 2, h - dockH / 2 - (compact ? 8 : 14));
    this.layoutDockItems(compact);
    this.drawDockChrome();

    // 6. Banner & clear overlay
    this.bannerContainer.setPosition(w / 2, h * 0.28);
    if (this.clearOverlay) {
      this.clearOverlay.setPosition(w / 2, h * 0.45);
    }
  }

  private drawGapFrame(slot: PlankSlot): void {
    if (!slot.slotFrame) return;
    slot.slotFrame.clear();
    const s = this.plankSize;
    const half = s / 2;
    slot.slotFrame.fillStyle(0x1b2347, 0.58);
    slot.slotFrame.fillRoundedRect(slot.x - half, slot.y - half, s, s, 10);
    slot.slotFrame.lineStyle(3, 0xffe29c, 0.8);
    slot.slotFrame.strokeRoundedRect(slot.x - half, slot.y - half, s, s, 10);
  }

  private drawHudChrome(): void {
    // Top-left plate
    this.hudTopLeftBg.clear();
    const lw = Math.max(this.hudLevelLabel.width, this.hudPatternLabel.width) + 28;
    this.hudTopLeftBg.fillStyle(0x192042, 0.85);
    this.hudTopLeftBg.fillRoundedRect(0, -24, lw, 48, 14);
    this.hudTopLeftBg.lineStyle(2, 0xf4b942, 0.72);
    this.hudTopLeftBg.strokeRoundedRect(0, -24, lw, 48, 14);

    // Top-right score pill
    this.hudScoreBg.clear();
    this.hudScoreBg.fillStyle(0x192042, 0.85);
    this.hudScoreBg.fillRoundedRect(-264, -22, 92, 44, 14);
    this.hudScoreBg.lineStyle(2, 0xf4b942, 0.72);
    this.hudScoreBg.strokeRoundedRect(-264, -22, 92, 44, 14);

    // Hint button
    this.hintBtnBg.clear();
    this.hintBtnBg.fillStyle(this.hintVisible ? 0xf4b942 : 0x2a3668, 0.92);
    this.hintBtnBg.fillRoundedRect(-38, -22, 76, 44, 14);
    this.hintBtnBg.lineStyle(2, 0xffe29c, 0.85);
    this.hintBtnBg.strokeRoundedRect(-38, -22, 76, 44, 14);
    this.hintBtnText.setColor(this.hintVisible ? '#2a1808' : '#fff6dc');

    // Mute button
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x192042, 0.85);
    this.muteBtnBg.fillRoundedRect(-38, -22, 76, 44, 14);
    this.muteBtnBg.lineStyle(2, 0x8ea8e0, 0.65);
    this.muteBtnBg.strokeRoundedRect(-38, -22, 76, 44, 14);

    // Hint ribbon plate
    this.hintRibbonBg.clear();
    const rw = this.hintRibbonText.width + 36;
    this.hintRibbonBg.fillStyle(0x222c57, 0.94);
    this.hintRibbonBg.fillRoundedRect(-rw / 2, -18, rw, 36, 12);
    this.hintRibbonBg.lineStyle(2, 0xffd166, 0.9);
    this.hintRibbonBg.strokeRoundedRect(-rw / 2, -18, rw, 36, 12);
  }

  private drawHintBracket(): void {
    this.hintGfx.clear();
    if (!this.hintVisible || this.slots.length < this.levelDef.coreLength) return;

    const first = this.slots[0];
    const last = this.slots[this.levelDef.coreLength - 1];
    const leftX = first.x - this.plankSize * 0.52;
    const rightX = last.x + this.plankSize * 0.52;
    const bottomY = Math.max(first.y, last.y) + this.plankSize * 0.62;

    this.hintGfx.lineStyle(4, 0xffd166, 0.95);
    this.hintGfx.beginPath();
    this.hintGfx.moveTo(leftX, bottomY - 12);
    this.hintGfx.lineTo(leftX, bottomY);
    this.hintGfx.lineTo(rightX, bottomY);
    this.hintGfx.lineTo(rightX, bottomY - 12);
    this.hintGfx.strokePath();
  }

  private layoutDockItems(compact: boolean): void {
    const count = this.paletteButtons.length;
    const btnStep = compact ? 74 : 88;
    const sendW = compact ? 126 : 148;
    const gapBetween = compact ? 18 : 26;
    const totalW = count * btnStep + gapBetween + sendW;
    const startX = -totalW / 2 + btnStep / 2;

    const iconSize = compact ? 42 : 52;
    for (let i = 0; i < count; i++) {
      const pb = this.paletteButtons[i];
      pb.container.setPosition(startX + i * btnStep, 0);
      pb.icon.setScale(iconSize / 256).setPosition(0, compact ? -8 : -10);
      pb.label.setFontSize(compact ? '11px' : '13px').setPosition(0, compact ? 22 : 27);
      pb.keyBadge?.setPosition(-btnStep * 0.34, compact ? -24 : -28);
    }

    const sendX = startX + (count - 1) * btnStep + btnStep / 2 + gapBetween + sendW / 2;
    this.sendBtn.setPosition(sendX, 0);
    this.sendBtnText.setFontSize(compact ? '18px' : '22px');
  }

  private drawDockChrome(): void {
    const compact = this.scale.height < 480 || this.scale.width < 720;
    const count = this.paletteButtons.length;
    const btnStep = compact ? 74 : 88;
    const sendW = compact ? 126 : 148;
    const gapBetween = compact ? 18 : 26;
    const dockW = count * btnStep + gapBetween + sendW + 32;
    const dockH = compact ? 78 : 94;

    this.dockBg.clear();
    this.dockBg.fillStyle(0x181f40, 0.9);
    this.dockBg.fillRoundedRect(-dockW / 2, -dockH / 2, dockW, dockH, 22);
    this.dockBg.lineStyle(3, 0xf4b942, 0.72);
    this.dockBg.strokeRoundedRect(-dockW / 2, -dockH / 2, dockW, dockH, 22);

    const cardW = compact ? 66 : 78;
    const cardH = compact ? 66 : 78;
    for (const pb of this.paletteButtons) {
      const isSelected = pb.tile === this.selectedTile;
      pb.bg.clear();
      pb.bg.fillStyle(isSelected ? 0x354780 : 0x232d59, 0.95);
      pb.bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
      pb.bg.lineStyle(isSelected ? 3.5 : 2, isSelected ? 0xffd166 : 0x6c80b8, isSelected ? 1 : 0.65);
      pb.bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
    }

    // Send Cart button
    const ready = this.allGapsFilled() && this.phase === 'playing';
    const sh = compact ? 50 : 58;
    this.sendBtnBg.clear();
    this.sendBtnBg.fillStyle(ready ? 0xf4b942 : 0x3a446b, 1);
    this.sendBtnBg.fillRoundedRect(-sendW / 2, -sh / 2, sendW, sh, 16);
    this.sendBtnBg.lineStyle(3, ready ? 0xfff6dc : 0x7685b3, ready ? 1 : 0.7);
    this.sendBtnBg.strokeRoundedRect(-sendW / 2, -sh / 2, sendW, sh, 16);
    this.sendBtnText.setColor(ready ? '#2a1808' : '#b7c4e6');
  }

  private drawBridgeRopes(): void {
    this.bridgeGfx.clear();
    const steps = 28;
    const sway = Math.sin(this.elapsed * 1.5) * 2.5;

    // Vertical rope suspenders to each plank
    this.bridgeGfx.lineStyle(2.5, 0xa87c4f, 0.75);
    for (const slot of this.slots) {
      const t = (slot.x - this.spanLeft) / Math.max(1, this.spanRight - this.spanLeft);
      const topY = this.bridgeY - 46 + Math.sin(t * Math.PI) * (this.bridgeSag * 1.2 + sway);
      this.bridgeGfx.lineBetween(slot.x, topY, slot.x, slot.y - this.plankSize * 0.45);
    }

    // Lower support rope
    this.bridgeGfx.lineStyle(6, 0x6b4a2b, 1);
    this.bridgeGfx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Phaser.Math.Linear(this.spanLeft, this.spanRight, t);
      const y = this.bridgeY + Math.sin(t * Math.PI) * (this.bridgeSag + sway) + this.plankSize * 0.32;
      if (i === 0) this.bridgeGfx.moveTo(x, y);
      else this.bridgeGfx.lineTo(x, y);
    }
    this.bridgeGfx.strokePath();

    // Upper handrail rope
    this.bridgeGfx.lineStyle(4, 0xc79a63, 0.92);
    this.bridgeGfx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Phaser.Math.Linear(this.spanLeft, this.spanRight, t);
      const y = this.bridgeY - 46 + Math.sin(t * Math.PI) * (this.bridgeSag * 1.2 + sway);
      if (i === 0) this.bridgeGfx.moveTo(x, y);
      else this.bridgeGfx.lineTo(x, y);
    }
    this.bridgeGfx.strokePath();
  }

  private drawSelectedGapRing(): void {
    this.selectRingGfx.clear();
    if (this.phase !== 'playing' || this.selectedGapIndex < 0) return;
    const slot = this.slots[this.selectedGapIndex];
    if (!slot || !slot.isGap) return;

    const pulse = 1 + Math.sin(this.elapsed * 5.2) * 0.06;
    const s = this.plankSize * 1.08 * pulse;
    this.selectRingGfx.lineStyle(4, 0xffd166, 0.95);
    this.selectRingGfx.strokeRoundedRect(slot.x - s / 2, slot.y - s / 2, s, s, 12);
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.phase !== 'playing') return;
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      if (this.gamepadCooldown <= 0) {
        const axisX = pad.axes[0] ?? 0;
        if (axisX < -0.5 || pad.buttons[14]?.pressed) {
          this.stepGapSelection(-1);
          this.gamepadCooldown = 0.22;
        } else if (axisX > 0.5 || pad.buttons[15]?.pressed) {
          this.stepGapSelection(1);
          this.gamepadCooldown = 0.22;
        } else if (pad.buttons[0]?.pressed) {
          if (this.allGapsFilled()) this.trySendCaravan();
          else if (this.selectedGapIndex >= 0) this.placeTileInGap(this.selectedGapIndex, this.selectedTile);
          this.gamepadCooldown = 0.24;
        } else if (pad.buttons[2]?.pressed) {
          // Cycle selected tile
          const idx = this.levelDef.palette.indexOf(this.selectedTile);
          this.selectedTile = this.levelDef.palette[(idx + 1) % this.levelDef.palette.length];
          this.audio.play('sfx_pick', 0.45);
          this.drawDockChrome();
          this.gamepadCooldown = 0.22;
        }
      }
      break;
    }
  }

  private syncHandle(): void {
    if (!window.game) return;
    const filled = this.levelDef.gaps.filter((g) => this.slots[g]?.placed !== null).length;
    const totalStars = Object.values(this.saveData?.starsPerLevel ?? {}).reduce((a, b) => a + b, 0);
    window.game.state = {
      screen: this.phase,
      level: this.levelDef.id,
      score: this.score,
      stars: totalStars,
      lives: 3,
      gapsFilled: filled,
      totalGaps: this.levelDef.gaps.length,
      selectedTile: this.selectedTile,
      selectedGap: this.selectedGapIndex,
      player: { x: Math.round(this.weaver?.x ?? 0), y: Math.round(this.weaver?.y ?? 0) },
    };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    // Gentle mesa drift
    this.mesas.tilePositionX += dt * 6;

    // Weaver smooth walk toward target X
    if (this.weaverWalking) {
      const dx = this.weaverTargetX - this.weaver.x;
      const speed = 320;
      if (Math.abs(dx) <= speed * dt + 2) {
        this.weaver.x = this.weaverTargetX;
        this.weaverWalking = false;
        this.weaver.stop();
        this.weaver.setTexture('weaver');
      } else {
        this.weaver.x += Math.sign(dx) * speed * dt;
      }
      // Follow catenary Y along bridge
      const t = Phaser.Math.Clamp((this.weaver.x - this.spanLeft) / Math.max(1, this.spanRight - this.spanLeft), 0, 1);
      this.weaver.y = this.bridgeY + Math.sin(t * Math.PI) * this.bridgeSag - this.plankSize * 0.25;
      if (window.game) {
        window.game.state.player = { x: Math.round(this.weaver.x), y: Math.round(this.weaver.y) };
      }
    }

    // Keep cart lantern glow anchored to cart
    this.cartLanternGlow.setPosition(this.cart.x, this.cart.y - 68 * this.charScale * 2);

    // Bridge ropes + selected gap highlight
    this.drawBridgeRopes();
    this.drawSelectedGapRing();

    // Subtle lantern pulse & fireflies
    const pulse = 0.56 + Math.sin(this.elapsed * 3.1) * 0.14;
    for (const g of this.lanternGlows) g.setAlpha(pulse);
    this.cartLanternGlow.setAlpha(pulse * 0.9);

    const w = this.scale.width;
    const h = this.scale.height;
    for (const f of this.fireflies) {
      const fx = f.bx * w + Math.sin(this.elapsed * f.spd + f.phase) * 24;
      const fy = f.by * h + Math.cos(this.elapsed * f.spd * 0.8 + f.phase) * 16;
      const a = 0.22 + 0.5 * (0.5 + 0.5 * Math.sin(this.elapsed * 2.4 + f.phase));
      f.sp.setPosition(fx, fy).setAlpha(a).setScale(0.18 + a * 0.16);
    }

    // Pulse Send Cart CTA gently when ready
    if (this.phase === 'playing' && this.allGapsFilled()) {
      this.sendBtn.setScale(1 + Math.sin(this.elapsed * 4.5) * 0.04);
    } else {
      this.sendBtn.setScale(1);
    }

    this.pollHardwareGamepad(dt);
  }
}
