# Wakppu soundtrack: one main theme (Chorong's theme) arranged for each world.
from engine import *
import random, math

# ── Chorong's theme, written in F major (16 bars, half-time feel at 126 BPM)
THEME = ("A4:1 C5:1 F5:1.5 E5:.5 | D5:2 C5:1 A4:1 | Bb4:1.5 C5:.5 D5:1 F5:1 | E5:3 C5:1 | "
         "A4:1 C5:1 F5:1.5 G5:.5 | A5:2 G5:1 F5:1 | G5:1 F5:1 E5:1 D5:1 | F5:4 | "
         "D5:1 F5:1 Bb5:2 | A5:1.5 G5:.5 E5:2 | G5:1 F5:1 D5:1 Bb4:1 | C5:3 E5:1 | "
         "F5:1 E5:1 D5:1 A4:1 | Bb4:1.5 C5:.5 D5:2 | Bb4:1 D5:1 E5:1 G5:1 | F5:3 r:1")
# chords per bar: list of (degree, beats, opts). degrees are 0-based in the key
TH_CH = [[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4, 's')], [(0, 4)], [(5, 4)], [(3, 2), (4, 2)], [(0, 4)],
         [(3, 4)], [(2, 4)], [(1, 4, '7')], [(4, 4)], [(5, 4)], [(3, 4)], [(1, 2, '7'), (4, 2, '7')], [(0, 4)]]
# a gentle counter line under the theme (F major)
COUNTER = ("F4:4 | F4:2 E4:2 | D4:4 | C4:2 G4:2 | F4:4 | F4:2 E4:2 | D4:2 C4:2 | C4:4 | "
           "F4:2 D4:2 | E4:2 C4:2 | Bb3:2 D4:2 | E4:4 | D4:2 F4:2 | F4:2 D4:2 | D4:2 C4:2 | A3:4")

EPI = {
 1: ("C6:1.5 A5:.5 F5:2 | F5:1 G5:1 A5:2 | C6:1 A5:1 G5:1 F5:1 | E5:3 r:1 | D5:1.5 E5:.5 F5:2 | F5:1 E5:1 D5:1 C5:1 | D5:1 F5:1 A5:1 G5:1 | G5:4",
     [[(5, 4)], [(3, 4)], [(0, 4)], [(4, 4, 's')], [(5, 4)], [(3, 4)], [(1, 4, '7')], [(4, 4, 's')]]),
 2: ("F5:.5 A5:.5 r:.5 A5:.5 G5:1 F5:1 | Bb5:.5 A5:.5 G5:1 F5:1 D5:1 | C5:.5 F5:.5 r:.5 F5:.5 E5:1 F5:1 | G5:3 r:1 | "
     "A5:.5 C6:.5 r:.5 A5:.5 F5:1 D5:1 | G5:.5 Bb5:.5 r:.5 G5:.5 E5:1 D5:1 | C5:1 E5:1 G5:1 Bb5:1 | A5:3 r:1",
     [[(0, 4)], [(3, 4)], [(0, 4)], [(4, 4)], [(5, 4)], [(1, 4, '7')], [(4, 4, '7')], [(0, 4)]]),
 3: ("A5:3 G5:1 | F5:2 E5:2 | D5:3 E5:1 | C5:4 | D5:2 F5:2 | A5:3 G5:1 | F5:1 E5:1 D5:1 E5:1 | E5:4",
     [[(5, 4)], [(1, 4, '7')], [(3, 4)], [(0, 4)], [(1, 4)], [(5, 4)], [(3, 4)], [(4, 4, 'V')]]),
 4: ("C5:.5 C5:.5 F5:1 A5:1 G5:1 | F5:.5 G5:.5 A5:.5 G5:.5 F5:1 D5:1 | Bb4:.5 Bb4:.5 D5:1 F5:1 E5:1 | D5:2 C5:2 | "
     "C5:.5 C5:.5 F5:1 A5:1 C6:1 | Bb5:.5 A5:.5 G5:.5 F5:.5 G5:2 | A5:1 F5:1 G5:1 E5:1 | F5:3 r:1",
     [[(0, 4)], [(0, 4)], [(3, 4)], [(4, 4)], [(0, 4)], [(1, 4, '7')], [(3, 2), (4, 2, '7')], [(0, 4)]]),
 5: ("F5:2 A5:1 C6:1 | Bb5:2 A5:1 G5:1 | A5:2 F5:1 D5:1 | E5:3 C5:1 | D5:2 F5:1 A5:1 | G5:2 Bb5:1 D6:1 | C6:1 Bb5:1 A5:1 G5:1 | A5:2 G5:2",
     [[(0, 4)], [(3, 4)], [(5, 4)], [(4, 4)], [(5, 4)], [(1, 4, '7')], [(3, 2), (4, 2)], [(4, 4, 's')]]),
}

def chord_pcs(key, c):
    d = c[0]; o = c[2] if len(c) > 2 else ''
    pcs = key.chord(d, seven=('7' in o), raise3=('V' in o and key.mode != 'major'))
    if 's' in o:   # sus4 colour
        pcs = [pcs[0], (key.deg(d + 3, 0)) % 12, pcs[2]]
    return pcs

def bars_chords(prog, startbar):
    """yield (beat, dur, chord) for a progression starting at bar index startbar"""
    out = []
    for i, bar in enumerate(prog):
        t = (startbar + i) * 4
        for c in bar:
            out.append((t, c[1], c)); t += c[1]
    return out

def mel(text, startbar):
    return parse(text, startbar * 4)[0]

# ── accompaniment helpers
def arp(S, name, key, chs, pattern, step=0.5, center=67, vel=60, dur=None, accent=8):
    for (t, d, c) in chs:
        pcs = chord_pcs(key, c); v = voicing(pcs, center, 4)
        pool = sorted(set(v + [x + 12 for x in v]))
        k = 0; tt = t
        while tt < t + d - 1e-6:
            idx = pattern[k % len(pattern)]
            S.n(name, tt, dur or step * 1.8, pool[idx % len(pool)], vel + (accent if abs(tt - round(tt)) < 1e-6 and int(tt) % 2 == 0 else 0) + random.randint(-5, 5))
            k += 1; tt += step

def pad(S, name, key, chs, center=60, vel=55, n=4):
    for (t, d, c) in chs:
        for m in voicing(chord_pcs(key, c), center, n): S.n(name, t, d * 0.98, m, vel, hum=False)

def bass(S, name, key, chs, rhythm=((0, 2, 0), (2, 2, 2)), low=40, vel=78):
    # rhythm: (offset, dur, chord tone index 0 root, 2 fifth, 4 octave)
    for (t, d, c) in chs:
        pcs = chord_pcs(key, c); root = low + ((pcs[0] - low) % 12)
        for (o, dd, ti) in rhythm:
            if o >= d - 1e-6: continue
            m = root if ti == 0 else (root + 7 if ti == 2 else root + 12)
            if ti == 1: m = low + ((pcs[1] - low) % 12)
            S.n(name, t + o, min(dd, d - o) * 0.92, m, vel + random.randint(-4, 4))

