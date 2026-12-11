# Original score for "The Day the Army Switched Off Niagara Falls" (1969), composed and synthesized here: our own brisk
# 8-bar Army-band tune in F major (120 bpm; F-F-G-A-F, Bb-A-G-F over Bb, E-G-C-Bb over C7, A home; then F-A-C-C-Bb-A,
# A-F-D-F over Dm, G-E-C-E over C7, F). Following the picture: low pads and a creeping climb under the roar of the hook,
# a falling stab as the switch is thrown | plucks of the tune over the falls, a stab on 'problem', a climb to the
# rockfalls with a stab + cymbal on 'crashed', a falling stab on 'drop', a stab on 'nobody' | the Army: plucks at the
# camp, then the band and the tune on horn as the trucks build the dam, stabs on 'dumped' and 'rock', a cymbal on 'dam'
# | the dry falls: a falling stab on 'trickle', glassy pads and glock in the quiet gorge, a stab on 'question', glock on
# 'leave', plucks of the tune for the survey, a falling stab on 'tips' | a climb to 'roared', a stab + cymbal, the band
# and the tune home on horn and fife, a two-note button on 'standing'.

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
    "F": dict(oom=(41, 48), pah=[65, 69, 72], hi=[69, 72, 77]),
    "Bb": dict(oom=(46, 41), pah=[65, 70, 74], hi=[70, 74, 77]),
    "C7": dict(oom=(36, 43), pah=[64, 67, 70], hi=[67, 70, 76]),
    "Dm": dict(oom=(38, 45), pah=[65, 69, 74], hi=[69, 74, 77]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

THEME = [
    (1, 0, 1, 77), (1, 1, .5, 77), (1, 1.5, .5, 79), (1, 2, 1, 81), (1, 3, 1, 77),
    (2, 0, 1.5, 82), (2, 1.5, .5, 81), (2, 2, 1, 79), (2, 3, 1, 77),
    (3, 0, 1, 76), (3, 1, 1, 79), (3, 2, 1.5, 84), (3, 3.5, .5, 82),
    (4, 0, 3, 81), (4, 3, 1, 72),
    (5, 0, .5, 77), (5, .5, .5, 81), (5, 1, 1, 84), (5, 2, .5, 84), (5, 2.5, .5, 82), (5, 3, 1, 81),
    (6, 0, 1, 81), (6, 1, 1, 77), (6, 2, 1, 74), (6, 3, 1, 77),
    (7, 0, 1.5, 79), (7, 1.5, .5, 76), (7, 2, 1, 72), (7, 3, 1, 76),
    (8, 0, 3, 77),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["F"] * 4, 6: ["Dm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("trouble", T.FLASH, S(9)[1]), ("army", S(10)[0], S(13)[1]), ("dry", S(14)[0], S(21)[1]),
    ("ending", S(22)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [46, 62, 65, 70], "C7": [36, 58, 64, 67], "Dm": [38, 57, 62, 65]}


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

    def climb(t0, t1, m0=50, vel=0.2, step=1, every=8):
        """a creeping tremolo climb: repeated eighths rising a semitone every `every` eighths"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / every)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: low pads and a creeping climb under the roar, a falling stab as the switch is thrown, a roll into the flash
    t0 = 0.05
    stop = T.FLASH - 0.45
    pads(b, t0, ["Dm", "C7"], (stop - t0) / 2, 0.13, 0.3)
    climb(t0 + 0.1, w("switched") - 0.1, 50, 0.13, 1, 3)
    stab(b, w("switched") - 0.03, [38, 45, 50, 53], 0.32, fall=3.0)
    drum(b, w("switched") - 0.03, 38, 0.4)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: low pads and a creeping climb, a falling stab on 'switched', a roll into the flash"))

    # ============ TROUBLE: plucks of the tune over the falls, a stab on 'problem'; a climb to the rockfalls, a stab + cymbal
    # on 'crashed', a stab on 'high'; the half card, a falling stab on 'drop'; pads and a climb under the curtain, a stab on 'nobody'
    t1 = T.FLASH + 0.05
    e1 = S(3)[1] - 0.06
    plucks(b, before(theme(t1, [1, 2, 3, 4], stretch=0.8), w("problem") - 0.15), 0.2)
    pads(b, t1, ["F", "Bb", "C7"], (e1 - t1) / 3, 0.11, 0.6)
    stab(b, w("problem") - 0.03, [38, 45, 50, 53], 0.32)
    cut(b, e1)
    t2 = S(4)[0] + 0.05
    pads(b, t2, ["Dm", "C7"], (w("crashed") - t2) / 2, 0.13, 0.5)
    climb(t2, w("crashed") - 0.08, 47, 0.14, 1, 3)
    stab(b, w("crashed") - 0.03, [36, 43, 48, 52, 55], 0.4, fall=2.0)
    b.add("cymbal", I.cymbal(0.26, _r()), w("crashed") - 0.03)
    t3 = w("crashed") + 0.5
    e3 = S(6)[1] - 0.06
    pads(b, t3, ["Dm", "Bb"], (e3 - t3) / 2, 0.12, 0.6)
    stab(b, w("high") - 0.03, [41, 48, 53, 57], 0.3)
    cut(b, e3)
    t4 = S(7)[0] + 0.05
    plucks(b, [(t4 + k * Q / 2, Q / 2, [65, 69, 72, 69][k % 4]) for k in range(int((w("drop") - 0.15 - t4) / (Q / 2)))], 0.15)
    stab(b, w("drop") - 0.03, [38, 45, 50, 53], 0.32, fall=3.0)
    cut(b, S(7)[1] - 0.06)
    t5 = S(8)[0] + 0.05
    e5 = S(9)[1] - 0.06
    pads(b, t5, ["Dm", "C7", "Dm"], (e5 - t5) / 3, 0.13, 0.6)
    climb(t5, w("nobody") - 0.08, 50, 0.13, 1, 4)
    stab(b, w("nobody") - 0.03, [40, 47, 52, 55], 0.3)
    cut(b, e5)
    b.cues.append((t1, "trouble: plucks of the tune, a stab on 'problem', a climb and a stab + cymbal on 'crashed', a falling stab on 'drop', a stab on 'nobody'"))

    # ============ ARMY: plucks at the camp, glock on 'decided'; the band and the tune on horn as the trucks build the dam,
    # stabs on 'dumped' and 'rock', a cymbal on 'dam'; the sand card on plucks
    t6 = S(10)[0] + 0.05
    e6 = S(10)[1] - 0.06
    plucks(b, before(theme(t6, [1, 2, 3, 4], stretch=0.9), e6 - 0.1), 0.2)
    pads(b, t6, ["F", "Bb", "C7"], (e6 - t6) / 3, 0.11, 0.6)
    sparkle(b, w("decided") - 0.04, (81, 84, 89), 0.24)
    cut(b, e6)
    t7 = S(11)[0] + 0.05
    e7 = S(12)[1] - 0.06
    band(b, t7, e7 + 0.4, 0.28, 0.2, "light", 0.22, ALL)
    horn(b, before(theme(t7, ALL, stretch=0.8), e7 - 0.1), 0.26)
    stab(b, w("dumped") - 0.03, [41, 48, 53, 57], 0.3)
    stab(b, w("rock2") - 0.03, [43, 50, 55, 58], 0.3)
    b.add("cymbal", I.cymbal(0.22, _r()), w("dam") - 0.03)
    cut(b, e7)
    t8 = S(13)[0] + 0.05
    e8 = S(13)[1] - 0.06
    plucks(b, before(theme(t8, [5, 6, 7, 8], stretch=0.9), e8 - 0.1), 0.18)
    pads(b, t8, ["F", "Dm", "C7", "F"], (e8 - t8) / 4, 0.1, 0.6)
    sparkle(b, w("wall") - 0.04, (81, 84, 89), 0.22)
    cut(b, e8)
    b.cues.append((t6, "army: plucks at the camp, the band and the tune on horn for the dam, stabs on 'dumped' and 'rock', a cymbal on 'dam'"))

    # ============ DRY: a falling stab on 'trickle', glassy pads and glock in the quiet gorge, a climb to 'question' and a
    # stab, glock on 'leave', plucks of the tune for the survey, glock on 'fortune', a climb and a falling stab on 'tips'
    t9 = S(14)[0] + 0.05
    pads(b, t9, ["F", "Bb"], (w("trickle") - t9) / 2, 0.11, 0.6)
    stab(b, w("trickle") - 0.03, [41, 48, 53, 57], 0.3, fall=3.0)
    t10 = w("trickle") + 0.4
    e10 = S(16)[1] - 0.06
    pads(b, t10, ["Dm", "Bb", "F", "C7"], (e10 - t10) / 4, 0.12, 0.8)
    for k in range(int((e10 - t10) / (2 * Q))):
        b.add("vibes", I.glock(F([77, 81, 84, 81][k % 4]), 0.14, _r()), t10 + k * 2 * Q, 0.2 * (-1) ** k)
    cut(b, e10)
    t11 = S(17)[0] + 0.05
    climb(t11, w("question") - 0.08, 50, 0.13, 1, 4)
    pads(b, t11, ["Dm"], S(17)[1] - t11, 0.12, 0.6)
    stab(b, w("question") - 0.03, [40, 47, 52, 55], 0.3)
    cut(b, S(17)[1] - 0.06)
    t12 = S(18)[0] + 0.05
    pads(b, t12, ["C7", "F"], (S(18)[1] - t12) / 2, 0.1, 0.6)
    sparkle(b, w("leave") - 0.04, (81, 84, 89, 93), 0.28)
    cut(b, S(18)[1] - 0.06)
    t13 = S(19)[0] + 0.05
    e13 = S(20)[1] - 0.06
    plucks(b, before(theme(t13, ALL, stretch=0.85), e13 - 0.1), 0.2)
    pads(b, t13, ["F", "Bb", "C7", "F"], (e13 - t13) / 4, 0.1, 0.6)
    sparkle(b, w("fortune") - 0.04, (84, 89, 93), 0.26)
    cut(b, e13)
    t14 = S(21)[0] + 0.05
    e14 = S(21)[1] - 0.06
    plucks(b, [(t14 + k * Q / 2, Q / 2, [65, 69, 72, 69][k % 4]) for k in range(int((w("take") - 0.1 - t14) / (Q / 2)))], 0.14)
    climb(w("take"), w("tips") - 0.08, 50, 0.13, 1, 3)
    stab(b, w("tips") - 0.03, [38, 45, 50, 53], 0.34, fall=3.0)
    cut(b, e14)
    b.cues.append((t9, "dry: a falling stab on 'trickle', glassy pads and glock, a stab on 'question', glock on 'leave', plucks for the survey, a falling stab on 'tips'"))

    # ============ ENDING: a climb to 'roared', a stab + cymbal, the band and the tune home on horn and fife, a button on 'standing'
    t15 = S(22)[0] + 0.05
    climb(t15, w("roared") - 0.08, 53, 0.14, 1, 3)
    stab(b, w("roared") - 0.03, [41, 48, 53, 57, 60], 0.38)
    b.add("cymbal", I.cymbal(0.26, _r()), w("roared") - 0.03)
    t16 = w("roared") + 0.3
    stop = w("standing") - 0.4
    band(b, t16, stop, 0.24, 0.16, "light", 0.14, ALL)
    th = before(theme(t16, ALL, stretch=0.8), stop - 0.1)
    horn(b, th, 0.26)
    melody(b, "fife", th, 0.15, 0, "fife", -0.1)
    cut(b, stop)
    d = min(T.DUR - 1.0, w("standing") + 0.05)
    b.add("pluck", I.pluck(F(72), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.12, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.12)
    drum(b, d + 0.12, 41, 0.4)
    b.cues.append((t15, "ending: a climb and a stab + cymbal on 'roared', the band and the tune home on horn and fife, a button on 'standing'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
