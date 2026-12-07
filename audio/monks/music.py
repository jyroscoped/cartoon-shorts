# Original score for "Two Hundred Monks Jumped at Once" (1746: the Leyden jar, Musschenbroek's shock, the Abbe Nollet's
# guards and monks), composed and synthesized here: our own courtly 8-bar gavotte in D major (120 bpm) on pluck (a
# harpsichord colour), fife and horn, following the picture: a ticking pluck ostinato in the hook, cut dead on
# "jumped" for a stab and cymbal | the tune on pluck for the lab, a held breath before "it" and a stab on the zap |
# sagging chords for the letter, a stern tuba pair on "not" | the tune on musicbox for Nollet at night | the tune
# grand on horn over a march for the king's court, a roll into a stab on "leap", bouncy fife for the laugh | the
# tune on fife walking the monastery ring, a roll into a hit on "jumps" | glock on "fast", a sagging chord on
# "unluckily" | vibes under the cards | a timpani crescendo into a hit on the whole circle | horn for the name, a
# stab on "zapped" | musicbox for the gadgets | the tune warm on horn and fife at golden hour, a stab on "instead"
# and a two-note button.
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
M.Q = Q = 60 / 120          # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[54, 57, 62], hi=[57, 62, 66]),
    "A7": dict(oom=(33, 40), pah=[55, 57, 61], hi=[57, 61, 67]),
    "G": dict(oom=(31, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "Bm": dict(oom=(35, 42), pah=[54, 59, 62], hi=[59, 62, 66]),
    "Em": dict(oom=(40, 47), pah=[55, 59, 64], hi=[59, 64, 67]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi), D major gavotte: a springing upbeat figure (the hop), a turn round
# the fifth, a half cadence on A in bar 4, up to the high D in bar 6, home in bar 8
THEME = [
    (1, 0, .5, 62), (1, .5, .5, 66), (1, 1, 1, 69), (1, 2, .5, 71), (1, 2.5, .5, 69), (1, 3, 1, 66),
    (2, 0, .5, 67), (2, .5, .5, 69), (2, 1, 1, 71), (2, 2, 2, 69),
    (3, 0, .5, 71), (3, .5, .5, 74), (3, 1, 1, 73), (3, 2, .5, 71), (3, 2.5, .5, 69), (3, 3, 1, 67),
    (4, 0, .5, 66), (4, .5, .5, 67), (4, 1, 1, 69), (4, 2, 2, 64),
    (5, 0, .5, 69), (5, .5, .5, 74), (5, 1, 1, 78), (5, 2, .5, 76), (5, 2.5, .5, 74), (5, 3, 1, 73),
    (6, 0, .5, 71), (6, .5, .5, 73), (6, 1, 1, 74), (6, 2, 1, 78), (6, 3, 1, 76),
    (7, 0, .75, 74), (7, .75, .25, 73), (7, 1, 1, 71), (7, 2, 1, 69), (7, 3, 1, 64),
    (8, 0, 2, 62), (8, 2, 1, 57), (8, 3, 1, 62),
]
CHB = {1: ["D", "D", "D", "D"], 2: ["G", "G", "D", "D"], 3: ["G", "G", "Em", "Em"], 4: ["D", "D", "A7", "A7"],
       5: ["D", "D", "Bm", "Bm"], 6: ["G", "G", "D", "D"], 7: ["D", "D", "A7", "A7"], 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("lab", T.FLASH, S(4)[1]), ("letter", *S(5)), ("nollet", *S(6)), ("court", *S(7)),
    ("spark", S(8)[0], S(9)[1]), ("monastery", S(10)[0], S(11)[1]), ("luck", S(12)[0], S(13)[1]),
    ("explain", S(14)[0], S(16)[1]), ("circle", *S(17)), ("named", *S(18)), ("gadget", *S(19)), ("refuse", *S(20)),
    ("finale", S(21)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 50, 54, 57], "A7": [33, 49, 52, 55], "G": [31, 50, 55, 59], "Bm": [35, 50, 54, 59], "Em": [40, 52, 55, 59],
      "Dm": [38, 50, 53, 57], "Bb": [34, 50, 53, 58]}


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


def ostinato(b, t0, t1, pat, vel=0.3, step=None, p=0.25):
    step = step or Q / 2
    for k in range(int((t1 - t0) / step)):
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel, _r(), dur=0.3), t0 + k * step, p * np.sin(k * 0.9))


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