def strum(S, name, key, chs, pattern, center=58, vel=62):
    # pattern: list of (offset, length, down?) per 4 beats
    for (t, d, c) in chs:
        v = voicing(chord_pcs(key, c), center, 5, spread=True)
        for (o, ln, dn) in pattern:
            if o >= d - 1e-6: continue
            order = v if dn else v[::-1]
            for i, m in enumerate(order): S.n(name, t + o + i * 0.018, ln, m, vel - (0 if dn else 12) - i * 2)

def roll(S, name, key, chs, center=55, vel=58, n=6):
    for (t, d, c) in chs:
        v = voicing(chord_pcs(key, c), center, 3)
        notes = sorted(set(v + [x + 12 for x in v] + [x + 24 for x in v]))[:n]
        for i, m in enumerate(notes): S.n(name, t + i * 0.09, d - i * 0.09, m, vel - i * 2)

def drumpat(S, start, bars, pat):
    # pat: list of (beat_in_bar, note, vel), repeated each bar
    for b in range(bars):
        for (o, n, v) in pat: S.drum((start + b) * 4 + o, n, v + random.randint(-6, 6))

def theme_bars(key, startbar):
    return mel(THEME, startbar), bars_chords(TH_CH, startbar)

# ───────────────────────────── tracks
def w1():   # Wax Hills: dawn, music box + harp + pizzicato + flute
    random.seed(11); K = Key('F'); S = Song(32 * 4)
    S.inst('box', 10, 0, vol=96, pan=74, rev=70); S.inst('harp', 46, 1, vol=92, pan=50, rev=70)
    S.inst('pizz', 45, 2, vol=92, pan=60, rev=50); S.inst('flute', 73, 3, vol=104, pan=66, rev=75)
    S.inst('str', 49, 4, vol=74, pan=64, rev=80); S.inst('cel', 8, 5, vol=86, pan=84, rev=80)
    intro = bars_chords([[(0, 4)], [(3, 4)], [(0, 4)], [(4, 4, 's')]], 0)
    arp(S, 'box', K, intro, [0, 2, 4, 3, 5, 4, 2, 1], 0.5, 72, 58)
    bass(S, 'pizz', K, intro, ((0, 1, 0), (2, 1, 2)), 41, 70)
    m, ch = theme_bars(K, 4)                       # bars 4-19 theme
    S.notes('flute', m, 82, legato=0.97)
    S.notes('box', [(b, d, n + 12) for (b, d, n) in m[:0]], 60)
    arp(S, 'harp', K, ch, [0, 1, 2, 3, 4, 3, 2, 1], 0.5, 60, 56)
    bass(S, 'pizz', K, ch, ((0, 1, 0), (2, 1, 2)), 41, 74)
    pad(S, 'str', K, [c for c in ch if c[0] >= 12 * 4], 58, 46)
    S.notes('cel', [(b, d, n + 12) for (b, d, n) in mel(THEME, 4) if b >= 12 * 4], 52)
    em, ec = EPI[1]; ch2 = bars_chords(ec, 20)
    S.notes('box', mel(em, 20), 70); S.notes('flute', [(b, d, n - 12) for (b, d, n) in mel(em, 20)], 56)
    arp(S, 'harp', K, ch2, [0, 2, 4, 2], 0.5, 58, 54); pad(S, 'str', K, ch2, 57, 50)
    bass(S, 'pizz', K, ch2, ((0, 1, 0), (2, 1, 2)), 41, 72)
    out = bars_chords([[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4, 's')]], 28)
    arp(S, 'box', K, out, [0, 2, 4, 3, 5, 4, 2, 1], 0.5, 72, 60); arp(S, 'harp', K, out, [0, 4, 2, 4], 1, 55, 50)
    bass(S, 'pizz', K, out, ((0, 1, 0), (2, 1, 2)), 41, 70)
    drumpat(S, 4, 24, [(1, 82, 34), (3, 82, 34), (2.5, 82, 22)])
    drumpat(S, 20, 8, [(0, 81, 28)])
    return S

def w2():   # Slime Swamp: bubbly marimba + kalimba + clarinet, warm bass, wood percussion
    random.seed(22); K = Key('D'); S = Song(32 * 4)
    S.inst('mar', 12, 0, vol=96, pan=50, rev=45); S.inst('kal', 108, 1, vol=90, pan=82, rev=60)
    S.inst('clar', 71, 2, vol=100, pan=64, rev=60); S.inst('bass', 32, 3, vol=96, pan=64, rev=25)
    S.inst('vib', 11, 4, vol=78, pan=70, rev=70, cho=40); S.inst('pad', 89, 5, vol=66, pan=64, rev=70)
    syn = [0, 2, 1, 3, 2, 4, 3, 2]
    intro = bars_chords([[(0, 4)], [(3, 4)], [(0, 4)], [(4, 4)]], 0)
    arp(S, 'mar', K, intro, syn, 0.5, 64, 60)
    m, ch = theme_bars(K, 4)
    # playful: the theme on clarinet with staccato pickups, marimba bubbles under it
    S.notes('clar', m, 80, key=K, legato=0.9)
    arp(S, 'mar', K, ch, syn, 0.5, 62, 56)
    arp(S, 'kal', K, ch, [4, 2, 5, 3], 1.0, 74, 50)
    bass(S, 'bass', K, ch, ((0, 1.5, 0), (1.5, 0.5, 2), (2, 1, 4), (3, 1, 2)), 38, 76)
    pad(S, 'pad', K, ch, 57, 40)
    em, ec = EPI[2]; ch2 = bars_chords(ec, 20)
    S.notes('vib', mel(em, 20), 78, key=K); S.notes('kal', [(b, d, n + 12) for (b, d, n) in mel(em, 20)], 46, key=K)
    arp(S, 'mar', K, ch2, syn, 0.5, 60, 56); bass(S, 'bass', K, ch2, ((0, 1.5, 0), (1.5, 0.5, 2), (2, 1, 4), (3, 1, 2)), 38, 78)
    pad(S, 'pad', K, ch2, 57, 44)
    out = bars_chords([[(5, 4)], [(3, 4)], [(1, 4, '7')], [(4, 4, '7')]], 28)
    arp(S, 'mar', K, out, syn, 0.5, 64, 60); arp(S, 'kal', K, out, [0, 2, 4, 6], 0.5, 76, 44)
    bass(S, 'bass', K, out, ((0, 1.5, 0), (1.5, 0.5, 2), (2, 1, 4), (3, 1, 2)), 38, 74)
    drumpat(S, 0, 32, [(0.5, 76, 40), (1.5, 77, 34), (2.75, 76, 30), (3.5, 77, 36)])
    drumpat(S, 4, 28, [(1, 70, 26), (3, 70, 26)])
    return S

