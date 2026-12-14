# Original score for "Can a Chimney Sail a Ship?" (1924: Flettner swaps a schooner's sails for two spinning towers),
# composed and synthesized here: our own bouncing 8-bar shanty tune in D major (116 bpm) that skips up the D triad, leans
# on G, climbs over an A7 and comes home, answered by a Bm-Em turn, on horn, fife, vibes, pluck and oom-pah, following
# the picture: musicbox and plucks under the hook, a falling glock as the sails drop | the tune on horn for the harbour,
# a stab as the towers rise, glock on the name | a whirring pluck figure for the little motors, two dry hits for "no
# sails, no oars", a hit on "stared" | the band sails away, fife over the North Sea, a big horn line for the Atlantic and a
# glock rise on New York | hopeful plucks on "luckily", a falling stab on "don't push" | vibes under the cards | a drive
# and hit on "forward", a ledger of plucks for the fuel | the tune slow on horn as the towers come down, a sag on
# "down", golden pads for the century | a hit and climb for 2018, the tune home on horn and fife, a button on "on".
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
M.Q = Q = 60 / 116         # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[66, 69, 74], hi=[69, 74, 78]),
    "G": dict(oom=(31, 38), pah=[67, 71, 74], hi=[71, 74, 79]),
    "A7": dict(oom=(33, 40), pah=[67, 69, 73], hi=[69, 73, 79]),
    "A": dict(oom=(33, 40), pah=[64, 69, 73], hi=[69, 73, 76]),
    "Bm": dict(oom=(35, 42), pah=[66, 71, 74], hi=[71, 74, 78]),
    "Em": dict(oom=(40, 47), pah=[67, 71, 76], hi=[71, 76, 79]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): bar 1 skips up D-F#-A to the high D and leans on C#, 2 settles on
