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

def credits():   # end credits, not looped: the whole soundtrack as one orchestral suite. The theme, then a tune from each world handed round the orchestra, then the theme again with everybody
    random.seed(77); S = Song(70 * 4); S.kit = 48; S.drumvol = 88; S.drumrev = 70; S.hall = (0.82, 0.28, 0.95, 0.62)
    F, Bb, Gm, G, C = Key('F'), Key('Bb'), Key('G', 'minor'), Key('G'), Key('C')
    S.tempo = [(0, 126), (43 * 4, 126), (44 * 4, 116), (59 * 4, 112), (60 * 4, 100), (63 * 4, 84), (64 * 4, 92), (70 * 4, 74)]
    # seating: high strings left, low strings right, winds in the middle, brass and percussion behind
    seat = dict(vln1=(48, 88, 40, 72), vln2=(49, 80, 50, 78), vla=(49, 78, 66, 75), vc=(48, 88, 84, 68), cb=(43, 92, 92, 60), solo=(40, 70, 46, 82), cello=(42, 92, 80, 74), pizz=(45, 96, 62, 62), trem=(44, 76, 60, 78),
                harp=(46, 92, 28, 74), fl=(73, 92, 56, 76), picc=(72, 66, 60, 78), ob=(68, 80, 70, 74), eh=(69, 90, 72, 76), cl=(71, 86, 52, 72), bn=(70, 90, 76, 64), hn=(60, 92, 38, 84), tpt=(56, 84, 72, 78), tbn=(57, 80, 88, 76), tba=(58, 82, 94, 66),
                choir=(52, 84, 64, 92), cel=(8, 82, 26, 82), glk=(9, 70, 32, 82), bell=(14, 78, 96, 90), timp=(47, 92, 60, 74), box=(10, 127, 64, 80))
    chs = [c for c in range(60) if c % 16 != 9]
    for (nm, (pr, vol, pan, rev)), c in zip(seat.items(), chs): S.inst(nm, pr, c, vol=vol, pan=pan, rev=rev)
    def tune(names, lst, key):   # [(player, octave shift, velocity, legato)]
        for (nm, k, v, lg) in names: S.notes(nm, up(lst, k), v, key=key, legato=lg)
    def bed(key, cs, v=50, low=True, hi=False):   # sustained string choir, voiced across the sections
        for (t, d, c) in cs:
            pc = chord_pcs(key, c); a = voicing(pc, 62, 3); b = voicing(pc, 53, 2); root = 36 + ((pc[0] - 36) % 12)
            S.n('vln2', t, d * 0.99, a[2] + (12 if hi else 0), v, hum=False); S.n('vln2', t, d * 0.99, a[1] + (12 if hi else 0), v - 4, hum=False)
            S.n('vla', t, d * 0.99, a[0], v, hum=False); S.n('vla', t, d * 0.99, b[1], v - 4, hum=False)
            if low: S.n('vc', t, d * 0.99, root + 12, v + 6, hum=False); S.n('cb', t, d * 0.99, root if root >= 38 else root + 12, v + 8, hum=False)
    def brass(key, cs, v=60):   # chorale: horns, trombones, tuba
        for (t, d, c) in cs:
            pc = chord_pcs(key, c); a = voicing(pc, 58, 3); root = 36 + ((pc[0] - 36) % 12)
            for m in a: S.n('hn', t, d * 0.96, m, v, hum=False)
            S.n('tbn', t, d * 0.96, a[0] - 12 if a[0] - 12 >= 42 else a[0], v, hum=False); S.n('tbn', t, d * 0.96, a[1] - 12 if a[1] - 12 >= 42 else a[1], v - 4, hum=False); S.n('tba', t, d * 0.96, root, v + 4, hum=False)
    def gliss(b, key, deg=0, v=52, down=False):   # one beat of harp sweeping into the bar line
        ns = [key.deg(deg + q, 3) for q in range(0, 21)]
        for q, m in enumerate(ns[::-1] if down else ns): S.n('harp', b + q * 0.05, 1.5, m, v + q)
    def timproll(b0, b1, n, v0, v1):
        k = int((b1 - b0) * 8)
        for q in range(k): S.n('timp', b0 + q / 8, 0.2, n, int(v0 + (v1 - v0) * q / k))
    def cymroll(b0, b1, v):   # suspended cymbal growing into the downbeat, then the crash
        k = int((b1 - b0) * 6)
        for q in range(k): S.drum(b0 + q / 6, 59, int(12 + (v - 12) * (q / k) ** 2))
    def hit(b, v): S.drum(b, 49, v); S.drum(b, 57, v - 14); S.drum(b, 36, v - 6)

    # bars 0-1: the hall wakes up. Strings shimmer, horn remembers the first three notes
    in2 = bars_chords([[(0, 4)], [(4, 4, 's')]], 0); bed(F, in2, 48, hi=True)
    for m in (77, 81, 84): S.n('trem', 0, 8, m, 44)
    S.swell('trem', 0, 7.5, 40, 110); S.swell('vln2', 0, 7.5, 60, 120); S.swell('vla', 0, 7.5, 60, 120)
    S.notes('hn', mel("C4:1 F4:1 A4:1 C5:1 | C5:3 r:1", 0), 78); S.notes('glk', mel("r:2 C6:1 F6:1 | G6:2 r:2", 0), 46); gliss(6.9, F, 4); timproll(6, 8, 41, 24, 62); cymroll(5, 8, 52)
    # bars 2-9 Wax Hills: Chorong's theme, first violins and flute, harp underneath, cellos sing the counter line
    m, ch = theme_bars(F, 2); a8 = [x for x in m if x[0] < 40]; c8 = [x for x in ch if x[0] < 40]
    S.drum(8, 49, 48); tune([('vln1', 12, 84, 1.0), ('solo', 0, 60, 0.98), ('fl', 12, 66, 0.97)], a8, F); tune([('ob', 0, 62, 0.97)], [x for x in a8 if x[0] >= 24], F)
    arp(S, 'harp', F, c8, [0, 2, 4, 6, 5, 4, 3, 1], 0.5, 58, 58); bed(F, c8, 46); S.notes('cello', [x for x in mel(COUNTER, 2) if x[0] < 40], 66)
    for b in range(2, 10, 2): S.swell('vln1', b * 4, b * 4 + 4, 88, 122); S.swell('vln1', b * 4 + 4, b * 4 + 8, 122, 92)
    for b in (2, 4, 6, 8): S.n('timp', b * 4, 1.5, 41, 48)
    # bars 10-17 Slime Swamp: plucked strings tiptoe, clarinet and bassoon joke with each other
    gliss(39, Bb, 4, 44); A = at(mel(BUB_A, 0), 10); ac = bars_chords(BUB_AC, 10); h1 = [x for x in A if x[0] < 56]; h2 = [x for x in A if x[0] >= 56]
    tune([('cl', -12, 88, 0.72)], h1, Bb); tune([('bn', -24, 88, 0.72), ('picc', 0, 62, 0.7), ('ob', -12, 74, 0.72)], h2, Bb); tune([('glk', 0, 40, 0.6)], [x for x in h2 if x[1] >= 1], Bb)
    bass(S, 'pizz', Bb, ac, ((0, 0.5, 0), (2, 0.5, 2)), 41, 88); bass(S, 'cb', Bb, ac, ((0, 0.4, 0), (2, 0.4, 2)), 38, 66)
    for (t, d, c) in ac:
        for o in ((1, 3) if d == 4 else (1,)):
            for n in voicing(chord_pcs(Bb, c), 62, 3): S.n('pizz', t + o, 0.4, n, 68); S.n('hn', t + o, 0.3, n, 34)
    drumpat(S, 10, 8, [(1, 81, 30), (3, 81, 34)]); S.notes('fl', mel("r:3 F6:.25 G6:.25 A6:.25 Bb6:.25 | C7:.5 r:3.5", 13), 66); bed(Bb, bars_chords(BUB_AC[4:], 14), 34, low=False)
    # bars 18-25 Marble Valley: the lonely tune in minor. English horn first, then a solo cello with the violins above
    e = mel(EPI[3][0], 18); ec = bars_chords(EPI[3][1], 18); S.swell('vln2', 72, 73, 70, 92); S.swell('vla', 72, 73, 70, 92)
    tune([('eh', -12, 86, 0.99)], [x for x in e if x[0] < 88], Gm); tune([('cello', -12, 92, 0.99), ('vln1', 0, 74, 1.0), ('fl', 0, 54, 0.98)], [x for x in e if x[0] >= 88], Gm)
    bed(Gm, ec, 46); arp(S, 'cel', Gm, ec, [4, 2, 5, 3], 0.5, 76, 42); arp(S, 'harp', Gm, ec, [0, 2, 4, 2], 1, 52, 50); S.swell('vln1', 88, 100, 70, 122); S.swell('vln1', 100, 104, 122, 100)
    gliss(103, G, 4, 50); cymroll(100, 104, 40); timproll(102, 104, 38, 24, 56)
    # bars 26-33 Mallang Forest: warm major again. Woodwinds in thirds, violins answer
    e = mel(EPI[4][0], 26); ec = bars_chords(EPI[4][1], 26); p1 = [x for x in e if x[0] < 120]; p2 = [x for x in e if x[0] >= 120]
    tune([('fl', 0, 84, 0.86), ('ob', 0, 62, 0.86)], p1, G); tune([('cl', 0, 64, 0.86)], thirds(p1), G); tune([('vln1', 0, 88, 0.96), ('vln2', 0, 60, 0.96), ('hn', -12, 70, 0.94), ('fl', 12, 62, 0.9)], p2, G); tune([('cl', 0, 60, 0.9)], thirds(p2), G)
    bass(S, 'pizz', G, ec, ((0, 0.6, 0), (2, 0.6, 2)), 40, 82); bass(S, 'vc', G, ec, ((0, 1.9, 0), (2, 1.9, 2)), 43, 60); bass(S, 'cb', G, ec, ((0, 1.6, 0), (2, 1.6, 2)), 38, 60); bed(G, ec, 44, low=False)
    arp(S, 'harp', G, ec, [0, 2, 4, 5, 4, 2, 3, 1], 0.5, 60, 52); drumpat(S, 26, 8, [(0, 36, 34), (2, 36, 28), (1, 81, 24), (3, 81, 28)])
    # bars 34-41 Click Tower: the toy march grows up. Trumpets, side drum, then the whole brass
    M = at(mel(MAR_A, 0), 34); mc = bars_chords(MAR_AC, 34); p1 = [x for x in M if x[0] < 152]; p2 = [x for x in M if x[0] >= 152]
    cymroll(134, 136, 56); hit(136, 74); tune([('tpt', 0, 88, 0.76)], p1, C); tune([('tpt', 0, 94, 0.8), ('vln1', 12, 86, 0.9), ('picc', 12, 66, 0.76), ('hn', -12, 76, 0.86)], p2, C); tune([('tpt', 0, 68, 0.76), ('ob', 0, 60, 0.8)], thirds(M), C)
    bass(S, 'tba', C, mc, ((0, 0.6, 0), (1, 0.4, 2), (2, 0.6, 0), (3, 0.4, 2)), 36, 76); bass(S, 'cb', C, mc, ((0, 0.6, 0), (1, 0.4, 2), (2, 0.6, 0), (3, 0.4, 2)), 38, 82); bass(S, 'vc', C, mc, tuple((q / 2, 0.4, (0, 4, 2, 4)[q % 4]) for q in range(8)), 43, 66)
    for (t, d, c) in mc:
        for q in range(int(d)):
            for n in voicing(chord_pcs(C, c), 60, 3): S.n('vla', t + q + 0.5, 0.35, n, 58); S.n('tbn', t + q + 0.5, 0.3, n, 46)
    SN = [(0, 38, 54), (0.5, 38, 34), (0.75, 38, 32), (1, 38, 58), (1.5, 38, 34), (1.75, 38, 34), (2, 38, 50), (2.25, 38, 32), (2.5, 38, 38), (2.75, 38, 34), (3, 38, 62), (3.5, 38, 42)]
    drumpat(S, 34, 8, SN); drumpat(S, 34, 8, [(0, 36, 58), (2, 36, 50)]); S.drum(152, 49, 66)
    for b in range(34, 42): S.n('timp', b * 4, 0.6, 36, 62); S.n('timp', b * 4 + 2, 0.6, 43, 54)
    # bars 42-43: hold your breath
    bc = bars_chords([[(1, 4, '7')], [(4, 4, '7')]], 42); bed(G, bc, 62, hi=True); brass(G, bc, 58); S.notes('vln1', mel("G5:.5 A5:.5 Bb5:.5 C6:.5 D6:1 F6:1 | E6:.5 F6:.5 G6:.5 A6:.5 Bb6:1 C7:1", 42), 84, key=G)
    for nm in ('vln1', 'vln2', 'vla', 'hn', 'tbn'): S.swell(nm, 168, 176, 72, 127)
    timproll(172, 176, 38, 34, 92); cymroll(171, 176, 84); gliss(174.9, G, 4, 66)
    # bars 44-59: the theme, a whole step higher, everybody. First half sweeps along, second half opens out
    m, ch = theme_bars(G, 44); hit(176, 92)
    for nm in ('vln1', 'vln2', 'vla', 'hn', 'tbn'): S.swell(nm, 176, 177, 127, 120)
    a1 = [x for x in m if x[0] < 208]; a2 = [x for x in m if x[0] >= 208]; k1 = [x for x in ch if x[0] < 208]; k2 = [x for x in ch if x[0] >= 208]
    tune([('vln1', 12, 98, 1.0), ('solo', 12, 58, 1.0), ('fl', 12, 74, 0.98), ('ob', 0, 66, 0.98), ('hn', -12, 78, 0.97), ('choir', 0, 74, 1.0)], a1, G); S.notes('cello', [x for x in mel(COUNTER, 44) if x[0] < 208], 78, key=G)
    bed(G, k1, 60); arp(S, 'harp', G, k1, [0, 2, 4, 6, 7, 6, 4, 2], 0.5, 58, 62); arp(S, 'cel', G, k1, [4, 2, 5, 2], 0.5, 84, 40)
    for (t, d, c) in k1: S.n('timp', t, 1.5, 43 if c[0] in (0, 3, 5) else 38, 66)
    drumpat(S, 44, 8, [(0, 36, 48), (2, 36, 38), (2, 81, 30)])
    cymroll(204, 208, 80); timproll(206, 208, 38, 40, 86); gliss(207, G, 0, 62); hit(208, 96)     # bar 52: the night sky, first fireworks
    tune([('vln1', 12, 104, 1.0), ('vln2', 0, 78, 1.0), ('fl', 12, 78, 0.98), ('picc', 12, 52, 0.96), ('tpt', 0, 82, 0.95), ('hn', -12, 86, 0.97), ('choir', 0, 90, 1.0), ('choir', -12, 78, 1.0), ('glk', 12, 44, 0.9)], a2, G); S.notes('cello', [x for x in mel(COUNTER, 44) if x[0] >= 208], 86, key=G)
    bed(G, k2, 70); brass(G, k2, 60); arp(S, 'harp', G, k2, [0, 2, 4, 6, 8, 6, 4, 2], 0.5, 58, 66)
    for (t, d, c) in k2:
        S.n('timp', t, 1.2, 43 if c[0] in (0, 3, 5) else 38, 78)
        for q in range(int(d * 4)): S.n('vla', t + q / 4, 0.24, voicing(chord_pcs(G, c), 64, 3)[q % 3], 50)
    drumpat(S, 52, 8, [(0, 36, 62), (2, 36, 48), (1, 81, 34), (3, 81, 34)]); S.drum(56 * 4, 49, 78); S.n('bell', 208, 4, 67, 70); S.n('bell', 224, 4, 71, 62)
    # bars 60-63: the last line once more, broad
    timproll(238, 240, 38, 40, 90); cymroll(236, 240, 86); hit(240, 98); m3 = mel("A5:1 C6:1 F6:1.5 E6:.5 | D6:2 C6:1 A5:1 | Bb5:1 D6:1 E6:1 G6:1 | F6:4", 60); k3 = bars_chords([[(0, 4)], [(5, 4)], [(1, 2, '7'), (4, 2, '7')], [(0, 4)]], 60)
    tune([('vln1', 0, 108, 1.0), ('vln2', -12, 84, 1.0), ('fl', 0, 80, 0.98), ('tpt', -12, 92, 0.96), ('hn', -24, 96, 0.97), ('choir', -12, 98, 1.0), ('bell', -12, 58, 1.0)], m3, G); bed(G, k3, 76); brass(G, k3, 68); arp(S, 'harp', G, k3[:-1], [0, 2, 4, 6, 8, 6, 4, 2], 0.5, 58, 66)
    for (t, d, c) in k3: S.n('timp', t, 1.2, 43 if c[0] in (0, 3, 5) else 38, 84)
    timproll(250, 252, 38, 46, 98); cymroll(248, 252, 92); hit(252, 104); S.n('timp', 252, 3, 43, 104)
    # bars 64-69: the sound settles and the music box has the last word
    en = bars_chords([[(3, 4)], [(0, 4)], [(3, 4)], [(0, 12)]], 64); en = en[:3] + [(67 * 4, 12, (0, 12))]; bed(G, en, 50, hi=True); pad(S, 'choir', G, en, 62, 46, 3)
    for nm in ('vln2', 'vla', 'vc', 'cb', 'choir'): S.swell(nm, 256, 266, 118, 98); S.swell(nm, 268, 279, 98, 40)
    S.notes('hn', mel("D4:2 F4:2 | A4:4", 64), 60, key=G); arp(S, 'harp', G, en[:3], [0, 2, 4, 6], 1, 58, 48); S.notes('fl', mel("F5:2 Bb5:2 | A5:4", 64), 58, key=G)
    S.notes('box', mel("r:4 | r:2 C5:1 F5:1 | A5:1.5 G5:.5 F5:1 D5:1 | F5:2 C6:1 A5:1 | F6:4", 65), 112, key=G); S.n('glk', 278, 3, 91, 34); S.n('pizz', 278, 1, 43, 54)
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


