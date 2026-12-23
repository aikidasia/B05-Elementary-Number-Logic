import Phaser from 'phaser';
import { VaultAudio } from './audio';
import { loadLifetimeSave, registerAutoSave, saveLifetimeSave } from './platform';
import { RELICS } from './puzzles';
import { VaultScene } from './scenes/VaultScene';
import { LifetimeSave } from './types';

const titleOverlay = document.getElementById('title-overlay') as HTMLElement;
const startBtn = document.getElementById('start-btn') as HTMLButtonElement;
const titleHint = document.getElementById('title-hint') as HTMLElement;

const galleryOverlay = document.getElementById('gallery-overlay') as HTMLElement;
const gallerySummary = document.getElementById('gallery-summary') as HTMLElement;
const galleryGrid = document.getElementById('gallery-grid') as HTMLElement;
const galleryCloseBtn = document.getElementById('gallery-close-btn') as HTMLButtonElement;

const completeOverlay = document.getElementById('complete-overlay') as HTMLElement;
const completeStats = document.getElementById('complete-stats') as HTMLElement;
const continueBtn = document.getElementById('continue-btn') as HTMLButtonElement;
const restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;

// Device-aware control prompt
if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
  titleHint.textContent = 'Drag the brass dial, tap numbers 1–12, or tap − / + then Turn Key';
}

const audio = new VaultAudio();
let lifetimeSave: LifetimeSave = {
  schemaVersion: 1,
  bestScore: 0,
  bestStreak: 0,
  totalUnlocked: 0,
  relicCounts: {},
  muted: false,
};

const vaultScene = new VaultScene();
let sceneReady = false;
let gameInstance: Phaser.Game | null = null;

function renderGallery(): void {
  const unique = Object.keys(lifetimeSave.relicCounts).length;
  const total = Object.values(lifetimeSave.relicCounts).reduce((a, b) => a + b, 0);
  gallerySummary.textContent = `${unique} of ${RELICS.length} Ancient Relics Discovered • ${total} Total Collected • Best Score: ${lifetimeSave.bestScore}`;
  galleryGrid.innerHTML = '';

  for (const relic of RELICS) {
    const count = lifetimeSave.relicCounts[relic.id] || 0;
    const slot = document.createElement('div');
    slot.className = count > 0 ? 'relic-slot' : 'relic-slot locked';

    const img = document.createElement('img');
    img.className = 'relic-thumb';
    img.src = relic.imagePath;
    img.alt = count > 0 ? relic.name : 'Undiscovered Relic';

    const info = document.createElement('div');
    info.className = 'relic-info';

    const nameEl = document.createElement('p');
    nameEl.className = 'relic-name';
    nameEl.textContent = count > 0 ? relic.name : 'Locked Vault Relic';

    const metaEl = document.createElement('p');
    metaEl.className = 'relic-meta';
    metaEl.textContent = count > 0 ? `${relic.era} • Collected ×${count}` : 'Unlock more cases to discover';

    info.appendChild(nameEl);
    info.appendChild(metaEl);
    slot.appendChild(img);
    slot.appendChild(info);
    galleryGrid.appendChild(slot);
  }
}

function dismissTitleAndStart(): void {
  if (!sceneReady) return;
  audio.unlock();
  titleOverlay.classList.add('hidden');
  vaultScene.startPlayingFromTitle();
}

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  dismissTitleAndStart();
});

// Allow tapping anywhere on title overlay to start (mobile-friendly)
titleOverlay.addEventListener('click', () => {
  dismissTitleAndStart();
});

window.addEventListener('keydown', (e) => {
  if (!titleOverlay.classList.contains('hidden') && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    dismissTitleAndStart();
  } else if (!galleryOverlay.classList.contains('hidden') && e.key === 'Escape') {
    galleryOverlay.classList.add('hidden');
  }
});

galleryCloseBtn.addEventListener('click', () => {
  galleryOverlay.classList.add('hidden');
});

continueBtn.addEventListener('click', () => {
  completeOverlay.classList.add('hidden');
  vaultScene.continueExpedition();
});

restartBtn.addEventListener('click', () => {
  completeOverlay.classList.add('hidden');
  vaultScene.startNewRun();
});

async function boot(): Promise<void> {
  // Hydrate lifetime save asynchronously without blocking font readiness
  const [loadedSave] = await Promise.all([
    loadLifetimeSave(),
    document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
  ]);
  lifetimeSave = loadedSave;
  audio.setMuted(lifetimeSave.muted);

  vaultScene.configure(audio, lifetimeSave, {
    onReady: () => {
      sceneReady = true;
      startBtn.disabled = false;
      startBtn.textContent = 'ENTER THE VAULT';
    },
    onOpenGallery: () => {
      renderGallery();
      galleryOverlay.classList.remove('hidden');
    },
    onWingComplete: (stats) => {
      completeStats.textContent = `You unlocked ${stats.casesSolved} display cases, scored ${stats.score} points, reached a ${stats.streak} streak, and discovered ${stats.uniqueRelics} of ${RELICS.length} relics!`;
      completeOverlay.classList.remove('hidden');
    },
    onSaveChanged: (updated) => {
      lifetimeSave = updated;
      saveLifetimeSave(lifetimeSave);
    },
  });

  registerAutoSave(() => lifetimeSave);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#140d0a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [vaultScene],
  };

  gameInstance = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  gameInstance.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting
  window.game = {
    get state() {
      return vaultScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        vaultScene.stepSimulation(dt);
      }
    },
    pause() {
      gameInstance?.loop.sleep();
    },
    resume() {
      gameInstance?.loop.wake();
    },
    setDial(value: number) {
      vaultScene.setDialValue(value, false);
    },
    submitGuess() {
      vaultScene.submitGuess();
    },
    startGame() {
      dismissTitleAndStart();
    },
  };
}

boot();
