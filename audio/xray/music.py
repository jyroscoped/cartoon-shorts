# Original score for "X Still Means Unknown" (Roentgen's X-rays, Wurzburg, 1895), composed and synthesized here: our
# own hushed 8-bar tune in D minor (96 bpm) that rises A-D-F-E-D over Dm, leans G-Bb-A over Gm, climbs E-G-C#-E over A7,
# settles F-E-D over Dm; then lifts F-A-C-D over F, floats D-C-Bb-G over Bb, steps C#-E-A-G over A7 and closes on D;
# on musicbox, vibes, plucks, pads and horn, following the picture: vibes under the plate and a glint on the ring |
# plucks at the institute, a hush and a creeping climb as he wraps the tube and switches on, a glock bloom when the
# screen shines | tiptoe plucks for the book and the hand, a stab on 'bones', a bright stab on 'X' | warm pads for
# Anna, a sinking horn on 'death' | soft pads under the cards | the band for the doctors and the prize, plucks on the
# street | the tune home on horn and vibes, a bright button on 'unknown rays'.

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
M.Q = Q = 60 / 96        # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "Dm": dict(oom=(38, 45), pah=[62, 65, 69], hi=[65, 69, 74]),
    "Gm": dict(oom=(43, 50), pah=[62, 67, 70], hi=[67, 70, 74]),
    "A7": dict(oom=(45, 40), pah=[61, 64, 67], hi=[64, 67, 73]),
    "F": dict(oom=(41, 48), pah=[60, 65, 69], hi=[65, 69, 72]),
    "Bb": dict(oom=(46, 41), pah=[62, 65, 70], hi=[65, 70, 74]),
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
    (1, 0, .5, 69), (1, .5, .5, 74), (1, 1, 1, 77), (1, 2, 1, 76), (1, 3, 1, 74),
    (2, 0, 1, 67), (2, 1, 1, 70), (2, 2, 2, 69),
    (3, 0, .5, 64), (3, .5, .5, 67), (3, 1, 1, 73), (3, 2, 2, 76),
    (4, 0, 1.5, 77), (4, 1.5, .5, 76), (4, 2, 2, 74),
    (5, 0, .5, 77), (5, .5, .5, 81), (5, 1, 1, 84), (5, 2, 2, 86),
    (6, 0, 1, 86), (6, 1, .5, 84), (6, 1.5, .5, 82), (6, 2, 2, 79),
    (7, 0, .5, 73), (7, .5, .5, 76), (7, 1, 1, 81), (7, 2, 2, 79),
    (8, 0, 3, 74), (8, 3, 1, 62),
]
CHB = {1: ["Dm"] * 4, 2: ["Gm"] * 4, 3: ["A7"] * 4, 4: ["Dm"] * 4, 5: ["F"] * 4, 6: ["Bb"] * 4, 7: ["A7"] * 4, 8: ["Dm"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("discovery", T.FLASH, S(5)[1]), ("mystery", S(6)[0], S(9)[1]), ("anna", S(10)[0], S(11)[1]),
    ("science", S(12)[0], S(13)[1]), ("fame", S(14)[0], S(16)[1]), ("ending", S(17)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"Dm": [38, 62, 65, 69], "Gm": [43, 62, 67, 70], "A7": [45, 61, 64, 67], "F": [41, 60, 65, 69], "Bb": [46, 62, 65, 70]}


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

    # ============ HOOK: vibes under the plate, a glint on the ring, a stab on 'skeleton', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["Dm"], T.FLASH - t0, 0.14, 0.2)
    melody(b, "vibes", before(theme(t0 + 0.1, [1], stretch=0.75), w("skeleton") - 0.1), 0.2, 0, "vibes")
    sparkle(b, w("ring") - 0.04, (86, 89, 93), 0.26)
    stab(b, w("skeleton") - 0.03, [38, 45, 50, 53], 0.32)
    roll(b, T.FLASH - 0.4, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: vibes under the plate, glock on the ring, a stab on 'skeleton', a roll into the flash"))

    # ============ DISCOVERY: the musicbox on the plate card; plucks at the institute; a hush and a climb as he wraps the
    # tube; a stab on 'on', a glock bloom when the screen shines
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.06
    melody(b, "musicbox", before(theme(t1, [1], stretch=0.8), e1 - 0.1), 0.22, 12, "musicbox", 0.1)
    cut(b, e1)
    t2 = S(3)[0] + 0.05
    e2 = S(3)[1] - 0.06
    plucks(b, before(theme(t2, [1, 2, 3, 4]), e2 - 0.1), 0.24)
    pads(b, t2, ["Dm", "Gm", "A7", "Dm"], (e2 - t2) / 4, 0.12, 0.6)
    sparkle(b, w("electricity") - 0.04, (81, 86, 89), 0.24)
    cut(b, e2)
    t3 = S(4)[0] + 0.05
    pads(b, t3, ["Dm"], S(4)[1] - t3, 0.1, 0.8)
    climb(w("wrapped") + 0.02, S(4)[1] - 0.1, 50, 0.13, 1, 4)
    cut(b, S(4)[1] - 0.06)
    stab(b, w("on") - 0.03, [38, 45, 50, 53, 57], 0.36)
    pads(b, w("on") + 0.2, ["Gm", "A7"], (w("shine") - w("on") - 0.3) / 2, 0.12, 0.6)
    sparkle(b, w("shine") - 0.04, (81, 85, 88, 93), 0.32)
    pads(b, w("shine"), ["F"], S(5)[1] - w("shine") - 0.1, 0.14, 0.3)
    cut(b, S(5)[1] - 0.06)
    b.cues.append((t1, "discovery: musicbox on the plate card, plucks at the institute, a hush and a climb as he wraps the tube, a stab on 'on', a glock bloom on 'shine'"))

    # ============ MYSTERY: soft pads under the invisible card; tiptoe plucks for the book; a stab on 'bones'; a puzzled bend
    # on 'didn't know', a bright stab and glock on 'X'
    t4 = S(6)[0] + 0.08
    e4 = S(6)[1] - 0.06
    pads(b, t4, ["Dm", "Gm", "A7"], (e4 - t4) / 3, 0.13, 0.6)
    plucks(b, [(t4 + k * Q, Q, [62, 65, 69, 65][k % 4]) for k in range(int((e4 - t4) / Q))], 0.15)
    cut(b, e4)
    t5 = S(7)[0] + 0.05
    plucks(b, before(theme(t5, [5, 6], stretch=0.7), S(8)[0] - 0.1), 0.2)
    sparkle(b, w("glowed2") - 0.04, (81, 86, 89), 0.24)
    cut(b, S(7)[1] - 0.06)
    t6 = S(8)[0] + 0.05
    climb(t6, w("bones") - 0.08, 50, 0.14, 1, 3)
    stab(b, w("bones") - 0.03, [38, 45, 50, 53, 57], 0.4)
    b.add("cymbal", I.cymbal(0.2, _r()), w("bones") - 0.03)
    pads(b, w("bones") + 0.3, ["Gm"], S(8)[1] - w("bones") - 0.4, 0.12, 0.6)
    cut(b, S(8)[1] - 0.06)
    bent(b, w("didnt") - 0.03, 69, 0.8, -200, 0.4, 0.22)
    stab(b, w("x") - 0.03, [41, 48, 53, 57, 60], 0.4)
    sparkle(b, w("x") - 0.03, (84, 89, 93, 96), 0.32)
    cut(b, S(9)[1] - 0.06)
    b.cues.append((t4, "mystery: pads and plucks under the invisible card, plucks for the book, a climb to a stab on 'bones', a bend on 'didn't know', a bright stab on 'X'"))

    # ============ ANNA: warm pads and the tune on vibes; a falling stab on 'unluckily', a sinking horn on 'death'
    t7 = S(10)[0] + 0.05
    e7 = S(10)[1] - 0.06
    melody(b, "vibes", before(theme(t7, [5, 6], stretch=0.8), e7 - 0.1), 0.22, 0, "vibes")
    pads(b, t7, ["F", "Bb"], (e7 - t7) / 2, 0.13, 0.6)
    cut(b, e7)
    stab(b, w("unluckily") - 0.03, [45, 52, 57, 61], 0.3, fall=3.0)
    pads(b, w("unluckily") + 0.3, ["Dm", "A7"], (w("death") - w("unluckily") - 0.4) / 2, 0.12, 0.6)
    bent(b, w("death") - 0.03, 69, 1.0, -400, 0.3, 0.3)
    cut(b, S(11)[1] - 0.06)
    b.cues.append((t7, "anna: the tune on vibes over warm pads, a falling stab on 'unluckily', a sinking horn on 'death'"))

    # ============ SCIENCE: soft pads and plucks under both cards, glock on 'gold' and 'red'
    for i, key in ((12, "gold"), (13, "red")):
        ta, tb = S(i)[0] + 0.08, S(i)[1] - 0.06
        pads(b, ta, ["Dm", "Gm", "A7", "Dm"], (tb - ta) / 4, 0.13, 0.6)
        plucks(b, [(ta + k * Q, Q, [62, 65, 69, 65][k % 4]) for k in range(int((tb - ta) / Q))], 0.15)
        sparkle(b, w(key) - 0.04, (84, 89, 93), 0.24)
        cut(b, tb)
    b.cues.append((S(12)[0], "science: soft pads and plucks under the cards, glock on 'gold' and 'red'"))

    # ============ FAME: the band and the tune on horn for the doctors and the prize; plucks on the street
    t8 = S(14)[0] + 0.05
    e8 = S(15)[1] - 0.06
    band(b, t8, e8 + 0.4, 0.28, 0.2, "light", 0.18, [5, 6, 7, 8])
    horn(b, before(theme(t8, [5, 6, 7, 8], stretch=0.9), e8 - 0.1), 0.26)
    sparkle(b, w("bullets") - 0.04, (81, 86, 89), 0.24)
    stab(b, w("nobel") - 0.03, [41, 48, 53, 57, 60], 0.36)
    sparkle(b, w("nobel") - 0.03, (84, 89, 93, 96), 0.3)
    cut(b, e8)
    t9 = S(16)[0] + 0.05
    e9 = S(16)[1] - 0.06
    plucks(b, before(theme(t9, [1, 2, 3, 4], stretch=0.8), e9 - 0.1), 0.22)
    pads(b, t9, ["Dm", "Gm", "A7"], (e9 - t9) / 3, 0.12, 0.6)
    bent(b, w("never2") - 0.03, 74, 0.6, -200, 0.4, 0.22)
    cut(b, e9)
    b.cues.append((t8, "fame: the band and horn for the doctors and the prize, plucks on the street, a bend on 'never'"))

    # ============ ENDING: the tune home on horn and vibes, a bright button on 'unknown rays'
    t10 = S(17)[0] + 0.05
    stop = w("unknown2") - 0.05
    pads(b, t10, ["F", "Bb", "A7"], (stop - t10) / 3, 0.14, 0.6)
    th = before(theme(t10, [5, 6, 7, 8], stretch=0.6), stop - 0.1)
    horn(b, th, 0.24)
    melody(b, "vibes", th, 0.14, 0, "vibes")
    cut(b, stop)
    d = min(T.DUR - 1.2, w("unknown2") + 0.1)
    stab(b, d, [38, 45, 50, 54, 57], 0.36)
    sparkle(b, d, (86, 90, 93, 98), 0.3)
    b.add("pluck", I.pluck(F(57), 0.4, _r(), dur=0.3), w("rays4") + 0.1, 0.0)
    b.add("pluck", I.pluck(F(62), 0.55, _r(), dur=0.9), w("rays4") + 0.45, 0.0)
    b.add("pad", I.pad([F(m) for m in [38, 62, 66, 69]], max(0.5, T.DUR - w("rays4") - 0.8), 0.3, _r(), att=0.05), w("rays4") + 0.45)
    drum(b, w("rays4") + 0.45, 38, 0.4)
    b.cues.append((t10, "ending: the tune home on horn and vibes, a bright stab on 'unknown', a two-note button landing on D major"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
