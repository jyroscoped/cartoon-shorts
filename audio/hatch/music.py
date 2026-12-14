# Original score for "How Do You Escape a Sunken Submarine?" (1851: Bauer, Witt and Thomsen in the Brandtaucher on the
# floor of Kiel harbour), composed and synthesized here: our own rolling 8-bar shanty tune in E minor (108 bpm) that
# climbs the E minor triad to the high E, sighs down over C, reaches up on Am and hangs on a long F# over B7, answered by
# a G-B-E line and a D turn, landing home on E (a major E for the very last chord). Following the picture: a cold
# musicbox and low pad on the sea floor, a hit as the sea pours in | the tune on horn over a light oom-pah for 1851 Kiel,
# glock on Bauer's name, a clang-stab on "iron", plucks for the helpers | a falling line as the boat goes down, a
# timpani thud on "landed", stabs on "wouldn't move" and a sag on "nothing", a low drone for the whole sea | a glock on
# "idea", a tremolo climb under the flooding, a hit on "mad", hopeful plucks on "luckily", a falling stab on
# "unluckily", a slow ticking climb for the hours | the tune on vibes under the cards | a held climb into the hatch, a
# stab and cymbal on "swung", a glock rise as they shoot up, the tune on horn and fife for the escape | golden pads and
# the tune slow for the raised boat, glock on "oldest", a major button on "world".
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
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
    "E": dict(oom=(40, 47), pah=[64, 68, 71], hi=[68, 71, 76]),
    "Am": dict(oom=(33, 40), pah=[64, 69, 72], hi=[69, 72, 76]),
    "B7": dict(oom=(35, 42), pah=[63, 66, 69], hi=[66, 69, 75]),
    "C": dict(oom=(36, 43), pah=[64, 67, 72], hi=[67, 72, 76]),
    "G": dict(oom=(31, 38), pah=[62, 67, 71], hi=[67, 71, 74]),
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): bar 1 climbs E-G-B to the high E and steps to D, 2 sighs C-B-A down
# to G, 3 reaches up A-C-E to the high A and falls to G, 4 hangs on F# over B7 with a low B pickup; bar 5 answers G-A-B up
# to E, 6 turns D-A-F# on D, 7 runs C-B-A-F# to a D# leading note, 8 lands on E with a low B pickup
THEME = [
    (1, 0, 1, 64), (1, 1, .5, 67), (1, 1.5, .5, 71), (1, 2, 1.5, 76), (1, 3.5, .5, 74),
    (2, 0, 1, 72), (2, 1, .5, 71), (2, 1.5, .5, 69), (2, 2, 2, 67),
    (3, 0, 1, 69), (3, 1, .5, 72), (3, 1.5, .5, 76), (3, 2, 1, 81), (3, 3, 1, 79),
    (4, 0, 3, 78), (4, 3, 1, 71),
    (5, 0, 1.5, 67), (5, 1.5, .5, 69), (5, 2, 1, 71), (5, 3, 1, 76),
    (6, 0, 1, 74), (6, 1, 1, 69), (6, 2, 2, 66),
    (7, 0, 1, 72), (7, 1, .5, 71), (7, 1.5, .5, 69), (7, 2, 1, 66), (7, 3, 1, 75),
    (8, 0, 3, 76), (8, 3, 1, 59),
]
CHB = {1: ["Em"] * 4, 2: ["C"] * 4, 3: ["Am"] * 4, 4: ["B7"] * 4, 5: ["Em"] * 4, 6: ["D"] * 4, 7: ["Am", "Am", "B7", "B7"], 8: ["Em"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("harbour", T.FLASH, S(7)[1]), ("sink", S(8)[0], S(12)[1]), ("idea", S(13)[0], S(17)[1]),
    ("explain", S(18)[0], S(21)[1]), ("escape", S(22)[0], S(24)[1]), ("finale", S(25)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"Em": [40, 59, 64, 67], "E": [40, 59, 64, 68], "Am": [33, 57, 60, 64], "B7": [35, 57, 63, 66], "C": [36, 55, 60, 64],
      "G": [31, 55, 59, 62], "D": [38, 57, 62, 66]}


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

    def chug(t0, t1, vel=0.24, pat=(52, 59, 55, 59)):
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel * (1.0 if k % 2 == 0 else 0.7), _r(), dur=0.25), t0 + k * Q / 2, 0.25 * np.sin(k * 0.9))
            k += 1

    def climb(t0, t1, m0=47, vel=0.2, step=1, every=8):
        """a creeping tremolo climb: repeated eighths rising a semitone every `every` eighths"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / every)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    def falling(t0, notes, gap, vel=0.28):
        for k, m in enumerate(notes):
            b.add("glock", I.glock(F(m), vel, _r()), t0 + gap * k, 0.15 * np.sin(k))

    # ============ HOOK: on the sea floor: a cold Em pad, slow low plucks, the first bars on musicbox; a dark stab and
    # timpani as the sea pours in on 'sea', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["Em"], T.FLASH - t0, 0.18, 0.4)
    chug(t0, w("sea") - 0.1, 0.16, (40, 47, 52, 47))
    melody(b, "musicbox", before(theme(t0, [1, 2], stretch=1.15), w("sea") - 0.1), 0.28, 12, "musicbox", 0.1)
    stab(b, w("sea") - 0.03, [40, 47, 52, 55], 0.38, fall=2.0)
    drum(b, w("sea") - 0.03, 40, 0.45)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a cold E minor pad and slow low plucks on the sea floor, the first bars on musicbox; a falling stab and timpani as the sea pours in, a roll into the flash"))

    # ============ HARBOUR: 1851 Kiel: the tune on horn over a light oom-pah, glock on Bauer's name and 'submarines', a
    # clang-stab on 'iron'; a stepping pluck figure for the treadwheel; the tune again on fife for the helpers, plucks on
    # 'carpenter' and a stab on 'blacksmith'
    t1 = T.FLASH + 0.05
    e1 = S(7)[1] - 0.06
    band(b, t1, e1 + 0.3, 0.32, 0.22, "light", 0.2, ALL + ALL)
    th = before(theme(t1, ALL + ALL, stretch=0.95), e1 - 0.1)
    horn(b, [e for e in th if e[0] < w("iron") - 0.1 or e[0] > w("power") + 0.2], 0.34)
    melody(b, "fife", [e for e in th if e[0] >= w("first2") - 0.1], 0.2, 12, "fife", -0.1)
    sparkle(b, w("bauer") - 0.04, (83, 88, 91), 0.3)
    sparkle(b, w("submarines") - 0.04, (88, 91, 95), 0.28)
    stab(b, w("iron") - 0.03, [40, 47, 52, 59, 64], 0.36)
    b.add("cymbal", I.cymbal(0.14, _r()), w("iron") - 0.03)
    k = 0
    while w("pushed") + k * Q / 4 < w("power") + 0.4:
        b.add("pluck", I.pluck(F([64, 67, 71, 67][k % 4]), 0.18 * (1.0 if k % 2 == 0 else 0.7), _r(), dur=0.14), w("pushed") + k * Q / 4, 0.3 * np.sin(k * 0.7))
        k += 1
    for key, m in (("carpenter", 76), ("blacksmith", 71)):
        b.add("pluck", I.pluck(F(m), 0.32, _r(), dur=0.4), w(key) - 0.03, 0.2)
    stab(b, w("blacksmith") - 0.03, [40, 47, 52], 0.3)
    cut(b, e1 + 0.03)
    b.cues.append((t1, "harbour: 1851 Kiel: the tune on horn over a light oom-pah, glock on Bauer's name and 'submarines', a stab on 'iron', a stepping pluck figure for the treadwheel; fife joins for the first dive and the two helpers"))

    # ============ SINK: a falling glock and a slow descending line as she goes down, a timpani thud and dark stab on
    # 'landed'; a low drone; stabs on 'wouldn't' and 'harder', a horn sag on 'nothing'; a deep pad and low thud on 'whole sea'
    t2 = S(8)[0] + 0.05
    e2 = S(12)[1] - 0.06
    falling(w("down") - 0.04, (88, 83, 79, 76, 71, 67, 64), 0.12, 0.26)
    horn(b, [(w("going") - 0.03 + k * Q, Q, m) for k, m in enumerate((64, 62, 60, 59, 57, 55, 52))], 0.26, -12)
    pads(b, t2, ["Em", "C", "Am", "B7", "Em"], (e2 - t2) / 5, 0.18, 0.8)
    drum(b, w("landed") - 0.03, 40, 0.6)
    stab(b, w("landed") - 0.03, [28, 40, 47, 52], 0.44)
    b.add("cymbal", I.cymbal(0.16, _r()), w("landed") - 0.03)
    for key in ("wouldnt", "pushed3", "harder"):
        stab(b, w(key) - 0.03, [35, 42, 47, 51], 0.32)
        drum(b, w(key) - 0.03, 35, 0.32)
    bent(b, w("nothing") - 0.04, 66, 1.1, -160, 0.3, 0.32)
    drum(b, w("whole") - 0.03, 28 + 12, 0.5)
    b.add("pad", I.pad([F(m) for m in (28, 40, 47, 52)], e2 - w("whole") + 0.2, 0.26, _r(), att=0.3), w("whole") - 0.03)
    cut(b, e2 + 0.03)
    b.cues.append((t2, "sink: a falling glock and a slow horn line down as she sinks, a timpani thud and dark stab on 'landed'; stabs as they push on the hatch, a horn sag on 'nothing', a deep pad and thud for the whole sea on top"))

    # ============ IDEA: a glock on 'idea', a tremolo climb under the valves and the jets, a hit on 'mad'; hopeful plucks
    # on 'luckily'; a falling stab on 'unluckily'; a slow ticking climb for the hours, cold high notes for 'freezing'
    t3 = S(13)[0] + 0.05
    e3 = S(17)[1] - 0.06
    pads(b, t3, ["Am"], w("idea") - t3, 0.14, 0.5)
    sparkle(b, w("idea") - 0.05, (76, 83, 88, 91, 95), 0.34)
    climb(w("open") - 0.03, w("mad") - 0.08, 47, 0.2, 1, 6)
    stab(b, w("mad") - 0.03, [35, 42, 47, 51, 54], 0.42)
    b.add("cymbal", I.cymbal(0.16, _r()), w("mad") - 0.03)
    t4 = w("luckily") - 0.04
    plucks(b, [(t4 + k * Q / 2, Q / 2, [64, 67, 71, 76][k % 4]) for k in range(int((w("unluckily") - t4) / (Q / 2)))], 0.24)
    pads(b, t4, ["Em", "G"], (w("unluckily") - t4) / 2, 0.16, 0.5)
    stab(b, w("unluckily") - 0.03, [40, 47, 52, 55], 0.38, fall=3.0)
    k = 0
    while w("slow") + k * Q < e3 - 0.1:
        m = 52 + int(k / 3)
        b.add("pluck", I.pluck(F(m), 0.2, _r(), dur=0.15), w("slow") + k * Q, 0.25 * np.sin(k))
        b.add("pluck", I.pluck(F(m + 7), 0.12, _r(), dur=0.12), w("slow") + k * Q + Q / 2, -0.25 * np.sin(k))
        k += 1
    pads(b, w("slow") - 0.03, ["Am", "B7"], (e3 - w("slow")) / 2, 0.16, 0.8)
    for k, m in enumerate((88, 91, 95)):
        b.add("glock", I.glock(F(m), 0.18, _r()), w("freezing") + 0.25 * k, 0.3 * (k - 1))
    cut(b, e3 + 0.03)
    b.cues.append((t3, "idea: a glock on 'idea', a tremolo climb under the valves and the jets, a hit on 'mad'; hopeful plucks on 'luckily', a falling stab on 'unluckily', a slow ticking climb for the hours, cold high glock on 'freezing'"))

    # ============ EXPLAIN: the tune on vibes over soft pads and a pluck under the cards; glock on 'air', 'door',
    # 'smaller' and 'matched', a little lift on 'both sides'
    t8 = S(18)[0] + 0.1
    e8 = S(21)[1] - 0.1
    melody(b, "vibes", before(theme(t8, ALL + ALL, stretch=1.1), e8), 0.22, 0, "vibes")
    pads(b, t8, ["Em", "C", "Am", "B7", "Em", "D", "Am", "Em"], (e8 - t8) / 8, 0.2, 0.8)
    chug(t8, e8, 0.12, (52, 59))
    for key in ("air", "door", "smaller", "matched"):
        sparkle(b, w(key) - 0.05, (83, 88, 91, 95), 0.26)
    sparkle(b, w("both") - 0.05, (76, 79, 83, 88, 91), 0.3)
    cut(b, e8 + 0.06)
    b.cues.append((t8, "explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'air', 'door', 'smaller' and 'matched', a glock rise on 'both sides'"))

    # ============ ESCAPE: a held tremolo climb into the hatch, a stab, timpani and cymbal on 'swung', a glock rise as
    # they shoot up; the tune on horn and fife over a driving oom-pah from the surface, a stab on 'recorded'
    t9 = S(22)[0] + 0.03
    climb(t9, w("swung") - 0.08, 52, 0.22, 1, 2)
    stab(b, w("swung") - 0.03, [40, 47, 52, 59, 64], 0.46)
    drum(b, w("swung") - 0.03, 40, 0.6)
    b.add("cymbal", I.cymbal(0.24, _r()), w("swung") - 0.03)
    falling(w("shot") - 0.25, (64, 67, 71, 76, 79, 83, 88), 0.06, 0.3)
    t10 = w("surface") - 0.03
    e10 = S(24)[1] - 0.06
    band(b, t10, e10 + 0.3, 0.36, 0.26, "drive", 0.24, ALL)
    th = before(theme(t10, ALL, stretch=0.85), e10 - 0.1)
    horn(b, th, 0.38)
    melody(b, "fife", [e for e in th if e[0] >= w("first3") - 0.1], 0.22, 12, "fife", -0.1)
    stab(b, w("recorded") - 0.03, [40, 47, 52, 59, 64], 0.4)
    b.add("cymbal", I.cymbal(0.2, _r()), w("recorded") - 0.03)
    cut(b, e10 + 0.03)
    b.cues.append((t9, "escape: a tight tremolo climb into the hatch, a stab, timpani and cymbal on 'swung', a glock rise as they shoot up; the tune on horn and fife over a driving oom-pah from the surface, a stab and cymbal on 'recorded'"))

    # ============ FINALE: golden pads and bars 5-8 slow on horn as the boat is pulled up, glock on 'up'; the tune home on
    # vibes and horn in the museum, glock on 'oldest', a stab and a major E button after 'world'
    t11 = S(25)[0] + 0.05
    pads(b, t11, ["Em", "D", "C", "B7"], (w("today") - t11) / 4, 0.2, 0.8)
    horn(b, before(theme(t11, [5, 6, 7, 8], stretch=1.15), w("today") - 0.1), 0.3)
    sparkle(b, w("up") - 0.04, (76, 83, 88), 0.26)
    t12 = w("today") - 0.03
    stop = w("world") + 0.35
    band(b, t12, stop, 0.3, 0.22, "light", 0.18, [5, 6, 7, 8])
    melody(b, "vibes", before(theme(t12, [5, 6, 7, 8], stretch=0.75), stop - 0.2), 0.22, 0, "vibes")
    sparkle(b, w("oldest") - 0.04, (83, 88, 91, 95), 0.32)
    cut(b, stop)
    stab(b, stop + 0.02, [40, 47, 52, 56, 64], 0.44)
    b.add("cymbal", I.cymbal(0.22, _r()), stop + 0.02)
    d = min(T.DUR - 0.9, stop + 0.45)
    b.add("pluck", I.pluck(F(59), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(64), 0.55, _r(), dur=0.9), d + 0.1, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["E"]], max(0.4, T.DUR - d - 0.25), 0.3, _r(), att=0.05), d + 0.1)
    drum(b, d + 0.1, 40, 0.4)
    b.cues.append((t11, "finale: golden pads and bars 5-8 slow on horn as the boat comes up, glock on 'up'; the tune home on vibes over a light oom-pah in the museum, glock on 'oldest'; a stab and cymbal after 'world', a two-note button on a major E"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
