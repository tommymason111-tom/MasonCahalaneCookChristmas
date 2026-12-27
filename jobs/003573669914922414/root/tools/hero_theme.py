#!/usr/bin/env python3
"""THE SUPERHEROES' MUSIC: one tune, written for this game, and four ways of playing it. Rendered here to one small file a hero (assets/theme/<id>.opus, and .mp3 for what can't play that) and
js/xmas/hero/theme_map.js, which says what's where in it. js/xmas/hero/theme.js plays them. Needs numpy and ffmpeg.
    python3 tools/hero_theme.py [mighty tinsel snow sunny] [--listen DIR: forty-odd seconds of each, to hear]

THE TUNE is eight bars, in degrees of the scale:   1. 3 2 6 | 5 -  1 2 | 3. 5 4 1' | 6 -  7 1' | 2'. 1' 6 4 | 5. 3 5 1' | 6 b7 1' 2' 4' | 2' 1' 2' 7     and SKY, eight more to go over the top of it.
It opens up a third, back a step, up a fifth and back a step, dotted. (Held up against the ones everybody knows, from memory: those go off with a leap of a fourth or a fifth from the bottom, on
repeated notes or in threes, or climb 1 2 b3 b6 in the minor. This does none of those. JimCrawler's in the minor is this one UPSIDE DOWN, 5 b3 4 b7 1, as the right way up came too near one of them.)
TURN is eight bars of something new, with chords of its own, for half way through: quiet, then up and up to where the tune comes back.

Each hero has:  hold (a bar that goes round, while the suit's coming) rise (a bar up to the tune)      calm drive drums tune sky turn (loops, all on the same bars, laid over each other)      hit finish best (once each)
"""
import sys, os, json, hashlib, subprocess, multiprocessing as mp
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hero_band as B
from hero_band import Stage, note, pluck, struck, timp, taiko, snare, crash, swish, tick, SR
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEG = {'1': 0, '2': 2, '3': 4, '4': 5, '5': 7, '6': 9, '7': 11}
def deg(s): s = s.replace('_', ','); o = 12 * (s.count("'") - s.count(',')); s = s.strip("',"); k = -1 if s[0] == 'b' else 1 if s[0] == '#' else 0; return DEG[s[-1]] + k + o
def line(txt):      # "1 1.5, 3 .5 ..." -> [(beat, semitones above home, beats)]
    at, out = 0.0, []
    for w in txt.split(','):
        d, n = w.split(); out.append((at, deg(d), float(n))); at += float(n)
    assert abs(at - 32) < 1e-6, (txt[:20], at); return out
def spots(txt): return [(float(a), deg(d), float(n)) for a, d, n in (w.split() for w in txt.split(','))]
TUNE = line("1 1.5, 3 .5, 2 1, 6 1, 5 3, 1 .5, 2 .5, 3 1.5, 5 .5, 4 1, 1' 1, 6 3, 7 .5, 1' .5, 2' 1.5, 1' .5, 6 1, 4 1, 5 1.5, 3 .5, 5 1, 1' 1, 6 .5, b7 .5, 1' 1, 2' 1, 4' 1, 2' 2, 1' .5, 2' .5, 7 1")
SKY = line("3' 3, 2' .5, 1' .5, 7 2, 2' 2, 1' 3, 7 .5, 6 .5, 1' 2, 6 2, 4' 1.5, 3' .5, 2' 1, 6 1, 3' 1.5, 1' .5, 3' 1, 5' 1, 4' 1, 5' .5, 6' .5, b7' 2, 5' 2, 4' 1, 2' 1")
QUICK = spots("0 1 .4,.75 3 .4,1.5 2 .4,2 6 1.4,3.5 5 2.3,6.5 1 .4,7 2 .4,7.5 3 .9,8.75 5 .4,9.5 4 .4,10 1' 1.4,11.5 6 2.3,14.5 7 .4,15 1' .4,15.5 2' .9,16.75 1' .4,17.5 6 .4,18 4 .9,19 6 .4,19.5 5 .9,20.75 3 .4,21.5 5 .4,22 1' 1.3,23.5 5 .4,24 6 .4,24.5 b7 .4,25 1' .4,25.75 2' .4,26.5 4' .9,27.5 2' 2.3,30 1' .4,30.75 7 .4,31.5 5 .4")
UNDER = line("5 1.5, b3 .5, 4 1, b7_ 1, 1 3, 2 .5, b3 .5, b3 1.5, 1 .5, 2 1, 5_ 1, b6_ 3, 1 .5, b3 .5, 4 1.5, b2 .5, b3 1, b6_ 1, 5_ 1.5, 1 .5, b3 1, 5 1, b6 1, 5 .5, 4 .5, b3 1, 2 1, 2 2, 7_ 2")
MIST = line("1' 4, 2' 2, b3' 2, 1' 3, b7 1, b6 3, 1' 1, b2' 2, 4' 2, b3' 3, 2' 1, 1' 2, 2' 2, 7 4")
TURN = line("1' 1.5, 6 .5, 7 1, 3 1, 5 3, 6 .5, 7 .5, 1' 1.5, 6 .5, 1' 1, 4' 1, 3' 3, 2' .5, 3' .5, b3' 1.5, 1' .5, b3' 1, b6' 1, 4' 1.5, 2' .5, 4' 1, b7' 1, 5' 2, 4' 1, 2' 1, 2' 2, 7 1, 5 1")
DARK = line("b7 3, 1' 1, 2' 2, b7 2, 1' 3, 5 1, 1' 2, b6 2, b6 1.5, 4 .5, 5 1, 1' 1, b2' 3, 1' 1, 1' 2, 2' 2, 7 3, 5 1")
# the chords: (beats, the bass, what's in it), in semitones above home
MAJ = [(4, 0, (0, 4, 7)), (4, 11, (7, 11, 2)), (4, 9, (9, 0, 4)), (4, 5, (5, 9, 0)), (4, 2, (2, 5, 9, 0)), (4, 4, (0, 4, 7)), (2, 5, (5, 9, 0)), (2, 10, (10, 2, 5)), (2, 7, (7, 0, 2)), (2, 7, (7, 11, 2))]
MIN = [(4, 0, (0, 3, 7)), (4, 10, (0, 3, 7)), (4, 8, (8, 0, 3)), (4, 5, (5, 8, 0)), (4, 1, (1, 5, 8)), (4, 7, (0, 3, 7)), (2, 5, (5, 8, 0)), (2, 2, (2, 5, 8)), (4, 7, (7, 11, 2))]
MAJ2 = [(4, 9, (9, 0, 4)), (4, 4, (4, 7, 11)), (4, 5, (5, 9, 0)), (4, 4, (0, 4, 7)), (4, 8, (8, 0, 3)), (4, 10, (10, 2, 5)), (4, 7, (7, 0, 2)), (4, 7, (7, 11, 2))]
MIN2 = [(4, 3, (3, 7, 10)), (4, 10, (10, 2, 5)), (4, 0, (0, 3, 7)), (4, 8, (8, 0, 3)), (4, 5, (5, 8, 0)), (4, 1, (1, 5, 8)), (4, 7, (7, 0, 2)), (4, 7, (7, 11, 2))]

