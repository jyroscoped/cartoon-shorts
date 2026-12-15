# Original score for "The Apology That Took 49 Years" (Robert Goddard), composed and synthesized here: our own strutting
# little march in G major (108 bpm) built on a rising "rocket" motif D-G-B-D: up over G, E-G-E-C over C, F#-A-C-A over D7,
# back to G; then higher over Em and C, a run over D7 and home. See the cue list at each section below.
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
M.Q = Q = 60 / 108       # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "G": dict(oom=(43, 50), pah=[59, 62, 67], hi=[67, 71, 74]),
    "C": dict(oom=(48, 43), pah=[60, 64, 67], hi=[67, 72, 76]),
    "D7": dict(oom=(50, 45), pah=[60, 62, 66], hi=[66, 69, 72]),
    "Em": dict(oom=(40, 47), pah=[59, 64, 67], hi=[67, 71, 76]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme (see the header)
THEME = [
    (1, 0, .5, 62), (1, .5, .5, 67), (1, 1, .5, 71), (1, 1.5, 1.5, 74), (1, 3, 1, 71),
    (2, 0, 1, 76), (2, 1, .5, 79), (2, 1.5, .5, 76), (2, 2, 2, 72),
    (3, 0, .5, 66), (3, .5, .5, 69), (3, 1, .5, 72), (3, 1.5, 1.5, 76), (3, 3, 1, 74),
    (4, 0, 1.5, 71), (4, 1.5, .5, 69), (4, 2, 2, 67),
    (5, 0, .5, 64), (5, .5, .5, 71), (5, 1, 1, 76), (5, 2, 2, 79),
    (6, 0, 1, 72), (6, 1, .5, 76), (6, 1.5, .5, 79), (6, 2, 2, 84),
    (7, 0, .5, 81), (7, .5, .5, 79), (7, 1, .5, 78), (7, 1.5, .5, 76), (7, 2, 2, 74),
    (8, 0, .5, 71), (8, .5, .5, 74), (8, 1, 3, 79),
]
CHB = {1: ["G"] * 4, 2: ["C"] * 4, 3: ["D7"] * 4, 4: ["G"] * 4, 5: ["Em"] * 4, 6: ["C"] * 4, 7: ["D7"] * 4, 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("boy", T.FLASH, S(4)[1]), ("editor", S(5)[0], S(7)[1]), ("tank", S(8)[0], S(10)[1]), ("night", S(11)[0], S(13)[1]),
    ("farm", S(14)[0], S(15)[1]), ("flight", S(16)[0], S(17)[1]), ("cards", S(18)[0], S(19)[1]), ("skate", S(20)[0], S(22)[1]),
    ("moon", S(23)[0], S(24)[1]), ("sorry", S(25)[0], S(26)[1]), ("ending", S(27)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 59, 62, 67], "C": [48, 60, 64, 67], "D7": [50, 60, 66, 69], "Em": [52, 59, 64, 67], "Am": [45, 60, 64, 69]}


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        ev.append((t0 + ((bars.index(b)) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose))
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def horn(b, notes, vel=0.5, tr=0, p=0.05, kind="horn"):
    for (t, d, m) in notes:
        b.add("horn", I.brass(F(m + tr), d * 0.85, vel * R.uniform(0.94, 1.04), _r(), kind, scoop=-14), t, p)


def plucks(b, notes, vel=0.42, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("pluck", I.pluck(F(m + tr), vel, _r(), dur=max(0.5, d + 0.3)), t, p)


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in FC[ch]], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=38, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(78, 81, 86, 90), vel=0.4, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


def band(b, t0, t1, vel=0.5, pah=0.36, sn="light", snv=0.4, bars=ALL, every=True):
    """oom-pah (tuba + after-beat horns) and snare under the theme's chords from t0 until t1"""
    k = 0
    while t0 + (k + 1) * 4 * Q <= t1 + 0.02:
        bar = bars[k % len(bars)]
        oompah(b, t0 + k * 4 * Q, CHB[bar], vel, every, pah)
        if sn:
            snare_bar(b, t0 + k * 4 * Q, sn, snv)
        k += 1
    return t0 + k * 4 * Q


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def bent(b, t, m, dur, cents, at=0.45, vel=0.45):
    """one held horn note whose pitch slides by `cents` after `at` of its length"""
    x = I.brass(F(m), dur, vel, _r(), "horn", scoop=-10)
    n = len(x)
    k = np.ones(n)
    a = int(n * at)
    k[a:] = 2 ** ((cents / 1200) * np.minimum(1, np.arange(n - a) / max(1, int(0.12 * 48000))))
    pos = np.cumsum(k)
    pos = pos[pos < n - 1]
    y = np.interp(pos, np.arange(n), x)
    b.add("bend", y, t, 0.05)


def build():
    b = Band()
    for name, send in [("horn", 0.2), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3), ("bend", 0.22)]:
        b.track(name, send)
    w = lambda k: fr(W[k])

    def walk(t0, t1, pat, vel=0.16, div=1.0):
        for k in range(max(0, int((t1 - t0 - 0.1) / (Q * div)))):
            b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.4), t0 + k * Q * div, 0.2 * np.sin(k * 0.9))

    def span(i, j=None):
        return S(i)[0] + 0.05, S(j or i)[1] - 0.06

    # ============ HOOK: the band struts in, a cheeky bend on 'fun', the rocket motif on glock for 'the Moon', a roll into the flash
    t0 = 0.05
    band(b, t0, w("made") - 0.1, 0.24, 0.2, "light", 0.16)
    horn(b, before(theme(t0, [1, 2], stretch=0.9), w("made") - 0.05), 0.22)
    bent(b, w("fun") - 0.03, 74, 0.9, -300, 0.3, 0.24)
    pads(b, w("fun") + 0.1, ["C", "D7"], (T.FLASH - w("fun") - 0.1) / 2, 0.13, 0.3)
    walk(w("scientist"), w("moon") - 0.1, (67, 71, 74, 71), 0.14)
    sparkle(b, w("moon") - 0.04, (79, 83, 86, 91), 0.28)
    roll(b, T.FLASH - 0.35, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: the band struts in, a cheeky bend on 'fun', glock on 'Moon', a roll into the flash"))

    # ============ BOY: a stab on 'Goddard'; the tune on musicbox over warm pads up the cherry tree
    stab(b, w("goddard") - 0.03, [43, 50, 55, 59, 62], 0.3)
    horn(b, [(T.FLASH + 0.1, 0.25, 62), (T.FLASH + 0.4, 0.25, 67)], 0.2)
    ta, tb = span(4)
    pads(b, ta, ["G", "Em", "C", "D7"], (tb - ta) / 4, 0.14, 0.6)
    melody(b, "musicbox", before(theme(ta + 0.1, [1, 2, 3, 4], stretch=0.72), tb - 0.1), 0.24, 0, "musicbox", 0.1)
    cut(b, tb)
    b.cues.append((T.FLASH, "boy: a stab on 'Goddard', the tune on musicbox over warm pads in the cherry tree"))

    # ============ EDITOR: pompous tuba and bends, a stab on 'push', a nursery pluck giggle for the school kids
    ta, tb = span(5, 6)
    band(b, ta, tb, 0.24, 0.18, None, 0.1, [2, 3, 5, 3])
    bent(b, w("couldnt") - 0.03, 71, 0.8, -300, 0.3, 0.2)
    bent(b, w("no") - 0.03, 69, 0.8, -200, 0.3, 0.18)
    cut(b, tb)
    ta, tb = span(7)
    walk(ta, tb, (79, 76, 79, 76, 81, 79, 76, 74), 0.17, 0.5)
    cut(b, tb)
    b.cues.append((S(5)[0], "editor: pompous oom-pah and bends on 'couldn't' and 'no', plucks for the school kids"))

    # ============ TANK: a tiptoe climb on plucks as the air goes out, a bloom on 'better'
    ta, tb = span(8, 10)
    pads(b, ta, ["Em", "C", "Am", "D7"], (w("itworked") - ta) / 4, 0.12, 0.6)
    k = 0
    while ta + k * Q / 2 < w("itworked") - 0.1:
        b.add("pluck", I.pluck(F(52 + 12 * (k % 2) + k // 8), 0.17, _r(), dur=0.2), ta + k * Q / 2, 0.2 * np.sin(k)); k += 1
    horn(b, [(w("itworked") - 0.03, 0.3, 67), (w("worked") - 0.03, 0.3, 71)], 0.24)
    stab(b, w("better") - 0.03, [43, 50, 55, 59, 62, 67], 0.36)
    sparkle(b, w("better") - 0.03, (79, 83, 86, 91, 95), 0.3)
    cut(b, tb)
    b.cues.append((ta, "tank: a tiptoe climb as the air goes out, a stab and glock on 'better'"))

    # ============ NIGHT: the tune on vibes, low and busy; a thud on 'burned powder', the motif rising on 'liquid oxygen'
    ta, tb = span(11, 13)
    pads(b, ta, ["Em", "C", "G", "D7"], (tb - ta) / 4, 0.12, 0.6)
    melody(b, "vibes", before(theme(ta, [5, 6, 7, 8], stretch=0.9), w("powder") - 0.2), 0.2, -12, "vibes")
    drum(b, w("burned") - 0.03, 40, 0.35)
    walk(w("burn"), tb, (62, 67, 71, 74, 76, 79, 83, 86), 0.18, 0.75)
    sparkle(b, w("oxygen") - 0.04, (83, 86, 91), 0.26)
    cut(b, tb)
    b.cues.append((ta, "night: the tune on vibes, a thud on 'burned', the motif climbing to 'liquid oxygen'"))

    # ============ FARM: the tune on plucks over open pads in the snow; a puzzled bend on 'plumbing'
    ta, tb = span(14, 15)
    pads(b, ta, ["G", "C", "G", "D7", "Em", "D7"], (tb - ta) / 6, 0.13, 0.6)
    plucks(b, before(theme(ta + 0.2, [1, 2, 3, 4, 5, 6], stretch=0.9), w("plumbing") - 0.3), 0.22)
    bent(b, w("plumbing") - 0.03, 69, 0.7, -250, 0.3, 0.22)
    cut(b, tb)
    b.cues.append((ta, "farm: the tune on plucks over open pads, a puzzled bend on 'plumbing'"))

    # ============ FLIGHT: a fast run up and a stab on 'flew', a gallop for the 2.5 seconds, a fall, silence, a tuba plop on 'cabbage'
    ta, tb = span(16, 17)
    stab(b, w("flew") - 0.03, [43, 50, 55, 59, 62, 67], 0.4)
    horn(b, [(ta + 0.08 * k, 0.1, m) for k, m in enumerate((62, 64, 66, 67))], 0.2)
    band(b, w("flew") + 0.1, w("seconds") + 0.2, 0.26, 0.2, "light", 0.2, [1, 2, 3])
    horn(b, before(theme(w("flew") + 0.1, [1, 2, 3], stretch=0.8), w("seconds")), 0.24)
    roll(b, w("seconds"), fr(1193), 0.1, 0.4, accent=0.3)
    cut(b, fr(1193))
    drum(b, fr(1194), 36, 0.6)
    for k, (kk, m) in enumerate((("cabbage", 43), ("patch", 38))):
        b.add("tuba", I.brass(F(m), 0.3, 0.45, _r(), "tuba", scoop=-30) if False else I.brass(F(m), 0.3, 0.45, _r(), "horn", scoop=-30), w(kk) - 0.03)
    cut(b, tb)
    b.cues.append((ta, "flight: a run and stab on 'flew', the band gallops, a roll down into the crash, two low plops on 'cabbage patch'"))

    # ============ CARDS: soft pads and plucks; a stop on 'doesn't push', the motif and a bloom on 'shoves'
    ta, tb = span(18)
    pads(b, ta, ["Em", "C"], (tb - ta) / 2, 0.13, 0.5); walk(ta, tb, (64, 67, 71, 67), 0.14); cut(b, tb)
    ta, tb = span(19)
    pads(b, ta, ["G", "D7", "G"], (tb - ta) / 3, 0.13, 0.4); walk(ta, w("shoves") - 0.1, (67, 71, 74, 71), 0.15)
    stab(b, w("shoves") - 0.03, [43, 50, 55, 59, 62], 0.3); sparkle(b, w("shoves") - 0.03, (79, 83, 86, 91), 0.26)
    cut(b, tb)
    b.cues.append((S(18)[0], "cards: soft pads and plucks, a stab and glock on 'shoves'"))

    # ============ SKATE: a light band, a drum on 'ball'; weightless pads and musicbox in space
    ta, tb = span(20)
    band(b, ta, w("ball") - 0.15, 0.2, 0.16, "light", 0.14, [1, 2, 4])
    plucks(b, before(theme(ta, [1, 2, 3], stretch=0.85), w("ball") - 0.2), 0.2)
    drum(b, w("ball") - 0.03, 43, 0.4)
    walk(w("roll") - 0.1, tb, (74, 71, 67, 62), 0.18, 0.5)
    cut(b, tb)
    ta, tb = span(21, 22)
    pads(b, ta, ["C", "Em", "C", "D7"], (tb - ta) / 4, 0.15, 0.7)
    melody(b, "musicbox", before(theme(ta + 0.2, [5, 6, 7], stretch=1.0), tb - 0.2), 0.22, 0, "musicbox", 0.1)
    cut(b, tb)
    b.cues.append((S(20)[0], "skate: a light band and a drum on 'ball', then weightless pads and musicbox in space"))

    # ============ MOON: the band comes marching, everything on 'blasted off', the full tune on horn with snare
    ta, tb = span(23, 24)
    walk(ta, w("three"), (55, 62, 59, 62), 0.18)
    pads(b, ta, ["G", "D7"], (w("blasted") - ta) / 2, 0.13, 0.5)
    roll(b, w("men"), w("blasted") - 0.05, 0.1, 0.45, accent=0.5)
    stab(b, w("blasted") - 0.03, [43, 50, 55, 59, 62, 67], 0.42)
    band(b, w("blasted") + 0.05, tb, 0.3, 0.22, "light", 0.22)
    horn(b, before(theme(w("blasted") + 0.1, ALL, stretch=0.8), tb - 0.1), 0.27)
    sparkle(b, w("goddards") - 0.04, (83, 86, 91, 95), 0.26)
    cut(b, tb)
    b.cues.append((ta, "moon: a march, a roll into 'blasted off', the full band with the tune on horn"))

    # ============ SORRY: sheepish plucks and bends; a long apologetic slide on 'regrets'
    ta, tb = span(25, 26)
    pads(b, ta, ["Am", "D7", "Em", "C", "D7"], (tb - ta) / 5, 0.12, 0.6)
    walk(ta, w("regrets") - 0.2, (57, 64, 60, 64, 62, 66, 60, 66), 0.17)
    bent(b, w("correction") - 0.03, 69, 0.7, -200, 0.3, 0.2)
    bent(b, w("regrets") - 0.03, 71, 1.0, -400, 0.3, 0.22)
    cut(b, tb)
    b.cues.append((ta, "sorry: sheepish plucks, bends on 'correction' and 'regrets'"))

    # ============ ENDING: the rocket motif on musicbox, a two-note button after 'late'
    ta = S(27)[0] + 0.03
    pads(b, ta, ["G"], w("late") - ta, 0.13, 0.3)
    for k, m in enumerate((62, 67, 71, 74)):
        b.add("musicbox", I.glock(F(m + 12), 0.2, _r()), ta + 0.1 + k * 0.2, 0.1)
    d = min(T.DUR - 0.75, w("late") + 0.12)
    cut(b, d - 0.03)
    b.add("pluck", I.pluck(F(74), 0.4, _r(), dur=0.3), d, 0.0)
    b.add("pluck", I.pluck(F(79), 0.55, _r(), dur=0.8), d + 0.2, 0.0)
    b.add("pad", I.pad([F(m) for m in [43, 59, 62, 67]], max(0.4, T.DUR - d - 0.3), 0.3, _r(), att=0.04), d + 0.2)
    sparkle(b, d + 0.2, (79, 83, 86, 91), 0.3)
    drum(b, d + 0.2, 43, 0.4)
    b.cues.append((ta, "ending: the rocket motif on glock, a two-note button after 'late'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