def w3():   # Marble Valley: starry minor, celesta + glock + strings + ocarina
    random.seed(33); K = Key('A', 'minor'); S = Song(32 * 4)
    S.inst('cel', 8, 0, vol=94, pan=76, rev=90); S.inst('glk', 9, 1, vol=70, pan=40, rev=90)
    S.inst('str', 49, 2, vol=82, pan=64, rev=85); S.inst('oca', 79, 3, vol=100, pan=60, rev=80)
    S.inst('harp', 46, 4, vol=86, pan=54, rev=80); S.inst('cello', 42, 5, vol=86, pan=58, rev=70)
    S.inst('halo', 94, 6, vol=60, pan=64, rev=90)
    tw = [0, 4, 2, 5, 3, 6, 4, 2]
    intro = bars_chords([[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4, 'V')]], 0)
    arp(S, 'cel', K, intro, tw, 0.5, 72, 54); pad(S, 'halo', K, intro, 57, 50)
    m, ch = theme_bars(K, 4)
    S.notes('oca', m, 80, key=K, legato=0.98)
    arp(S, 'cel', K, ch, tw, 0.5, 70, 46); pad(S, 'str', K, ch, 57, 48)
    bass(S, 'cello', K, ch, ((0, 4, 0),), 41, 64)
    S.notes('glk', [(b, d, n + 12) for (b, d, n) in m if (b // 4) % 2 == 1], 40, key=K)
    em, ec = EPI[3]; ch2 = bars_chords(ec, 20)
    S.notes('str', [(b, d, n) for (b, d, n) in mel(em, 20)], 70, key=K)
    S.notes('cel', [(b, d, n + 12) for (b, d, n) in mel(em, 20)], 56, key=K)
    roll(S, 'harp', K, ch2, 50, 54); bass(S, 'cello', K, ch2, ((0, 4, 0),), 41, 68); pad(S, 'halo', K, ch2, 57, 44)
    out = bars_chords([[(0, 4)], [(5, 4)], [(1, 4, '7')], [(4, 4, 'V')]], 28)
    arp(S, 'cel', K, out, tw, 0.5, 72, 52); pad(S, 'halo', K, out, 57, 48); bass(S, 'cello', K, out, ((0, 4, 0),), 41, 60)
    drumpat(S, 4, 28, [(0, 81, 26)])
    for b in range(0, 32, 2): S.drum(b * 4 + 3.5, 80, 18)
    return S

def w4():   # Mallang Forest: warm and bouncy, nylon guitar boom-chick + recorder/whistle + accordion
    random.seed(44); K = Key('G'); S = Song(32 * 4)
    S.inst('gtr', 24, 0, vol=92, pan=46, rev=40); S.inst('rec', 74, 1, vol=104, pan=66, rev=60)
    S.inst('acc', 21, 2, vol=70, pan=80, rev=55); S.inst('bass', 32, 3, vol=98, pan=64, rev=25)
    S.inst('whis', 78, 4, vol=86, pan=60, rev=70); S.inst('glk', 9, 5, vol=70, pan=84, rev=70)
    sp = [(0, 0.45, True), (1, 0.4, True), (1.5, 0.3, False), (2, 0.45, True), (3, 0.4, True), (3.5, 0.3, False)]
    intro = bars_chords([[(0, 4)], [(3, 4)], [(4, 4)], [(0, 4)]], 0)
    strum(S, 'gtr', K, intro, sp, 57, 60); bass(S, 'bass', K, intro, ((0, 1, 0), (2, 1, 2)), 40, 78)
    m, ch = theme_bars(K, 4)
    # bouncy rhythm: theme notes are cut short (staccato) on recorder, whistle doubles phrase ends
    S.notes('rec', m, 84, key=K, legato=0.8)
    strum(S, 'gtr', K, ch, sp, 57, 58); bass(S, 'bass', K, ch, ((0, 1, 0), (1, 0.5, 4), (2, 1, 2), (3, 0.5, 4)), 40, 76)
    pad(S, 'acc', K, [c for c in ch if c[0] >= 12 * 4], 60, 44, 3)
    S.notes('glk', [(b, d, n + 12) for (b, d, n) in m if d >= 2], 46, key=K)
    em, ec = EPI[4]; ch2 = bars_chords(ec, 20)
    S.notes('whis', mel(em, 20), 76, key=K, legato=0.85); S.notes('acc', [(b, d, n - 12) for (b, d, n) in mel(em, 20)], 50, key=K, legato=0.8)
    strum(S, 'gtr', K, ch2, sp, 57, 60); bass(S, 'bass', K, ch2, ((0, 1, 0), (1, 0.5, 4), (2, 1, 2), (3, 0.5, 4)), 40, 78)
    out = bars_chords([[(0, 4)], [(5, 4)], [(1, 2, '7'), (4, 2, '7')], [(0, 4)]], 28)
    strum(S, 'gtr', K, out, sp, 57, 60); bass(S, 'bass', K, out, ((0, 1, 0), (2, 1, 2)), 40, 76)
    S.notes('glk', mel("D6:1 B5:1 G5:1 D5:1 | E6:1 C6:1 A5:1 E5:1 | C6:1 A5:1 F#5:1 D5:1 | G5:4", 28), 46)
    drumpat(S, 0, 32, [(1, 39, 40), (3, 39, 44), (0, 36, 46), (2, 36, 38)])
    drumpat(S, 4, 28, [(0.5, 54, 26), (1.5, 54, 30), (2.5, 54, 26), (3.5, 54, 30)])
    return S

def w5():   # Click Tower: grand and lyrical, piano + strings + horn + choir + timpani
    random.seed(55); K = Key('Eb'); S = Song(32 * 4)
    S.inst('pno', 0, 0, vol=92, pan=56, rev=70); S.inst('str', 48, 1, vol=90, pan=64, rev=80)
    S.inst('horn', 60, 2, vol=92, pan=50, rev=75); S.inst('choir', 52, 3, vol=74, pan=64, rev=90)
    S.inst('cel', 8, 4, vol=74, pan=84, rev=85); S.inst('cello', 42, 5, vol=92, pan=56, rev=70)
    S.inst('timp', 47, 6, vol=84, pan=64, rev=70); S.inst('vln', 40, 7, vol=94, pan=70, rev=80)
    ar = [0, 2, 4, 6, 5, 4, 2, 1]
    intro = bars_chords([[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4, 's')]], 0)
    arp(S, 'pno', K, intro, ar, 0.5, 62, 58); pad(S, 'choir', K, intro, 60, 44, 3)
    m, ch = theme_bars(K, 4)
    S.notes('vln', m[:len([x for x in m if x[0] < 12 * 4])], 78, key=K, legato=0.99)
    S.notes('horn', [(b, d, n - 12) for (b, d, n) in m if b >= 12 * 4], 74, key=K)
    S.notes('vln', [(b, d, n + 12) for (b, d, n) in m if b >= 12 * 4], 66, key=K)
    arp(S, 'pno', K, ch, ar, 0.5, 60, 52); pad(S, 'str', K, ch, 55, 50); bass(S, 'cello', K, ch, ((0, 2, 0), (2, 2, 2)), 38, 66)
    S.notes('horn', [(b, d, n - 12) for (b, d, n) in mel(COUNTER, 4) if b < 12 * 4], 50, key=K)
    em, ec = EPI[5]; ch2 = bars_chords(ec, 20)
    S.notes('str', mel(em, 20), 80, key=K); S.notes('choir', [(b, d, n - 12) for (b, d, n) in mel(em, 20)], 60, key=K)
    arp(S, 'pno', K, ch2, ar, 0.5, 60, 56); bass(S, 'cello', K, ch2, ((0, 2, 0), (2, 2, 2)), 38, 72)
    S.notes('cel', [(b, d, n + 24) for (b, d, n) in mel(em, 20)], 40, key=K)
    for b in (20, 24, 27): S.n('timp', b * 4, 2, 39, 70)
    out = bars_chords([[(5, 4)], [(3, 4)], [(1, 4, '7')], [(4, 4, 's')]], 28)
    arp(S, 'pno', K, out, ar, 0.5, 62, 58); pad(S, 'choir', K, out, 60, 50, 3); bass(S, 'cello', K, out, ((0, 4, 0),), 38, 64)
    for i in range(8): S.n('timp', 31 * 4 + 2 + i * 0.25, 0.25, 46, 40 + i * 5)
    drumpat(S, 4, 24, [(0, 81, 20)])
    return S

def boss():   # bosses: C minor, driving ostinato, theme fragments in the brass
    random.seed(66); K = Key('C', 'minor'); S = Song(16 * 4)
    S.inst('ost', 48, 0, vol=96, pan=56, rev=55); S.inst('horn', 61, 1, vol=96, pan=50, rev=60)
    S.inst('timp', 47, 2, vol=96, pan=64, rev=60); S.inst('cello', 42, 3, vol=100, pan=60, rev=50)
    S.inst('glk', 9, 4, vol=70, pan=80, rev=70); S.inst('pno', 0, 5, vol=86, pan=70, rev=60)
    prog = [[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4, 'V')]] * 2 + [[(5, 4)], [(6, 4)], [(0, 4)], [(4, 4, 'V')], [(5, 4)], [(3, 4)], [(1, 4)], [(4, 4, 'V')]]
    ch = bars_chords(prog, 0)
    for (t, d, c) in ch:
        pcs = chord_pcs(K, c); root = 48 + ((pcs[0] - 48) % 12)
        for i in range(int(d * 2)):
            S.n('ost', t + i * 0.5, 0.3, root + (12 if i % 4 == 2 else 0) + (7 if i % 4 == 3 else 0), 70 + (10 if i % 2 == 0 else 0))
        S.n('cello', t, 1.5, root - 12, 80); S.n('cello', t + 2, 1, root - 12 + 7, 70); S.n('cello', t + 3, 1, root - 12, 72)
    m = mel(THEME, 0)
    S.notes('horn', [(b, d, n - 12) for (b, d, n) in m if b < 8 * 4], 86, key=K, legato=0.9)
    S.notes('pno', [(b, d, n + 12) for (b, d, n) in mel(EPI[3][0], 8)], 66, key=K)
    S.notes('glk', [(b, d, n + 12) for (b, d, n) in mel(EPI[3][0], 8) if d >= 2], 50, key=K)
    for b in range(16):
        S.n('timp', b * 4, 0.5, 36, 84); S.n('timp', b * 4 + 2.5, 0.5, 43, 64); S.n('timp', b * 4 + 3, 0.5, 36, 70)
    drumpat(S, 0, 16, [(0, 36, 70), (1, 38, 40), (2, 36, 60), (2.5, 36, 44), (3, 38, 52), (0.5, 42, 30), (1.5, 42, 30), (2.5, 42, 30), (3.5, 42, 34)])
    for b in (7, 15): drumpat(S, b, 1, [(3, 45, 60), (3.25, 47, 64), (3.5, 48, 70), (3.75, 50, 76)])
    return S

def final():   # Great Candle: D minor, choir and full orchestra, theme in minor then a hopeful turn
    random.seed(77); K = Key('D', 'minor'); S = Song(32 * 4)
    S.inst('choir', 52, 0, vol=96, pan=64, rev=90); S.inst('str', 48, 1, vol=96, pan=60, rev=75)
    S.inst('brass', 61, 2, vol=92, pan=50, rev=70); S.inst('timp', 47, 3, vol=100, pan=64, rev=70)
    S.inst('cello', 42, 4, vol=100, pan=58, rev=60); S.inst('pno', 0, 5, vol=88, pan=74, rev=70)
    S.inst('vln', 40, 6, vol=96, pan=72, rev=80); S.inst('bell', 14, 7, vol=70, pan=64, rev=90)
    m, ch = theme_bars(K, 0); em, ec = EPI[5]; ch2 = bars_chords(ec, 16); m2 = mel(em, 16)
    for (t, d, c) in ch + ch2:
        pcs = chord_pcs(K, c); root = 50 + ((pcs[0] - 50) % 12)
        for i in range(int(d * 2)): S.n('str', t + i * 0.5, 0.32, root + (12 if i % 4 == 2 else 0), 66 + (12 if i % 2 == 0 else 0))
        S.n('cello', t, d * 0.9, root - 12, 82)
    S.notes('brass', [(b, d, n - 12) for (b, d, n) in m], 84, key=K, legato=0.95)
    pad(S, 'choir', K, ch, 62, 64, 4)
    S.notes('choir', m2, 86, key=K); S.notes('vln', [(b, d, n + 12) for (b, d, n) in m2], 74, key=K)
    S.notes('brass', [(b, d, n - 24) for (b, d, n) in mel(COUNTER, 16)][:20], 66, key=K)
    arp(S, 'pno', K, ch2, [0, 2, 4, 6, 4, 2], 0.5, 64, 56)
    m3 = mel(THEME, 24)[:]   # last 8 bars: theme opening again, rising
    S.notes('vln', [(b, d, n + 12) for (b, d, n) in m3 if b < 32 * 4], 82, key=K)
    ch3 = bars_chords(TH_CH[:8], 24); pad(S, 'choir', K, ch3, 64, 70, 4)
    for (t, d, c) in ch3:
        pcs = chord_pcs(K, c); root = 50 + ((pcs[0] - 50) % 12)
        for i in range(int(d * 2)): S.n('str', t + i * 0.5, 0.32, root + (12 if i % 4 == 2 else 0), 70 + (12 if i % 2 == 0 else 0))
        S.n('cello', t, d * 0.9, root - 12, 86)
    for b in range(32):
        S.n('timp', b * 4, 0.5, 38, 86); S.n('timp', b * 4 + 2, 0.5, 45, 66)
        if b % 4 == 3:
            for i in range(4): S.n('timp', b * 4 + 3 + i * 0.25, 0.25, 38, 60 + i * 8)
    for b in range(0, 32, 4): S.n('bell', b * 4, 4, 74, 60)
    drumpat(S, 0, 32, [(0, 36, 64), (2, 38, 44), (3.5, 36, 40)])
    return S

def title():   # music box lullaby
    random.seed(88); K = Key('F'); S = Song(20 * 4)
    S.inst('box', 10, 0, vol=100, pan=64, rev=80); S.inst('harp', 46, 1, vol=80, pan=52, rev=85)
    S.inst('halo', 94, 2, vol=58, pan=64, rev=90); S.inst('cel', 8, 3, vol=72, pan=80, rev=85)
    intro = bars_chords([[(0, 4)], [(3, 4)], [(5, 4)], [(4, 4, 's')]], 0)
    roll(S, 'harp', K, intro, 53, 52); arp(S, 'cel', K, intro, [0, 2, 4, 6], 1, 72, 44); pad(S, 'halo', K, intro, 57, 44)
    m, ch = theme_bars(K, 4)
    S.notes('box', m, 74); arp(S, 'box', K, ch, [0, 2, 1, 2], 1, 60, 46)
    pad(S, 'halo', K, ch, 57, 40); roll(S, 'harp', K, [c for i, c in enumerate(ch) if i % 2 == 0], 50, 46)
    return S

def ending():   # not looped: piano alone, then strings and flute carry the theme home, music box closes
    random.seed(99); K = Key('F'); S = Song(38 * 4)
    S.inst('pno', 0, 0, vol=96, pan=60, rev=80); S.inst('str', 49, 1, vol=88, pan=64, rev=85)
    S.inst('flute', 73, 2, vol=100, pan=68, rev=80); S.inst('box', 10, 3, vol=96, pan=70, rev=85)
    S.inst('cello', 42, 4, vol=86, pan=56, rev=75); S.inst('harp', 46, 5, vol=84, pan=50, rev=80)
    S.inst('choir', 53, 6, vol=70, pan=64, rev=90)
    m, ch = theme_bars(K, 2)
    intro = bars_chords([[(3, 4)], [(4, 4, 's')]], 0); roll(S, 'pno', K, intro, 48, 50)
    S.notes('pno', [x for x in m if x[0] < 10 * 4], 70)   # first half on piano alone
    for (t, d, c) in [x for x in ch if x[0] < 10 * 4]:
        v = voicing(chord_pcs(K, c), 52, 3)
        for i, n in enumerate(v): S.n('pno', t + i * 0.5, d - i * 0.5, n, 46)
        S.n('pno', t, d, 36 + ((chord_pcs(K, c)[0] - 36) % 12), 54)
    m2, ch2 = theme_bars(K, 10)      # full theme with strings and flute
    S.notes('flute', m2, 82); pad(S, 'str', K, ch2, 57, 54); bass(S, 'cello', K, ch2, ((0, 4, 0),), 41, 62)
    arp(S, 'harp', K, ch2, [0, 1, 2, 3, 4, 3, 2, 1], 0.5, 60, 48)
    S.notes('str', [(b, d, n + 12) for (b, d, n) in m2 if b >= 18 * 4], 70)
    pad(S, 'choir', K, [c for c in ch2 if c[0] >= 18 * 4], 62, 50, 3)
    S.notes('box', mel("A5:1 C6:1 F6:1.5 E6:.5 | D6:2 C6:1 A5:1 | Bb5:1 G5:1 E5:1 G5:1 | F5:4 | r:4 | F6:8", 26), 64)
    fin = bars_chords([[(0, 4)], [(5, 4)], [(1, 2, '7'), (4, 2, '7')], [(0, 4)]], 26)
    pad(S, 'str', K, fin, 57, 48); roll(S, 'harp', K, fin, 50, 50)
    pad(S, 'str', K, bars_chords([[(0, 8)]], 30), 53, 46, 5); roll(S, 'harp', K, bars_chords([[(0, 8)]], 30), 41, 54, 8)
    S.n('cello', 30 * 4, 8, 41, 60); S.n('pno', 30 * 4, 8, 29, 50)
    return S

def trueend():   # true ending, not looped: Chorong's music box alone, then the whole land sings the bar that was missing, then the theme with every friend's instrument taking a phrase
    random.seed(60); K = Key('F'); S = Song(34 * 4)
    S.inst('box', 10, 0, vol=98, pan=64, rev=80); S.inst('mar', 12, 1, vol=96, pan=44, rev=60)        # Chorong, Sparkle
    S.inst('cel', 8, 2, vol=88, pan=86, rev=80); S.inst('gtr', 24, 3, vol=92, pan=38, rev=55)         # Torr, Chewy
    S.inst('pno', 0, 4, vol=92, pan=58, rev=70); S.inst('str', 48, 5, vol=92, pan=64, rev=85)         # Rainbow, the land
    S.inst('choir', 52, 6, vol=84, pan=64, rev=92); S.inst('flute', 73, 7, vol=100, pan=72, rev=80)
    S.inst('bassn', 32, 8, vol=96, pan=60, rev=40); S.inst('horn', 60, 10, vol=88, pan=50, rev=78)
    S.inst('timp', 47, 11, vol=86, pan=64, rev=70); S.inst('bell', 14, 12, vol=84, pan=70, rev=90)
    ST = [(0, 1, True), (1, 0.5, False), (1.5, 0.5, True), (2, 1, True), (3, 0.5, False), (3.5, 0.5, True)]
    KIT = [(0, 36, 62), (2, 36, 54), (1, 39, 58), (3, 39, 60), (0.5, 82, 30), (1.5, 82, 30), (2.5, 82, 30), (3.5, 82, 32), (3, 54, 40)]
    S.notes('box', mel("C5:1 F5:1 A5:1 C6:1 | A5:2 r:2", 0), 64)                                    # bars 0-1: alone
    for i in range(8): S.n('timp', 1 * 4 + 2 + i * 0.25, 0.25, 41, 40 + i * 6)
    em, ec = EPI[4]; ch2 = bars_chords(ec, 2); e = mel(em, 2)                                        # bars 2-9: the missing bar, everybody
    S.notes('choir', e, 84); S.notes('str', [(b, d, n + 12) for (b, d, n) in e], 78); S.notes('flute', [(b, d, n + 12) for (b, d, n) in e], 70)
    S.notes('box', [(b, d, n + 12) for (b, d, n) in e], 56); S.notes('mar', e, 66); S.notes('horn', [(b, d, n - 12) for (b, d, n) in e], 60)
    strum(S, 'gtr', K, ch2, ST, 55, 64); arp(S, 'pno', K, ch2, [0, 2, 4, 6, 5, 4, 2, 1], 0.5, 62, 60); arp(S, 'cel', K, ch2, [4, 2, 5, 2], 0.5, 84, 40)
    bass(S, 'bassn', K, ch2, ((0, 1, 0), (1.5, 0.5, 0), (2, 1, 2), (3, 1, 4)), 41, 82); pad(S, 'str', K, ch2, 57, 50)
    for b in (2, 6): S.n('timp', b * 4, 2, 41, 78); S.n('bell', b * 4, 4, 77, 60)
    S.drum(2 * 4, 49, 64); drumpat(S, 2, 8, KIT)
    m, ch = theme_bars(K, 10)                                                                        # bars 10-25: the theme, a different friend leads every four bars
    ph = lambda lo, hi: [x for x in m if lo * 4 <= x[0] < hi * 4]
    cs = lambda lo, hi=99: [c for c in ch if lo * 4 <= c[0] < hi * 4]
    S.notes('box', [(b, d, n + 12) for (b, d, n) in ph(10, 14)], 70); S.notes('flute', ph(10, 14), 74, legato=0.97)
    S.notes('mar', ph(14, 18), 82); S.notes('cel', [(b, d, n + 12) for (b, d, n) in ph(14, 18)], 62)
    S.notes('gtr', ph(18, 22), 84); S.notes('flute', [(b, d, n + 12) for (b, d, n) in ph(18, 22)], 70, legato=0.97)
    S.notes('str', [(b, d, n + 12) for (b, d, n) in ph(22, 26)], 84); S.notes('choir', ph(22, 26), 80); S.notes('pno', ph(22, 26), 70)
    S.notes('horn', [(b, d, n - 12) for (b, d, n) in mel(COUNTER, 10)], 58)
    strum(S, 'gtr', K, cs(10, 18) + cs(22), ST, 55, 56); arp(S, 'pno', K, cs(10, 22), [0, 2, 4, 6, 5, 4, 2, 1], 0.5, 60, 52)
    arp(S, 'mar', K, cs(10, 14) + cs(18, 22), [0, 2, 1, 2], 0.5, 55, 44); pad(S, 'str', K, cs(10, 22), 57, 46); pad(S, 'choir', K, cs(18, 22), 60, 44, 3)
    bass(S, 'bassn', K, cs(10), ((0, 1.5, 0), (2, 1.5, 2)), 41, 74)
    drumpat(S, 10, 12, [(0, 36, 50), (2, 36, 44), (1, 82, 30), (3, 82, 30), (2.5, 82, 20)]); drumpat(S, 22, 4, KIT)
    for i in range(8): S.n('timp', 25 * 4 + 2 + i * 0.25, 0.25, 41, 44 + i * 6)
    m3 = mel("A5:1 C6:1 F6:1.5 E6:.5 | D6:2 C6:1 A5:1 | Bb5:1 D6:1 E6:1 G6:1 | F6:4", 26)               # bars 26-29: last line of the theme, broad
    fin = bars_chords([[(0, 4)], [(5, 4)], [(1, 2, '7'), (4, 2, '7')], [(0, 4)]], 26)
    S.notes('str', m3, 84); S.notes('choir', [(b, d, n - 12) for (b, d, n) in m3], 80); S.notes('horn', [(b, d, n - 12) for (b, d, n) in m3], 66)
    S.notes('bell', m3, 54); pad(S, 'str', K, fin, 57, 54); roll(S, 'pno', K, fin, 48, 60, 8); bass(S, 'bassn', K, fin, ((0, 4, 0),), 41, 76)
    S.drum(26 * 4, 49, 66)
    for i in range(8): S.n('timp', 28 * 4 + 2 + i * 0.25, 0.25, 36 + (5 if i < 4 else 0), 46 + i * 6)
    S.drum(29 * 4, 49, 70); S.n('timp', 29 * 4, 4, 41, 84)
    end = bars_chords([[(0, 16)]], 30)                                                               # bars 30-33: the music box has the last word
    pad(S, 'str', K, end, 53, 50, 5); pad(S, 'choir', K, end, 60, 46, 3); roll(S, 'pno', K, end, 41, 56, 8)
    S.notes('box', mel("C6:1 A5:1 F5:1 A5:1 | C6:1 F6:3 | r:4 | F6:4", 30), 66); S.n('bell', 31 * 4 + 1, 8, 89, 46)
    return S

def clear():   # stage clear: short bright flourish
    random.seed(5); K = Key('F'); S = Song(4 * 4)
    S.inst('box', 10, 0, vol=100, pan=64, rev=80); S.inst('harp', 46, 1, vol=96, pan=52, rev=80)
    S.inst('str', 48, 2, vol=88, pan=64, rev=80); S.inst('glk', 9, 3, vol=84, pan=78, rev=80)
    S.inst('pizz', 45, 4, vol=90, pan=60, rev=60)
    for i, n in enumerate([60, 65, 69, 72, 77, 81, 84, 89]): S.n('harp', i * 0.125, 3, n, 60 + i * 3)
    S.notes('glk', mel("C6:.5 F6:.5 A6:.5 C7:2.5 | r:4", 1), 74)
    S.notes('box', mel("A5:.5 C6:.5 F6:1 E6:.5 F6:.5 | A6:4", 1), 76)
    for n in voicing(Key('F').chord(0), 60, 4): S.n('str', 4, 6, n, 62)
    S.n('str', 4, 6, 41, 60); S.n('pizz', 1, 1, 41, 70); S.n('pizz', 2.5, 1, 48, 66); S.n('pizz', 4, 1, 41, 76)
    S.drum(4, 81, 50); S.drum(4, 49, 40)
    return S

def name():   # the moment Chorong remembers her name: soft chime that blooms
    random.seed(7); K = Key('F'); S = Song(5 * 4)
    S.inst('box', 10, 0, vol=100, pan=64, rev=90); S.inst('str', 49, 1, vol=86, pan=64, rev=90)
    S.inst('choir', 53, 2, vol=76, pan=64, rev=95); S.inst('cel', 8, 3, vol=80, pan=76, rev=90)
    S.notes('box', mel("A5:1 C6:1 F6:1.5 E6:.5 | D6:2 C6:2 | F6:8", 0), 72)
    for n in voicing(K.chord(3), 60, 4): S.n('str', 0, 4, n, 50)
    for n in voicing(K.chord(4), 60, 4): S.n('str', 4, 4, n, 52)
    for n in voicing(K.chord(0), 60, 5): S.n('str', 8, 10, n, 60); S.n('choir', 8, 10, n + 12, 56)
    arp(S, 'cel', K, bars_chords([[(0, 8)]], 2), [0, 2, 4, 6, 7, 6, 4, 2], 0.5, 76, 44)
    return S

# ───────────────────────────── extra arrangements of the same theme (same key and tempo, so the beat judgement still fits)
def swing(lst, amt=0.667):
    """push off-beat eighths late for a swing feel"""
    out = []
    for (b, d, n) in lst:
        fr = b - math.floor(b)
        if abs(fr - 0.5) < 1e-6: b = math.floor(b) + amt; d = max(0.2, d - (amt - 0.5))
        elif abs((b + d) - math.floor(b + d) - 0.5) < 1e-6: d += amt - 0.5
        out.append((b, d, n))
    return out

def pop():   # bright pop-funk: four-on-the-floor, slap bass, brass stabs, synth lead
    random.seed(21); K = Key('F'); S = Song(32 * 4); S.kit = 16; S.drumvol = 84; S.drumrev = 30
    S.inst('lead', 80, 0, vol=86, pan=64, rev=40, cho=30); S.inst('brass', 61, 1, vol=96, pan=52, rev=45)
    S.inst('slap', 36, 2, vol=104, pan=64, rev=15); S.inst('ep', 4, 3, vol=86, pan=78, rev=50, cho=50)
    S.inst('gtr', 28, 4, vol=84, pan=40, rev=30); S.inst('bell', 14, 5, vol=70, pan=88, rev=70)
    intro = bars_chords([[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4, 's')]], 0)
    m, ch = theme_bars(K, 4); em, ec = EPI[4]; ch2 = bars_chords(ec, 20)
    out = bars_chords([[(0, 4)], [(5, 4)], [(3, 2), (4, 2)], [(0, 4)]], 28)
    allc = intro + ch + ch2 + out
    funk = ((0, 0.4, 0), (0.75, 0.25, 4), (1.5, 0.4, 0), (2, 0.4, 2), (2.75, 0.25, 4), (3.5, 0.5, 0))
    bass(S, 'slap', K, allc, funk, 34, 86)
    strum(S, 'ep', K, allc, [(0.5, 0.35, True), (1.5, 0.35, True), (2.5, 0.35, True), (3.25, 0.25, False), (3.5, 0.35, True)], 62, 58)
    arp(S, 'gtr', K, allc, [0, 2, 1, 2], 0.25, 64, 44, dur=0.18, accent=10)
    for (t, d, c) in intro + out:   # brass hits on the intro and outro
        for m2 in voicing(chord_pcs(K, c), 67, 4): S.n('brass', t, 0.4, m2, 84); S.n('brass', t + 1.5, 0.3, m2, 76)
    S.notes('lead', m, 88, legato=0.85)
    S.notes('brass', [(b, d, n - 12) for (b, d, n) in m if b >= 12 * 4], 70, legato=0.8)
    S.notes('lead', mel(em, 20), 90, legato=0.8); S.notes('bell', [(b, d, n + 12) for (b, d, n) in mel(em, 20)], 48)
    for b in range(32):
        hat = [(o / 2, 42, 40 + (10 if o % 2 else 0)) for o in range(8)] if b >= 4 else []
        pat = [(0, 36, 92), (1, 36, 84), (2, 36, 88), (3, 36, 84), (1, 38, 82), (3, 38, 86)] + hat
        if b % 4 == 3: pat += [(3.5, 46, 60)]
        drumpat(S, b, 1, pat)
    for b in (3, 19, 27, 31): drumpat(S, b, 1, [(2, 38, 60), (2.5, 38, 66), (3, 45, 70), (3.25, 47, 74), (3.5, 48, 78), (3.75, 50, 82)])
    for b in (4, 20, 28): drumpat(S, b, 1, [(0, 49, 88)])
    return S

