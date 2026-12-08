# Original score for "Albert Didn't Brake" (30 December 1952: the number 78 bus jumps Tower Bridge as it opens),
# composed and synthesized here: our own brisk 8-bar tune in D major (112 bpm) that rolls along in steps and jumps a
# fifth at the end of each half, on horn, fife, vibes, pluck and oom-pah, following the picture: a pad and plucks under
# the hook with a glock rise on "opens" | the tune on horn over a light oom-pah while the bridge opens for a ship, a
# bell figure on "rings", a stop on "stops" | a brisk drive with fife for the bus in 1952, a wrong-note bend on "no" |
# a creeping tremolo climb while the road tilts and the gap opens, the band tightening, a timpani roll into "foot", a
# hit on "down" | a hopeful lift on "luckily", a fall on "unluckily" | vibes under the cards, glock on "further" |
# the jump: a rising roll and a big hit on "slams", silence, then a limping tuba | the tune back for "across" | a
# fanfare for the hero, a sag on "day off" | the tune golden at home, a button on "bridges".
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
M.Q = Q = 60 / 112         # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "G": dict(oom=(31, 38), pah=[59, 62, 67], hi=[62, 67, 71]),
    "A": dict(oom=(33, 40), pah=[61, 64, 69], hi=[64, 69, 73]),
    "A7": dict(oom=(33, 40), pah=[61, 67, 69], hi=[64, 67, 73]),
    "Bm": dict(oom=(35, 42), pah=[62, 66, 71], hi=[66, 71, 74]),
    "Em": dict(oom=(28, 35), pah=[59, 64, 67], hi=[64, 67, 71]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): stepping up D-E-F#-A and a hop to the high D in bar 1, rolling
