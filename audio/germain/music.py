# Original score for "She Solved Napoleon's Dancing Sand" (germain), composed and synthesized here: our own 8-bar gavotte in A minor,
# 4/4 at 120 bpm: two knocks at the door (E E), a climb of a sixth, a turn back. It opens into C and G major for every star, and the
# hook's rising notes come back whole when she wins.
import os
import sys
import importlib.util
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)
from dsp import ns  # noqa: E402
import instruments as I  # noqa: E402
import timeline as T  # noqa: E402

_spec = importlib.util.spec_from_file_location("music_base", os.path.join(os.path.dirname(HERE), "music.py"))
M = importlib.util.module_from_spec(_spec)
# the shared score module builds the Vasa section map at import; let it read any word key (unused here)
import types, collections  # noqa: E401,E402
sys.modules["timeline"] = types.SimpleNamespace(**{k: v for k, v in vars(T).items() if not k.startswith("__")}, )
sys.modules["timeline"].W = collections.defaultdict(int, T.W)
try:
    _spec.loader.exec_module(M)
finally:
    sys.modules["timeline"] = T
M.Q = Q = 60 / 120          # quarter note (s): a brisk gavotte in four
BAR = 4 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), A minor
THEME = [
    (1, 0, .5, 76), (1, .5, .5, 76), (1, 1, 1, 69), (1, 2, .5, 71), (1, 2.5, .5, 72), (1, 3, .9, 74), (2, 0, 1, 76), (2, 1, .5, 74), (2, 1.5, .5, 72), (2, 2, 1.6, 69),
    (3, 0, .5, 77), (3, .5, .5, 77), (3, 1, 1, 74), (3, 2, .5, 72), (3, 2.5, .5, 71), (3, 3, .9, 69), (4, 0, 1, 71), (4, 1, .5, 68), (4, 1.5, .5, 71), (4, 2, 1.6, 76),
    (5, 0, .5, 79), (5, .5, .5, 79), (5, 1, 1, 76), (5, 2, .5, 74), (5, 2.5, .5, 72), (5, 3, .9, 74), (6, 0, 1, 76), (6, 1, .5, 77), (6, 1.5, .5, 76), (6, 2, 1.6, 72),
    (7, 0, .5, 74), (7, .5, .5, 76), (7, 1, .5, 77), (7, 1.5, .5, 74), (7, 2, 1, 71), (7, 3, .9, 74), (8, 0, .5, 72), (8, .5, .5, 71), (8, 1, .9, 72), (8, 2, 1.6, 69),
]
CHB = {1: "Am", 2: "Am", 3: "Dm", 4: "E7", 5: "C", 6: "F", 7: "G", 8: "Am"}
CW = {"Am": dict(walk=[45, 52, 48, 52], pah=[57, 60, 64]), "Dm": dict(walk=[50, 45, 41, 45], pah=[57, 62, 65]), "E7": dict(walk=[40, 47, 44, 47], pah=[56, 62, 64]),
      "C": dict(walk=[48, 43, 40, 43], pah=[55, 60, 64]), "F": dict(walk=[41, 48, 45, 48], pah=[57, 60, 65]), "G": dict(walk=[43, 50, 47, 50], pah=[55, 59, 62])}
MAJ = {1: "C", 2: "C", 3: "F", 4: "G", 5: "C", 6: "F", 7: "G", 8: "C"}
FC = {"Am": [45, 57, 60, 64], "Dm": [50, 57, 62, 65], "E7": [40, 56, 62, 64], "C": [48, 55, 60, 64], "F": [41, 57, 60, 65], "G": [43, 55, 59, 62], "Fm": [41, 56, 60, 65]}
C1, C5, BAD = [48, 55, 60, 64, 67], [60, 64, 67, 72], [41, 53, 59, 60, 64]
STAR = (67, 72, 76, 79, 84, 88)
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("chladni", T.FLASH, S(3)[1]), ("star", *S(4)), ("higher", *S(5)), ("savants", *S(6)), ("enters", *S(7)), ("girl", S(8)[0], S(9)[1]), ("quilts", *S(10)),
    ("leblanc", S(11)[0], S(13)[1]), ("wrong", S(14)[0], S(15)[1]), ("alone", S(16)[0], S(17)[1]), ("rope", *S(18)), ("plate", S(19)[0], S(21)[1]), ("won", *S(22)),
    ("tower", S(23)[0], S(24)[1]), ("list", *S(25)), ("ending", S(26)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = [(t0 + (bars.index(b) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose) for (b, beat, d, m) in THEME if b in bars]
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def horn(b, notes, vel=0.5, tr=0, p=0.05, kind="horn"):
    for (t, d, m) in notes:
        b.add("horn", I.brass(F(m + tr), d * 0.88, vel * R.uniform(0.94, 1.04), _r(), kind, scoop=-14), t, p)


def plucks(b, notes, vel=0.42, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("pluck", I.pluck(F(m + tr), vel, _r(), dur=max(0.5, d + 0.3)), t, p)


def ostinato(b, t0, t1, pat, vel=0.3, step=None, p=0.25):
    step = step or Q
    for k in range(int((t1 - t0) / step)):
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel, _r(), dur=0.35), t0 + k * step, p * np.sin(k * 0.9))


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in FC[ch]], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=38, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(84, 89, 93), vel=0.3, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


