# Original score for "The Wave That Wouldn't Stop" (Union Canal, 1834: the hump of water a stopped boat leaves behind,
# chased on horseback), composed and synthesized here: our own flowing 8-bar canal tune in G major (112 bpm) on horn and
# fife over a tuba oom-pah, following the picture: a galloping pluck-and-tuba figure in the hook, a stab on "wave" | the
# tune gently on horn by the towpath | on fife behind the tow horses, cut dead on "stops" | a swelling pad and roll as the
# water piles up, a stab as it rolls away | wondering vibes beside the smooth hump, dying away with the ordinary ripples,
# a pulse coming back on "this one" | the chase as a quick march, sagging on "loses" | musicbox at the tank | a grumbling
# tuba for the doubters | vibes and pluck under the explainer cards | blinking plucks for the computer, musicbox for the
# fibre | the tune broad at the naming, cymbal on "named" | slow and warm over the road, a two-note button after "cars".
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
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "D7": dict(oom=(38, 45), pah=[54, 57, 60], hi=[60, 62, 66]),
    "Em": dict(oom=(40, 47), pah=[55, 59, 64], hi=[59, 64, 67]),
    "Am7": dict(oom=(45, 40), pah=[55, 60, 64], hi=[60, 64, 69]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi), G major: a rolling, dotted tune (a swell and a slide), a half cadence
# on D in bar 4, up to the high B in bar 5, home in bar 8
THEME = [
    (1, 0, 1.5, 74), (1, 1.5, .5, 71), (1, 2, 1, 67), (1, 3, 1, 71),
    (2, 0, 1.5, 72), (2, 1.5, .5, 76), (2, 2, 2, 74),
    (3, 0, 1.5, 76), (3, 1.5, .5, 72), (3, 2, 1, 69), (3, 3, 1, 72),
    (4, 0, .5, 71), (4, .5, .5, 72), (4, 1, 1, 74), (4, 2, 2, 69),
    (5, 0, 1.5, 74), (5, 1.5, .5, 79), (5, 2, 1, 83), (5, 3, 1, 79),
    (6, 0, .5, 76), (6, .5, .5, 79), (6, 1, 1, 81), (6, 2, 1, 79), (6, 3, 1, 76),
    (7, 0, 1, 74), (7, 1, .5, 71), (7, 1.5, .5, 72), (7, 2, 1, 69), (7, 3, 1, 66),
    (8, 0, 2, 67), (8, 2, 1, 62), (8, 3, 1, 67),
]
CHB = {1: ["G"] * 4, 2: ["C", "C", "G", "G"], 3: ["C", "C", "Am7", "Am7"], 4: ["G", "G", "D7", "D7"],
       5: ["G"] * 4, 6: ["C", "C", "Am7", "Am7"], 7: ["G", "G", "D7", "D7"], 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("towpath", T.FLASH, S(2)[1]), ("boat", S(3)[0], S(4)[1]), ("hump", S(5)[0], S(6)[1]),
    ("chase", S(7)[0], S(8)[1]), ("tank", S(9)[0], S(10)[1]), ("explain", S(11)[0], S(14)[1]), ("science", S(15)[0], S(16)[1]),
    ("naming", *S(17)), ("finale", S(18)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 55, 59, 62], "C": [36, 52, 55, 60], "D7": [38, 54, 57, 60], "Em": [40, 52, 55, 59], "Am7": [45, 55, 60, 64]}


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


