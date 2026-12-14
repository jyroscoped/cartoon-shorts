# Original score for "The Repairman Who Took a Walk" (James Watt and the separate condenser, Glasgow, 1765), composed
# and synthesized here: our own lilting 8-bar reel-ish tune in D major (100 bpm) with a little snap: A-D-F#-E-D over D,
# B-D-G-F# over G, E-C#-A-E over A7, F#-D-D over D; then rises F#-A-B-D over Bm, sways G-B-D-B over G, runs E-F#-G-A-C#
# over A7 and lands on D; on plucks, vibes, musicbox, pads, horn and a little band, following the picture: a chuffing
# pluck under the hook and a stab on 'coal' | the tune on plucks in the college | a chuff that runs then wheezes to a
# falling bend on 'stop' | soft pads under the cylinder cards, a chill on 'chilled' | glock ping-pongs on heat/cool |
# the tune on vibes for the walk, a stab and bloom on 'hit' | plodding plucks for ten years | soft cards | the band and
# horn for the mines and mills | the tune home on vibes, a lit-up button on 'Watts'.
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
M.Q = Q = 60 / 100       # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "G": dict(oom=(43, 50), pah=[62, 67, 71], hi=[67, 71, 74]),
    "A7": dict(oom=(45, 40), pah=[61, 64, 67], hi=[64, 67, 73]),
    "Bm": dict(oom=(47, 42), pah=[62, 66, 71], hi=[66, 71, 74]),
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
    (1, 0, .5, 69), (1, .5, .5, 74), (1, 1, .75, 78), (1, 1.75, .25, 76), (1, 2, 2, 74),
    (2, 0, 1, 71), (2, 1, .5, 74), (2, 1.5, .5, 79), (2, 2, 2, 78),
    (3, 0, .75, 76), (3, .75, .25, 73), (3, 1, 1, 69), (3, 2, 2, 76),
    (4, 0, 1.5, 78), (4, 1.5, .5, 74), (4, 2, 2, 74),
    (5, 0, .5, 78), (5, .5, .5, 81), (5, 1, 1, 83), (5, 2, 2, 86),
    (6, 0, 1, 79), (6, 1, .5, 83), (6, 1.5, .5, 86), (6, 2, 2, 83),
    (7, 0, .5, 76), (7, .5, .5, 78), (7, 1, .5, 79), (7, 1.5, .5, 81), (7, 2, 2, 85),
    (8, 0, 3, 86), (8, 3, 1, 74),
]
CHB = {1: ["D"] * 4, 2: ["G"] * 4, 3: ["A7"] * 4, 4: ["D"] * 4, 5: ["Bm"] * 4, 6: ["G"] * 4, 7: ["A7"] * 4, 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("college", T.FLASH, S(3)[1]), ("engine", S(4)[0], S(10)[1]), ("walk", S(11)[0], S(13)[1]),
    ("years", S(14)[0], S(14)[1]), ("cards", S(15)[0], S(18)[1]), ("mills", S(19)[0], S(20)[1]), ("ending", S(21)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 62, 66, 69], "G": [43, 62, 67, 71], "A7": [45, 61, 64, 67], "Bm": [47, 62, 66, 71], "Em": [40, 64, 67, 71], "F#m": [42, 61, 66, 69]}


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

    # ============ HOOK: a chuffing pluck like the little engine over a D pad, the tune on musicbox, a stab on 'coal'
    t0 = 0.05
    pads(b, t0, ["D", "A7"], (T.FLASH - t0) / 2, 0.13, 0.3)
    chug(t0 + 0.1, w("coal") - 0.1, 0.16, (50, 57, 54, 57))
    melody(b, "musicbox", before(theme(t0 + 0.2, [1, 2], stretch=0.85), w("coal") - 0.15), 0.2, 0, "musicbox", 0.1)
    stab(b, w("coal") - 0.03, [38, 45, 50, 54, 57], 0.34)
    drum(b, w("coal") - 0.03, 38, 0.4)
    roll(b, T.FLASH - 0.4, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a chuffing pluck and musicbox tune over a D pad, a stab on 'coal', a roll into the flash"))

    # ============ COLLEGE: the tune on plucks with a light band; a glock on 'handed'; the tune on horn at the college
    t1 = T.FLASH + 0.05
    e1 = S(3)[1] - 0.06
    band(b, t1, e1 + 0.3, 0.22, 0.18, "light", 0.15, [1, 2, 3, 4, 5, 6, 7, 8])
    plucks(b, before(theme(t1, [1, 2, 3, 4], stretch=1.0), S(2)[1] - 0.1), 0.24)
    sparkle(b, w("handed") - 0.04, (81, 86, 90), 0.24)
    horn(b, before(theme(S(3)[0] + 0.05, [5, 6], stretch=0.9), e1 - 0.1), 0.2)
    cut(b, e1)
    b.cues.append((t1, "college: the band and the tune on plucks, a glock on 'handed', horn at the college"))

    # ============ ENGINE: a chuff that runs then slows, a falling bend on 'stop'; soft weak plucks at the boiler; a held
    # pad while he watches; pads and plucks under the cards, an icy glock on 'chilled', a sigh on 'wasted';
    # ping-pong glock on heat/cool; a puzzled minor pad at night
    t2 = S(4)[0] + 0.05
    pads(b, t2, ["D", "A7"], (S(4)[1] - t2) / 2, 0.12, 0.5)
    chug(w("ran") - 0.05, w("wheezed") - 0.05, 0.2, (50, 57, 54, 57))
    bent(b, w("stop") - 0.05, 69, 0.9, -500, 0.25, 0.24)
    cut(b, S(4)[1] - 0.06)
    t3 = S(5)[0] + 0.05
    pads(b, t3, ["Bm"], S(6)[1] - t3, 0.11, 0.5)
    plucks(b, [(t3 + k * Q, Q, [62, 66, 62, 64][k % 4]) for k in range(int((S(6)[1] - t3 - 0.15) / Q))], 0.12)
    cut(b, S(6)[1] - 0.06)
    for i in (7, 8):
        ta, tb = S(i)[0] + 0.08, S(i)[1] - 0.06
        ch = {7: ["D", "G", "A7", "D", "Bm", "A7"], 8: ["Bm", "G"]}[i]
        pads(b, ta, ch, (tb - ta) / len(ch), 0.13, 0.6)
        plucks(b, [(ta + k * Q, Q, [66, 69, 74, 69][k % 4]) for k in range(int((tb - ta) / Q))], 0.13)
        cut(b, tb)
    sparkle(b, w("sprayed") - 0.04, (86, 90, 93), 0.22)
    stab(b, w("push") - 0.03, [38, 45, 50, 54], 0.26)
    sparkle(b, w("chilled") - 0.04, (93, 90, 86, 81), 0.24)
    bent(b, w("wasted2") - 0.05, 69, 0.8, -300, 0.3, 0.18)
    t4 = S(9)[0] + 0.03
    pads(b, t4, ["D"], S(9)[1] - t4, 0.1, 0.4)
    for k, key in enumerate(("heat", "cool", "heat2", "cool2")):
        sparkle(b, w(key) - 0.03, (86, 90) if k % 2 == 0 else (74, 69), 0.24)
    cut(b, S(9)[1] - 0.06)
    t5 = S(10)[0] + 0.05
    pads(b, t5, ["Bm", "F#m"], (S(10)[1] - t5) / 2, 0.12, 0.6)
    b.add("vibes", I.vibes(F(71), 0.2, _r()), w("puzzled") - 0.03, 0.2)
    b.add("vibes", I.vibes(F(73), 0.18, _r()), w("months") - 0.03, -0.2)
    cut(b, S(10)[1] - 0.06)
    b.cues.append((t2, "engine: a chuff that wheezes to a falling bend on 'stop', soft cards with an icy glock on 'chilled', ping-pong on heat/cool, a puzzled pad"))

    # ============ WALK: the tune on vibes over a strolling pluck bass; a hush, then a stab and bloom on 'hit'; bright plucks
    t6 = S(11)[0] + 0.05
    e6 = S(11)[1] - 0.06
    pads(b, t6, ["D", "G", "A7", "D"], (e6 - t6) / 4, 0.12, 0.6)
    melody(b, "vibes", before(theme(t6 + 0.1, [1, 2, 3, 4], stretch=1.0), e6 - 0.1), 0.22, 0, "vibes")
    plucks(b, [(t6 + k * Q, Q, [38, 45][k % 2]) for k in range(int((e6 - t6) / Q))], 0.14)
    cut(b, e6)
    t7 = S(12)[0] + 0.02
    pads(b, t7, ["Bm"], w("hit") - t7, 0.1, 0.4)
    climb(w("halfway") - 0.05, w("hit") - 0.08, 57, 0.1, 1, 3)
    stab(b, w("hit") - 0.03, [38, 45, 50, 54, 57, 62], 0.4)
    sparkle(b, w("hit") - 0.03, (81, 86, 90, 93, 98), 0.34)
    b.add("cymbal", I.cymbal(0.2, _r()), w("hit") - 0.03)
    cut(b, S(12)[1] - 0.06)
    t8 = S(13)[0] + 0.05
    e8 = S(13)[1] - 0.06
    plucks(b, before(theme(t8, [5, 6], stretch=0.8), e8 - 0.1), 0.24)
    pads(b, t8, ["Bm", "G"], (e8 - t8) / 2, 0.13, 0.5)
    sparkle(b, w("else") - 0.04, (86, 90, 93), 0.24)
    cut(b, e8)
    b.cues.append((t6, "walk: the tune on vibes for the stroll, a climb to a stab and bloom on 'hit', bright plucks for 'luckily'"))

    # ============ YEARS: a falling stab on 'unluckily', slow plucks plodding on, a low drum on 'ten'
    t9 = S(14)[0] + 0.02
    stab(b, w("unluckily") - 0.03, [40, 47, 52, 55], 0.3, fall=3.0)
    pads(b, t9 + 0.3, ["Em", "A7"], (S(14)[1] - t9 - 0.4) / 2, 0.12, 0.6)
    plucks(b, [(w("real") + k * Q, Q, [52, 55, 57, 55][k % 4]) for k in range(int((S(14)[1] - w("real") - 0.15) / Q))], 0.15)
    drum(b, w("ten") - 0.03, 40, 0.35)
    cut(b, S(14)[1] - 0.06)
    b.cues.append((t9, "years: a falling stab on 'unluckily', plodding plucks, a drum on 'ten'"))

    # ============ CARDS: soft pads and plucks under the cards; a slide down on 'snow', a tick-tock on 'wait', glock on 'condenser'
    for i in (15, 16, 17, 18):
        ta, tb = S(i)[0] + 0.08, S(i)[1] - 0.06
        ch = {15: ["D", "G", "A7", "D"], 16: ["Bm", "G"], 17: ["D", "G", "A7"], 18: ["D", "A7"]}[i]
        pads(b, ta, ch, (tb - ta) / len(ch), 0.13, 0.6)
        plucks(b, [(ta + k * Q, Q, [74, 78, 81, 78][k % 4]) for k in range(int((tb - ta) / Q))], 0.13)
        cut(b, tb)
    bent(b, w("snow") - 0.05, 78, 0.8, -500, 0.2, 0.2)
    sparkle(b, w("condenser") - 0.04, (86, 90, 93, 98), 0.28)
    sparkle(b, w("quarter") - 0.04, (90, 93), 0.24)
    b.cues.append((S(15)[0], "cards: soft pads and plucks, a slide on 'snow', glock on 'condenser' and 'quarter'"))

    # ============ MILLS: the band and the tune on horn for the mines and mills; the tune softly on vibes for the callback
    t10 = S(19)[0] + 0.05
    e10 = S(19)[1] - 0.06
    band(b, t10, e10 + 0.4, 0.28, 0.22, "light", 0.2, ALL)
    horn(b, before(theme(t10, ALL, stretch=0.95), e10 - 0.1), 0.24)
    cut(b, e10)
    t11 = S(20)[0] + 0.05
    e11 = S(20)[1] - 0.06
    pads(b, t11, ["G", "D"], (e11 - t11) / 2, 0.13, 0.6)
    melody(b, "vibes", before(theme(t11, [1, 2], stretch=1.1), e11 - 0.1), 0.18, 0, "vibes")
    cut(b, e11)
    b.cues.append((t10, "mills: the band and horn for the mines and mills, the tune on vibes for the callback"))

    # ============ ENDING: the tune home on musicbox, a hush on 'light bulb', a lit-up button on 'Watts'
    t12 = S(21)[0] + 0.05
    stop = w("watts") - 0.05
    pads(b, t12, ["G", "A7"], (stop - t12) / 2, 0.14, 0.6)
    th = before(theme(t12 + 0.1, [7, 8], stretch=0.7), w("light") - 0.1)
    melody(b, "musicbox", th, 0.18, 0, "musicbox")
    cut(b, stop)
    d = min(T.DUR - 1.0, w("watts") - 0.02)
    b.add("pluck", I.pluck(F(69), 0.4, _r(), dur=0.3), d, 0.0)
    b.add("pluck", I.pluck(F(74), 0.55, _r(), dur=0.9), d + 0.25, 0.0)
    b.add("pad", I.pad([F(m) for m in [38, 62, 66, 69]], max(0.5, T.DUR - d - 0.5), 0.3, _r(), att=0.05), d + 0.25)
    sparkle(b, d + 0.25, (86, 90, 93, 98), 0.3)
    drum(b, d + 0.25, 38, 0.4)
    b.cues.append((t12, "ending: the tune home on musicbox, a two-note lit-up button on 'Watts'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
