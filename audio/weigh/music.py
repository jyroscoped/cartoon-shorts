# Original score for "The Frog That Wasn't Electric" (Galvani's kicking frog legs in Bologna, Volta's copper-and-zinc
# pile, the first battery), composed and synthesized here: our own bouncy 8-bar tune in F major (116 bpm) that skips
# up C-F-E-F to A and leans down over Bb, climbs over C7, sighs over Dm, then leaps to the high C over F, falls through
# Gm and C7 and lands home on F; on musicbox, fife, vibes, horn and pluck, following the picture: sparks and a creeping
# climb under the pile, a stab and cymbal on 'legs' | the tune on musicbox over a light oom-pah for Bologna, a climb as
# the hook swings to the iron, a stab on 'kicked', a sagging horn on 'nothing', the tune on fife for the thrilled
# Galvani | vibes for Volta, glock on 'kicked too', a falling stab on 'unluckily' | soft pads and plucks under the cards
# | a climb rising disc by disc under the pile, a stab + cymbal on 'pushed', the tune on horn | glock on 'arrived', a
# stab on 'Galvanism' | soft pads for the nerves | the tune home on horn and fife at sunset, a deflating bend on
# 'power anything', a two-note button.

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
M.Q = Q = 60 / 116        # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(41, 48), pah=[65, 69, 72], hi=[69, 72, 77]),
    "Bb": dict(oom=(34, 41), pah=[65, 70, 74], hi=[70, 74, 77]),
    "C7": dict(oom=(36, 43), pah=[64, 67, 70], hi=[67, 70, 76]),
    "Dm": dict(oom=(38, 45), pah=[65, 69, 74], hi=[69, 74, 77]),
    "Gm": dict(oom=(43, 50), pah=[67, 70, 74], hi=[70, 74, 79]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: bar 1 skips up C-F-E-F to A and back to F, 2 leans D-F-D down to Bb over Bb, 3 climbs C-E-G-E-C over C7,
# 4 sighs D-C-A over Dm; bar 5 leaps C-F-A to the high C, 6 falls G-D-Bb-D over Gm, 7 E-C-Bb-E over C7, 8 lands on F
THEME = [
    (1, 0, .5, 72), (1, .5, .5, 77), (1, 1, .5, 76), (1, 1.5, .5, 77), (1, 2, 1, 81), (1, 3, 1, 77),
    (2, 0, 1, 74), (2, 1, .5, 77), (2, 1.5, .5, 74), (2, 2, 2, 70),
    (3, 0, .5, 72), (3, .5, .5, 76), (3, 1, 1, 79), (3, 2, 1, 76), (3, 3, 1, 72),
    (4, 0, 1.5, 74), (4, 1.5, .5, 72), (4, 2, 2, 69),
    (5, 0, .5, 72), (5, .5, .5, 77), (5, 1, .5, 81), (5, 1.5, .5, 84), (5, 2, 2, 81),
    (6, 0, 1, 79), (6, 1, 1, 74), (6, 2, 1, 70), (6, 3, 1, 74),
    (7, 0, 1.5, 76), (7, 1.5, .5, 72), (7, 2, 1, 70), (7, 3, 1, 76),
    (8, 0, 3, 77), (8, 3, 1, 60),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["Dm"] * 4, 5: ["F"] * 4, 6: ["Gm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("galvani", T.FLASH, S(5)[1]), ("volta", S(6)[0], S(8)[1]), ("cards", S(9)[0], S(11)[1]),
    ("pile", S(12)[0], S(13)[1]), ("news", S(14)[0], S(16)[1]), ("ending", S(17)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [46, 62, 65, 70], "C7": [36, 58, 64, 67], "Dm": [38, 57, 62, 65], "Gm": [43, 58, 62, 67]}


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

    # ============ HOOK: a low pad and a crackly creeping climb under the pile, glock sparks, a stab + cymbal on 'legs'
    t0 = 0.05
    pads(b, t0, ["Dm"], w("legs") - t0, 0.16, 0.3)
    climb(t0, w("legs") - 0.08, 41, 0.17, 1, 4)
    sparkle(b, w("battery") - 0.04, (84, 89, 93), 0.26)
    stab(b, w("legs") - 0.03, [41, 48, 53, 57, 60], 0.42)
    b.add("cymbal", I.cymbal(0.22, _r()), w("legs") - 0.03)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a low pad and a creeping climb under the pile, glock sparks, a stab and cymbal on 'legs', a roll into the flash"))

    # ============ GALVANI: the tune on musicbox over a light oom-pah for Bologna and the railing; a climb as the hook
    # swings to the iron, a stab + cymbal on 'kicked'; a sagging horn on 'nothing'; the tune on fife for the thrilled
    # Galvani, glock on 'electricity'
    t1 = T.FLASH + 0.05
    e1 = w("whenever") - 0.08
    band(b, t1, e1 + 0.4, 0.28, 0.2, "light", 0.18, [1, 2, 3, 4])
    melody(b, "musicbox", before(theme(t1, [1, 2, 3, 4]), e1 - 0.1), 0.26, 0, "musicbox", 0.1)
    plucks(b, before(theme(t1, [1, 2, 3, 4], -12), e1 - 0.1), 0.14)
    cut(b, e1)
    climb(w("whenever") + 0.05, w("kicked") - 0.08, 48, 0.15, 1, 3)
    stab(b, w("kicked") - 0.03, [41, 48, 53, 57, 60], 0.4)
    b.add("cymbal", I.cymbal(0.22, _r()), w("kicked") - 0.03)
    cut(b, S(3)[1] - 0.06)
    bent(b, w("nothing") - 0.03, 69, 0.8, -300, 0.3, 0.3)
    t2 = S(5)[0] + 0.05
    e2 = S(5)[1] - 0.06
    band(b, t2, e2 + 0.4, 0.3, 0.22, "light", 0.2, [5, 6, 7, 8, 1, 2, 3, 4])
    melody(b, "fife", before(theme(t2, [5, 6, 7, 8, 1, 2, 3, 4]), e2 - 0.1), 0.2, 0, "fife", -0.1)
    sparkle(b, w("electricity") - 0.04, (81, 84, 89, 93), 0.3)
    sparkle(b, w("battery2") - 0.04, (77, 81, 84), 0.26)
    cut(b, e2)
    b.cues.append((t1, "galvani: the tune on musicbox over a light oom-pah, a climb to the iron, a stab on 'kicked', a sagging horn on 'nothing', the tune on fife for 'thrilled'"))

    # ============ VOLTA: the tune on vibes as he reads, glock on 'kicked too', a falling stab on 'unluckily', pads in Gm
    t3 = S(6)[0] + 0.05
    e3 = w("luckily") - 0.06
    melody(b, "vibes", before(theme(t3, [1, 2]), e3 - 0.1), 0.24, 0, "vibes")
    pads(b, t3, ["F", "Bb"], (e3 - t3) / 2, 0.15, 0.6)
    chug(t3, e3, 0.12, (53, 60))
    cut(b, e3)
    plucks(b, [(w("luckily") + k * Q / 2, Q / 2, [72, 77, 81, 84][k % 4]) for k in range(int((w("unluckily") - w("luckily")) / (Q / 2)))], 0.2)
    sparkle(b, w("kicked2") - 0.04, (81, 84, 89), 0.3)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [43, 50, 55, 58], 0.34, fall=3.0)
    pads(b, w("unluckily") + 0.5, ["Gm", "Dm"], (S(8)[1] - w("unluckily") - 0.6) / 2, 0.14, 0.6)
    cut(b, S(8)[1] - 0.06)
    b.cues.append((t3, "volta: vibes as he reads, plucks and glock on 'luckily ... kicked too', a falling stab on 'unluckily', soft pads"))

    # ============ CARDS: soft pads and plucks; glock on 'current', on 'wiggles', on 'wiggled'
    t4 = S(9)[0] + 0.08
    e4 = S(11)[1] - 0.06
    pads(b, t4, ["F", "C7", "Dm", "Bb", "F", "C7"], (e4 - t4) / 6, 0.15, 0.6)
    plucks(b, [(t4 + k * Q, Q, [65, 69, 72, 69][k % 4]) for k in range(int((e4 - t4) / Q))], 0.18)
    for k in ("current", "wiggles", "wiggled"):
        sparkle(b, w(k) - 0.04, (81, 84, 89), 0.26)
    cut(b, e4)
    b.cues.append((t4, "cards: soft pads and plucks, glock on 'current', 'wiggles', 'wiggled'"))

    # ============ PILE: a climb rising disc by disc, a stab + cymbal on 'pushed', the tune on horn over the band
    t5 = S(12)[0] + 0.05
    plucks(b, [(t5 + k * Q / 2, Q / 2, [60, 65, 69, 65][k % 4]) for k in range(int((w("stacked") - t5) / (Q / 2)))], 0.16)
    stab(b, w("entirely") - 0.03, [41, 48, 53], 0.26)
    climb(w("stacked") + 0.05, w("pushed") - 0.08, 41, 0.16, 1, 4)
    pads(b, w("stacked"), ["F", "Bb", "C7"], (w("pushed") - w("stacked")) / 3, 0.13, 0.6)
    stab(b, w("pushed") - 0.03, [41, 48, 53, 57, 65], 0.42)
    b.add("cymbal", I.cymbal(0.24, _r()), w("pushed") - 0.03)
    t5b = w("pushed") + 0.25
    e5 = S(13)[1] - 0.06
    band(b, t5b, e5 + 0.4, 0.3, 0.2, "light", 0.2, [5, 6, 7, 8])
    horn(b, before(theme(t5b, [5, 6]), e5 - 0.1), 0.3)
    cut(b, e5)
    b.cues.append((t5, "pile: plucks, a climb rising disc by disc, a stab and cymbal on 'pushed', the tune on horn over the band"))

    # ============ NEWS: plucks as the letter flies, glock + stab on 'arrived'; a stab on 'Galvanism'; soft pads for nerves
    t6 = S(14)[0] + 0.05
    e6 = w("arrived") - 0.06
    plucks(b, before(theme(t6, [1, 2, 3], stretch=0.75), e6 - 0.1), 0.22)
    pads(b, t6, ["F", "Bb", "C7"], (e6 - t6) / 3, 0.14, 0.6)
    cut(b, e6)
    stab(b, w("arrived") - 0.03, [41, 48, 53, 57, 60], 0.36)
    sparkle(b, w("arrived") - 0.03, (77, 81, 84, 89), 0.3)
    melody(b, "musicbox", before(theme(w("arrived") + 0.6, [5, 6], stretch=0.9), w("galvanism") - 0.15), 0.22, 0, "musicbox", 0.1)
    cut(b, w("galvanism") - 0.06)
    stab(b, w("galvanism") - 0.03, [46, 53, 58, 62], 0.36)
    sparkle(b, w("rival") - 0.04, (77, 81, 84), 0.26)
    cut(b, S(15)[1] - 0.06)
    t7 = S(16)[0] + 0.05
    e7 = S(16)[1] - 0.06
    pads(b, t7, ["Dm", "Bb"], (e7 - t7) / 2, 0.15, 0.7)
    plucks(b, [(t7 + k * Q / 2, Q / 2, [74, 77, 81, 77][k % 4]) for k in range(int((e7 - t7) / (Q / 2)))], 0.15)
    sparkle(b, w("signals") - 0.04, (84, 89, 93), 0.26)
    cut(b, e7)
    b.cues.append((t6, "news: plucks as the letter flies, a stab and glock on 'arrived', musicbox, a stab on 'Galvanism', soft pads for the nerves"))

    # ============ ENDING: the tune home on horn and fife at sunset, a deflating bend on 'power anything', a button
    t8 = S(17)[0] + 0.05
    stop = w("enough") - 0.05
    band(b, t8, stop, 0.28, 0.2, "light", 0.16, [5, 6, 7, 8])
    th = before(theme(t8, [5, 6, 7, 8], stretch=0.62), stop - 0.1)
    horn(b, th, 0.3)
    melody(b, "fife", th, 0.18, 0, "fife", -0.1)
    sparkle(b, w("electric") - 0.04, (81, 84, 89), 0.26)
    cut(b, stop)
    bent(b, w("power") - 0.03, 72, 0.9, -500, 0.25, 0.32)
    d = min(T.DUR - 1.0, w("anything") + 0.5)
    b.add("pluck", I.pluck(F(60), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(65), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 41, 0.4)
    b.cues.append((t8, "ending: the tune home on horn and fife, glock on 'electric', a deflating bend on 'power anything', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