def sparkle(b, t, notes=(79, 83, 86, 91), vel=0.4, p=0.2):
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

    def gallop_fig(t0, t1, vel=0.3, root=(43, 43, 38, 43)):
        step = 0.4545                                  # one stride of the horse
        k = 0
        while t0 + k * step < t1 - 0.1:
            for d, v, m in ((0.0, 0.6, 62), (0.085, 0.8, 67), (0.17, 1.0, 71)):
                b.add("pluck", I.pluck(F(m), vel * v, _r(), dur=0.2), t0 + k * step + d, 0.2 * np.sin(k))
            b.add("tuba", I.brass(F(root[(k // 2) % len(root)]), 0.2, vel * 0.9, _r(), "tuba", scoop=-20), t0 + k * step + 0.17, -0.1)
            k += 1

    # ============ HOOK
    t0 = 0.05
    tw = w("wave") - 0.05
    gallop_fig(t0, T.FLASH - 0.4, 0.3)
    pads(b, t0, ["Em", "D7"], (T.FLASH - t0) / 2, 0.2, 0.4)
    roll(b, tw - 0.7, tw - 0.02, 0.08, 0.34)
    stab(b, tw, [43, 50, 55, 59, 62], 0.42)
    b.add("cymbal", I.cymbal(0.22, _r()), tw)
    th0 = w("horseback")
    horn(b, [(th0, Q, 67), (th0 + Q, Q, 71), (th0 + 2 * Q, 1.6 * Q, 74)], 0.36)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.38, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a galloping pluck-and-tuba figure over dark pads, a roll into a stab and cymbal on 'wave', a horn call on 'horseback', a roll into the flash"))

    # ============ TOWPATH: the tune gently on soft horn over a light band
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.08
    band(b, t1, e1, 0.34, 0.26, "light", 0.22)
    horn(b, before(theme(t1, ALL), e1), 0.4, 0, 0.05, "soft")
    sparkle(b, w("russell") - 0.05, (86, 91, 95), 0.32)
    sparkle(b, w("faster") - 0.05, (83, 86, 91, 95), 0.3)
    cut(b, e1 + 0.04)
    b.cues.append((t1, "towpath: the tune gently on soft horn over a light oom-pah, glock on 'Russell' and 'faster'"))

    # ============ BOAT: the tune on fife behind the horses, cut dead on 'stops'; the water piles up; a stab as it rolls off
    t2 = S(3)[0] + 0.05
    ts = w("stops") - 0.12
    band(b, t2, ts, 0.4, 0.3, "light", 0.3, [1, 2])
    melody(b, "fife", before(theme(t2, ALL), ts - 0.05), 0.4, 0, "fife", 0.1)
    cut(b, ts)
    melody(b, "vibes", [(w("stops") + 0.25, 0.5, 74), (w("stops") + 0.25 + Q * 0.6, 0.9, 73)], 0.26, 0, "vibes")
    tr = w("rolls") - 0.08
    tp = w("pushing") - 0.1
    pads(b, tp, ["Em", "C", "D7"], (tr - tp) / 3, 0.24, 0.5)
    roll(b, w("piles") - 0.1, tr - 0.02, 0.08, 0.42)
    k = 0
    while tp + k * Q / 2 < tr - 0.1:
        b.add("pluck", I.pluck(F(55 + 2 * (k // 2)), 0.18 + 0.015 * k, _r(), dur=0.25), tp + k * Q / 2, 0.2 * np.sin(k))
        k += 1
    stab(b, tr, [43, 50, 55, 59, 67], 0.46)
    b.add("cymbal", I.cymbal(0.26, _r()), tr)
    drum(b, tr, 43, 0.55)
    horn(b, before(theme(tr + 0.25, [5]), S(4)[1] - 0.08), 0.4)
    cut(b, S(4)[1] - 0.04)
    b.cues.append((t2, "boat: the tune on fife over an oom-pah, cut dead on 'stops' for a vibes pair; rising plucks and a roll as the water piles up, a stab, cymbal and the high bar on horn as it rolls away"))

    # ============ HUMP: wondering vibes; dying away with the ordinary ripples; a pulse back on 'this one'
    t3 = S(5)[0] + 0.05
    tf = S(6)[0]
    melody(b, "vibes", before(theme(t3, [1, 2, 3], stretch=1.15), tf - 0.1), 0.28, 0, "vibes")
    pads(b, t3, ["G", "C", "Am7"], (tf - t3) / 3, 0.22, 0.6)
    sparkle(b, w("smooth") - 0.05, (86, 91, 95), 0.28)
    for k, m in enumerate([79, 76, 74, 71, 67]):
        melody(b, "vibes", [(fr(655) + 0.32 * k, 0.4, m)], 0.3 - 0.05 * k, 0, "vibes", 0.1)
    tg = w("thisone") - 0.1
    cut(b, tg - 0.15)
    k = 0
    while tg + k * Q / 2 < S(6)[1] - 0.1:
        b.add("tuba", I.brass(F(43 if k % 2 == 0 else 50), 0.22, 0.2 + 0.03 * k, _r(), "tuba", scoop=-16), tg + k * Q / 2, -0.1)
        k += 1
    pads(b, tg, ["D7"], S(6)[1] - tg, 0.24, 0.6)
    cut(b, S(6)[1] - 0.04)
    b.cues.append((t3, "hump: the tune slow on vibes over pads, a falling line fading with the ordinary ripples, silence, then a building tuba pulse on 'this one'"))

    # ============ CHASE: rising plucks, quick gallop and the tune on horn; sag on 'loses'
    t4 = S(7)[0] + 0.05
    th = w("horse") - 0.05
    k = 0
    while t4 + k * Q / 2 < w("jumps") - 0.15:
        b.add("pluck", I.pluck(F([62, 66, 69, 74][k % 4]), 0.24, _r(), dur=0.2), t4 + k * Q / 2, 0.2)
        k += 1
    stab(b, w("jumps") - 0.05, [38, 50, 54, 57, 62], 0.42)
    roll(b, w("jumps"), th - 0.02, 0.1, 0.4)
    tl = w("loses") - 0.12
    gallop_fig(th, tl, 0.26)
    band(b, th, tl, 0.42, 0.3, "march", 0.32, [1, 2, 5, 6])
    horn(b, before(theme(th, [1, 2, 5, 6]), tl), 0.46)
    b.add("cymbal", I.cymbal(0.22, _r()), th)
    cut(b, tl)
    melody(b, "vibes", [(w("loses") - 0.04, 0.7, 71), (w("loses") + Q * 0.8, 1.2, 66)], 0.3, 0, "vibes")
    cut(b, S(8)[1] - 0.04)
    b.cues.append((t4, "chase: rising plucks, a stab on 'jumps' and a roll, then the tune on horn over gallop and march, cut for a sagging vibes pair on 'loses'"))

    # ============ TANK + DOUBT: musicbox at home; a grumbling tuba for the doubters
    t5 = S(9)[0] + 0.1
    tu = w("unluckily") - 0.1
    melody(b, "musicbox", before(theme(t5, [1, 2], stretch=0.9), tu), 0.3, 12, "musicbox", 0.1)
    pads(b, t5, ["G", "C"], (tu - t5) / 2, 0.18, 0.5)
    sparkle(b, w("home") - 0.05, (86, 91, 95), 0.3)
    cut(b, tu)
    stab(b, tu + 0.04, [40, 47, 52, 55], 0.34, fall=2.5)
    k = 0
    while w("scientists") + k * Q < w("believe") - 0.2:
        b.add("tuba", I.brass(F([40, 39, 38, 37][k % 4]), 0.35, 0.28, _r(), "tuba", scoop=-30), w("scientists") + k * Q, -0.1)
        k += 1
    stab(b, w("believe") - 0.04, [37, 49, 52, 55], 0.36, fall=3.0)
    cut(b, S(10)[1] - 0.04)
    b.cues.append((t5, "tank: the tune on musicbox over soft pads, glock on 'home'; a falling chord on 'unluckily', a slow descending tuba for the scientists, a sagging stab on 'believe'"))

    # ============ EXPLAIN: vibes and pluck under the cards
    t6 = S(11)[0] + 0.1
    e6 = S(14)[1] - 0.1
    tc = w("cancel") - 0.1
    melody(b, "vibes", before(theme(t6, ALL, stretch=1.15), tc), 0.24, 0, "vibes")
    pads(b, t6, ["G", "C", "Am7", "D7", "G"], (tc - t6) / 5, 0.2, 0.7)
    k = 0
    while t6 + k * Q < e6:
        b.add("pluck", I.pluck(F([55, 62][k % 2]), 0.16, _r(), dur=0.3), t6 + k * Q, 0.2 * np.sin(k))
        k += 1
    sparkle(b, w("faster2") - 0.05, (86, 91, 95), 0.28)
    drum(b, w("rushing") - 0.05, 38, 0.36)
    drum(b, w("catch") - 0.05, 43, 0.42)
    pads(b, tc, ["C", "D7", "G"], (e6 - tc) / 3, 0.28, 0.25)
    sparkle(b, w("cancel") - 0.05, (83, 86, 91), 0.34)
    horn(b, before(theme(w("holds") - 0.05, [8]), e6), 0.32, 0, 0.0, "soft")
    cut(b, e6 + 0.06)
    b.cues.append((t6, "explain: the tune slow on vibes over pads and a quarter-note pluck, drums on 'rushing' and 'catch', glock on 'cancel', the home bar on soft horn on 'holds'"))

    # ============ SCIENCE: blinking plucks for the computer, musicbox for the fibre
    t7 = S(15)[0] + 0.1
    tf2 = S(16)[0]
    ostinato(b, t7, tf2 - 0.1, [67, 74, 79, 74, 71, 78, 83, 78], 0.24, Q / 3)
    pads(b, t7, ["Em", "C"], (tf2 - t7) / 2, 0.2, 0.5)
    sparkle(b, w("catchup") - 0.05, (86, 91, 95), 0.32)
    e7 = S(16)[1] - 0.1
    melody(b, "musicbox", before(theme(tf2 + 0.05, [5]), e7), 0.26, 12, "musicbox", 0.1)
    pads(b, tf2, ["G", "D7"], (e7 - tf2) / 2, 0.24, 0.5)
    cut(b, e7 + 0.06)
    b.cues.append((t7, "science: quick blinking plucks for the computer, glock on 'catch up'; the high bar on musicbox over pads for the glass fibre"))

    # ============ NAMING: a roll into the broad tune, cymbal on 'named'
    t8 = S(17)[0] + 0.05
    tn = w("named") - 0.08
    pads(b, t8, ["D7"], tn - t8, 0.2, 0.4)
    roll(b, tn - 0.9, tn - 0.02, 0.08, 0.4)
    stab(b, tn, [43, 50, 55, 59, 67], 0.46)
    b.add("cymbal", I.cymbal(0.3, _r()), tn)
    e8 = S(17)[1] - 0.08
    band(b, tn, e8, 0.46, 0.34, "march", 0.36, [5, 6])
    horn(b, before(theme(tn, [5, 6]), e8), 0.48)
    melody(b, "fife", before(theme(tn, [5, 6]), e8), 0.28, 12, "fife", 0.1)
    cut(b, e8 + 0.04)
    b.cues.append((t8, "naming: a pad and roll into a stab and cymbal on 'named', then bars 5-6 broad on horn and fife over the march"))

    # ============ FINALE: slow and warm, a two-note button after 'cars'
    t9 = S(18)[0] + 0.1
    d = w("cars")
    stop = d - 0.3
    th9 = before(theme(t9, [1, 2, 7], stretch=1.1), stop)
    horn(b, th9, 0.34, 0, 0.0, "soft")
    melody(b, "musicbox", th9, 0.2, 12, "musicbox", -0.1)
    pads(b, t9, ["G", "C", "G", "D7"], (stop - t9) / 4, 0.28, 0.6)
    cut(b, stop)
    b.add("pluck", I.pluck(F(74), 0.42, _r(), dur=0.3), d + 0.45, 0.0)
    b.add("pluck", I.pluck(F(79), 0.55, _r(), dur=0.9), d + 0.82, 0.0)
    b.add("pad", I.pad([F(43), F(55), F(62), F(71)], max(0.5, T.DUR - d - 0.85), 0.32, _r(), att=0.05), d + 0.82)
    drum(b, d + 0.82, 43, 0.4)
    sparkle(b, d + 0.86, (86, 91, 95), 0.32)
    b.cues.append((t9, "finale: the tune slow and warm on soft horn and musicbox over wide pads, a two-note button after 'cars'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
