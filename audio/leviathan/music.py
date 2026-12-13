# Original score for "The Ship That Refused to Launch" (1857-58: the Great Eastern sticks on her sideways launch for
# three months), composed and synthesized here: our own striding 8-bar march in F major (108 bpm) that leaps up the F
# chord, sways on Bb, walks down the C7 and climbs home, answered by a Dm sigh, a Gm rise and a C7 climb to the high F,
# on horn, fife, vibes, pluck and oom-pah, following the picture: musicbox and a thud on "refused" | the tune on horn
# in the yard, a stab on "heavier", a sliding horn on "sideways" | a hit on "go", silence for "she stopped", creeping
# climbs for the winches and rams, a crash on "burst", slow musicbox for the weeks | the tune on vibes under the cards,
# a pulse at night | a long climb and a crash on "floated", a comic button on "late" | the tune at sea | home, a
# button on "together".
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
M.Q = Q = 60 / 108         # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(29, 36), pah=[65, 69, 72], hi=[69, 72, 77]),
    "Bb": dict(oom=(34, 41), pah=[65, 70, 74], hi=[70, 74, 77]),
    "C7": dict(oom=(36, 43), pah=[64, 70, 72], hi=[70, 72, 76]),
    "C": dict(oom=(36, 43), pah=[64, 67, 72], hi=[67, 72, 76]),
    "Dm": dict(oom=(38, 45), pah=[65, 69, 74], hi=[69, 74, 77]),
    "Gm": dict(oom=(31, 38), pah=[67, 70, 74], hi=[70, 74, 79]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme (leviathan): bar 1 leaps up the F chord F-A-C-F and falls back to C, 2 sways D-Bb-F on Bb, 3 walks down
# the C7 (C-Bb-G-E-C), 4 sits on F and climbs A-C; bar 5 sighs D-C-A-F on Dm, 6 rises G-Bb-D on Gm, 7 climbs C-E-G-E on
# C7 and 8 lands on the high F with a low F pickup
THEME = [
    (1, 0, 1, 65), (1, 1, .5, 69), (1, 1.5, .5, 72), (1, 2, 1.5, 77), (1, 3.5, .5, 72),
    (2, 0, 1, 74), (2, 1, 1, 70), (2, 2, 1.5, 65), (2, 3.5, .5, 70),
    (3, 0, .5, 72), (3, .5, .5, 70), (3, 1, 1, 67), (3, 2, 1, 64), (3, 3, 1, 60),
    (4, 0, 2, 65), (4, 2, 1, 69), (4, 3, 1, 72),
    (5, 0, 1.5, 74), (5, 1.5, .5, 72), (5, 2, 1, 69), (5, 3, 1, 65),
    (6, 0, 1, 67), (6, 1, 1, 70), (6, 2, 2, 74),
    (7, 0, 1, 72), (7, 1, 1, 76), (7, 2, 1, 79), (7, 3, 1, 76),
    (8, 0, 3, 77), (8, 3, 1, 65),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["Dm"] * 4, 6: ["Gm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("yard", T.FLASH, S(6)[1]), ("stuck", S(7)[0], S(13)[1]), ("explain", S(14)[0], S(16)[1]),
    ("float", S(17)[0], S(17)[1]), ("sea", S(18)[0], S(20)[1]), ("ending", S(21)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [34, 62, 65, 70], "C7": [36, 58, 64, 67], "C": [36, 55, 64, 67], "Dm": [38, 57, 62, 65],
      "Gm": [31, 58, 62, 67]}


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

    # ============ HOOK: an F pad and walking plucks, bar 1 on musicbox, a timpani thud and low stab on 'refused', a sour
    # horn bend on 'wet', ticking plucks for 'three whole months', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["F"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, w("refused") - 0.1, 0.18, (53, 60, 57, 60))
    melody(b, "musicbox", before(theme(t0 + 0.1, [1]), w("refused") - 0.1), 0.3, 12, "musicbox", 0.1)
    drum(b, w("refused") - 0.03, 29, 0.5)
    stab(b, w("refused") - 0.03, [29, 36, 41, 45], 0.36)
    bent(b, w("wet") - 0.04, 69, 0.7, -100, 0.35, 0.32)
    for k in range(6):
        b.add("pluck", I.pluck(F(84 if k % 2 == 0 else 79), 0.2, _r(), dur=0.12), w("three") + k * Q / 2, 0.3 * (1 if k % 2 else -1))
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: an F pad and walking plucks, bar 1 on musicbox, a thud and low stab on 'refused', a sour bend on 'wet', ticking plucks for 'three whole months', a roll into the flash"))

    # ============ YARD: the tune on horn over a light oom-pah, glock on 'Brunel', a stab and cymbal on 'heavier'; a red
    # cross stab on 'narrow'; a sliding horn on 'sideways' and a comic drop on 'sofa'; fife and a fuller band for launch day
    t1 = T.FLASH + 0.05
    e1 = w("river2") - 0.06
    band(b, t1, e1 + 0.4, 0.32, 0.22, "light", 0.2, ALL)
    th = before(theme(t1, ALL), e1 - 0.1)
    horn(b, th, 0.36)
    sparkle(b, w("brunel") - 0.04, (77, 81, 84), 0.3)
    stab(b, w("heavier") - 0.03, [34, 41, 46, 50, 53], 0.38)
    b.add("cymbal", I.cymbal(0.18, _r()), w("heavier") - 0.03)
    cut(b, e1 + 0.03)
    pads(b, w("river2") - 0.03, ["Dm", "Gm"], (w("so") - w("river2")) / 2, 0.16, 0.4)
    stab(b, w("narrow") - 0.03, [38, 45, 50, 53], 0.34)
    t1b = w("so") - 0.03
    pads(b, t1b, ["Bb", "C7"], (w("launch") - t1b) / 2, 0.16, 0.5)
    chug(t1b, w("launch") - 0.1, 0.16, (58, 65, 62, 65))
    bent(b, w("sideways") - 0.04, 72, 1.2, -500, 0.25, 0.3)
    b.add("timpani", I.timpani(F(31), 0.4, _r()), w("sofa") - 0.03)
    t1c = w("launch") - 0.03
    e1c = S(6)[1] - 0.06
    band(b, t1c, e1c + 0.3, 0.38, 0.26, "drive", 0.24, [1, 2])
    th = before(theme(t1c, [1, 2]), e1c - 0.05)
    horn(b, th, 0.38)
    melody(b, "fife", th, 0.22, 12, "fife", -0.1)
    b.add("cymbal", I.cymbal(0.2, _r()), t1c)
    cut(b, e1c + 0.03)
    b.cues.append((t1, "yard: the tune on horn over a light oom-pah, glock on 'Brunel', a stab and cymbal on 'heavier'; a stab on 'narrow'; a sliding horn on 'sideways', a thud on 'sofa'; fife and a fuller band for launch day"))

    # ============ STUCK: a held breath on 'chains', a timpani hit on 'go', hopeful plucks on 'moved', silence for "Then she
    # stopped, and would not move again."; a creeping climb for the winches, a stab on 'budge'; a faster climb for the rams,
    # timpani, stab and cymbal on 'burst'; slow sad musicbox for the weeks; hopeful plucks for 'luckily', a falling stab
    # on 'unluckily'
    t2 = S(7)[0] + 0.05
    pads(b, t2, ["C7"], w("go") - t2, 0.15, 0.6)
    drum(b, w("go") - 0.03, 36, 0.45)
    plucks(b, [(w("moved") - 0.03 + k * Q / 2, Q / 2, [65, 69, 72][k % 3]) for k in range(int((w("stopped") - w("moved")) / (Q / 2)))], 0.24)
    stab(b, w("stopped") - 0.03, [29, 36, 41], 0.4)
    cut(b, w("stopped") + 0.2)
    climb(w("brunel3") - 0.03, w("budge") - 0.08, 48, 0.18, 1, 4)
    stab(b, w("budge") - 0.03, [31, 38, 43, 46], 0.36)
    climb(w("he") - 0.03, w("burst") - 0.1, 50, 0.2, 1, 2)
    pads(b, w("he") - 0.03, ["Dm"], w("burst") - w("he"), 0.15, 0.4)
    cut(b, w("burst") - 0.08)
    drum(b, w("burst") - 0.03, 29, 0.6)
    stab(b, w("burst") - 0.03, [29, 36, 41, 48, 53], 0.46)
    b.add("cymbal", I.cymbal(0.24, _r()), w("burst") - 0.03)
    t3 = S(11)[0] + 0.1
    pads(b, t3, ["Dm", "Gm"], (S(11)[1] - t3) / 2, 0.18, 0.6)
    melody(b, "musicbox", before(theme(t3, [5, 6], stretch=0.7), S(11)[1] - 0.1), 0.26, 0, "musicbox", 0.1)
    cut(b, S(11)[1] - 0.06)
    t5 = w("luckily") - 0.04
    plucks(b, [(t5 + k * Q / 2, Q / 2, [65, 69, 72, 77][k % 4]) for k in range(int((w("unluckily") - t5) / (Q / 2)))], 0.24)
    pads(b, t5, ["F", "Bb"], (w("unluckily") - t5) / 2, 0.16, 0.5)
    sparkle(b, w("stronger") - 0.05, (77, 81, 84, 89), 0.28)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [41, 48, 53, 56], 0.38, fall=3.0)
    pads(b, w("unluckily") + 0.3, ["Dm", "Gm"], (S(13)[1] - w("unluckily") - 0.3) / 2, 0.15, 0.6)
    drum(b, w("stopped2") - 0.03, 31, 0.4)
    cut(b, S(13)[1] - 0.06)
    b.cues.append((t2, "stuck: a held chord on 'chains', a hit on 'go', hopeful plucks on 'moved', a low stab and silence for 'she stopped'; a creeping climb for the winches, a stab on 'budge'; a faster climb, timpani, stab and cymbal on 'burst'; slow musicbox for the weeks; hopeful plucks and glock for 'luckily', a falling stab on 'unluckily'"))

    # ============ EXPLAIN: the tune on vibes over soft pads under the two cards, a heavy timpani on 'hardest', a glissando
    # of plucks on 'slides'; the night: low pads and a pulse, a hit on 'push'
    t6 = S(14)[0] + 0.1
    e6 = S(15)[1] - 0.1
    melody(b, "vibes", before(theme(t6, ALL, stretch=1.15), e6), 0.22, 0, "vibes")
    pads(b, t6, ["F", "Bb", "C7", "F", "Dm", "Gm", "C7", "F"], (e6 - t6) / 8, 0.2, 0.8)
    chug(t6, e6, 0.12, (53, 60))
    sparkle(b, w("grips") - 0.05, (77, 81, 84), 0.26)
    drum(b, w("hardest") - 0.03, 29, 0.5)
    for k in range(8):
        b.add("pluck", I.pluck(F(65 + k * 2), 0.2, _r(), dur=0.18), w("slides") + k * 0.06, 0.2 * np.sin(k))
    cut(b, e6 + 0.06)
    t7 = S(16)[0] + 0.05
    e7 = S(16)[1] - 0.06
    pads(b, t7, ["Dm", "C7"], (e7 - t7) / 2, 0.16, 0.5)
    k = 0
    while t7 + k * Q < e7 - 0.05:
        b.add("timpani", I.timpani(F(38 if k % 2 == 0 else 33), 0.22, _r()), t7 + k * Q)
        k += 1
    stab(b, w("push2") - 0.03, [38, 45, 50], 0.32)
    cut(b, e7)
    b.cues.append((t6, "explain: the tune on vibes under the two cards, glock on 'grips', timpani on 'hardest', a run of plucks on 'slides'; the night: low pads, a timpani pulse, a stab on 'push'"))

    # ============ FLOAT: a long climb under the last push from 'last', a roll into 'floated' with stab and cymbal, then
    # the band in full with the tune; a two-note comic button on 'late'
    t8 = S(17)[0] + 0.05
    climb(t8, w("floated") - 0.3, 48, 0.2, 1, 3)
    pads(b, t8, ["C7"], w("floated") - t8, 0.18, 0.6)
    roll(b, w("floated") - 0.6, w("floated") - 0.05, 0.12, 0.5, accent=0.6)
    stab(b, w("floated") - 0.03, [41, 48, 53, 57, 65], 0.46)
    b.add("cymbal", I.cymbal(0.26, _r()), w("floated") - 0.03)
    drum(b, w("floated") - 0.03, 29, 0.55)
    e8 = w("late") - 0.06
    band(b, w("floated") + 0.02, e8 + 0.3, 0.36, 0.24, "drive", 0.22, [1, 2])
    horn(b, before(theme(w("floated") + 0.02, [1, 2]), e8 - 0.05), 0.38)
    cut(b, e8 + 0.02)
    b.add("pluck", I.pluck(F(60), 0.36, _r(), dur=0.3), w("late") - 0.04, 0.0)
    b.add("pluck", I.pluck(F(53), 0.4, _r(), dur=0.6), w("late") + 0.3, 0.0)
    b.cues.append((t8, "float: a long climb from 'last', a roll into 'floated' with stab, cymbal and timpani, the band in full; a two-note comic button on 'late'"))

    # ============ SEA: bars 5-8 broad on horn and fife over the oom-pah at sea, glock on 'special' and 'telegraph'; the map
    # card with plucks
    t9 = S(18)[0] + 0.1
    e9 = S(20)[1] - 0.08
    band(b, t9, e9 + 0.3, 0.3, 0.22, "light", 0.18, [5, 6, 7, 8])
    th = before(theme(t9, [5, 6, 7, 8], stretch=1.0), e9 - 0.1)
    horn(b, th, 0.34)
    sparkle(b, w("special") - 0.05, (77, 81, 84, 89), 0.28)
    sparkle(b, w("telegraph") - 0.05, (81, 84, 89), 0.24)
    cut(b, e9 + 0.03)
    b.cues.append((t9, "sea: bars 5-8 on horn over the oom-pah at sea, glock on 'special' and 'telegraph'"))

    # ============ ENDING: the tune home on horn and fife over the oom-pah, a stab and cymbal on 'together', a two-note button
    t11 = S(21)[0] + 0.05
    stop = w("together") - 0.03
    band(b, t11, stop, 0.32, 0.22, "light", 0.2, ALL)
    th = before(theme(t11, [1, 2, 3, 4], stretch=0.85), stop - 0.1)
    horn(b, th, 0.36)
    melody(b, "fife", [e for e in th if e[0] >= w("ended") - 0.1], 0.2, 12, "fife", -0.1)
    sparkle(b, w("tying") - 0.05, (77, 81, 84, 89), 0.26)
    cut(b, stop)
    stab(b, stop, [41, 48, 53, 57, 65], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop)
    d = min(T.DUR - 1.0, stop + 0.7)
    b.add("pluck", I.pluck(F(60), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(65), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 29, 0.4)
    b.cues.append((t11, "ending: the tune home on horn and fife, glock on 'tying', a stab and cymbal on 'together', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