# ═════════════════════════════ new songs: each has its own tune (written in F major degrees, moved into the key given)
def tri(text):   # triplet notation: every token is a third of a beat, '-' holds, 'r' rests
    out = []
    for tok in text.replace('|', ' ').split():
        if tok == '-': out[-1][1] += 1
        else: out.append([tok, 1])
    return ' '.join(f'{n}:{d/3:.6f}' for n, d in out)

def song(bars, seed, kit=0, dv=84, dr=30):
    random.seed(seed); S = Song(bars * 4); S.kit = kit; S.drumvol = dv; S.drumrev = dr; return S

def at(lst, bar): return [(b + bar * 4, d, n) for (b, d, n) in lst]
def up(lst, k): return [(b, d, n + k) for (b, d, n) in lst]
def thirds(lst):   # harmony a diatonic third below, still written in F major
    sc = [0, 2, 4, 5, 7, 9, 11]; out = []
    for (b, d, n) in lst:
        o, r = divmod(n - 65, 12)
        if r not in sc: continue
        i = sc.index(r) - 2; oo, i = divmod(i, 7); out.append((b, d, 65 + 12 * (o + oo) + sc[i]))
    return out
def fills(S, bars, notes=(38, 38, 45, 47, 48, 50), start=2.5, vel=62):
    for b in bars:
        for i, n in enumerate(notes): S.drum(b * 4 + start + i * 0.25, n, vel + i * 4)
