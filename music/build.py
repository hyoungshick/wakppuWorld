import os, sys, json, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import score
from engine import render, master, SR, SPB

OUT = '/home/claude/music/out'; import os; os.makedirs(OUT, exist_ok=True)
PAD = int(0.3 * SR)
# name -> (function, loop?, rms target)
TRACKS = {'bgm_w1': (score.w1, True, -19), 'bgm_w2': (score.w2, True, -19), 'bgm_w3': (score.w3, True, -20),
          'bgm_w4': (score.w4, True, -19), 'bgm_w5': (score.w5, True, -19), 'bgm_boss': (score.boss, True, -18),
          'bgm_final': (score.final, True, -18), 'bgm_title': (score.title, True, -21),
          'bgm_ending': (score.ending, False, -20), 'bgm_true': (score.trueend, False, -19), 'bgm_credits': (score.credits, False, -18.5), 'sting_clear': (score.clear, False, -19), 'sting_name': (score.name, False, -21),
          'bgm_dash': (score.dash, True, -18), 'bgm_bubble': (score.bubble, True, -18), 'bgm_samba': (score.samba, True, -18), 'bgm_march': (score.march, True, -18), 'bgm_chase': (score.chase, True, -18),
          'bgm_boss2': (score.boss2, True, -17.5), 'bgm_boss3': (score.boss3, True, -17.5), 'bgm_boss4': (score.boss4, True, -17.5),
          'bgm_pop': (score.pop, True, -18), 'bgm_jazz': (score.jazz, True, -19), 'bgm_chip': (score.chip, True, -20), 'sting_clear2': (score.clear2, False, -17), 'sting_clear3': (score.clear3, False, -16)}
which = sys.argv[1:] or list(TRACKS)
info = {}
for nm in which:
    fn, loop, tgt = TRACKS[nm]
    S = fn()
    if loop:
        y = render(S, out_loop=True)
        y = master(y, tgt)
        L = len(y)
        z = np.concatenate([y[-PAD:], y, y[:PAD]])
        info[nm] = dict(loopStart=PAD / SR, loopEnd=(PAD + L) / SR, bars=S.beats // 4)
    else:
        y = render(S, out_loop=False, tail=6.0)
        # trim trailing silence
        a = np.abs(y).max(1); idx = np.where(a > 1e-3)[0]; y = y[: idx[-1] + int(0.3 * SR)]
        y = master(y, tgt)
        fade = int(0.25 * SR); y[-fade:] *= np.linspace(1, 0, fade)[:, None]
        z = y; info[nm] = dict(len=len(z) / SR)
    sf.write(f'{OUT}/{nm}.wav', z, SR)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{OUT}/{nm}.wav', '-c:a', 'libmp3lame', '-b:a', '160k', f'{OUT}/{nm}.mp3'], check=True)
    print(nm, info[nm], 'peak', float(np.abs(z).max()), 'rms', float(20 * np.log10(np.sqrt((z ** 2).mean()))))
json.dump(info, open(f'{OUT}/info_{"_".join(which) if len(which) < 4 else "all"}.json', 'w'), indent=1)
