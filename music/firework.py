"""Firework sounds for the ending, stereo with an outdoor echo.
A shell is built from what one hears on a riverbank: the crack that reaches the ear first, the chest-deep boom, air tearing open, the echo off the far hills, and for some shells a shower of crackling stars.
The boom is GlobeRun's: its podium firework sample (lowboom_0, Kenney, CC0) and its life_boom recipe (src/05ze_city_life.js) lie under the layers added here.
fx_fwbig: large shells   fx_firework: ordinary   fx_fwfar: distant   fx_fwstar: crackling stars   fx_fwrise: a shell going up"""
import numpy as np, soundfile as sf, subprocess, os, math
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; T = 2 * np.pi; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'audio')
def bp(x, lo, hi, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    return sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x) if hi else x
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{HERE}/samples/globerun_lowboom_0.mp3', '-ar', str(SR), '-ac', '1', '/tmp/lb.wav'], check=True); LOW, _ = sf.read('/tmp/lb.wav')
def pitched(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def put(y, x, at=0, g=1.0):
    i = int(at * SR); n = min(len(x), len(y) - i)
    if n > 0: y[i:i + n] += x[:n] * g
def life_boom(R, n):   # GlobeRun's recipe
    t = np.arange(n) / SR; z = R.uniform(-1, 1, n); lp = np.empty(n); q = 0; k = 0.02 + 0.16 * np.exp(-t * 9)
    for i in range(n): q += (z[i] - q) * k[i]; lp[i] = q
    return lp * 3.1 * np.minimum(1, t / .004) * np.exp(-t / .3) + np.sin(T * (62 - 14 * t) * t) * .6 * np.minimum(1, t / .003) * np.exp(-t / .2)
def boom(R, size, sec):
    n = int(sec * SR); t = np.arange(n) / SR; y = np.zeros(n)
    put(y, R.normal(0, 1, 260) * np.exp(-np.arange(260) / 45), 0, 0.7)                                     # crack
    put(y, bp(R.normal(0, 1, n), 700, 7000) * np.exp(-t / (0.05 + 0.03 * size)), 0, 0.8)                     # snap of the shell
    body = bp(R.normal(0, 1, n), 90, 1500) * np.exp(-t / (0.17 + 0.13 * size)); put(y, body, 0.002, 1.9)       # boom that a phone speaker can still carry
    air = bp(R.normal(0, 1, n), 250, 3800) * np.minimum(1, t / 0.05) * np.exp(-t / (0.45 + 0.35 * size)); put(y, air, 0.02, 0.42)   # air rolling away
    ph = np.cumsum(38 + 85 * np.exp(-t / 0.06)) / SR * T; put(y, np.sin(ph) * np.exp(-t / (0.18 + 0.1 * size)), 0, 0.5)           # the chest
    put(y, life_boom(R, n), 0, 0.4); lo = pitched(LOW, 1.9 - 0.7 * size); put(y, lo / np.abs(lo).max(), 0, 0.4)
    return np.tanh(y * 1.5) * 0.85
def stars(R, sec, dens, start=0.0):   # hundreds of tiny pops, thick at first and thinning out
    n = int(sec * SR); y = np.zeros((n, 2)); k = int(dens * sec)
    for at in start + (sec - start - 0.05) * R.beta(1.5, 2.6, k):
        m = int(R.uniform(60, 420)); q = R.normal(0, 1, m) * np.exp(-np.arange(m) / (m / 5)); q = np.diff(q, prepend=0); g = R.uniform(0.15, 1) ** 2 * (1 - at / sec) ** 0.5; pan = R.uniform(0.1, 0.9); i = int(at * SR)
        e = min(m, n - i); y[i:i + e, 0] += q[:e] * g * math.sqrt(1 - pan); y[i:i + e, 1] += q[:e] * g * math.sqrt(pan)
    return np.stack([bp(y[:, c], 1500, 11000) for c in (0, 1)], 1)
def outdoors(R, y, wet, far=0.0):   # stereo, slaps off the hills, soft open-air tail
    n = len(y); out = np.stack([y, y], 1) if y.ndim == 1 else y.copy(); src = out.mean(1); k = int(1.3 * SR); tt = np.arange(k) / SR
    for c in (0, 1):
        ir = bp(R.normal(0, 1, k), 120, 2600) * np.exp(-tt / 0.32) * np.minimum(1, tt / 0.03); ir /= np.sqrt((ir ** 2).sum()); out[:, c] += fftconvolve(src, ir)[:n] * wet
        for d, g in ((0.19 + 0.03 * c, 0.2), (0.41 - 0.04 * c, 0.13), (0.72 + 0.05 * c, 0.08)): e = np.zeros(n); put(e, bp(src, 80, 1300), d, g); out[:, c] += e * (1 + wet)
    if far: out = np.stack([bp(out[:, c], 0, far) for c in (0, 1)], 1)
    return out
def rise(R, sec=0.78):
    n = int(sec * SR); u = np.arange(n) / n; ph = np.cumsum(700 + 1900 * u ** 0.8 + 45 * np.sin(u * 70)) / SR * T
    y = (np.sin(ph) * 0.35 + np.sin(ph * 2) * 0.08 + bp(R.normal(0, 1, n), 1200, 6000) * 0.35) * np.sin(np.pi * u ** 0.75) ** 1.3; put(y, bp(R.normal(0, 1, 5000), 60, 500) * np.exp(-np.arange(5000) / 1100), 0, 0.9)   # the mortar's thump
    return outdoors(R, y, 0.35)
def save(name, y, peak=0.95):
    y = y / np.abs(y).max() * peak; m = int(0.12 * SR); y[-m:] *= np.linspace(1, 0, m)[:, None]; sf.write(f'/tmp/{name}.wav', y, SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/tmp/{name}.wav', '-c:a', 'libmp3lame', '-b:a', '128k', f'{OUT}/{name}.mp3'], check=True)
for i in range(3): R = np.random.default_rng(100 + i); save(f'fx_firework_{i+1}', outdoors(R, boom(R, 0.45 + 0.1 * i, 2.2), 0.4))
for i in range(2): R = np.random.default_rng(200 + i); save(f'fx_fwbig_{i+1}', outdoors(R, boom(R, 1.0, 3.2), 0.55))
for i in range(2): R = np.random.default_rng(300 + i); save(f'fx_fwfar_{i+1}', outdoors(R, boom(R, 0.7, 2.6), 1.1, far=900))
for i in range(3): R = np.random.default_rng(400 + i); save(f'fx_fwstar_{i+1}', outdoors(R, stars(R, 2.4, 260), 0.25))
for i in range(2): save(f'fx_fwrise_{i+1}', rise(np.random.default_rng(500 + i)))