def crash(S, bars, vel=88):
    for b in bars: S.drum(b * 4, 49, vel)

DASH_A = ("C5:.5 F5:.5 A5:.5 G5:1 F5:.5 D5:1 | C5:.5 F5:.5 A5:.5 C6:1 A5:.5 G5:1 | D5:.5 F5:.5 Bb5:.5 A5:1 G5:.5 F5:1 | G5:1.5 A5:.5 G5:1 r:1 | "
          "C5:.5 F5:.5 A5:.5 G5:1 F5:.5 D5:1 | F5:.5 A5:.5 C6:.5 D6:1 C6:.5 A5:1 | Bb5:.5 A5:.5 G5:.5 F5:1 E5:.5 G5:1 | F5:3 r:1")
DASH_AC = [[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4)], [(0, 4)], [(5, 4)], [(1, 2, '7'), (4, 2)], [(0, 4)]]
DASH_B = ("D6:1.5 C6:.5 A5:1 F5:1 | C6:1.5 Bb5:.5 G5:2 | Bb5:1.5 A5:.5 F5:1 D5:1 | E5:.5 G5:.5 C6:1 r:2 | "
          "D6:1.5 C6:.5 A5:1 F5:1 | E6:1.5 D6:.5 C6:2 | D6:.5 C6:.5 Bb5:.5 A5:.5 G5:.5 A5:.5 Bb5:.5 D6:.5 | C6:1 G5:1 r:2")
