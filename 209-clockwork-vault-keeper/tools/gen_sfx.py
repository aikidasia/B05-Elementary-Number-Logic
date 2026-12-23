import numpy as np
import wave
import os

os.makedirs('/workspace/assets/audio', exist_ok=True)
SR = 44100

def save_wav(path, samples):
    samples = np.clip(samples, -1.0, 1.0)
    int_data = (samples * 32767.0).astype(np.int16)
    with wave.open(path, 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(int_data.tobytes())

def env_exp(t, tau):
    return np.exp(-t / tau)

# 1. Brass gear click (crisp metallic mechanical click)
def gen_click():
    dur = 0.09
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        0.55 * np.sin(2 * np.pi * 1650 * t) * env_exp(t, 0.012) +
        0.35 * np.sin(2 * np.pi * 3120 * t) * env_exp(t, 0.008) +
        0.25 * np.sin(2 * np.pi * 480 * t) * env_exp(t, 0.018) +
        0.20 * np.random.uniform(-1, 1, len(t)) * env_exp(t, 0.006)
    )
    save_wav('/workspace/assets/audio/sfx_click.wav', sig * 0.7)

# 2. Place block (warm wood thud + gentle brass/crystal ping)
def gen_place():
    dur = 0.16
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    thud = 0.55 * np.sin(2 * np.pi * (210 * np.exp(-t * 14) + 85) * t) * env_exp(t, 0.028)
    ping = 0.30 * np.sin(2 * np.pi * 1180 * t) * env_exp(t, 0.045)
    over = 0.15 * np.sin(2 * np.pi * 2360 * t) * env_exp(t, 0.03)
    save_wav('/workspace/assets/audio/sfx_place.wav', (thud + ping + over) * 0.75)

# 3. Bundle 10 -> 1 (ascending gear ratchet clicks + glowing turquoise chord)
def gen_bundle():
    dur = 0.52
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = np.zeros_like(t)
    # 4 quick mechanical ratchet clicks
    for i in range(4):
        start = int(i * 0.045 * SR)
        clen = int(0.03 * SR)
        ct = np.linspace(0, 0.03, clen, endpoint=False)
        freq = 900 + i * 260
        click = (0.45 * np.sin(2 * np.pi * freq * ct) + 0.25 * np.sin(2 * np.pi * freq * 1.9 * ct)) * env_exp(ct, 0.007)
        sig[start:start+clen] += click
    # Resonant C-major-7 crystal + brass chime at t=0.18
    cstart = int(0.18 * SR)
    ct = np.linspace(0, dur - 0.18, len(t) - cstart, endpoint=False)
    chord = (
        0.35 * np.sin(2 * np.pi * 523.25 * ct) +
        0.28 * np.sin(2 * np.pi * 659.25 * ct) +
        0.25 * np.sin(2 * np.pi * 783.99 * ct) +
        0.22 * np.sin(2 * np.pi * 1046.50 * ct)
    ) * (1 - np.exp(-ct * 60)) * env_exp(ct, 0.14)
    sig[cstart:] += chord
    save_wav('/workspace/assets/audio/sfx_bundle.wav', sig * 0.72)

# 4. Break apart 1 -> 10 (crisp brass snap + cascading descending crystal taps)
def gen_break():
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = np.zeros_like(t)
    # Initial snap
    snap = (0.5 * np.random.uniform(-1, 1, int(0.025 * SR)) + 0.4 * np.sin(2 * np.pi * 1400 * np.linspace(0, 0.025, int(0.025 * SR)))) * env_exp(np.linspace(0, 0.025, int(0.025 * SR)), 0.005)
    sig[:len(snap)] += snap
    # 5 cascading taps
    freqs = [1100, 980, 880, 760, 680]
    for i, f in enumerate(freqs):
        st = int((0.04 + i * 0.055) * SR)
        cl = int(0.09 * SR)
        ct = np.linspace(0, 0.09, cl, endpoint=False)
        tap = (0.35 * np.sin(2 * np.pi * f * ct) + 0.15 * np.sin(2 * np.pi * f * 2.02 * ct)) * env_exp(ct, 0.022)
        if st + cl <= len(sig):
            sig[st:st+cl] += tap
    save_wav('/workspace/assets/audio/sfx_break.wav', sig * 0.75)