def jazz():   # small swing combo: walking bass, ride and brushes, piano comping, muted trumpet and tenor sax
    random.seed(33); K = Key('F'); S = Song(32 * 4); S.kit = 40; S.drumvol = 80; S.drumrev = 45
    S.inst('tpt', 59, 0, vol=100, pan=58, rev=55); S.inst('sax', 66, 1, vol=96, pan=72, rev=55)
    S.inst('pno', 0, 2, vol=92, pan=44, rev=50); S.inst('bass', 32, 3, vol=112, pan=62, rev=25)
    S.inst('vib', 11, 4, vol=78, pan=84, rev=70)
    def jc(prog):   # every chord gets its seventh
        return [[(c[0], c[1], (c[2] if len(c) > 2 else '').replace('s', '') + '7') for c in bar] for bar in prog]
    intro = bars_chords(jc([[(1, 4)], [(4, 4)], [(0, 4)], [(4, 4)]]), 0)
    m, _ = theme_bars(K, 4); ch = bars_chords(jc(TH_CH), 4); em, ec = EPI[2]; ch2 = bars_chords(jc(ec), 20)
    out = bars_chords(jc([[(1, 4)], [(4, 4)], [(0, 4)], [(0, 4)]]), 28)
    allc = intro + ch + ch2 + out
    for (t, d, c) in allc:   # walking bass: root, chord tones, a step into the next chord
        pcs = chord_pcs(K, c); root = 36 + ((pcs[0] - 36) % 12); tones = [root, 36 + ((pcs[1] - 36) % 12), 36 + ((pcs[2] - 36) % 12), root + 12]
        for i in range(int(d)):
            n = root if i == 0 else tones[(i + random.randint(0, 2)) % 4]
            if i == int(d) - 1: n = root + random.choice([-1, 1, 2, -2])
            S.n('bass', t + i, 0.9, n, 84 + (6 if i % 2 == 0 else 0))
    for (t, d, c) in allc:   # piano comping on the and-of-two and four, charleston
        v = voicing(chord_pcs(K, c), 60, 4)
        for o in ([1.667, 3.667] if d >= 4 else [0.667]) + ([0] if random.random() < 0.4 else []):
            if o < d:
                for x in v: S.n('pno', t + o, 0.3, x, 54 + random.randint(-6, 6))
    S.notes('tpt', swing(m[: len([1 for b, d, n in m if b < 12 * 4])]), 86, legato=0.9)
    S.notes('sax', swing([(b, d, n - 12) for (b, d, n) in m if b >= 12 * 4]), 88, legato=0.92)
    S.notes('sax', swing([(b, d, n - 12) for (b, d, n) in mel(em, 20)]), 84, legato=0.9)
    S.notes('vib', swing([(b, d, n) for (b, d, n) in mel(em, 20)]), 56)
    for (t, d, c) in intro + out:
        for x in voicing(chord_pcs(K, c), 72, 3): S.n('vib', t, 1.5, x, 50)
    for b in range(32):   # ride spang-a-lang, hi-hat on 2 and 4, feathered kick, brush swirl
        drumpat(S, b, 1, [(0, 51, 58), (1, 51, 66), (1.667, 51, 48), (2, 51, 60), (3, 51, 66), (3.667, 51, 48),
                          (1, 44, 50), (3, 44, 54), (0, 36, 30), (2, 36, 26), (0, 38, 24), (2, 38, 22)])
    for b in (3, 19, 27): drumpat(S, b, 1, [(3, 38, 54), (3.333, 38, 48), (3.667, 38, 62)])
    return S

