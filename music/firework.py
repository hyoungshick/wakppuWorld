"""Firework sounds for the ending. fx_firework is GlobeRun's own firework (life_boom in src/05ze_city_life.js), the same recipe with three noise seeds. fx_fwrise is the whistle of a shell going up."""
import numpy as np, soundfile as sf, subprocess, os, math
SR = 44100; T = math.pi * 2; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
def noise(n, s):
    o = np.empty(n)
    for i in range(n): s = (s * 16807) % 2147483647; o[i] = s / 1073741823.5 - 1
    return o
def env(t, a, d): return min(1, t / a) * math.exp(-max(0, t - a) / d)
def boom(seed, sec=1.9):
    n = round(sec * SR); z = noise(n, seed); y = np.empty(n); lp = 0
    for i in range(n):
        t = i / SR; lp += (z[i] - lp) * (0.02 + 0.16 * math.exp(-t * 9))
        crackle = z[i] * 0.6 * math.exp(-(t - 0.28) * 2.2) if t > 0.28 and abs(z[i]) > 0.986 else 0
        y[i] = max(-1, min(1, lp * 3.1 * env(t, 0.004, 0.3) + math.sin(T * (62 - 14 * t) * t) * 0.6 * env(t, 0.003, 0.2) + crackle))
    y[-2000:] *= np.linspace(1, 0, 2000); return y
def rise(seed, sec=0.8):
    n = round(sec * SR); z = noise(n, seed); y = np.empty(n); ph = lp = 0
    for i in range(n):
        u = i / n; ph += (900 + 1300 * u + 25 * math.sin(u * 60)) / SR * T; lp += (z[i] - lp) * 0.3
        y[i] = (math.sin(ph) * 0.3 + lp * 0.35) * math.sin(math.pi * u ** 0.7) ** 1.5
    return y
for k, y in [(f'fx_firework_{i+1}', boom(s)) for i, s in enumerate((22222, 4711, 90210))] + [('fx_fwrise_1', rise(77))]:
    sf.write(f'/tmp/{k}.wav', y, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/tmp/{k}.wav', '-b:a', '96k', f'{OUT}/{k}.mp3'], check=True)