def ride(b, t0, t1, bars=ALL, vel=0.4, pah=0.22, low="pluck", br=0.15, stretch=1.0, major=False):
    """a walking bass, brushes with a swung skip, soft chords on two and four, until t1 (the caller cuts)"""
    k, q = 0, Q * stretch
    while t0 + k * 4 * q < t1 - 0.05:
        c, t = CW[(MAJ if major else CHB)[bars[k % len(bars)]]], t0 + k * 4 * q
        for h in range(4):
            x, mm = t + h * q, c["walk"][h]
            if low == "tuba":
                b.add("tuba", I.brass(F(mm), 0.26, vel, _r(), "tuba"), x, -0.1)
            else:
                b.add("pluck", I.pluck(F(mm + 12), vel, _r(), dur=0.5), x, -0.1)
            if br:
                b.add("snare", I.brush(br * (1.15 if h % 2 else 0.8), _r()), x, 0.05)
                if h % 2:
                    b.add("snare", I.brush(br * 0.6, _r()), x + 0.66 * q, 0.05)
            if h % 2:
                for j, n in enumerate(c["pah"]):
                    b.add("vibes" if low == "tuba" else "pluck", (I.vibes(F(n), pah * 0.7, _r()) if low == "tuba" else I.pluck(F(n), pah, _r(), dur=0.3)), x + 0.012 * j, 0.3 - 0.15 * j)
        k += 1
    return t0 + k * 4 * q


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def run_up(b, t0, t1, lo=60, n=16, vel=0.28, kind="pluck"):
    """a D scale climbing from t0 to t1"""
    sc = [0, 2, 4, 5, 7, 9, 11]
    for k in range(n):
        m, t = lo + 12 * (k // 7) + sc[k % 7], t0 + (t1 - t0) * k / n
        b.add(kind, I.pluck(F(m), vel, _r(), dur=0.35) if kind == "pluck" else I.glock(F(m), vel, _r()), t, 0.4 * np.sin(k * 0.7))


def build():
    b = Band()
    for name, send in [("horn", 0.24), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3)]:
        b.track(name, send)
    w = lambda k: fr(W[k]) - 0.05
    cue = lambda t, d: b.cues.append((t, d))
    A, Z = (lambda i: S(i)[0] + 0.04), (lambda i: S(i)[1] - 0.05)
    tune = lambda bars, t, e, **k: before(theme(t, bars, **k), e)

    def part(t, e, bars, lead="vibes", vel=0.34, tr=0, stretch=1.0, **kw):
        ride(b, t, e, bars, stretch=stretch, **kw)
        ev = tune(bars, t, e - 0.08, stretch=stretch)
        if lead == "pluck":
            plucks(b, ev, vel, tr=tr)
        elif lead == "horn":
            horn(b, ev, vel, tr - 12, 0.0, "soft")
        elif lead:
            melody(b, lead, ev, vel, tr, lead, 0.1)
        cut(b, e)

    def hit(t, notes=C5, vel=0.36, gl=False):
        stab(b, t, notes, vel)
        if gl:
            sparkle(b, t + 0.04, (84, 88, 91))

    def droop(t, notes, gap=0.17, vel=0.34):
        for k, mm in enumerate(notes):
            b.add("tuba", I.brass(F(mm), gap * 1.1, vel, _r(), "tuba", scoop=-16), t + gap * k, -0.1)

    def tiptoe(t, e, pat=(50, 53, 57, 56), vel=0.28, step=None):
        ostinato(b, t, e, pat, vel, step or Q / 2, 0.3)
        cut(b, e)

    def rise(t, e, notes, kind="vibes", vel=0.28):
        for k, mm in enumerate(notes):
            x = t + (e - t) * k / len(notes)
            b.add("glock" if kind == "glock" else "vibes", (I.glock if kind == "glock" else I.vibes)(F(mm), vel, _r()), x, 0.4 * np.sin(k * 0.9))

    def walk(t, notes, gap, vel=0.34, oct_=0):
        for k, mm in enumerate(notes):
            b.add("tuba", I.brass(F(mm + oct_), gap * 0.8, vel, _r(), "tuba", scoop=-12), t + gap * k, -0.1)

    def star(t, vel=0.28, notes=STAR, gap=0.07):
        for k, mm in enumerate(notes):
            b.add("glock", I.glock(F(mm), vel, _r()), t + gap * k, 0.4 * np.sin(k))

    # hook: two knocks, the prize, the sand runs into C major
    tp, tc, td, e = w("prize"), fr(T.C1), w("dancing"), T.FLASH - 0.03
    horn(b, [(0.03, .45 * Q, 76), (0.03 + .5 * Q, .45 * Q, 76), (0.03 + Q, .8 * Q, 69)], 0.4, -12, 0.0, "soft")
    hit(tp, C5, 0.38, True)
    cut(b, tc - 0.02)
    ostinato(b, tc, td, [57, 64, 60, 64], 0.32, Q / 4)
    rise(td, e, (67, 72, 76, 79, 84, 88, 91), "glock", 0.28)
    drum(b, w("sand"), 45, 0.5)
    stab(b, w("sand"), C1, 0.4)
    cut(b, e)
    cue(0.0, "hook: two knocks for the emperor, a bright chord for the prize, a run into C major as the sand makes a star")
    # Chladni
    t, tc, t3, tp, ts, e = T.FLASH + 0.05, w("chladni"), A(3), w("plate"), w("strokes"), Z(3)
    part(t, tc, [1, 2], "fife", 0.34, low="tuba")
    hit(tc, C5, 0.34)
    cut(b, t3 - 0.02)
    tiptoe(t3, tp, (57, 60, 64, 60), 0.28)
    b.add("vibes", I.vibes(F(81), 0.3, _r()), tp, 0.2)
    part(tp + 0.35, e, [3, 4], "pluck", 0.38)
    cue(t, "chladni: the gavotte on a fife, plucked strings once the sand is out")
    # the star
    t, tm, ts, e = A(4), w("marches"), w("star"), Z(4)
    pads(b, t, ["Am", "F"], (tm - t) / 2, 0.34, 0.2)
    ostinato(b, tm, ts, [57, 60, 64, 69], 0.3, Q / 4)
    cut(b, ts)
    stab(b, ts, C1, 0.42)
    star(ts)
    cut(b, e)
    cue(t, "star: held breath under the singing plate, marching notes, the star in C major")
    # higher
    t, tm, ts, tn, tw, e = A(5), w("makes"), w("star2"), w("nobody"), w("why"), Z(5)
    pads(b, t, ["F"], tm - t, 0.34, 0.1)
    ostinato(b, tm, ts, [62, 65, 69, 74], 0.3, Q / 4)
    stab(b, ts, [43, 55, 62, 67, 71], 0.42)
    star(ts, 0.28, (74, 79, 83, 86, 91, 95))
    cut(b, tn - 0.02)
    droop(tn, (52, 51, 50, 49, 48), 0.16, 0.36)
    hit(tw + 0.1, BAD, 0.3)
    cut(b, e)
    cue(t, "higher: the same star a step up; the tuba has no idea why")
    # the best mathematicians
    t, tl, tr_, tb, e = A(6), w("look"), w("remember"), w("busy"), Z(6)
    horn(b, before(theme(t, [5]), tl), 0.42, -12, 0.0, "soft")
    ride(b, t, tl, [5], major=True, low="tuba")
    cut(b, tl)
    hit(tl, BAD, 0.34)
    walk(tl + 0.35, (45, 44, 43), 0.17)
    cut(b, tr_)
    run_up(b, tr_, e, 60, 10, 0.34)
    cut(b, e)
    cue(t, "savants: a pompous horn, a sour chord, a scamper")
    # exactly one
    t, ts, e = A(7), w("sophie"), Z(7)
    plucks(b, before([(t, .5 * Q, 76), (t + .5 * Q, .5 * Q, 76), (t + Q, .8 * Q, 69)], ts - 0.1), 0.42)
    horn(b, before([(ts, .5 * Q, 76), (ts + .5 * Q, .5 * Q, 79), (ts + Q, 1.5 * Q, 84)], e), 0.4, -12, 0.0, "soft")
    stab(b, ts, C1, 0.36)
    cut(b, e)
    cue(t, "enters: the theme's two knocks alone, then a warm C major for her name")
    # the girl
    t, tp, ts, t9, tf, tc, tk, e = A(8), w("parents"), w("stop"), A(9), w("fire"), w("clothes"), w("candles"), Z(9)
    part(t, tp, [1], "musicbox", 0.32, br=0)
    walk(tp - 0.2, (45, 44, 42, 41), (ts - tp) / 4)
    stab(b, ts, BAD, 0.36)
    cut(b, t9 - 0.03)
    pads(b, t9, ["Dm"], tf - t9, 0.34, 0.1)
    for k, x in enumerate((tf, tc, tk)):
        cut(b, x)
        stab(b, x, [[50, 57, 62, 65], [48, 55, 60, 63], [45, 52, 57, 60]][k], 0.38)
        droop(x + 0.28, [(50, 49), (48, 47), (45, 44, 40)][k], 0.16, 0.32)
    cut(b, e)
    cue(t, "girl: her tune on a music box; one chord lower for each thing they take")
    # quilts
    t, tl, ta, e = A(10), w("lit"), w("anyway"), Z(10)
    tiptoe(t, tl, (45, 52, 57, 52), 0.28)
    b.add("musicbox", I.musicbox(F(88), 0.3, _r()), tl, 0.2)
    ride(b, tl + 0.1, ta, [5], major=True, br=0)
    plucks(b, before(theme(tl + 0.1, [5]), ta), 0.4)
    hit(ta, C5, 0.36, True)
    cut(b, e)
    cue(t, "quilts: tiptoe in the dark; her tune by candle light, in the major")
    # Monsieur Le Blanc
    t, tn, t12, tm, tb, t13, tg, tt, e = A(11), w("women"), A(12), w("monsieur"), w("blanc"), A(13), w("good"), w("meet"), Z(13)
    part(t, tn - 0.15, [1], "fife", 0.34, low="tuba")
    stab(b, tn - 0.12, BAD, 0.38)
    cut(b, t12 - 0.03)
    tiptoe(t12, tm, (57, 60, 59, 56), 0.3)
    horn(b, before([(tm, .5 * Q, 76), (tm + .5 * Q, .5 * Q, 76), (tb, .8 * Q, 81)], t13), 0.42, -12, 0.0, "soft")
    cut(b, t13 - 0.03)
    part(t13, tg, [6], "vibes", 0.32, major=True)
    hit(tg, C5, 0.34, True)
    ride(b, tg + 0.5, tt - 0.1, [7], major=True)
    cut(b, tt - 0.04)
    hit(tt, BAD, 0.34)
    b.add("vibes", I.vibes(F(76), 0.3, _r()), tt + 0.5, 0.2)
    cut(b, e)
    cue(t, "leblanc: no entry; a sly tiptoe; her own theme in a deep false voice; found out")
    # wrong, and wrong
    t, tw, t15, tw2, e = A(14), w("wrong"), A(15), w("wrong2"), Z(15)
    ostinato(b, t, tw, [57, 60, 64, 60, 62, 65], 0.3, Q / 4)
    pads(b, t, ["Am"], tw - t, 0.28, 0.2)
    for x0, x, z in ((t, tw, t15 - 0.03), (t15, tw2, e)):
        cut(b, x)
        stab(b, x, [41, 48, 53, 54, 59], 0.42, fall=3.0)
        drum(b, x, 41, 0.6)
        cut(b, z)
    ostinato(b, t15, tw2, [58, 61, 65, 61], 0.32, Q / 4)
    cut(b, e)
    cue(t, "wrong: busy scribbling, a slammed chord; the same again a semitone higher")
    # luckily, unluckily
    t, tb, t17, tl, ty, e = A(16), w("beaten"), A(17), w("else"), w("trying"), Z(17)
    part(t, tb, [5], "vibes", 0.32, major=True)
    hit(tb, C5, 0.34, True)
    cut(b, t17 - 0.03)
    plucks(b, before(theme(t17, [1]), tl), 0.36)
    b.add("musicbox", I.musicbox(F(69), 0.3, _r()), tl + 0.05, 0.2)
    droop(ty, (45, 44, 40), 0.18)
    cut(b, e)
    cue(t, "alone: relief in C; one plucked line in an empty room")
    # the rope
    t, tf, tp, ts, e = A(18), w("fast"), w("splits"), w("still"), Z(18)
    part(t, tf, [5], "pluck", 0.36, major=True)
    rise(tf, tp, (60, 62, 64, 65, 67, 69, 71, 72, 74), "vibes", 0.28)
    drum(b, tp, 43, 0.5)
    ride(b, tp, ts, [6], major=True)
    horn(b, before([(tp, .8 * Q, 72)], ts), 0.36, -12, 0.0, "soft")
    horn(b, before([(tp, .8 * Q, 79)], ts), 0.36, -12, 0.0, "soft")
    cut(b, ts)
    pads(b, ts, ["C"], e - ts, 0.36, 0.05)
    b.add("vibes", I.vibes(F(84), 0.34, _r()), ts, 0.0)
    cut(b, e)
    cue(t, "rope: a skipping tune, a climb, two voices when it splits, one still note")
    # the giant plate
    t, tv, t20, tk, tp, t21, tm, e = A(19), w("every"), A(20), w("kicked"), w("piles"), A(21), w("map"), Z(21)
    roll(b, t, tv, 0.04, 0.26)
    pads(b, t, ["Am"], tv - t, 0.34, 0.2)
    stab(b, tv, C1, 0.4)
    cut(b, t20 - 0.03)
    pads(b, t20, ["Am", "F", "G"], (t21 - t20) / 3, 0.34, 0.2)
    ostinato(b, tk, tp, [57, 64, 69, 64], 0.32, Q / 4)
    ostinato(b, tp, t21 - 0.1, [55, 62, 67, 62], 0.26, Q / 2)
    cut(b, t21 - 0.03)
    pads(b, t21, ["C"], e - t21, 0.4, 0.05)
    star(t21 + 0.05, 0.26)
    horn(b, before([(tm, .9 * Q, 79), (w("stillness"), 1.3 * Q, 84)], e), 0.34, -12, 0.0, "soft")
    cut(b, e)
    cue(t, "plate: wide chords, grains of plucked notes that thin out, the star chord held still")
    # she won
    t, tt, tw, e = A(22), w("third"), w("won"), Z(22)
    tiptoe(t, tt, (57, 60, 64, 62), 0.3)
    roll(b, tt, tw, 0.05, 0.34)
    cut(b, tw)
    stab(b, tw, C1, 0.46)
    drum(b, tw, 48, 0.7)
    b.add("cymbal", I.cymbal(0.36, _r()), tw)
    star(tw + 0.05, 0.3)
    cut(b, e)
    cue(t, "won: a drum roll and the biggest C major of the piece")
    # the tower
    t, te, t24, th, tm, e = A(23), w("eiffel"), A(24), w("hers"), w("missing"), Z(24)
    run_up(b, t, te, 55, 10, 0.32)
    stab(b, te, [43, 55, 62, 67, 71], 0.4)
    ride(b, te + Q, t24, [7], major=True, low="tuba")
    cut(b, t24 - 0.03)
    part(t24, th - 0.15, [5, 6], "fife", 0.34, low="tuba", major=True)
    cut(b, th - 0.1)
    hit(tm, BAD, 0.32)
    droop(tm + 0.25, (45, 44), 0.17)
    cut(b, e)
    cue(t, "tower: a climb, a parade of names, a stop at the gap")
    # the list
    t, tl, ta, ti, e = A(25), w("list"), w("on"), w("it"), Z(25)
    part(t, tl, [1, 2], "vibes", 0.32, br=.2)
    part(tl, ta, [5, 6, 7], "pluck", 0.38, major=True)
    hit(ti, C5, 0.36, True)
    cut(b, e)
    cue(t, "list: her theme again, lightly; the major when the list unrolls")
    # three tries; a hundred and thirty-seven years
    t, tn, t27, th, ty = A(26), w("needed"), A(27), w("hundred"), w("years3")
    for k in range(3):
        b.add("vibes", I.vibes(F((72, 76, 79)[k]), 0.36, _r()), tn + 0.2 * k, 0.2)
        b.add("pluck", I.pluck(F((60, 64, 67)[k]), 0.4, _r(), dur=0.5), tn + 0.2 * k, -0.1)
    ride(b, t27, th, [1], br=.2)
    ostinato(b, th, ty, [57, 56, 57, 60], 0.3, Q / 2)
    walk(th, (45, 44, 43, 42, 41, 40), (ty - th) / 6, 0.32)
    cut(b, ty)
    stab(b, ty, C1, 0.42)
    x = ty + 0.72
    plucks(b, [(x, .5 * Q, 76), (x + .5 * Q, .5 * Q, 76)], 0.42)
    stab(b, x + Q, [48, 55, 64, 67, 72], 0.38)
    b.add("tuba", I.brass(F(36), 0.25, 0.44, _r(), "tuba", scoop=-10), x + Q, -0.1)
    star(x + Q, 0.22, (84, 88, 91), 0.06)
    cue(t, "ending: three notes for three tries; a long walk down for the years; the two knocks get their answer")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
