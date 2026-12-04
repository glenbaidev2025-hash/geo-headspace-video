#!/usr/bin/env python3
"""Procedural score for zh01-life-sometimes-hard (≈104 BPM, minimal healing marimba + pads).

Sections follow the scene windows (seconds from video start, incl. the 0.5 s lead-in):
  A 0.00–3.12  light marimba (pessimist vs optimist)
  B 3.12–6.55  low drone, sparse low notes (end of the world, tension)
  C 6.55–8.99  rising arpeggio (planting lotuses, the turn)
  D 8.99–end   warm pad + slow melody, resolves on the last line

Usage: python3 scripts/music_zh01.py [slug]   -> public/audio/<slug>/music.wav (default zh01-life-sometimes-hard)
Works for any language version of this video: sections follow that version's timeline.
"""
import json
import wave
from pathlib import Path

import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
import sys
SLUG = sys.argv[1] if len(sys.argv) > 1 else "zh01-life-sometimes-hard"
tl = json.loads((ROOT / "public" / "audio" / SLUG / "timeline.json").read_text())
LEAD, TAIL = 0.5, 1.5
TOTAL = LEAD + tl["total_s"] + TAIL
seg = {s["id"]: LEAD + s["start_s"] for s in tl["segments"]}
B0, C0, D0 = seg["S02"], seg["S03"], seg["S04"]
BEAT = 60 / 104
E8 = BEAT / 2

N = int(SR * TOTAL)
out = np.zeros(N)


def hz(note: str) -> float:
    names = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    n = names[note[0]] + (1 if "#" in note else 0)
    octave = int(note[-1])
    return 440 * 2 ** ((n + 12 * (octave + 1) - 69) / 12)


def add(at: float, x: np.ndarray, gain: float = 1.0) -> None:
    i = int(at * SR)
    if i >= N:
        return
    x = x[: N - i]
    out[i : i + len(x)] += x * gain


def marimba(note: str, dur: float = 0.9, decay: float = 6.0) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    f = hz(note)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 25)
    env = np.exp(-t * decay) * np.minimum(1, t / 0.003)
    return x * env


def pad(notes: list, dur: float, attack: float = 0.6, release: float = 0.8) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    x = sum(np.sin(2 * np.pi * hz(n) * t) + 0.25 * np.sin(2 * np.pi * 2 * hz(n) * t + 0.3) for n in notes) / len(notes)
    env = np.minimum(1, t / attack) * np.minimum(1, (dur - t) / release)
    trem = 1 + 0.08 * np.sin(2 * np.pi * 0.7 * t)
    return x * np.clip(env, 0, 1) * trem


# A: light pentatonic eighths + soft bass on beats
pat = ["C5", "E5", "G5", "A5", "G5", "E5", "D5", "E5"]
t0, i = 0.0, 0
while t0 < B0 - 0.05:
    add(t0, marimba(pat[i % len(pat)], 0.6, 8), 0.35)
    if i % 2 == 0:
        add(t0, marimba("C3" if (i // 8) % 2 == 0 else "A2", 0.9, 4), 0.35)
    t0 += E8
    i += 1

# B: drone (A minor), low notes every two beats
add(B0, pad(["A2", "E3"], C0 - B0 + 0.4, attack=0.8, release=0.5), 0.5)
low = ["A3", "E3", "C4", "B3", "A3", "E3"]
k = 0
while B0 + k * BEAT < C0 - 0.2:
    add(B0 + k * BEAT, marimba(low[k % len(low)], 1.2, 3.5), 0.28)
    k += 1

# C: rising arpeggio F -> G -> C
arp = ["F4", "A4", "C5", "F5", "G4", "B4", "D5", "G5", "C5", "E5", "G5", "C6"]
step = (D0 - C0) / len(arp)
for k, n in enumerate(arp):
    add(C0 + k * step, marimba(n, 0.8, 6), 0.32 + 0.02 * k)
add(C0, pad(["F3", "C4"], D0 - C0 + 0.3, attack=0.4, release=0.3), 0.25)

# D: warm pad + slow melody, final resolve
add(D0, pad(["C3", "E3", "G3", "C4"], TOTAL - D0, attack=0.5, release=1.6), 0.4)
mel = ["E5", "D5", "C5", "G4", "A4", "C5", "D5", "E5", "G5", "E5", "D5", "C5"]
k = 0
while D0 + k * BEAT < TOTAL - 1.8 - BEAT / 2:
    add(D0 + k * BEAT, marimba(mel[k % len(mel)], 1.2, 4), 0.3)
    k += 1
add(TOTAL - 1.8, marimba("C5", 1.8, 2.2), 0.3)
add(TOTAL - 1.8, marimba("E5", 1.8, 2.2), 0.22)
add(TOTAL - 1.8, marimba("G5", 1.8, 2.2), 0.2)

# fade out the very end, normalize
n = int(SR * 0.8)
out[-n:] *= np.linspace(1, 0, n)
out = out / np.max(np.abs(out)) * 0.7
dst = ROOT / "public" / "audio" / SLUG / "music.wav"
with wave.open(str(dst), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", dst, f"{TOTAL:.2f}s")
