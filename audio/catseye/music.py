# Original score for "They Blamed the Pigeons" (pigeons), composed and synthesized here: our own 8-bar detective swing in
# D minor, 4/4 at 126 bpm: three sneaking steps up over a walking bass. It is the pigeons' tune; it opens into D major
# whenever the universe shows itself, and ends there: not guilty.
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
M.Q = Q = 60 / 126          # quarter note (s): a tiptoeing swing in four
BAR = 4 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), D minor: three sneaking steps up, a turn of the head, and back down the stairs
THEME = [
    (1, 0, .66, 62), (1, .66, .34, 64), (1, 1, .66, 65), (1, 2, .66, 69), (1, 2.66, .34, 68), (1, 3, 1, 69), (2, 1, .66, 70), (2, 1.66, .34, 69), (2, 2, 1, 65), (2, 3, .66, 62),
    (3, 0, .66, 67), (3, .66, .34, 69), (3, 1, .66, 70), (3, 2, .66, 74), (3, 2.66, .34, 73), (3, 3, 1, 74), (4, 1, .66, 73), (4, 1.66, .34, 70), (4, 2, 1, 69), (4, 3, .66, 64),
    (5, 0, 1, 77), (5, 1.66, .34, 76), (5, 2, .66, 74), (5, 3, .66, 69), (6, 0, 1, 74), (6, 1.66, .34, 72), (6, 2, .66, 70), (6, 3, .66, 67),
    (7, 0, .66, 69), (7, 1, .66, 73), (7, 2, .66, 76), (7, 3, .66, 79), (8, 0, 1, 77), (8, 1.66, .34, 69), (8, 2, 1.5, 74),
]
CHB = {1: "Dm", 2: "Dm", 3: "Gm", 4: "A7", 5: "Dm", 6: "Gm", 7: "A7", 8: "Dm"}
CW = {"Dm": dict(walk=[38, 41, 45, 44], pah=[57, 60, 65]), "Gm": dict(walk=[43, 46, 50, 46], pah=[55, 58, 65]), "A7": dict(walk=[45, 49, 52, 49], pah=[55, 61, 64]),
      "D": dict(walk=[38, 42, 45, 47], pah=[57, 62, 66]), "G": dict(walk=[43, 47, 50, 47], pah=[55, 59, 64]), "A": dict(walk=[45, 49, 52, 49], pah=[57, 61, 64])}
