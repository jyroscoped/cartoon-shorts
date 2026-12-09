# Original score for "A Wagon Gone With the Wind" (Simon Stevin's sailing wagon racing up the Dutch beach, about 1600),
# composed and synthesized here: our own bright 8-bar sailing tune in D major (120 bpm) that runs up the D arpeggio to
# the high A and back, steps down G-F#-E-D over G, swings C#-E-G over A7, settles on D; then leaps to the high D over D,
# falls B-G-E-G over Em, E-C#-A over A7 and lands home on D. Following the picture: the full band and horn racing the
# horse in the hook | plucks for Stevin, musicbox in the study, glock on the idea card | fife over a light oom-pah on
# the coast and boarding | a creaking climb as the sails fill, the band at full sail past the horses, a falling stab
# on 'unluckily' and a tremolo to 'stop' | pads and plucks under the science cards with a climb to 'pushes' | the band
# and fife up the coast to Petten, a horn on 'famous' | a wilting horn when it is lost, musicbox for the model | the
# tune home on horn and fife as the wagon rolls off on its own, a two-note button on 'downwind'.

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
M.Q = Q = 60 / 120        # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "G": dict(oom=(43, 50), pah=[62, 67, 71], hi=[67, 71, 74]),
    "A7": dict(oom=(45, 52), pah=[61, 64, 67], hi=[67, 69, 73]),
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: bar 1 runs up A-D-F#-A to the high A and back to F#, D; 2 steps G-F#-E-D over G; 3 swings C#-E-G-E-C# over A7;
# 4 settles D-A-D; 5 leaps D-F#-A-D to the high B, 6 falls B-G-E-G over Em, 7 E-C#-A-C# over A7, 8 lands on D
THEME = [
    (1, 0, .5, 69), (1, .5, .5, 74), (1, 1, .5, 78), (1, 1.5, .5, 81), (1, 2, 1.5, 78), (1, 3.5, .5, 74),
    (2, 0, 1, 79), (2, 1, .5, 78), (2, 1.5, .5, 76), (2, 2, 2, 74),
    (3, 0, .5, 73), (3, .5, .5, 76), (3, 1, 1, 79), (3, 2, 1, 76), (3, 3, 1, 73),
    (4, 0, 1.5, 74), (4, 1.5, .5, 69), (4, 2, 2, 74),
    (5, 0, .5, 74), (5, .5, .5, 78), (5, 1, .5, 81), (5, 1.5, .5, 86), (5, 2, 2, 83),
    (6, 0, 1, 83), (6, 1, 1, 79), (6, 2, 1, 76), (6, 3, 1, 79),
    (7, 0, 1.5, 76), (7, 1.5, .5, 73), (7, 2, 1, 69), (7, 3, 1, 73),
    (8, 0, 3, 74), (8, 3, 1, 69),
]
CHB = {1: ["D"] * 4, 2: ["G"] * 4, 3: ["A7"] * 4, 4: ["D"] * 4, 5: ["D"] * 4, 6: ["Em"] * 4, 7: ["A7"] * 4, 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("stevin", T.FLASH, S(5)[1]), ("coast", S(6)[0], S(7)[1]), ("race", S(8)[0], S(11)[1]),
    ("science", S(12)[0], S(15)[1]), ("route", S(16)[0], S(18)[1]), ("lost", S(19)[0], S(21)[1]), ("ending", S(22)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 57, 62, 66], "G": [43, 59, 62, 67], "A7": [45, 57, 61, 67], "Em": [40, 59, 64, 67]}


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

    # ============ HOOK: the full band racing the horse, the tune on horn, a stab as they pass it, a roll into the flash
    t0 = 0.05
    stop = T.FLASH - 0.45
    band(b, t0, stop + 0.5, 0.34, 0.24, "march", 0.3, [1, 2, 3, 4])
    th = before(theme(t0, [1, 2, 3, 4], stretch=0.8), stop - 0.05)
    horn(b, th, 0.3)
    melody(b, "fife", th, 0.14, 12, "fife", -0.1)
    stab(b, w("horse") - 0.03, [38, 45, 50, 54, 57], 0.34)
    b.add("cymbal", I.cymbal(0.22, _r()), w("horse") - 0.03)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: the full band racing the horse, the tune on horn and fife, a stab + cymbal on 'horse', a roll into the flash"))

    # ============ STEVIN: the tune on plucks for Stevin on the beach, glock on 'engineer'; musicbox in the study, glock on
    # 'Orange' and 'maths'; plucks and glock under the idea card, a sparkle on 'wheels'
    t1 = T.FLASH + 0.05
    e1 = S(3)[1] - 0.06
    plucks(b, before(theme(t1, [1, 2, 3, 4], stretch=0.75), e1 - 0.1), 0.28)
    pads(b, t1, ["D", "G"], (e1 - t1) / 2, 0.12, 0.6)
    sparkle(b, w("engineer") - 0.04, (81, 86, 90), 0.24)
    cut(b, e1)
    t2 = S(4)[0] + 0.05
    e2 = S(4)[1] - 0.06
    melody(b, "musicbox", before(theme(t2, [5, 6, 7, 8], stretch=0.9), e2 - 0.1), 0.22, 0, "musicbox", 0.1)
    pads(b, t2, ["D", "Em", "A7"], (e2 - t2) / 3, 0.12, 0.6)
    sparkle(b, w("orange") - 0.04, (78, 81, 86), 0.22)
    sparkle(b, w("maths") - 0.04, (86, 90, 93), 0.26)
    cut(b, e2)
    t3 = S(5)[0] + 0.05
    e3 = S(5)[1] - 0.06
    plucks(b, [(t3 + k * Q / 2, Q / 2, [62, 66, 69, 66][k % 4]) for k in range(int((e3 - t3) / (Q / 2)))], 0.2)
    pads(b, t3, ["D", "A7"], (e3 - t3) / 2, 0.12, 0.6)
    sparkle(b, w("sail") - 0.04, (78, 81, 86), 0.24)
    sparkle(b, w("wheels") - 0.04, (81, 86, 90, 93), 0.3)
    cut(b, e3)
    b.cues.append((t1, "stevin: plucked tune on the beach, glock on 'engineer'; musicbox in the study, glock on 'Orange' and 'maths'; plucks and glock under the idea card"))

    # ============ COAST: the tune on fife over a light oom-pah on the coast and as they board, glock on 'flat' and 'guests'
    t4 = S(6)[0] + 0.05
    e4 = S(7)[1] - 0.06
    band(b, t4, e4 + 0.4, 0.26, 0.18, "light", 0.16, ALL)
    melody(b, "fife", before(theme(t4, ALL, stretch=0.85), e4 - 0.1), 0.2, 0, "fife", -0.1)
    sparkle(b, w("flat") - 0.04, (78, 81, 86), 0.24)
    sparkle(b, w("guests") - 0.04, (81, 86, 90, 93), 0.3)
    cut(b, e4)
    b.cues.append((t4, "coast: the tune on fife over a light oom-pah, glock on 'flat' and 'guests'"))

    # ============ RACE: a creaking climb as the sails fill, a stab on 'going', the band at full sail past the horses with
    # the tune on horn, a stab on 'left'; a happy pluck run for 'never tired'; a falling stab on 'unluckily', a tremolo to
    # a stab on 'stop'
    t5 = S(8)[0] + 0.05
    climb(t5, w("going") - 0.08, 50, 0.18, 1, 3)
    pads(b, t5, ["D", "A7"], (w("going") - t5) / 2, 0.12, 0.5)
    stab(b, w("going") - 0.03, [38, 45, 50, 54, 57], 0.4)
    b.add("cymbal", I.cymbal(0.24, _r()), w("going") - 0.03)
    e5 = S(10)[1] - 0.06
    band(b, w("going"), e5 + 0.4, 0.34, 0.24, "march", 0.3, [5, 6, 7, 8])
    horn(b, before(theme(w("going"), [5, 6, 7, 8], stretch=0.8), e5 - 0.1), 0.3)
    stab(b, w("left") - 0.03, [45, 52, 57, 61], 0.3)
    sparkle(b, w("tired") - 0.04, (81, 86, 90, 93), 0.28)
    cut(b, e5)
    stab(b, w("unluckily") - 0.03, [47, 54, 59, 62], 0.32, fall=3.0)
    climb(w("unluckily") + 0.2, w("stop") - 0.08, 52, 0.15, 1, 2)
    stab(b, w("stop") - 0.03, [40, 47, 52, 55], 0.36)
    cut(b, S(11)[1] - 0.06)
    b.cues.append((t5, "race: a climb as the sails fill, stab + cymbal on 'going', the band at full sail with the tune on horn, a stab on 'left', glock on 'tired', a falling stab on 'unluckily', a tremolo to 'stop'"))

    # ============ SCIENCE: pads and plucks under the air and umbrella cards, a stab on 'drag'; glock on 'side'; a climb to
    # a stab on 'pushes'
    t6 = S(12)[0] + 0.08
    e6 = S(13)[1] - 0.06
    pads(b, t6, ["D", "G", "Em", "A7"], (e6 - t6) / 4, 0.13, 0.6)
    plucks(b, [(t6 + k * Q, Q, [62, 66, 69, 66][k % 4]) for k in range(int((w("drag") - 0.1 - t6) / Q))], 0.16)
    stab(b, w("drag") - 0.03, [43, 50, 55, 59], 0.3, fall=2.0)
    cut(b, e6)
    t7 = S(14)[0] + 0.05
    e7 = S(15)[1] - 0.06
    plucks(b, before(theme(t7, [1, 2, 3, 4], stretch=0.75), w("bigger") - 0.1), 0.2)
    pads(b, t7, ["D", "G"], (w("bigger") - t7) / 2, 0.12, 0.6)
    sparkle(b, w("side") - 0.04, (81, 86, 90, 93), 0.28)
    climb(w("bigger") + 0.02, w("pushes") - 0.08, 45, 0.14, 1, 4)
    stab(b, w("pushes") - 0.03, [38, 45, 50, 54, 57], 0.36)
    cut(b, e7)
    b.cues.append((t6, "science: pads and plucks under the air and umbrella cards, a stab on 'drag', glock on 'side', a climb to a stab on 'pushes'"))

    # ============ ROUTE: the band and the tune on fife up the coast, glock on 'Petten' and 'hours'; the tune on horn for
    # the prints, a horn swell and glock on 'famous'
    t8 = S(16)[0] + 0.05
    e8 = S(17)[1] - 0.06
    band(b, t8, e8 + 0.4, 0.28, 0.2, "light", 0.2, ALL)
    melody(b, "fife", before(theme(t8, ALL, stretch=0.85), e8 - 0.1), 0.2, 0, "fife", -0.1)
    sparkle(b, w("petten") - 0.04, (78, 81, 86), 0.26)
    sparkle(b, w("hours") - 0.04, (81, 86, 90, 93), 0.3)
    cut(b, e8)
    t9 = S(18)[0] + 0.05
    e9 = S(18)[1] - 0.06
    pads(b, t9, ["D", "G", "A7"], (w("famous") - t9) / 3, 0.13, 0.6)
    horn(b, before(theme(t9, [5, 6], stretch=0.9), w("famous") - 0.1), 0.24)
    horn(b, [(w("famous") - 0.03, 1.2, 81)], 0.32)
    sparkle(b, w("famous") - 0.04, (86, 90, 93, 98), 0.32)
    pads(b, w("famous"), ["D"], e9 - w("famous"), 0.14, 0.3)
    cut(b, e9)
    b.cues.append((t8, "route: the band and fife up the coast, glock on 'Petten' and 'hours'; the tune on horn for the prints, a horn and glock on 'famous'"))

    # ============ LOST: tiptoe plucks for 'what happened', a wilting horn on 'lost'; musicbox for the model in its case
    t10 = S(19)[0] + 0.05
    plucks(b, [(t10 + k * Q / 2, Q / 2, [69, 66, 62, 66][k % 4]) for k in range(int((w("lost") - 0.1 - t10) / (Q / 2)))], 0.18)
    bent(b, w("lost") - 0.03, 74, 1.0, -300, 0.3, 0.28)
    cut(b, S(20)[1] - 0.06)
    t11 = S(21)[0] + 0.05
    e11 = S(21)[1] - 0.06
    melody(b, "musicbox", before(theme(t11, [1, 2], stretch=0.9), e11 - 0.1), 0.2, 12, "musicbox", 0.1)
    pads(b, t11, ["Em", "A7"], (e11 - t11) / 2, 0.12, 0.6)
    cut(b, e11)
    b.cues.append((t10, "lost: tiptoe plucks for 'what happened', a wilting horn on 'lost'; musicbox for the model"))

    # ============ ENDING: the tune home on horn and fife as the wagon rolls off, a two-note button on 'downwind'
    t12 = S(22)[0] + 0.05
    stop = w("probably") - 0.05
    band(b, t12, stop, 0.26, 0.18, "light", 0.15, [5, 6, 7, 8])
    th = before(theme(t12, [5, 6, 7, 8], stretch=0.8), stop - 0.1)
    horn(b, th, 0.28)
    melody(b, "fife", th, 0.16, 0, "fife", -0.1)
    cut(b, stop)
    d = min(T.DUR - 1.0, w("downwind") + 0.2)
    b.add("pluck", I.pluck(F(69), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(74), 0.55, _r(), dur=0.9), d + 0.12, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["D"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.12)
    drum(b, d + 0.12, 38, 0.4)
    b.cues.append((t12, "ending: the tune home on horn and fife as the wagon rolls off, a two-note button on 'downwind'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