def chip():   # 8-bit: square lead, pulse arpeggios, triangle-ish bass, noise drums
    random.seed(44); K = Key('F'); S = Song(32 * 4); S.kit = 25; S.drumvol = 70; S.drumrev = 10
    S.inst('sq', 80, 0, vol=78, pan=60, rev=20); S.inst('arp', 80, 1, vol=56, pan=80, rev=15)
    S.inst('bs', 38, 2, vol=96, pan=64, rev=5); S.inst('echo', 80, 3, vol=40, pan=40, rev=30)
    intro = bars_chords([[(0, 4)], [(4, 4)], [(5, 4)], [(4, 4)]], 0)
    m, ch = theme_bars(K, 4); em, ec = EPI[1]; ch2 = bars_chords(ec, 20)
    out = bars_chords([[(0, 4)], [(3, 4)], [(4, 4)], [(0, 4)]], 28)
    allc = intro + ch + ch2 + out
    arp(S, 'arp', K, allc, [0, 1, 2, 3, 2, 1], 0.25, 72, 50, dur=0.2, accent=6)
    bass(S, 'bs', K, allc, ((0, 0.45, 0), (0.5, 0.45, 4), (1, 0.45, 0), (1.5, 0.45, 4), (2, 0.45, 2), (2.5, 0.45, 4), (3, 0.45, 0), (3.5, 0.45, 4)), 36, 80)
    S.notes('sq', m, 84, legato=0.8); S.notes('echo', [(b + 0.75, d, n) for (b, d, n) in m], 50, legato=0.6)
    S.notes('sq', mel(em, 20), 86, legato=0.75); S.notes('echo', [(b + 0.75, d, n + 12) for (b, d, n) in mel(em, 20)], 46, legato=0.6)
    for (t, d, c) in intro + out:
        v = voicing(chord_pcs(K, c), 72, 3)
        for i in range(int(d * 4)): S.n('sq', t + i * 0.25, 0.2, v[i % 3] + (12 if i % 6 > 2 else 0), 62)
    for b in range(32):
        drumpat(S, b, 1, [(0, 36, 84), (1, 38, 76), (2, 36, 80), (2.5, 36, 60), (3, 38, 80)] + [(o / 2, 42, 40) for o in range(8)])
    for b in (3, 19, 31): drumpat(S, b, 1, [(3, 38, 70), (3.25, 38, 74), (3.5, 38, 78), (3.75, 38, 84)])
    return S