def build():
    b = Band()
    for name, send in [("horn", 0.2), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3)]:
        b.track(name, send)
    w = lambda k: fr(W[k])

    # ============ HOOK: a ticking pluck ostinato over a pad and a swelling roll, cut dead on 'jumped' for a stab
    t0 = 0.05
    tj = w("jumped") - 0.06
    ostinato(b, t0, tj - 0.05, [62, 69, 74, 69], 0.3, Q / 2)
    pads(b, t0, ["D"], tj - t0, 0.2, 0.3)
    roll(b, t0 + 0.4, tj - 0.03, 0.1, 0.4)
    cut(b, tj - 0.02)
    stab(b, tj, [38, 45, 50, 54, 57], 0.48)
    b.add("cymbal", I.cymbal(0.3, _r()), tj)
    drum(b, tj, 38, 0.6)
    melody(b, "vibes", [(w("moment") - 0.03, 0.6, 74), (w("moment") + Q * 0.6, 1.0, 75)], 0.28, 0, "vibes")
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a ticking pluck ostinato over a pad and a swelling roll, a stab, drum and cymbal on 'jumped', a puzzled vibes pair, a roll into the flash"))

    # ============ LAB: the tune on pluck over pads, glock on 'stored'; a held breath at 'touches', a stab on 'it'
    t1 = T.FLASH + 0.05
    e1 = w("touches") - 0.1
    plucks(b, before(theme(t1, ALL), e1), 0.4)
    pads(b, t1, ["D", "G", "D", "A7", "D", "G"], (e1 - t1) / 6, 0.18, 0.6)
    sparkle(b, w("stored") - 0.05, (86, 90, 93), 0.32)
    cut(b, e1)
    b.add("pad", I.pad([F(57), F(61), F(64)], w("it") - e1, 0.12, _r(), att=0.3), e1)
    ti = w("it") - 0.04
    stab(b, ti, [38, 45, 50, 54], 0.46)
    b.add("cymbal", I.cymbal(0.26, _r()), ti)
    cut(b, S(4)[1] - 0.04)
    b.cues.append((t1, "lab: the tune on pluck (harpsichord colour) over soft pads, glock on 'stored', a held breath at 'touches', a stab and cymbal on 'it'"))

    # ============ LETTER: sagging chords; a stern tuba pair on 'not'; drum on 'France'
    t2 = S(5)[0] + 0.05
    stab(b, w("terrible") - 0.04, [38, 45, 48, 53], 0.32, fall=3.0)
    pads(b, t2, ["Dm", "A7", "Dm", "A7"], (S(5)[1] - t2) / 4, 0.2, 0.6)
    b.add("tuba", I.brass(F(38), 0.3, 0.42, _r(), "tuba", scoop=-10), w("not") - 0.04, -0.1)
    b.add("tuba", I.brass(F(33), 0.45, 0.42, _r(), "tuba", scoop=-10), w("not") + 0.3, -0.1)
    drum(b, w("france") - 0.04, 38, 0.45)
    cut(b, S(5)[1] - 0.04)
    b.cues.append((t2, "letter: a sagging stab on 'terrible' over minor pads, a stern tuba pair on 'not', a drum on 'France'"))

    # ============ NOLLET: the tune on musicbox at night, glock on 'own'
    t3 = S(6)[0] + 0.1
    e3 = S(6)[1] - 0.1
    melody(b, "musicbox", before(theme(t3, [1, 2, 3, 4]), e3), 0.3, 12, "musicbox", 0.1)
    pads(b, t3, ["D", "G", "A7"], (e3 - t3) / 3, 0.2, 0.6)
    sparkle(b, w("own") - 0.05, (86, 90, 93, 98), 0.34)
    cut(b, e3 + 0.06)
    b.cues.append((t3, "nollet: the tune on musicbox over pads at night, glock on 'own'"))

    # ============ COURT: the tune grand on horn over a march, a drum on 'king', cymbal on 'guards'
    t4 = S(7)[0] + 0.05
    e4 = S(7)[1] - 0.08
    band(b, t4, e4, 0.46, 0.34, "march", 0.38)
    horn(b, before(theme(t4, ALL), e4), 0.5)
    drum(b, w("king") - 0.04, 38, 0.5)
    b.add("cymbal", I.cymbal(0.22, _r()), w("guards") - 0.04)
    cut(b, e4 + 0.04)
    b.cues.append((t4, "court: the tune grand on horn over a march oom-pah and snare, a drum on 'king', a cymbal on 'guards'"))

    # ============ SPARK: a stab on 'spark', a roll into a full hit on 'leap', the tune bouncy on fife for the laugh; vibes sag
    t5 = S(8)[0] + 0.05
    stab(b, w("spark") - 0.04, [45, 52, 57, 61], 0.4)
    roll(b, w("spark") + 0.2, w("leap") - 0.1, 0.1, 0.45)
    tl = w("leap") - 0.08
    stab(b, tl, [38, 45, 50, 54, 62], 0.52)
    drum(b, tl, 38, 0.62)
    b.add("cymbal", I.cymbal(0.32, _r()), tl)
    tt_ = w("together") + 0.1
    band(b, tt_, S(8)[1] - 0.1, 0.4, 0.3, "light", 0.3, [1, 2])
    melody(b, "fife", before(theme(tt_, [1, 2]), S(8)[1] - 0.12), 0.38, 0, "fife", 0.1)
    cut(b, S(8)[1] - 0.04)
    melody(b, "vibes", [(w("asked") - 0.04, 0.6, 69), (w("guards2") - 0.04, 1.0, 64)], 0.28, 0, "vibes")
    cut(b, S(9)[1] - 0.04)
    b.cues.append((t5, "spark: a stab on 'spark', a roll into a stab, drum and cymbal on 'leap', the tune bouncy on fife as the court laughs; a sagging vibes pair for the dazed guards"))

    # ============ MONASTERY: the tune on fife over plucks, a pad swell as the crane rises; a roll into a hit on 'jumps'
    t6 = S(10)[0] + 0.05
    e6 = S(10)[1] - 0.1
    band(b, t6, e6, 0.32, 0.24, "light", 0.22)
    melody(b, "fife", before(theme(t6, ALL), e6), 0.36, 0, "fife", 0.1)
    b.add("pad", I.pad([F(m) for m in FC["D"]], e6 - w("circle") + 0.3, 0.26, _r(), att=0.8), w("circle") - 0.1)
    cut(b, e6 + 0.04)
    t7 = S(11)[0] + 0.05
    pads(b, t7, ["A7"], w("monk") - t7, 0.18, 0.5)
    stab(b, w("monk") - 0.04, [45, 52, 57, 61], 0.38)
    roll(b, w("monk") + 0.2, w("jumps") - 0.1, 0.1, 0.45)
    tj2 = w("jumps") - 0.08
    stab(b, tj2, [38, 45, 50, 54, 62], 0.52)
    drum(b, tj2, 38, 0.62)
    b.add("cymbal", I.cymbal(0.32, _r()), tj2)
    cut(b, S(11)[1] - 0.04)
    b.cues.append((t6, "monastery: the tune on fife over a light oom-pah as Nollet walks the ring, a pad swell for the whole circle; a stab on 'monk', a roll into a full hit on 'jumps'"))

    # ============ LUCK: bouncy fife and glock on 'fast'; a sagging chord on 'unluckily'
    t8 = S(12)[0] + 0.05
    e8 = S(12)[1] - 0.08
    band(b, t8, e8, 0.38, 0.28, "light", 0.26, [5, 6, 7, 8])
    melody(b, "fife", before(theme(t8, [5, 6, 7, 8]), e8), 0.36, 0, "fife", 0.1)
    sparkle(b, w("fast") - 0.05, (86, 90, 93, 98), 0.36)
    cut(b, e8 + 0.04)
    stab(b, w("unluckily") - 0.04, [38, 45, 48, 53], 0.36, fall=3.0)
    melody(b, "vibes", [(w("monks4") - 0.04, 1.0, 64)], 0.24, 0, "vibes")
    cut(b, S(13)[1] - 0.04)
    b.cues.append((t8, "luck: bars 5-8 bouncy on fife, glock on 'fast'; a sagging stab on 'unluckily'"))

    # ============ EXPLAIN: the tune slow on vibes over pads and a quarter-note pluck; glock on 'stops', 'rushes', 'instantly'
    t9 = S(14)[0] + 0.1
    e9 = S(16)[1] - 0.1
    melody(b, "vibes", before(theme(t9, ALL, stretch=1.25), e9), 0.24, 0, "vibes")
    pads(b, t9, ["D", "G", "D", "A7", "Bm", "G", "A7"], (e9 - t9) / 7, 0.2, 0.8)
    k = 0
    while t9 + k * Q < e9:
        b.add("pluck", I.pluck(F([50, 57][k % 2]), 0.16, _r(), dur=0.3), t9 + k * Q, 0.2 * np.sin(k))
        k += 1
    for key in ("stops", "rushes", "instantly"):
        sparkle(b, w(key) - 0.05, (86, 90, 93), 0.3)
    cut(b, e9 + 0.06)
    b.cues.append((t9, "explain: the tune slow on vibes over soft pads and a quarter-note pluck, glock on 'stops', 'rushes' and 'instantly'"))

    # ============ CIRCLE: rising pads and a timpani crescendo, a full hit on 'circle'
    t10 = S(17)[0] + 0.1
    tc = w("circle2") - 0.06
    pads(b, t10, ["Bm", "G", "Em", "A7"], (tc - t10) / 4, 0.26, 0.6)
    k = 0
    while t10 + k * Q / 2 < tc - 0.1:
        drum(b, t10 + k * Q / 2, 33 + (k // 8) * 2, 0.18 + 0.4 * (k * Q / 2) / (tc - t10))
        k += 1
    stab(b, tc, [38, 45, 50, 54, 62], 0.54)
    b.add("cymbal", I.cymbal(0.32, _r()), tc)
    drum(b, tc, 38, 0.62)
    cut(b, S(17)[1] - 0.04)
    b.cues.append((t10, "circle: rising pads over a timpani crescendo as the push goes round, a full stab, cymbal and drum on 'circle'"))

    # ============ NAMED: horn bars 5-6 for the name, glock on 'Leyden', a stab on 'zapped'
    t11 = S(18)[0] + 0.05
    tz = w("zapped") - 0.06
    pads(b, t11, ["D", "G"], (tz - t11) / 2, 0.2, 0.6)
    horn(b, before(theme(t11, [5, 6]), tz - 0.1), 0.42)
    sparkle(b, w("leyden") - 0.05, (86, 90, 93, 98), 0.34)
    cut(b, tz - 0.02)
    stab(b, tz, [38, 45, 50, 54], 0.46)
    b.add("cymbal", I.cymbal(0.24, _r()), tz)
    cut(b, S(18)[1] - 0.04)
    b.cues.append((t11, "named: bars 5-6 on horn over pads, glock on 'Leyden', a stab and cymbal on 'zapped'"))

    # ============ GADGET: the tune's opening on musicbox, glock pops on the gadgets
    t12 = S(19)[0] + 0.05
    e12 = S(19)[1] - 0.1
    melody(b, "musicbox", before(theme(t12, [1, 2, 3, 4], stretch=0.9), e12), 0.28, 12, "musicbox", 0.1)
    pads(b, t12, ["D", "G"], (e12 - t12) / 2, 0.2, 0.4)
    sparkle(b, w("gadget") - 0.05, (86, 90, 93), 0.3)
    cut(b, e12 + 0.06)
    b.cues.append((t12, "gadget: the tune's opening on musicbox over a soft pad, glock on 'gadget'"))

    # ============ REFUSE: a stern tuba pair on 'not', a drum on 'France'
    t13 = S(20)[0] + 0.05
    pads(b, t13, ["Dm", "A7"], (S(20)[1] - t13) / 2, 0.18, 0.6)
    b.add("tuba", I.brass(F(38), 0.3, 0.42, _r(), "tuba", scoop=-10), w("not2") - 0.04, -0.1)
    b.add("tuba", I.brass(F(33), 0.45, 0.42, _r(), "tuba", scoop=-10), w("not2") + 0.3, -0.1)
    drum(b, w("france2") - 0.04, 38, 0.45)
    cut(b, S(20)[1] - 0.04)
    b.cues.append((t13, "refuse: minor pads, a stern tuba pair on 'not', a drum on 'France'"))

    # ============ FINALE: the tune warm on horn and fife, golden; a roll into a stab on 'instead', a two-note button
    t14 = S(21)[0] + 0.1
    stop = w("instead") - 0.1
    band(b, t14, stop, 0.36, 0.26, "light", 0.24, [5, 6, 7, 8])
    th = before(theme(t14, [5, 6, 7, 8]), stop - 0.4)
    horn(b, th, 0.4, 0, 0.0, "soft"); melody(b, "fife", th, 0.26, 12, "fife", -0.1)
    roll(b, stop - 0.5, stop - 0.03, 0.1, 0.4)
    cut(b, stop)
    stab(b, stop + 0.02, [38, 45, 50, 54, 62], 0.5)
    b.add("cymbal", I.cymbal(0.28, _r()), stop + 0.02)
    d = min(T.DUR - 1.2, stop + 0.9)
    b.add("pluck", I.pluck(F(69), 0.42, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(74), 0.55, _r(), dur=0.9), d + 0.25, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["D"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.25)
    drum(b, d + 0.25, 38, 0.4)
    b.cues.append((t14, "finale: bars 5-8 warm on horn and fife over a light oom-pah, golden; a roll into a stab on 'instead', a two-note button"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