# 5. Steam vent hiss (filtered pink-ish pressurized hiss)
def gen_steam():
    dur = 0.95
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.uniform(-1, 1, n)
    # Simple band-pass via moving differences + smoothing
    hp = np.diff(noise, prepend=0)
    kernel = np.ones(5) / 5.0
    bp = np.convolve(hp, kernel, mode='same')
    env = (1 - np.exp(-t * 25)) * np.exp(-t * 2.4)
    # Subtle metallic valve whistle
    whistle = 0.08 * np.sin(2 * np.pi * (1950 - 300 * t) * t) * env
    sig = bp * env * 1.4 + whistle
    save_wav('/workspace/assets/audio/sfx_steam.wav', sig * 0.65)

# 6. Mechanical spring assistant boing
def gen_boing():
    dur = 0.55
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 175 + 210 * np.exp(-t * 5.0) + 42 * np.sin(2 * np.pi * 16 * t) * np.exp(-t * 3.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sig = (0.65 * np.sin(phase) + 0.25 * np.sin(2 * phase) + 0.12 * np.sin(3 * phase)) * env_exp(t, 0.18)
    save_wav('/workspace/assets/audio/sfx_boing.wav', sig * 0.75)

# 7. Vault unlock (heavy tumbler clunks + warm triumphant brass/crystal fanfare)
def gen_unlock():
    dur = 1.25
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros_like(t)
    # Two heavy brass tumbler bolts
    for offset, bf in [(0.0, 140), (0.14, 175)]:
        st = int(offset * SR)
        cl = int(0.11 * SR)
        ct = np.linspace(0, 0.11, cl, endpoint=False)
        bolt = (0.6 * np.sin(2 * np.pi * bf * ct) + 0.3 * np.sin(2 * np.pi * bf * 3.1 * ct)) * env_exp(ct, 0.022)
        sig[st:st+cl] += bolt
    # Triumphant arpeggio chord (C5, E5, G5, C6)
    notes = [(0.24, 523.25), (0.36, 659.25), (0.48, 783.99), (0.60, 1046.50)]
    for offset, nf in notes:
        st = int(offset * SR)
        ct = np.linspace(0, dur - offset, n - st, endpoint=False)
        tone = (
            0.35 * np.sin(2 * np.pi * nf * ct) +
            0.20 * np.sin(2 * np.pi * nf * 2.0 * ct) * env_exp(ct, 0.18) +
            0.10 * np.sin(2 * np.pi * nf * 3.0 * ct) * env_exp(ct, 0.10)
        ) * (1 - np.exp(-ct * 80)) * env_exp(ct, 0.32)
        sig[st:] += tone
    save_wav('/workspace/assets/audio/sfx_unlock.wav', sig * 0.65)

# 8. Brass cog fireworks (sparkling metallic pops and clinks)
def gen_fireworks():
    dur = 0.85
    n = int(SR * dur)
    sig = np.zeros(n)
    rng = np.random.default_rng(42)
    for i in range(12):
        st = int(rng.uniform(0.0, 0.55) * SR)
        cl = int(0.12 * SR)
        ct = np.linspace(0, 0.12, cl, endpoint=False)
        f = rng.uniform(1400, 3400)
        clink = (0.35 * np.sin(2 * np.pi * f * ct) + 0.20 * np.sin(2 * np.pi * f * 1.47 * ct)) * env_exp(ct, 0.025)
        if st + cl <= n:
            sig[st:st+cl] += clink
    save_wav('/workspace/assets/audio/sfx_fireworks.wav', sig * 0.65)

gen_click()
gen_place()
gen_bundle()
gen_break()
gen_steam()
gen_boing()
gen_unlock()
gen_fireworks()
print("ALL SFX GENERATED SUCCESSFULLY")
