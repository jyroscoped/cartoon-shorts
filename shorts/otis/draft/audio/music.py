# Original score for "Going Down? Not This Time" (otis), composed and synthesized here: our own 8-bar strolling rag in
# C major, 2/4 at 112 bpm, with a scale that climbs like a lift; muted horn, fife, vibes, plucks, tuba. It drops when
# the rope goes, holds its breath, and catches itself on the brake chord.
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
M.Q = Q = 60 / 112          # quarter note (s): a strolling pace
BAR = 2 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), C major: syncopated, going up a floor each bar, down the stairs at the end
THEME = [
    (1, 0, .25, 67), (1, .25, .5, 72), (1, .75, .25, 67), (1, 1, .5, 76), (1, 1.5, .5, 72), (2, 0, .75, 77), (2, .75, .25, 76), (2, 1, 1, 74),
    (3, 0, .25, 71), (3, .25, .5, 74), (3, .75, .25, 71), (3, 1, .5, 79), (3, 1.5, .5, 77), (4, 0, 1.5, 76), (4, 1.5, .5, 72),
    (5, 0, .25, 72), (5, .25, .5, 77), (5, .75, .25, 72), (5, 1, .5, 81), (5, 1.5, .5, 79), (6, 0, .75, 79), (6, .75, .25, 76), (6, 1, 1, 72),
    (7, 0, .5, 77), (7, .5, .5, 76), (7, 1, .5, 74), (7, 1.5, .5, 71), (8, 0, 1.5, 72), (8, 1.5, .5, 67),
]
CHB = {1: "C", 2: "Dm", 3: "G7", 4: "C", 5: "F", 6: "C", 7: "G7", 8: "C"}
CW = {"C": dict(oom=36, pah=[55, 60, 64]), "Dm": dict(oom=38, pah=[57, 62, 65]), "G7": dict(oom=43, pah=[53, 59, 62]), "F": dict(oom=41, pah=[57, 60, 65])}
FC = {"C": [36, 55, 60, 64], "Dm": [38, 57, 62, 65], "G7": [43, 53, 59, 62], "F": [41, 57, 60, 65], "Am": [45, 57, 60, 64], "Fm": [41, 56, 60, 65], "Cm": [36, 55, 60, 63], "Ab": [44, 56, 60, 63], "Gsus": [43, 55, 60, 62]}
G1, G5, BAD = [36, 52, 55, 60, 64], [55, 60, 64, 67], [36, 51, 54, 57, 63]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("stairs", T.FLASH, S(3)[1]), ("factory", S(4)[0], S(7)[1]), ("spring", S(8)[0], S(9)[1]), ("nobody", *S(10)), ("fair", S(11)[0], S(12)[1]),
    ("high", S(13)[0], S(14)[1]), ("cut", S(15)[0], S(16)[1]), ("sad", *S(17)), ("bow", S(18)[0], S(19)[1]), ("teeth", S(20)[0], S(21)[1]),
    ("store", S(22)[0], S(25)[1]), ("city", S(26)[0], S(28)[1]), ("ending", S(29)[0], T.DUR),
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
    """the strolling figure: bass on the beat, plucked chord turning round in eighths, until t1 (the caller cuts)"""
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


