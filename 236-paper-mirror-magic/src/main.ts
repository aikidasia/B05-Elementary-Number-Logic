import { FestivalAudio } from './audio';
import { HudElements, PaperMirrorGame } from './game';
import { LoadedAssets } from './types';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required DOM element #${id}`);
  return el as T;
}

async function bootstrap(): Promise<void> {
  const audio = new FestivalAudio();

  const [bgSky, lanternVermilion, lanternGold, brassScissors, inkBrush] = await Promise.all([
    loadImage('assets/backgrounds/festival_sky.png'),
    loadImage('assets/sprites/lantern_vermilion.png'),
    loadImage('assets/sprites/lantern_gold.png'),
    loadImage('assets/sprites/brass_scissors.png'),
    loadImage('assets/sprites/ink_brush.png'),
    audio.preload(),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ]);

  const assets: LoadedAssets = {
    bgSky,
    lanternVermilion,
    lanternGold,
    brassScissors,
    inkBrush,
  };

  const canvas = getEl<HTMLCanvasElement>('game-canvas');
  const hud: HudElements = {
    hudBar: getEl('hud-bar'),
    bottomBar: getEl('bottom-bar'),
    hudLevel: getEl('hud-level'),
    hudScore: getEl('hud-score'),
    fuseTimeText: getEl('fuse-time-text'),
    fuseFill: getEl('fuse-fill'),
    toolIcon: getEl<HTMLImageElement>('tool-icon'),
    levelTitleText: getEl('level-title-text'),
    objectiveHintText: getEl('objective-hint-text'),
    btnAction: getEl<HTMLButtonElement>('btn-action'),
    btnFold: getEl<HTMLButtonElement>('btn-fold'),
    btnReset: getEl<HTMLButtonElement>('btn-reset'),
    btnMute: getEl<HTMLButtonElement>('btn-mute'),
    feedbackToast: getEl('feedback-toast'),
    titleScreen: getEl('title-screen'),
    titleBestScore: getEl('title-best-score'),
    levelClearScreen: getEl('level-clear-screen'),
    clearTitle: getEl('clear-title'),
    clearSubtitle: getEl('clear-subtitle'),
    clearBase: getEl('clear-base'),
    clearTime: getEl('clear-time'),
    clearLanterns: getEl('clear-lanterns'),
    btnNextLevel: getEl<HTMLButtonElement>('btn-next-level'),
    gameoverScreen: getEl('gameover-screen'),
    overLevel: getEl('over-level'),
    overScore: getEl('over-score'),
    overBest: getEl('over-best'),
    victoryScreen: getEl('victory-screen'),
    victoryScore: getEl('victory-score'),
    victoryBest: getEl('victory-best'),
  };

  hud.btnMute.textContent = audio.isMuted() ? '🔇' : '🔊';

  const game = new PaperMirrorGame(canvas, assets, audio, hud);

  // Wire UI buttons
  getEl('btn-start').addEventListener('click', () => game.startNewGame());
  hud.btnAction.addEventListener('click', () => game.triggerPrimaryAction());
  hud.btnFold.addEventListener('click', () => game.triggerFoldPreview());
  hud.btnReset.addEventListener('click', () => game.retryLevel());
  hud.btnNextLevel.addEventListener('click', () => game.nextLevel());
  getEl('btn-retry-level').addEventListener('click', () => game.retryLevel());
  getEl('btn-restart-all').addEventListener('click', () => game.startNewGame());
  getEl('btn-play-again').addEventListener('click', () => game.startNewGame());

  hud.btnMute.addEventListener('click', () => {
    const muted = audio.toggleMute();
    hud.btnMute.textContent = muted ? '🔇' : '🔊';
  });

  window.addEventListener('resize', () => {
    game.resize();
    game.draw();
  });

  // Main animation loop
  let lastTime = performance.now();
  const loop = (now: number) => {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    game.step(dt);
    game.draw();
    requestAnimationFrame(loop);
  };
  game.draw();
  requestAnimationFrame(loop);
}

bootstrap();
