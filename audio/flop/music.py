# Original score for "He Jumped Backwards and Won" (the 1960s: Dick Fosbury goes over the bar backwards and the whole
# sport copies him), composed and synthesized here: our own bouncy 8-bar march in F major that runs up the F chord and
# leaps, swings on Bb, tumbles down the C7 and lands, answered by a Dm climb, a Gm bounce and a C7 jump to the high F,
# on horn, fife, vibes, pluck and oom-pah, following the picture: a rising slide over the bar in the hook | the tune
# on horn for the 1960s, a sour bend on "terrible" | a crash on "tangled", sneaky plucks for the cheating and a climb as
# he turns around | a comic trombone on "laughed", two stabs as the bar goes up, hope for the mats | the tune on vibes
# under the cards | a climb in Mexico City, a crash on "flopped", the band for the gold | the drive as everyone flops |
# home, a button on "him".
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
M.Q = Q = 60 / 108         # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(29, 36), pah=[65, 69, 72], hi=[69, 72, 77]),
    "Bb": dict(oom=(34, 41), pah=[65, 70, 74], hi=[70, 74, 77]),
    "C7": dict(oom=(36, 43), pah=[64, 70, 72], hi=[70, 72, 76]),
    "C": dict(oom=(36, 43), pah=[64, 67, 72], hi=[67, 72, 76]),
    "Dm": dict(oom=(38, 45), pah=[65, 69, 74], hi=[69, 74, 77]),
    "Gm": dict(oom=(31, 38), pah=[67, 70, 74], hi=[70, 74, 79]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme (flop): bar 1 runs C-F-A-C up and leaps to the high F, 2 swings D-Bb-D-F on Bb, 3 tumbles E-D-C-Bb-G down
# the C7, 4 lands on A-F-C; bar 5 climbs D-F-A-D on Dm, 6 bounces Bb-G-Bb-D on Gm, 7 jumps C-G-Bb-E-G on C7 and 8
# lands on the high F
THEME = [
    (1, 0, .5, 60), (1, .5, .5, 65), (1, 1, .5, 69), (1, 1.5, .5, 72), (1, 2, 1, 77), (1, 3, 1, 72),
    (2, 0, 1.5, 74), (2, 1.5, .5, 70), (2, 2, 1, 74), (2, 3, 1, 77),
    (3, 0, .5, 76), (3, .5, .5, 74), (3, 1, 1, 72), (3, 2, 1, 70), (3, 3, 1, 67),
    (4, 0, 2, 69), (4, 2, 1, 65), (4, 3, 1, 60),
    (5, 0, .5, 62), (5, .5, .5, 65), (5, 1, 1, 69), (5, 2, 1, 74), (5, 3, 1, 72),
    (6, 0, 1, 70), (6, 1, 1, 67), (6, 2, 1, 70), (6, 3, 1, 74),
    (7, 0, 1, 72), (7, 1, .5, 67), (7, 1.5, .5, 70), (7, 2, 1, 76), (7, 3, 1, 79),
    (8, 0, 3, 77), (8, 3, 1, 72),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["Dm"] * 4, 6: ["Gm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("sixties", T.FLASH, S(4)[1]), ("cheat", S(5)[0], S(7)[1]), ("laughed", S(8)[0], S(11)[1]),
    ("explain", S(12)[0], S(14)[1]), ("mexico", S(15)[0], S(16)[1]), ("later", S(17)[0], S(18)[1]), ("ending", S(19)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [34, 62, 65, 70], "C7": [36, 58, 64, 67], "C": [36, 55, 64, 67], "Dm": [38, 57, 62, 65],
      "Gm": [31, 58, 62, 67]}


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

    def gliss(t0, dur, m0, m1, vel=0.2):
        n = max(2, int(dur / 0.05))
        for k in range(n):
            b.add("pluck", I.pluck(F(m0 + (m1 - m0) * k / (n - 1)), vel, _r(), dur=0.12), t0 + k * dur / n, 0.2 * np.sin(k))

    # ============ HOOK: an F pad, bar 1 on musicbox, a rising slide as he goes over the bar, a stab on 'backwards'
    t0 = 0.05
    pads(b, t0, ["F"], T.FLASH - t0, 0.18, 0.3)
    melody(b, "musicbox", before(theme(t0 + 0.1, [1]), fr(22) - 0.1), 0.3, 12, "musicbox", 0.1)
    gliss(fr(22), fr(56) - fr(22), 60, 84, 0.2)
    stab(b, w("backwards") - 0.03, [41, 48, 53, 57, 65], 0.38)
    b.add("cymbal", I.cymbal(0.16, _r()), w("backwards") - 0.03)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: an F pad, bar 1 on musicbox, a rising slide over the bar, a stab and cymbal on 'backwards', a roll into the flash"))

    # ============ SIXTIES: the tune on horn over a light oom-pah, a thud on 'down', glock on 'Fosbury', a sour bend on
    # 'terrible'
    t1 = T.FLASH + 0.05
    e1 = S(4)[1] - 0.06
    band(b, t1, w("terrible") + 0.2, 0.32, 0.22, "light", 0.2, ALL)
    th = before(theme(t1, ALL), w("terrible") - 0.1)
    horn(b, th, 0.36)
    drum(b, w("down") - 0.03, 31, 0.45)
    sparkle(b, w("fosbury") - 0.04, (77, 81, 84), 0.3)
    cut(b, w("terrible") - 0.08)
    bent(b, w("terrible") - 0.04, 65, 0.9, -150, 0.3, 0.34)
    pads(b, w("terrible") + 0.2, ["Dm"], e1 - w("terrible") - 0.2, 0.14, 0.4)
    cut(b, e1 + 0.03)
    b.cues.append((t1, "sixties: the tune on horn over a light oom-pah, a thud on 'down', glock on 'Fosbury', a sour bend on 'terrible'"))

    # ============ CHEAT: a crash on 'tangled'; sneaky plucks from 'so' (cheating), a climb as he turns around, a stab on
    # 'back'
    t2 = S(5)[0] + 0.05
    drum(b, w("tangled") - 0.03, 29, 0.55)
    stab(b, w("tangled") - 0.03, [29, 36, 41, 44], 0.4, fall=2.0)
    b.add("cymbal", I.cymbal(0.2, _r()), w("tangled") - 0.03)
    k = 0
    while w("so") + k * Q / 2 < w("then2") - 0.1:
        b.add("pluck", I.pluck(F([53, 56, 60, 56][k % 4] + (3 if k >= 8 else 0)), 0.22 * (1 if k % 2 == 0 else 0.7), _r(), dur=0.15), w("so") + k * Q / 2, 0.3 * np.sin(k))
        k += 1
    sparkle(b, w("more") - 0.04, (81, 84, 89), 0.24)
    climb(w("then2") - 0.03, w("went") - 0.05, 52, 0.2, 1, 2)
    pads(b, w("then2") - 0.03, ["C7"], w("back2") - w("then2"), 0.15, 0.4)
    stab(b, w("back2") - 0.03, [41, 48, 53, 57], 0.4)
    drum(b, w("back2") - 0.03, 29, 0.45)
    cut(b, S(7)[1] - 0.06)
    b.cues.append((t2, "cheat: a crash on 'tangled'; sneaky plucks for the cheating, glock on 'more', a climb as he turns around, a stab on 'back'"))

    # ============ LAUGHED: a comic trombone slide on 'laughed', a sour bend on 'laziest'; two rising stabs as the bar goes
    # up; hopeful plucks and pads for the mats; a falling stab on 'unluckily', glock on 'clever'
    t3 = S(8)[0] + 0.05
    bent(b, w("laughed") - 0.04, 60, 1.2, -300, 0.2, 0.34)
    pads(b, t3, ["Gm", "C7"], (w("but") - t3) / 2, 0.14, 0.5)
    bent(b, w("laziest") - 0.04, 58, 0.8, -100, 0.4, 0.28)
    cut(b, w("but") - 0.06)
    stab(b, w("up") - 0.03, [45, 52, 57, 60], 0.34)
    stab(b, w("up2") - 0.03, [48, 55, 60, 64], 0.38)
    t5 = w("luckily") - 0.04
    plucks(b, [(t5 + k * Q / 2, Q / 2, [65, 69, 72, 77][k % 4]) for k in range(int((w("unluckily") - t5) / (Q / 2)))], 0.24)
    pads(b, t5, ["F", "Bb"], (w("unluckily") - t5) / 2, 0.16, 0.5)
    sparkle(b, w("foam") - 0.05, (77, 81, 84, 89), 0.28)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [41, 48, 53, 56], 0.36, fall=3.0)
    pads(b, w("unluckily") + 0.3, ["Dm", "C7"], (S(11)[1] - w("unluckily") - 0.3) / 2, 0.15, 0.5)
    sparkle(b, w("clever") - 0.05, (77, 81, 84, 89), 0.3)
    cut(b, S(11)[1] - 0.06)
    b.cues.append((t3, "laughed: a trombone slide on 'laughed', a sag on 'laziest'; two rising stabs on 'up' and 'up'; hope for the mats, glock on 'foam'; a falling stab on 'unluckily', glock on 'clever'"))

    # ============ EXPLAIN: the tune on vibes over soft pads under the three cards, a thud on 'above', glock on 'bridge' and
    # 'below'
    t6 = S(12)[0] + 0.1
    e6 = S(14)[1] - 0.1
    melody(b, "vibes", before(theme(t6, ALL + [5, 6, 7, 8], stretch=1.1), e6), 0.22, 0, "vibes")
    pads(b, t6, ["F", "Bb", "C7", "F", "Dm", "Gm", "C7", "F", "Dm", "Gm", "C7", "F"], (e6 - t6) / 12, 0.2, 0.8)
    chug(t6, e6, 0.12, (53, 60))
    drum(b, w("above") - 0.03, 31, 0.4)
    sparkle(b, w("bridge") - 0.05, (77, 81, 84), 0.26)
    sparkle(b, w("below") - 0.05, (74, 77, 81), 0.26)
    cut(b, e6 + 0.06)
    b.cues.append((t6, "explain: the tune on vibes under the cards, a thud on 'above', glock on 'bridge' and 'below'"))

    # ============ MEXICO: a held climb from 1968 to the jump, a roll, a crash on 'over', the band for 'gold medal'
    t7 = S(15)[0] + 0.05
    pads(b, t7, ["Dm", "C7"], (w("over5") - t7) / 2, 0.18, 0.6)
    climb(w("fosbury2") - 0.03, w("over5") - 0.3, 50, 0.2, 1, 2)
    roll(b, w("over5") - 0.6, w("over5") - 0.05, 0.12, 0.5, accent=0.6)
    stab(b, w("over5") - 0.03, [41, 48, 53, 57, 65], 0.46)
    b.add("cymbal", I.cymbal(0.26, _r()), w("over5") - 0.03)
    drum(b, w("over5") - 0.03, 29, 0.55)
    e7 = S(16)[1] - 0.06
    band(b, w("gold") - 0.03, e7 + 0.3, 0.38, 0.26, "drive", 0.24, [1, 2])
    th = before(theme(w("gold") - 0.03, [1, 2]), e7 - 0.05)
    horn(b, th, 0.38)
    melody(b, "fife", th, 0.22, 12, "fife", -0.1)
    sparkle(b, w("gold") - 0.05, (81, 84, 89, 93), 0.3)
    cut(b, e7 + 0.03)
    b.cues.append((t7, "mexico: a climb to the jump, a roll and crash on 'over', the band and fife for 'gold medal'"))

    # ============ LATER: bars 5-8 on horn over the drive as everyone flops, glock on 'backwards' and 'flops'
    t8 = S(17)[0] + 0.1
    e8 = S(18)[1] - 0.08
    band(b, t8, e8 + 0.3, 0.32, 0.22, "drive", 0.2, [5, 6, 7, 8])
    horn(b, before(theme(t8, [5, 6, 7, 8]), e8 - 0.1), 0.34)
    sparkle(b, w("backwards2") - 0.05, (77, 81, 84, 89), 0.28)
    sparkle(b, w("flops") - 0.05, (81, 84, 89), 0.26)
    cut(b, e8 + 0.03)
    b.cues.append((t8, "later: bars 5-8 on horn over the drive as everyone flops, glock on 'backwards' and 'flops'"))

    # ============ ENDING: the tune home on horn and fife, a stab and cymbal on 'him', a two-note button
    t11 = S(19)[0] + 0.05
    stop = w("him") - 0.03
    band(b, t11, stop, 0.32, 0.22, "light", 0.2, ALL)
    th = before(theme(t11, [1, 2, 3, 4], stretch=0.75), stop - 0.1)
    horn(b, th, 0.36)
    melody(b, "fife", [e for e in th if e[0] >= w("made") - 0.1], 0.2, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop, [41, 48, 53, 57, 65], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(60), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(65), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 29, 0.4)
    b.cues.append((t11, "ending: the tune home on horn and fife, a stab and cymbal on 'him', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