def run_up(b, t0, t1, lo=60, n=16, vel=0.28, kind="pluck"):
    """a C major scale climbing from t0 to t1"""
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
            sparkle(b, t + 0.04, (84, 88, 91))

    def droop(t, notes, gap=0.17, vel=0.34):
        for k, mm in enumerate(notes):
            b.add("tuba", I.brass(F(mm), gap * 1.1, vel, _r(), "tuba", scoop=-16), t + gap * k, -0.1)

    # hook: up, up, and the rope goes
    tf, tr_, tb, e = w("flaw"), w("rope"), w("broke"), T.FLASH - 0.03
    part(0.0, tf, ALL, "pluck", 0.36, low="pluck")
    stab(b, tf, BAD, 0.34)
    for k in range(3):
        b.add("pluck", I.pluck(F(63 - k), 0.34, _r(), dur=0.3), tr_ - 0.3 + 0.17 * k, 0.1)
    cut(b, tb)
    for k in range(9):
        b.add("vibes", I.vibes(F(91 - 4 * k), 0.34, _r()), tb + 0.06 * k, 0.3 - 0.08 * k)
    b.add("tuba", I.brass(F(36), 0.3, 0.44, _r(), "tuba", scoop=-12), fr(90), -0.1)
    drum(b, fr(90), 36, 0.6)
    cut(b, e)
    cue(0.0, "hook: a climbing pluck tune, a sour chord on 'flaw', the vibes tumble down when the rope breaks")
    # stairs
    t, ts, e = T.FLASH + 0.05, w("took"), Z(3)
    part(t, ts, ALL, "horn", 0.36)
    part(ts, e, [7, 8], None, stretch=1.35, low="tuba")
    cue(t, "stairs: the strolling horn for the boxes, a plodding tuba for the people")
    # factory: mill, Otis, heavy, trust
    t, tm, t5, to, tn, th, tu, t7, tq, e = A(4), w("mechanic"), A(5), w("elisha"), w("bed"), A(6), w("upstairs"), A(7), w("rope2"), Z(7)
    pads(b, t, ["F", "C"], (tm - t) / 2, 0.32, 0.3)
    melody(b, "vibes", tune([5, 6], t, tm - 0.05), 0.32, 0, "vibes")
    cut(b, t5 - 0.05)
    hit(to, G5, 0.36, True)
    part(to + Q / 2, tn, ALL, "vibes", 0.34, low="pluck")
    hit(tn, [53, 57, 60, 65], 0.34)
    part(tn + Q / 2, th - 0.05, [5, 6], "pluck", 0.34)
    ostinato(b, th, tu, [36, 43, 36, 43], 0.38, Q / 2)
    cut(b, tu)
    run_up(b, tu, t7 - 0.06, 55, 9, 0.3)
    cut(b, t7 - 0.05)
    ostinato(b, t7, tq, [63, 60], 0.28, Q / 2)
    cut(b, tq)
    stab(b, tq, BAD, 0.3)
    cut(b, e)
    cue(t, "factory: warm pads at the mill, a bright chord for Otis, low plucks under the machines, two worried notes for the rope")
    # spring: wagon, bolted
    t, ts, t9, tb, tp, tr_, e = A(8), w("spring"), A(9), w("bolted"), w("platform"), w("brilliant"), Z(9)
    part(t, ts, [1, 2], "pluck", 0.34, low="pluck")
    hit(ts, [53, 57, 60, 65], 0.36)
    b.add("vibes", I.vibes(F(84), 0.3, _r()), ts + 0.12, 0.2)
    cut(b, t9 - 0.05)
    hit(tb, G1, 0.38)
    run_up(b, tb + 0.15, tr_, 60, 12, 0.3)
    hit(tr_, G5, 0.38, True)
    cut(b, e)
    cue(t, "spring: tiptoe plucks as the spring is taken, a solid chord when it is bolted on, a scale up to 'brilliant'")
    # nobody
    t, tn, tb, e = A(10), w("nobody"), w("bought"), Z(10)
    ostinato(b, t, tn, [67, 72, 76, 72], 0.28, Q / 2)
    cut(b, tn)
    droop(tn, (43, 42, 41, 36), 0.2, 0.36)
    b.add("musicbox", I.musicbox(F(84), 0.26, _r()), w("one"), 0.2)
    cut(b, e)
    cue(t, "nobody: the tuba walks down the stairs, one lonely music box note")
    # fair, show
    t, tf, t12, ts, e = A(11), w("fair"), A(12), w("show"), Z(12)
    b.add("cymbal", I.cymbal(0.32, _r()), t)
    part(t, t12 - 0.05, ALL, "fife", 0.38)
    roll(b, t12, ts - 0.02, 0.05, 0.24)
    cut(b, ts)
    hit(ts, G1, 0.42, True)
    drum(b, ts, 36, 0.5)
    pads(b, ts, ["C"], e - ts, 0.28, 0.1)
    cut(b, e)
    cue(t, "fair: the full tune on the fife with cymbals, a drum roll into 'show'")
    # high, order
    t, th, t14, to, tc, e = A(13), w("high"), A(14), w("order"), w("cut"), Z(14)
    run_up(b, t, th, 60, 15, 0.3)
    pads(b, t, ["C", "Dm", "F"], (th - t) / 3, 0.26, 0.2)
    cut(b, th)
    pads(b, th, ["Gsus"], t14 - th, 0.32, 0.1)
    for k in range(4):
        b.add("vibes", I.vibes(F(91), 0.24, _r()), th + 0.22 * k, 0.3)
    cut(b, t14 - 0.05)
    roll(b, t14, tc - 0.02, 0.06, 0.22)
    cut(b, tc)
    stab(b, tc, [43, 53, 59, 65], 0.42)
    cut(b, e)
    cue(t, "high: a scale climbs with the lift and hangs on an open chord; a dry roll stops on 'cut'")
    # cut, drop
    t, tx, ts, t16, tl, tn, e = A(15), w("axe"), w("snap"), A(16), w("only"), w("inches"), Z(16)
    ostinato(b, t, ts, [48, 49], 0.34, Q / 2)
    cut(b, ts)
    drum(b, ts, 36, 0.7)
    stab(b, ts, BAD, 0.44, fall=6.0)
    cut(b, t16 - 0.02)
    hit(fr(903), G1, 0.44, True)
    cut(b, tl - 0.02)
    part(tl, tn, [1, 2], "fife", 0.34)
    hit(tn, G5, 0.34)
    cut(b, e)
    cue(t, "cut: two low notes waiting, the snap, a falling chord and then a catch in C major; the fife shrugs")
    # sad
    t, ts, te, e = A(17), w("stairs2"), w("everybody"), Z(17)
    droop(t, (43, 41, 39, 36), 0.24, 0.34)
    pads(b, t, ["Fm", "Cm"], (te - t) / 2, 0.24, 0.2)
    cut(b, te)
    hit(te, [55, 60, 64, 67], 0.34)
    ride(b, te + Q / 2, e, [1])
    cut(b, e)
    cue(t, "sad: a small funeral for the stairs, cheerful again on 'everybody'")
    # bow, bent
    t, tb, tr_, ts, t19, tp, ty, to, e = A(18), w("bow"), w("rope4"), w("string"), A(19), w("pulled"), w("spring3"), w("out"), Z(19)
    ostinato(b, t, tb, [72, 76, 79, 76], 0.26, Q / 2)
    pads(b, t, ["C"], tb - t, 0.2, 0.3)
    cut(b, tb)
    hit(tb, G5, 0.32, True)
    for k in range(5):
        b.add("pluck", I.pluck(F(60 + 2 * k), 0.32, _r(), dur=0.3), tr_ + 0.09 * k, 0.1)
    cut(b, t19 - 0.05)
    ostinato(b, t19, tp, [67, 71, 74, 71], 0.26, Q / 2)
    pads(b, t19, ["Gsus", "G7"], (e - t19) / 2, 0.26, 0.3)
    for k, mm in enumerate((67, 69, 71, 72, 74)):
        b.add("vibes", I.vibes(F(mm), 0.28, _r()), tp + 0.1 * k, 0.1)
    b.add("musicbox", I.musicbox(F(91), 0.24, _r()), to, 0.2)
    cut(b, e)
    cue(t, "bow: light thinking plucks, five rising notes as the string is drawn, a held chord while the spring is bent")
    # teeth, brake
    t, tc, ts, tt_, tb, t21, tk, e = A(20), w("cut2"), w("sprang"), w("teeth"), w("both"), A(21), w("brake"), Z(21)
    cut(b, tc)
    b.add("pluck", I.pluck(F(55), 0.36, _r(), dur=0.3), tc, 0.1)
    run_up(b, ts, ts + 0.32, 60, 8, 0.36)
    hit(ts + 0.34, [43, 53, 59, 65], 0.38)
    hit(tt_, G1, 0.44)
    drum(b, tt_, 36, 0.6)
    pads(b, tt_, ["C"], tb - tt_, 0.26, 0.1)
    hit(tb, G5, 0.36, True)
    cut(b, t21 - 0.05)
    part(t21, tk, [5, 6], "horn", 0.36)
    hit(tk, G1, 0.42, True)
    cut(b, e)
    cue(t, "teeth: silence at the cut, a quick scale flies outward and lands on the brake chord; a proud horn")
    # store, five, need, look
    t, ts, t22b, t23, t24, tn, t25, tl, e = A(22), w("store"), w("elevator2"), A(23), A(24), w("need"), A(25), w("look"), Z(25)
    part(t, ts, ALL, "vibes", 0.34)
    hit(ts, G5, 0.36, True)
    part(ts + Q / 2, t23 - 0.05, [5, 6, 7, 8], "fife", 0.34)
    for k, mm in enumerate((60, 64, 67, 72, 76)):
        b.add("glock", I.glock(F(mm + 12), 0.3, _r()), t23 + 0.05 + 0.27 * k, 0.3 - 0.12 * k)
        b.add("tuba", I.brass(F([36, 38, 40, 41, 43][k]), 0.16, 0.34, _r(), "tuba"), t23 + 0.05 + 0.27 * k, -0.1)
    cut(b, t24 - 0.05)
    ostinato(b, t24, tn, [67, 64], 0.28, Q / 2)
    cut(b, tn)
    droop(tn, (43, 41, 36), 0.14)
    cut(b, t25 - 0.05)
    part(t25, tl, [1, 2], "vibes", 0.32)
    hit(tl, G1, 0.38, True)
    cut(b, e)
    cue(t, "store: vibes on the street, the fife goes shopping, five bells for five floors, a tuba shrug, an 'ooh' chord")
    # city, Paris, New York
    t, tg, tt_, tk, t27, te, t28, tm, e = A(26), w("grow"), w("tall"), w("liked"), A(27), w("eiffel"), A(28), w("empire"), Z(28)
    pads(b, t, ["F", "G7", "C"], (tt_ - t) / 3, 0.28, 0.3)
    run_up(b, t + 0.2, tt_, 60, 18, 0.32)
    b.add("cymbal", I.cymbal(0.32, _r()), tt_)
    hit(tt_, G1, 0.42, True)
    cut(b, t27 - 0.05)
    melody(b, "musicbox", tune([1, 2], t27, te - 0.05), 0.3, 0, "musicbox", 0.1)
    pads(b, t27, ["F"], te - t27, 0.26, 0.2)
    part(te, t28 - 0.05, [5, 6], "fife", 0.36)
    pads(b, t28, ["G7"], tm - t28, 0.3, 0.1)
    hit(tm, G1, 0.44, True)
    drum(b, tm, 36, 0.5)
    pads(b, tm, ["C"], e - tm, 0.32, 0.1)
    cut(b, e)
    cue(t, "city: a scale grows to 'tall', a music box in Paris, the widest chord for New York")
    # ending
    t, tn, tv, t30, tr_, ts, tc, d = A(29), w("nervous"), w("elevator3"), A(30), w("relax"), w("somebody"), w("cut3"), fr(W["rope7"]) + 0.05
    ostinato(b, t, tn, [60, 63], 0.28, Q / 2)
    cut(b, tn)
    stab(b, tn, BAD, 0.3)
    for k in range(4):
        b.add("pluck", I.pluck(F(63 + (k % 2)), 0.3, _r(), dur=0.2), tv - 0.1 + 0.12 * k, 0.1)
    cut(b, t30 - 0.02)
    part(tr_, ts, [5], "vibes", 0.32, low="pluck", br=0)
    pads(b, ts, ["Gsus"], tc - ts, 0.28, 0.2)
    cut(b, tc)
    b.add("pluck", I.pluck(F(55), 0.38, _r(), dur=0.4), tc, 0.1)
    b.add("tuba", I.brass(F(36), 0.4, 0.44, _r(), "tuba", scoop=-12), d, -0.1)
    drum(b, d, 36, 0.6)
    stab(b, d, G1, 0.38)
    stab(b, d + Q * 0.9, G5, 0.36)
    sparkle(b, d + Q * 0.9 + 0.04, (84, 88, 91))
    cue(t, "ending: two nervous notes, a relaxed bar, silence at 'cut', the button")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
