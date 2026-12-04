# Original score for "Beaten by Nothing" (Magdeburg hemispheres, 1654: the mayor pumps the air out of two copper bowls and
# two teams of horses cannot pull them apart), composed and synthesized here: our own stately 8-bar march in F major
# (112 bpm) on horn and fife over a tuba oom-pah, following the picture: a straining tuba pulse and snare roll in the
# hook, cut dead on "nothing", roll into the flash | the tune grand on horn for the town and the great people, a drum on
# "important" | the tune on fife for the mayor and his bowls, a pumping pluck ostinato under the pump strokes, glock on
# "touching" | a heavy march for the hook-up, brass stabs on the shout and the pull, up a tone on "harder", a sagging
# vibes pair on "nothing" | tiptoe plucks as the mayor strolls to the valve, silence for the hiss, a cymbal and stab on
# "apart" | a sagging chord on "unluckily", then the tune bouncy on fife for the laugh | vibes and musicbox under the
# explainer cards | rising pads and a timpani crescendo as the sky presses, a hit on "beat" | the tune broad and golden
# for the show | musicbox in the museum | the tune slow and warm in the golden finale, a two-note button on "back".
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
M.Q = Q = 60 / 112          # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0})
M.CH.update({
    "C7": dict(oom=(36, 43), pah=[52, 58, 60], hi=[58, 60, 64]),
    "Dm": dict(oom=(38, 45), pah=[53, 57, 62], hi=[57, 62, 65]),
    "Gm7": dict(oom=(43, 38), pah=[53, 58, 62], hi=[58, 62, 65]),
    "Bb6": dict(oom=(34, 41), pah=[55, 58, 62], hi=[58, 62, 67]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi), F major: a stately march with a dotted lift (the bowls pulled one
# way, then the other), a half cadence on C in bar 4, up to the high F in bar 6, home in bar 8
THEME = [
    (1, 0, 1, 65), (1, 1, .75, 72), (1, 1.75, .25, 70), (1, 2, 1, 69), (1, 3, 1, 65),
    (2, 0, .5, 67), (2, .5, .5, 69), (2, 1, 1, 70), (2, 2, 2, 69),
    (3, 0, 1, 70), (3, 1, .75, 74), (3, 1.75, .25, 72), (3, 2, 1, 70), (3, 3, 1, 67),
    (4, 0, .5, 69), (4, .5, .5, 70), (4, 1, 1, 72), (4, 2, 2, 72),
    (5, 0, 1, 72), (5, 1, .75, 77), (5, 1.75, .25, 76), (5, 2, 1, 74), (5, 3, 1, 72),
    (6, 0, .5, 70), (6, .5, .5, 72), (6, 1, 1, 74), (6, 2, 1, 77), (6, 3, 1, 74),
    (7, 0, .75, 72), (7, .75, .25, 70), (7, 1, 1, 69), (7, 2, 1, 67), (7, 3, 1, 64),
    (8, 0, 2, 65), (8, 2, 1, 60), (8, 3, 1, 65),
]
CHB = {1: ["F", "F", "F", "F"], 2: ["C7", "C7", "F", "F"], 3: ["Bb", "Bb", "Gm7", "Gm7"], 4: ["F", "F", "C7", "C7"],
       5: ["F", "F", "Bb", "Bb"], 6: ["Gm7", "Gm7", "Bb", "Bb"], 7: ["F", "F", "C7", "C7"], 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("town", T.FLASH, S(2)[1]), ("mayor", S(3)[0], S(4)[1]), ("pull", S(5)[0], S(6)[1]),
    ("valve", *S(7)), ("laugh", *S(8)), ("explain", S(9)[0], S(11)[1]), ("sky", *S(12)), ("show", *S(13)),
    ("museum", *S(14)), ("finale", S(15)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 53, 57, 60], "C7": [36, 52, 55, 58], "Gm7": [43, 53, 58, 62], "Bb": [34, 50, 53, 58], "Dm": [38, 50, 53, 57]}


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

    # ============ HOOK: a straining tuba pulse with a snare roll swelling, cut dead on 'nothing'; glock '?' pair, roll into the flash
    t0 = 0.05
    tn = w("nothing") - 0.12
    k = 0
    while t0 + k * Q / 2 < tn - 0.1:
        b.add("tuba", I.brass(F([41, 41, 40, 41][k % 4]), 0.22, 0.26 + 0.1 * k / 12, _r(), "tuba", scoop=-20), t0 + k * Q / 2, -0.1)
        k += 1
    pads(b, t0, ["Dm", "C7"], (tn - t0) / 2, 0.22, 0.4)
    roll(b, t0 + 1.0, tn - 0.02, 0.1, 0.4)
    stab(b, w("against") - 0.04, [41, 48, 53, 56], 0.34)
    cut(b, tn)
    melody(b, "vibes", [(w("nothing") - 0.03, 0.75, 72), (w("nothing") + Q * 0.75, 1.2, 73)], 0.3, 0, "vibes")
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a straining tuba pulse over dark pads and a swelling snare roll, a stab on 'against', cut dead on 'nothing' for a puzzled vibes pair, a roll into the flash"))

    # ============ TOWN: the tune grand on horn over the march, a drum and cymbal on 'important'
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.08
    band(b, t1, e1, 0.46, 0.34, "march", 0.36)
    horn(b, before(theme(t1, ALL), e1), 0.5)
    drum(b, w("important") - 0.04, 41, 0.5)
    b.add("cymbal", I.cymbal(0.22, _r()), w("important") - 0.04)
    cut(b, e1 + 0.04)
    b.cues.append((t1, "town: the tune grand on horn over a march oom-pah and snare, a drum and cymbal on 'important'"))

    # ============ MAYOR + BOWLS: the tune on fife over a light band; a pumping pluck ostinato under the strokes; glock on 'touching'
    t2 = S(3)[0] + 0.05
    tp = w("pumps") - 0.12
    band(b, t2, tp, 0.38, 0.28, "light", 0.3)
    melody(b, "fife", before(theme(t2, ALL), tp - 0.05), 0.4, 0, "fife", 0.1)
    sparkle(b, w("himself") - 0.05, (84, 89, 93), 0.34)
    tn2 = w("no") - 0.1
    k = 0
    while tp + k * 0.6 < tn2:
        b.add("pluck", I.pluck(F(53), 0.32, _r(), dur=0.25), tp + k * 0.6, -0.2)
        b.add("pluck", I.pluck(F(60), 0.26, _r(), dur=0.25), tp + k * 0.6 + 0.3, 0.2)
        k += 1
    pads(b, tn2, ["F", "C7"], (S(4)[1] - tn2) / 2, 0.2, 0.8)
    melody(b, "vibes", [(w("glue") - 0.04, 0.6, 69), (w("bolts") - 0.04, 0.6, 72)], 0.26, 0, "vibes")
    sparkle(b, w("touching") - 0.05, (84, 88, 91, 96), 0.34)
    cut(b, S(4)[1] - 0.04)
    b.cues.append((t2, "mayor: the tune on fife over a light oom-pah, glock on 'himself'; a pumping two-note pluck under the strokes; pads and vibes on 'no glue, no bolts', glock on 'touching'"))

    # ============ PULL: a heavy march for the hook-up; stabs on the shout and the pull; up a tone on 'harder'; vibes sag on 'nothing'
    t3 = S(5)[0] + 0.05
    ts = w("shout") - 0.08
    band(b, t3, ts, 0.36, 0.26, "light", 0.26, [1, 2])
    stab(b, ts, [48, 55, 60, 64], 0.42)
    drum(b, ts, 36, 0.55)
    tpu = w("pull") - 0.08
    roll(b, ts + 0.3, tpu - 0.03, 0.12, 0.4)
    stab(b, tpu, [41, 48, 53, 57], 0.46)
    b.add("cymbal", I.cymbal(0.26, _r()), tpu)
    th = w("harder") - 0.1
    band(b, tpu, th, 0.5, 0.36, "march", 0.42, [3, 4])
    horn(b, before(theme(tpu, [3, 4]), th), 0.42)
    stab(b, w("open") - 0.04, [43, 50, 55, 58], 0.38, fall=2.0)
    band(b, th, w("nothing2") - 0.1, 0.52, 0.38, "march", 0.45, [5, 6])
    horn(b, before(theme(th, [5, 6], 2), w("nothing2") - 0.1), 0.44)
    stab(b, th, [43, 50, 55, 59], 0.44)
    cut(b, w("nothing2") - 0.08)
    melody(b, "vibes", [(w("nothing2") - 0.04, 0.8, 69), (w("nothing2") + Q * 0.8, 1.4, 64)], 0.3, 0, "vibes")
    k = 0
    while w("horses4") + k * Q < S(6)[1] - 0.2:
        b.add("tuba", I.brass(F([41, 40, 38, 36][k % 4]), 0.4, 0.3, _r(), "tuba", scoop=-30), w("horses4") + k * Q, -0.1)
        k += 1
    melody(b, "vibes", [(w("losing") - 0.04, 0.5, 72), (w("losing") + 0.3, 0.9, 73)], 0.26, 0, "vibes")
    cut(b, S(6)[1] - 0.04)
    b.cues.append((t3, "pull: a light march for the hook-up, a stab and drum on the shout, a roll into a stab and cymbal on 'pull', the tune on horn over a heavy march, up a tone on 'harder', cut for a sagging vibes pair on 'nothing', a slow tuba waddle and a puzzled vibes pair on 'losing'"))

    # ============ VALVE: tiptoe plucks as he strolls up; silence for the hiss; cymbal, drum and a stab on 'apart'
    t4 = S(7)[0] + 0.05
    to = w("opens") - 0.1
    k = 0
    while t4 + k * Q / 2 < to:
        b.add("pluck", I.pluck(F([65, 69, 72, 69, 67, 70, 74, 70][k % 8]), 0.3 if k % 2 == 0 else 0.22, _r(), dur=0.25), t4 + k * Q / 2, 0.3 * np.sin(k))
        if k % 4 == 0:
            b.add("tuba", I.brass(F(41 if (k // 4) % 2 == 0 else 36), 0.25, 0.24, _r(), "soft"), t4 + k * Q / 2, -0.1)
        k += 1
    sparkle(b, w("trick") - 0.05, (84, 89, 93), 0.32)
    cut(b, to)
    pads(b, w("air2") - 0.1, ["C7"], w("apart") - w("air2"), 0.12, 0.8)
    ta = w("apart") - 0.04
    stab(b, ta, [41, 48, 53, 57, 65], 0.5)
    drum(b, ta, 41, 0.6)
    b.add("cymbal", I.cymbal(0.3, _r()), ta)
    cut(b, S(7)[1] - 0.04)
    b.cues.append((t4, "valve: tiptoe plucks and a soft tuba as the mayor strolls up, glock on 'trick', silence for the hiss over a faint pad, then a stab, drum and cymbal on 'apart'"))

    # ============ LAUGH: a sagging chord on 'unluckily', the tune bouncy on fife over a quick oom-pah, glock on his 'pump'
    t5 = S(8)[0] + 0.05
    stab(b, w("unluckily") - 0.04, [41, 48, 51, 56], 0.36, fall=3.0)
    tl = w("everyone") - 0.1
    band(b, tl, S(8)[1] - 0.1, 0.42, 0.3, "light", 0.32, [1, 2, 7, 8])
    melody(b, "fife", before(theme(tl, [1, 2, 7, 8]), S(8)[1] - 0.15), 0.4, 0, "fife", 0.1)
    sparkle(b, w("pump2") - 0.05, (84, 89, 93, 96), 0.36)
    cut(b, S(8)[1] - 0.04)
    b.cues.append((t5, "laugh: a sagging chord on 'unluckily', then the tune bouncy on fife over a quick oom-pah as the town laughs, glock on 'pump'"))

    # ============ EXPLAIN: vibes and musicbox under the cards, a glock on 'never' and 'pins'
    t6 = S(9)[0] + 0.1
    e6 = S(11)[1] - 0.1
    th6 = before(theme(t6, ALL, stretch=1.2), e6)
    melody(b, "vibes", th6, 0.24, 0, "vibes")
    pads(b, t6, ["F", "C7", "Bb", "F", "Gm7", "C7", "F"], (e6 - t6) / 7, 0.2, 0.8)
    k = 0
    while t6 + k * Q < e6:
        b.add("pluck", I.pluck(F([53, 60][k % 2]), 0.16, _r(), dur=0.3), t6 + k * Q, 0.2 * np.sin(k))
        k += 1
    sparkle(b, w("never") - 0.05, (84, 89, 93), 0.32)
    sparkle(b, w("pins") - 0.05, (84, 88, 91), 0.32)
    cut(b, e6 + 0.06)
    b.cues.append((t6, "explain: the tune slow on vibes over soft pads and a quarter-note pluck, glock on 'never' and 'pins'"))

    # ============ SKY: rising pads and a timpani crescendo as the whole sky presses; a hit on 'beat'
    t7 = S(12)[0] + 0.1
    tb = w("beat") - 0.05
    pads(b, t7, ["Dm", "Bb", "Gm7", "C7"], (tb - t7) / 4, 0.26, 0.6)
    k = 0
    while t7 + k * Q / 2 < tb - 0.1:
        drum(b, t7 + k * Q / 2, 36 + (k // 8) * 2, 0.18 + 0.4 * (k * Q / 2) / (tb - t7))
        k += 1
    stab(b, tb, [41, 48, 53, 57, 65], 0.52)
    b.add("cymbal", I.cymbal(0.32, _r()), tb)
    drum(b, tb, 41, 0.62)
    cut(b, S(12)[1] - 0.04)
    b.cues.append((t7, "sky: rising pads over a timpani crescendo as the sky presses, a full stab, cymbal and drum on 'beat'"))

    # ============ SHOW: the tune broad and golden on horn over the band
    t8 = S(13)[0] + 0.05
    e8 = S(13)[1] - 0.08
    band(b, t8, e8, 0.44, 0.32, "light", 0.3, [5, 6])
    horn(b, before(theme(t8, [5, 6]), e8), 0.48)
    melody(b, "fife", before(theme(t8, [5, 6]), e8), 0.3, 12, "fife", 0.1)
    cut(b, e8 + 0.04)
    b.cues.append((t8, "show: bars 5-6 of the tune broad on horn and fife over the band, golden"))

    # ============ MUSEUM: the tune's opening on musicbox over a pad
    t9 = S(14)[0] + 0.05
    e9 = S(14)[1] - 0.1
    melody(b, "musicbox", before(theme(t9, [1, 2], stretch=0.9), e9), 0.28, 12, "musicbox", 0.1)
    pads(b, t9, ["F"], e9 - t9, 0.2, 0.4)
    cut(b, e9 + 0.06)
    b.cues.append((t9, "museum: the tune's opening on musicbox over a soft pad"))

    # ============ FINALE: the tune slow and warm on soft horn and musicbox, glock on 'sugar', a two-note button on 'back'
    t10 = S(15)[0] + 0.1
    stop = w("back") - 0.35
    th = before(theme(t10, ALL, stretch=1.25), stop)
    horn(b, th, 0.36, 0, 0.0, "soft"); melody(b, "musicbox", th, 0.2, 12, "musicbox", -0.1)
    pads(b, t10, ["F", "Bb", "F", "C7", "F", "Gm7", "C7"], (stop - t10) / 7, 0.28, 1.0)
    sparkle(b, w("sugar") - 0.05, (84, 89, 93), 0.32)
    cut(b, stop)
    d = w("back")
    b.add("pluck", I.pluck(F(72), 0.42, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.25, 0.0)
    b.add("pad", I.pad([F(41), F(53), F(60), F(69)], max(0.5, T.DUR - d - 0.3), 0.32, _r(), att=0.05), d + 0.25)
    drum(b, d + 0.25, 41, 0.4)
    sparkle(b, d + 0.3, (84, 89, 93), 0.32)
    b.cues.append((t10, "finale: the tune slow and warm on soft horn and musicbox over wide pads, glock on 'sugar', a two-note button on 'back'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
