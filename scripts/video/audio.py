"""Synthesizes the soundtrack: slow pad, sparse bells, soft air at the scene changes. Needs numpy and ffmpeg.
Usage: python3 audio.py music.wav"""
import json, subprocess, sys, wave
import numpy as np

SR, LEN, OUT = 48000, 75.0, sys.argv[1]
n = int(SR * LEN)
t = np.arange(n) / SR
rng = np.random.default_rng(7)
mix = np.zeros((2, n))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
smooth = lambda x: x * x * (3 - 2 * x)

# Pad: one chord per chapter (D major, open voicings), chords overlap by 3 seconds.
CHORDS = [(0, [38, 50, 57, 64, 66]), (8, [43, 50, 59, 62, 69]), (18, [35, 47, 57, 62, 66]), (27, [40, 52, 59, 62, 67]), (34.5, [43, 50, 57, 62, 66]),
          (44, [45, 52, 59, 62, 69]), (51.5, [35, 50, 57, 61, 66]), (59, [43, 50, 59, 64, 69]), (66.5, [38, 50, 57, 64, 66])]
for i, (a, notes) in enumerate(CHORDS):
    b = CHORDS[i + 1][0] if i + 1 < len(CHORDS) else LEN
    i0, i1 = max(0, int((a - 1.5) * SR)), min(n, int((b + 1.5) * SR))
    x = t[i0:i1]
    env = smooth(np.clip((x - a + 1.5) / 3, 0, 1)) * smooth(np.clip((b + 1.5 - x) / 3, 0, 1))
    for m in notes:
        for ch in (0, 1):
            for cents in (-5, 0, 6):
                f = hz(m) * 2 ** (cents / 1200) * (1 + 0.0004 * (ch * 2 - 1))
                breathe = 0.75 + 0.25 * np.sin(2 * np.pi * x * rng.uniform(0.05, 0.13) + rng.uniform(0, 6.3))
                for h, g in ((1, 1), (2, 0.28), (3, 0.13), (4, 0.05), (5, 0.025)):
                    if f * h < 4000:
                        mix[ch, i0:i1] += env * breathe * g * (45 / m) ** 1.4 * 0.05 * np.sin(2 * np.pi * f * h * x + rng.uniform(0, 6.3))

# Bells: a few notes from the same scale; the first ones mark the chapters.
def bell(at, m, gain, pan):
    i0 = int(at * SR); x = np.arange(min(n - i0, 5 * SR)) / SR
    s = sum(g * np.exp(-x * d) * np.sin(2 * np.pi * hz(m) * h * x) for h, g, d in ((1, 1, 1.1), (2.0, 0.4, 1.9), (3.01, 0.14, 3.4), (5.4, 0.05, 6)))
    s *= np.clip(x / 0.006, 0, 1) * gain
    mix[0, i0:i0 + len(x)] += s * (1 - pan); mix[1, i0:i0 + len(x)] += s * pan
for at, m in ((2.4, 78), (8.8, 74), (15.2, 81), (18.7, 74), (23.9, 78), (27.4, 76), (30.9, 81), (35, 74), (45.8, 83), (45.95, 78), (52, 76), (59, 74), (62.0, 81), (67.2, 78), (70.7, 86), (70.95, 81)):
    bell(at, m, 0.05, rng.uniform(0.3, 0.7))
for i in range(14):
    bell(21.6 + i * 0.09 if i < 10 else 40 + i * 1.7, [74, 76, 78, 81, 83, 86, 88, 90, 93, 95][i % 10], 0.017, 0.2 + 0.06 * (i % 10))
for at in (12.1, 12.8, 13.5, 14.75, 38.75, 61.45):  # finger taps
    bell(at, 69, 0.02, 0.6)

# Air: filtered noise swells at the scene changes.
spec = np.fft.rfft(rng.standard_normal((2, n))); f = np.fft.rfftfreq(n, 1 / SR)
air = np.fft.irfft(spec * np.exp(-((np.log(np.maximum(f, 1) / 700)) ** 2) / 0.9), n); air /= np.abs(air).max()
swell = sum(np.exp(-((t - c) / w) ** 2) for c, w in ((1.2, 1.3), (8.1, 0.7), (18.6, 0.5), (34.9, 0.6), (44.2, 0.6), (51.7, 0.6), (58.7, 0.6), (66.7, 0.7)))
mix += air * swell * 0.075

# Hall: convolution with decaying noise.
m = int(4 * SR); ir = rng.standard_normal((2, m)) * np.exp(-np.arange(m) / SR * 1.7) * np.clip(np.arange(m) / (0.02 * SR), 0, 1)
size = 1 << int(np.ceil(np.log2(n + m)))
irf = np.fft.rfft(ir, size); fr = np.fft.rfftfreq(size, 1 / SR); irf *= 1 / (1 + (fr / 3000) ** 2)
wet = np.fft.irfft(np.fft.rfft(mix, size) * irf, size)[:, :n]; wet *= np.sqrt((mix ** 2).mean() / (wet ** 2).mean())
mix = 0.62 * mix + 0.5 * wet
mix *= smooth(np.clip(t / 2.5, 0, 1)) * smooth(np.clip((LEN - 0.1 - t) / 4, 0, 1))

def save(x):
    with wave.open(OUT, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1).T * 32767).astype('<i2').tobytes())
def loudness():
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', OUT, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(r[r.rindex('{'):r.rindex('}') + 1]); return float(j['input_i']), float(j['input_tp'])
save(mix / np.abs(mix).max() * 0.5)
lufs, _ = loudness()
mix = mix / np.abs(mix).max() * 0.5 * 10 ** ((-20 - lufs) / 20)
save(mix); lufs, peak = loudness()
print(f'{lufs} LUFS, true peak {peak} dBTP'); assert abs(lufs + 20) < 0.5 and peak < -1