DASH_BC = [[(5, 4)], [(4, 4, '7')], [(3, 4)], [(4, 4)], [(5, 4)], [(2, 4)], [(3, 4)], [(4, 4)]]
def dash():   # run! surf-rock drums, eighth-note bass, trumpet and overdriven organ
    K = Key('E'); S = song(32, 101, 8, 90, 26)
    S.inst('tpt', 56, 0, vol=122, pan=58, rev=40); S.inst('org', 16, 1, vol=78, pan=80, rev=35, cho=30); S.inst('bass', 33, 2, vol=112, pan=64, rev=10)
    S.inst('gtr', 27, 3, vol=84, pan=40, rev=35, cho=30); S.inst('lead', 81, 4, vol=98, pan=70, rev=45); S.inst('pno', 2, 5, vol=80, pan=48, rev=35)
    A, B = mel(DASH_A, 0), mel(DASH_B, 0); ac = lambda b: bars_chords(DASH_AC, b); bc = lambda b: bars_chords(DASH_BC, b)
    intro = bars_chords([[(0, 4)], [(3, 4)], [(0, 4)], [(4, 4)]], 0); allc = intro + ac(4) + bc(12) + ac(20) + bars_chords([[(3, 4)], [(4, 4)], [(5, 4)], [(4, 4)]], 28)
    bass(S, 'bass', K, allc, tuple((i * 0.5, 0.42, (0, 0, 4, 0, 2, 0, 4, 2)[i]) for i in range(8)), 33, 88)
    strum(S, 'gtr', K, allc, [(0.5, 0.2, True), (1.5, 0.2, True), (2.5, 0.2, True), (3.5, 0.2, True)], 60, 66)
    strum(S, 'pno', K, ac(20) + bc(12), [(0, 0.3, True), (0.75, 0.3, False), (1.5, 0.3, True), (2.75, 0.3, False), (3.5, 0.3, True)], 64, 54)
    pad(S, 'org', K, bc(12), 62, 52)
    S.notes('tpt', at(A, 4), 92, key=K, legato=0.82); S.notes('lead', at(B, 12), 88, key=K, legato=0.92); S.notes('tpt', up(at(B, 12), -12), 60, key=K, legato=0.85)
    S.notes('tpt', at(A, 20), 96, key=K, legato=0.82); S.notes('org', at(thirds(A), 20), 70, key=K, legato=0.85); S.notes('lead', up(at(A, 20), 0), 50, key=K, legato=0.8)
    S.notes('org', mel("F5:.5 r:.5 F5:.5 r:.5 A5:.5 G5:.5 F5:1 | Bb5:.5 r:.5 Bb5:.5 r:.5 D6:.5 C6:.5 Bb5:1 | F5:.5 r:.5 F5:.5 r:.5 A5:.5 G5:.5 F5:1 | G5:.5 A5:.5 Bb5:.5 B5:.5 C6:2", 0), 76, key=K)
    S.notes('tpt', mel("D6:1 Bb5:1 F5:2 | E6:1 C6:1 G5:2 | F6:1 D6:1 A5:1 D6:1 | E6:.5 D6:.5 C6:.5 Bb5:.5 G5:2", 28), 80, key=K, legato=0.85)
    for b in range(32): drumpat(S, b, 1, [(0, 36, 96), (1.5, 36, 78), (2, 36, 90), (1, 38, 92), (2.5, 38, 50), (3, 38, 96)] + [(o / 2, 51 if 12 <= b < 20 else 42, 50 + (12 if o % 2 == 0 else 0)) for o in range(8)])
    fills(S, (3, 11, 19, 27, 31)); crash(S, (0, 4, 12, 20, 28)); return S

BUB_A = ("F5:.5 r:.5 A5:.5 r:.5 C6:.5 A5:.5 F5:1 | G5:.5 r:.5 Bb5:.5 r:.5 D6:1 C6:1 | A5:.5 r:.5 C6:.5 A5:.5 G5:.5 F5:.5 E5:1 | F5:.5 G5:.5 A5:.5 F5:.5 D5:1 C5:1 | "
         "F5:.5 r:.5 A5:.5 r:.5 C6:.5 A5:.5 F5:1 | G5:.5 r:.5 Bb5:.5 r:.5 D6:1 C6:1 | D6:.5 C6:.5 Bb5:.5 A5:.5 G5:.5 E5:.5 D5:.5 E5:.5 | F5:1 C6:1 F5:1 r:1")
BUB_AC = [[(0, 4)], [(1, 4, '7')], [(0, 4)], [(3, 2), (4, 2)], [(0, 4)], [(1, 4, '7')], [(3, 2), (4, 2, '7')], [(0, 4)]]
BUB_B = ("Bb5:1 D6:.5 Bb5:.5 A5:1 F5:1 | G5:1 Bb5:.5 G5:.5 F5:1 D5:1 | E5:.5 F5:.5 G5:.5 A5:.5 Bb5:1 G5:1 | A5:2 C6:2 | "
         "Bb5:1 D6:.5 Bb5:.5 A5:1 F5:1 | D6:1 C6:.5 Bb5:.5 A5:1 D5:1 | G5:.5 A5:.5 Bb5:.5 B5:.5 C6:1 E5:1 | C5:.5 D5:.5 E5:.5 G5:.5 C6:2")
