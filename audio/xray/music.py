# Original score for "Mary Had a Little Machine" (Edison's tinfoil phonograph, Menlo Park, 1877), composed and
# synthesized here: our own bright 8-bar tune in F major (112 bpm) that drops C-A-F and climbs G-A-C over F, steps D-C-Bb
# down to A over Bb, rises G-Bb-E over C7 and settles A-G-F over F; then climbs D-F-A over Dm, falls G-F-D-Bb over Gm,
# runs C-E-G-E-C-Bb over C7 and lands on the high F; on musicbox, glock, pluck, fife, vibes and horn, following the
# picture: a musicbox under the talking machine and the rhyme | fife and a light oom-pah at Menlo Park | plucks for the
# sketch, glock for each part, hammering plucks and a climb through the night to 'built' | a hush and a climb as the
# needle goes back, a stab and horn when it speaks | the band for 'luckily', a falling stab when the foil tears | soft
# pads under the cards | the band down the New York street, vibes in the office, a lullaby turn for 'good night' |
# the tune home on horn and a two-note button.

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
M.Q = Q = 60 / 112        # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(41, 48), pah=[60, 65, 69], hi=[65, 69, 72]),
    "Bb": dict(oom=(46, 41), pah=[62, 65, 70], hi=[65, 70, 74]),
    "C7": dict(oom=(36, 43), pah=[60, 64, 70], hi=[64, 70, 72]),
    "Dm": dict(oom=(38, 45), pah=[62, 65, 69], hi=[65, 69, 74]),
    "Gm": dict(oom=(43, 50), pah=[62, 67, 70], hi=[67, 70, 74]),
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
    (1, 0, .5, 72), (1, .5, .5, 69), (1, 1, 1, 65), (1, 2, .5, 67), (1, 2.5, .5, 69), (1, 3, 1, 72),
    (2, 0, 1, 74), (2, 1, .5, 72), (2, 1.5, .5, 70), (2, 2, 2, 69),
    (3, 0, .5, 67), (3, .5, .5, 70), (3, 1, 1, 76), (3, 2, 1, 72), (3, 3, 1, 70),
    (4, 0, 1.5, 69), (4, 1.5, .5, 67), (4, 2, 2, 65),
    (5, 0, .5, 74), (5, .5, .5, 77), (5, 1, 1, 81), (5, 2, 1, 77), (5, 3, 1, 74),
    (6, 0, 1, 79), (6, 1, .5, 77), (6, 1.5, .5, 74), (6, 2, 2, 70),
    (7, 0, .5, 72), (7, .5, .5, 76), (7, 1, 1, 79), (7, 2, .5, 76), (7, 2.5, .5, 72), (7, 3, 1, 70),
    (8, 0, 3, 77), (8, 3, 1, 60),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["Dm"] * 4, 6: ["Gm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("menlo", T.FLASH, S(5)[1]), ("night", S(6)[0], S(7)[1]), ("record", S(8)[0], S(12)[1]),
    ("science", S(13)[0], S(15)[1]), ("newyork", S(16)[0], S(17)[1]), ("ending", S(18)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [46, 62, 65, 70], "C7": [36, 60, 64, 70], "Dm": [38, 62, 65, 69], "Gm": [43, 62, 67, 70]}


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

    # ============ HOOK: a musicbox under the talking machine, glock as it speaks, a roll into the flash
    t0 = 0.05
    pads(b, t0, ["F"], T.FLASH - t0, 0.14, 0.2)
    melody(b, "musicbox", before(theme(t0 + 0.2, [1], stretch=0.8), T.FLASH - 0.2), 0.2, 0, "musicbox", 0.1)
    sparkle(b, w("spoke") - 0.04, (81, 84, 89), 0.26)
    roll(b, T.FLASH - 0.4, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a musicbox under the talking machine, glock on 'spoke', a roll into the flash"))

    # ============ MENLO: the musicbox tune for the rhyme; fife over a light oom-pah at Menlo Park; plucks for the sketch;
    # a glock note for each part
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.06
    melody(b, "musicbox", before(theme(t1, [1, 2], stretch=0.8), e1 - 0.1), 0.24, 12, "musicbox", 0.1)
    sparkle(b, w("rhyme") - 0.04, (84, 89, 93), 0.26)
    cut(b, e1)
    t2 = S(3)[0] + 0.05
    e2 = S(3)[1] - 0.06
    band(b, t2, e2 + 0.4, 0.26, 0.18, "light", 0.16, [1, 2, 3, 4])
    melody(b, "fife", before(theme(t2, [1, 2, 3, 4]), e2 - 0.1), 0.2, 0, "fife", -0.1)
    cut(b, e2)
    t3 = S(4)[0] + 0.05
    e3 = S(4)[1] - 0.06
    plucks(b, before(theme(t3, [5, 6], stretch=0.8), e3 - 0.1), 0.24)
    pads(b, t3, ["Dm", "Gm"], (e3 - t3) / 2, 0.12, 0.6)
    bent(b, w("strange") - 0.03, 74, 0.5, 200, 0.4, 0.22)
    sparkle(b, w("sketch") - 0.04, (79, 84, 88), 0.26)
    cut(b, e3)
    t4 = S(5)[0] + 0.05
    pads(b, t4, ["C7", "F"], (S(5)[1] - t4) / 2, 0.12, 0.6)
    for k, m in zip(("cylinder", "crank", "horn", "needle"), (81, 84, 88, 93)):
        b.add("glock", I.glock(F(m), 0.3, _r()), w(k) - 0.04, 0.15)
    cut(b, S(5)[1] - 0.06)
    b.cues.append((t1, "menlo: musicbox for the rhyme, fife over a light oom-pah at Menlo Park, plucks for the sketch, a glock note per part"))

    # ============ NIGHT: hammering plucks and a climb through the night to 'built' (stab + glock); the musicbox for the foil
    t5 = S(6)[0] + 0.05
    chug(t5, w("thirty") - 0.05, 0.2, (53, 60, 57, 60))
    climb(w("thirty") + 0.02, w("built") - 0.08, 53, 0.16, 1, 3)
    stab(b, w("built") - 0.03, [41, 48, 53, 57, 60], 0.4)
    sparkle(b, w("built") - 0.03, (81, 84, 89, 93), 0.3)
    cut(b, S(6)[1] - 0.06)
    t6 = S(7)[0] + 0.05
    e6 = S(7)[1] - 0.06
    melody(b, "musicbox", before(theme(t6, [3, 4], stretch=0.85), e6 - 0.1), 0.2, 12, "musicbox", 0.1)
    pads(b, t6, ["C7", "F"], (e6 - t6) / 2, 0.12, 0.6)
    cut(b, e6)
    b.cues.append((t5, "night: hammering plucks, a climb to 'built' with a stab and glock; the musicbox as the foil goes on"))

    # ============ RECORD: pads as he shouts, glock on 'lamb'; a hush and a climb as the needle goes back; a stab, cymbal and
    # the tune on horn when it speaks; the band for 'luckily'; a falling stab and a sinking horn when the foil tears
    t7 = S(8)[0] + 0.05
    pads(b, t7, ["F", "Bb", "C7"], (S(8)[1] - t7) / 3, 0.13, 0.6)
    stab(b, w("shouted") - 0.03, [41, 48, 53, 57], 0.3)
    sparkle(b, w("lamb") - 0.04, (84, 89, 93), 0.26)
    cut(b, S(8)[1] - 0.06)
    t8 = S(9)[0] + 0.05
    pads(b, t8, ["Dm"], S(9)[1] - t8, 0.1, 0.8)
    climb(w("turned2") - 0.1, S(9)[1] - 0.1, 50, 0.14, 1, 3)
    cut(b, S(9)[1] - 0.06)
    stab(b, w("said2") - 0.03, [41, 48, 53, 57, 60], 0.42)
    b.add("cymbal", I.cymbal(0.22, _r()), w("said2") - 0.03)
    horn(b, before(theme(w("said2") + 0.1, [1], stretch=0.6), S(10)[1] - 0.1), 0.28)
    cut(b, S(10)[1] - 0.06)
    t9 = S(11)[0] + 0.05
    e9 = S(11)[1] - 0.06
    band(b, t9, e9 + 0.4, 0.3, 0.2, "light", 0.2, [5, 6])
    horn(b, before(theme(t9, [5, 6], stretch=0.8), e9 - 0.1), 0.26)
    cut(b, e9)
    stab(b, w("unluckily") - 0.03, [45, 52, 57, 60], 0.32, fall=3.0)
    bent(b, w("tore") - 0.03, 72, 0.9, -500, 0.3, 0.3)
    pads(b, w("tore") + 0.4, ["Dm", "Gm"], (S(12)[1] - w("tore") - 0.5) / 2, 0.13, 0.6)
    cut(b, S(12)[1] - 0.06)
    b.cues.append((t7, "record: pads under the shout, glock on 'lamb'; a hush and a climb as the needle goes back; stab, cymbal and horn when it speaks; the band for 'luckily'; a falling stab and a sinking horn when the foil tears"))

    # ============ SCIENCE: soft pads and plucks under the three cards, glock on 'trembles', 'dents' and 'shakes'
    for i, key in ((13, "trembles"), (14, "dents"), (15, "shakes")):
        ta, tb = S(i)[0] + 0.08, S(i)[1] - 0.06
        pads(b, ta, ["F", "Bb", "C7", "F"], (tb - ta) / 4, 0.13, 0.6)
        plucks(b, [(ta + k * Q, Q, [65, 69, 72, 69][k % 4]) for k in range(int((tb - ta) / Q))], 0.15)
        sparkle(b, w(key) - 0.04, (84, 89, 93), 0.24)
        cut(b, tb)
    b.cues.append((S(13)[0], "science: soft pads and plucks under the cards, glock on 'trembles', 'dents', 'shakes'"))

    # ============ NEW YORK: the band and plucked tune down the street; vibes in the office, a stab on 'asked', a lullaby
    # turn and glock on 'good night'
    t10 = S(16)[0] + 0.05
    e10 = S(16)[1] - 0.06
    band(b, t10, e10 + 0.4, 0.26, 0.18, "light", 0.16, [1, 2, 3, 4])
    plucks(b, before(theme(t10, [1, 2, 3, 4], stretch=0.9), e10 - 0.1), 0.24)
    cut(b, e10)
    t11 = S(17)[0] + 0.05
    e11 = S(17)[1] - 0.06
    melody(b, "vibes", before(theme(t11, [5, 6], stretch=0.85), w("asked") - 0.1), 0.24, 0, "vibes")
    pads(b, t11, ["Dm", "Gm", "C7"], (e11 - t11) / 3, 0.13, 0.6)
    stab(b, w("asked") - 0.03, [43, 50, 55, 58], 0.3)
    melody(b, "musicbox", [(w("good") - 0.03, 0.5, 77), (w("night") - 0.03, 1.0, 72)], 0.22, 0, "musicbox", 0.1)
    sparkle(b, w("night") - 0.04, (84, 89, 93), 0.24)
    cut(b, e11)
    b.cues.append((t10, "newyork: the band and plucked tune down the street; vibes in the office, a stab on 'asked', a musicbox 'good night'"))

    # ============ ENDING: golden pads, a sinking horn on 'deaf', the tune home on horn from 'so', a two-note button
    t12 = S(18)[0] + 0.05
    pads(b, t12, ["F", "Bb"], (w("so") - t12) / 2, 0.14, 0.6)
    bent(b, w("deaf") - 0.03, 69, 0.8, -300, 0.3, 0.26)
    stop = w("did") - 0.05
    th = before(theme(w("so") - 0.02, [5, 6, 7, 8], stretch=0.55), stop - 0.1)
    horn(b, th, 0.26)
    melody(b, "musicbox", th, 0.14, 12, "musicbox", 0.1)
    cut(b, stop)
    d = min(T.DUR - 1.0, w("did") + 0.35)
    b.add("pluck", I.pluck(F(60), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(65), 0.55, _r(), dur=0.9), d + 0.12, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.12)
    drum(b, d + 0.12, 41, 0.4)
    b.cues.append((t12, "ending: golden pads, a sinking horn on 'deaf', the tune home on horn and musicbox, a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
