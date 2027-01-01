# Original score for "Down the Drain" (peigneur), composed and synthesized here: our own 8-bar turning waltz in
# F major, 3/4 at 156 bpm, whose tune circles round the same few notes like water round a hole; fife, vibes, plucks, soft
# horn, tuba. It winds tighter as the lake spins, runs dry when the lake is gone, and ends on a plop.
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
M.Q = Q = 60 / 156          # quarter note (s): a turning waltz
BAR = 3 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), F major: round and round, one step lower each time, then up and out
THEME = [
    (1, 0, 1, 72), (1, 1, .5, 74), (1, 1.5, .5, 72), (1, 2, 1, 69), (2, 0, 1, 72), (2, 1, .5, 74), (2, 1.5, .5, 72), (2, 2, 1, 65),
    (3, 0, 1, 70), (3, 1, .5, 72), (3, 1.5, .5, 70), (3, 2, 1, 67), (4, 0, 2, 69), (4, 2, 1, 65),
    (5, 0, 1, 74), (5, 1, .5, 77), (5, 1.5, .5, 74), (5, 2, 1, 70), (6, 0, 1, 72), (6, 1, .5, 77), (6, 1.5, .5, 72), (6, 2, 1, 69),
    (7, 0, 1, 67), (7, 1, 1, 70), (7, 2, 1, 76), (8, 0, 2, 77), (8, 2, 1, 72),
]
CHB = {1: "F", 2: "Dm", 3: "Gm", 4: "F", 5: "Bb", 6: "F", 7: "C7", 8: "F"}
CW = {"F": dict(oom=41, pah=[57, 60, 65]), "Dm": dict(oom=38, pah=[57, 62, 65]), "Gm": dict(oom=43, pah=[55, 58, 62]), "Bb": dict(oom=46, pah=[58, 62, 65]), "C7": dict(oom=36, pah=[55, 58, 64])}
FC = {"F": [41, 57, 60, 65], "Dm": [38, 57, 62, 65], "Gm": [43, 55, 58, 62], "Bb": [46, 58, 62, 65], "C7": [36, 55, 58, 64], "Fm": [41, 56, 60, 65], "Db": [49, 56, 61, 65], "Csus": [36, 55, 60, 65], "Am": [45, 57, 60, 64]}
G1, G5, BAD = [41, 53, 57, 60, 65], [57, 60, 65, 69], [41, 54, 57, 60, 63]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("calm", T.FLASH, S(4)[1]), ("sink", S(5)[0], S(7)[1]), ("mine", S(8)[0], S(10)[1]), ("spin", S(11)[0], S(12)[1]),
    ("safe", S(13)[0], S(14)[1]), ("bath", S(15)[0], S(16)[1]), ("salt", S(17)[0], S(18)[1]), ("gone", *S(19)), ("sea", S(20)[0], S(21)[1]),
    ("full", *S(22)), ("pop", *S(23)), ("ending", S(24)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = [(t0 + (bars.index(b) * 3 + beat) * Q * stretch, d * Q * stretch, m + transpose) for (b, beat, d, m) in THEME if b in bars]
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


def ride(b, t0, t1, bars=ALL, vel=0.4, pah=0.26, low="tuba", br=0.16, stretch=1.0):
    """the waltz figure: bass on one, plucked chord on two and three, until t1 (the caller cuts)"""
    k, q = 0, Q * stretch
    while t0 + k * 3 * q < t1 - 0.05:
        c, t = CW[CHB[bars[k % len(bars)]]], t0 + k * 3 * q
        m = c["oom"]
        if low == "tuba":
            b.add("tuba", I.brass(F(m), 0.24, vel, _r(), "tuba"), t, -0.1)
        else:
            b.add("pluck", I.pluck(F(m + 12), vel, _r(), dur=0.5), t, -0.1)
        for h in (1, 2):
            if br:
                b.add("snare", I.brush(br, _r()), t + h * q, 0.05)
            for j, mm in enumerate(c["pah"]):
                b.add("pluck", I.pluck(F(mm), pah * (0.9 if h == 1 else 0.75), _r(), dur=0.3), t + h * q + 0.012 * j, 0.3 - 0.15 * j)
        k += 1
    return t0 + k * 3 * q


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def run_up(b, t0, t1, lo=60, n=16, vel=0.28, kind="pluck"):
    """an F major scale climbing from t0 to t1"""
    sc = [0, 2, 4, 5, 7, 9, 10]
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
            sparkle(b, t + 0.04, (84, 88, 91))

    def droop(t, notes, gap=0.17, vel=0.34):
        for k, mm in enumerate(notes):
            b.add("tuba", I.brass(F(mm), gap * 1.1, vel, _r(), "tuba", scoop=-16), t + gap * k, -0.1)

    def whirl(t, e, lo=53, vel=0.3, q0=0.17, q1=0.09, up=True):
        """a four-note ring going round faster and faster"""
        k, x, ring = 0, t, (0, 4, 7, 12, 7, 4)
        while x < e - 0.04:
            u = (x - t) / max(0.1, e - t)
            b.add("pluck", I.pluck(F(lo + ring[k % 6] + (int(u * 4) if up else 0)), vel * (0.8 + 0.3 * u), _r(), dur=0.3), x, 0.5 * np.sin(k * 1.05))
            x += q0 + (q1 - q0) * u
            k += 1

    def drain(t, n=10, hi=89, vel=0.32, gap=0.07):
        for k in range(n):
            b.add("vibes", I.vibes(F(hi - 4 * k), vel, _r()), t + gap * k * (1 + 0.04 * k), 0.4 * np.cos(k * 1.3))

    # hook: the tune, the plug, the drain
    tp, tl, ta, tb2, e = w("plug"), w("lake1"), w("accident"), A(2), T.FLASH - 0.03
    part(0.0, tp, ALL, "pluck", 0.36, low="pluck")
    b.add("tuba", I.brass(F(41), 0.3, 0.46, _r(), "tuba", scoop=-12), tp, -0.1)
    drum(b, tp, 41, 0.5)
    whirl(tp + 0.2, tb2 - 0.05, 53, 0.3, 0.13, 0.08)
    cut(b, tb2 - 0.03)
    stab(b, ta, BAD, 0.34)
    droop(ta + 0.16, (41, 40), 0.16)
    cut(b, e)
    cue(0.0, "hook: the waltz on plucks, a tuba pop for the plug, a ring of notes winding round, a sour chord on 'accident'")
    # calm lake, one morning, stuck
    t, tv, td, t4, td2, ts, e = T.FLASH + 0.05, w("eleven"), w("deep"), A(4), w("drill"), w("stuck"), Z(4)
    part(t, t4 - 0.05, ALL, "fife", 0.34)
    sparkle(b, td + 0.02, (81, 84), 0.24)
    part(t4, td2, ALL, "vibes", 0.34, low="tuba")
    ostinato(b, td2, ts, [48, 49], 0.34, Q / 2)
    cut(b, ts)
    stab(b, ts, BAD, 0.36)
    cut(b, e)
    cue(t, "calm: the full tune on the fife over a flat lake, vibes for the morning; two low notes and a sour chord when the drill sticks")
    # lean, run, sink, puzzled
    t, t6, ta, ts, tw, t7, tn, te, e = A(5), A(6), fr(T.C6), w("sank"), w("feet2"), A(7), w("nothow"), w("works"), Z(7)
    for k, mm in enumerate((65, 64, 63, 62, 61, 60)):
        b.add("vibes", I.vibes(F(mm), 0.3, _r()), t + 0.17 * k, -0.3 + 0.1 * k)
    pads(b, t, ["Fm"], t6 - t, 0.26, 0.3)
    cut(b, t6 - 0.04)
    ostinato(b, t6, ta, [65, 68, 72, 68], 0.34, Q / 3)
    cut(b, ta)
    run_up(b, ta, ts, 53, 7, 0.28)
    b.add("tuba", I.brass(F(41), 0.9, 0.44, _r(), "tuba", scoop=-4), ts, -0.1)
    drum(b, ts, 36, 0.6)
    drain(ts + 0.05, 12, 89, 0.3, 0.085)
    cut(b, t7 - 0.05)
    ostinato(b, t7, te, [65, 62], 0.26, Q)
    cut(b, te)
    droop(te, (43, 41), 0.16)
    cut(b, e)
    cue(t, "sink: the vibes slide down with the leaning rig, quick running plucks, a long tuba note as the tower goes under; puzzled plucks")
    # mine, drums, alarm, cage
    t, tg, th, t9, tf, t10, tr_, tv, th2, te, e = A(8), w("junius"), w("heard"), A(9), w("floating"), A(10), fr(T.C10), fr(T.C10B), w("held"), w("eight"), Z(10)
    pads(b, t, ["Fm", "Db"], (tg - t) / 2, 0.3, 0.4)
    ostinato(b, t + 0.3, tg, [41, 48, 44, 48], 0.3, Q)
    cut(b, tg - 0.03)
    hit(tg, [53, 57, 60, 65], 0.32)
    b.add("vibes", I.vibes(F(81), 0.26, _r()), tg + 0.14, 0.2)
    cut(b, th)
    for k in range(2):
        drum(b, th + 0.06 + 0.3 * k, 41, 0.4)
    cut(b, t9 - 0.05)
    part(t9, t10 - 0.05, [1, 2, 3, 4], "pluck", 0.34, tr=-12, low="tuba")
    stab(b, t10, [53, 59, 62, 68], 0.34)
    for k in range(5):
        b.add("vibes", I.vibes(F(89 if k % 2 else 84), 0.3, _r()), t10 + 0.2 + 0.13 * k, 0.3)
    cut(b, tr_ - 0.03)
    ostinato(b, tr_, tv, [53, 56, 60, 65, 60, 56], 0.36, Q / 3)
    cut(b, tv)
    hit(tv, [53, 58, 60, 65], 0.32)
    for k, mm in enumerate((65, 67, 69, 70, 72, 74, 76, 77)):
        b.add("glock", I.glock(F(mm), 0.26, _r()), th2 - 0.24 + 0.075 * k, 0.4 - 0.1 * k)
    hit(te, G5, 0.36, True)
    cut(b, e)
    cue(t, "mine: dark low plucks under the lake, a bright chord for Gaddison, two knocks; the tune bobs along with the drums, runs, and counts to eight on the bells")
    # spin, swallow
    t, ts, t12, t2, tb, tl, e = A(11), w("spin"), A(12), w("second"), w("barges"), w("lot"), Z(12)
    whirl(t, t12 - 0.05, 53, 0.32, 0.19, 0.11)
    pads(b, t, ["Gm", "C7"], (t12 - t) / 2, 0.24, 0.3)
    cut(b, t12 - 0.04)
    ride(b, t12, tl, [5, 6, 7, 8], 0.42, stretch=0.86)
    horn(b, tune([5, 6, 7, 8], t12, tl - 0.05, stretch=0.86), 0.4, -12, 0.0, "soft")
    b.add("cymbal", I.cymbal(0.3, _r()), t2)
    drum(b, tb, 36, 0.5)
    cut(b, tl)
    drain(tl, 7, 84, 0.3, 0.055)
    b.add("tuba", I.brass(F(29 + 12), 0.24, 0.42, _r(), "tuba", scoop=-12), tl + 0.34, -0.1)
    cut(b, e)
    cue(t, "spin: a ring of plucks turning faster, the waltz tightens on the horn while the lake eats everything, a gulp on 'lot'")
    # safe, mud
    t, to, t14, tl, e = A(13), w("out"), A(14), w("lake2"), Z(14)
    part(t, to, [7, 8], "fife", 0.36)
    hit(to, G5, 0.38, True)
    cut(b, t14 - 0.05)
    droop(t14, (48, 46, 44, 41), 0.24, 0.34)
    cut(b, tl)
    b.add("musicbox", I.musicbox(F(77), 0.24, _r()), tl + 0.05, 0.2)
    cut(b, e)
    cue(t, "safe: two sunny bars; then the tuba walks down and one note is left in the mud")
    # bathtub, pizza
    t, tb, tp, ts, t16, th, tz, e = A(15), w("bathtub"), w("plug2"), w("salt2"), A(16), w("hole"), w("pizza"), Z(16)
    part(t, tp, ALL, "musicbox", 0.3, low="pluck", br=0)
    cut(b, tp)
    hit(tp, [53, 57, 60, 65], 0.34)
    sparkle(b, ts, (84, 88, 93), 0.3)
    cut(b, t16 - 0.05)
    roll(b, t16, th - 0.04, 0.04, 0.2)
    cut(b, th)
    b.add("pluck", I.pluck(F(53), 0.38, _r(), dur=0.4), th, 0.1)
    part(th + Q, tz, [5], "pluck", 0.32, low="pluck", br=0)
    cut(b, tz)
    hit(tz, G1, 0.38, True)
    cut(b, e)
    cue(t, "bath: a music box waltz in the tub, glassy salt notes, a dry roll for the drill, a proud chord for the pizza")
    # dissolve, loop
    t, td, tm, tb, t18, tb2, tr_, e = A(17), w("dissolves"), w("more"), w("bigger"), A(18), w("bigger2"), w("ran2"), Z(18)
    ostinato(b, t, tm, [77, 74, 70, 74], 0.24, Q / 2)
    pads(b, t, ["Bb", "Gm"], (tm - t) / 2, 0.26, 0.3)
    cut(b, tm - 0.03)
    whirl(tm, tb, 50, 0.3, 0.17, 0.14)
    hit(tb, [50, 57, 62, 65], 0.32)
    whirl(tb + 0.2, t18 - 0.04, 52, 0.32, 0.14, 0.12)
    cut(b, t18 - 0.03)
    whirl(t18, e - 0.02, 53, 0.34, 0.12, 0.065)
    for k, x in enumerate((tb2, w("got2"), tr_)):
        stab(b, x, [m + k for m in (53, 57, 60)], 0.34)
    cut(b, e)
    cue(t, "salt: droplets, then the ring of notes comes round again, each time higher and faster")
    # gone
    t, tg, e = A(19), w("gone"), Z(19)
    pads(b, t, ["Fm"], tg - t, 0.26, 0.3)
    b.add("vibes", I.vibes(F(68), 0.28, _r()), t + 0.3, 0.2)
    b.add("vibes", I.vibes(F(65), 0.28, _r()), t + 0.75, -0.2)
    cut(b, tg)
    b.add("musicbox", I.musicbox(F(72), 0.24, _r()), tg + 0.06, 0.1)
    cut(b, e)
    cue(t, "gone: almost nothing left, one music box note on 'gone'")
    # canal backwards, sea, waterfall
    t, tb, ts, t21, tw, tf, th, e = A(20), w("backwards"), w("sea"), A(21), w("waterfall"), w("fifteen"), w("high"), Z(21)
    ride(b, t, tb, [1, 2, 3], 0.38)
    rev = sorted([(t + (3 * 3 * Q) - (x - t) - d, d, m) for (x, d, m) in theme(t, [1, 2, 3])])
    melody(b, "vibes", before(rev, tb), 0.34, 0, "vibes", 0.1)
    cut(b, tb)
    for k in range(6):
        b.add("vibes", I.vibes(F(65 + 2 * k), 0.24 + 0.02 * k, _r()), tb + 0.11 * k, 0.5 - 0.2 * k)
    roll(b, ts - 0.1, t21 - 0.05, 0.1, 0.32)
    stab(b, ts, [41, 48, 53, 58, 65], 0.42)
    cut(b, t21 - 0.02)
    pads(b, t21, ["F", "Bb"], (tw - t21) / 2, 0.3, 0.2)
    horn(b, tune([5, 6], t21 + 0.1, tw - 0.05), 0.36, -12, 0.0, "soft")
    cut(b, tw)
    b.add("cymbal", I.cymbal(0.34, _r()), tw)
    hit(tw, G1, 0.4)
    run_up(b, tf - 0.1, th, 53, 15, 0.3)
    cut(b, th)
    hit(th, G5, 0.38, True)
    cut(b, e)
    cue(t, "sea: the tune played backwards for the canal, a big chord for the sea, a broad horn at the falls and fifteen notes for fifteen floors")
    # full, salty
    t, tn, ts, e = A(22), w("now"), w("salty"), Z(22)
    part(t, tn, [1, 2, 3], "fife", 0.34)
    cut(b, tn)
    ostinato(b, tn, ts, [65, 67], 0.26, Q / 2)
    cut(b, ts)
    stab(b, ts, BAD, 0.32)
    cut(b, e)
    cue(t, "full: the calm tune is back, a sour chord on 'salty'")
    # pop: one glock + tuba pair for each barge, on the frame it breaks the surface
    t, tb, e = A(23), w("back"), Z(23)
    pads(b, t, ["F", "Gm", "C7"], (tb - t) / 3, 0.2, 0.3)
    for k, mm in enumerate((65, 67, 69, 70, 72, 74, 76, 77, 81)):
        x = fr(T.POPS[k])
        b.add("glock", I.glock(F(mm), 0.3, _r()), x, 0.4 * np.sin(k * 2.1))
        b.add("tuba", I.brass(F(mm - 24), 0.13, 0.34, _r(), "tuba"), x, -0.1)
    cut(b, tb)
    hit(tb, G5, 0.38, True)
    cut(b, e)
    cue(t, "pop: nine barges, nine notes up the scale")
    # investigators, the drain
    t, tn, tf, t25, tg, td, tz = A(24), w("never"), w("fault"), A(25), w("gone2"), fr(T.C25), w("drain")
    ostinato(b, t, tn, [65, 68, 72, 68], 0.26, Q / 2)
    b.add("vibes", I.vibes(F(80), 0.24, _r()), tn, 0.2)
    ostinato(b, tn, tf, [64, 67], 0.24, Q / 2)
    cut(b, tf)
    droop(tf, (43, 42, 41), 0.16)
    cut(b, t25 - 0.05)
    part(t25, tg, [7], "vibes", 0.32, low="pluck", br=0)
    cut(b, tg)
    whirl(td - 0.1, tz, 57, 0.3, 0.1, 0.06, False)
    cut(b, tz)
    drain(tz, 6, 81, 0.28, 0.05)
    x = tz + 0.42
    b.add("tuba", I.brass(F(41), 0.3, 0.46, _r(), "tuba", scoop=-12), x, -0.1)
    drum(b, x, 41, 0.5)
    stab(b, x + Q, G5, 0.36)
    sparkle(b, x + Q + 0.04, (77, 81, 84))
    cue(t, "ending: tiptoe plucks for the investigators, a shrug, one last whirl and a plop")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