class Band:
    """a hero's own: his key, his speed, and somewhere to keep how loud everybody was"""
    def __init__(s, key, bpm, prog): s.key, s.bpm, s.b, s.prog = key, bpm, 60 / bpm, prog; s.lev = {}
    def stage(s, bars): return Stage(bars * 4 * s.b)
    def chords(s):
        at = 0; out = []
        for n, b, c in s.prog: out.append((at, n, b, c)); at += n
        return out
    def at(s, beat):
        for a, n, b, c in s.chords():
            if a <= beat % 32 < a + n: return b, c
    def put(s, st, who, x, beat, g=1.0, pan=0.0, far=0.4): st.put(x, beat * s.b, g, pan, far); e = s.lev.setdefault((id(st), who), [0.0, st]); e[0] += float((x ** 2).sum()) * g * g
    def low(s, off, lo): return lo + (s.key + off - lo) % 12      # (that note, the first one at or above lo)
    def voice(s, c, lo, n):      # the chord, spread upwards from lo
        P = sorted(s.low(x, lo) for x in c); return [P[i % len(P)] + 12 * (i // len(P)) for i in range(n)]
    def pick(s, c, m): return max(q for q in (s.low(x, 0) + 12 * o for x in c for o in range(10)) if q <= m - 3)      # the note of the chord next under m (at least a third down): the second trumpet
    def play(s, st, kind, L, home, v, n, g=1.0, pan=0.0, far=0.45, legato=0.96, short=0.0, second=0, swell=0.0, who=None, bars=None, **k):
        for i, (a, d, l) in enumerate(L):
            if bars and not (bars[0] * 4 <= a < bars[1] * 4): continue
            m = home + d; acc = 1.0 if a % 2 == 0 else 0.9; sh = l < short; secs = max(0.07, l * s.b * (0.72 if sh else legato)); s.put(st, who or kind, note(kind, m, secs, min(1, v * acc), n, sh, seed=i, swell=swell if l >= 2 else 0, **k), a, g, pan, far)
            if second: s.put(st, who or kind, note(kind, s.pick(s.at(a)[1], m), secs, min(1, v * acc * 0.9), second, sh, seed=i + 50, **k), a, g * 0.85, pan * 0.6, far)
    def pad(s, st, kind, lo, n, v, players, g=1.0, pan=0.0, far=0.55, swell=0.0, bars=(0, 8), **k):
        for i, (a, l, b, c) in enumerate(s.chords()):
            if bars[0] * 4 <= a < bars[1] * 4:
                for j, m in enumerate(s.voice(c, lo, n)): s.put(st, kind + ' pad', note(kind, m, l * s.b * 0.98, v, players, seed=i * 7 + j, swell=swell, **k), a, g, pan + 0.12 * (j - n / 2), far)
    def levels(s, names):
        for nm, st in names.items():
            T = {w: 10 * np.log10(e[0] / st.L + 1e-12) for (i, w), e in s.lev.items() if i == id(st)}
            if T and os.environ.get('LEVELS'): print('    ', nm.ljust(7), '  '.join(f'{w} {v:.0f}' for w, v in sorted(T.items(), key=lambda q: -q[1])))

def rolls(s, st, m, a, beats, v0, v1, per=8, g=1.0):
    n = int(beats * per); r = np.random.default_rng(3)
    for i in range(n): k = i / n; s.put(st, 'timp', timp(m, float(np.clip((v0 + (v1 - v0) * k ** 1.6) * r.uniform(0.85, 1.1), 0.05, 1)), 0.55), a + i / per + r.uniform(0, 0.012), g * 0.62, 0.1, 0.45)
def srolls(s, st, a, beats, v0, v1, per=8, g=0.6):
    n = int(beats * per)
    for i in range(n): k = i / n; s.put(st, 'snare', snare(float(np.clip((v0 + (v1 - v0) * k ** 1.8) * (1 if i % 2 else 0.86), 0.04, 1)), i), a + i / per, g, -0.15, 0.4)
def run(s, st, kind, degs, a, beats, home, v0, v1, n=8, g=1.0, pan=-0.3, far=0.4):
    for i, d in enumerate(degs): k = i / max(1, len(degs) - 1); s.put(st, kind, note(kind, home + deg(d), beats / len(degs) * s.b * 1.05, v0 + (v1 - v0) * k, n, seed=i), a + beats * i / len(degs), g, pan, far)
def bigchord(s, st, a, beats, v=1.0, bassdeg=0, c=(0, 4, 7), top=None, choir=0.9, brass=1.0):      # everybody, on one chord
    L = beats * s.b
    for j, m in enumerate(s.voice(c, s.key - 13, 3)): s.put(st, 'trombone', note('trombone', m, L, v, 2, seed=j), a, 0.8 * brass, 0.3, 0.4)
    s.put(st, 'tuba', note('tuba', s.low(bassdeg, 34), L, v, 2), a, 0.95 * brass, 0.2, 0.4)
    for j, m in enumerate(s.voice(c, s.key - 1, 3)): s.put(st, 'horn', note('horn', m, L, v, 3, seed=j), a, 0.8 * brass, -0.25, 0.55)
    for j, m in enumerate(s.voice(c, s.key + 6, 3)): s.put(st, 'trumpet', note('trumpet', m, L, v, 2, seed=j), a, 0.72 * brass, 0.12, 0.42)
    for j, m in enumerate(s.voice(c, s.key + 10, 4)): s.put(st, 'violin', note('violin', m, L, v * 0.9, 8, seed=j, trem=9), a, 0.55, -0.35, 0.5)
    for j, m in enumerate((s.low(bassdeg, 31), s.low(bassdeg, 43))): s.put(st, 'bass', note('bass' if j == 0 else 'cello', m, L, v, 6, seed=j), a, 0.9, 0.35, 0.4)
    if choir:
        for j, m in enumerate(s.voice(c, s.key - 1, 5)): s.put(st, 'choir', note('aah', m, L, v * 0.9, 7, seed=j, attack=0.07), a, choir, 0.1 * (j - 2), 0.7)
    if top is not None: s.put(st, 'trumpet', note('trumpet', top, L, v, 3), a, 0.95 * brass, 0.1, 0.42)

# the new turn, half way: chords of its own. first: who has it to begin with [(kind, up, how hard, how many, how loud, where)]; then everybody. arp(s, st, beat, V): whatever ripples under it
def turn(s, prog, T, home, first, arp, choir='aah', big=1.0):
    was, s.prog = s.prog, prog; st = s.stage(8)
    for k, up, v, n, g, p in first: s.play(st, k, T, home + up, v, n, g, p, 0.58, legato=1.0, bars=(0, 4), swell=0.25)
    s.pad(st, 'violin', home - 4, 3, 0.38, 8, 0.62, -0.3, 0.55, bars=(0, 4), swell=0.3); s.pad(st, 'ooh', home - 7, 3, 0.5, 6, 0.62, 0, 0.75, bars=(0, 4)); s.pad(st, 'cello', home - 18, 2, 0.42, 6, 0.8, 0.3, 0.5, bars=(0, 4))
    s.play(st, 'violin', T, home + 12, 0.8, 14, 1.0, -0.4, 0.5, legato=1.02, bars=(4, 8)); s.play(st, 'violin', T, home, 0.8, 10, 0.75, -0.2, 0.5, legato=1.02, bars=(4, 8), who='violin 2'); s.play(st, choir, T, home, 0.8, 12, 1.0, 0, 0.72, legato=1.02, bars=(4, 8), who='choir'); s.play(st, 'horn', T, home - 12, 0.85, 4, 0.95 * big, -0.3, 0.55, bars=(4, 8)); s.play(st, 'trumpet', T, home - 12, 0.7, 3, 0.7 * big, 0.12, 0.45, bars=(6, 8))
    s.pad(st, 'trombone', home - 16, 3, 0.68, 2, 0.6 * big, 0.3, 0.45, swell=0.6, bars=(4, 8)); s.pad(st, 'cello', home - 18, 2, 0.75, 8, 0.9, 0.35, 0.42, bars=(4, 8), trem=11); s.pad(st, choir, home - 9, 3, 0.7, 6, 0.6, 0, 0.75, bars=(4, 8), swell=0.4)
    for a, l, b, c in s.chords(): s.put(st, 'bass', note('bass', s.low(b, 31), l * s.b * 0.97, 0.45 if a < 16 else 0.8, 6), a, 0.95, 0.35, 0.42)
    for i in range(8): b, c = s.at(i * 4); s.put(st, 'timp', timp(s.low(b, 41), 0.35 if i < 4 else 0.8), i * 4, 0.6, 0.1, 0.55)
    for beat in range(32): arp(s, st, beat, s.at(beat)[1])
    rolls(s, st, s.low(7, 41), 24, 8, 0.12, 0.9, 8, 0.75); srolls(s, st, 28, 4, 0.05, 0.75 * big, 8, 0.6); s.put(st, 'swish', swish(4 * s.b, 0.55), 12, 0.7, 0, 0.5); s.put(st, 'crash', crash(0.5, 1.2, 6), 16, 0.4, 0, 0.45); s.put(st, 'swish', swish(6 * s.b, 0.95, 1), 26, 1.0, 0, 0.45)
    run(s, st, 'violin', ("5_ b6_ 7_ 1 2 b3 4 5" if prog is MIN2 else "5_ 6_ 7_ 1 2 3 #4 5").split(), 30, 2, home + 12, 0.5, 0.95, 10, 0.8); s.prog = was; return st

# ============================================================ SuperJim: brass and timpani, major, soaring
def mighty():
    s = Band(58, 126, MAJ); K = s.key; S = {}
    st = S['tune'] = s.stage(8); s.play(st, 'trumpet', TUNE, K, 0.95, 3, 1.0, 0.12, 0.42, short=0.6, second=2); s.play(st, 'horn', TUNE, K, 0.95, 4, 1.0, -0.3, 0.55, short=0.6); s.play(st, 'trombone', TUNE, K - 12, 0.85, 3, 0.8, 0.32, 0.42, short=0.6); s.play(st, 'violin', TUNE, K + 12, 0.8, 12, 0.62, -0.4, 0.5, short=0.4)
    for bar in range(8):
        b, c = s.at(bar * 4); s.put(st, 'timp', timp(s.low(b, 41), 0.9), bar * 4, 0.7, 0.1, 0.5)
        if bar in (1, 3): s.put(st, 'timp', timp(s.low(c[0], 41), 0.6), bar * 4 + 2.5, 0.6, 0.1, 0.5); s.put(st, 'timp', timp(s.low(b, 41), 0.8), bar * 4 + 3, 0.6, 0.1, 0.5)
    s.put(st, 'crash', crash(0.75, 1.5), 0, 0.55, -0.1, 0.4); s.put(st, 'crash', crash(0.6, 1.2, 3), 16, 0.42, -0.1, 0.4); s.put(st, 'crash', crash(0.7, 1.4, 5), 28, 0.45, -0.1, 0.4); s.put(st, 'swish', swish(2 * s.b, 0.7), 26, 0.8, 0, 0.4)
    st = S['sky'] = s.stage(8); s.play(st, 'violin', SKY, K + 12, 0.85, 14, 1.0, -0.4, 0.5, legato=1.02); s.play(st, 'violin', SKY, K, 0.8, 10, 0.7, -0.15, 0.5, legato=1.02, who='violin 2'); s.play(st, 'aah', SKY, K, 0.85, 12, 1.15, 0, 0.72, legato=1.02, who='choir')
    s.pad(st, 'aah', K - 8, 3, 0.65, 6, 0.62, 0, 0.72); s.pad(st, 'horn', K - 5, 3, 0.6, 2, 0.6, -0.3, 0.55, swell=0.4); s.pad(st, 'cello', K - 22, 2, 0.6, 6, 0.6, 0.35, 0.45)
    for bar in range(8):
        for i in range(8): V = s.voice(s.at(bar * 4 + i / 2)[1], K - 3, 8); s.put(st, 'harp', pluck('harp', V[i if i < 5 else 8 - i], 0.65), bar * 4 + i / 2, 0.5, 0.45, 0.45)
    rolls(s, st, s.low(7, 41), 28, 4, 0.2, 0.75, 8, 0.6); s.put(st, 'swish', swish(4 * s.b, 0.75, 1), 28, 0.8, 0, 0.45)
    st = S['calm'] = s.stage(8); s.pad(st, 'violin', K - 3, 3, 0.32, 8, 0.75, -0.3, 0.55); s.pad(st, 'cello', K - 17, 2, 0.32, 6, 0.8, 0.3, 0.5); s.play(st, 'horn', TUNE, K, 0.5, 2, 1.15, -0.2, 0.62, bars=(0, 4)); s.play(st, 'flute', TUNE, K + 12, 0.5, 1, 0.7, 0.2, 0.6, bars=(4, 8)); s.play(st, 'clarinet', TUNE, K, 0.45, 1, 0.6, 0.25, 0.6, bars=(4, 8))
    for bar in range(8):
        for i in range(8): V = s.voice(s.at(bar * 4 + i / 2)[1], K - 6, 6); s.put(st, 'harp', pluck('harp', V[(0, 2, 3, 4, 5, 4, 3, 2)[i]], 0.5 if i else 0.65), bar * 4 + i / 2, 0.62, 0.45, 0.5)
        s.put(st, 'bass', pluck('pizz', s.low(s.at(bar * 4)[0], 34), 0.6, 0.5), bar * 4, 1.0, 0.3, 0.4)
    st = S['drive'] = s.stage(8)
    for beat in range(32):
        b, c = s.at(beat); r, V = s.low(b, 41), s.voice(c, K + 1, 5); hard = 0.95 if beat % 4 == 0 else 0.8 if beat % 2 == 0 else 0.68
        for q, (o, v) in enumerate(((0, hard), (0.5, 0.55), (0.75, 0.62))): s.put(st, 'cello', note('cello', r + (0, 0, 12)[q], 0.12, v, 8, True, seed=(beat + q) % 4), beat + o, 1.35, 0.35, 0.32)
        for q in range(4): i = beat * 4 + q; s.put(st, 'violin', note('violin', V[(0, 1, 2, 3, 4, 3, 2, 1)[i % 8]], 0.09, 0.9 if i % 16 in (0, 3, 6, 10, 12) else 0.5, 10, True, seed=i % 4), beat + q / 4, 0.95, -0.4, 0.36)
        for q, m in enumerate(V[1:4:2]): s.put(st, 'viola', note('violin', m - 12, 0.12, hard * 0.85, 6, True, seed=beat % 3 + q), beat + 0.5, 0.8, 0.05, 0.36)
    for a, l, b, c in s.chords():
        for o, n, v in ((0, 1.35, 0.72), (1.5, 0.4, 0.62), (2, 1.8, 0.66)):
            if o >= l: continue
            n = min(n, l - o); s.put(st, 'bass', note('bass', s.low(b, 31), n * s.b, v, 6, seed=int(o * 2)), a + o, 1.1, 0.4, 0.35); s.put(st, 'tuba', note('tuba', s.low(b, 34), n * s.b, v, 1), a + o, 0.75, 0.25, 0.4)
            for j, m in enumerate(s.voice(c, K - 14, 3)): s.put(st, 'trombone', note('trombone', m, n * s.b, v * 0.85, 1, seed=j + int(o * 2)), a + o, 0.62, 0.3, 0.42)
        for j, m in enumerate(s.voice(c, K - 5, 3)): s.put(st, 'horn', note('horn', m, l * s.b * 0.96, 0.5, 2, seed=j, swell=0.5), a, 0.55, -0.3, 0.55)
    for bar in range(8): b = s.at(bar * 4)[0]; b2 = s.at(bar * 4 + 3)[0]; s.put(st, 'timp', timp(s.low(b, 41), 0.75), bar * 4, 0.75, 0.1, 0.45); s.put(st, 'timp', timp(s.low(b2, 41), 0.5), bar * 4 + 3, 0.65, 0.1, 0.45); s.put(st, 'timp', timp(s.low(b2, 41), 0.62), bar * 4 + 3.5, 0.65, 0.1, 0.45)
    st = S['drums'] = s.stage(4)
    for bar in range(4):
        for o, v, f in ((0, 1, 56), (0.75, 0.45, 72), (1.5, 0.75, 62), (2, 0.9, 56), (3, 0.65, 72), (3.5, 0.75, 62)) + (((2.5, 0.6, 72), (2.75, 0.6, 72), (3.25, 0.8, 62), (3.75, 0.9, 56)) if bar == 3 else ()): s.put(st, 'taiko', taiko(v, f, bar * 5 + int(o * 4)), bar * 4 + o, 0.9, 0.25 * (-1 if f > 70 else 1) * (f != 56), 0.36)
        for o, v in ((0, 0.75), (0.5, 0.4), (0.75, 0.5), (1, 0.85), (1.5, 0.42), (1.75, 0.5), (2, 0.6), (2.5, 0.42), (2.75, 0.5), (3, 0.9), (3.25, 0.4), (3.5, 0.55), (3.75, 0.5)): s.put(st, 'snare', snare(v, bar * 13 + int(o * 4)), bar * 4 + o, 0.8, -0.2, 0.34)
        for o in range(4): s.put(st, 'tamb', tick('tamb', 0.5 + 0.25 * (o % 2), bar * 4 + o), bar * 4 + o + 0.5, 0.55, 0.45, 0.3)
    s.put(st, 'crash', crash(0.7, 1.4, 1), 0, 0.5, -0.2, 0.38); s.put(st, 'crash', crash(0.45, 0.9, 2), 8, 0.4, 0.3, 0.38); s.put(st, 'swish', swish(2 * s.b, 0.75, 2), 14, 0.8, 0, 0.4)
    def arp(s, st, beat, c):
        V = s.voice(c, K - 6, 7)
        for q in range(2): s.put(st, 'harp', pluck('harp', V[(0, 2, 3, 4, 5, 6, 4, 3)[(beat * 2 + q) % 8]], 0.6), beat + q / 2, 0.62, 0.45, 0.5)
        if beat >= 16:
            for q in range(4): s.put(st, 'violin 3', note('violin', V[(3, 4, 5, 6)[q]], 0.09, 0.45 + 0.03 * (beat - 16), 8, True, seed=q), beat + q / 4, 0.6, -0.1, 0.4)
    S['turn'] = turn(s, MAJ2, TURN, K, [('horn', -12, 0.62, 3, 1.2, -0.2), ('cello', -12, 0.6, 8, 1.0, 0.3)], arp)
    return s, S, usual(s, K, "5_ 6_ 7_ 1 2 3 #4 5 6 7 1' 2' 3' #4' 5' 7'".split(), TUNE)

# the ones that happen once: much the same for everybody, in their own key and speed (dark: JimCrawler's)
def s_deg(C, i): return C[i % 3] + 12 * (i // 3) - (12 if i > 8 else 0)
def usual(s, K, up, T, dark=False, bells=False, light=False):
    O = {}; five = s.low(7, 41); c5 = (7, 11, 2); C = (0, 3, 7) if dark else (0, 4, 7); br = 0.7 if light else 1.0; key, s.key = s.key, K
    st = O['hold'] = s.stage(1); rolls(s, st, five, 0, 4, 0.34, 0.34, 8, 0.9)
    for j, m in enumerate((s.low(7, 31), s.low(7, 43), s.low(2, 48))): s.put(st, 'strings', note('cello' if j else 'bass', m, 4 * s.b, 0.5, 6, seed=j, trem=11), 0, 0.9, 0.3 - 0.3 * j, 0.5)
    for j, m in enumerate(s.voice((7, 0, 2), K - 3, 3)): s.put(st, 'violin', note('violin', m, 4 * s.b, 0.42, 8, seed=j, trem=10), 0, 0.5, -0.4, 0.55)
    st = O['rise'] = Stage(4 * s.b, False); rolls(s, st, five, 0, 4, 0.3, 1.0, 8, 1.1); srolls(s, st, 1.5, 2.5, 0.08, 0.85 * br, 8, 0.6); s.put(st, 'swish', swish(4 * s.b, 1.0, 3), 0, 0.55, 0, 0.45)
    for j, m in enumerate(s.voice(c5, K - 14, 4)): s.put(st, 'horn', note('horn', m, 3.9 * s.b, 0.95, 3, seed=j, swell=0.85), 0, 0.9 * br, -0.25, 0.5); s.put(st, 'trombone', note('trombone', m - (12 if j > 2 else 0), 3.9 * s.b, 0.95, 2, seed=j, swell=0.9), 0, 0.75 * br, 0.3, 0.42)
    for j, m in enumerate(s.voice(c5, K - 2, 4)): s.put(st, 'choir', note('ooh' if dark else 'aah', m, 3.9 * s.b, 0.85, 7, seed=j, swell=0.9), 0, 0.75, 0, 0.7)
    for j, m in enumerate((s.low(7, 31), s.low(7, 43))): s.put(st, 'strings', note('cello' if j else 'bass', m, 3.95 * s.b, 0.9, 6, seed=j, trem=11, swell=0.7), 0, 1.0, 0.3, 0.45)
    run(s, st, 'violin', up, 2, 2, K, 0.45, 1.0, 10, 0.95, -0.35); run(s, st, 'flute', up, 2, 2, K + 12, 0.45, 0.95, 2, 0.5, 0.3)
    if bells:
        for i, d in enumerate(up[-12:]): s.put(st, 'glock', struck(K + 12 + deg(d), B.GLOCK, 0.4 + 0.05 * i), 2.5 + i * 0.125, 0.5, 0.35, 0.5)
    st = O['hit'] = Stage(1.7, False)      # (no third in it: it goes over whatever chord they're on)
    for m, k, n, g in ((K - 24, 'tuba', 2, 1), (K - 12, 'trombone', 4, 1), (K - 5, 'trombone', 3, 0.8), (K, 'horn', 5, 0.9), (K + 7, 'trumpet', 3, 0.7), (K + 12, 'trumpet', 3, 0.7)): s.put(st, k, note(k, max(28, m), 0.16, 1.0, n, seed=9), 0, g, 0.1, 0.5)
    s.put(st, 'taiko', taiko(1, 50), 0, 1.2, 0, 0.45); s.put(st, 'timp', timp(s.low(0, 41), 1), 0, 1.1, 0, 0.45); s.put(st, 'crash', crash(0.9, 0.9, 7), 0, 0.6, 0, 0.45)
    st = O['finish'] = Stage(6.9 * s.b + 2.0, False)      # (the start of the tune, quick; everybody on the last chord; and one more to shut the door)
    q = [(0, T[0][1], .5), (.5, T[1][1], .25), (.75, T[2][1], .5), (1.25, T[3][1], .75)]
    for k, h, n, g, p in (('trumpet', K, 4, 1, .1), ('horn', K, 5, 1, -.3), ('trombone', K - 12, 3, .8, .3), ('violin', K + 12, 12, .6, -.4)): s.play(st, k, q, h, 1.0, n, g * br if k != 'violin' else g, p, 0.45, short=0.6)
    for a, b, c in ((0, 5, (5, 8 if dark else 9, 0)), (1.25, 10, (10, 1 if dark else 2, 5))): bigchord(s, st, a, 0.7 if a else 1.1, 0.85, b, c, None, 0, 0.55 * br); s.put(st, 'timp', timp(s.low(b, 41), 0.95), a, 1, 0.1, 0.45); s.put(st, 'taiko', taiko(0.9, 58), a, 0.8, 0, 0.4)
    srolls(s, st, 1.25, 0.75, 0.3, 0.9, 8, 0.6); bigchord(s, st, 2, 3.6, 1.0, 0, C, K + 12 + (0 if dark else 4), 1.0, br); s.put(st, 'crash', crash(1.0, 1.7, 9), 2, 0.9, 0, 0.45); s.put(st, 'taiko', taiko(1, 50), 2, 1.1, 0, 0.45); rolls(s, st, s.low(0, 41), 2, 3.5, 0.9, 0.5, 8, 0.8)
    bigchord(s, st, 6.0, 0.4, 1.0, 0, C, K + 12, 0.7, br); s.put(st, 'timp', timp(s.low(0, 41), 1), 6, 1.2, 0.1, 0.45); s.put(st, 'taiko', taiko(1, 50), 6, 1.2, 0, 0.45); s.put(st, 'crash', crash(0.8, 0.8, 4), 6, 0.6, 0, 0.45)
    if not dark:
        for i, d in enumerate((0, 4, 7, 12, 16, 19)): s.put(st, 'bells', struck(K + 12 + d, B.TUBULAR if bells and i < 4 else B.GLOCK, 0.7), 2 + i * 0.125, 0.55, 0.4, 0.55)
    st = O['best'] = Stage(3.4 * s.b + 1.6, False)      # (a new best: up it goes, with bells on)
    Z = ("5 1' b3' 4' 5' b7'" if dark else "5 1' 2' 3' 5' 6'").split(); run(s, st, 'trumpet', Z, 0, 0.9, K, 0.8, 1.0, 3, 0.9 * br, 0.1, 0.45); run(s, st, 'violin', Z, 0, 0.9, K + 12, 0.7, 1.0, 10, 0.8, -0.35, 0.45); s.put(st, 'swish', swish(0.95 * s.b, 0.8, 6), 0, 1, 0, 0.4)
    bigchord(s, st, 1, 2.1, 0.95, 0, C, K + 12 + 7, 0.95, br * 0.9); s.put(st, 'crash', crash(0.9, 1.3, 11), 1, 0.75, 0, 0.45); s.put(st, 'timp', timp(s.low(0, 41), 1), 1, 1, 0.1, 0.45); s.put(st, 'taiko', taiko(0.95, 54), 1, 1, 0, 0.4)
    for i in range(12): s.put(st, 'bells', struck(K + 24 + s_deg(C, 11 - i if i % 2 else i), B.GLOCK if not dark else B.CELESTA, 0.75), 1 + i * 0.125, 0.55, 0.5 if i % 2 else -0.5, 0.55)
    s.key = key; return O

# ============================================================ SpiderJim: quick and plucky
def bassline(s, st, v, g, kind):
    for a, l, b, c in s.chords():
        for o, d, k in ((0, 0, 1), (0.75, 0, 0.6), (1.5, 7, 0.8), (2.5, 12, 0.85), (3, 7, 0.65), (3.5, 10, 0.75)):
            if o < l: m = s.low(b, 33); fifth = min(s.low(q, m + 3) for q in c); s.put(st, 'bass', pluck(kind, m if d == 0 else m + 12 if d == 12 else fifth, v * k, 0.34 if kind == 'ebass' else None), a + o, g * 1.25, 0.12, 0.14 if kind == 'ebass' else 0.35)
def tinsel():
    s = Band(57, 150, MAJ); K = s.key; S = {}; ST = 0.6
    st = S['tune'] = s.stage(8); s.play(st, 'trumpet', QUICK, K, 0.72, 2, 1.0, 0.15, 0.36, short=ST, second=1, legato=0.9); s.play(st, 'clarinet', QUICK, K + 12, 0.8, 2, 0.62, 0.3, 0.36, short=ST); s.play(st, 'violin', QUICK, K + 12, 0.85, 12, 0.95, -0.4, 0.4, short=ST); s.play(st, 'horn', QUICK, K, 0.7, 2, 0.55, -0.2, 0.5, short=ST)
    for a, d, l in QUICK: s.put(st, 'marimba', struck(K + 12 + d, B.MARIMBA, 0.8), a, 1.3, 0.35, 0.3)
    for a in (2, 10, 18, 26.5):
        for j, m in enumerate(s.voice(s.at(a)[1], K - 9, 3)): s.put(st, 'stab', note('trombone', m, 0.14, 0.8, 2, True, seed=j), a, 0.75, 0.3, 0.4)
    s.put(st, 'crash', crash(0.6, 0.9), 0, 0.45, -0.1, 0.35); s.put(st, 'crash', crash(0.5, 0.8, 3), 16, 0.4, 0.2, 0.35); s.put(st, 'swish', swish(2 * s.b, 0.6), 30, 0.7, 0, 0.4)
    st = S['sky'] = s.stage(8); s.play(st, 'violin', SKY, K + 12, 0.85, 14, 1.05, -0.4, 0.5, legato=1.02); s.play(st, 'horn', SKY, K, 0.75, 3, 0.6, -0.2, 0.55, legato=1.0); s.play(st, 'aah', SKY, K, 0.8, 10, 0.8, 0, 0.7, legato=1.02, who='choir'); s.pad(st, 'cello', K - 14, 3, 0.55, 5, 0.62, 0.3, 0.45)
    for i in range(128): V = s.voice(s.at(i / 4)[1], K + 7, 6); s.put(st, 'marimba', struck(V[(0, 2, 4, 1, 3, 5, 2, 4, 1, 3, 5, 4, 3, 2, 1, 3)[i % 16]], B.MARIMBA, 0.75 if i % 16 in (0, 3, 6, 10, 12) else 0.45), i / 4, 0.85, 0.4 if i % 2 else 0.1, 0.35)
    for i in range(0, 64, 3): s.put(st, 'glock', struck(s.voice(s.at(i / 2)[1], K + 24, 5)[i % 5], B.GLOCK, 0.5), i / 2, 0.42, -0.4, 0.5)
    st = S['calm'] = s.stage(8); s.play(st, 'clarinet', QUICK, K + 12, 0.45, 1, 0.8, 0.2, 0.5, short=ST, bars=(0, 4)); s.play(st, 'flute', QUICK, K + 12, 0.5, 1, 0.85, 0.2, 0.5, short=ST, bars=(4, 8)); s.pad(st, 'violin', K - 1, 3, 0.26, 7, 0.55, -0.3, 0.55)
    for a, d, l in QUICK: s.put(st, 'pizz', pluck('pizz', K + d, 0.6), a, 0.75, -0.25, 0.42)
    bassline(s, st, 0.55, 0.8, 'pizz')
    for beat in range(32):
        if beat % 2: s.put(st, 'snap', tick('snap', 0.7, beat), beat, 0.75, 0.3, 0.42)
        for q in range(2): s.put(st, 'marimba', struck(s.voice(s.at(beat)[1], K + 3, 5)[(0, 2, 1, 3, 2, 4, 3, 1)[(beat * 2 + q) % 8]], B.MARIMBA, 0.4), beat + q / 2, 0.75, 0.45, 0.35)
        s.put(st, 'shaker', tick('shaker', 0.35, beat), beat + 0.5, 0.6, -0.5, 0.3)
    st = S['drive'] = s.stage(8); bassline(s, st, 0.95, 0.6, 'ebass'); bassline(s, st, 0.8, 0.6, 'pizz')
    for i in range(128):
        b, c = s.at(i / 4); V = s.voice(c, K + 1, 5); A = i % 16 in (0, 3, 6, 8, 11, 14); s.put(st, 'violin', note('violin', V[(0, 2, 1, 3, 2, 4, 3, 1)[i % 8]], 0.07, 0.92 if A else 0.42, 10, True, seed=i % 4), i / 4, 0.95, -0.4, 0.3)
        if A:
            for m in s.voice(c, K - 6, 3): s.put(st, 'pizz', pluck('pizz', m, 0.8), i / 4, 0.55, 0.1, 0.35)
            s.put(st, 'cello', note('cello', s.low(b, 40), 0.09, 0.85, 6, True, seed=i % 3), i / 4, 1.0, 0.35, 0.3)
        if i % 16 in (6, 14):
            for j, m in enumerate(s.voice(c, K - 5, 3)): s.put(st, 'horns', note('horn', m, 0.12, 0.72, 2, True, seed=j), i / 4, 0.7, -0.2, 0.42)
    st = S['drums'] = s.stage(4)
    for bar in range(4):
        for o, v in ((0, 1), (0.75, 0.6), (2.5, 0.9), (1.75, 0.5)) + (((3.5, 0.8),) if bar == 3 else ()): s.put(st, 'kick', tick('kick', 0.95 * v), bar * 4 + o, 1.35, 0, 0.12)
        for o in (1, 3): s.put(st, 'clap', tick('clap', 0.95, bar + o), bar * 4 + o, 1.2, -0.1, 0.35); s.put(st, 'snare', snare(0.7, bar + o), bar * 4 + o, 0.65, -0.1, 0.32); s.put(st, 'snap', tick('snap', 0.8, bar + o), bar * 4 + o, 0.7, 0.35, 0.4)
        for i in range(16): s.put(st, 'shaker', tick('shaker', 0.75 if i % 4 == 2 else 0.38, bar * 16 + i), bar * 4 + i / 4, 0.8, 0.5, 0.2)
        for i in (0, 3, 5, 6, 8, 11, 13, 14): s.put(st, 'bongo', tick('bongo', 0.6 + 0.3 * (i % 3 == 0), i), bar * 4 + i / 4, 0.8, -0.45, 0.3)
        s.put(st, 'taiko', taiko(0.8, 60, bar), bar * 4, 0.55, 0, 0.35)
    for i in range(8): s.put(st, 'taiko', taiko(0.4 + 0.07 * i, 60 + 14 * (i % 3), i), 14 + i / 4, 0.6, 0.4 - 0.1 * i, 0.35)
    s.put(st, 'crash', crash(0.5, 0.8, 1), 0, 0.42, 0.2, 0.35)
    def arp(s, st, beat, c):
        V = s.voice(c, K + 1, 6)
        for q in range(4): i = beat * 4 + q; s.put(st, 'marimba', struck(V[(0, 2, 4, 1, 3, 5, 2, 4)[i % 8]], B.MARIMBA, 0.7 if i % 8 in (0, 3, 6) else 0.4), beat + q / 4, 0.95, 0.4, 0.38)
        if beat % 2: s.put(st, 'snap', tick('snap', 0.8, beat), beat, 0.7, 0.3, 0.42)
        for o in ((0, 0.75) if beat % 2 == 0 else (0.5,)): s.put(st, 'pizz', pluck('pizz', s.low(s.at(beat)[0], 40), 0.75), beat + o, 1.2, 0.1, 0.35)
        if beat >= 16: [s.put(st, 'shaker', tick('shaker', 0.4 + 0.02 * (beat - 16), beat * 4 + q), beat + q / 4, 0.7, -0.5, 0.25) for q in range(4)]
    S['turn'] = turn(s, MAJ2, TURN, K, [('clarinet', 0, 0.6, 1, 1.0, 0.2), ('cello', -12, 0.55, 6, 0.9, 0.3), ('flute', 12, 0.55, 1, 0.6, -0.1)], arp, big=0.8)
    return s, S, usual(s, K, "5_ 1 2 3 5 6 1' 2' 3' 5'".split(), TUNE, light=True)

# ============================================================ JimCrawler: low and dark, the tune upside down
def snow():
    s = Band(50, 104, MIN); K = s.key; S = {}
    st = S['tune'] = s.stage(8); s.play(st, 'cello', UNDER, K, 0.9, 10, 1.25, 0.3, 0.5, legato=1.0); s.play(st, 'clarinet', UNDER, K, 0.7, 2, 0.7, 0.1, 0.5); s.play(st, 'trombone', UNDER, K - 12, 0.6, 3, 0.7, 0.3, 0.5); s.play(st, 'horn', UNDER, K, 0.75, 3, 0.75, -0.3, 0.6); s.play(st, 'violin', UNDER, K + 12, 0.7, 10, 0.6, -0.4, 0.55, legato=1.0)
    for a, d, l in UNDER: s.put(st, 'celesta', struck(K + 24 + d, B.CELESTA, 0.6), a, 0.75, 0.45, 0.6)
    s.pad(st, 'ooh', K + 2, 4, 0.6, 6, 0.75, 0, 0.75)
    for bar in range(8): s.put(st, 'timp', timp(s.low(s.at(bar * 4)[0], 40), 0.7), bar * 4, 0.75, 0.1, 0.55)
    s.put(st, 'swish', swish(3 * s.b, 0.6), 13, 0.8, 0, 0.5); s.put(st, 'swish', swish(3 * s.b, 0.7, 2), 29, 0.8, 0, 0.5)
    st = S['sky'] = s.stage(8); s.play(st, 'aah', MIST, K + 12, 0.75, 12, 1.15, 0, 0.78, legato=1.03, who='choir'); s.play(st, 'ooh', MIST, K, 0.75, 10, 0.8, 0.1, 0.75, legato=1.03, who='choir'); s.pad(st, 'ooh', K - 1, 3, 0.6, 6, 0.7, -0.1, 0.75); s.play(st, 'violin', MIST, K + 24, 0.45, 8, 0.45, -0.4, 0.6, legato=1.02, trem=9); s.pad(st, 'cello', K - 10, 2, 0.5, 6, 0.7, 0.3, 0.5)
    for i in range(64): s.put(st, 'celesta', struck(s.voice(s.at(i / 2)[1], K + 24, 6)[(0, 3, 1, 4, 2, 5, 1, 3)[i % 8]], B.CELESTA, 0.5 if i % 4 else 0.7), i / 2, 0.5, 0.5 if i % 2 else -0.5, 0.6)
    st = S['calm'] = s.stage(8); s.pad(st, 'ooh', K - 2, 3, 0.45, 6, 0.8, 0, 0.75); s.play(st, 'clarinet', UNDER, K, 0.4, 1, 0.85, 0.15, 0.6, bars=(0, 4)); s.play(st, 'cello', UNDER, K, 0.4, 2, 0.9, 0.3, 0.6, bars=(4, 8))
    for a, l, b, c in s.chords(): s.put(st, 'bass', note('bass', s.low(b, 31), l * s.b, 0.4, 5), a, 0.9, 0.3, 0.45)
    for bar in range(8):
        for o, i, v in ((0, 0, 0.65), (1, 2, 0.4), (1.5, 1, 0.45), (2.5, 3, 0.5), (3.5, 2, 0.4)): s.put(st, 'pizz', pluck('pizz', s.voice(s.at(bar * 4 + o)[1], K - 5, 4)[i], v), bar * 4 + o, 1.05, -0.3, 0.5)
        for o, i in ((2, 4), (2.25, 2), (2.5, 3)) if bar % 2 else ((3, 3),): s.put(st, 'celesta', struck(s.voice(s.at(bar * 4 + o)[1], K + 19, 5)[i], B.CELESTA, 0.45), bar * 4 + o, 0.6, 0.5, 0.65)
        s.put(st, 'taiko', taiko(0.35, 48, bar), bar * 4, 0.6, 0, 0.5)
    st = S['drive'] = s.stage(8)
    for i in range(64):
        b, c = s.at(i / 2); V = s.voice(c, K - 5, 5); r = s.low(b, 38); A = i % 8 in (0, 3, 6); s.put(st, 'pizz', pluck('pizz', (r, V[1], V[2], V[1], V[3], V[1], V[2], V[1])[i % 8], 0.95 if A else 0.65), i / 2, 1.15, -0.25, 0.4); s.put(st, 'cello', note('cello', r if A else r + 12, 0.13, 0.85 if A else 0.5, 8, True, seed=i % 4), i / 2, 1.15, 0.35, 0.36)
        for q in range(2): j = i * 2 + q; s.put(st, 'violin', note('violin', s.voice(c, K + 7, 4)[(0, 1, 2, 1, 3, 2, 1, 2)[j % 8]], 0.08, 0.72 if j % 8 in (0, 3, 6) else 0.36, 8, True, seed=j % 4), j / 4, 0.8, -0.42, 0.42)
    for a, l, b, c in s.chords():
        s.put(st, 'bass', note('bass', s.low(b, 31), l * s.b * 0.97, 0.7, 6), a, 1.05, 0.35, 0.4); s.put(st, 'tuba', note('tuba', s.low(b, 31), l * s.b * 0.9, 0.6, 1, swell=0.6), a, 0.7, 0.2, 0.45)
        for j, m in enumerate(s.voice(c, K - 9, 3)): s.put(st, 'trombone', note('trombone', m, l * s.b * 0.9, 0.55, 2, seed=j, swell=0.8), a, 0.55, 0.3, 0.5)
        for j, m in enumerate(s.voice(c, K + 9, 3)): s.put(st, 'violin trem', note('violin', m, l * s.b * 0.98, 0.42, 8, seed=j, trem=11), a, 0.5, -0.35, 0.55)
    st = S['drums'] = s.stage(4)
    for bar in range(4):
        for o, v, f in ((0, 0.95, 48), (0.5, 0.55, 48), (1.5, 0.45, 66), (2.5, 0.8, 54), (3, 0.5, 66), (3.5, 0.6, 58)): s.put(st, 'taiko', taiko(v, f, bar * 7 + int(o * 2)), bar * 4 + o, 1.0, 0.25 if f > 60 else -0.05, 0.46)
        for i in range(16):
            if i % 4: s.put(st, 'wood', tick('wood', 0.5 if i % 3 == 0 else 0.25, i), bar * 4 + i / 4, 0.55, 0.5 if i % 2 else 0.3, 0.45)
        for i in range(8): s.put(st, 'shaker', tick('shaker', 0.4 if i % 2 else 0.2, bar * 8 + i), bar * 4 + i / 2, 0.8, -0.5, 0.4)
        s.put(st, 'snare', snare(0.45, bar), bar * 4 + 3, 0.6, -0.1, 0.5)
    s.put(st, 'swish', swish(3.5 * s.b, 0.75, 4), 4.5, 0.9, 0.2, 0.5); s.put(st, 'swish', swish(3.5 * s.b, 0.85, 5), 12.5, 0.9, -0.2, 0.5); srolls(s, st, 14, 2, 0.05, 0.5, 8, 0.5)
    def arp(s, st, beat, c):
        V = s.voice(c, K + 19, 5)
        for q in range(2): i = beat * 2 + q; s.put(st, 'celesta', struck(V[(0, 3, 1, 4, 2, 3, 1, 2)[i % 8]], B.CELESTA, 0.55), beat + q / 2, 0.62, 0.45 if q else -0.4, 0.62)
        if beat % 2 == 0 or beat >= 16: s.put(st, 'pizz', pluck('pizz', s.low(s.at(beat)[0], 38), 0.7), beat, 1.0, -0.2, 0.45)
    S['turn'] = turn(s, MIN2, DARK, K + 12, [('cello', -12, 0.6, 8, 1.1, 0.3), ('ooh', 0, 0.6, 8, 1.0, 0)], arp, choir='aah', big=0.85)
    return s, S, usual(s, K + 12, "5_ b6_ 7_ 1 2 b3 4 5 b6 7 1' 2' b3' 4' 5' 7'".split(), UNDER, dark=True)

# ============================================================ Jimtry: bright and golden, bells and rising strings
def sunny():
    s = Band(52, 118, MAJ); K = s.key; S = {}
    st = S['tune'] = s.stage(8); s.play(st, 'trumpet', TUNE, K + 12, 0.8, 3, 0.72, 0.15, 0.48, short=0.6, second=2); s.play(st, 'horn', TUNE, K + 12, 0.9, 5, 0.95, -0.3, 0.58, short=0.4); s.play(st, 'trombone', TUNE, K, 0.7, 3, 0.7, 0.32, 0.46, short=0.6); s.play(st, 'violin', TUNE, K + 24, 0.8, 12, 0.72, -0.4, 0.52)
    for i, (a, d, l) in enumerate(TUNE):
        if l >= 1: s.put(st, 'bells', struck(K + 12 + d, B.TUBULAR, 0.8), a, 0.95, 0.4, 0.6)
        s.put(st, 'glock', struck(K + 36 + d, B.GLOCK, 0.6), a, 0.42, 0.45, 0.5)
    for bar in range(8): s.put(st, 'timp', timp(s.low(s.at(bar * 4)[0], 40), 0.8), bar * 4, 0.7, 0.1, 0.5)
    s.put(st, 'crash', crash(0.8, 1.7), 0, 0.55, -0.1, 0.42); s.put(st, 'crash', crash(0.65, 1.4, 3), 16, 0.45, -0.1, 0.42); s.put(st, 'swish', swish(2 * s.b, 0.7), 26, 0.8, 0, 0.42); s.put(st, 'crash', crash(0.75, 1.5, 5), 28, 0.45, 0, 0.42)
    st = S['sky'] = s.stage(8); s.play(st, 'aah', SKY, K + 12, 0.9, 14, 1.2, 0, 0.75, legato=1.03, who='choir'); s.pad(st, 'aah', K - 1, 4, 0.7, 6, 0.65, 0, 0.75); s.play(st, 'violin', SKY, K + 24, 0.8, 14, 0.8, -0.4, 0.52, legato=1.02); s.play(st, 'horn', SKY, K + 12, 0.65, 3, 0.45, -0.2, 0.6); s.pad(st, 'cello', K - 14, 2, 0.6, 6, 0.65, 0.35, 0.45)
    for i in range(96): s.put(st, 'harp', pluck('harp', s.voice(s.at(i / 3)[1], K + 5, 9)[(0, 1, 2, 3, 4, 5, 6, 7, 8, 6, 4, 2)[i % 12]], 0.65), i / 3, 0.55, 0.45, 0.5)
    for a, l, b, c in s.chords():
        for j, m in enumerate(reversed(s.voice(c, K + 12, 4))): s.put(st, 'bells', struck(m, B.TUBULAR, 0.6), a + j * (l / 4), 0.5, 0.3 - 0.2 * j, 0.62)
    s.put(st, 'swish', swish(4 * s.b, 0.7, 1), 28, 0.8, 0, 0.45)
    st = S['calm'] = s.stage(8); s.pad(st, 'violin', K + 4, 3, 0.32, 9, 0.75, -0.3, 0.58); s.pad(st, 'cello', K - 10, 2, 0.32, 6, 0.8, 0.3, 0.5); s.play(st, 'flute', TUNE, K + 24, 0.5, 2, 0.85, 0.15, 0.6, bars=(0, 4)); s.play(st, 'horn', TUNE, K + 12, 0.45, 2, 1.0, -0.2, 0.65, bars=(4, 8))
    for i in range(96): s.put(st, 'harp', pluck('harp', s.voice(s.at(i / 3)[1], K - 2, 7)[(0, 2, 3, 4, 5, 6, 5, 4, 3, 2, 3, 4)[i % 12]], 0.45), i / 3, 0.6, 0.45, 0.52)
    for a, d, l in TUNE:
        if l >= 1: s.put(st, 'celesta', struck(K + 36 + d, B.CELESTA, 0.4), a, 0.5, 0.4, 0.6)
    st = S['drive'] = s.stage(8)
    for i in range(96):
        b, c = s.at(i / 3); A = i % 3 == 0; up = (0, 1, 2, 3, 4, 5, 2, 3, 4, 5, 6, 7)[i % 12]; s.put(st, 'violin', note('violin', s.voice(c, K + 6, 8)[up], 0.12, 0.9 if A else 0.58, 10, True, seed=i % 4), i / 3, 1.05, -0.4, 0.4); s.put(st, 'viola', note('violin', s.voice(c, K - 1, 6)[(0, 1, 2, 1, 2, 3)[i % 6]], 0.12, 0.8 if A else 0.5, 6, True, seed=i % 4), i / 3, 0.85, 0.05, 0.4)
        if A or i % 12 in (5, 11): s.put(st, 'cello', note('cello', s.low(b, 40), 0.14, 0.9 if A else 0.6, 8, True, seed=i % 3), i / 3, 1.3, 0.35, 0.34)
    for a, l, b, c in s.chords():
        s.put(st, 'bass', note('bass', s.low(b, 28), l * s.b * 0.97, 0.7, 6), a, 1.05, 0.35, 0.38); s.put(st, 'tuba', note('tuba', s.low(b, 34), l * s.b * 0.9, 0.62, 1), a, 0.75, 0.2, 0.42)
        for j, m in enumerate(s.voice(c, K - 6, 3)): s.put(st, 'trombone', note('trombone', m, l * s.b * 0.95, 0.58, 2, seed=j, swell=0.45), a, 0.6, 0.3, 0.46)
        for j, m in enumerate(s.voice(c, K + 3, 3)): s.put(st, 'horn', note('horn', m, l * s.b * 0.96, 0.6, 2, seed=j, swell=0.5), a, 0.65, -0.3, 0.55)
        s.put(st, 'bells', struck(s.low(b, K + 12), B.TUBULAR, 0.65), a, 0.55, 0.4, 0.6)
    for bar in range(8):
        for o, v in ((0, 0.75), (3 + 1 / 3, 0.6), (3 + 2 / 3, 0.65)): s.put(st, 'timp', timp(s.low(s.at(bar * 4 + int(o))[0], 40), v), bar * 4 + o, 0.7, 0.1, 0.45)
    st = S['drums'] = s.stage(4)
    for bar in range(4):
        for o, v, f in ((0, 1, 54), (1, 0.55, 70), (5 / 3, 0.6, 62), (2, 0.9, 54), (3, 0.65, 70), (10 / 3, 0.6, 62), (11 / 3, 0.75, 58)): s.put(st, 'taiko', taiko(v, f, bar * 7 + int(o * 3)), bar * 4 + o, 0.9, 0.3 if f > 65 else 0, 0.4)
        for i in range(12): s.put(st, 'tamb', tick('tamb', 0.7 if i % 6 == 3 else 0.3, bar * 12 + i), bar * 4 + i / 3, 0.7, 0.45, 0.34); s.put(st, 'snare', snare(0.8 if i % 6 == 3 else 0.28, bar * 12 + i), bar * 4 + i / 3, 0.7, -0.2, 0.38)
    s.put(st, 'crash', crash(0.7, 1.5, 1), 0, 0.5, -0.2, 0.4); s.put(st, 'crash', crash(0.45, 1.0, 2), 8, 0.4, 0.3, 0.4); s.put(st, 'swish', swish(2 * s.b, 0.75, 2), 14, 0.8, 0, 0.42)
    def arp(s, st, beat, c):
        V = s.voice(c, K + 2, 8)
        for q in range(3): i = beat * 3 + q; s.put(st, 'harp', pluck('harp', V[(0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 2)[i % 12]], 0.6), beat + q / 3, 0.62, 0.45, 0.5)
        if beat % 4 == 0: s.put(st, 'bells', struck(s.low(s.at(beat)[0], K + 12), B.TUBULAR, 0.6), beat, 0.6, 0.4, 0.62)
        if beat >= 16: [s.put(st, 'violin 3', note('violin', V[2 + q + (beat % 2)], 0.12, 0.45 + 0.03 * (beat - 16), 8, True, seed=q), beat + q / 3, 0.65, -0.1, 0.42) for q in range(3)]
    S['turn'] = turn(s, MAJ2, TURN, K + 12, [('horn', -12, 0.6, 3, 1.1, -0.2), ('flute', 12, 0.5, 2, 0.7, 0.2), ('cello', -12, 0.55, 8, 0.8, 0.3)], arp)
    return s, S, usual(s, K + 12, "5_ 6_ 7_ 1 2 3 #4 5 6 7 1' 2' 3' #4' 5' 7'".split(), TUNE, bells=True)

# ============================================================ how loud, and onto the file
# (what each is to be, by ear's measure, in dB: the tune on top, the drive and drums under it, the calm one well down)
WANT = dict(calm=-24, drive=-21, drums=-21.5, tune=-18, sky=-19, turn=-19.5, hold=-25, rise=-18, hit=-15.5, finish=-16, best=-17)
ORDER = 'hold rise calm drive drums tune sky turn hit finish best'.split(); PAD = 0.08; RINGS = {'hold', 'calm', 'drive', 'drums', 'tune', 'sky', 'turn'}
def loud(x):      # (how loud it is to an ear: not much for the lowest, a bit more for the top. Only while it's going)
    X = np.fft.rfft(x, axis=1); f = np.fft.rfftfreq(x.shape[1], 1 / SR); W = (f ** 2 / (f ** 2 + 90 ** 2)) * (1 + 0.6 * f ** 2 / (f ** 2 + 1700 ** 2)); y = np.fft.irfft(X * W, x.shape[1]); e = (y ** 2).sum(0); n = SR // 5; e = e[:len(e) // n * n].reshape(-1, n).mean(1); e = e[e > e.max() * 0.03]; return 10 * np.log10(e.mean() + 1e-12)
def soft(x, top=0.86):      # (nothing over the top: rounded off from two thirds up)
    k = top * 0.66; a = np.abs(x); return np.where(a > k, np.sign(x) * (k + (top - k) * np.tanh((a - k) / (top - k))), x)
MADE = dict(mighty=mighty, tinsel=tinsel, snow=snow, sunny=sunny)
def make(who, listen=None):
    s, S, O = MADE[who](); P = {}; ln = [who]; s.levels({**S, **O})
    for k in ORDER:
        st = S.get(k) or O[k]; x = st.mix(0.8 if who != 'snow' else 1.0, 2.1 if who != 'snow' else 2.5); x = x * 10 ** ((WANT[k] - loud(x)) / 20); pk = np.abs(x).max(); x = soft(x)
        if k not in RINGS and k != 'rise': n = int(0.35 * SR); x[:, -n:] *= np.linspace(1, 0, n) ** 2
        P[k] = x; f = np.fft.rfftfreq(x.shape[1], 1 / SR); E = (np.abs(np.fft.rfft(x.sum(0))) ** 2); sh = [E[(f >= a) & (f < b)].sum() / E.sum() * 100 for a, b in ((20, 120), (120, 500), (500, 2000), (2000, 6000), (6000, 16000))]
        ln.append(f'  {k:7s}{x.shape[1] / SR:6.2f}s  {loud(x):6.1f} dB  highest {np.abs(x).max():.2f} (was {pk:.2f})  low..high % ' + ' '.join(f'{v:.0f}' for v in sh) + (f'  join {np.abs(x[:, 0] - x[:, -1]).max():.4f} (usual step {np.abs(np.diff(x, axis=1)).max():.3f})' if k in RINGS else ''))
    full = P['drive'] + np.tile(P['drums'], 2)[:, :P['drive'].shape[1]] + P['tune'] + 0.7 * P['sky']; ln.append(f'  all at once: highest {np.abs(full).max():.2f}, {loud(full):.1f} dB'); print('\n'.join(ln), flush=True)
    # end to end in one file, each loop with a little of its own end before it and its own beginning after (an mp3 smudges its edges: inside a loop there aren't any)
    g = int(PAD * SR); parts, at, M = [np.zeros((2, g))], g, {}
    for k in ORDER:
        x = P[k]; y = np.concatenate([x[:, -g:], x, x[:, :g]], 1) if k in RINGS else np.concatenate([np.zeros((2, g)), x, np.zeros((2, g))], 1); M[k] = [round((at + g) / SR, 6), round(x.shape[1] / SR, 6)]; parts.append(y); at += y.shape[1]
    whole = np.concatenate(parts, 1); d = os.path.join(ROOT, 'assets/theme'); os.makedirs(d, exist_ok=True); sz = {}
    for ext, how in (('opus', ['-c:a', 'libopus', '-b:a', os.environ.get('KBPS', '46') + 'k', '-vbr', 'on', '-application', 'audio', '-frame_duration', '60', '-ar', '48000', '-f', 'ogg']), ('mp3', ['-c:a', 'libmp3lame', '-joint_stereo', '1', '-b:a', '48k', '-ar', '24000'])): out(whole, os.path.join(d, who + '.' + ext), how); sz[ext] = hashlib.sha1(open(os.path.join(d, who + '.' + ext), 'rb').read()).hexdigest()[:10]
    if listen:      # forty-odd seconds of it, as it'd go in the game
        b = 60 / s.bpm; n = lambda beats: int(round(beats * b * SR)); L = lambda k, beats: np.tile(P[k], (1, 9))[:, :n(beats)]; seq = [L('hold', 4) * np.linspace(0.3, 1, n(4)), P['rise'], L('drive', 32) + L('drums', 32) + L('tune', 32), P['turn'][:, n(0 if s.bpm > 140 else 16):n(32)]]
        up = L('drive', 32) + L('drums', 32) + L('tune', 32) + 0.7 * L('sky', 32); up = up[:, n(16):n(32)]; r = 2 ** (1 / 12); i = np.arange(int(up.shape[1] / r)) * r; j = np.minimum(i.astype(int), up.shape[1] - 2); w = i - j; seq.append(up[:, j] * (1 - w) + up[:, j + 1] * w); fin = P['finish'].copy(); at = n(6.0) + int(0.9 * SR); z = np.zeros((2, at + P['best'].shape[1])); q = min(fin.shape[1], z.shape[1]); z[:, :q] += fin[:, :q]; z[:, at:] += P['best']; seq.append(z)
        y = np.concatenate(seq, 1); os.makedirs(listen, exist_ok=True); out(y * min(1.25, 0.94 / np.abs(y).max()), os.path.join(listen, who + '.mp3'), ['-c:a', 'libmp3lame', '-b:a', '192k']); print('  to hear:', os.path.join(listen, who + '.mp3'), f'{y.shape[1] / SR:.0f}s', flush=True)
        if os.environ.get('KEEP'): np.savez(os.path.join(os.environ['KEEP'], who + '.npz'), **{k: v.astype(np.float32) for k, v in P.items()})
    return who, dict(bpm=s.bpm, secs=round(whole.shape[1] / SR, 6), v=sz, parts=M)
def out(x, path, how):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', *how, path], input=x.T.astype('<f4').tobytes(), capture_output=True)
    if p.returncode: raise SystemExit(p.stderr.decode())

if __name__ == '__main__':
    a = sys.argv[1:]; d = a[a.index('--listen') + 1] if '--listen' in a else None; ids = [k for k in MADE if k in a] or list(MADE); js = os.path.join(ROOT, 'js/xmas/hero/theme_map.js')
    with mp.Pool(min(3, len(ids))) as p: R = p.starmap(make, [(k, d) for k in ids])
    old = json.loads(open(js).read().split('export default ')[1].rstrip().rstrip(';')) if os.path.exists(js) else {}
    old.update(dict(R)); open(js, 'w').write('// (written by tools/hero_theme.py) what\'s where in each hero\'s file of music, assets/theme/<id>: [where it starts, how long it is], in seconds. v: each file\'s fingerprint\nexport default ' + json.dumps({k: old[k] for k in MADE if k in old}) + ';\n')
    for e in ('opus', 'mp3'): print(e, 'all together', round(sum(os.path.getsize(os.path.join(ROOT, 'assets/theme', f)) for f in os.listdir(os.path.join(ROOT, 'assets/theme')) if f.endswith(e)) / 1e6, 2), 'MB')
