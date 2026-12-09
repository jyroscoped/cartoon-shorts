# Original score for "Why the Statue of Liberty Turned Green" (the copper statue in New York harbour, 1886-1906), composed
# and synthesized here: our own stately 8-bar tune in F major (120 bpm) that springs C-F-E-F up to the A, steps G-F-D-Bb
# over Bb, climbs C-E-G to the Bb over C7 and settles A-F-C; then runs C-D-E-F up to the high C, falls A-F-D-F over Dm,
# G-E-C-E over C7 and lands on F. Following the picture: the full band and horn for the gleaming copper in the hook |
# fireworks band and horn for the unveiling, plucks in the workshop, glock on the penny card, the band and fife aboard the
# excursion boat | grey pads as the weather moves in, a creeping climb through the time-lapse, a falling stab on 'apart' |
# pads and plucks under the science cards with glock on 'style' and 'patina' | a stab on 'damage', a light oom-pah in
# Congress, the band for the painters, a falling stab on 'sacrilege', a wilting horn on 'dropped' | storm pads, then the
# tune on horn as the armour card plays | the tune home on horn and fife at golden hour, a two-note button on 'raincoat'.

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
    (1, 0, 1, 72), (1, 1, .5, 77), (1, 1.5, .5, 76), (1, 2, 1, 77), (1, 3, 1, 81),
    (2, 0, 1.5, 79), (2, 1.5, .5, 77), (2, 2, 1, 74), (2, 3, 1, 70),
    (3, 0, 1, 72), (3, 1, .5, 76), (3, 1.5, .5, 79), (3, 2, 1.5, 82), (3, 3.5, .5, 79),
    (4, 0, 1.5, 81), (4, 1.5, .5, 77), (4, 2, 2, 72),
    (5, 0, .5, 72), (5, .5, .5, 74), (5, 1, .5, 76), (5, 1.5, .5, 77), (5, 2, 2, 84),
    (6, 0, 1, 81), (6, 1, 1, 77), (6, 2, 1, 74), (6, 3, 1, 77),
    (7, 0, 1.5, 79), (7, 1.5, .5, 76), (7, 2, 1, 72), (7, 3, 1, 76),
    (8, 0, 3, 77), (8, 3, 1, 72),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["F"] * 4, 6: ["Dm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("opening", T.FLASH, S(5)[1]), ("weather", S(6)[0], S(8)[1]), ("science", S(9)[0], S(12)[1]),
    ("trouble", S(13)[0], S(17)[1]), ("armour", S(18)[0], S(19)[1]), ("ending", S(20)[0], T.DUR),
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
    if each < 2 * att:  # libertycut: a span that is not in the cut
        return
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
    w = lambda k: fr(T.WK[k])  # libertycut: dropped moments collapse onto the next cut

    def climb(t0, t1, m0=50, vel=0.2, step=1, every=8):
        """a creeping tremolo climb: repeated eighths rising a semitone every `every` eighths"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / every)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: the band and the tune on horn for the gleaming new copper, glock on 'shiny' and 'brown', a roll into the flash
    t0 = 0.05
    stop = T.FLASH - 0.45
    band(b, t0, stop + 0.5, 0.32, 0.22, "march", 0.28, [1, 2])
    th = before(theme(t0, [1, 2], stretch=0.8), stop - 0.05)
    horn(b, th, 0.3)
    sparkle(b, w("shiny") - 0.04, (81, 84, 89), 0.26)
    sparkle(b, w("brown") - 0.04, (84, 89, 93), 0.28)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: the band and the tune on horn for the gleaming copper, glock on 'shiny' and 'brown', a roll into the flash"))

    # ============ OPENING: the unveiling with the band and the tune on horn, stab + cymbal on 'unveiled'; plucks in the workshop,
    # glock on 'copper'; glock and plucks on the penny card; the band and fife aboard the boat, glock on 'gleamed' and 'coin'
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.06
    band(b, t1, e1 + 0.4, 0.3, 0.2, "march", 0.24, [1, 2, 3, 4])
    horn(b, before(theme(t1, [1, 2, 3, 4], stretch=0.8), e1 - 0.1), 0.28)
    stab(b, w("unveiled") - 0.03, [41, 48, 53, 57, 60], 0.36)
    b.add("cymbal", I.cymbal(0.24, _r()), w("unveiled") - 0.03)
    drum(b, w("eightysix") - 0.03, 41, 0.4)
    cut(b, e1)
    t2 = S(3)[0] + 0.05
    e2 = S(3)[1] - 0.06
    plucks(b, before(theme(t2, [5, 6, 7], stretch=0.8), e2 - 0.1), 0.24)
    pads(b, t2, ["F", "Dm"], (e2 - t2) / 2, 0.12, 0.6)
    sparkle(b, w("copper") - 0.04, (81, 84, 89), 0.26)
    cut(b, e2)
    t3 = S(4)[0] + 0.05
    e3 = S(4)[1] - 0.06
    melody(b, "musicbox", before(theme(t3, [1, 2], stretch=0.9), e3 - 0.1), 0.2, 0, "musicbox", 0.1)
    pads(b, t3, ["F", "Bb"], (e3 - t3) / 2, 0.11, 0.6)
    sparkle(b, w("together") - 0.04, (81, 84, 89, 93), 0.28)
    cut(b, e3)
    t4 = S(5)[0] + 0.05
    e4 = S(5)[1] - 0.06
    band(b, t4, e4 + 0.4, 0.28, 0.2, "light", 0.2, [5, 6, 7, 8])
    melody(b, "fife", before(theme(t4, [5, 6, 7, 8], stretch=0.8), e4 - 0.1), 0.18, 0, "fife", -0.1)
    sparkle(b, w("gleamed") - 0.04, (81, 84, 89), 0.26)
    sparkle(b, w("coin") - 0.04, (84, 89, 93, 96), 0.3)
    cut(b, e4)
    b.cues.append((t1, "opening: band and horn for the unveiling, stab + cymbal on 'unveiled'; plucks in the workshop, glock on 'copper'; musicbox on the penny card; band and fife aboard, glock on 'gleamed' and 'coin'"))

    # ============ WEATHER: grey pads as the weather moves in, a creeping climb through the time-lapse, a falling stab on 'apart'
    t5 = S(6)[0] + 0.08
    e5 = S(6)[1] - 0.06
    pads(b, t5, ["Dm", "Bb", "C7"], (e5 - t5) / 3, 0.13, 0.8)
    cut(b, e5)
    t6 = S(7)[0] + 0.05
    climb(t6, S(7)[1] - 0.1, 50, 0.15, 1, 6)
    pads(b, t6, ["Dm", "C7"], (S(7)[1] - t6) / 2, 0.12, 0.6)
    cut(b, S(7)[1] - 0.06)
    t7 = S(8)[0] + 0.05
    plucks(b, [(t7 + k * Q / 2, Q / 2, [69, 65, 62, 65][k % 4]) for k in range(int((w("apart") - 0.1 - t7) / (Q / 2)))], 0.17)
    stab(b, w("apart") - 0.03, [38, 45, 50, 53], 0.32, fall=3.0)
    cut(b, S(8)[1] - 0.06)
    b.cues.append((t5, "weather: grey pads as it moves in, a creeping climb through the time-lapse, tiptoe plucks and a falling stab on 'apart'"))

    # ============ SCIENCE: pads and plucks under the cards, glock on 'style', 'patina' and 'penny'
    t8 = S(9)[0] + 0.08
    e8 = S(12)[1] - 0.06
    pads(b, t8, ["F", "Bb", "C7", "F", "Dm", "C7", "F"], (e8 - t8) / 7, 0.12, 0.6)
    plucks(b, [(t8 + k * Q, Q, [65, 69, 72, 69][k % 4]) for k in range(int((e8 - 0.1 - t8) / Q))], 0.14)
    sparkle(b, w("style") - 0.04, (81, 84, 89), 0.26)
    sparkle(b, w("patina") - 0.04, (84, 89, 93, 96), 0.3)
    stab(b, w("penny3") - 0.03, [41, 48, 53, 57], 0.3)
    cut(b, e8)
    b.cues.append((t8, "science: pads and walking plucks under the cards, glock on 'style' and 'patina', a stab on 'penny'"))

    # ============ TROUBLE: a stab on 'damage'; a light oom-pah in Congress with a stab on 'dollars'; the band for the painters,
    # glock on 'paint'; a falling stab on 'sacrilege'; a wilting horn on 'dropped', glock on 'stayed'
    t9 = S(13)[0] + 0.05
    pads(b, t9, ["Dm", "C7"], (w("damage") - t9) / 2, 0.12, 0.6)
    stab(b, w("damage") - 0.03, [38, 45, 50, 53, 57], 0.34)
    cut(b, S(13)[1] - 0.06)
    t10 = S(14)[0] + 0.05
    e10 = S(14)[1] - 0.06
    band(b, t10, e10 + 0.4, 0.24, 0.16, "light", 0.14, [1, 2, 3, 4])
    plucks(b, before(theme(t10, [1, 2, 3, 4], stretch=0.8), e10 - 0.1), 0.2)
    stab(b, w("dollars") - 0.03, [41, 48, 53, 57, 60], 0.32)
    cut(b, e10)
    t11 = S(15)[0] + 0.05
    e11 = S(16)[0] - 0.06
    band(b, t11, e11 + 0.4, 0.28, 0.2, "march", 0.22, [5, 6])
    horn(b, before(theme(t11, [5, 6], stretch=0.8), e11 - 0.1), 0.26)
    sparkle(b, w("paint") - 0.04, (81, 84, 89), 0.26)
    cut(b, e11)
    t12 = S(16)[0] + 0.05
    climb(t12, w("sacrilege") - 0.08, 45, 0.15, 1, 3)
    stab(b, w("sacrilege") - 0.03, [40, 47, 52, 55], 0.36, fall=3.0)
    cut(b, S(16)[1] - 0.06)
    t13 = S(17)[0] + 0.05
    bent(b, w("dropped") - 0.03, 72, 1.0, -300, 0.3, 0.28)
    sparkle(b, w("stayed") - 0.04, (81, 84, 89), 0.24)
    cut(b, S(17)[1] - 0.06)
    b.cues.append((t9, "trouble: a stab on 'damage', a light oom-pah in Congress with a stab on 'dollars', the band for the painters, a climb to a falling stab on 'sacrilege', a wilting horn on 'dropped'"))

    # ============ ARMOUR: storm pads, then the tune on horn for the armour, a stab on 'armour', glock on 'copper' and 'reach'
    t14 = S(18)[0] + 0.08
    pads(b, t14, ["Dm", "Bb"], (S(18)[1] - t14) / 2, 0.13, 0.8)
    t15 = S(19)[0] + 0.05
    e15 = S(19)[1] - 0.06
    stab(b, w("armour") - 0.03, [41, 48, 53, 57, 60], 0.36)
    b.add("cymbal", I.cymbal(0.2, _r()), w("armour") - 0.03)
    horn(b, before(theme(w("armour") + 0.3, [1, 2, 3, 4], stretch=0.9), e15 - 0.1), 0.26)
    pads(b, w("armour"), ["F", "Bb", "C7", "F"], (e15 - w("armour")) / 4, 0.12, 0.6)
    sparkle(b, w("copper4") - 0.04, (81, 84, 89), 0.26)
    sparkle(b, w("reach") - 0.04, (84, 89, 93), 0.26)
    cut(b, e15)
    b.cues.append((t14, "armour: storm pads, then a stab on 'armour' and the tune on horn under the card, glock on 'copper' and 'reach'"))

    # ============ ENDING: the tune home on horn and fife at golden hour, a two-note button on 'raincoat'
    t16 = S(20)[0] + 0.05
    stop = w("grew") - 0.05
    band(b, t16, stop, 0.24, 0.16, "light", 0.14, ALL)
    th = before(theme(t16, ALL, stretch=0.8), stop - 0.1)
    horn(b, th, 0.26)
    melody(b, "fife", th, 0.15, 0, "fife", -0.1)
    sparkle(b, w("safe") - 0.04, (81, 84, 89, 93), 0.26)
    cut(b, stop)
    d = min(T.DUR - 1.0, w("raincoat") + 0.15)
    b.add("pluck", I.pluck(F(72), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.12, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.12)
    drum(b, d + 0.12, 41, 0.4)
    b.cues.append((t16, "ending: the tune home on horn and fife at golden hour, a two-note button on 'raincoat'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