def clear2():   # stage clear fanfare: a short run up into a bright brass and bell hit, then the theme's last bar
    random.seed(9); K = Key('F'); S = Song(5 * 4); S.kit = 16; S.drumvol = 90
    S.inst('brass', 61, 0, vol=110, pan=60, rev=60); S.inst('bell', 14, 1, vol=90, pan=80, rev=80)
    S.inst('str', 48, 2, vol=96, pan=50, rev=70); S.inst('glk', 9, 3, vol=90, pan=84, rev=80)
    run = [(i * 0.125, 0.125, K.deg(i, 5)) for i in range(8)]
    S.notes('glk', run, 80)
    for (t, d, c) in bars_chords([[(0, 2), (3, 1), (4, 1)], [(0, 4)]], 0):
        for x in voicing(chord_pcs(K, c), 65, 4): S.n('brass', t + 1, d * 0.9, x, 96)
    S.notes('brass', mel("F5:.5 A5:.5 C6:1 A5:.5 C6:.5 | F6:4", 1), 108, tr=0)
    S.notes('bell', [(b, d, n) for (b, d, n) in mel("F5:.5 A5:.5 C6:1 A5:.5 C6:.5 | F6:4", 1)], 80)
    for x in voicing(chord_pcs(K, (0, 4)), 60, 5): S.n('str', 8, 6, x, 90)
    for (o, n, v) in [(1, 49, 110), (1, 36, 110), (5, 49, 100), (5, 36, 110), (4, 38, 90), (4.5, 38, 96), (8, 49, 120), (8, 36, 120), (8, 57, 100)]: S.drum(o, n, v)
    return S

