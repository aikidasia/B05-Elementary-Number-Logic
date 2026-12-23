import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { LaunchpadScene } from './scenes/LaunchpadScene';
import type { DispatcherFeedback, SaveData } from './types';
import { formatNum } from './missions';

const SAVE_KEY = 'rounding_rocket_fuel_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestPerfectSnaps: 0,
  toursCompleted: 0,
};

async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
    bestPerfectSnaps: Number.isFinite(raw?.bestPerfectSnaps) ? Number(raw.bestPerfectSnaps) : 0,
    toursCompleted: Number.isFinite(raw?.toursCompleted) ? Number(raw.toursCompleted) : 0,
  };
}

async function boot(): Promise<void> {
  // Wait for local OFL fonts so Canvas text renders with ChakraPetch & SpaceMono
  try {
    await document.fonts.ready;
  } catch {
    // Ignore font readiness errors in headless environments
  }

  const audio = new GameAudio();
  void audio.preload();
  const saveData = await hydrateSave();

  const titleScreen = document.getElementById('title-screen') as HTMLDivElement;
  const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  const titleHighScore = document.getElementById('title-highscore') as HTMLDivElement;

  const dispatcherModal = document.getElementById('dispatcher-modal') as HTMLDivElement;
  const dispatcherBadge = document.getElementById('dispatcher-badge') as HTMLSpanElement;
  const dispatcherQuote = document.getElementById('dispatcher-quote') as HTMLParagraphElement;
  const dispatcherFormula = document.getElementById('dispatcher-formula') as HTMLDivElement;
  const btnRetry = document.getElementById('btn-retry-mission') as HTMLButtonElement;
  const btnNextAfterMiss = document.getElementById('btn-next-after-miss') as HTMLButtonElement;

  const summaryModal = document.getElementById('summary-modal') as HTMLDivElement;
  const summaryHeading = document.getElementById('summary-heading') as HTMLHeadingElement;
  const summarySub = document.getElementById('summary-sub') as HTMLParagraphElement;
  const statScore = document.getElementById('stat-score') as HTMLSpanElement;
  const statOrbits = document.getElementById('stat-orbits') as HTMLSpanElement;
  const statSnaps = document.getElementById('stat-snaps') as HTMLSpanElement;
  const summaryHighScore = document.getElementById('summary-highscore') as HTMLDivElement;
  const btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  titleHighScore.textContent = `BEST: ${formatNum(saveData.highScore)} PTS`;

  const scene = new LaunchpadScene();
  scene.configure(
    audio,
    {
      onSceneReady: () => {
        btnStart.disabled = false;
        btnStart.textContent = 'START MISSION';
      },
      onShowDispatcher: (fb: DispatcherFeedback) => {
        dispatcherBadge.textContent = fb.badge;
        dispatcherBadge.style.background = fb.outcome === 'sputter' ? '#b83227' : '#d45a16';
        dispatcherQuote.textContent = fb.quote;
        dispatcherFormula.textContent = fb.formula;
        dispatcherModal.classList.remove('hidden');
      },
      onShowSummary: (summary) => {
        summaryHeading.textContent = summary.isNewRecord
          ? 'NEW AGENCY RECORD!'
          : 'ORBITAL TOUR COMPLETE!';
        summarySub.textContent =
          summary.orbitsHit === summary.totalMissions
            ? 'Flawless rounding across all 10 launches, Fuel Officer!'
            : `You locked ${summary.orbitsHit} of ${summary.totalMissions} orbits. Ready for another launch tour?`;
        statScore.textContent = formatNum(summary.score);
        statOrbits.textContent = `${summary.orbitsHit}/${summary.totalMissions}`;
        statSnaps.textContent = String(summary.perfectSnaps);
        summaryHighScore.textContent = `BEST: ${formatNum(summary.highScore)} PTS`;
        titleHighScore.textContent = `BEST: ${formatNum(summary.highScore)} PTS`;
        summaryModal.classList.remove('hidden');
      },
      onScoreSaved: (score, perfectSnaps, completed) => {
        saveData.highScore = Math.max(saveData.highScore, score);
        saveData.bestPerfectSnaps = Math.max(saveData.bestPerfectSnaps, perfectSnaps);
        if (completed) saveData.toursCompleted += 1;
        void saveState(SAVE_KEY, saveData);
      },
    },
    saveData.highScore,
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b2230',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const startTour = () => {
    titleScreen.classList.add('hidden');
    dispatcherModal.classList.add('hidden');
    summaryModal.classList.add('hidden');
    scene.startTour();
  };

  btnStart.addEventListener('click', startTour);
  btnPlayAgain.addEventListener('click', startTour);

  btnRetry.addEventListener('click', () => {
    dispatcherModal.classList.add('hidden');
    scene.retryCurrentMission();
  });

  btnNextAfterMiss.addEventListener('click', () => {
    dispatcherModal.classList.add('hidden');
    scene.advanceAfterMiss();
  });

  // Register deterministic window.game handle for playtesting and debugging
  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('LaunchpadScene');
    },
    resume() {
      game.scene.resume('LaunchpadScene');
    },
    startTour,
    placeAndDrop(val: number) {
      scene.placeAndDrop(val);
    },
  };
}

void boot();
