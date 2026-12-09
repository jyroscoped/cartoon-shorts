# Original score for "Fixed by a Bird" (Japan's bullet train booming out of tunnels, Eiji Nakatsu the birdwatcher, the
# kingfisher's dive, the beak-shaped nose, the owl-feather pantograph), composed and synthesized here: our own brisk
# 8-bar tune in D major (112 bpm) that dashes up A-D-F#-A like a train leaving and glides back down over G and Em, waits
# on A7, then soars up to the high D over D and Bm and comes home through A7 to D; on fife, vibes, musicbox, horn and
# pluck, following the picture: a low creeping climb inside the tunnel and a stab + cymbal on 'boom' | the tune on fife
# over a quick oom-pah with the old train, a stab on 'bang', a glock pop on 'bag', the tune on vibes in the office, a
# sagging horn on 'down', musicbox for the birdwatcher | a creeping climb under the cards, stabs on each boom | hopeful
# plucks on 'luckily', a falling glock for the dive, a held hush on 'barely a splash' | the tune on vibes in the lab, a
# chime on 'winning' | the tune on horn and fife over the band for the new train | a falling stab on 'unluckily', soft
# musicbox for the owl | the tune home, a button on 'fly'.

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
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "G": dict(oom=(31, 38), pah=[62, 67, 71], hi=[67, 71, 74]),
    "A7": dict(oom=(33, 40), pah=[61, 64, 67], hi=[64, 67, 73]),
    "Bm": dict(oom=(35, 42), pah=[62, 66, 71], hi=[66, 71, 74]),
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): bar 1 dashes up A-D-F#-A and holds F#, 2 glides G-F#-E-D over G,
# 3 lifts B-D-G-E-B over Em, 4 waits on C#-E-A over A7; bar 5 dashes up again to the high D, 6 falls B-F#-D-F# over
# Bm, 7 steps G-E-C#-E down the A7 and 8 lands on D
THEME = [
    (1, 0, .5, 69), (1, .5, .5, 74), (1, 1, .5, 78), (1, 1.5, .5, 81), (1, 2, 2, 78),
    (2, 0, 1, 79), (2, 1, .5, 78), (2, 1.5, .5, 76), (2, 2, 2, 74),
    (3, 0, .5, 71), (3, .5, .5, 74), (3, 1, 1, 79), (3, 2, 1, 76), (3, 3, 1, 71),
    (4, 0, 2, 73), (4, 2, 1, 76), (4, 3, 1, 69),
    (5, 0, .5, 69), (5, .5, .5, 74), (5, 1, .5, 78), (5, 1.5, .5, 81), (5, 2, 2, 86),
    (6, 0, 1, 83), (6, 1, 1, 78), (6, 2, 1, 74), (6, 3, 1, 78),
    (7, 0, 1.5, 79), (7, 1.5, .5, 76), (7, 2, 1, 73), (7, 3, 1, 76),
    (8, 0, 3, 74), (8, 3, 1, 57),
]
CHB = {1: ["D"] * 4, 2: ["G"] * 4, 3: ["Em"] * 4, 4: ["A7"] * 4, 5: ["D"] * 4, 6: ["Bm"] * 4, 7: ["A7"] * 4, 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("setup", T.FLASH, S(6)[1]), ("cards", S(7)[0], S(10)[1]), ("bird", S(11)[0], S(13)[1]),
    ("lab", S(14)[0], S(15)[1]), ("train", S(16)[0], S(17)[1]), ("owl", S(18)[0], S(19)[1]), ("ending", S(20)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 57, 62, 66], "G": [43, 59, 62, 67], "A7": [33, 57, 61, 67], "Bm": [35, 59, 62, 66], "Em": [40, 59, 64, 67]}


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

    # ============ HOOK: a low pad and a creeping climb inside the tunnel, a stab + cymbal on 'boom', a quick chug to the
    # flash
    t0 = 0.05
    pads(b, t0, ["Bm"], w("boom") - t0, 0.16, 0.3)
    climb(t0, w("boom") - 0.08, 38, 0.18, 1, 3)
    stab(b, w("boom") - 0.03, [38, 45, 50, 54, 57], 0.42)
    b.add("cymbal", I.cymbal(0.24, _r()), w("boom") - 0.03)
    chug(w("boom") + 0.3, T.FLASH - 0.05, 0.16, (50, 57, 54, 57))
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a low pad and a creeping climb in the tunnel, a stab and cymbal on 'boom', a chug and roll into the flash"))

    # ============ SETUP: the tune on fife over a quick oom-pah with the old train; a gap before the tunnel, a stab on
    # 'bang', a glock pop on 'bag'; the tune on vibes in the office, a sagging horn on 'down'; musicbox for the birdwatcher
    t1 = T.FLASH + 0.05
    e1 = w("but") - 0.08
    band(b, t1, e1 + 0.4, 0.3, 0.2, "light", 0.2, [1, 2, 3, 4])
    melody(b, "fife", before(theme(t1, [1, 2, 3, 4]), e1 - 0.1), 0.22, 0, "fife", -0.1)
    cut(b, e1)
    climb(w("but") + 0.1, w("bang") - 0.08, 45, 0.15, 1, 3)
    stab(b, w("bang") - 0.03, [38, 45, 50, 54, 57], 0.4)
    b.add("cymbal", I.cymbal(0.22, _r()), w("bang") - 0.03)
    sparkle(b, w("bag") - 0.04, (86, 81, 78), 0.3)
    cut(b, S(3)[1] - 0.06)
    t2 = S(4)[0] + 0.05
    e2 = w("down") - 0.08
    melody(b, "vibes", before(theme(t2, [1, 2, 3, 4], stretch=1.1), e2 - 0.1), 0.24, 0, "vibes")
    pads(b, t2, ["D", "G", "Em", "A7"], (e2 - t2) / 4, 0.15, 0.6)
    chug(t2, e2, 0.12, (50, 57))
    sparkle(b, w("nakatsu") - 0.04, (78, 81, 86), 0.28)
    cut(b, e2)
    bent(b, w("down") - 0.03, 69, 0.7, -200, 0.35, 0.32)
    t3 = S(6)[0] + 0.05
    e3 = S(6)[1] - 0.06
    melody(b, "musicbox", before(theme(t3, [5, 6], stretch=0.8), e3 - 0.1), 0.26, 0, "musicbox", 0.1)
    pads(b, t3, ["D", "Bm"], (e3 - t3) / 2, 0.15, 0.4)
    cut(b, e3)
    b.cues.append((t1, "setup: the tune on fife over a quick oom-pah, a climb into the tunnel, a stab on 'bang', glock on 'bag'; vibes in the office, a sagging horn on 'down'; musicbox for the birdwatcher"))

    # ============ CARDS: soft pads and a creeping climb as the air is squeezed, a stab on each boom
    t4 = S(7)[0] + 0.08
    pads(b, t4, ["Bm", "Em"], (w("squeezing") - t4) / 2, 0.15, 0.6)
    plucks(b, [(t4 + k * Q, Q, [59, 62, 66, 62][k % 4]) for k in range(int((w("squeezing") - t4) / Q))], 0.2)
    climb(w("squeezing") - 0.05, w("boom2") - 0.08, 45, 0.16, 1, 3)
    stab(b, w("boom2") - 0.03, [38, 45, 50, 54, 57], 0.38)
    b.add("cymbal", I.cymbal(0.2, _r()), w("boom2") - 0.03)
    cut(b, w("faster3") - 0.1)
    stab(b, w("bang2") - 0.03, [33, 40, 45, 49, 55], 0.42)
    b.add("cymbal", I.cymbal(0.24, _r()), w("bang2") - 0.03)
    cut(b, S(10)[1] - 0.06)
    b.cues.append((t4, "cards: soft pads, a climb under 'squeezing', stabs and cymbals on 'boom' and 'bang'"))

    # ============ BIRD: hopeful plucks on 'luckily', glock on 'kingfisher', a falling glock for the dive, a held hush on
    # 'barely a splash', vibes for the beak card
    t5 = w("luckily") - 0.04
    e5 = w("dives") - 0.06
    plucks(b, [(t5 + k * Q / 2, Q / 2, [69, 74, 78, 81][k % 4]) for k in range(int((e5 - t5) / (Q / 2)))], 0.22)
    pads(b, t5, ["D", "G"], (e5 - t5) / 2, 0.16, 0.5)
    sparkle(b, w("kingfisher") - 0.04, (78, 81, 86, 90), 0.3)
    cut(b, e5)
    sparkle(b, w("dives") - 0.03, (90, 86, 81, 78, 74), 0.28)
    pads(b, w("dives"), ["D"], w("splash") - w("dives") + 1.2, 0.12, 0.3)
    cut(b, w("splash") + 1.0)
    t6 = S(13)[0] + 0.06
    e6 = S(13)[1] - 0.06
    melody(b, "vibes", before(theme(t6, [5, 6]), e6 - 0.1), 0.22, 0, "vibes")
    pads(b, t6, ["D", "Bm"], (e6 - t6) / 2, 0.15, 0.5)
    cut(b, e6)
    b.cues.append((t5, "bird: hopeful plucks on 'luckily', glock on 'kingfisher', a falling glock for the dive, a hush on 'barely a splash', vibes for the beak"))

    # ============ LAB: the tune on vibes over a chug in the lab, a chime on 'winning', bars 5-8 on plucks under the match
    t7 = S(14)[0] + 0.05
    e7 = w("winning") - 0.06
    melody(b, "vibes", before(theme(t7, [1, 2, 3, 4]), e7 - 0.1), 0.24, 0, "vibes")
    pads(b, t7, ["D", "G", "Em", "A7"], (e7 - t7) / 4, 0.15, 0.6)
    chug(t7, e7, 0.13, (50, 57, 54, 57))
    cut(b, e7)
    sparkle(b, w("winning") - 0.04, (78, 81, 86, 90), 0.32)
    t7b = w("winning") + 0.3
    e7b = S(15)[1] - 0.06
    plucks(b, before(theme(t7b, [5, 6, 7, 8], stretch=0.6), e7b - 0.1), 0.22)
    pads(b, t7b, ["D", "Bm", "A7", "D"], (e7b - t7b) / 4, 0.15, 0.5)
    cut(b, e7b)
    b.cues.append((t7, "lab: the tune on vibes over a chug, glock on 'winning', plucks under the match"))

    # ============ TRAIN: the tune on horn and fife over the band for the new train, a stab on 'nose', then light plucks
    # as it slides quietly out of the tunnel
    t8 = S(16)[0] + 0.05
    e8 = w("thirty") - 0.08
    band(b, t8, e8 + 0.4, 0.32, 0.22, "light", 0.22, ALL)
    th = before(theme(t8, ALL), e8 - 0.1)
    horn(b, th, 0.32)
    melody(b, "fife", th, 0.18, 0, "fife", -0.1)
    cut(b, e8)
    t8b = w("thirty") - 0.04
    e8b = S(17)[1] - 0.06
    plucks(b, [(t8b + k * Q / 2, Q / 2, [74, 78, 81, 78][k % 4]) for k in range(int((e8b - t8b) / (Q / 2)))], 0.18)
    pads(b, t8b, ["D", "G", "A7", "D"], (e8b - t8b) / 4, 0.15, 0.5)
    sparkle(b, w("faster4") - 0.04, (81, 86, 90), 0.28)
    cut(b, e8b)
    b.cues.append((t8, "train: the tune on horn and fife over the band for the new train, light plucks as it slides out quietly"))

    # ============ OWL: a falling stab on 'unluckily', a gap, musicbox and soft pads for the owl on the roof
    stab(b, w("unluckily") - 0.03, [35, 42, 47, 50], 0.34, fall=3.0)
    cut(b, S(18)[1] - 0.06)
    t9 = S(19)[0] + 0.05
    e9 = S(19)[1] - 0.06
    melody(b, "musicbox", before(theme(t9, [1, 2], stretch=1.2), e9 - 0.1), 0.24, 0, "musicbox", 0.1)
    pads(b, t9, ["D", "G"], (e9 - t9) / 2, 0.15, 0.6)
    sparkle(b, w("owls") - 0.04, (74, 78, 81), 0.24)
    cut(b, e9)
    b.cues.append((w("unluckily"), "owl: a falling stab on 'unluckily', musicbox and soft pads for the owl"))

    # ============ ENDING: the tune home on horn and fife over the band, glock on each bird, a stab and cymbal on 'fly',
    # a two-note button
    t10 = S(20)[0] + 0.05
    stop = w("fly") - 0.03
    band(b, t10, stop, 0.3, 0.2, "light", 0.18, [5, 6, 7, 8])
    th = before(theme(t10, [5, 6, 7, 8], stretch=0.75), stop - 0.1)
    horn(b, th, 0.32)
    melody(b, "fife", [e for e in th if e[0] >= w("kingfisher2") - 0.1], 0.2, 0, "fife", -0.1)
    sparkle(b, w("kingfisher2") - 0.04, (78, 81, 86), 0.26)
    sparkle(b, w("owl") - 0.04, (74, 78, 81), 0.26)
    cut(b, stop)
    stab(b, stop, [38, 45, 50, 54, 62], 0.42)
    b.add("cymbal", I.cymbal(0.24, _r()), stop)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(57), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(62), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["D"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 38, 0.4)
    b.cues.append((t10, "ending: the tune home on horn and fife, glock on each bird, a stab and cymbal on 'fly', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
