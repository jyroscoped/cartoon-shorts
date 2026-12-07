# Original score for "Is It a Boat or a Plane?" (1955-59: Christopher Cockerell's hovercraft), composed and synthesized
# here: our own breezy 8-bar tune in D major (116 bpm) that climbs like a lifting hull, on horn, fife, musicbox, vibes,
# pluck and oom-pah, following the picture: slow rowing plucks in the hook and a sagging stab on "wrong" | a light
# oom-pah on fife past the boatyard, a falling tuba pair on "barely" | a horn note dragging flat on "drags" | the tune
# on musicbox as he wonders, glock on "floated" | tiptoe plucks in the kitchen, glock on "cat", rising vibes as he
# blows, timpani and a stab on "sinks", glock on "but" | soft horn for the balsa model | a fanfare for the Navy, fife
# for the Air Force, a yawning tuba for the Army | a drum and stab on "secret" | musicbox and glock on "safe", a
# sagging stab on "locked" | vibes under the cards, glock on "wall", "lifts" and "puck" | the tune full from "full",
# a stab on "built" | the tune driving across the Channel, glock on "Dover" | vibes for Bleriot | a button on "sea".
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
M.Q = Q = 60 / 116          # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "G": dict(oom=(31, 38), pah=[59, 62, 67], hi=[62, 67, 71]),
    "A": dict(oom=(33, 40), pah=[61, 64, 69], hi=[64, 69, 73]),
    "A7": dict(oom=(33, 40), pah=[61, 64, 67], hi=[64, 67, 73]),
    "Bm": dict(oom=(35, 42), pah=[59, 62, 66], hi=[62, 66, 71]),
    "Em": dict(oom=(28, 35), pah=[59, 64, 67], hi=[64, 67, 71]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): a climb up the D chord to the octave that hangs in the air, a
