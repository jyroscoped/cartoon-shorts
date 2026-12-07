# Original score for "Slower Than Watching Paint Dry" (the pitch drop experiment, 1927-2014), composed and synthesized
# here: our own patient 8-bar tune in G major (96 bpm) that climbs a step and waits before every leap, on musicbox,
# horn, fife, vibes, pluck and oom-pah, following the picture: clock-tick plucks in the hook | a light oom-pah in the
# 1927 lecture room, a slow tuba pair on "three years", glock on "snips" | the tune stretched on musicbox in the night
# room, one glock drip on each drop and a horn note sagging flat on "nobody" | a light oom-pah with fife for Mainstone,
# quick plucks for the weekend, a falling stab on "misses" and on "falls" | vibes for the camera, the music cut dead on
# "out" | vibes under the cards, a stab on "shatters", glock on "glacier" | a fanfare and cymbal on "prize", a sag on
# "happen" | musicbox for the ninth drop, glock on "bottom", a held note that never resolves on "go" | the tune golden
# at the end, a button on "fall".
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
M.Q = Q = 60 / 96          # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "G": dict(oom=(31, 38), pah=[59, 62, 67], hi=[62, 67, 71]),
    "C": dict(oom=(36, 43), pah=[60, 64, 67], hi=[64, 67, 72]),
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "D7": dict(oom=(38, 45), pah=[60, 66, 69], hi=[66, 69, 72]),
    "Em": dict(oom=(28, 35), pah=[59, 64, 67], hi=[64, 67, 71]),
    "Am": dict(oom=(33, 40), pah=[60, 64, 69], hi=[64, 69, 72]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): up the G chord to a held D, a slow step down over C-D, a climb on
