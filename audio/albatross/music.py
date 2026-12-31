# Original score for "He Pedalled a Plane to France" (albatross), composed and synthesized here: our own 8-bar cycling
# tune in D major, 2/4 at 126 bpm, with a pedalling pluck figure that slows down when the legs do; fife, soft horn, vibes,
# glock, tuba. It stops for each blow (radio, water, cramp) and lands with a button.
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
M.Q = Q = 60 / 126          # quarter note (s): a brisk pedalling pace
BAR = 2 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), D major: it climbs, coasts, climbs again
THEME = [
    (1, 0, .5, 69), (1, .5, .5, 74), (1, 1, .5, 78), (1, 1.5, .5, 76), (2, 0, 1, 81), (2, 1, 1, 78),
    (3, 0, .5, 79), (3, .5, .5, 83), (3, 1, .5, 81), (3, 1.5, .5, 79), (4, 0, 1.5, 76), (4, 1.5, .5, 69),
    (5, 0, .5, 71), (5, .5, .5, 74), (5, 1, .5, 79), (5, 1.5, .5, 78), (6, 0, 1, 78), (6, 1, .5, 74), (6, 1.5, .5, 69),
    (7, 0, .5, 73), (7, .5, .5, 76), (7, 1, .5, 81), (7, 1.5, .5, 73), (8, 0, 1.5, 74), (8, 1.5, .5, 69),
]
CHB = {1: "D", 2: "D", 3: "Em", 4: "A7", 5: "G", 6: "D", 7: "A7", 8: "D"}
CW = {"D": dict(oom=38, pah=[57, 62, 66]), "Em": dict(oom=40, pah=[59, 64, 67]), "A7": dict(oom=45, pah=[55, 61, 64]), "G": dict(oom=43, pah=[59, 62, 67])}
FC = {"D": [38, 57, 62, 66], "Em": [40, 55, 59, 64], "A7": [45, 55, 61, 64], "G": [43, 55, 59, 62], "Bm": [47, 54, 59, 62], "Gm": [43, 55, 58, 62], "Dm": [38, 57, 62, 65], "Bb": [46, 58, 62, 65], "Dsus": [38, 57, 62, 67]}
G1, G5, BAD = [38, 54, 57, 62, 66], [57, 62, 66, 69], [38, 53, 57, 60, 66]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("plane", T.FLASH, S(4)[1]), ("engine", *S(5)), ("money", S(6)[0], S(9)[1]), ("takeoff", S(10)[0], S(11)[1]), ("sea", S(12)[0], S(14)[1]),
    ("spent", S(15)[0], S(17)[1]), ("boat", S(18)[0], S(19)[1]), ("calm", S(20)[0], S(21)[1]), ("wing", S(22)[0], S(25)[1]), ("cramp", S(26)[0], S(27)[1]),
    ("france", S(28)[0], S(29)[1]), ("prize", *S(30)), ("three", *S(31)), ("ending", S(32)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = [(t0 + (bars.index(b) * 2 + beat) * Q * stretch, d * Q * stretch, m + transpose) for (b, beat, d, m) in THEME if b in bars]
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


def ride(b, t0, t1, bars=ALL, vel=0.4, pah=0.26, low="tuba", br=0.18, stretch=1.0):
    """the pedalling figure: bass on the beat, plucked chord turning round in eighths, until t1 (the caller cuts)"""
    k, q = 0, Q * stretch
    while t0 + k * 2 * q < t1 - 0.05:
        c, t = CW[CHB[bars[k % len(bars)]]], t0 + k * 2 * q
        for h in (0, 1):
            m = c["oom"] + (0 if h == 0 else 7 if c["oom"] < 43 else -5)
            if low == "tuba":
                b.add("tuba", I.brass(F(m), 0.2, vel * (1 if h == 0 else 0.8), _r(), "tuba"), t + h * q, -0.1)
            else:
                b.add("pluck", I.pluck(F(m + 12), vel, _r(), dur=0.5), t + h * q, -0.1)
            if br:
                b.add("snare", I.brush(br, _r()), t + (h + 0.5) * q, 0.05)
        for n, j in enumerate((0, 1, 2, 1)):
            b.add("pluck", I.pluck(F(c["pah"][j]), pah * (1 if n % 2 else 0.85), _r(), dur=0.3), t + n * q / 2, 0.3 - 0.15 * j)
        k += 1
    return t0 + k * 2 * q


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def run_up(b, t0, t1, lo=62, n=16, vel=0.28, kind="pluck"):
    """a D major scale climbing from t0 to t1"""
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

    def hit(t, notes=G5, vel=0.36, gl=False):
        stab(b, t, notes, vel)
        if gl:
            sparkle(b, t + 0.04, (86, 90, 93))

    def droop(t, notes, gap=0.17, vel=0.34):
        for k, mm in enumerate(notes):
            b.add("tuba", I.brass(F(mm), gap * 1.1, vel, _r(), "tuba", scoop=-16), t + gap * k, -0.1)

    # hook
    tt_, e = w("through"), T.FLASH - 0.03
    part(0.0, tt_, ALL, "pluck", 0.36, low="pluck")
    pads(b, tt_, ["D"], e - tt_, 0.36, 0.08)
    b.add("cymbal", I.cymbal(0.3, _r()), tt_)
    run_up(b, tt_, tt_ + 0.5, 74, 8, 0.3, "glock")
    cut(b, e)
    cue(0.0, "hook: the pedalling plucks alone, then a wide open chord when the plane is seen")
    # plane: span, parts, scale
    t, ta, t3, tf, tw, t4, e = T.FLASH + 0.05, w("airliner"), A(3), w("film"), w("ten"), A(4), Z(4)
    part(t, ta, ALL, "horn", 0.36)
    hit(ta, G1, 0.38)
    cut(b, t3 - 0.05)
    part(t3, tf, [5, 6, 7, 8], "vibes", 0.34, low="pluck")
    sparkle(b, tf, (90, 93, 98), 0.26)
    cut(b, t4 - 0.05)
    ostinato(b, t4, tw, [62, 66, 69, 66], 0.28, Q / 2)
    cut(b, tw)
    b.add("musicbox", I.musicbox(F(86), 0.3, _r()), tw, 0.2)
    b.add("musicbox", I.musicbox(F(81), 0.3, _r()), tw + 0.2, 0.2)
    cut(b, e)
    cue(t, "plane: a soft horn measures the wing, vibes and plucks for tubes and film, a music box for the ten-year-old")
    # engine
    t, tc, tb, e = A(5), w("cyclist"), w("bryan"), Z(5)
    ostinato(b, t, tc, [38, 45, 38, 45], 0.36, Q / 2)
    cut(b, tc)
    hit(tc, G5, 0.34)
    ride(b, tc + Q / 2, tb, [1])
    cut(b, tb)
    hit(tb, G1, 0.38, True)
    part(tb + Q, e, [1, 2], "fife", 0.34)
    cue(t, "engine: a chugging low pluck, a chord on 'cyclist', the fife greets Bryan")
    # money: loan, debt, prize, map
    t, tl, t7, th, t8, tp, t9, tm, e = A(6), w("loan"), A(7), w("owed"), A(8), w("prize"), A(9), w("muscle"), Z(9)
    part(t, tl, ALL, "horn", 0.32, low="pluck")
    hit(tl, G5, 0.32)
    cut(b, t7 - 0.05)
    pads(b, t7, ["Gm"], th - t7, 0.24, 0.1)
    cut(b, th)
    for k in range(3):
        stab(b, th + 0.27 * k, [m - k for m in BAD], 0.4 - 0.04 * k)
    droop(w("dollars"), (45, 44, 43, 38), 0.11)
    cut(b, t8 - 0.05)
    run_up(b, t8, tp, 74, 8, 0.28, "glock")
    hit(tp, G1, 0.38, True)
    cut(b, t9 - 0.05)
    part(t9, tm, [1, 2], "fife", 0.36)
    hit(tm, [57, 61, 64, 69], 0.34)
    cut(b, e)
    cue(t, "money: a friendly horn, three sinking chords for the debt, a glitter run to the prize, a cheeky chord on 'muscle'")
    # takeoff, low
    t, to, t11, ts, e = A(10), w("took"), A(11), w("sea"), Z(11)
    pads(b, t, ["Dsus"], to - t, 0.28, 0.4)
    ostinato(b, t, to, [50, 57, 62, 57], 0.3, Q / 2)
    roll(b, to - 0.8, to - 0.02, 0.05, 0.26)
    cut(b, to)
    hit(to, G1, 0.42, True)
    part(to + 0.02, t11 - 0.02, ALL, "horn", 0.38)
    part(t11, ts, [5, 6, 7, 8], "fife", 0.36)
    plucks(b, [(ts, 0.3, 74), (ts + 0.12, 0.3, 69), (ts + 0.24, 0.5, 62)], 0.36)
    cut(b, e)
    cue(t, "takeoff: a held chord and quickening plucks, the full tune as she lifts, the fife skimming the water")
    # sea: bottle, wind, radio
    t, t13, tg, t14, tf, e = A(12), A(13), w("against"), A(14), w("failed"), Z(14)
    part(t, t13 - 0.05, ALL, "vibes", 0.32, low="pluck")
    pads(b, t13, ["Dm", "Bb"], (tg - t13) / 2, 0.32, 0.1)
    ostinato(b, t13, tg, [62, 65, 64, 61], 0.32, Q / 2)
    roll(b, tg - 0.5, tg - 0.02, 0.05, 0.3)
    cut(b, tg)
    stab(b, tg, BAD, 0.42)
    drum(b, tg, 38, 0.6)
    cut(b, t14 - 0.05)
    ride(b, t14, tf, [3, 4], low="pluck")
    cut(b, tf)
    stab(b, tf, BAD, 0.36, fall=5.0)
    droop(tf + 0.3, (43, 38), 0.16)
    cut(b, e)
    cue(t, "sea: an easy ride, the minor turn of the wind and a drum on 'against'; the radio dies on a falling chord")
    # spent: empty, legs, haze
    t, tg, t16, tc, t17, ts, e = A(15), w("gone"), A(16), w("cramping"), A(17), w("still"), Z(17)
    part(t, tg, [1, 2, 3, 4], "pluck", 0.32, stretch=1.35, low="pluck", br=0)
    cut(b, tg)
    b.add("pluck", I.pluck(F(62), 0.34, _r(), dur=0.8), tg, 0.1)
    cut(b, t16 - 0.05)
    ostinato(b, t16, tc, [50, 53, 50, 56], 0.32, Q * 0.7)
    cut(b, tc)
    for k in range(3):
        stab(b, tc + 0.16 * k, [m + k for m in BAD], 0.34)
    cut(b, t17 - 0.05)
    pads(b, t17, ["Bm", "Gm"], (e - t17) / 2, 0.32, 0.25)
    cut(b, e)
    cue(t, "spent: the pedalling figure at three quarters speed, one last drop of a note, cramp chords, grey pads in the haze")
    # boat, climb
    t, to, t19, tc, tk, e = A(18), w("over"), A(19), w("climbed"), w("hook"), Z(19)
    droop(t, (50, 49, 48, 47, 45), 0.32, 0.32)
    pads(b, t, ["Gm"], t19 - t, 0.24, 0.2)
    cut(b, t19 - 0.05)
    pads(b, tc, ["G", "A7"], (tk - tc) / 2, 0.28, 0.2)
    run_up(b, tc, tk, 62, 14, 0.3)
    cut(b, tk)
    for k in range(3):
        b.add("pluck", I.pluck(F(69), 0.32 - 0.04 * k, _r(), dur=0.3), tk + 0.2 * k, 0.1)
    cut(b, e)
    cue(t, "boat: the tuba gives up step by step; plucks climb with the plane and wait at the hook")
    # calm, keep
    t, ts, tu, tk, e = A(20), w("smoother"), w("unluckily"), w("keep"), Z(21)
    pads(b, t, ["G", "D"], (tu - t) / 2, 0.32, 0.3)
    melody(b, "vibes", tune([5, 6, 7, 8], t, tu - 0.1), 0.34, 0, "vibes")
    sparkle(b, ts, (86, 90, 93), 0.24)
    cut(b, tu)
    droop(tu, (50, 46, 43), 0.2)
    cut(b, tk)
    part(tk, e, [1, 2], None, low="tuba", stretch=1.1)
    cue(t, "calm: smooth pads and vibes in the still air; a drooping tuba, and the pedals start again on 'keep'")
    # wing: slice, jet, snow, slow
    t, ts, t23, tr, te, t24, th, t25, tl, e = A(22), w("pushing"), A(23), w("rush"), w("engine2"), A(24), w("snowshoe"), A(25), w("slowly"), Z(25)
    ostinato(b, t, ts, [74, 78, 81, 78], 0.26, Q / 2)
    pads(b, t, ["D"], ts - t, 0.22, 0.3)
    cut(b, ts)
    for k in range(3):
        stab(b, ts + 0.24 * k, [m - 2 * k for m in G5], 0.32)
    cut(b, t23 - 0.05)
    ostinato(b, t23, tr, [66, 69, 74, 69], 0.3, Q / 2)
    for k in range(int((te - tr) / (Q / 4))):
        b.add("pluck", I.pluck(F([74, 78, 81, 86][k % 4]), 0.32, _r(), dur=0.2), tr + k * Q / 4, 0.4 * np.sin(k))
    cut(b, te)
    hit(te, G1, 0.42)
    drum(b, te, 38, 0.55)
    cut(b, t24 - 0.05)
    plucks(b, tune([1], t24, th - 0.4), 0.34)
    for k, mm in enumerate((50, 45, 38)):
        b.add("tuba", I.brass(F(mm), 0.18, 0.34, _r(), "tuba"), t24 + 0.45 + 0.2 * k, -0.1)
    cut(b, th)
    hit(th, G5, 0.36, True)
    cut(b, t25 - 0.05)
    pads(b, t25, ["G", "D", "A7"], (e - t25) / 3, 0.32, 0.3)
    melody(b, "vibes", tune([1, 2, 3], t25, e, stretch=1.3), 0.3, 0, "vibes")
    cut(b, e)
    cue(t, "wing: light plucks for the air, three steps down on 'pushing'; a scurry for the small wing, a big engine chord; tuba sinks in the snow; slow pads for the giant wing")
    # pair, cramp
    t, tl, t27, t1, t2, tb, e = A(26), w("legs2"), A(27), w("oneleg"), w("other"), w("both"), Z(27)
    part(t, tl, [5, 6], "pluck", 0.32, stretch=1.1)
    hit(tl, G5, 0.32)
    cut(b, t27 - 0.05)
    ostinato(b, t27, t1, [50, 57, 53, 57], 0.32, Q / 2)
    cut(b, t1)
    stab(b, t1, BAD, 0.34)
    cut(b, t2)
    stab(b, t2, [m + 2 for m in BAD], 0.38)
    cut(b, tb)
    stab(b, tb, [m + 4 for m in BAD], 0.44)
    drum(b, tb, 38, 0.6)
    cut(b, e)
    cue(t, "cramp: one pluck engine and three sharper and sharper cramp chords")
    # france: coast, land
    t, tf, t29, tl, e = A(28), w("fortynine"), A(29), w("landed"), Z(29)
    pads(b, t, ["G"], tf - t, 0.3, 0.3)
    horn(b, tune([5], t, tf, stretch=1.2), 0.34, -12, 0.0, "soft")
    cut(b, tf)
    part(tf, tl, ALL, "fife", 0.38)
    hit(tl + 0.2, G1, 0.44, True)
    b.add("cymbal", I.cymbal(0.34, _r()), tl + 0.2)
    pads(b, tl + 0.3, ["D"], e - tl - 0.3, 0.3, 0.1)
    cut(b, e)
    cue(t, "france: the noble horn sees land, the fife sprints in, the full chord as she touches the sand")
    # prize
    t, tw, to, e = A(30), w("twice"), w("owed2"), Z(30)
    part(t, tw, ALL, "horn", 0.34)
    hit(tw, G1, 0.4, True)
    ride(b, tw + Q / 2, to, [5, 6])
    cut(b, to)
    droop(to, (43, 50), 0.14)
    cut(b, e)
    cue(t, "prize: the strolling horn, a rich chord on 'twice'")
    # three
    t, t1, t2, t3, e = A(31), w("pilot"), w("passenger"), w("engine3"), Z(31)
    ostinato(b, t, t1, [62, 66, 69, 66], 0.3, Q / 2)
    cut(b, t1)
    hit(t1, G5, 0.36, True)
    ride(b, t1 + Q / 2, t2, [1])
    cut(b, t2)
    hit(t2, [59, 62, 67, 71], 0.36, True)
    ride(b, t2 + Q / 2, t3, [5])
    cut(b, t3)
    hit(t3, [57, 61, 67, 73], 0.4)
    for k in range(int((e - t3) / (Q / 4))):
        b.add("pluck", I.pluck(F([45, 52][k % 2]), 0.32, _r(), dur=0.2), t3 + k * Q / 4, -0.1)
    cut(b, e)
    cue(t, "three: a brighter chord for each costume, an engine chug under the last")
    # ending
    t, tl, d = A(32), w("lie"), fr(W["down2"]) + 0.05
    part(t, tl, [5, 6, 7], "pluck", 0.32, stretch=1.3, low="pluck", br=0)
    b.add("vibes", I.vibes(F(74), 0.3, _r()), tl, 0.1)
    for k, mm in enumerate((69, 64, 57)):
        b.add("vibes", I.vibes(F(mm), 0.3, _r()), tl + 0.08 * (k + 1), 0.0)
    cut(b, d - 0.02)
    b.add("tuba", I.brass(F(38), 0.4, 0.44, _r(), "tuba", scoop=-12), d, -0.1)
    drum(b, d, 38, 0.6)
    stab(b, d, G1, 0.38)
    stab(b, d + Q * 1.5, G5, 0.34)
    sparkle(b, d + Q * 1.5 + 0.04, (86, 90, 93))
    cue(t, "ending: the pedalling figure winding down, the flop into the sand, the button")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
