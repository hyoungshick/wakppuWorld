# Small composition + rendering engine: notes in beats at 126 BPM, rendered with GeneralUser GS through fluidsynth.
import numpy as np, fluidsynth, random, math

SR = 44100
BPM = 126
SPB = SR * 60 // BPM          # 21000 samples per beat, exact
SF2 = '/home/claude/sf/GU.sf2'

NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n):
    n = n.strip(); p = NAMES[n[0]]; i = 1
    while i < len(n) and n[i] in '#b':
        p += 1 if n[i] == '#' else -1; i += 1
    return 12 * (int(n[i:]) + 1) + p

MODES = {'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'dorian': [0, 2, 3, 5, 7, 9, 10],
         'mixo': [0, 2, 4, 5, 7, 9, 10], 'lydian': [0, 2, 4, 6, 7, 9, 11]}

class Key:
    def __init__(s, root, mode='major'):
        s.root = midi(root + '4') % 12; s.mode = mode; s.sc = MODES[mode]
    def deg(s, d, octave=4):   # scale degree (0-based, may exceed 6) -> midi
        o, i = divmod(d, 7)
        return 12 * (octave + 1 + o) + s.root + s.sc[i]
    def chord(s, d, seven=False, raise3=False, nine=False):
        ds = [d, d + 2, d + 4] + ([d + 6] if seven else []) + ([d + 8] if nine else [])
        pcs = [(s.deg(x, 0)) % 12 for x in ds]
        if raise3: pcs[1] = (pcs[1] + 1) % 12
        return pcs

FMAJ = Key('F', 'major')
def to_key(m, key, src=FMAJ):
    """Map a note written in F major into another key/mode, keeping its scale degree (chromatic notes move with it)."""
    rel = m - (12 * 5 + src.root)      # relative to F4.. any
    o, r = divmod(rel, 12)
    # find degree
    best = min(range(7), key=lambda i: abs(src.sc[i] - r)); acc = r - src.sc[best]
    return 12 * 5 + key.root + 12 * o + key.sc[best] + acc

def parse(mel, start=0.0):
    """'A4:1 C5:1 | F5:2 r:2' -> [(beat, dur, midi)]"""
    out = []; t = start
    for tok in mel.replace('|', ' ').split():
        n, d = tok.split(':'); d = float(d)
        if n != 'r': out.append((t, d, midi(n)))
        t += d
    return out, t

class Song:
    def __init__(s, beats):
        s.beats = beats; s.ev = []; s.ch = {}; s.drum_ch = 9; s.cc = []; s.tempo = [(0, BPM)]   # tempo: (beat, bpm) points, linear in between
    def inst(s, name, prog, ch, vol=100, pan=64, rev=60, cho=0, bank=0):
        s.ch[name] = dict(prog=prog, ch=ch, vol=vol, pan=pan, rev=rev, cho=cho, bank=bank)
    def n(s, name, beat, dur, note, vel=80, hum=True):
        if beat >= s.beats or beat < 0: return
        s.ev.append((beat, dur, note, vel, name, hum))
    def notes(s, name, lst, vel=80, tr=0, key=None, legato=1.0, vrand=6):
        for (b, d, m) in lst:
            mm = to_key(m, key) if key else m
            s.n(name, b, d * legato, mm + tr, int(np.clip(vel + random.randint(-vrand, vrand), 1, 127)))
    def swell(s, name, b0, b1, v0, v1):
        """expression pedal from v0 to v1 between two beats: crescendo, diminuendo, bow swells"""
        n = max(1, int((b1 - b0) * 4))
        for i in range(n + 1): s.cc.append((b0 + (b1 - b0) * i / n, name, 11, int(np.clip(v0 + (v1 - v0) * i / n, 1, 127))))
    def when(s, beat):
        """beat -> samples, following the tempo points"""
        t = 0.0; P = s.tempo
        for i, (b, q) in enumerate(P):
            nb, nq = P[i + 1] if i + 1 < len(P) else (float('inf'), q)
            e = min(beat, nb)
            if e <= b: break
            if nq == q: t += (e - b) * 60 / q
            else:
                k = (nq - q) / (nb - b); t += 60 / k * math.log((q + k * (e - b)) / q)
            if beat <= nb: break
        return t * SR
    def drum(s, beat, note, vel=70):
        s.ev.append((beat, 0.25, note, vel, '_drum', True))