# Em-Am that stops short, home in bar 4; a lift to the high E in bar 5 that waits, a step down in 6, Am-D7 in 7 and a
# long G with a low pickup in bar 8
THEME = [
    (1, 0, 1, 67), (1, 1, 1, 71), (1, 2, 2, 74),
    (2, 0, .5, 72), (2, .5, .5, 71), (2, 1, 1, 69), (2, 2, 2, 66),
    (3, 0, 1, 64), (3, 1, 1, 67), (3, 2, 1.5, 72), (3, 3.5, .5, 71),
    (4, 0, 1, 69), (4, 1, 1, 66), (4, 2, 2, 67),
    (5, 0, 1, 71), (5, 1, .5, 72), (5, 1.5, .5, 74), (5, 2, 2, 76),
    (6, 0, 1, 74), (6, 1, 1, 72), (6, 2, 2, 71),
    (7, 0, 1, 69), (7, 1, 1, 72), (7, 2, 1, 66), (7, 3, 1, 69),
    (8, 0, 3, 67), (8, 3, 1, 62),
]
CHB = {1: ["G"] * 4, 2: ["C", "C", "D", "D"], 3: ["Em", "Em", "Am", "Am"], 4: ["D7", "D7", "G", "G"],
       5: ["G", "G", "C", "C"], 6: ["G", "G", "Em", "Em"], 7: ["Am", "Am", "D7", "D7"], 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("lecture", T.FLASH, S(8)[1]), ("mainstone", S(9)[0], S(16)[1]), ("camera", S(17)[0], S(19)[1]),
    ("explain", S(20)[0], S(22)[1]), ("prize", *S(23)), ("ninth", S(24)[0], S(25)[1]), ("finale", S(26)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [31, 55, 59, 62], "C": [36, 55, 60, 64], "D": [38, 54, 57, 62], "D7": [38, 54, 60, 62], "Em": [28, 55, 59, 64],
      "Am": [33, 57, 60, 64]}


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


def chug(b, t0, t1, vel=0.3, pat=(53, 60, 57, 60), sn=0.2):
    """the train: eighth-note plucks and a brush 'drive' snare"""
    k = 0
    while t0 + k * Q / 2 < t1 - 0.05:
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel * (1.0 if k % 2 == 0 else 0.7), _r(), dur=0.25), t0 + k * Q / 2, 0.25 * np.sin(k * 0.9))
        k += 1
    k = 0
    while sn and t0 + (k + 1) * 4 * Q <= t1 + 0.02:
        snare_bar(b, t0 + k * 4 * Q, "drive", sn)
        k += 1


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in FC[ch]], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=41, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(77, 81, 84, 89), vel=0.4, p=0.2):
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
    """one held horn note whose pitch slides by `cents` after `at` of its length (the trumpets out of tune)"""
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

    def tuba2(t, m1, m2, vel=0.4, gap=0.32):
        b.add("tuba", I.brass(F(m1), 0.35, vel, _r(), "tuba", scoop=-10), t - 0.04, -0.1)
        b.add("tuba", I.brass(F(m2), 0.6, vel, _r(), "tuba", scoop=-10), t + gap, -0.1)

    def drip(t, m=84, vel=0.42):
        b.add("glock", I.glock(F(m), vel, _r()), t, 0.1)

    def ticks(t0, t1, vel=0.2, pat=(55, 62)):
        k = 0
        while t0 + k * Q < t1 - 0.1:
            b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel, _r(), dur=0.3), t0 + k * Q, 0.2 * np.sin(k))
            k += 1

    # ============ HOOK: clock-tick plucks over a pad, the first bar on musicbox, a roll into the flash
    t0 = 0.05
    ticks(t0, T.FLASH, 0.22)
    pads(b, t0, ["G"], T.FLASH - t0, 0.18, 0.3)
    melody(b, "musicbox", before(theme(t0, [1]), T.FLASH - 0.2), 0.3, 12, "musicbox", 0.1)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: clock-tick plucks over a pad, the first bar on musicbox, a roll into the flash"))

    # ============ LECTURE 1927-47: a light oom-pah with the tune on horn, a slow tuba pair on 'three', glock on 'snips';
    # the night room: the tune stretched on musicbox over minor pads, a glock drip on each drop, a horn note sagging on
    # 'nobody' (twice)
    t1 = T.FLASH + 0.05
    e1 = S(6)[1] - 0.06
    band(b, t1, e1, 0.32, 0.22, "light", 0.2, ALL)
    horn(b, before(theme(t1, ALL + ALL), w("three") - 0.15), 0.36)
    tuba2(w("three"), 43, 31)
    sparkle(b, w("snips") - 0.03, (84, 88, 91, 96), 0.34)
    cut(b, e1 + 0.04)
    t2 = S(7)[0] + 0.08
    e2 = S(8)[1] - 0.06
    pads(b, t2, ["Em", "C", "Am", "D"], (e2 - t2) / 4, 0.2, 0.8)
    melody(b, "musicbox", before(theme(t2, [1, 2, 3, 4], stretch=1.35), e2 - 0.1), 0.26, 12, "musicbox", 0.1)
    drip(fr(W["falls"] - 2), 84, 0.5)
    drip(fr(W["y1947"] + 6), 84, 0.5)
    bent(b, w("nobody") - 0.04, 71, 1.0, -110, 0.35, 0.32)
    bent(b, w("nobody2") - 0.04, 69, 1.0, -110, 0.35, 0.32)
    cut(b, e2 + 0.04)
    b.cues.append((t1, "lecture: a light oom-pah with the tune on horn, a tuba pair on 'three years', glock on 'snips'; the night room: the tune slow on musicbox over minor pads, a glock drip on each drop, a horn note sagging flat on 'nobody' twice"))

    # ============ MAINSTONE 1961-88: a light oom-pah with fife; quick plucks for the weekend; a falling stab on 'misses';
    # tiptoe plucks for the drink, a falling stab on 'falls'; musicbox and glock on 'camera'
    t3 = S(9)[0] + 0.05
    e3 = S(11)[1] - 0.06
    band(b, t3, e3, 0.32, 0.22, "light", 0.2, [5, 6, 7, 8, 1, 2, 3, 4])
    melody(b, "fife", before(theme(t3, [5, 6, 7, 8, 1, 2, 3, 4]), e3 - 0.1), 0.28, 12, "fife", 0.1)
    sparkle(b, w("patient") - 0.05, (84, 88, 91), 0.3)
    cut(b, e3 + 0.04)
    t4 = S(12)[0] + 0.03
    plucks(b, [(t4 + k * Q / 2, Q / 2, [67, 71, 74, 71][k % 4]) for k in range(int((S(12)[1] - t4) / (Q / 2)))], 0.22)
    stab(b, w("misses") - 0.04, [43, 50, 55, 58], 0.4, fall=3.0)
    t5 = S(14)[0] + 0.05
    plucks(b, [(t5 + k * Q / 2, Q / 2, [62, 66, 69, 66][k % 4]) for k in range(int((S(15)[0] - t5) / (Q / 2)))], 0.18)
    stab(b, w("falls2") - 0.04, [43, 50, 55, 58], 0.42, fall=3.0)
    t6 = S(16)[0] + 0.05
    melody(b, "musicbox", before(theme(t6, [5]), S(16)[1] - 0.1), 0.26, 12, "musicbox", 0.1)
    sparkle(b, w("camera") - 0.05, (84, 88, 91, 96), 0.34)
    cut(b, S(16)[1] - 0.04)
    b.cues.append((t3, "mainstone: a light oom-pah with the tune on fife, glock on 'patient'; quick plucks for the weekend and a falling stab on 'misses'; tiptoe plucks for the drink and a falling stab on 'falls'; musicbox and glock on 'camera'"))

    # ============ CAMERA 2000: vibes over evening pads and ticks; everything cut dead on 'out', a low drum on 'dark'
    t7 = S(17)[0] + 0.08
    e7 = w("out2") - 0.04
    pads(b, t7, ["C", "G", "Am"], (e7 - t7) / 3, 0.18, 0.8)
    melody(b, "vibes", before(theme(t7, [1, 2, 3], stretch=1.2), e7 - 0.2), 0.24, 0, "vibes")
    ticks(t7, e7, 0.16)
    bent(b, e7 - 0.3, 67, 0.6, -300, 0.2, 0.3)
    cut(b, e7 + 0.04)
    drum(b, w("dark") - 0.02, 31, 0.4)
    b.cues.append((t7, "camera: vibes over evening pads and clock ticks; a note droops and the music cuts dead on 'out', one low drum on 'dark'"))

    # ============ EXPLAIN: vibes under the cards over soft pads and a quarter pluck; stab on 'shatters', glock on
    # 'glacier' and 'stretches'
    t8 = S(20)[0] + 0.1
    e8 = S(22)[1] - 0.1
    melody(b, "vibes", before(theme(t8, ALL + ALL, stretch=1.25), e8), 0.22, 0, "vibes")
    pads(b, t8, ["G", "C", "Em", "D", "G", "Am", "D7", "G"], (e8 - t8) / 8, 0.2, 0.8)
    ticks(t8, e8, 0.15, (43, 50))
    stab(b, w("shatters") - 0.03, [43, 50, 55, 59, 62], 0.36)
    b.add("cymbal", I.cymbal(0.16, _r()), w("shatters") - 0.03)
    for key in ("glacier", "stretches"):
        sparkle(b, w(key) - 0.05, (84, 88, 91, 96), 0.3)
    cut(b, e8 + 0.06)
    b.cues.append((t8, "explain: the tune slow on vibes over soft pads and a quarter-note pluck under the cards, a stab on 'shatters', glock on 'glacier' and 'stretches'"))

    # ============ PRIZE 2005: the tune on horn over a driving oom-pah, glock and cymbal on 'prize'; thin to musicbox
    # after, a sag on 'happen'
    t9 = S(23)[0] + 0.05
    e9 = w("nothing") - 0.1
    band(b, t9, e9, 0.4, 0.3, "drive", 0.26, [5, 6, 7, 8])
    horn(b, before(theme(t9, [5, 6, 7, 8]), e9 - 0.1), 0.44)
    sparkle(b, w("prize") - 0.05, (84, 88, 91, 96), 0.4)
    b.add("cymbal", I.cymbal(0.24, _r()), w("prize") - 0.03)
    cut(b, e9 + 0.04)
    pads(b, e9, ["Am"], S(23)[1] - e9, 0.18, 0.4)
    bent(b, w("happen") - 0.04, 69, 0.9, -110, 0.35, 0.3)
    cut(b, S(23)[1] - 0.04)
    b.cues.append((t9, "prize: the tune on horn over a driving oom-pah, glock and cymbal on 'prize'; a lone pad after 'nothing' and a sag on 'happen'"))

    # ============ NINTH 2014: musicbox slow over pads, glock on 'bottom', a held horn note on 'go' that never resolves;
    # glock on 'nine'
    t10 = S(24)[0] + 0.08
    e10 = S(25)[1] - 0.06
    pads(b, t10, ["Em", "C", "D", "G"], (e10 - t10) / 4, 0.2, 0.8)
    melody(b, "musicbox", before(theme(t10, [5, 6, 7], stretch=1.3), w("go") - 0.2), 0.26, 12, "musicbox", 0.1)
    drip(w("bottom") - 0.04, 86, 0.48)
    horn(b, [(w("go") - 0.05, 3.2, 74)], 0.3)
    sparkle(b, w("nine") - 0.05, (84, 88, 91), 0.3)
    cut(b, e10 + 0.04)
    b.cues.append((t10, "ninth: the tune slow on musicbox over pads, a glock drop on 'bottom', a held horn note on 'go' that never resolves, glock on 'nine'"))

    # ============ FINALE: bars 5-8 golden on horn and fife over a light oom-pah; a stab and cymbal on 'fall', a two-note button
    t11 = S(26)[0] + 0.1
    stop = w("fall") - 0.06
    band(b, t11, stop, 0.36, 0.26, "light", 0.22, [5, 6, 7, 8])
    th = before(theme(t11, [5, 6, 7, 8]), stop - 0.2)
    horn(b, th, 0.4); melody(b, "fife", th, 0.22, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop + 0.02, [43, 50, 55, 59, 67], 0.46)
    b.add("cymbal", I.cymbal(0.26, _r()), stop + 0.02)
    d = min(T.DUR - 1.2, stop + 0.6)
    b.add("pluck", I.pluck(F(62), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(67), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["G"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 31, 0.4)
    b.cues.append((t11, "finale: bars 5-8 on horn and fife over a light oom-pah at golden hour; a stab and cymbal on 'fall', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