# B and G, 3 climbs A-C#-E-G over A7, 4 holds the D; bar 5 answers from B up to F# on Bm, 6 drops E-B-G on Em, 7 runs up
# the A7 again and 8 lands on D with a low A pickup
THEME = [
    (1, 0, 1, 62), (1, 1, .5, 66), (1, 1.5, .5, 69), (1, 2, 1.5, 74), (1, 3.5, .5, 73),
    (2, 0, 1, 71), (2, 1, 1, 67), (2, 2, 2, 71),
    (3, 0, 1, 69), (3, 1, .5, 73), (3, 1.5, .5, 76), (3, 2, 1, 79), (3, 3, 1, 76),
    (4, 0, 3, 74), (4, 3, 1, 69),
    (5, 0, 1.5, 71), (5, 1.5, .5, 74), (5, 2, 1, 78), (5, 3, 1, 74),
    (6, 0, 1, 76), (6, 1, 1, 71), (6, 2, 2, 67),
    (7, 0, 1, 69), (7, 1, .5, 71), (7, 1.5, .5, 73), (7, 2, 1, 76), (7, 3, 1, 73),
    (8, 0, 3, 74), (8, 3, 1, 57),
]
CHB = {1: ["D"] * 4, 2: ["G"] * 4, 3: ["A7"] * 4, 4: ["D"] * 4, 5: ["Bm"] * 4, 6: ["Em"] * 4, 7: ["A7"] * 4, 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("harbour", T.FLASH, S(6)[1]), ("voyage", S(7)[0], S(9)[1]), ("luck", S(10)[0], S(11)[1]),
    ("explain", S(12)[0], S(16)[1]), ("forward", S(17)[0], S(18)[1]), ("down", S(19)[0], S(20)[1]), ("finale", S(21)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 57, 62, 66], "G": [31, 59, 62, 67], "A7": [33, 57, 61, 67], "A": [33, 57, 61, 64], "Bm": [35, 59, 62, 66], "Em": [40, 59, 64, 67]}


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

    def climb(t0, t1, m0=50, vel=0.2, step=1):
        """a creeping tremolo climb: repeated eighths rising a semitone every bar"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / 8)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: a pad and walking plucks, the first bars on musicbox, a falling glock as the sails come down on
    # 'off', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["D"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, T.FLASH - 0.2, 0.18, (50, 57, 54, 57))
    melody(b, "musicbox", before(theme(t0, [1, 2]), w("off") - 0.1), 0.3, 12, "musicbox", 0.1)
    for k, m in enumerate((90, 86, 81, 78, 74)):
        b.add("glock", I.glock(F(m), 0.3, _r()), w("off") - 0.04 + 0.08 * k, 0.15)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a D pad and walking plucks, the first bars on musicbox, a falling glock as the sails drop on 'off', a roll into the flash"))

    # ============ HARBOUR: the tune on horn over a light oom-pah as the towers rise, a stab and cymbal on 'chimneys',
    # glock on 'Flettner' and 'Buckau'; a whirring pluck figure for the little motors; two dry hits on 'no sails' and 'no
    # oars', a glock on 'towers'; a low climb as people stop, a hit and cymbal on 'stared'
    t1 = T.FLASH + 0.05
    e1 = w("little") - 0.06
    band(b, t1, e1, 0.32, 0.22, "light", 0.2, ALL)
    horn(b, before(theme(t1, ALL), e1 - 0.1), 0.36)
    stab(b, w("chimneys") - 0.03, [38, 45, 50, 54, 57], 0.38)
    b.add("cymbal", I.cymbal(0.18, _r()), w("chimneys") - 0.03)
    sparkle(b, w("flettner") - 0.04, (81, 86, 90), 0.3)
    sparkle(b, w("buckau") - 0.04, (86, 90, 93), 0.28)
    cut(b, e1 + 0.03)
    t2 = w("little") - 0.03
    e2 = w("no") - 0.06
    k = 0
    while t2 + k * Q / 4 < e2 - 0.05:
        b.add("pluck", I.pluck(F([62, 66, 69, 66][k % 4] + (5 if k >= 16 else 0)), 0.2 * (1.0 if k % 2 == 0 else 0.7), _r(), dur=0.14), t2 + k * Q / 4, 0.3 * np.sin(k * 0.7))
        k += 1
    pads(b, t2, ["D", "G"], (e2 - t2) / 2, 0.16, 0.3)
    cut(b, e2 + 0.03)
    for key in ("no", "no2"):
        stab(b, w(key) - 0.03, [45, 52, 57], 0.36)
        drum(b, w(key) - 0.03, 45, 0.4)
    t3 = w("just") - 0.04
    plucks(b, [(t3 + k * Q / 2, Q / 2, [62, 66, 69, 74, 78, 74][k % 6]) for k in range(int((w("harbour") - t3) / (Q / 2)))], 0.26)
    sparkle(b, w("towers") - 0.04, (81, 86, 90, 93), 0.32)
    t4 = w("harbour") - 0.03
    climb(t4, w("stared") - 0.08, 45, 0.18)
    pads(b, t4, ["Bm"], w("stared") - t4, 0.16, 0.4)
    stab(b, w("stared") - 0.03, [35, 42, 47, 50, 54], 0.44)
    b.add("cymbal", I.cymbal(0.2, _r()), w("stared") - 0.03)
    drum(b, w("stared") - 0.03, 35, 0.5)
    cut(b, S(6)[1] - 0.06)
    b.cues.append((t1, "harbour: the tune on horn over a light oom-pah as the towers rise, a stab and cymbal on 'chimneys', glock on the names; a whirring pluck figure for the little motors; two dry hits on 'no sails' and 'no oars', glock on 'towers'; a climb and a hit on 'stared'"))

    # ============ VOYAGE: the band sails away on the tune, fife over the North Sea, the horn big for the Atlantic, a glock
    # rise and cymbal on 'New York'
    t5 = w("then") - 0.03
    e5 = w("luckily") - 0.06
    band(b, t5, e5 + 0.3, 0.36, 0.24, "drive", 0.22, ALL)
    th = before(theme(t5, ALL + [5, 6, 7, 8], stretch=0.9), e5 - 0.1)
    horn(b, th, 0.36)
    melody(b, "fife", [e for e in th if e[0] >= w("next") - 0.1], 0.22, 12, "fife", -0.1)
    sparkle(b, w("renamed") - 0.04, (81, 86, 90), 0.28)
    sparkle(b, w("newyork") - 0.06, (78, 81, 86, 90, 93), 0.36)
    b.add("cymbal", I.cymbal(0.2, _r()), w("newyork") - 0.03)
    cut(b, e5 + 0.03)
    b.cues.append((t5, "voyage: the band sails away on the tune with a drive, fife joins over the North Sea, the horn rides the Atlantic, a glock rise and cymbal on 'New York'"))

    # ============ LUCK: hopeful plucks and a breezy pad on 'luckily'; a falling stab on 'unluckily'; a whirr for the
    # motors, a sag on 'don't push'
    t6 = w("luckily") - 0.04
    plucks(b, [(t6 + k * Q / 2, Q / 2, [66, 69, 74, 78][k % 4]) for k in range(int((w("unluckily") - t6) / (Q / 2)))], 0.24)
    pads(b, t6, ["D", "G"], (w("unluckily") - t6) / 2, 0.16, 0.5)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [38, 45, 50, 53], 0.4, fall=3.0)
    k = 0
    while w("unluckily") + 0.5 + k * Q / 4 < w("dont") - 0.1:
        b.add("pluck", I.pluck(F([50, 54, 57, 54][k % 4]), 0.16, _r(), dur=0.12), w("unluckily") + 0.5 + k * Q / 4, 0.25 * np.sin(k))
        k += 1
    bent(b, w("dont") - 0.04, 66, 1.0, -150, 0.3, 0.34)
    cut(b, S(11)[1] - 0.06)
    b.cues.append((t6, "luck: hopeful plucks and a breezy pad on 'luckily'; a falling stab on 'unluckily', a whirring figure for the motors, a horn sag on 'don't push'"))

    # ============ EXPLAIN: the tune on vibes over soft pads and a pluck under the cards; glock on 'sideways', 'curves'
    # and 'toward', a little lift on 'tall as a house'
    t8 = S(12)[0] + 0.1
    e8 = S(16)[1] - 0.1
    melody(b, "vibes", before(theme(t8, ALL + ALL, stretch=1.1), e8), 0.22, 0, "vibes")
    pads(b, t8, ["D", "G", "A7", "D", "Bm", "Em", "A7", "D"], (e8 - t8) / 8, 0.2, 0.8)
    chug(t8, e8, 0.12, (50, 57))
    for key in ("sideways", "curves", "toward"):
        sparkle(b, w(key) - 0.05, (81, 86, 90, 93), 0.28)
    sparkle(b, w("tall") - 0.05, (74, 78, 81, 86, 90), 0.3)
    cut(b, e8 + 0.06)
    b.cues.append((t8, "explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'sideways', 'curves' and 'toward', a glock rise on 'tall as a house'"))

    # ============ FORWARD: a drive and the tune on horn as the wind blows across, a stab and cymbal on 'forward'; a
    # ledger of plucks counting the fuel, a low thud on 'forty-five'
    t9 = S(17)[0] + 0.05
    e9 = S(17)[1] - 0.06
    band(b, t9, e9 + 0.3, 0.36, 0.26, "drive", 0.24, [3, 4])
    horn(b, before(theme(t9, [3, 4], stretch=0.8), w("forward") - 0.1), 0.36)
    stab(b, w("forward") - 0.03, [38, 45, 50, 54, 62], 0.44)
    b.add("cymbal", I.cymbal(0.22, _r()), w("forward") - 0.03)
    cut(b, e9 + 0.03)
    t10 = S(18)[0] + 0.1
    pads(b, t10, ["D", "Bm", "G", "A7"], (S(18)[1] - t10) / 4, 0.16, 0.6)
    for k in range(3):
        b.add("pluck", I.pluck(F([69, 74, 78][k]), 0.26, _r(), dur=0.3), w("twelve") - 0.03 + k * Q / 2, 0.2)
    for k in range(10):
        b.add("pluck", I.pluck(F([45, 50, 52, 54, 57][k % 5]), 0.22, _r(), dur=0.2), w("burn") + k * Q / 3, 0.2 * np.sin(k))
    drum(b, w("fortyfive") - 0.03, 38, 0.5)
    stab(b, w("fortyfive") - 0.03, [33, 40, 45, 49], 0.36)
    cut(b, S(18)[1] - 0.06)
    b.cues.append((t9, "forward: a drive and the climb of the tune on horn as the wind blows across, a stab and cymbal on 'forward'; plucks counting 'twelve tons', a run and a low thud on 'forty-five'"))

    # ============ DOWN: bars 5-8 slow on horn as fuel gets cheap, a falling glock and sag as the towers come down, the
    # sails back on the musicbox; golden pads and a lone vibes line for the century
    t11 = S(19)[0] + 0.05
    e11 = S(20)[1] - 0.08
    horn(b, before(theme(t11, [5, 6, 7, 8], stretch=1.2), w("down") - 0.1), 0.3)
    pads(b, t11, ["Bm", "Em", "A7", "D", "G", "D"], (e11 - t11) / 6, 0.2, 0.8)
    for k, m in enumerate((90, 86, 81, 78)):
        b.add("glock", I.glock(F(m), 0.28, _r()), w("down") - 0.04 + 0.1 * k, 0.15)
    bent(b, w("came") - 0.04, 62, 1.0, -120, 0.3, 0.3)
    melody(b, "musicbox", before(theme(w("sails3") - 0.03, [1, 2], stretch=0.8), w("for") - 0.1), 0.26, 12, "musicbox", 0.1)
    melody(b, "vibes", before(theme(w("for") - 0.03, [8], stretch=1.4), e11), 0.2, 0, "vibes")
    cut(b, e11 + 0.03)
    b.cues.append((t11, "down: bars 5-8 slow on horn as fuel gets cheap, a falling glock and a horn sag as the towers come down, the opening bars on musicbox as the sails come back; golden pads and a lone vibes cadence for the century"))

    # ============ FINALE: a timpani hit and climb for 2018 and the tanker, a stab as the towers go up, glock on
    # 'thirty metres'; the tune home on horn and fife over the oom-pah, a stab and cymbal on 'on', a two-note button
    t12 = S(21)[0] + 0.03
    drum(b, w("y2018") - 0.03, 38, 0.5)
    stab(b, w("y2018") - 0.03, [38, 45, 50, 57], 0.38)
    climb(w("y2018") + 0.4, w("put2") - 0.08, 50, 0.18)
    t13 = w("put2") - 0.03
    stop = w("on2") + 0.15
    band(b, t13, stop, 0.34, 0.24, "light", 0.2, ALL)
    th = before(theme(t13, ALL, stretch=0.92), stop - 0.2)
    horn(b, th, 0.38); melody(b, "fife", [e for e in th if e[0] >= w("flettner2") - 0.1], 0.22, 12, "fife", -0.1)
    sparkle(b, w("thirty") - 0.04, (81, 86, 90, 93), 0.32)
    cut(b, stop)
    stab(b, stop + 0.02, [38, 45, 50, 54, 62], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop + 0.02)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(57), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(62), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["D"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 38, 0.4)
    b.cues.append((t12, "finale: a timpani hit and a climb for 2018, the tune home on horn and fife over the oom-pah as the tanker's towers go up, glock on 'thirty metres'; a stab and cymbal after 'on', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