# down in 2, a climb on Bm-G in 3 and a jump of a fifth to E in bar 4 (A7); bar 5 restarts higher, 6 turns on Em, 7
# runs up A7 and bar 8 lands on D with a low A pickup
THEME = [
    (1, 0, 1, 62), (1, 1, .5, 64), (1, 1.5, .5, 66), (1, 2, 1, 69), (1, 3, 1, 74),
    (2, 0, 1, 73), (2, 1, 1, 71), (2, 2, 2, 69),
    (3, 0, 1, 66), (3, 1, 1, 71), (3, 2, 1, 67), (3, 3, 1, 71),
    (4, 0, 1, 69), (4, 1, 1, 64), (4, 2, 2, 76),
    (5, 0, 1, 74), (5, 1, .5, 73), (5, 1.5, .5, 71), (5, 2, 1, 69), (5, 3, 1, 66),
    (6, 0, 1, 67), (6, 1, 1, 71), (6, 2, 2, 76),
    (7, 0, 1, 73), (7, 1, .5, 71), (7, 1.5, .5, 73), (7, 2, 1, 76), (7, 3, 1, 79),
    (8, 0, 3, 74), (8, 3, 1, 57),
]
CHB = {1: ["D"] * 4, 2: ["A", "A", "D", "D"], 3: ["Bm", "Bm", "G", "G"], 4: ["A7", "A7", "A7", "A7"],
       5: ["D", "D", "Bm", "Bm"], 6: ["Em", "Em", "G", "G"], 7: ["A7", "A7", "A7", "A7"], 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("bridge", T.FLASH, S(4)[1]), ("journey", S(5)[0], S(8)[1]), ("tilt", S(9)[0], S(15)[1]),
    ("explain", S(16)[0], S(19)[1]), ("jump", *S(20)), ("after", S(21)[0], S(22)[1]), ("hero", *S(23)), ("finale", S(24)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 57, 62, 66], "G": [31, 55, 59, 62], "A": [33, 57, 61, 64], "A7": [33, 55, 61, 64], "Bm": [35, 54, 59, 62],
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

    def chug(t0, t1, vel=0.24, pat=(50, 57, 54, 57)):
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

    # ============ HOOK: a pad and walking plucks, the first bar on musicbox, glock rise on 'opens', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["D"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, T.FLASH - 0.2, 0.18)
    melody(b, "musicbox", before(theme(t0, [1, 2]), w("opens") - 0.1), 0.3, 12, "musicbox", 0.1)
    sparkle(b, w("opens") - 0.04, (74, 78, 81, 86), 0.34)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a pad and walking plucks, the first bars on musicbox, a glock rise on 'opens', a roll into the flash"))

    # ============ BRIDGE: the tune on horn over a light oom-pah while the leaves rise for the ship; a bell figure on glock
    # on 'rings', a hit and stop on 'stops'; plucks under 'that's the plan' with a two-note button
    t1 = T.FLASH + 0.05
    e1 = w("stops") - 0.05
    band(b, t1, e1, 0.32, 0.22, "light", 0.2, ALL)
    horn(b, before(theme(t1, ALL), e1 - 0.1), 0.36)
    for k in range(4):
        b.add("glock", I.glock(F([86, 81][k % 2]), 0.38, _r()), w("rings") - 0.03 + k * Q / 2, 0.2)
    cut(b, e1 + 0.03)
    stab(b, e1 + 0.05, [38, 45, 50, 54, 57], 0.4)
    plucks(b, [(w("thats") - 0.03, Q, 69), (w("plan") - 0.03, Q * 1.5, 74)], 0.32)
    b.cues.append((t1, "bridge: the tune on horn over a light oom-pah as the bridge opens for the ship; a bell figure on glock on 'rings', a stab on 'stops'; a two-pluck button on 'that's the plan'"))

    # ============ JOURNEY 1952: a brisk drive with the tune on fife, chugging plucks; a wrong-note bend on 'no bell'
    t2 = S(5)[0] + 0.05
    e2 = w("no") - 0.06
    band(b, t2, e2, 0.34, 0.24, "drive", 0.22, [1, 2, 3, 4, 5, 6, 7, 8])
    melody(b, "fife", before(theme(t2, ALL), e2 - 0.1), 0.28, 12, "fife", 0.1)
    chug(t2, e2, 0.16)
    cut(b, e2 + 0.03)
    bent(b, w("no") - 0.03, 69, 1.0, -120, 0.3, 0.34)
    b.cues.append((t2, "journey: a brisk drive with the tune on fife and chugging plucks for the number 78; a horn note bending flat on 'no bell'"))

    # ============ TILT: a creeping tremolo climb over minor pads while the road tilts and the gap widens; low drum on
    # 'tilt', a stab on 'steeper', silence on 'decides', a timpani roll into 'foot', a hit on 'down'; a hopeful lift on
    # 'luckily', a falling stab on 'unluckily', a low held pad over the open air
    t3 = S(9)[0] + 0.05
    e3 = w("albert2") - 0.08
    pads(b, t3, ["Bm", "G", "Em", "A7"], (e3 - t3) / 4, 0.22, 0.6)
    climb(t3, e3, 47, 0.2)
    drum(b, w("tilt") - 0.02, 35, 0.45)
    stab(b, w("steeper") - 0.03, [35, 42, 47, 50, 54], 0.36)
    cut(b, e3 + 0.03)
    pads(b, w("decides") - 0.05, ["A7"], w("so") - w("decides"), 0.16, 0.4)
    roll(b, w("foot") - 0.7, w("foot") - 0.03, 0.1, 0.45, accent=0.6)
    stab(b, w("down") - 0.03, [38, 45, 50, 57, 62], 0.46)
    drum(b, w("down") - 0.03, 38, 0.55)
    t4 = w("luckily") - 0.04
    plucks(b, [(t4 + k * Q / 2, Q / 2, [62, 66, 69, 74][k % 4]) for k in range(int((w("unluckily") - t4) / (Q / 2)))], 0.24)
    sparkle(b, w("far") - 0.04, (78, 81, 86), 0.3)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [35, 42, 47, 50], 0.4, fall=3.0)
    pads(b, w("gap2") - 0.05, ["Em"], S(15)[1] - w("gap2"), 0.2, 0.5)
    cut(b, S(15)[1] - 0.04)
    b.cues.append((t3, "tilt: a creeping tremolo climb over minor pads as the road tilts and the gap widens, a drum on 'tilt', a stab on 'steeper'; quiet on 'decides', a timpani roll into 'foot' and a hit on 'down'; hopeful plucks on 'luckily', a falling stab on 'unluckily', a held pad over the open air"))

    # ============ EXPLAIN: the tune on vibes over soft pads and a pluck under the cards; glock on 'further' twice
    t5 = S(16)[0] + 0.1
    e5 = S(19)[1] - 0.1
    melody(b, "vibes", before(theme(t5, ALL + ALL, stretch=1.1), e5), 0.22, 0, "vibes")
    pads(b, t5, ["D", "A", "Bm", "G", "D", "Em", "A7", "D"], (e5 - t5) / 8, 0.2, 0.8)
    chug(t5, e5, 0.12, (50, 57))
    for key in ("further", "further2"):
        sparkle(b, w(key) - 0.05, (78, 81, 86, 90), 0.3)
    cut(b, e5 + 0.06)
    b.cues.append((t5, "explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'further' twice"))

    # ============ JUMP: a rising roll and a climb from 'leaps', a big hit and cymbal on 'slams', then silence
    t6 = S(20)[0] + 0.05
    climb(t6, w("slams") - 0.05, 50, 0.24, 2)
    roll(b, w("leaps") - 0.1, w("slams") - 0.04, 0.2, 0.55, accent=0.7)
    cut(b, w("slams") - 0.03)
    stab(b, w("slams") - 0.02, [38, 45, 50, 57, 62, 66], 0.52)
    b.add("cymbal", I.cymbal(0.3, _r()), w("slams") - 0.02)
    drum(b, w("slams") - 0.02, 38, 0.65)
    b.cues.append((t6, "jump: a climbing tremolo and a rising roll from 'leaps', a big hit with cymbal and timpani on 'slams'"))

    # ============ AFTER: a limping tuba and a sag on 'leg' and 'wrecked'; the tune back on horn for 'everyone across'
    t7 = S(21)[0] + 0.3
    for k in range(int((w("but") - t7) / (Q * 1.5))):
        b.add("tuba", I.brass(F([38, 33][k % 2]), 0.4, 0.3, _r(), "tuba", scoop=-12), t7 + k * Q * 1.5, -0.1)
    bent(b, w("leg") - 0.04, 66, 0.8, -100, 0.3, 0.3)
    bent(b, w("wrecked") - 0.04, 62, 0.8, -150, 0.3, 0.3)
    cut(b, w("but") - 0.05)
    t8 = w("but") - 0.03
    e8 = S(22)[1] - 0.05
    band(b, t8, e8 + 0.3, 0.34, 0.24, "light", 0.2, [5, 6, 7, 8])
    horn(b, before(theme(t8, [5, 6, 7, 8]), e8 - 0.1), 0.4)
    cut(b, e8 + 0.03)
    b.cues.append((t7, "after: a limping tuba, horn notes sagging on 'leg' and 'wrecked'; the tune back on horn over a light oom-pah for 'everyone made it across'"))

    # ============ HERO: a short fanfare on 'hero', glock on 'reward'; a sag into 'day off'
    t9 = S(23)[0] + 0.05
    e9 = S(23)[1] - 0.05
    band(b, t9, e9, 0.36, 0.26, "drive", 0.22, [1, 2])
    horn(b, [(w("hero") - 0.03, Q * 0.5, 69), (w("hero") - 0.03 + Q * 0.5, Q * 0.5, 74), (w("hero") - 0.03 + Q, Q * 2, 78)], 0.46)
    b.add("cymbal", I.cymbal(0.22, _r()), w("hero") - 0.03)
    sparkle(b, w("reward") - 0.05, (78, 81, 86, 90), 0.38)
    cut(b, e9)
    bent(b, w("day") - 0.04, 74, 0.9, -100, 0.4, 0.32)
    b.cues.append((t9, "hero: a light drive with a three-note horn fanfare and cymbal on 'hero', glock on 'reward'; a horn sag on 'day off'"))

    # ============ FINALE: bars 5-8 golden on horn and fife over a light oom-pah at home; a stab and cymbal on 'bridges',
    # a two-note button
    t10 = w("presumably") - 0.05
    stop = w("bridges") - 0.06
    band(b, t10, stop, 0.34, 0.24, "light", 0.2, [5, 6, 7, 8])
    th = before(theme(t10, [5, 6, 7, 8]), stop - 0.2)
    horn(b, th, 0.38); melody(b, "fife", th, 0.22, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop + 0.02, [38, 45, 50, 54, 62], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop + 0.02)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(57), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(62), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["D"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 38, 0.4)
    b.cues.append((t10, "finale: bars 5-8 on horn and fife over a light oom-pah at home; a stab and cymbal on 'bridges', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
