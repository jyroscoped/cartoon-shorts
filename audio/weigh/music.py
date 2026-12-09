# Original score for "How Heavy Is the Earth?" (shy Henry Cavendish weighing the Earth with a torsion balance in a
# sealed room, 1797-98), composed and synthesized here: our own tiptoeing 8-bar tune in G major (104 bpm) that creeps up
# G-B-D-B to the high G and back over G, steps down E-D-C over C, climbs D-F#-A over D7, sighs B-D-G over Em; then leaps
# to the high B over G, falls A-E-C-E over Am, F#-D-C-F# over D7 and lands home on G; on pluck, musicbox, fife, vibes,
# horn, following the picture: a pad and a timpani thud as the planet lands on the scale | the tune on pizzicato plucks
# for the shy man at his door and his notes, musicbox and glock coins in the study, a creeping climb as the housekeeper
# comes, a stab and a scurry up the stairs | the tune on fife in the garden, a sinking horn for Michell | a delicate
# musicbox for the small balls, a timpani and stab for the huge ones, a falling stab on 'unluckily' | soft pads under
# the cards, near-silence for 'perfectly still', a climb into 'twisted' | a tremolo for the draught, a stab on 'walking',
# the tune on vibes at the telescope | the band and horn building to the answer | the tune home and a two-note button.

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
    "C": dict(oom=(36, 43), pah=[64, 67, 72], hi=[67, 72, 76]),
    "D7": dict(oom=(38, 45), pah=[60, 62, 66], hi=[66, 69, 72]),
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
    "Am": dict(oom=(45, 52), pah=[64, 69, 72], hi=[69, 72, 76]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: bar 1 creeps up G-B-D-B to the high G and back to D, 2 steps E-D-C down over C, 3 climbs D-F#-A over D7,
# 4 sighs B-D-G over Em; bar 5 leaps G-B-D-G to the high B, 6 falls A-E-C-E over Am, 7 F#-D-C-F# over D7, 8 lands on G
THEME = [
    (1, 0, .5, 67), (1, .5, .5, 71), (1, 1, .5, 74), (1, 1.5, .5, 71), (1, 2, 1, 79), (1, 3, 1, 74),
    (2, 0, 1, 76), (2, 1, .5, 74), (2, 1.5, .5, 72), (2, 2, 2, 72),
    (3, 0, .5, 74), (3, .5, .5, 78), (3, 1, 1, 81), (3, 2, 1, 78), (3, 3, 1, 74),
    (4, 0, 1.5, 71), (4, 1.5, .5, 74), (4, 2, 2, 67),
    (5, 0, .5, 67), (5, .5, .5, 71), (5, 1, .5, 74), (5, 1.5, .5, 79), (5, 2, 2, 83),
    (6, 0, 1, 81), (6, 1, 1, 76), (6, 2, 1, 72), (6, 3, 1, 76),
    (7, 0, 1.5, 78), (7, 1.5, .5, 74), (7, 2, 1, 72), (7, 3, 1, 78),
    (8, 0, 3, 79), (8, 3, 1, 62),
]
CHB = {1: ["G"] * 4, 2: ["C"] * 4, 3: ["D7"] * 4, 4: ["Em"] * 4, 5: ["G"] * 4, 6: ["Am"] * 4, 7: ["D7"] * 4, 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("house", T.FLASH, S(5)[1]), ("garden", S(6)[0], S(7)[1]), ("balance", S(8)[0], S(11)[1]),
    ("science", S(12)[0], S(15)[1]), ("sealed", S(16)[0], S(18)[1]), ("answer", S(19)[0], S(19)[1]), ("ending", S(20)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 59, 62, 67], "C": [48, 60, 64, 67], "D7": [38, 60, 62, 66], "Em": [40, 59, 64, 67], "Am": [45, 60, 64, 69]}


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

    # ============ HOOK: a low pad, a timpani thud as the planet lands on the scale, glock on the beam, a roll into the flash
    t0 = 0.05
    pads(b, t0, ["Em"], T.FLASH - t0, 0.16, 0.2)
    drum(b, w("planet") - 0.03, 40, 0.75)
    stab(b, w("planet") - 0.03, [40, 47, 52, 55], 0.3)
    sparkle(b, w("planet") + 0.25, (83, 86, 91), 0.22)
    roll(b, T.FLASH - 0.4, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a low pad, a timpani thud and stab as the planet lands on the scale, glock, a roll into the flash"))

    # ============ HOUSE: the tune on pizzicato plucks for the shy man at his door; musicbox and glock coins in the study;
    # tiptoe plucks for the notes; a creeping climb as the housekeeper comes, a stab + cymbal, a scurry up the stairs
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.06
    plucks(b, before(theme(t1, [1], stretch=0.7), e1 - 0.1), 0.3)
    bent(b, w("shyest") - 0.03, 74, 0.5, -200, 0.4, 0.22)
    cut(b, e1)
    t2 = S(3)[0] + 0.05
    e2 = S(3)[1] - 0.06
    melody(b, "musicbox", before(theme(t2, [1, 2, 3, 4]), e2 - 0.1), 0.24, 0, "musicbox", 0.1)
    pads(b, t2, ["G", "C", "D7"], (e2 - t2) / 3, 0.12, 0.6)
    sparkle(b, w("richest") - 0.04, (86, 91, 95, 98), 0.32)
    cut(b, e2)
    t3 = S(4)[0] + 0.05
    e3 = w("dodge") - 0.06
    plucks(b, before(theme(t3, [5, 6, 7, 8], stretch=0.8), e3 - 0.1), 0.24)
    plucks(b, before(theme(t3, [5, 6, 7, 8], -12, stretch=0.8), e3 - 0.1), 0.12)
    sparkle(b, w("notes") - 0.04, (79, 83, 86), 0.24)
    cut(b, e3)
    climb(w("dodge") + 0.02, w("housekeeper") - 0.08, 47, 0.17, 1, 3)
    stab(b, w("housekeeper") - 0.03, [40, 47, 52, 55, 59], 0.42)
    b.add("cymbal", I.cymbal(0.22, _r()), w("housekeeper") - 0.03)
    plucks(b, [(w("housekeeper") + 0.2 + k * Q / 4, Q / 4, 67 + k) for k in range(12)], 0.2)
    cut(b, S(5)[1] - 0.06)
    b.cues.append((t1, "house: pizzicato tune at the door with a wilting horn on 'shyest', musicbox and glock coins in the study, tiptoe plucks for the notes, a climb as the housekeeper comes, stab + cymbal, a scurry up the stairs"))

    # ============ GARDEN: the tune on fife over a light oom-pah in the garden, glock on 'Earth'; Michell: soft Em/Am pads,
    # a sinking horn on 'never'
    t4 = S(6)[0] + 0.05
    e4 = S(6)[1] - 0.06
    band(b, t4, e4 + 0.4, 0.26, 0.18, "light", 0.16, [1, 2, 3, 4])
    melody(b, "fife", before(theme(t4, [1, 2, 3, 4]), e4 - 0.1), 0.2, 0, "fife", -0.1)
    sparkle(b, w("earth") - 0.04, (79, 83, 86, 91), 0.3)
    cut(b, e4)
    t5 = S(7)[0] + 0.08
    e5 = S(7)[1] - 0.06
    pads(b, t5, ["Em", "Am", "D7"], (e5 - t5) / 3, 0.15, 0.6)
    plucks(b, [(t5 + k * Q, Q, [64, 67, 71, 67][k % 4]) for k in range(int((w("never") - t5) / Q))], 0.16)
    bent(b, w("never") - 0.03, 71, 1.0, -300, 0.35, 0.28)
    cut(b, e5)
    b.cues.append((t4, "garden: the tune on fife over a light oom-pah, glock on 'Earth'; Michell: Em/Am pads, a sinking horn on 'never'"))

    # ============ BALANCE: a delicate musicbox for the small balls; a timpani + stab as the huge ones swing in; plucks under
    # the pull card, glock on 'lead balls'; a falling stab on 'unluckily', a deflating horn on 'weaker'
    t6 = S(8)[0] + 0.05
    e6 = S(8)[1] - 0.06
    melody(b, "musicbox", before(theme(t6, [5, 6], stretch=0.9), e6 - 0.1), 0.2, 12, "musicbox", 0.1)
    cut(b, e6)
    t7 = S(9)[0] + 0.05
    pads(b, t7, ["Em", "C"], (w("huge") - t7) / 2, 0.14, 0.4)
    drum(b, w("huge") - 0.03, 38, 0.8)
    stab(b, w("huge") - 0.03, [38, 45, 50, 54, 57], 0.4)
    drum(b, w("men") - 0.03, 43, 0.5)
    pads(b, w("huge") + 0.4, ["D7", "G"], (S(9)[1] - w("huge") - 0.5) / 2, 0.13, 0.6)
    cut(b, S(9)[1] - 0.06)
    t8 = S(10)[0] + 0.05
    e8 = S(10)[1] - 0.06
    plucks(b, before(theme(t8, [1, 2], stretch=0.75), e8 - 0.1), 0.22)
    pads(b, t8, ["G", "C"], (e8 - t8) / 2, 0.12, 0.6)
    sparkle(b, w("balls3") - 0.04, (79, 83, 86), 0.26)
    cut(b, e8)
    stab(b, w("unluckily") - 0.03, [45, 52, 57, 60], 0.32, fall=3.0)
    pads(b, w("unluckily") + 0.4, ["Am", "Em"], (S(11)[1] - w("unluckily") - 0.5) / 2, 0.13, 0.6)
    bent(b, w("weaker") - 0.03, 67, 0.9, -500, 0.25, 0.3)
    cut(b, S(11)[1] - 0.06)
    b.cues.append((t6, "balance: a delicate musicbox for the small balls, timpani + stab as the huge ones swing in, plucks under the pull card, a falling stab on 'unluckily', a deflating horn on 'weaker'"))

    # ============ SCIENCE: soft pads and plucks under the tug card, glock on 'phone'; near-silence for 'perfectly still';
    # a climb into 'twisted' with glock on 'hair'; plucks under the compare card, a stab on 'Earth'
    t9 = S(12)[0] + 0.08
    e9 = S(12)[1] - 0.06
    pads(b, t9, ["G", "C", "Em", "D7"], (e9 - t9) / 4, 0.14, 0.6)
    plucks(b, [(t9 + k * Q, Q, [67, 71, 74, 71][k % 4]) for k in range(int((e9 - t9) / Q))], 0.16)
    sparkle(b, w("phone") - 0.04, (86, 91, 95), 0.26)
    cut(b, e9)
    t10 = S(13)[0] + 0.05
    pads(b, t10, ["Em"], w("unless") - t10, 0.11, 0.8)
    b.add("vibes", I.vibes(F(83), 0.18, _r()), w("still") - 0.03, 0.1)
    cut(b, S(13)[1] - 0.06)
    climb(S(14)[0] + 0.05, w("twisted") - 0.08, 50, 0.15, 1, 3)
    stab(b, w("twisted") - 0.03, [43, 50, 55, 59], 0.3)
    sparkle(b, w("hair") - 0.04, (91, 95, 98), 0.24)
    cut(b, S(14)[1] - 0.06)
    t11 = S(15)[0] + 0.08
    e11 = S(15)[1] - 0.06
    plucks(b, before(theme(t11, [1, 2, 3, 4], stretch=0.85), w("compare") - 0.1), 0.2)
    pads(b, t11, ["G", "C", "D7", "G"], (e11 - t11) / 4, 0.13, 0.6)
    climb(w("compare") + 0.05, w("earth3") - 0.08, 43, 0.13, 1, 4)
    stab(b, w("earth3") - 0.03, [43, 50, 55, 59, 62], 0.34)
    sparkle(b, w("earth3") - 0.03, (79, 83, 86, 91), 0.26)
    cut(b, e11)
    b.cues.append((t9, "science: pads and plucks under the tug card, near-silence for 'still', a climb into 'twisted', plucks and a climb to a stab on 'Earth'"))

    # ============ SEALED: a tremolo for the draught, a stab on 'walking'; the tune on vibes at the telescope, a horn swell
    # and glock on 'dream'
    t12 = S(16)[0] + 0.05
    climb(t12, w("walking") - 0.08, 52, 0.14, 1, 2)
    stab(b, w("walking") - 0.03, [40, 47, 52, 55], 0.38, fall=2.0)
    b.add("cymbal", I.cymbal(0.2, _r()), w("walking") - 0.03)
    cut(b, S(16)[1] - 0.06)
    t13 = S(17)[0] + 0.05
    e13 = S(18)[1] - 0.06
    melody(b, "vibes", before(theme(t13, [1, 2, 3, 4], stretch=0.85), w("dream") - 0.1), 0.24, 0, "vibes")
    pads(b, t13, ["G", "C", "D7"], (w("dream") - t13) / 3, 0.13, 0.6)
    horn(b, [(w("dream") - 0.03, 1.4, 79)], 0.32)
    sparkle(b, w("dream") - 0.04, (83, 86, 91, 95), 0.3)
    pads(b, w("dream"), ["G"], e13 - w("dream"), 0.14, 0.3)
    cut(b, e13)
    b.cues.append((t12, "sealed: a tremolo for the draught, a falling stab on 'walking'; the tune on vibes at the telescope, a horn and glock on 'dream'"))

    # ============ ANSWER: the band and the tune on horn building to the answer, a stab on 'water', glock on 'value'
    t14 = S(19)[0] + 0.05
    e14 = S(19)[1] - 0.06
    band(b, t14, e14 + 0.4, 0.3, 0.2, "light", 0.2, [5, 6, 7, 8])
    horn(b, before(theme(t14, [5, 6, 7, 8]), w("water") - 0.1), 0.28)
    stab(b, w("water") - 0.03, [43, 50, 55, 59, 62], 0.36)
    sparkle(b, w("value") - 0.04, (79, 83, 86, 91), 0.3)
    cut(b, e14)
    b.cues.append((t14, "answer: the band and the tune on horn, a stab on 'water', glock on 'value'"))

    # ============ ENDING: the tune home on horn and fife, a tiptoe for 'without ever setting foot', a two-note button
    t15 = S(20)[0] + 0.05
    stop = w("without") - 0.05
    band(b, t15, stop, 0.26, 0.18, "light", 0.15, [5, 6, 7, 8])
    th = before(theme(t15, [5, 6, 7, 8], stretch=0.7), stop - 0.1)
    horn(b, th, 0.28)
    melody(b, "fife", th, 0.16, 0, "fife", -0.1)
    cut(b, stop)
    plucks(b, [(w("without") + k * Q / 2, Q / 2, [67, 71, 74, 71][k % 4]) for k in range(int((w("room2") - 0.1 - w("without")) / (Q / 2)))], 0.2)
    d = min(T.DUR - 1.0, w("room2") + 0.25)
    b.add("pluck", I.pluck(F(62), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(67), 0.55, _r(), dur=0.9), d + 0.12, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["G"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.12)
    drum(b, d + 0.12, 43, 0.4)
    b.cues.append((t15, "ending: the tune home on horn and fife, tiptoe plucks for 'without ever setting foot', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
