import { GalleryAudio } from './audio';
import { VennGalleryGame } from './game';
import { LEVELS } from './levels';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback font if font loading fails
    }
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #game-canvas');

  const hudLayer = document.getElementById('hud-layer')!;
  const titleOverlay = document.getElementById('title-overlay')!;
  const wingsOverlay = document.getElementById('wings-overlay')!;
  const winOverlay = document.getElementById('win-overlay')!;
  const loseOverlay = document.getElementById('lose-overlay')!;

  const hudLevelLabel = document.getElementById('hud-level-label')!;
  const hudLevelName = document.getElementById('hud-level-name')!;
  const hudPlacedCount = document.getElementById('hud-placed-count')!;
  const hudMovesLabel = document.getElementById('hud-moves-label')!;
  const hudLightFill = document.getElementById('hud-light-fill')!;

  const btnStart = document.getElementById('btn-start')!;
  const btnOpenWings = document.getElementById('btn-open-wings')!;
  const btnCloseWings = document.getElementById('btn-close-wings')!;
  const btnWings = document.getElementById('btn-wings')!;
  const btnShiftGuard = document.getElementById('btn-shift-guard')!;
  const btnRestart = document.getElementById('btn-restart')!;
  const btnMute = document.getElementById('btn-mute')!;
  const btnNextLevel = document.getElementById('btn-next-level')!;
  const btnWinReplay = document.getElementById('btn-win-replay')!;
  const btnLoseRetry = document.getElementById('btn-lose-retry')!;
  const btnLoseWings = document.getElementById('btn-lose-wings')!;
  const wingsGrid = document.getElementById('wings-grid')!;

  const winTitle = document.getElementById('win-title')!;
  const winStars = document.getElementById('win-stars')!;
  const winSubtitle = document.getElementById('win-subtitle')!;
  const winMoves = document.getElementById('win-moves')!;
  const winScore = document.getElementById('win-score')!;
  const loseReason = document.getElementById('lose-reason')!;

  const audio = new GalleryAudio();
  let returnToTitleFromWings = true;

  const updateMuteLabel = () => {
    btnMute.textContent = audio.isMuted() ? 'Sound: Off' : 'Sound: On';
  };

  const game = new VennGalleryGame(canvas, audio, {
    onStateChange: () => syncHud(),
    onWin: (stars, movesUsed, maxMoves, score, hasNext) => {
      const lvl = game.getCurrentLevel();
      winTitle.textContent = `Wing ${lvl.id} Curated!`;
      winStars.innerHTML =
        '★'.repeat(stars) + `<span class="star-dim">${'★'.repeat(3 - stars)}</span>`;
      winSubtitle.textContent = hasNext
        ? 'Golden spotlights illuminate your mathematically sound gallery.'
        : 'Master Architect! You curated every wing of the Grand Geometry Museum.';
      winMoves.textContent = `${movesUsed}/${maxMoves}`;
      winScore.textContent = String(score);
      btnNextLevel.textContent = hasNext ? 'Next Wing' : 'Replay Campaign';
      winOverlay.classList.remove('hidden');
    },
    onLose: (reason) => {
      loseReason.textContent = reason;
      loseOverlay.classList.remove('hidden');
    },
  });

  function syncHud(): void {
    const lvl = game.getCurrentLevel();
    hudLevelLabel.textContent = `Wing ${lvl.id}/${LEVELS.length}`;
    hudLevelName.textContent = lvl.title;
    hudPlacedCount.textContent = `${game.getPlacedCount()}/${game.getTotalShapes()}`;
    hudMovesLabel.innerHTML = `Moves: <strong>${game.movesLeft}/${game.maxMoves}</strong>`;

    const pct = game.maxMoves > 0 ? Math.round((game.movesLeft / game.maxMoves) * 100) : 0;
    hudLightFill.style.width = `${pct}%`;
    hudLightFill.classList.toggle('low', pct <= 30);

    btnShiftGuard.classList.toggle(
      'hidden',
      lvl.guardCount <= 0 || game.screen !== 'playing'
    );

    const showHud = game.screen !== 'title';
    hudLayer.classList.toggle('hidden', !showHud);
    titleOverlay.classList.toggle('hidden', game.screen !== 'title');
    if (game.screen === 'playing') {
      winOverlay.classList.add('hidden');
      loseOverlay.classList.add('hidden');
    }
    updateMuteLabel();
  }

  function renderWingsGrid(): void {
    wingsGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const stars = game.progress.completedStars[lvl.id] ?? 0;
      const tile = document.createElement('button');
      tile.className = `level-tile${idx === game.levelIndex ? ' current' : ''}`;
      tile.innerHTML = `
        <div class="level-tile-num">Wing ${lvl.id}</div>
        <div class="level-tile-name">${lvl.subtitle}</div>
        <div class="level-tile-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      `;
      tile.addEventListener('click', () => {
        wingsOverlay.classList.add('hidden');
        game.startGame(idx);
      });
      wingsGrid.appendChild(tile);
    });
  }

  btnStart.addEventListener('click', () => {
    game.startGame(game.levelIndex);
  });

  btnOpenWings.addEventListener('click', () => {
    returnToTitleFromWings = true;
    renderWingsGrid();
    titleOverlay.classList.add('hidden');
    wingsOverlay.classList.remove('hidden');
  });

  btnWings.addEventListener('click', () => {
    returnToTitleFromWings = false;
    renderWingsGrid();
    wingsOverlay.classList.remove('hidden');
  });

  btnCloseWings.addEventListener('click', () => {
    wingsOverlay.classList.add('hidden');
    if (returnToTitleFromWings && game.screen === 'title') {
      titleOverlay.classList.remove('hidden');
    }
  });

  btnShiftGuard.addEventListener('click', () => {
    game.shiftGuardsAction();
  });

  btnRestart.addEventListener('click', () => {
    game.restartLevel();
  });

  btnMute.addEventListener('click', () => {
    audio.initAndUnlock();
    audio.toggleMute();
    updateMuteLabel();
  });

  btnNextLevel.addEventListener('click', () => {
    winOverlay.classList.add('hidden');
    game.nextLevel();
  });

  btnWinReplay.addEventListener('click', () => {
    winOverlay.classList.add('hidden');
    game.restartLevel();
  });

  btnLoseRetry.addEventListener('click', () => {
    loseOverlay.classList.add('hidden');
    game.restartLevel();
  });

  btnLoseWings.addEventListener('click', () => {
    loseOverlay.classList.add('hidden');
    returnToTitleFromWings = false;
    renderWingsGrid();
    wingsOverlay.classList.remove('hidden');
  });

  window.addEventListener('resize', () => game.resize());
  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      audio.initAndUnlock();
      audio.toggleMute();
      updateMuteLabel();
    }
  });

  // Expose deterministic debug & playtest handle
  window.game = {
    get state() {
      const p = game.getPointer();
      return {
        screen: game.screen,
        score: game.score,
        lives: game.getLives(),
        level: game.levelIndex + 1,
        movesLeft: game.movesLeft,
        maxMoves: game.maxMoves,
        placedCount: game.getPlacedCount(),
        totalShapes: game.getTotalShapes(),
        lockedChambers: [...game.lockedChambers],
        player: { x: Math.round(p.x), y: Math.round(p.y) },
      };
    },
    sim(seconds: number) {
      game.sim(seconds);
    },
    pause() {
      game.pause();
    },
    resume() {
      game.resume();
    },
    startLevel(levelIndex: number) {
      game.startGame(levelIndex);
    },
    placeShapeById(shapeId: string, chamberId) {
      return game.placeShapeById(shapeId, chamberId);
    },
  };

  syncHud();
  game.startLoop();
}

bootstrap();
