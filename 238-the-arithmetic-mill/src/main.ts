import Phaser from 'phaser';
import { MillScene } from './scenes/MillScene';
import { STAGES, UPGRADES, formatRuleSteps } from './levels';
import { initAudio, playClick, setMuted, unlockAndStartBgm } from './audio';
import { loadMillSave, saveMillSave, startAutoSave } from './storage';
import type { GameScreen, SaveData, StageConfig } from './types';

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed if font readiness rejects
    }
  }

  const saveData: SaveData = await loadMillSave();
  await initAudio();
  setMuted(saveData.muted);

  let currentScreen: GameScreen = 'title';
  const scene = new MillScene();

  // DOM overlay references
  const titleOverlay = document.getElementById('title-overlay')!;
  const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  const workshopModal = document.getElementById('workshop-modal')!;
  const workshopGrainBadge = document.getElementById('workshop-grain-badge')!;
  const workshopList = document.getElementById('workshop-list')!;
  const btnCloseWorkshop = document.getElementById('btn-close-workshop') as HTMLButtonElement;
  const stageModal = document.getElementById('stage-modal')!;
  const stageModalBadge = document.getElementById('stage-modal-badge')!;
  const stageModalTitle = document.getElementById('stage-modal-title')!;
  const stageModalDesc = document.getElementById('stage-modal-desc')!;
  const stageModalRule = document.getElementById('stage-modal-rule')!;
  const btnStageNext = document.getElementById('btn-stage-next') as HTMLButtonElement;
  const btnStageWorkshop = document.getElementById('btn-stage-workshop') as HTMLButtonElement;

  const persist = () => {
    saveMillSave(saveData).catch(() => {});
  };

  const renderWorkshop = () => {
    workshopGrainBadge.textContent = `Golden Grain: ${saveData.goldenGrain}`;
    workshopList.innerHTML = '';
    for (const upg of UPGRADES) {
      const owned = saveData.upgrades.includes(upg.id);
      const canAfford = saveData.goldenGrain >= upg.cost;

      const row = document.createElement('div');
      row.className = 'upgrade-row';

      const info = document.createElement('div');
      info.className = 'upgrade-info';
      info.innerHTML = `<div class="upgrade-name">${upg.name}</div><div class="upgrade-desc">${upg.description}</div>`;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = owned ? 'btn-wood' : 'btn-brass';
      actionBtn.style.minWidth = '112px';
      actionBtn.style.padding = '7px 12px';
      actionBtn.style.fontSize = '14px';
      actionBtn.style.minHeight = '40px';
      actionBtn.textContent = owned ? 'Owned ✓' : `${upg.cost} Grain`;
      actionBtn.disabled = owned || !canAfford;

      actionBtn.addEventListener('click', () => {
        if (owned || saveData.goldenGrain < upg.cost) return;
        playClick();
        saveData.goldenGrain -= upg.cost;
        saveData.upgrades.push(upg.id);
        persist();
        scene.refreshUpgradesUI();
        renderWorkshop();
      });

      row.appendChild(info);
      row.appendChild(actionBtn);
      workshopList.appendChild(row);
    }
  };

  const openWorkshop = () => {
    renderWorkshop();
    workshopModal.classList.remove('hidden');
  };

  const closeWorkshop = () => {
    playClick();
    workshopModal.classList.add('hidden');
  };

  const showStageCleared = (stage: StageConfig, grainEarned: number, isFinal: boolean) => {
    currentScreen = isFinal ? 'victory' : 'stage_clear';
    stageModalBadge.textContent = isFinal ? 'Grand Millwright!' : `Stage ${stage.id} Cleared!`;
    stageModalTitle.textContent = isFinal ? 'All Mill Gates Unlocked!' : `${stage.name} Complete`;
    stageModalDesc.textContent = isFinal
      ? `You reverse-engineered every woodland mill rule and earned +${grainEarned} Golden Grain!`
      : `Your Duplicate Mill matched every acorn identically! Earned +${grainEarned} Golden Grain.`;
    stageModalRule.textContent = `Hidden Rule: ${formatRuleSteps(stage.hiddenRule)}`;
    btnStageNext.textContent = isFinal ? 'Replay from Stage 1' : 'Next Mill Stage';
    stageModal.classList.remove('hidden');
    persist();
  };

  scene.configure(saveData, {
    onReady: () => {
      btnStart.disabled = false;
      btnStart.textContent = 'Enter the Mill';
    },
    onStateChanged: () => {
      persist();
    },
    onOpenWorkshop: openWorkshop,
    onStageCleared: showStageCleared,
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#23180f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [scene],
  });

  // WebGL context lost graceful guard
  game.events.once('ready', () => {
    game.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  });

  // Start button dismisses title screen immediately on first input
  const startGame = () => {
    if (btnStart.disabled) return;
    unlockAndStartBgm();
    playClick();
    titleOverlay.classList.add('hidden');
    currentScreen = 'playing';
  };

  btnStart.addEventListener('click', (e) => {
    e.stopPropagation();
    startGame();
  });
  titleOverlay.addEventListener('pointerdown', () => {
    if (!btnStart.disabled) {
      startGame();
    }
  });

  btnCloseWorkshop.addEventListener('click', closeWorkshop);

  btnStageWorkshop.addEventListener('click', () => {
    playClick();
    openWorkshop();
  });

  btnStageNext.addEventListener('click', () => {
    playClick();
    stageModal.classList.add('hidden');
    currentScreen = 'playing';
    if (scene.stageIndex >= STAGES.length - 1) {
      scene.loadStage(0, true);
    } else {
      scene.loadStage(scene.stageIndex + 1, true);
    }
  });

  // Periodic + tab-close autosave
  startAutoSave(() => ({ ...saveData }));

  // Expose typed window.game handle for deterministic testing & inspection
  window.game = {
    get state() {
      return {
        screen: currentScreen,
        score: saveData.goldenGrain,
        goldenGrain: saveData.goldenGrain,
        stageIndex: scene.stageIndex,
        stageName: scene.currentStage.name,
        ledgerCount: scene.ledger.length,
        slottedGears: scene.slottedGears.map((g) => g?.id ?? null),
        gateOpen: scene.gateOpen,
        lives: 3,
        player: scene.getApprenticePosition(),
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        game.loop.step(performance.now() + (i + 1) * (1000 / 60));
      }
    },
    pause() {
      game.scene.pause('MillScene');
    },
    resume() {
      game.scene.resume('MillScene');
    },
    dropAcorn(value: number) {
      scene.dropAcorn(value);
    },
    selectGear(gearId: string, slotIndex?: number) {
      scene.selectGear(gearId, slotIndex);
    },
    testMill() {
      scene.testMill();
    },
    nextStage() {
      if (scene.stageIndex < STAGES.length - 1) {
        scene.loadStage(scene.stageIndex + 1, true);
      }
    },
  };
}

boot();
