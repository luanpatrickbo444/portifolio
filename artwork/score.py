import numpy as np, scipy.signal as sig
from scipy.io.wavfile import write

np.random.seed(47)
sr = 44100
dur = 28.5
n = int(sr * dur)
t = np.arange(n) / sr
mix = np.zeros((n, 2))


def add(pos, w, p=0):
    i = int(pos * sr)
    j = min(n - i, len(w))
    mix[i : i + j] += w[:j, None] * np.sqrt([1 - p, 1 + p])


def freq(m):
    return 2 ** ((m - 69) / 12) * 440


def note(pos, m, v, p):
    u = t[: 4 * sr]
    x = 2 * np.pi * freq(m) * u
    w = (
        np.sin(x + 0.88 * np.sin(x * 2) * np.exp(-u * 10))
        + 0.21 * np.sin(2.003 * x)
        + 0.16 * np.sin(0.998 * x)
        + 0.08 * np.sin(4.01 * x)
    )
    add(pos, v * w * np.exp(-u * 1.05) * (1 - np.exp(-u * 100)), p)


def pad(pos, m, v, p):
    u = t[: 5 * sr]
    x = 2 * np.pi * freq(m) * u
    w = np.sin(x) + 0.55 * np.sin(x * 0.996) + 0.32 * np.sin(2.003 * x) + 0.11 * np.sin(x * 3.008)
    add(pos, v * w * np.minimum(1, u * 1.9) * np.clip((5 - u) / 2, 0, 1), p)


prog = [
    [38, 45, 54, 61, 64, 69],
    [33, 45, 52, 59, 61, 69],
    [35, 42, 54, 57, 62, 66],
    [31, 43, 50, 57, 59, 66],
    [38, 45, 54, 61, 64, 69],
    [33, 45, 52, 59, 61, 69],
    [35, 42, 54, 57, 62, 66],
    [31, 43, 50, 57, 59, 66],
    [38, 45, 54, 61, 64, 69],
]
for j, b in enumerate(prog):
    start = j * 3
    for k, m in enumerate(b):
        pad(start, m, 0.074 if k == 0 else 0.029, 0.32 * (-1) ** k)
    for k, i in enumerate([2, 4, 5, 3, 4, 2, 5, 4]):
        if k in (3, 5, 7) and j < 2:
            continue
        note(
            start + k * 0.375 + 0.048,
            b[i] + (12 if k in [2, 6] else 0),
            (0.074 if k % 2 == 0 else 0.042),
            np.sin(k * 2) * 0.54,
        )
    for k in [0, 2, 3]:
        if j == 0 or j == 8 and k != 0:
            continue
        u = t[:sr]
        w = np.sin(2 * np.pi * (47 * u + 2.2 * (1 - np.exp(-30 * u)))) * np.exp(-u * 9)
        add(start + k * 0.75, w * (0.24 if k == 0 else 0.14))
for i, m in enumerate([78, 76, 73, 69, 71, 73, 74, 76, 78]):
    note(0.2 + i * 3, m, 0.076, 0.15)
for i in range(2):
    ir = np.random.randn(2 * sr) * np.exp(-t[: 2 * sr] * 3.8)
    ir[:1600] = 0
    ir /= np.linalg.norm(ir)
    mix[:, i] += sig.fftconvolve(mix[:, i], ir)[:n] * 0.37
    wind = sig.sosfilt(sig.butter(3, 980, fs=sr, output="sos"), np.random.randn(n))
    mix[:, i] += wind * (0.075 + np.sin(t * 3) * 0.028)
for e in [6, 13.5, 18.5, 21, 26.5]:
    u = t[: sr * 2]
    whoosh = sig.sosfilt(sig.butter(2, 350, fs=sr, output="sos"), np.random.randn(2 * sr))
    add(e - 1, whoosh * np.exp(-np.square((u - 0.93) * 3.5)) * 0.61)
for i in [13.6, 18.5]:
    u = t[: sr * 3]
    add(
        i,
        (np.sin(2 * np.pi * 98 * u) + 0.65 * np.sin(2 * np.pi * 147.2 * u))
        * np.minimum(1, u * 8)
        * np.exp(-u * 1.5)
        * 0.085,
    )
env = np.minimum(1, t * 2) * np.clip((dur - t) / 1.88, 0, 1)
write("score.wav", sr, (np.tanh(mix * 1.88) * env[:, None] * 30600).astype("int16"))