BUB_BC = [[(3, 2), (0, 2)], [(1, 4, '7')], [(4, 4, '7')], [(5, 4)], [(3, 2), (0, 2)], [(3, 2), (5, 2)], [(1, 2, '7'), (4, 2, '7')], [(4, 4)]]
def bubble():   # bouncy and silly: swung whistle and marimba, tuba oom-pah, claps
    K = Key('D'); S = song(32, 102, 0, 84, 30); sw = lambda l: swing(l)
    S.inst('whis', 78, 0, vol=96, pan=60, rev=50); S.inst('mar', 12, 1, vol=104, pan=48, rev=35); S.inst('tuba', 58, 2, vol=108, pan=64, rev=25)
    S.inst('acc', 21, 3, vol=78, pan=82, rev=35); S.inst('xyl', 13, 4, vol=84, pan=76, rev=40); S.inst('clar', 71, 5, vol=92, pan=44, rev=45)
    A, B = mel(BUB_A, 0), mel(BUB_B, 0); intro = bars_chords([[(0, 4)], [(4, 4)], [(0, 4)], [(4, 4)]], 0); ac = lambda b: bars_chords(BUB_AC, b); bc = lambda b: bars_chords(BUB_BC, b)
    allc = intro + ac(4) + bc(12) + ac(20) + bars_chords([[(3, 4)], [(0, 4)], [(1, 4, '7')], [(4, 4, '7')]], 28)
    bass(S, 'tuba', K, allc, ((0, 0.6, 0), (2, 0.6, 2)), 36, 92); strum(S, 'acc', K, allc, [(1, 0.3, True), (3, 0.3, True)], 63, 62)
    S.notes('whis', sw(at(A, 4)), 90, key=K, legato=0.75); S.notes('mar', sw(at(A, 4)), 66, key=K, legato=0.6)
    S.notes('clar', sw(up(at(B, 12), 0)), 88, key=K, legato=0.8); S.notes('xyl', sw(up(at(B, 12), 12)), 44, key=K, legato=0.6)
    S.notes('whis', sw(up(at(A, 20), 12)), 72, key=K, legato=0.75); S.notes('mar', sw(at(A, 20)), 88, key=K, legato=0.6); S.notes('clar', sw(at(thirds(A), 20)), 64, key=K, legato=0.7)
    S.notes('mar', sw(mel("F5:.5 F5:.5 r:1 C5:.5 C5:.5 r:1 | E5:.5 E5:.5 r:1 C5:.5 C5:.5 r:1 | F5:.5 F5:.5 r:1 C5:.5 C5:.5 r:1 | G5:.5 A5:.5 Bb5:.5 G5:.5 E5:1 C5:1", 0)), 86, key=K, legato=0.6)
    S.notes('xyl', sw(mel("D6:.5 r:.5 Bb5:.5 r:.5 F5:1 r:1 | C6:.5 r:.5 A5:.5 r:.5 F5:1 r:1 | Bb5:.5 A5:.5 G5:.5 F5:.5 D5:1 G5:1 | C5:.5 E5:.5 G5:.5 Bb5:.5 C6:1 r:1", 28)), 84, key=K, legato=0.6)
    for b in range(32): drumpat(S, b, 1, [(0, 36, 84), (2, 36, 78), (1, 39, 60), (3, 39, 66), (0.667, 42, 34), (1, 42, 48), (1.667, 42, 34), (2.667, 42, 34), (3, 42, 48), (3.667, 46 if b % 4 == 3 else 42, 40), (0, 76, 40), (2.667, 77, 36)])
    crash(S, (4, 12, 20), 66); return S

SAM_A = ("A5:.75 F5:.75 C5:.5 A5:.75 G5:.75 F5:.5 | G5:.75 F5:.75 D5:.5 F5:2 | Bb5:.75 G5:.75 D5:.5 Bb5:.75 A5:.75 G5:.5 | A5:.75 G5:.75 E5:.5 C5:2 | "
         "A5:.75 F5:.75 C5:.5 A5:.75 G5:.75 F5:.5 | C6:.75 A5:.75 F5:.5 D5:2 | D5:.5 F5:.5 Bb5:.5 A5:.5 G5:.75 E5:.75 C5:.5 | F5:3 r:1")
SAM_AC = [[(0, 4)], [(3, 4)], [(3, 4)], [(4, 4)], [(0, 4)], [(5, 4)], [(3, 2), (4, 2)], [(0, 4)]]
SAM_B = ("C6:1.5 Bb5:.5 A5:1 F5:1 | Bb5:1.5 A5:.5 G5:2 | A5:1.5 G5:.5 F5:1 D5:1 | E5:.5 F5:.5 G5:1 C5:2 | "
         "C6:1.5 Bb5:.5 A5:1 F5:1 | Bb5:1.5 A5:.5 G5:2 | A5:.5 Bb5:.5 A5:.5 G5:.5 F5:1 D5:1 | E5:.5 F5:.5 G5:.5 A5:.5 C6:2")
SAM_BC = [[(5, 4)], [(6, 4)], [(5, 4)], [(4, 4)], [(5, 4)], [(6, 4)], [(3, 4)], [(4, 4)]]
def samba():   # marbles rolling downhill: steel drums, nylon guitar, montuno piano, samba percussion
    K = Key('A', 'minor'); S = song(32, 103, 0, 86, 34)
    S.inst('steel', 114, 0, vol=108, pan=58, rev=45); S.inst('gtr', 24, 1, vol=92, pan=40, rev=35); S.inst('bass', 32, 2, vol=112, pan=64, rev=15)
    S.inst('pno', 0, 3, vol=82, pan=80, rev=40); S.inst('fl', 73, 4, vol=96, pan=66, rev=55); S.inst('glk', 9, 5, vol=62, pan=84, rev=70)
    A, B = mel(SAM_A, 0), mel(SAM_B, 0); intro = bars_chords([[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4)]], 0); ac = lambda b: bars_chords(SAM_AC, b); bc = lambda b: bars_chords(SAM_BC, b)
    allc = intro + ac(4) + bc(12) + ac(20) + bars_chords([[(5, 4)], [(6, 4)], [(0, 4)], [(4, 4)]], 28)
    bass(S, 'bass', K, allc, ((0, 0.7, 0), (1.5, 0.4, 2), (2, 0.7, 2), (3.5, 0.4, 0)), 33, 90); strum(S, 'gtr', K, allc, [(0, 0.3, True), (0.75, 0.25, False), (1.5, 0.3, True), (2.5, 0.25, False), (3.25, 0.3, True)], 60, 64)
    arp(S, 'pno', K, ac(20) + bc(12), [0, 2, 4, 2, 5, 4, 2, 4], 0.5, 72, 54, dur=0.35)
    S.notes('steel', at(A, 4), 94, key=K, legato=0.95); S.notes('fl', at(B, 12), 90, key=K, legato=0.95); S.notes('steel', up(at(thirds(B), 12), 0), 56, key=K)
    S.notes('steel', at(A, 20), 96, key=K); S.notes('fl', up(at(A, 20), 12), 60, key=K); S.notes('glk', [(b, d, n + 12) for (b, d, n) in at(A, 20) if d >= 2], 60, key=K)
    S.notes('steel', mel("C6:.75 A5:.75 F5:.5 r:2 | D6:.75 A5:.75 F5:.5 r:2 | Bb5:.75 F5:.75 D5:.5 r:2 | C6:.75 G5:.75 E5:.5 G5:1 r:1", 0), 84, key=K)
    S.notes('fl', mel("A5:.5 F5:.5 D5:.5 F5:.5 A5:2 | Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5:2 | C6:.5 A5:.5 F5:.5 A5:.5 C6:2 | C6:.5 Bb5:.5 G5:.5 E5:.5 C5:2", 28), 82, key=K)
    for b in range(32): drumpat(S, b, 1, [(0, 36, 70), (1.5, 36, 60), (2, 36, 84), (3.5, 36, 60)] + [(i / 4, 82, 30 + (16 if i % 4 in (0, 3) else 0)) for i in range(16)] + [(o, 76, 58) for o in ((0, .75, 1.5, 2.5, 3.25) if b % 2 == 0 else (0.5, 1.25, 2, 2.75, 3.5))] + ([(1, 63, 60), (1.75, 64, 54), (3, 63, 62), (3.5, 62, 50), (3.75, 64, 58)] if b >= 4 else []))
    fills(S, (11, 19, 27, 31), (65, 66, 65, 65, 66, 66)); crash(S, (4, 12, 20), 70); return S

