import Phaser from 'phaser';
import { BrushMode, Commission, GameHandle, SavedProgress, ScreenState } from './types';
import { getCommission, formatDecimal, formatEquationSummary } from './commissions';
import { WorkshopAudio } from './audio';
import { DEFAULT_PROGRESS, bindAutoSave, loadProgress, saveProgress } from './storage';
import { MosaicScene } from './scenes/MosaicScene';
import { WorkshopUI } from './ui';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

class StainedGlassGame {
  private phaserGame!: Phaser.Game;
  private scene!: MosaicScene;
  private ui!: WorkshopUI;
  private audio = new WorkshopAudio();

  private progress: SavedProgress = { ...DEFAULT_PROGRESS, unlockedRareIds: [] };
  private screen: ScreenState = 'title';
  private brushMode: BrushMode = 'tenth';
  private selectedColorId = 'ruby';
  private paintedHundredths = 0;
  private lastResult: 'none' | 'match' | 'too_low' | 'too_high' = 'none';
  private currentCommission: Commission = getCommission(0);

  async init(): Promise<void> {
    // Wait for offline cathedral fonts so canvas column labels render crisply
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors
    }

    this.progress = await loadProgress();
    this.currentCommission = getCommission(this.progress.commissionIndex);

    this.ui = new WorkshopUI({
      onStart: () => this.startGame(),
      onSelectTool: (mode) => this.selectTool(mode),
      onSelectColor: (colorId) => this.selectColor(colorId),
      onCheckWindow: () => this.checkWindow(),
      onClearBoard: () => this.clearBoard(),
      onNextCommission: () => this.nextCommission(),
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.ui.setMuted(muted);
      },
      onToggleGuide: () => {
        this.audio.playClick();
        this.progress.guideEnabled = !this.progress.guideEnabled;
        this.ui.setGuideEnabled(this.progress.guideEnabled);
        void saveProgress(this.progress);
      },
    });

    this.ui.setMuted(this.audio.isMuted());
    this.ui.setGuideEnabled(this.progress.guideEnabled);
    this.ui.setActiveTool(this.brushMode);
    this.ui.setPaletteState(this.selectedColorId, this.progress.unlockedRareIds);
    this.ui.setCommission(
      this.currentCommission,
      this.progress.commissionIndex,
      this.progress.score
    );
    this.ui.updatePaintedReadout(0);

    // Preload audio assets in background
    void this.audio.preload();

    // Register auto-save on tab close
    bindAutoSave(() => ({ ...this.progress }));

    // Keyboard shortcuts for desktop comfort
    window.addEventListener('keydown', (e) => this.onKeyDown(e));

    // Boot Phaser 4 with responsive full-viewport RESIZE scaling
    this.scene = new MosaicScene();
    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#110f14',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%',
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat,
      },
      scene: [this.scene],
    });

    // Pass scene callbacks
    this.phaserGame.scene.start('MosaicScene', {
      callbacks: {
        onReady: () => {
          this.ui.setReadyToStart();
          this.syncWindowHandle();
        },
        onGridChanged: (count: number) => {
          this.paintedHundredths = count;
          this.ui.updatePaintedReadout(count);
          this.syncWindowHandle();
        },
        onPaintTenth: () => this.audio.playTenth(),
        onPaintHundredth: () => this.audio.playHundredth(),
        onScrape: () => this.audio.playScrape(),
      },
    });

    // Keep canvas aligned if browser resizes or orientation changes
    const canvas = this.phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }

    this.registerWindowHandle();
  }

  private startGame(): void {
    if (this.screen !== 'title') return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.lastResult = 'none';
    this.ui.hideTitle();
    this.scene.setBrushMode(this.brushMode);
    this.scene.setSelectedColor(this.selectedColorId);
    this.scene.startGameplay();
    this.syncWindowHandle();
  }

  private selectTool(mode: BrushMode): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.brushMode = mode;
    this.scene.setBrushMode(mode);
    this.ui.setActiveTool(mode);
    this.syncWindowHandle();
  }

  private selectColor(colorId: string): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.selectedColorId = colorId;
    // If player picks a jewel color while on Scrape, switch smoothly back to Hundredths or Tenths
    if (this.brushMode === 'scrape') {
      this.brushMode = 'hundredth';
      this.scene.setBrushMode(this.brushMode);
      this.ui.setActiveTool(this.brushMode);
    }
    this.scene.setSelectedColor(colorId);
    this.ui.setPaletteState(this.selectedColorId, this.progress.unlockedRareIds);
    this.syncWindowHandle();
  }

  private clearBoard(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.scene.clearBoard(false);
    this.lastResult = 'none';
    this.ui.setFeedback('Window scraped clean. Ready for fresh jewel glass!', 'neutral');
    this.syncWindowHandle();
  }

  private checkWindow(): boolean {
    if (this.screen !== 'playing') return false;
    this.audio.unlockAndStartBgm();

    const target = this.currentCommission.targetHundredths;
    const painted = this.scene.getPaintedCount();

    if (painted === target) {
      this.screen = 'celebrating';
      this.lastResult = 'match';
      this.progress.completedCount += 1;
      this.progress.streak += 1;
      const bonus = 100 + Math.min(50, (this.progress.streak - 1) * 10);
      this.progress.score += bonus;

      let giftMsg: string | undefined;
      if (
        this.currentCommission.giftColorId &&
        !this.progress.unlockedRareIds.includes(this.currentCommission.giftColorId)
      ) {
        this.progress.unlockedRareIds.push(this.currentCommission.giftColorId);
        giftMsg = this.currentCommission.giftMessage ?? 'Rare colored glass unlocked!';
        this.selectedColorId = this.currentCommission.giftColorId;
        this.scene.setSelectedColor(this.selectedColorId);
        this.ui.setPaletteState(this.selectedColorId, this.progress.unlockedRareIds);
        this.audio.playGift();
      } else {
        this.audio.playWin();
      }

      this.scene.setInteractive(false);
      this.scene.triggerSunlightReveal();
      this.ui.updateScore(this.progress.score);
      this.ui.setFeedback(
        `Exact match! ${formatEquationSummary(this.currentCommission)} (+${bonus} pts)`,
        'success'
      );
      this.ui.showWinBanner(this.currentCommission, giftMsg);
      void saveProgress(this.progress);
      this.syncWindowHandle();
      return true;
    }

    // Wrong value -> soft glass crack + amber warning pulse
    this.progress.streak = 0;
    this.audio.playCrack();
    this.scene.triggerCrackWarning(target);

    if (painted > target) {
      this.lastResult = 'too_high';
      this.ui.setFeedback(
        `Too much glass! You painted ${painted}/100 (${formatDecimal(painted)}). Scrape a few panes and try again.`,
        'warn'
      );
    } else {
      this.lastResult = 'too_low';
      this.ui.setFeedback(
        `Not enough glass yet! You painted ${painted}/100 (${formatDecimal(painted)}). Add more tenths or hundredths.`,
        'warn'
      );
    }
    this.syncWindowHandle();
    return false;
  }

  private nextCommission(): void {
    if (this.screen !== 'celebrating') return;
    this.audio.playClick();
    this.progress.commissionIndex += 1;
    this.currentCommission = getCommission(this.progress.commissionIndex);
    this.screen = 'playing';
    this.lastResult = 'none';
    this.ui.setCommission(
      this.currentCommission,
      this.progress.commissionIndex,
      this.progress.score
    );
    this.scene.clearBoard(true);
    this.scene.setInteractive(true);
    void saveProgress(this.progress);
    this.syncWindowHandle();
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.startGame();
      return;
    }
    if (this.screen === 'celebrating' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.nextCommission();
      return;
    }
    if (this.screen !== 'playing') return;

    if (e.key === '1') this.selectTool('tenth');
    else if (e.key === '2') this.selectTool('hundredth');
    else if (e.key === '3') this.selectTool('scrape');
    else if (e.key === 'c' || e.key === 'C') this.clearBoard();
    else if (e.key === 'Enter') {
      e.preventDefault();
      this.checkWindow();
    }
  }

  private buildStateSnapshot(): GameHandle['state'] {
    return {
      screen: this.screen,
      score: this.progress.score,
      lives: 3,
      commissionIndex: this.progress.commissionIndex,
      commissionId: this.currentCommission.id,
      targetHundredths: this.currentCommission.targetHundredths,
      paintedHundredths: this.paintedHundredths,
      brushMode: this.brushMode,
      selectedColorId: this.selectedColorId,
      unlockedRareIds: [...this.progress.unlockedRareIds],
      streak: this.progress.streak,
      lastResult: this.lastResult,
      player: { x: 0, y: 0 },
    };
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.scene?.stepSimulation(1 / 60);
        }
        this.syncWindowHandle();
      },
      pause: () => this.phaserGame?.scene.pause('MosaicScene'),
      resume: () => this.phaserGame?.scene.resume('MosaicScene'),
      setBrush: (mode: BrushMode) => this.selectTool(mode),
      paintColumn: (col: number) => this.scene?.paintColumnDirect(col),
      paintCell: (col: number, row: number) => this.scene?.paintCellDirect(col, row),
      clearBoard: () => this.clearBoard(),
      checkWindow: () => this.checkWindow(),
      nextCommission: () => this.nextCommission(),
    };
  }

  private syncWindowHandle(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }
}

const app = new StainedGlassGame();
void app.init();