def voicing(pcs, center=60, n=4, spread=False):
    """close voicing of pitch classes around center"""
    notes = []
    for pc in pcs:
        m = center - 6 + ((pc - (center - 6)) % 12); notes.append(m)
    notes.sort()
    while len(notes) < n: notes.append(notes[len(notes) - len(pcs)] + 12)
    if spread and len(notes) >= 3: notes[1] += 12; notes.sort()
    return notes[:n]

def render(song, loops=1, tail=4.0, seed=1, reverb=(0.62, 0.35, 0.72, 0.55), gain_db=0.0, out_loop=True):
    """Render song. If out_loop, render 3 passes and return the middle pass (seamless loop incl. reverb tails)."""
    random.seed(seed)
    fs = fluidsynth.Synth(samplerate=float(SR), gain=0.5)
    sfid = fs.sfload(SF2)
    try:
        fs.set_reverb(roomsize=reverb[0], damping=reverb[1], width=reverb[2], level=reverb[3])
        fs.set_chorus(nr=3, level=1.2, speed=0.3, depth=8.0, type=0)
    except Exception as e:
        print('fx', e)
    for nm, c in song.ch.items():
        fs.program_select(c['ch'], sfid, c['bank'], c['prog'])
        fs.cc(c['ch'], 7, c['vol']); fs.cc(c['ch'], 10, c['pan']); fs.cc(c['ch'], 91, c['rev']); fs.cc(c['ch'], 93, c['cho'])
    if hasattr(song, 'hall'): fs.set_reverb(*song.hall)
    fs.program_select(9, sfid, 128, getattr(song, 'kit', 0)); fs.cc(9, 91, getattr(song, 'drumrev', 50)); fs.cc(9, 7, getattr(song, 'drumvol', 72))
    passes = 3 if out_loop else 1
    warp = len(song.tempo) > 1; L = int(song.when(song.beats)) if warp else song.beats * SPB; at = song.when if warp else (lambda b: b * SPB)
    evs = []
    for p in range(passes):
        for (b, d, note, vel, nm, hum) in song.ev:
            ch = 9 if nm == '_drum' else song.ch[nm]['ch']
            j = random.gauss(0, 0.006) * SR if hum else 0
            t0 = int(p * L + at(b) + j); t1 = int(p * L + at(b + d) + j * 0.5)
            evs.append((max(0, t0), 1, ch, note, vel)); evs.append((max(t0 + 50, t1), 0, ch, note, 0))
        for (b, nm, num, val) in song.cc: evs.append((int(p * L + at(b)), 2, song.ch[nm]['ch'], num, val))
    evs.sort(key=lambda e: (e[0], e[1]))
    total = passes * L + int(tail * SR)
    buf = np.zeros((total, 2), np.float32); pos = 0
    def pull(n):
        nonlocal pos
        if n <= 0: return
        a = np.array(fs.get_samples(n), dtype=np.float32).reshape(-1, 2) / 32768.0
        buf[pos:pos + n] = a; pos += n
    for (t, on, ch, note, vel) in evs:
        if t > pos: pull(min(t, total) - pos)
        if on == 2: fs.cc(ch, note, vel)
        elif on: fs.noteon(ch, note, vel)
        else: fs.noteoff(ch, note)
    pull(total - pos)
    fs.delete()
    if out_loop:
        y = buf[L:2 * L].copy()
    else:
        y = buf
    return y

def master(y, target_rms_db=-19.0, ceiling=0.93):
    rms = np.sqrt(np.mean(y ** 2)) + 1e-9
    y = y * (10 ** (target_rms_db / 20) / rms)
    # soft knee above 0.7: transparent for most material, rounds off rare transient peaks
    th = 0.7; a = np.abs(y); over = a > th
    y = np.where(over, np.sign(y) * (th + (ceiling - th) * np.tanh((a - th) / (ceiling - th))), y)
    return y.astype(np.float32)
