# Original score for "A Carpenter Beat the Astronomers" (Harrison's sea clocks, 1700s), composed and synthesized here: our
# own 8-bar tune in G major (104 bpm), a ticking clockwork tune that climbs D-G-B-A-G over G, steps C-E-D-C over C,
# turns B-D-F#-A over D, rests on G; then lifts G-B-D-E over Em, floats E-D-C-A over C, leans F#-A-D-C over D7 and
# closes on G; on musicbox, plucks, vibes, pads and horn, following the picture: musicbox ticks under the watch | soft
# pads and plucks on the sea cards | the band in London, vibes for the stars | plucks in the village and workshop, a
# thump-and-stab as each sea clock grows | the tune on horn for the voyage | a sinking horn for the judges | pads and
# plucks under the Earth cards | a bright stab on 'five seconds', a sour bend on 'more', the band for the King | the
# tune home on musicbox and vibes, a warm button on 'old'.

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
M.Q = Q = 60 / 104        # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "G": dict(oom=(43, 50), pah=[62, 67, 71], hi=[67, 71, 74]),
    "C": dict(oom=(48, 43), pah=[60, 64, 67], hi=[64, 67, 72]),
    "D": dict(oom=(50, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "D7": dict(oom=(50, 45), pah=[60, 66, 69], hi=[66, 69, 72]),
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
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
    (1, 0, .5, 62), (1, .5, .5, 67), (1, 1, 1, 71), (1, 2, 1, 69), (1, 3, 1, 67),
    (2, 0, 1, 72), (2, 1, 1, 76), (2, 2, 1, 74), (2, 3, 1, 72),
    (3, 0, .5, 71), (3, .5, .5, 74), (3, 1, 1, 78), (3, 2, 2, 81),
    (4, 0, 3, 79), (4, 3, 1, 74),
    (5, 0, .5, 79), (5, .5, .5, 83), (5, 1, 1, 86), (5, 2, 2, 88),
    (6, 0, 1, 88), (6, 1, .5, 86), (6, 1.5, .5, 84), (6, 2, 2, 81),
    (7, 0, .5, 78), (7, .5, .5, 81), (7, 1, 1, 86), (7, 2, 2, 84),
    (8, 0, 3, 79), (8, 3, 1, 67),
]
CHB = {1: ["G"] * 4, 2: ["C"] * 4, 3: ["D"] * 4, 4: ["G"] * 4, 5: ["Em"] * 4, 6: ["C"] * 4, 7: ["D7"] * 4, 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("sea", T.FLASH, S(3)[1]), ("prize", S(4)[0], S(5)[1]), ("workshop", S(6)[0], S(9)[1]),
    ("voyage", S(10)[0], S(11)[1]), ("science", S(12)[0], S(14)[1]), ("ending", S(15)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 62, 67, 71], "C": [48, 60, 64, 67], "D": [50, 62, 66, 69], "D7": [50, 60, 66, 69], "Em": [40, 64, 67, 71]}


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

    def chug(t0, t1, vel=0.24, pat=(53, 60, 57, 60)):
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel * (1.0 if k % 2 == 0 else 0.7), _r(), dur=0.25), t0 + k * Q / 2, 0.25 * np.sin(k * 0.9))
            k += 1

    def climb(t0, t1, m0=50, vel=0.2, step=1, every=8):
        """a creeping tremolo climb: repeated eighths rising a semitone every `every` eighths"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / every)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: musicbox ticking the tune under the watch, a glint on 'seconds', a stab on 'days', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["G"], T.FLASH - t0, 0.13, 0.2)
    melody(b, "musicbox", before(theme(t0 + 0.1, [1], stretch=0.8), w("days") - 0.1), 0.22, 12, "musicbox", 0.1)
    sparkle(b, w("seconds") - 0.04, (86, 91, 95), 0.26)
    stab(b, w("days") - 0.03, [43, 50, 55, 59], 0.32)
    roll(b, T.FLASH - 0.4, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: musicbox under the watch, glock on 'seconds', a stab on 'days', a roll into the flash"))

    # ============ SEA: soft pads and plucks under the lost ship and the globe; a falling bend on 'nobody knew'
    t1 = T.FLASH + 0.05
    e1 = S(3)[1] - 0.06
    pads(b, t1, ["Em", "C", "D", "Em", "C", "D"], (e1 - t1) / 6, 0.13, 0.6)
    plucks(b, [(t1 + k * Q, Q, [64, 67, 71, 67][k % 4]) for k in range(int((e1 - t1) / Q))], 0.15)
    sparkle(b, w("north") - 0.04, (83, 88, 91), 0.22)
    bent(b, w("nobody") - 0.03, 71, 0.8, -300, 0.35, 0.24)
    cut(b, e1)
    b.cues.append((t1, "sea: pads and plucks under the lost ship and the globe, glock on 'north', a falling bend on 'nobody knew'"))

    # ============ PRIZE: the band in London, a stab on 'millions'; vibes and glock for the astronomer's stars
    t2 = S(4)[0] + 0.05
    e2 = S(4)[1] - 0.06
    band(b, t2, e2 + 0.3, 0.26, 0.2, "light", 0.18, [1, 2, 3, 4])
    horn(b, before(theme(t2, [1, 2, 3, 4], stretch=0.7), e2 - 0.1), 0.24)
    stab(b, w("millions") - 0.03, [43, 50, 55, 59, 62], 0.34)
    cut(b, e2)
    t3 = S(5)[0] + 0.05
    melody(b, "vibes", before(theme(t3, [5], stretch=0.6), S(5)[1] - 0.15), 0.2, 0, "vibes")
    pads(b, t3, ["Em"], S(5)[1] - t3 - 0.1, 0.12, 0.4)
    sparkle(b, w("stars") - 0.04, (86, 90, 93, 98), 0.28)
    cut(b, S(5)[1] - 0.06)
    b.cues.append((t2, "prize: the band and horn in London, a stab on 'millions'; vibes and glock for the stars"))

    # ============ WORKSHOP: plucks in the village and at the wooden clock; a thump-stab as each sea clock grows, a
    # sinking bend on 'thirty years'; the musicbox on 'it fit in his hand'
    t4 = S(6)[0] + 0.05
    e4 = S(7)[1] - 0.06
    plucks(b, before(theme(t4, [1, 2, 3, 4], stretch=0.85), e4 - 0.1), 0.24)
    pads(b, t4, ["G", "C", "D", "G"], (e4 - t4) / 4, 0.12, 0.6)
    sparkle(b, w("wood") - 0.04, (83, 88, 91), 0.22)
    cut(b, e4)
    t5 = S(8)[0] + 0.05
    pads(b, t5, ["G", "C", "D", "G"], (S(8)[1] - t5) / 4, 0.12, 0.6)
    for key, root in (("built2", 43), ("another", 45), ("another2", 47)):
        stab(b, w(key) - 0.03, [root, root + 7, root + 12, root + 16], 0.3)
    climb(w("took") - 0.1, w("years") - 0.08, 55, 0.12, 1, 3)
    bent(b, w("years") - 0.03, 74, 0.9, -300, 0.3, 0.26)
    cut(b, S(8)[1] - 0.06)
    t6 = S(9)[0] + 0.05
    melody(b, "musicbox", before(theme(t6, [8], stretch=0.7), S(9)[1] - 0.1), 0.24, 12, "musicbox", 0.1)
    sparkle(b, w("hand") - 0.04, (86, 91, 95), 0.3)
    cut(b, S(9)[1] - 0.06)
    b.cues.append((t4, "workshop: plucks in the village and at the wooden clock, a stab as each sea clock grows, a sinking bend on 'thirty years', the musicbox on 'his hand'"))

    # ============ VOYAGE: the tune on horn over the band as William sails, glock on 'Jamaica'; the judges: a sinking horn on 'not'
    t7 = S(10)[0] + 0.05
    e7 = S(10)[1] - 0.06
    band(b, t7, e7 + 0.3, 0.26, 0.2, "light", 0.18, [5, 6, 7, 8])
    horn(b, before(theme(t7, [5, 6, 7, 8], stretch=0.9), e7 - 0.1), 0.26)
    sparkle(b, w("jamaica") - 0.04, (86, 90, 93, 98), 0.28)
    cut(b, e7)
    stab(b, w("unluckily") - 0.03, [45, 52, 57, 60], 0.3, fall=3.0)
    pads(b, w("unluckily") + 0.3, ["Em", "D7"], (w("not") - w("unluckily") - 0.4) / 2, 0.12, 0.6)
    bent(b, w("not") - 0.03, 71, 1.0, -400, 0.3, 0.3)
    cut(b, S(11)[1] - 0.06)
    b.cues.append((t7, "voyage: the tune on horn over the band, glock on 'Jamaica'; a falling stab on 'unluckily', a sinking horn on 'not'"))

    # ============ SCIENCE: soft pads and plucks under the three cards, glock on 'hours', 'night' and 'sailed'
    for i, key in ((12, "hours"), (13, "night"), (14, "sailed")):
        ta, tb = S(i)[0] + 0.08, S(i)[1] - 0.06
        pads(b, ta, ["G", "C", "D", "G"], (tb - ta) / 4, 0.13, 0.6)
        plucks(b, [(ta + k * Q, Q, [67, 71, 74, 71][k % 4]) for k in range(int((tb - ta) / Q))], 0.15)
        sparkle(b, w(key) - 0.04, (84, 89, 93), 0.24)
        cut(b, tb)
    b.cues.append((S(12)[0], "science: soft pads and plucks under the cards, glock on 'hours', 'night' and 'sailed'"))

    # ============ ENDING: a bright stab on 'five seconds'; a sour bend on 'then more'; the band for the King; the tune
    # home on musicbox and vibes, a warm button on 'old'
    t8 = S(15)[0] + 0.05
    pads(b, t8, ["C", "D"], (w("five2") - t8 - 0.1) / 2, 0.12, 0.6)
    stab(b, w("five2") - 0.03, [43, 50, 55, 59, 62], 0.38)
    sparkle(b, w("five2") - 0.03, (86, 91, 95, 98), 0.32)
    pads(b, w("five2") + 0.3, ["G"], S(15)[1] - w("five2") - 0.4, 0.13, 0.4)
    cut(b, S(15)[1] - 0.06)
    t9 = S(16)[0] + 0.05
    plucks(b, [(t9 + k * Q, Q, [62, 64, 62, 60][k % 4]) for k in range(int((S(16)[1] - t9 - 0.1) / Q))], 0.18)
    bent(b, w("more") - 0.03, 69, 0.7, -250, 0.4, 0.22)
    cut(b, S(16)[1] - 0.06)
    t10 = S(17)[0] + 0.05
    band(b, t10, S(17)[1] + 0.3, 0.26, 0.2, "light", 0.18, [5, 6])
    horn(b, before(theme(t10, [5, 6], stretch=0.9), S(17)[1] - 0.1), 0.26)
    stab(b, w("king") - 0.03, [43, 50, 55, 59, 62], 0.34)
    cut(b, S(17)[1] - 0.06)
    t11 = S(18)[0] + 0.05
    stop = w("old") - 0.05
    th = before(theme(t11, [7, 8], stretch=0.6), stop - 0.1)
    melody(b, "musicbox", th, 0.22, 12, "musicbox", 0.1)
    melody(b, "vibes", th, 0.14, 0, "vibes")
    pads(b, t11, ["C", "D7"], (stop - t11) / 2, 0.14, 0.6)
    cut(b, stop)
    d = min(T.DUR - 1.2, w("old") + 0.1)
    b.add("pluck", I.pluck(F(62), 0.4, _r(), dur=0.3), d, 0.0)
    b.add("pluck", I.pluck(F(67), 0.55, _r(), dur=0.9), d + 0.35, 0.0)
    b.add("pad", I.pad([F(m) for m in [43, 62, 67, 71]], max(0.5, T.DUR - d - 0.5), 0.3, _r(), att=0.05), d + 0.35)
    sparkle(b, d + 0.35, (86, 91, 95), 0.26)
    drum(b, d + 0.35, 43, 0.4)
    b.cues.append((t8, "ending: a stab on 'five seconds', a sour bend on 'more', the band for the King, the tune home on musicbox and vibes, a two-note button on 'old'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