def clear3():   # stage clear, short and crisp like an 8-bit era course clear: quick triplet run up, punchy brass hits, bright last chord
    random.seed(5); K = Key('F'); S = Song(4 * 4); S.kit = 16; S.drumvol = 96; S.drumrev = 25
    S.inst('sq', 80, 0, vol=92, pan=56, rev=25); S.inst('brass', 61, 1, vol=112, pan=64, rev=35)
    S.inst('bell', 14, 2, vol=84, pan=80, rev=60); S.inst('bs', 38, 3, vol=100, pan=64, rev=10)
    run = [0, 2, 4, 7, 9, 11, 14, 16, 18]   # F A C F A C F A C (scale degrees)
    S.notes('sq', [(i / 3 * 0.5, 0.16, K.deg(d, 4)) for i, d in enumerate(run)], 96)
    hits = [(1.5, 0.3, (3, 'IV')), (2.0, 0.3, (4, 'V')), (2.5, 1.5, (0, 'I'))]
    for (t, d, (deg, _)) in hits:
        for x in voicing(chord_pcs(K, (deg, 4)), 67, 4): S.n('brass', t, d, x, 104 if d > 1 else 96)
        S.n('bs', t, d * 0.9, 36 + ((chord_pcs(K, (deg, 4))[0] - 36) % 12), 96)
    S.notes('sq', mel("C6:.5 | F6:1.5", 0)[:0] + [(1.5, 0.3, 79 + 5), (2.0, 0.3, 79 + 7), (2.5, 1.6, 89)], 100)
    S.notes('bell', [(2.5, 2.5, 89), (2.5, 2.5, 84), (2.5, 2.5, 81)], 70)
    for (o, n, v) in [(1.5, 38, 96), (2.0, 38, 100), (2.5, 49, 120), (2.5, 36, 120), (0, 36, 90), (0.5, 42, 50), (1.0, 42, 60)]: S.drum(o, n, v)
    return S