MAR_A = ("C5:.75 C5:.25 F5:1 F5:.75 G5:.25 A5:1 | A5:.75 Bb5:.25 C6:1 A5:1 F5:1 | D5:.75 D5:.25 G5:1 G5:.75 A5:.25 Bb5:1 | A5:1 G5:1 C5:2 | "
         "C5:.75 C5:.25 F5:1 F5:.75 G5:.25 A5:1 | C6:1 D6:1 C6:1 A5:1 | Bb5:.75 A5:.25 G5:1 E5:.75 D5:.25 E5:1 | F5:1 F5:.5 F5:.5 F5:1 r:1")
MAR_AC = [[(0, 4)], [(0, 4)], [(1, 4)], [(4, 4)], [(0, 4)], [(0, 2), (5, 2)], [(1, 2), (4, 2)], [(0, 4)]]
MAR_B = ("A5:2 F5:1 A5:1 | G5:3 D5:1 | Bb5:2 G5:1 Bb5:1 | A5:3 C5:1 | D5:1 F5:1 Bb5:1 D6:1 | C6:2 A5:1 F5:1 | G5:1 A5:1 G5:1 E5:1 | F5:3 r:1")
MAR_BC = [[(0, 4)], [(1, 4)], [(4, 4, '7')], [(0, 4)], [(3, 4)], [(0, 4)], [(4, 4, '7')], [(0, 4)]]
def march():   # toy army: piccolo, muted trumpets, tuba, rolling snare
    K = Key('Bb'); S = song(32, 104, 48, 92, 45)
    S.inst('picc', 72, 0, vol=96, pan=74, rev=50); S.inst('tpt', 56, 1, vol=104, pan=50, rev=50); S.inst('tuba', 58, 2, vol=110, pan=64, rev=35)
    S.inst('horn', 60, 3, vol=88, pan=44, rev=55); S.inst('box', 10, 4, vol=80, pan=84, rev=60); S.inst('str', 48, 5, vol=84, pan=64, rev=60)
    A, B = mel(MAR_A, 0), mel(MAR_B, 0); intro = bars_chords([[(0, 4)], [(0, 4)], [(4, 4)], [(4, 4)]], 0); ac = lambda b: bars_chords(MAR_AC, b); bc = lambda b: bars_chords(MAR_BC, b)
    allc = intro + ac(4) + bc(12) + ac(20) + bars_chords([[(3, 4)], [(0, 4)], [(4, 4)], [(4, 4)]], 28)
    bass(S, 'tuba', K, allc, ((0, 0.6, 0), (1, 0.4, 2), (2, 0.6, 0), (3, 0.4, 2)), 34, 92); strum(S, 'horn', K, allc, [(0.5, 0.25, True), (1.5, 0.25, True), (2.5, 0.25, True), (3.5, 0.25, True)], 58, 58)
    S.notes('tpt', up(at(A, 4), 0), 92, key=K, legato=0.7); S.notes('str', at(B, 12), 84, key=K, legato=0.98); S.notes('box', up(at(B, 12), 12), 62, key=K); pad(S, 'horn', K, bc(12), 55, 48, 3)
    S.notes('tpt', at(A, 20), 94, key=K, legato=0.7); S.notes('tpt', at(thirds(A), 20), 66, key=K, legato=0.7); S.notes('picc', up(at(A, 20), 12), 78, key=K, legato=0.75)
    S.notes('tpt', mel("C5:.5 C5:.25 C5:.25 C5:.5 F5:.5 C5:2 | F5:.5 F5:.25 F5:.25 F5:.5 A5:.5 F5:2 | C5:.5 C5:.25 C5:.25 C5:.5 E5:.5 G5:2 | C6:1 G5:1 E5:1 C5:1", 0), 90, key=K, legato=0.8)
    S.notes('picc', mel("D6:.5 C6:.5 Bb5:.5 A5:.5 Bb5:2 | C6:.5 Bb5:.5 A5:.5 G5:.5 A5:2 | G5:.5 A5:.5 Bb5:.5 C6:.5 D6:1 Bb5:1 | C6:1 G5:.5 E5:.5 C5:2", 28), 84, key=K)
    for b in range(32):
        soft = 12 <= b < 20; v = 0.7 if soft else 1
        drumpat(S, b, 1, [(0, 36, int(92 * v)), (2, 36, int(86 * v))] + [(o, 38, int(x * v)) for (o, x) in ((0, 70), (0.5, 48), (0.75, 44), (1, 84), (1.5, 50), (1.75, 46), (2, 66), (2.25, 46), (2.5, 52), (2.75, 46), (3, 88), (3.5, 58))])
    crash(S, (0, 4, 20, 28), 78); return S

CHA_A = ("F5:.5 F5:.5 r:.5 A5:.5 G5:.5 F5:.5 C5:1 | F5:.5 F5:.5 r:.5 A5:.5 Bb5:.5 A5:.5 F5:1 | D5:.5 D5:.5 r:.5 F5:.5 G5:.5 A5:.5 Bb5:1 | C6:1.5 Bb5:.5 G5:2 | "
         "F5:.5 F5:.5 r:.5 A5:.5 G5:.5 F5:.5 C5:1 | F5:.5 F5:.5 r:.5 A5:.5 Bb5:.5 A5:.5 F5:1 | D6:.5 D6:.5 r:.5 Bb5:.5 A5:.5 Bb5:.5 D6:1 | C6:.5 Bb5:.5 G5:.5 E5:.5 C5:2")
