#!/usr/bin/env python3
"""Generate crisp layered architectural/maritime SFX WAVs for Voxel Hull Architects."""
import os
import wave
import numpy as np

OUT_DIR = "/workspace/assets/audio"
os.makedirs(OUT_DIR, exist_ok=True)
SR = 44100


def save_wav(name: str, samples: np.ndarray) -> None:
    samples = np.clip(samples, -0.98, 0.98)
    pcm = (samples * 32767.0).astype(np.int16)
    path = os.path.join(OUT_DIR, name)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def env_ad(t: np.ndarray, attack: float, decay: float) -> np.ndarray:
    a = np.clip(t / max(attack, 1e-5), 0.0, 1.0)
    d = np.exp(-np.maximum(t - attack, 0.0) / max(decay, 1e-5))
    return a * d


def make_voxel_snap() -> np.ndarray:
    dur = 0.11
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Tactile magnetic blueprint click + soft harmonic ping
    f1 = 520 + 280 * np.exp(-t / 0.015)
    sig = 0.45 * np.sin(2 * np.pi * f1 * t) * env_ad(t, 0.002, 0.025)
    sig += 0.25 * np.sin(2 * np.pi * 1046.5 * t) * env_ad(t, 0.003, 0.03)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, len(t)) * env_ad(t, 0.001, 0.008) * 0.12
    return sig + noise


def make_extrude(up: bool) -> np.ndarray:
    dur = 0.16
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f_start = 440.0 if up else 660.0
    f_end = 740.0 if up else 390.0
    freq = f_start + (f_end - f_start) * (1 - np.exp(-t / 0.06))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sig = 0.4 * np.sin(phase) * env_ad(t, 0.005, 0.055)
    sig += 0.22 * np.sin(phase * 1.5) * env_ad(t, 0.008, 0.04)
    return sig


def make_crane_move() -> np.ndarray:
    dur = 0.75
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Smooth electric servo whir + gentle mechanical hum
    fade = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    freq = 145.0 + 35.0 * np.sin(2 * np.pi * 1.8 * t)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sig = 0.22 * np.sin(phase) + 0.12 * np.sin(phase * 2.0) + 0.06 * np.sin(phase * 3.0)
    # Subtle cable ratchet texture
    ratchet = 0.05 * np.sin(2 * np.pi * 24.0 * t) * np.sin(2 * np.pi * 620.0 * t)
    return (sig + ratchet) * fade


def make_lock_in() -> np.ndarray:
    dur = 0.38
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Deep metallic container seat thud + bright blueprint lock chime
    thud_f = 130.0 * np.exp(-t / 0.04) + 52.0
    thud = 0.55 * np.sin(2 * np.pi * np.cumsum(thud_f) / SR) * env_ad(t, 0.002, 0.07)
    chime = (
        0.26 * np.sin(2 * np.pi * 587.33 * t)
        + 0.20 * np.sin(2 * np.pi * 880.0 * t)
        + 0.14 * np.sin(2 * np.pi * 1174.66 * t)
    ) * env_ad(np.maximum(t - 0.03, 0), 0.006, 0.14) * (t >= 0.03)
    return thud + chime


def make_contract_complete() -> np.ndarray:
    dur = 1.15
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Uplifting C-major9 architectural chime arpeggio
    notes = [(0.00, 523.25), (0.09, 659.25), (0.18, 783.99), (0.28, 1046.50), (0.38, 1174.66)]
    sig = np.zeros_like(t)
    for start, freq in notes:
        mask = t >= start
        dt = np.maximum(t - start, 0.0)
        e = env_ad(dt, 0.008, 0.38) * mask
        sig += (0.24 * np.sin(2 * np.pi * freq * dt) + 0.09 * np.sin(4 * np.pi * freq * dt)) * e
    # Warm maritime horn pad underneath
    pad_e = env_ad(t, 0.06, 0.55)
    sig += 0.12 * np.sin(2 * np.pi * 261.63 * t) * pad_e
    return sig * 0.9


def make_error_overflow() -> np.ndarray:
    dur = 0.55
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Two-tone shipyard warning buzz + metallic clatter
    b1 = ((t >= 0.0) & (t < 0.18)).astype(float)
    b2 = ((t >= 0.21) & (t < 0.48)).astype(float)
    f1 = 235.0
    f2 = 175.0
    s1 = (0.32 * np.sin(2 * np.pi * f1 * t) + 0.16 * np.sin(2 * np.pi * f1 * 2.02 * t)) * b1 * env_ad(t, 0.005, 0.12)
    dt2 = np.maximum(t - 0.21, 0.0)
    s2 = (0.35 * np.sin(2 * np.pi * f2 * dt2) + 0.18 * np.sin(2 * np.pi * f2 * 1.98 * dt2)) * b2 * env_ad(dt2, 0.005, 0.20)
    rng = np.random.default_rng(99)
    clatter = rng.normal(0, 1, len(t)) * env_ad(t, 0.003, 0.05) * 0.12
    return s1 + s2 + clatter


def make_upgrade() -> np.ndarray:
    dur = 0.65
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    notes = [(0.0, 440.0), (0.08, 554.37), (0.16, 659.25), (0.25, 880.0)]
    sig = np.zeros_like(t)
    for start, freq in notes:
        mask = t >= start
        dt = np.maximum(t - start, 0.0)
        sig += 0.25 * np.sin(2 * np.pi * freq * dt) * env_ad(dt, 0.005, 0.22) * mask
    return sig


def make_ui_click() -> np.ndarray:
    dur = 0.06
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    return 0.32 * np.sin(2 * np.pi * 880.0 * t) * env_ad(t, 0.001, 0.015)


if __name__ == "__main__":
    save_wav("sfx_voxel_snap.wav", make_voxel_snap())
    save_wav("sfx_extrude_up.wav", make_extrude(True))
    save_wav("sfx_extrude_down.wav", make_extrude(False))
    save_wav("sfx_crane_move.wav", make_crane_move())
    save_wav("sfx_lock_in.wav", make_lock_in())
    save_wav("sfx_contract_complete.wav", make_contract_complete())
    save_wav("sfx_error_overflow.wav", make_error_overflow())
    save_wav("sfx_upgrade.wav", make_upgrade())
    save_wav("sfx_ui_click.wav", make_ui_click())
    print("Generated 9 SFX WAV files in", OUT_DIR)
