import * as THREE from 'three';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  CONTRACTS,
  DEFAULT_SAVE,
  UPGRADE_DEFS,
  getCompositeSolution,
  getEffectiveLimits,
  getPayoutMultiplier,
} from './contracts';
import { HudController } from './hud';
import { ShipyardScene } from './shipyardScene';
import { validateContract } from './validation';
import type {
  CompositeSplit,
  GameStateSnapshot,
  PrismDims,
  SaveData,
  UpgradeState,
} from './types';

const SAVE_KEY = 'voxel_hull_save_v1';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_shipyard.mp3',
  snap: 'assets/audio/sfx_voxel_snap.wav',
  up: 'assets/audio/sfx_extrude_up.wav',
  down: 'assets/audio/sfx_extrude_down.wav',
  crane: 'assets/audio/sfx_crane_move.wav',
  lock: 'assets/audio/sfx_lock_in.wav',
  complete: 'assets/audio/sfx_contract_complete.wav',
  error: 'assets/audio/sfx_error_overflow.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  click: 'assets/audio/sfx_ui_click.wav',
};

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);
  const r = raw as Partial<SaveData>;
  const u = (r.upgrades && typeof r.upgrades === 'object' ? r.upgrades : {}) as Partial<UpgradeState>;
  const idx = Number.isFinite(r.currentContractIdx)
    ? Math.max(0, Math.min(CONTRACTS.length - 1, Math.floor(r.currentContractIdx!)))
    : 0;
  return {
    schemaVersion: 1,
    credits: Number.isFinite(r.credits) && r.credits! >= 0 ? Math.floor(r.credits!) : 0,
    currentContractIdx: idx,
    completedContracts:
      r.completedContracts && typeof r.completedContracts === 'object'
        ? { ...r.completedContracts }
        : {},
    upgrades: {
      boomTier: Number.isFinite(u.boomTier) ? Math.max(0, Math.min(2, Math.floor(u.boomTier!))) : 0,
      winchTier: Number.isFinite(u.winchTier) ? Math.max(0, Math.min(2, Math.floor(u.winchTier!))) : 0,
      hullBayTier: Number.isFinite(u.hullBayTier)
        ? Math.max(0, Math.min(2, Math.floor(u.hullBayTier!)))
        : 0,
    },
    muted: Boolean(r.muted),
  };
}

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  if (!canvas) throw new Error('Missing #game-canvas');

  // Ensure bundled offline fonts are ready
  try {
    await document.fonts.ready;
  } catch {
    // Non-fatal
  }

  const audio = createAudio({ bgmVolume: 0.34, sfxVolume: 0.65 });
  const audioLoadPromise = audio.load(AUDIO_TRACKS);

  const savedRaw = await loadState(SAVE_KEY, DEFAULT_SAVE);
  const save: SaveData = hydrateSave(savedRaw);
  if (save.muted) audio.setMuted(true);

  let screen: 'title' | 'playing' | 'gameover' = 'title';
  let paused = false;
  let attemptsOnContract = 0;
  let dimsA: PrismDims = { L: 2, W: 2, H: 1 };
  let dimsB: PrismDims = { L: 2, W: 2, H: 1 };
  let splitMode: CompositeSplit = 'horizontal';
  let bgmStarted = false;

  const pressedKeys = new Set<string>();
  let lastGamepadSubmit = false;
  let lastGamepadReset = false;

  const getContract = () => CONTRACTS[save.currentContractIdx] ?? CONTRACTS[0];

  const unlockAudioOnce = () => {
    audio.unlock();
    if (!bgmStarted && !save.muted) {
      bgmStarted = true;
      audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  };

  const resetContractInputs = () => {
    const ct = getContract();
    attemptsOnContract = 0;
    if (ct.mode === 'single') {
      dimsA = { L: Math.min(2, ct.maxL), W: Math.min(2, ct.maxW), H: 1 };
      dimsB = { L: 1, W: 1, H: 1 };
    } else {
      splitMode = ct.composite?.stepped ? 'vertical' : 'horizontal';
      const sol = getCompositeSolution(ct, splitMode);
      // Start slightly undersized so the player actively builds & verifies the composite prisms
      dimsA = {
        L: Math.max(1, sol.targetA.L - 1),
        W: Math.max(1, sol.targetA.W),
        H: Math.max(1, sol.targetA.H - 1),
      };
      dimsB = {
        L: Math.max(1, sol.targetB.L),
        W: Math.max(1, sol.targetB.W - 1),
        H: Math.max(1, sol.targetB.H - 1),
      };
    }
  };

  const computeBuiltVolume = () => {
    const ct = getContract();
    if (ct.mode === 'single') return dimsA.L * dimsA.W * dimsA.H;
    return dimsA.L * dimsA.W * dimsA.H + dimsB.L * dimsB.W * dimsB.H;
  };

  const gameState: GameStateSnapshot = {
    screen: 'title',
    score: save.credits,
    lives: 3,
    player: { x: 0, y: 0, z: 0 },
    contractId: getContract().id,
    contractMode: getContract().mode,
    targetVolume: getContract().targetVolume,
    builtVolume: 4,
    credits: save.credits,
    craneBusy: false,
    dimsA: { ...dimsA },
    dimsB: { ...dimsB },
    splitMode,
  };

  const syncStateSnapshot = () => {
    const ct = getContract();
    gameState.screen = screen;
    gameState.score = save.credits;
    gameState.credits = save.credits;
    gameState.contractId = ct.id;
    gameState.contractMode = ct.mode;
    gameState.targetVolume = ct.targetVolume;
    gameState.builtVolume = computeBuiltVolume();
    gameState.craneBusy = scene.isCraneBusy();
    gameState.dimsA = { ...dimsA };
    gameState.dimsB = { ...dimsB };
    gameState.splitMode = splitMode;
  };

  const persist = () => {
    void saveState(SAVE_KEY, save);
  };

  const refreshView = (fx: 'none' | 'air_pocket' | 'overlap' | 'overflow' | 'exact' = 'none') => {
    const ct = getContract();
    const limits = getEffectiveLimits(ct, save.upgrades);
    scene.applyUpgradesVisual(save.upgrades);
    scene.syncHold(ct, limits, dimsA, dimsB, splitMode, fx);
    hud.updateHud(ct, save, dimsA, dimsB, splitMode);
    syncStateSnapshot();
  };

  const startGame = () => {
    unlockAudioOnce();
    if (screen !== 'playing') {
      screen = 'playing';
      scene.setTitleMode(false);
      hud.showGameplay();
      audio.playSfx('click');
      refreshView();
    }
  };

  const selectContract = (index: number) => {
    if (scene.isCraneBusy()) return;
    unlockAudioOnce();
    save.currentContractIdx = Math.max(0, Math.min(CONTRACTS.length - 1, index));
    resetContractInputs();
    hud.hideFeedback();
    hud.renderContractOptions(save);
    audio.playSfx('click');
    refreshView();
    persist();
  };

  const changeDim = (which: 'A' | 'B', axis: 'L' | 'W' | 'H', value: number) => {
    if (scene.isCraneBusy()) return;
    unlockAudioOnce();
    const ct = getContract();
    const limits = getEffectiveLimits(ct, save.upgrades);
    const maxMap = { L: limits.maxL, W: limits.maxW, H: limits.maxH };
    const clamped = Math.max(1, Math.min(maxMap[axis], Math.round(value)));
    const target = which === 'A' ? dimsA : dimsB;
    const prev = target[axis];
    if (prev === clamped) return;
    target[axis] = clamped;

    if (axis === 'H') {
      audio.playSfx(clamped > prev ? 'up' : 'down', { jitter: 0.04 });
    } else {
      audio.playSfx('snap', { jitter: 0.05 });
    }
    hud.hideFeedback();
    refreshView('none');
  };

  const changeSplit = (mode: CompositeSplit) => {
    if (scene.isCraneBusy()) return;
    unlockAudioOnce();
    const ct = getContract();
    if (ct.composite?.stepped) return;
    splitMode = mode;
    audio.playSfx('click');
    hud.hideFeedback();
    refreshView('none');
  };

  const submitCargo = () => {
    if (screen !== 'playing' || scene.isCraneBusy()) return;
    unlockAudioOnce();
    const ct = getContract();
    const result = validateContract(ct, dimsA, dimsB, splitMode);
    attemptsOnContract += 1;

    hud.setCraneBusy(true);
    hud.hideFeedback();
    syncStateSnapshot();

    scene.playCraneLoad(result, {
      onCraneStart: () => {
        audio.playSfx('crane', { volume: 0.55 });
      },
      onImpact: (res) => {
        hud.showFeedback(res);
        if (res.status === 'exact') {
          audio.playSfx('lock');
        } else {
          audio.playSfx('error');
        }
      },
      onComplete: (res) => {
        hud.setCraneBusy(false);
        syncStateSnapshot();
        if (res.status === 'exact') {
          audio.playSfx('complete');
          const stars = attemptsOnContract <= 1 ? 3 : attemptsOnContract === 2 ? 2 : 1;
          const prevStars = save.completedContracts[ct.id] || 0;
          save.completedContracts[ct.id] = Math.max(prevStars, stars);

          const mult = getPayoutMultiplier(save.upgrades);
          const earned = Math.round(ct.rewardCredits * mult * (prevStars > 0 ? 0.5 : 1.0));
          save.credits += earned;

          hud.renderContractOptions(save);
          hud.updateHud(ct, save, dimsA, dimsB, splitMode);
          syncStateSnapshot();
          persist();

          const hasNext = save.currentContractIdx < CONTRACTS.length - 1;
          hud.showContractComplete(ct, res, earned, stars, hasNext);
        }
      },
    });
  };

  const buyUpgrade = (key: keyof UpgradeState) => {
    unlockAudioOnce();
    const def = UPGRADE_DEFS.find((u) => u.key === key);
    if (!def) return;
    const tier = save.upgrades[key];
    if (tier >= def.maxTier) return;
    const cost = def.costs[tier];
    if (save.credits < cost) return;

    save.credits -= cost;
    save.upgrades[key] = tier + 1;
    audio.playSfx('upgrade');
    refreshView();
    persist();
  };

  const scene = new ShipyardScene(canvas, (gx, gz) => {
    if (screen !== 'playing' || scene.isCraneBusy()) return;
    const ct = getContract();
    if (ct.mode === 'single') {
      unlockAudioOnce();
      dimsA.L = gx;
      dimsA.W = gz;
      audio.playSfx('snap', { jitter: 0.05 });
      hud.hideFeedback();
      refreshView('none');
    }
  });

  const hud = new HudController({
    onStart: startGame,
    onSelectContract: selectContract,
    onChangeDim: changeDim,
    onChangeSplit: changeSplit,
    onSubmitCargo: submitCargo,
    onResetView: () => {
      unlockAudioOnce();
      audio.playSfx('click');
      scene.resetView();
    },
    onToggleMute: () => {
      audio.unlock();
      const nextMuted = !audio.isMuted();
      audio.setMuted(nextMuted);
      save.muted = nextMuted;
      hud.setMuted(nextMuted);
      if (!nextMuted && !bgmStarted) {
        bgmStarted = true;
        audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
      }
      persist();
    },
    onBuyUpgrade: buyUpgrade,
    onNextContract: () => {
      const nextIdx = (save.currentContractIdx + 1) % CONTRACTS.length;
      selectContract(nextIdx);
    },
  });

  hud.setMuted(save.muted);
  resetContractInputs();
  hud.renderContractOptions(save);

  // Load 3D GLB assets + warmup WebGL2 shaders + audio
  await Promise.all([scene.loadAssets(), audioLoadPromise]);
  refreshView();
  hud.setReady();

  // Auto-save on tab close / periodic
  registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12000 });

  // Resize listener
  const onResize = () => scene.resize();
  window.addEventListener('resize', onResize);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    const code = e.code;
    pressedKeys.add(code);
    if (screen === 'title' && (code === 'Enter' || code === 'Space')) {
      e.preventDefault();
      startGame();
      return;
    }
    if (screen !== 'playing') return;
    if (code === 'KeyR') {
      scene.resetView();
    } else if (code === 'Enter' || code === 'Space') {
      e.preventDefault();
      submitCargo();
    }
  });
  window.addEventListener('keyup', (e) => {
    pressedKeys.delete(e.code);
  });

  // Fixed-step simulation tick
  const stepSim = (dt: number) => {
    if (screen === 'playing') {
      if (pressedKeys.has('KeyQ') || pressedKeys.has('ArrowLeft')) {
        scene.orbitBy(1.35 * dt);
      }
      if (pressedKeys.has('KeyE') || pressedKeys.has('ArrowRight')) {
        scene.orbitBy(-1.35 * dt);
      }

      // Hardware gamepad polling
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const ax = pad.axes[0] || 0;
        if (Math.abs(ax) > 0.2) scene.orbitBy(-ax * 1.5 * dt);
        const submitPressed = Boolean(pad.buttons[0]?.pressed);
        if (submitPressed && !lastGamepadSubmit) submitCargo();
        lastGamepadSubmit = submitPressed;

        const resetPressed = Boolean(pad.buttons[3]?.pressed);
        if (resetPressed && !lastGamepadReset) scene.resetView();
        lastGamepadReset = resetPressed;
      }
    }

    scene.update(dt);
    hud.tick(dt);
    syncStateSnapshot();
  };

  // Expose deterministic window.game handle
  window.game = {
    state: gameState,
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) stepSim(dt);
      scene.render();
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    startGame,
    selectContract,
    setDims(L: number, W: number, H: number, which: 'A' | 'B' = 'A') {
      const limits = getEffectiveLimits(getContract(), save.upgrades);
      const target = which === 'A' ? dimsA : dimsB;
      target.L = Math.max(1, Math.min(limits.maxL, Math.round(L)));
      target.W = Math.max(1, Math.min(limits.maxW, Math.round(W)));
      target.H = Math.max(1, Math.min(limits.maxH, Math.round(H)));
      refreshView('none');
    },
    setSplitMode: changeSplit,
    submitCargo,
    resetView: () => scene.resetView(),
    toggleUpgrades: (open?: boolean) => hud.toggleUpgradesModal(open),
  };

  // Main render loop with THREE.Timer
  const timer = new THREE.Timer();
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.05);
    if (!paused) {
      stepSim(dt);
    }
    scene.render();
  };
  requestAnimationFrame(loop);
}

bootstrap().catch((err) => {
  console.error('Failed to boot Voxel Hull Architects:', err);
});