CHA_AC = [[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4)], [(0, 4)], [(5, 4)], [(3, 4)], [(4, 4)]]
CHA_B = ("C6:3 A5:1 | Bb5:2 G5:2 | A5:3 F5:1 | G5:1 A5:1 Bb5:1 G5:1 | C6:3 A5:1 | D6:2 Bb5:2 | C6:1 Bb5:1 A5:1 F5:1 | G5:2 r:2")
CHA_BC = [[(5, 4)], [(6, 4)], [(5, 4)], [(3, 4)], [(5, 4)], [(3, 4)], [(0, 4)], [(4, 4)]]
def chase():   # something is right behind you: racing strings, toms, synth bass, horns
    K = Key('D', 'minor'); S = song(24, 105, 16, 92, 34)
    S.inst('str', 48, 0, vol=82, pan=52, rev=45); S.inst('horn', 61, 1, vol=124, pan=62, rev=45); S.inst('bass', 38, 2, vol=106, pan=64, rev=8)
    S.inst('pizz', 45, 3, vol=92, pan=82, rev=40); S.inst('lead', 81, 4, vol=104, pan=70, rev=40); S.inst('timp', 47, 5, vol=96, pan=64, rev=50)
    A, B = mel(CHA_A, 0), mel(CHA_B, 0); ac = lambda b: bars_chords(CHA_AC, b); bc = lambda b: bars_chords(CHA_BC, b); allc = ac(0) + bc(8) + ac(16)
    for (t, d, c) in allc:
        pcs = chord_pcs(K, c); r0 = 50 + ((pcs[0] - 50) % 12); r1 = 50 + ((pcs[2] - 50) % 12)
        for i in range(int(d * 4)): S.n('str', t + i * 0.25, 0.2, (r0, r0 + 12, r1, r0 + 12)[i % 4], 56 + (18 if i % 4 == 0 else 0))
    bass(S, 'bass', K, allc, tuple((i * 0.5, 0.36, 0 if i % 4 != 3 else 4) for i in range(8)), 33, 92)
    S.notes('horn', at(A, 0), 90, key=K, legato=0.75); S.notes('lead', at(B, 8), 86, key=K, legato=0.95); S.notes('horn', up(at(B, 8), -12), 72, key=K); S.notes('horn', at(A, 16), 94, key=K, legato=0.75); S.notes('lead', up(at(A, 16), 0), 64, key=K, legato=0.8)
    S.notes('pizz', up(at(A, 16), 12), 60, key=K, legato=0.5)
    for b in range(24): drumpat(S, b, 1, [(0, 36, 98), (0.75, 36, 70), (2, 36, 90), (2.75, 36, 70), (1, 38, 94), (3, 38, 98)] + [(i / 4, 42, 34 + (18 if i % 4 == 0 else 0)) for i in range(16)] + [(0, 41, 60), (1.5, 43, 54), (3.5, 45, 58)])
    for b in range(0, 24, 4): S.n('timp', b * 4, 1, 38, 88)
    fills(S, (7, 15, 23)); crash(S, (0, 8, 16)); return S

B2_A = ("C5:.5 F5:.25 F5:.25 r:.5 G5:.5 A5:.5 F5:.5 r:1 | D5:.5 F5:.25 F5:.25 r:.5 G5:.5 F5:.5 D5:.5 r:1 | C5:.5 F5:.25 F5:.25 r:.5 G5:.5 A5:.5 F5:.5 r:1 | Bb5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1")
B2_AC = [[(0, 4)], [(3, 4)], [(0, 4)], [(4, 4)]]
B2_B = ("A5:1.5 G5:.5 F5:2 | Bb5:1.5 A5:.5 G5:2 | C6:1 A5:1 F5:1 A5:1 | G5:3 r:1")
B2_BC = [[(5, 4)], [(3, 4)], [(0, 4)], [(4, 4)]]
def boss2():   # slime boss: slithery funk, clavinet, bari sax, wah guitar
    K = Key('C', 'dorian'); S = song(24, 106, 16, 90, 24)
    S.inst('sax', 67, 0, vol=108, pan=56, rev=30); S.inst('clav', 7, 1, vol=96, pan=82, rev=20); S.inst('slap', 36, 2, vol=110, pan=64, rev=8); S.inst('brass', 61, 3, vol=98, pan=46, rev=35); S.inst('org', 17, 4, vol=70, pan=72, rev=40, cho=40)
    A, B = mel(B2_A, 0), mel(B2_B, 0); allc = []
    for b in (0, 4, 16, 20): allc += bars_chords(B2_AC, b)
    bcs = bars_chords(B2_BC, 8) + bars_chords(B2_BC, 12)
    bass(S, 'slap', K, allc + bcs, ((0, 0.4, 0), (0.75, 0.2, 0), (1.5, 0.3, 4), (2.25, 0.2, 0), (2.5, 0.4, 2), (3.25, 0.2, 4), (3.5, 0.4, 0)), 34, 94)
    strum(S, 'clav', K, allc + bcs, [(0.25, 0.15, True), (0.75, 0.15, False), (1.25, 0.2, True), (2, 0.15, True), (2.75, 0.15, False), (3.25, 0.2, True)], 62, 66)
    S.notes('sax', up(at(A, 0), -12), 94, key=K, legato=0.8); S.notes('sax', up(at(A, 4), -12), 96, key=K, legato=0.8); S.notes('brass', at(A, 4), 66, key=K, legato=0.7)
    S.notes('brass', at(B, 8), 88, key=K, legato=0.9); S.notes('brass', at(B, 12), 92, key=K, legato=0.9); S.notes('brass', at(thirds(B), 12), 70, key=K, legato=0.9); pad(S, 'org', K, bcs, 60, 58)
    for b in (16, 20): S.notes('sax', up(at(A, b), -12), 98, key=K, legato=0.8); S.notes('brass', at(A, b), 80, key=K, legato=0.7)
    for b in range(24): drumpat(S, b, 1, [(0, 36, 100), (0.75, 36, 64), (2.5, 36, 92), (1, 38, 96), (3, 38, 98), (1.75, 38, 42), (2.25, 38, 42)] + [(i / 4, 42, 38 + (16 if i % 2 == 0 else 0)) for i in range(16)])
    fills(S, (7, 15, 23)); crash(S, (0, 8, 16)); return S

B3_A = tri("F5 G5 A5 C6 - A5 Bb5 - G5 A5 - F5 | D5 E5 F5 A5 - F5 G5 - E5 F5 - D5 | D5 F5 Bb5 D6 - Bb5 C6 - A5 Bb5 - G5 | A5 G5 F5 E5 - G5 C5 - - - - r | "
           "F5 G5 A5 C6 - A5 Bb5 - G5 A5 - F5 | D5 E5 F5 A5 - F5 G5 - E5 F5 - D5 | Bb5 A5 G5 D6 - Bb5 C6 Bb5 A5 G5 F5 E5 | F5 - - C5 - - F5 - - - - r")
