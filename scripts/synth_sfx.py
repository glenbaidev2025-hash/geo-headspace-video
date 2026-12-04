#!/usr/bin/env python3
"""Synthesize the style-bible sound effects (pop / whoosh / chime / thud / pluck) into public/sfx/.

Usage:
  python3 scripts/synth_sfx.py

Procedural (numpy only), so no licensing questions. 44.1 kHz mono 16-bit WAV.
"""
import wave
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "sfx"


def save(name: str, x: np.ndarray, peak: float = 0.8) -> None:
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t(dur: float) -> np.ndarray:
    return np.arange(int(SR * dur)) / SR


def fade(x: np.ndarray, a: float = 0.004) -> np.ndarray:
    n = int(SR * a)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def pop() -> np.ndarray:
    tt = t(0.14)
    f = 900 * np.exp(-tt * 30) + 300  # quick downward chirp
    ph = 2 * np.pi * np.cumsum(f) / SR
    return fade(np.sin(ph) * np.exp(-tt * 38))


def whoosh() -> np.ndarray:
    tt = t(0.5)
    rng = np.random.default_rng(1)
    n = rng.standard_normal(len(tt))
    # moving band-pass: one-pole low-pass with sweeping cutoff, minus a slower one
    out = np.zeros_like(n)
    lo = hi = 0.0
    for i, v in enumerate(n):
        k = 0.02 + 0.25 * np.sin(np.pi * i / len(n))
        lo += k * (v - lo)
        hi += 0.01 * (lo - hi)
        out[i] = lo - hi
    env = np.sin(np.pi * tt / tt[-1]) ** 2
    return fade(out * env)


def chime() -> np.ndarray:
    tt = t(1.4)
    x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, a, d in [(1568, 1, 3.2), (2349, 0.5, 4.5), (3136, 0.3, 6), (4186, 0.15, 8)])
    return fade(x)


def thud() -> np.ndarray:
    tt = t(0.45)
    f = 120 * np.exp(-tt * 8) + 45
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
    rng = np.random.default_rng(2)
    click = rng.standard_normal(len(tt)) * np.exp(-tt * 60) * 0.4
    return fade(body + click)


def pluck() -> np.ndarray:
    tt = t(0.6)
    f = 784
    x = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt * 20)) * np.exp(-tt * 9)
    return fade(x)


if __name__ == "__main__":
    for name, fn in [("pop", pop), ("whoosh", whoosh), ("chime", chime), ("thud", thud), ("pluck", pluck)]:
        save(name, fn())
        print("wrote", OUT / f"{name}.wav")
