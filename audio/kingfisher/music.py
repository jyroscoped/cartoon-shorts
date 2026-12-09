# Original score for "The Librarian Who Measured the World" (about 240 BC: Eratosthenes, a well at Syene, a stick and its
# noon shadow, the surveyors' even steps, the nickname Beta), composed and synthesized here: our own bright 8-bar tune in
# D major (100 bpm) that climbs F#-A-D like a sun rising, arcs over the G chord, steps down the A7 and settles on D,
# answered by a Bm climb, an Em sigh and an A7 run up to the high A, landing on D; on vibes, musicbox, fife, horn and
# pluck, following the picture: musicbox and a ticking pluck under the hook | the tune on vibes in the Library, a glock
# on 'Alexandria', the horn for the strange story, silence for "No shadow at all." | the tune on fife over a light
# oom-pah for the stick, a stab on 'definitely', hopeful plucks on 'luckily' | a falling stab on 'unluckily', a creeping
# climb to 'curved', the tune on vibes under the cards | the oom-pah and the horn march in even steps with the
# surveyors | soft plucks for 'nobody knows' | a laugh of glock, a sagging horn on 'Beta' | the tune home, a button on
# 'stick'.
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
M.Q = Q = 60 / 100        # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[62, 66, 69], hi=[66, 69, 74]),
    "G": dict(oom=(31, 38), pah=[62, 67, 71], hi=[67, 71, 74]),
    "A7": dict(oom=(33, 40), pah=[61, 64, 67], hi=[64, 67, 73]),
    "Bm": dict(oom=(35, 42), pah=[62, 66, 71], hi=[66, 71, 74]),
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): bar 1 climbs F#-A-D-A like a sun rising, 2 arcs B-D-G over G and
# falls to F#, 3 steps down the A7 (E-C#-A-G-A), 4 settles on F# with a low A pickup; bar 5 climbs B-D-F#-D on Bm, 6
# sighs E-D-B on Em, 7 runs A-C#-E-G-A up the A7 and 8 lands on the high D
THEME = [
    (1, 0, 1, 66), (1, 1, 1, 69), (1, 2, 1, 74), (1, 3, 1, 69),
    (2, 0, 1, 71), (2, 1, 1, 74), (2, 2, 1.5, 79), (2, 3.5, .5, 78),
    (3, 0, 1, 76), (3, 1, .5, 73), (3, 1.5, .5, 69), (3, 2, 1, 67), (3, 3, 1, 69),
    (4, 0, 3, 66), (4, 3, 1, 57),
    (5, 0, 1, 71), (5, 1, 1, 74), (5, 2, 1, 78), (5, 3, 1, 74),
    (6, 0, 1.5, 76), (6, 1.5, .5, 74), (6, 2, 2, 71),
    (7, 0, 1, 69), (7, 1, .5, 73), (7, 1.5, .5, 76), (7, 2, 1, 79), (7, 3, 1, 81),
    (8, 0, 3, 74), (8, 3, 1, 57),
]
CHB = {1: ["D"] * 4, 2: ["G"] * 4, 3: ["A7"] * 4, 4: ["D"] * 4, 5: ["Bm"] * 4, 6: ["Em"] * 4, 7: ["A7"] * 4, 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("setup", T.FLASH, S(7)[1]), ("stick", S(8)[0], S(10)[1]), ("cards", S(11)[0], S(16)[1]),
    ("march", S(17)[0], S(18)[1]), ("close", S(19)[0], S(19)[1]), ("beta", S(20)[0], S(20)[1]), ("ending", S(21)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 57, 62, 66], "G": [43, 59, 62, 67], "A7": [33, 57, 61, 67], "Bm": [35, 59, 62, 66], "Em": [40, 59, 64, 67]}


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

    # ============ HOOK: a D pad and a ticking pluck, bar 1 on musicbox climbing like the sun, a tap on 'stick', a roll
    # into the flash
    t0 = 0.05
    pads(b, t0, ["D"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, w("with") - 0.1, 0.16, (50, 57))
    melody(b, "musicbox", before(theme(t0 + 0.1, [1, 2]), w("with") - 0.15), 0.3, 12, "musicbox", 0.1)
    cut(b, w("with") - 0.08)
    b.add("pluck", I.pluck(F(74), 0.45, _r(), dur=0.4), w("stick") - 0.03, 0.0)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a D pad and a ticking pluck, bars 1-2 on musicbox, a gap on 'with a', a pluck on 'stick', a roll into the flash"))

    # ============ SETUP: the tune on vibes in the Library, glock on 'Alexandria'; the horn takes bars 5-8 for the strange
    # story and the well, glock on 'deep'; silence for "No shadow at all."; a shimmer of glock on 'overhead'
    t1 = T.FLASH + 0.05
    e1 = S(4)[1] - 0.06
    melody(b, "vibes", before(theme(t1, ALL), e1 - 0.1), 0.24, 0, "vibes")
    pads(b, t1, [CHB[k][0] for k in ALL], (e1 - t1) / 8, 0.16, 0.6)
    chug(t1, e1, 0.13, (50, 57))
    sparkle(b, w("alexandria") - 0.04, (78, 81, 86), 0.3)
    t1b = S(5)[0] + 0.05
    e1b = w("no") - 0.12
    pads(b, t1b, ["Bm", "Em", "A7", "D"], (e1b - t1b) / 4, 0.15, 0.6)
    horn(b, before(theme(t1b, [5, 6, 7, 8], stretch=1.1), e1b - 0.1), 0.32)
    sparkle(b, w("deep") - 0.04, (81, 86, 90), 0.26)
    cut(b, e1b)
    t1c = w("sun") - 0.05
    pads(b, t1c, ["D"], S(7)[1] - t1c, 0.15, 0.4)
    sparkle(b, w("overhead") - 0.04, (78, 81, 86, 90), 0.3)
    cut(b, S(7)[1] - 0.06)
    b.cues.append((t1, "setup: the tune on vibes in the Library, glock on 'Alexandria'; bars 5-8 on horn at Syene, glock on 'deep'; silence for 'No shadow at all.'; glock on 'overhead'"))

    # ============ STICK: the tune on fife over a light oom-pah as he plants the stick; a gap on 'and it cast a shadow',
    # a pluck on 'small', a stab on 'definitely', hopeful plucks on 'luckily'
    t2 = S(8)[0] + 0.05
    e2 = w("cast") - 0.1
    band(b, t2, e2 + 0.3, 0.3, 0.2, "light", 0.18, [1, 2, 3, 4])
    melody(b, "fife", before(theme(t2, [1, 2, 3, 4]), e2 - 0.1), 0.22, 12, "fife", -0.1)
    sparkle(b, w("stick2") - 0.04, (78, 81, 86), 0.28)
    cut(b, e2)
    b.add("pluck", I.pluck(F(81), 0.32, _r(), dur=0.3), w("small") - 0.03, 0.1)
    stab(b, w("definitely") - 0.03, [38, 45, 50, 54, 57], 0.34)
    t3 = w("luckily") - 0.04
    e3 = S(10)[1] - 0.06
    plucks(b, [(t3 + k * Q / 2, Q / 2, [66, 69, 74, 78][k % 4]) for k in range(int((e3 - t3) / (Q / 2)))], 0.24)
    pads(b, t3, ["D", "G"], (e3 - t3) / 2, 0.16, 0.5)
    cut(b, e3)
    b.cues.append((t2, "stick: the tune on fife over a light oom-pah as the stick goes in, glock on 'stick'; a gap; a pluck on 'small', a stab on 'definitely', hopeful plucks on 'luckily'"))

    # ============ CARDS: a falling stab on 'unluckily', a creeping climb to 'curved' and a stab, then the tune on vibes
    # over soft pads and a pluck under the cards, glock on 'orange', 'Earth' and each 'fiftieth'
    stab(b, w("unluckily") - 0.03, [35, 42, 47, 50], 0.36, fall=3.0)
    climb(w("unluckily") + 0.4, w("curved") - 0.08, 47, 0.16, 1, 4)
    stab(b, w("curved") - 0.03, [33, 40, 45, 49, 55], 0.34)
    t4 = S(12)[0] + 0.1
    e4 = S(16)[1] - 0.1
    melody(b, "vibes", before(theme(t4, ALL + ALL, stretch=1.1), e4), 0.22, 0, "vibes")
    pads(b, t4, [CHB[k][0] for k in ALL + ALL], (e4 - t4) / 16, 0.17, 0.8)
    chug(t4, e4, 0.12, (50, 57))
    for key in ("orange", "earth2", "fiftieth", "fiftieth2"):
        sparkle(b, w(key) - 0.05, (78, 81, 86, 90), 0.26)
    cut(b, e4 + 0.06)
    b.cues.append((w("unluckily"), "cards: a falling stab on 'unluckily', a climb to 'curved' and a stab, the tune on vibes under the cards, glock on 'orange', 'Earth' and 'fiftieth'"))

    # ============ MARCH: the oom-pah and snare in even steps, the tune on horn and fife with the surveyors and the fifty
    # slices, a drum on 'fifty', a stab and cymbal on 'round'
    t5 = S(17)[0] + 0.05
    e5 = w("round2") - 0.06
    band(b, t5, e5 + 0.3, 0.32, 0.22, "light", 0.22, ALL)
    th = before(theme(t5, ALL), e5 - 0.1)
    horn(b, th, 0.32)
    melody(b, "fife", [e for e in th if e[0] >= fr(S(18)[0])], 0.18, 12, "fife", -0.1)
    drum(b, w("fifty") - 0.03, 33, 0.4)
    cut(b, e5)
    stab(b, w("round2") - 0.03, [38, 45, 50, 54, 62], 0.38)
    b.add("cymbal", I.cymbal(0.2, _r()), w("round2") - 0.03)
    cut(b, S(18)[1] - 0.06)
    b.cues.append((t5, "march: oom-pah and snare in even steps, the tune on horn (and fife under the slices), a drum on 'fifty', a stab and cymbal on 'round'"))

    # ============ CLOSE: soft plucks for 'nobody knows', the tune lifts on vibes to 'remarkably close', glock there
    t6 = S(19)[0] + 0.05
    e6 = S(19)[1] - 0.06
    pads(b, t6, ["Bm", "Em", "A7", "D"], (e6 - t6) / 4, 0.15, 0.6)
    plucks(b, before(theme(t6, [5, 6, 7, 8], stretch=1.15), e6 - 0.1), 0.22)
    sparkle(b, w("close") - 0.04, (78, 81, 86, 90), 0.3)
    cut(b, e6)
    b.cues.append((t6, "close: soft plucks of bars 5-8 for 'nobody knows', glock on 'remarkably close'"))

    # ============ BETA: bars 1-2 on musicbox for the scholars, a laugh of glock on 'nicknamed', a sagging horn on 'Beta'
    # and again on 'second best', silence after
    t7 = S(20)[0] + 0.05
    melody(b, "musicbox", before(theme(t7, [1, 2], stretch=0.9), w("nicknamed") - 0.1), 0.26, 12, "musicbox", 0.1)
    pads(b, t7, ["D", "G"], (w("beta") - t7) / 2, 0.15, 0.6)
    sparkle(b, w("nicknamed") - 0.04, (86, 83, 86, 83, 81), 0.26)
    cut(b, w("beta") - 0.06)
    bent(b, w("beta") - 0.03, 69, 0.7, -200, 0.35, 0.34)
    bent(b, w("second") - 0.03, 66, 0.9, -300, 0.3, 0.34)
    cut(b, S(20)[1] - 0.06)
    b.cues.append((t7, "beta: musicbox for the scholars, a glock laugh on 'nicknamed', sagging horns on 'Beta' and 'second best'"))

    # ============ ENDING: the tune home on horn and fife over the oom-pah from 'second best', a stab and cymbal on
    # 'stick', a two-note button
    t9 = S(21)[0] + 0.05
    stop = w("stick3") - 0.03
    band(b, t9, stop, 0.32, 0.22, "light", 0.2, [5, 6, 7, 8])
    th = before(theme(t9, [5, 6, 7, 8], stretch=0.55), stop - 0.1)
    horn(b, th, 0.36)
    melody(b, "fife", [e for e in th if e[0] >= w("measuring") - 0.1], 0.2, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop, [38, 45, 50, 54, 62], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(57), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(62), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["D"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 38, 0.4)
    b.cues.append((t9, "ending: the tune home on horn and fife, a stab and cymbal on 'stick', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