MAJ = {1: "D", 2: "D", 3: "G", 4: "A", 5: "D", 6: "G", 7: "A", 8: "D"}
FC = {"Dm": [38, 57, 62, 65], "Gm": [43, 55, 58, 62], "Bb": [46, 58, 62, 65], "A7": [45, 55, 61, 64], "D": [38, 57, 62, 66], "G": [43, 55, 59, 62], "F#m": [42, 57, 61, 66], "Em": [40, 55, 59, 64], "Dm9": [38, 57, 60, 64]}
G1, G5, BAD = [38, 50, 57, 62, 66], [57, 62, 66, 69], [38, 51, 56, 57, 62]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("horn", T.FLASH, S(3)[1]), ("hiss", *S(4)), ("rule", S(5)[0], S(8)[1]), ("inside", S(9)[0], S(10)[1]), ("pigeons", S(11)[0], S(12)[1]),
    ("scrub", S(13)[0], S(14)[1]), ("earth", S(15)[0], S(16)[1]), ("oven", S(17)[0], S(18)[1]), ("cool", *S(19)), ("every", S(20)[0], S(21)[1]), ("phone", *S(22)),
    ("prize", S(23)[0], S(24)[1]), ("tv", *S(25)), ("birth", *S(26)), ("ending", S(27)[0], T.DUR),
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

    def hit(t, notes=G5, vel=0.36, gl=False):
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

    # hook: sneaking tune for the line-up, then the big one
    tb, tc, e = w("blamed"), fr(T.C1), T.FLASH - 0.03
    part(0.02, tb, [1], "pluck", 0.4)
    hit(tb, BAD, 0.34)
    roll(b, tb + 0.35, tc - 0.02, 0.05, 0.3)
    cut(b, tc - 0.02)
    stab(b, tc, [38, 45, 50, 57, 62, 66, 69], 0.48)
    drum(b, tc, 38, 0.8)
    b.add("cymbal", I.cymbal(0.45, _r()), tc)
    cut(b, e)
    cue(0.0, "hook: the sneaking detective tune on plucks for the line-up, a sour chord on 'blamed', a full D major chord for the Big Bang")
    # the horn on the hill, satellites
    t, tp, tg, te, t3, ts, e = T.FLASH + 0.05, w("penzias"), w("giant"), w("ear"), A(3), w("space"), Z(3)
    ride(b, t, tp, [1, 2], major=True)
    horn(b, before([(t, .8 * Q, 62), (t + Q, .6 * Q, 66), (t + 2 * Q, 1.5 * Q, 69), (t + 4 * Q, .6 * Q, 71), (t + 5 * Q, 1.4 * Q, 69)], tp), 0.4, 0, 0.0, "soft")
    cut(b, tp)
    hit(tp, [57, 62, 66], 0.3)
    hit(w("wilson"), [59, 64, 67], 0.3)
    ostinato(b, tp + Q, tg, [50, 57, 54, 57], 0.26, Q / 2)
    cut(b, tg)
    stab(b, tg, [38, 50, 57, 62], 0.4)
    drum(b, tg, 38, 0.5)
    rise(tg + 0.3, te, (62, 64, 66, 69))
    hit(te, G5, 0.36, True)
    ride(b, te + Q, t3, [3, 4], major=True, vel=0.34)
    cut(b, t3 - 0.04)
    ride(b, t3, ts, [5, 6, 7], major=True, vel=0.36)
    rise(t3 + 0.1, ts, (74, 76, 78, 81, 83, 86), "glock", 0.2)
    cut(b, ts)
    hit(ts, [62, 66, 69, 74], 0.36, True)
    cut(b, e)
    cue(t, "horn: a proud horn call in the sun, a chord for each man, a climb of bells to 'space'")
    # the hiss: everything stops
    t, th, e = A(4), w("hiss"), Z(4)
    tiptoe(t, th, (50, 57, 53, 57))
    stab(b, th, BAD, 0.34)
    droop(th + 0.3, (45, 44), 0.18)
    cut(b, e)
    cue(t, "hiss: four tiptoe notes cut off dead, a sour chord, the tuba shrugs")
    # New York, the sky, night, cold
    t, tn, t6, th2, t7, t8, tz, th3, e = A(5), w("wasnt"), A(6), w("hiss2"), A(7), A(8), w("zero"), w("hiss3"), Z(8)
    part(t, tn, [1, 2], "vibes", 0.34)
    hit(tn, BAD, 0.3)
    droop(tn + 0.35, (45, 43), 0.17)
    cut(b, t6 - 0.04)
    part(t6, th2, [3, 4], "pluck", 0.36)
    hit(th2, BAD, 0.32)
    cut(b, t7 - 0.04)
    pads(b, t7, ["Dm9"], t8 - t7, 0.28, 0.2)
    rise(t7 + 0.1, t8 - 0.1, (81, 76, 77, 72), "glock", 0.2)
    cut(b, t8 - 0.04)
    for k, mm in enumerate((77, 76, 74, 72, 70, 69, 67, 65, 64, 62)):
        b.add("vibes", I.vibes(F(mm), 0.3, _r()), t8 + (tz - t8) * k / 10, 0.4 * np.cos(k))
    pads(b, t8, ["Dm"], tz - t8, 0.24, 0.3)
    b.add("musicbox", I.musicbox(F(86), 0.3, _r()), tz, 0.2)
    cut(b, th3)
    stab(b, th3, BAD, 0.36)
    cut(b, e)
    cue(t, "rule: the tune gets one phrase per suspect and the same sour chord each time; the vibes walk down with the thermometer")
    # into the horn, the pair
    t, tf, tc9, ts, t10, tm, tr_, e = A(9), w("found"), fr(T.C9), w("suspects"), A(10), w("moved"), w("redecorated"), Z(10)
    pads(b, t, ["Dm"], tc9 - t, 0.26, 0.3)
    tiptoe(t + 0.1, ts - 0.05, (50, 51, 50, 48), 0.3)
    roll(b, tc9, ts - 0.05, 0.04, 0.22)
    cut(b, ts - 0.03)
    hit(ts, [50, 57, 62, 65], 0.38)
    cut(b, t10 - 0.05)
    part(t10, tr_, [1, 2, 3], "fife", 0.34, low="tuba")
    stab(b, tr_, BAD, 0.34, fall=3.0)
    for k in range(5):
        b.add("pluck", I.pluck(F((74, 69, 65, 62, 57)[k]), 0.3, _r(), dur=0.3), tr_ + 0.25 + 0.09 * k, 0.4 * np.sin(k))
    cut(b, e)
    cue(t, "inside: low tiptoeing in the dark, a chord when the eyes appear; the tune struts on the fife over the tuba: it is the pigeons' tune")
    # caught, away, back
    t, tc, tv, ta, t12, tb, e = A(11), w("caught"), fr(T.C11), w("away"), A(12), w("back"), Z(12)
    tiptoe(t, tc, (57, 56, 57, 58))
    hit(tc, G5, 0.36, True)
    cut(b, tv - 0.04)
    ride(b, tv, t12, [5, 6], major=True, low="tuba", vel=0.38)
    melody(b, "fife", before([(tv + k * Q * .5, .45 * Q, mm) for k, mm in enumerate((74, 76, 78, 81, 78, 76, 74, 69, 74, 78))], t12 - 0.05), 0.32, 0, "fife", 0.1)
    cut(b, t12 - 0.04)
    run_up(b, t12, tb, 62, 9, 0.3)
    cut(b, tb)
    hit(tb, [50, 57, 62, 65], 0.4)
    b.add("tuba", I.brass(F(38), 0.3, 0.44, _r(), "tuba", scoop=-12), tb + 0.3, -0.1)
    cut(b, e)
    cue(t, "pigeons: a trap snaps in D major, a jolly ride out of town, and the minor chord lands with the pigeons")
    # out again, scrubbing, hiss
    t, tp, ts, t14, th, e = A(13), fr(T.C13), w("scrubbing"), A(14), w("hiss4"), Z(14)
    run_up(b, t, tp, 57, 10, 0.28)
    part(tp, t14 - 0.05, [1, 2, 3, 4], "vibes", 0.34, low="tuba", stretch=0.84)
    roll(b, t14, th, 0.04, 0.26)
    cut(b, th)
    stab(b, th, BAD, 0.4)
    droop(th + 0.22, (45, 44), 0.13)
    cut(b, e)
    cue(t, "scrub: the tune as busy housework, a drum roll for the switch, and the sour chord again")
    # ruled out / everything else
    t, tr_, te, t16, tl, e = A(15), w("ruled"), w("earth"), A(16), w("left"), Z(16)
    part(t, tr_, [5], "vibes", 0.34, major=True)
    for k in range(4):
        stab(b, fr(1054 + 8 * k), [57 + 2 * k, 62 + 2 * k], 0.28)
    hit(te, G5, 0.38, True)
    cut(b, t16 - 0.05)
    droop(t16, (50, 45), 0.2)
    pads(b, t16 + 0.3, ["Dm9"], e - t16, 0.34, 0.3)
    rise(tl - 0.1, e, (74, 77, 81, 84, 86, 89, 93), "glock", 0.22)
    cut(b, e)
    cue(t, "earth: one stab for each suspect crossed out, then the sky opens on soft bells")
    # like an oven; the warm kitchen
    t, th, tv, t18, to, tk, e = A(17), w("hot"), w("oven"), A(18), w("off"), w("warm"), Z(18)
    pads(b, t, ["D", "G"], (th - t) / 2, 0.34, 0.2)
    roll(b, t + 0.2, th, 0.05, 0.28)
    cut(b, th)
    stab(b, th, [38, 50, 57, 62, 66], 0.4)
    b.add("vibes", I.vibes(F(86), 0.3, _r()), tv, 0.2)
    cut(b, t18 - 0.04)
    part(t18, to, [1, 2], "musicbox", 0.3, br=0)
    cut(b, to)
    b.add("pluck", I.pluck(F(50), 0.4, _r(), dur=0.4), to, 0.0)
    pads(b, to + 0.2, ["G", "D"], (e - to) / 2, 0.34, 0.3)
    b.add("vibes", I.vibes(F(74), 0.28, _r()), tk, 0.2)
    b.add("vibes", I.vibes(F(78), 0.28, _r()), tk + 0.16, -0.2)
    cut(b, e)
    cue(t, "oven: a swell to 'hot', a small kitchen music box, a click, and a warm chord that stays")
    # cooling
    t, tf, tc, e = A(19), fr(T.C19), w("cold"), Z(19)
    pads(b, t, ["D", "F#m", "G", "Em"], (tf - t) / 4, 0.32, 0.5)
    rise(t + 0.3, tf, (81, 78, 76, 74, 73, 71, 69, 66, 64), "vibes", 0.26)
    cut(b, tf - 0.03)
    tiptoe(tf, tc, (62, 66), 0.24, Q)
    b.add("musicbox", I.musicbox(F(85), 0.28, _r()), tc, 0.2)
    b.add("musicbox", I.musicbox(F(86), 0.28, _r()), tc + 0.2, 0.2)
    cut(b, e)
    cue(t, "cool: long soft chords losing heat, two small cold notes")
    # from everywhere
    t, th, te, t21, to, e = A(20), w("hiss5"), w("everywhere"), A(21), w("oven3"), Z(21)
    pads(b, t, ["Bb", "G", "D"], (t21 - t) / 3, 0.36, 0.3)
    horn(b, before([(t, Q, 65), (t + Q, Q, 69), (th, 1.2 * Q, 74), (th + 1.5 * Q, .9 * Q, 71), (te, 2 * Q, 78)], t21), 0.38, 0, 0.0, "soft")
    sparkle(b, te, (86, 90, 93), 0.3)
    cut(b, t21 - 0.04)
    ostinato(b, t21, to, [50, 57, 62, 66, 62, 57], 0.32, Q / 3)
    pads(b, t21, ["G"], to - t21, 0.28, 0.2)
    cut(b, to)
    hit(to, G1, 0.38)
    cut(b, e)
    cue(t, "every: the sneaking tune opens out into a broad horn line; a big chord when the walls turn out to be an oven")
    # Princeton, the phone
    t, te, tc, tr_, e = A(22), w("exactly"), fr(T.C22), w("rang"), Z(22)
    part(t, te, [5, 6, 7], "pluck", 0.36)
    hit(te, [57, 61, 64, 69], 0.34)
    roll(b, te + 0.25, tc - 0.02, 0.03, 0.14)
    cut(b, tc - 0.03)
    for k in range(2):
        for j in range(4):
            b.add("glock", I.glock(F(86 if j % 2 else 85), 0.24, _r()), tc + 0.28 * k + 0.05 * j, 0.2)
    cut(b, tr_)
    stab(b, tr_, BAD, 0.36)
    cut(b, e)
    cue(t, "phone: a busy pluck tune for Princeton, a bell trill, a sour chord on 'rang'")
    # prize, trap
    t, tw, tn, t24, ts, e = A(23), w("won"), w("prize"), A(24), w("smithsonian"), Z(24)
    roll(b, t, tw, 0.05, 0.3)
    for x, n in ((w("penzias2"), [57, 62]), (w("wilson2"), [59, 66])):
        stab(b, x, n, 0.3)
    cut(b, tw)
    horn(b, before([(tw, .3 * Q, 69), (tw + .33 * Q, .3 * Q, 69), (tw + .66 * Q, .3 * Q, 69), (tw + Q, 1.2 * Q, 74), (tn + .1, .5 * Q, 78), (tn + .1 + .6 * Q, Q, 81)], t24), 0.42)
    stab(b, tw, G1, 0.36)
    hit(tn, G5, 0.36, True)
    cut(b, t24 - 0.04)
    part(t24, ts, [1, 2], "fife", 0.34, low="tuba")
    hit(ts, [50, 57, 62, 66], 0.36, True)
    cut(b, e)
    cue(t, "prize: a small fanfare; then the pigeons' tune struts through the museum")
    # television
    t, ts, tl, th, e = A(25), w("snow"), w("little"), w("same"), Z(25)
    part(t, tl - 0.05, [1, 2], "musicbox", 0.3, br=0)
    pads(b, tl, ["G", "D"], (e - tl) / 2, 0.3, 0.2)
    b.add("vibes", I.vibes(F(78), 0.28, _r()), th, 0.2)
    b.add("vibes", I.vibes(F(81), 0.28, _r()), th + 0.18, -0.2)
    cut(b, e)
    cue(t, "tv: the tune on a music box in the living room, then a warm chord of recognition")
    # the birth of the universe
    t, tc, tb, e = A(26), fr(T.C26), w("birth"), Z(26)
    roll(b, t, tc, 0.05, 0.34)
    cut(b, tc)
    stab(b, tc, [38, 45, 50, 57, 62, 66, 69], 0.48)
    drum(b, tc, 38, 0.8)
    b.add("cymbal", I.cymbal(0.45, _r()), tc)
    pads(b, tc, ["D"], e - tc, 0.4, 0.05)
    sparkle(b, tb, (86, 90, 93, 98), 0.3)
    cut(b, e)
    cue(t, "birth: the big chord of the hook returns")
    # never the pigeons
    t, tn, tp = A(27), w("never"), w("pigeons4")
    tiptoe(t, tn, (50, 53, 57, 56), 0.3)
    hit(tn, [57, 61, 64], 0.3)
    cut(b, tp)
    x = tp + 0.05
    plucks(b, [(x, .6 * Q, 62), (x + .66 * Q, .3 * Q, 64), (x + Q, .6 * Q, 65), (x + 2 * Q, .6 * Q, 69), (x + 2.66 * Q, .3 * Q, 68)], 0.4)
    stab(b, x + 3 * Q, [50, 57, 62, 66], 0.38)
    b.add("tuba", I.brass(F(38), 0.25, 0.46, _r(), "tuba", scoop=-10), x + 3 * Q, -0.1)
    sparkle(b, x + 3 * Q + 0.03, (86, 90), 0.26)
    cue(t, "ending: the sneaking tune once more, and it ends in the major: not guilty")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