# step down through G and A, the same climb on A7, home in bar 4; a lift to the high E in bar 5, a glide down in 6,
# Em-A7 in 7 and home with a leap in bar 8
THEME = [
    (1, 0, .5, 62), (1, .5, .5, 66), (1, 1, 1, 69), (1, 2, 1.5, 74), (1, 3.5, .5, 73),
    (2, 0, 1, 71), (2, 1, .5, 69), (2, 1.5, .5, 67), (2, 2, 1, 66), (2, 3, 1, 64),
    (3, 0, .5, 61), (3, .5, .5, 64), (3, 1, 1, 69), (3, 2, 1.5, 73), (3, 3.5, .5, 71),
    (4, 0, 1, 69), (4, 1, 1, 66), (4, 2, 2, 62),
    (5, 0, .5, 67), (5, .5, .5, 71), (5, 1, 1, 74), (5, 2, 1, 76), (5, 3, 1, 74),
    (6, 0, .75, 74), (6, .75, .25, 73), (6, 1, 1, 71), (6, 2, 2, 69),
    (7, 0, .5, 67), (7, .5, .5, 69), (7, 1, .5, 71), (7, 1.5, .5, 67), (7, 2, 1, 64), (7, 3, 1, 61),
    (8, 0, 2, 62), (8, 2, 1, 69), (8, 3, 1, 74),
]
CHB = {1: ["D"] * 4, 2: ["G", "G", "A", "A"], 3: ["A7"] * 4, 4: ["D"] * 4,
       5: ["G", "G", "Em", "Em"], 6: ["D", "D", "A", "A"], 7: ["Em", "Em", "A7", "A7"], 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("river", T.FLASH, S(4)[1]), ("kitchen", S(5)[0], S(7)[1]), ("ministry", S(8)[0], S(12)[1]),
    ("explain", S(13)[0], S(17)[1]), ("built", *S(18)), ("crossing", S(19)[0], S(21)[1]), ("finale", S(22)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 54, 57, 62], "G": [31, 55, 59, 62], "A": [33, 52, 57, 61], "A7": [33, 55, 61, 64], "Bm": [35, 54, 59, 62],
      "Em": [28, 55, 59, 64]}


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

    def tuba2(t, m1, m2, vel=0.4, gap=0.28):
        b.add("tuba", I.brass(F(m1), 0.3, vel, _r(), "tuba", scoop=-10), t - 0.04, -0.1)
        b.add("tuba", I.brass(F(m2), 0.5, vel, _r(), "tuba", scoop=-10), t + gap, -0.1)

    # ============ HOOK: slow rowing plucks, the climb on horn, a sagging stab on 'wrong'
    t0 = 0.05
    k = 0
    while t0 + k * Q < T.FLASH - 0.5:
        b.add("pluck", I.pluck(F([50, 57, 54, 57][k % 4]), 0.24, _r(), dur=0.5), t0 + k * Q, 0.2 * np.sin(k))
        k += 1
    pads(b, t0, ["D"], T.FLASH - t0, 0.18, 0.3)
    horn(b, before(theme(t0, [1, 2]), w("wrong") - 0.15), 0.42)
    stab(b, w("wrong") - 0.04, [38, 45, 50, 53], 0.4, fall=3.0)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: slow rowing plucks over a pad, the climbing tune on horn, a sagging stab on 'wrong', a roll into the flash"))

    # ============ RIVER: a light oom-pah with the tune on fife; a tuba pair down on 'barely'; a horn note dragging flat on
    # 'drags'; the tune on musicbox as he wonders, glock on 'floated'
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.08
    band(b, t1, e1, 0.34, 0.24, "light", 0.22, [1, 2, 3, 4])
    melody(b, "fife", before(theme(t1, [1, 2, 3, 4]), w("barely") - 0.1), 0.32, 12, "fife", 0.1)
    tuba2(w("barely"), 45, 38)
    cut(b, e1 + 0.04)
    t2 = S(3)[0] + 0.05
    pads(b, t2, ["Bm", "Em"], (S(3)[1] - t2) / 2, 0.2, 0.6)
    plucks(b, [(t2 + k * Q, Q, [47, 54][k % 2]) for k in range(int((S(3)[1] - t2) / Q))], 0.2)
    bent(b, w("drags") - 0.04, 66, 1.2, -120, 0.3, 0.36)
    cut(b, S(3)[1] - 0.04)
    t3 = S(4)[0] + 0.05
    melody(b, "musicbox", before(theme(t3, [1, 2], stretch=1.1), S(4)[1] - 0.1), 0.3, 12, "musicbox", 0.1)
    pads(b, t3, ["D", "G"], (S(4)[1] - t3) / 2, 0.2, 0.6)
    sparkle(b, w("floated") - 0.05, (86, 90, 93, 98), 0.34)
    cut(b, S(4)[1] - 0.04)
    b.cues.append((t1, "river: a light oom-pah with the tune on fife, a falling tuba pair on 'barely'; minor pads and a horn note sliding flat on 'drags'; musicbox as he wonders, glock on 'floated'"))

    # ============ KITCHEN: tiptoe plucks, glock on 'cat'; rising vibes as he blows; timpani + stab on 'sinks', glock on 'but'
    t4 = S(5)[0] + 0.05
    plucks(b, [(t4 + k * Q / 2, Q / 2, [62, 66, 69, 66, 64, 67, 71, 67][k % 8]) for k in range(int((S(5)[1] - t4) / (Q / 2)) - 1)], 0.2)
    pads(b, t4, ["D", "A7"], (S(5)[1] - t4) / 2, 0.16, 0.6)
    sparkle(b, w("cat") - 0.05, (86, 90, 93), 0.32)
    t5 = S(6)[0] + 0.05
    melody(b, "vibes", [(w("blows") - 0.04 + k * 0.22, 0.3, m) for k, m in enumerate([62, 66, 69, 74, 78])], 0.24, 0, "vibes")
    pads(b, t5, ["A7"], S(7)[1] - t5, 0.18, 0.5)
    drum(b, w("sinks") - 0.03, 38, 0.6)
    stab(b, w("sinks") - 0.03, [38, 45, 50, 54, 57], 0.42)
    sparkle(b, w("but") - 0.05, (86, 90, 93, 98), 0.38)
    cut(b, S(7)[1] - 0.04)
    b.cues.append((t4, "kitchen: tiptoe plucks, glock on 'cat', a rising vibes run as he blows, timpani and a stab on 'sinks', glock on 'but'"))

    # ============ MINISTRY: soft horn for the model, glock on 'patent'; a fanfare for the Navy, fife for the Air Force, a
    # yawning tuba for the Army; drum + stab on 'secret'; musicbox and glock on 'safe'; a sagging stab on 'locked'
    t6 = S(8)[0] + 0.05
    horn(b, before(theme(t6, [5, 6], stretch=1.1), w("shows") - 0.1), 0.38, 0, 0.0, "soft")
    sparkle(b, w("patent") - 0.05, (86, 90, 93, 98), 0.32)
    pads(b, w("shows") - 0.1, ["Bm", "G", "A"], (S(9)[1] - w("shows")) / 3, 0.18, 0.5)
    for k, m in enumerate([62, 69, 74]):
        b.add("horn", I.brass(F(m), 0.25 if k < 2 else 0.6, 0.42, _r(), "horn", scoop=-8), w("navy") - 0.04 + k * 0.16, -0.15)
    melody(b, "fife", [(w("air3") - 0.04 + k * 0.13, 0.15, m) for k, m in enumerate([74, 78, 81, 86])], 0.3, 0, "fife", 0.15)
    bent(b, w("interested") - 0.08, 45, 1.2, -200, 0.25, 0.32)
    cut(b, S(9)[1] - 0.04)
    drum(b, w("secret") - 0.03, 38, 0.65)
    stab(b, w("secret") - 0.03, [38, 44, 50, 53], 0.44)
    t7 = S(11)[0] + 0.05
    melody(b, "musicbox", before(theme(t7, [5], stretch=1.0), S(11)[1] - 0.1), 0.26, 12, "musicbox", 0.1)
    sparkle(b, w("safe") - 0.05, (86, 90, 93, 98), 0.34)
    pads(b, t7, ["D"], S(11)[1] - t7, 0.16, 0.4)
    cut(b, S(11)[1] - 0.04)
    stab(b, w("locked") - 0.04, [38, 45, 48, 53], 0.38, fall=3.0)
    tuba2(w("drawer"), 38, 33, 0.34)
    cut(b, S(12)[1] - 0.04)
    b.cues.append((t6, "ministry: soft horn for the model, a three-note fanfare for the Navy, a fife flourish for the Air Force, a yawning tuba for the Army, drum and stab on 'secret', musicbox and glock on 'safe', a sagging stab on 'locked'"))

    # ============ EXPLAIN: the tune slow on vibes over pads and a quarter-note pluck; glock on 'wall', 'lifts', 'puck'
    t8 = S(13)[0] + 0.1
    e8 = S(17)[1] - 0.1
    melody(b, "vibes", before(theme(t8, ALL + ALL, stretch=1.25), e8), 0.24, 0, "vibes")
    pads(b, t8, ["D", "G", "D", "A7", "Bm", "G", "A7", "D", "G", "A"], (e8 - t8) / 10, 0.2, 0.8)
    k = 0
    while t8 + k * Q < e8:
        b.add("pluck", I.pluck(F([50, 57][k % 2]), 0.16, _r(), dur=0.3), t8 + k * Q, 0.2 * np.sin(k))
        k += 1
    for key in ("wall", "lifts", "puck"):
        sparkle(b, w(key) - 0.05, (86, 90, 93, 98), 0.32)
    cut(b, e8 + 0.06)
    b.cues.append((t8, "explain: the tune slow on vibes over soft pads and a quarter-note pluck under the cards, glock on 'wall', 'lifts' and 'puck'"))

    # ============ BUILT: musicbox in the office, glock on 'lifted'; the tune full from 'full', a stab on 'built'
    t9 = S(18)[0] + 0.05
    melody(b, "musicbox", before(theme(t9, [1], stretch=1.0), w("full") - 0.15), 0.26, 12, "musicbox", 0.1)
    sparkle(b, w("lifted") - 0.05, (86, 90, 93, 98), 0.36)
    tf = w("full") - 0.05
    band(b, tf, S(18)[1] - 0.05, 0.4, 0.3, "drive", 0.26, [5, 6])
    horn(b, before(theme(tf, [5, 6]), S(18)[1] - 0.1), 0.44)
    stab(b, w("built") - 0.03, [38, 45, 50, 54, 57], 0.36)
    cut(b, S(18)[1] - 0.04)
    b.cues.append((t9, "built: musicbox in the office, glock on 'lifted'; the tune full on horn over a driving oom-pah from 'full', a stab on 'built'"))

    # ============ CROSSING: the tune driving on horn and fife; glock on 'Dover'; vibes for Bleriot
    t10 = S(19)[0] + 0.05
    e10 = S(20)[1] - 0.08
    band(b, t10, e10, 0.44, 0.32, "drive", 0.3)
    th = before(theme(t10, ALL + [1, 2, 3, 4]), e10 - 0.1)
    horn(b, th, 0.46)
    melody(b, "fife", [e for e in th if e[0] > w("july")], 0.26, 12, "fife", -0.1)
    sparkle(b, w("dover") - 0.05, (86, 90, 93, 98), 0.38)
    b.add("cymbal", I.cymbal(0.22, _r()), w("dover") - 0.03)
    cut(b, e10 + 0.04)
    t11 = S(21)[0] + 0.05
    melody(b, "vibes", before(theme(t11, [5, 6], stretch=1.1), S(21)[1] - 0.1), 0.26, 0, "vibes")
    pads(b, t11, ["G", "D"], (S(21)[1] - t11) / 2, 0.2, 0.6)
    sparkle(b, w("bleriot") - 0.05, (86, 90, 93), 0.3)
    cut(b, S(21)[1] - 0.04)
    b.cues.append((t10, "crossing: the tune full on horn over a driving oom-pah, fife from 'July', glock and cymbal on 'Dover'; vibes for Bleriot"))

    # ============ FINALE: bars 5-8 golden on horn; a two-note button on 'sea'
    t12 = S(22)[0] + 0.1
    stop = w("sea") - 0.06
    band(b, t12, stop, 0.38, 0.28, "light", 0.24, [5, 6, 7, 8])
    th = before(theme(t12, [5, 6, 7, 8]), stop - 0.2)
    horn(b, th, 0.42); melody(b, "fife", th, 0.24, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop + 0.02, [38, 45, 50, 54, 62], 0.5)
    b.add("cymbal", I.cymbal(0.28, _r()), stop + 0.02)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(69), 0.42, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(74), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["D"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 38, 0.4)
    b.cues.append((t12, "finale: bars 5-8 on horn and fife over a light oom-pah at golden hour; a stab and cymbal on 'sea', a two-note button"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