B3_AC = [[(0, 4)], [(5, 4)], [(3, 4)], [(4, 4)], [(0, 4)], [(5, 4)], [(3, 2), (4, 2)], [(0, 4)]]
B3_B = tri("C6 - - A5 - C6 D6 - C6 A5 - F5 | Bb5 - - G5 - Bb5 C6 - Bb5 G5 - E5 | A5 - - F5 - A5 Bb5 - A5 F5 - D5 | E5 F5 G5 A5 G5 A5 C6 - - - - r")
B3_BC = [[(5, 4)], [(6, 4)], [(3, 4)], [(4, 4)]]
def boss3():   # marble boss: galloping triplets, harpsichord, glittering celesta, organ
    K = Key('E', 'minor'); S = song(24, 107, 0, 92, 40)
    S.inst('hps', 6, 0, vol=108, pan=58, rev=45); S.inst('vln', 48, 1, vol=98, pan=70, rev=50); S.inst('cello', 43, 2, vol=108, pan=60, rev=30); S.inst('cel', 8, 3, vol=88, pan=84, rev=70); S.inst('org', 19, 4, vol=72, pan=48, rev=60); S.inst('timp', 47, 5, vol=100, pan=64, rev=55)
    A, B = mel(B3_A, 0), mel(B3_B, 0); allc = bars_chords(B3_AC, 0) + bars_chords(B3_BC, 8) + bars_chords(B3_BC, 12) + bars_chords(B3_AC, 16); t3 = 1 / 3
    bass(S, 'cello', K, allc, tuple((i + o, 0.28, x) for i in range(4) for (o, x) in ((0, 0 if i % 2 == 0 else 2), (2 * t3, 4))), 36, 88)
    for (t, d, c) in allc:
        v = voicing(chord_pcs(K, c), 62, 3)
        for i in range(int(d)):
            for m in v: S.n('vln', t + i + t3, 0.24, m, 54); S.n('vln', t + i + 2 * t3, 0.24, m, 60)
    S.notes('hps', at(A, 0), 92, key=K, legato=0.9); S.notes('vln', at(B, 8), 90, key=K, legato=0.95); S.notes('cel', up(at(B, 8), 12), 60, key=K); S.notes('vln', at(B, 12), 92, key=K); S.notes('hps', at(thirds(B), 12), 78, key=K); S.notes('hps', at(A, 16), 96, key=K, legato=0.9); S.notes('cel', up(at(A, 16), 12), 70, key=K)
    pad(S, 'org', K, bars_chords(B3_BC, 8) + bars_chords(B3_BC, 12), 57, 58, 4)
    for b in range(24): drumpat(S, b, 1, [(0, 36, 96), (2, 36, 90), (1, 38, 74), (3, 38, 82), (2 * t3, 36, 54), (2 + 2 * t3, 36, 58)] + [(i * t3, 54 if i % 3 == 0 else 42, 36 + (16 if i % 3 == 0 else 0)) for i in range(12)])
    for b in range(0, 24, 2): S.n('timp', b * 4, 0.6, 40, 86); S.n('timp', b * 4 + 7 + 2 * t3, 0.3, 35, 70)
    crash(S, (0, 8, 16)); return S

B4_A = ("C5:1 F5:.5 G5:.5 A5:1.5 G5:.5 | F5:.5 G5:.5 F5:.5 D5:.5 C5:2 | D5:1 F5:.5 A5:.5 Bb5:1.5 A5:.5 | G5:1 A5:.5 G5:.5 E5:2 | "
        "C5:1 F5:.5 G5:.5 A5:1.5 C6:.5 | D6:.5 C6:.5 A5:.5 F5:.5 D5:2 | Bb5:.5 A5:.5 G5:.5 F5:.5 G5:.5 E5:.5 C5:.5 E5:.5 | F5:3 r:1")
B4_AC = [[(0, 4)], [(0, 4)], [(3, 4)], [(4, 4)], [(0, 4)], [(5, 4)], [(3, 2), (4, 2)], [(0, 4)]]
B4_B = ("C6:.5 C6:.5 A5:.5 C6:.5 D6:1 C6:1 | Bb5:.5 Bb5:.5 G5:.5 Bb5:.5 C6:1 Bb5:1 | A5:.5 A5:.5 F5:.5 A5:.5 Bb5:1 F5:1 | G5:1 E5:1 C5:2")
B4_BC = [[(0, 4)], [(6, 4)], [(5, 2), (3, 2)], [(4, 4)]]
def boss4():   # old forest: pan pipes over pounding taiko and toms, kalimba, low strings
    K = Key('G', 'minor'); S = song(24, 108, 0, 100, 50)
    S.inst('pan', 75, 0, vol=112, pan=60, rev=60); S.inst('kal', 108, 1, vol=98, pan=84, rev=45); S.inst('cello', 48, 2, vol=100, pan=56, rev=45); S.inst('taiko', 116, 3, vol=112, pan=64, rev=50); S.inst('horn', 60, 4, vol=98, pan=46, rev=60); S.inst('choir', 52, 5, vol=78, pan=64, rev=75)
    A, B = mel(B4_A, 0), mel(B4_B, 0); bcs = bars_chords(B4_BC, 8) + bars_chords(B4_BC, 12); allc = bars_chords(B4_AC, 0) + bcs + bars_chords(B4_AC, 16)
    bass(S, 'cello', K, allc, ((0, 0.4, 0), (0.5, 0.4, 0), (1.5, 0.4, 0), (2, 0.4, 4), (3, 0.4, 2), (3.5, 0.4, 0)), 38, 88); arp(S, 'kal', K, allc, [0, 3, 1, 4, 2, 4, 1, 3], 0.5, 72, 62, dur=0.4)
    S.notes('pan', at(A, 0), 96, key=K, legato=0.92); S.notes('horn', at(B, 8), 92, key=K, legato=0.8); S.notes('horn', at(B, 12), 92, key=K, legato=0.8); S.notes('pan', up(at(B, 12), 12), 70, key=K, legato=0.8); S.notes('pan', at(A, 16), 98, key=K); S.notes('horn', up(at(A, 16), -12), 76, key=K); pad(S, 'choir', K, bcs, 60, 60, 3)
    for b in range(24):
        for (o, n, v) in ((0, 41, 112), (0.75, 45, 72), (1.5, 41, 92), (2, 45, 98), (2.5, 48, 66), (3, 41, 88), (3.5, 48, 84), (3.75, 48, 66)): S.n('taiko', b * 4 + o, 0.4, n, v)
        drumpat(S, b, 1, [(1, 38, 78), (3, 38, 84), (0, 41, 74), (2, 43, 70), (3.25, 47, 50)] + [(i / 2, 70, 44 + (14 if i % 2 == 0 else 0)) for i in range(8)] + [(0.75, 76, 54), (2.25, 77, 54), (3.5, 76, 58)])
    fills(S, (7, 15, 23), (41, 43, 45, 47, 48, 50)); crash(S, (0, 8, 16)); return S
