# Original score for "The Lighthouse That Outlived Its Rock" (Smeaton's tower), composed and synthesized here: our own
# sea-song in D minor (dorian, 104 bpm) on a rocking "wave" motif D-A-D-C: up over Dm, down over C, a stamp on F and Am;
# the second half climbs over F and C and lands back on Dm. See the cue list at each section below.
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
M.Q = Q = 60 / 104       # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "Dm": dict(oom=(38, 45), pah=[57, 62, 65], hi=[62, 65, 69]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "F": dict(oom=(41, 36), pah=[57, 60, 65], hi=[60, 65, 69]),
    "Am": dict(oom=(45, 40), pah=[57, 60, 64], hi=[60, 64, 69]),
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme (see the header)
THEME = [
    (1, 0, .5, 62), (1, .5, .5, 69), (1, 1, 1, 69), (1, 2, .5, 74), (1, 2.5, .5, 72), (1, 3, 1, 69),
    (2, 0, .5, 67), (2, .5, .5, 64), (2, 1, 1, 60), (2, 2, .5, 64), (2, 2.5, .5, 67), (2, 3, 1, 64),
    (3, 0, .5, 65), (3, .5, .5, 69), (3, 1, 1, 72), (3, 2, .5, 69), (3, 2.5, .5, 65), (3, 3, 1, 69),
    (4, 0, 1, 64), (4, 1, .5, 65), (4, 1.5, .5, 64), (4, 2, 2, 62),
    (5, 0, 1, 77), (5, 1, .5, 76), (5, 1.5, .5, 74), (5, 2, 1, 72), (5, 3, 1, 69),
    (6, 0, 1, 76), (6, 1, .5, 74), (6, 1.5, .5, 72), (6, 2, 2, 67),
    (7, 0, .5, 69), (7, .5, .5, 71), (7, 1, 1, 72), (7, 2, .5, 71), (7, 2.5, .5, 67), (7, 3, 1, 64),
    (8, 0, .5, 65), (8, .5, .5, 64), (8, 1, 3, 62),
]
CHB = {1: ["Dm"] * 4, 2: ["C"] * 4, 3: ["F"] * 4, 4: ["Am", "Am", "Dm", "Dm"], 5: ["F"] * 4, 6: ["C"] * 4, 7: ["Am"] * 4, 8: ["Dm"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("reef", T.FLASH, S(3)[1]), ("towers", S(4)[0], S(5)[1]), ("study", S(6)[0], S(7)[1]), ("oak", S(8)[0], S(9)[1]),
    ("yard", S(10)[0], S(11)[1]), ("navy", S(12)[0], S(13)[1]), ("storms", S(14)[0], S(15)[1]), ("blocks", S(16)[0], S(18)[1]),
    ("course", S(19)[0], S(20)[1]), ("shake", S(21)[0], S(21)[1]), ("newtower", S(22)[0], S(23)[1]), ("ending", S(24)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"Dm": [38, 57, 62, 65], "C": [48, 60, 64, 67], "F": [41, 60, 65, 69], "Am": [45, 60, 64, 69], "G": [43, 59, 62, 67]}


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

    def walk(t0, t1, pat, vel=0.16, div=1.0):
        for k in range(max(0, int((t1 - t0 - 0.1) / (Q * div)))):
            b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.4), t0 + k * Q * div, 0.2 * np.sin(k * 0.9))

    def span(i, j=None):
        return S(i)[0] + 0.05, S(j or i)[1] - 0.06

    MIN, DARK = [38, 45, 50, 53, 57, 62], [38, 45, 50, 53]
    # ============ HOOK: the sea-song stamps in over the storm, a stab on 'strong', the tune droops on 'gave up', roll into the flash
    t0 = 0.05
    band(b, t0, w("rock") - 0.05, 0.28, 0.22, "light", 0.18)
    horn(b, before(theme(t0, [1, 2], stretch=0.85), w("rock") - 0.05), 0.26)
    stab(b, w("strong") - 0.03, MIN, 0.28)
    pads(b, w("rock"), ["F", "Am"], (T.FLASH - w("rock")) / 2, 0.14, 0.3)
    walk(w("rock"), w("gave") - 0.1, (57, 62, 60, 57), 0.16, 0.5)
    bent(b, w("gave") - 0.03, 69, 0.8, -400, 0.3, 0.26)
    roll(b, T.FLASH - 0.35, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: the sea-song stamps in, a stab on 'strong', a droop on 'gave up', a roll into the flash"))

    # ============ REEF: a lazy sailing tune on musicbox and pads; a thud and bend when the ship hits
    ta, tb = T.FLASH + 0.05, span(3)[1]
    pads(b, ta, ["Dm", "F", "C", "Am"], (w("smashing") - ta) / 4, 0.14, 0.5)
    plucks(b, before(theme(ta + 0.1, [1, 2, 3, 4], stretch=0.9), w("smashing") - 0.2), 0.24)
    drum(b, w("smashing") - 0.03, 38, 0.6); stab(b, w("smashing") - 0.03, DARK, 0.3, fall=0.4)
    cut(b, tb)
    b.cues.append((T.FLASH, "reef: a lazy sailing tune on plucks, a thud and a falling stab on 'smashing'"))

    # ============ TOWERS: low drums under the storm, a sweep off on 'away'; a nervous trill, a droop on 'burned down'
    ta, tb = span(4)
    for k in range(int((w("swept") - ta) / (Q / 2))):
        drum(b, ta + k * Q / 2, 38 if k % 2 == 0 else 45, 0.22 + 0.02 * k)
    stab(b, w("swept") - 0.03, MIN, 0.32); horn(b, [(w("away") + 0.06 * k, 0.1, x) for k, x in enumerate((74, 72, 69, 67, 65, 62, 57))], 0.22)
    cut(b, tb)
    ta, tb = span(5)
    pads(b, ta, ["Dm", "Am"], (tb - ta) / 2, 0.14, 0.3); walk(ta, w("burned") - 0.1, (62, 65, 62, 64), 0.18, 0.5)
    bent(b, w("down") - 0.03, 65, 0.7, -500, 0.2, 0.24)
    cut(b, tb)
    b.cues.append((S(4)[0], "towers: drums and a run down on 'swept away', nervous plucks and a droop on 'burned down'"))

    # ============ STUDY: a thinking vamp on plucks, a stab on 'Smeaton', vibes asking the question
    ta, tb = span(6)
    walk(ta, w("smeaton") - 0.1, (50, 57, 62, 57, 53, 57, 60, 57), 0.2, 0.5); pads(b, ta, ["Dm", "F"], (tb - ta) / 2, 0.12, 0.4)
    stab(b, w("smeaton") - 0.03, [41, 48, 53, 57, 60, 65], 0.32)
    ta2, tb = span(7)
    pads(b, ta2, ["C", "Am"], (tb - ta2) / 2, 0.12, 0.4); melody(b, "vibes", before(theme(ta2, [3, 4], stretch=0.7), tb - 0.1), 0.2, 0, "vibes")
    cut(b, tb)
    b.cues.append((ta, "study: a thinking vamp, a stab on 'Smeaton', the question on vibes"))

    # ============ OAK: a bright F major bloom on 'oak tree'; the tune grows with the tower, a tuba step on 'wide', 'heavy', 'bottom'
    ta, tb = span(8, 9)
    stab(b, w("oak") - 0.03, [41, 48, 53, 57, 60, 65, 69], 0.38); sparkle(b, w("oak") - 0.03, (77, 81, 84, 89), 0.28)
    pads(b, ta, ["F", "C", "F", "Dm"], (tb - ta) / 4, 0.14, 0.4)
    horn(b, before(theme(w("drew"), [5, 6], stretch=0.8), w("wide") - 0.05), 0.24)
    horn(b, [(w("tower") + 0.07 * k, 0.1, x) for k, x in enumerate((53, 57, 60, 65, 69, 72))], 0.2)
    for kk, x in (("wide", 41), ("heavy", 36), ("bottom", 29)):
        horn(b, [(w(kk) - 0.03, 0.35, x + 12)], 0.34); drum(b, w(kk) - 0.03, x, 0.4)
    cut(b, tb)
    b.cues.append((ta, "oak: an F major bloom on 'oak tree', a run up with the tower, three heavy low notes"))

    # ============ YARD: the work song in full swing, clicks on 'jigsaw', a solid stab on 'locked' and on 'rock'
    ta, tb = span(10, 11)
    band(b, ta, tb, 0.26, 0.2, "light", 0.18, [1, 2, 3, 4])
    plucks(b, before(theme(ta, ALL, stretch=0.8), tb - 0.1), 0.24)
    stab(b, w("locked") - 0.03, MIN, 0.34); stab(b, w("rock2") - 0.03, DARK, 0.3)
    cut(b, tb)
    b.cues.append((ta, "yard: the work song in full swing, stabs on 'locked' and 'rock'"))

    # ============ NAVY: a sneaking bass, a cheeky fife march for the press gang; a glock shine on 'medal', a polite bend on 'please'
    ta, tb = span(12)
    walk(ta, w("navy") - 0.05, (38 + 12, 45 + 12, 48, 45 + 12), 0.2, 0.5)
    band(b, w("navy"), tb, 0.24, 0.2, "light", 0.2, [3, 2, 1]); melody(b, "fife", before(theme(w("navy"), [5, 6, 7], stretch=0.72), tb - 0.1), 0.2, 0, "fife")
    cut(b, tb)
    ta2, tb = span(13)
    pads(b, ta2, ["F", "C", "Dm", "C"], (tb - ta2) / 4, 0.13, 0.4); walk(ta2, w("medal") - 0.1, (65, 69, 72, 69), 0.16, 0.5)
    sparkle(b, w("medal") - 0.04, (77, 81, 84, 89, 93), 0.32)
    bent(b, w("please") - 0.03, 72, 0.7, -200, 0.3, 0.2); bent(b, w("take") - 0.03, 69, 0.7, -300, 0.3, 0.2)
    cut(b, tb)
    b.cues.append((ta, "navy: a sneaking bass, a fife march for the press gang, glock on 'medal', polite bends"))

    # ============ STORMS: the full band standing up to the sea; a dead stop, a crack and a low bend on 'didn't'
    ta, tb = span(14)
    band(b, ta, tb, 0.32, 0.24, "light", 0.24); horn(b, before(theme(ta, ALL, stretch=0.78), tb - 0.1), 0.28)
    stab(b, w("stood") - 0.03, MIN, 0.34); stab(b, w("storm3") - 0.03, MIN, 0.3)
    cut(b, tb)
    ta2, tb = span(15)
    bent(b, ta2, 57, 0.8, -100, 0.4, 0.2); drum(b, w("didnt") - 0.03, 33, 0.7); stab(b, w("didnt") - 0.03, [33, 38, 44], 0.34, fall=0.5)
    cut(b, tb)
    b.cues.append((ta, "storms: the full band stands up to the sea; a stop, a drum and a falling stab on 'didn't'"))

    # ============ BLOCKS: toy plucks climbing with the stack, a tumble on 'one'; tugging bends on the jigsaw; pads and a stab on 'hold on'
    ta, tb = span(16)
    walk(ta, w("wave") - 0.05, (62, 65, 69, 72, 74, 77, 81, 77), 0.2, 0.5)
    roll(b, w("wave"), w("push"), 0.08, 0.3, accent=0.3)
    horn(b, [(w("push") + 0.1 + 0.07 * k, 0.1, x) for k, x in enumerate((77, 74, 70, 67, 62))], 0.22); drum(b, w("one") - 0.03, 38, 0.4)
    cut(b, tb)
    ta, tb = span(17)
    pads(b, ta, ["F", "C"], (tb - ta) / 2, 0.12, 0.3)
    for k in range(3):
        bent(b, w("pulling") + k * 0.5, 62 + 2 * k, 0.42, 200, 0.2, 0.2)
    cut(b, tb)
    ta, tb = span(18)
    pads(b, ta, ["Am", "F"], (tb - ta) / 2, 0.13, 0.3); walk(ta, w("hold") - 0.1, (57, 60, 64, 60), 0.16, 0.5)
    stab(b, w("hold") - 0.03, [41, 48, 53, 57, 60, 65], 0.34); sparkle(b, w("on") - 0.03, (77, 81, 84), 0.24)
    cut(b, tb)
    b.cues.append((S(16)[0], "blocks: plucks climb with the stack and tumble, tugging bends on the jigsaw, a stab on 'hold on'"))

    # ============ COURSE: heavy steps for the ring, a big stab on 'all'; the tune low on horn while the rock wears away
    ta, tb = span(19)
    walk(ta, w("sea2"), (50, 57, 53, 57), 0.2, 0.5); pads(b, ta, ["Dm", "Am"], (tb - ta) / 2, 0.13, 0.3)
    roll(b, w("sea2"), w("them2"), 0.1, 0.4, accent=0.3); stab(b, w("all") - 0.03, MIN, 0.36); cut(b, tb)
    ta, tb = span(20)
    pads(b, ta, ["F", "C", "Am", "Dm"], (tb - ta) / 4, 0.14, 0.5); horn(b, before(theme(ta, [3, 4, 1], stretch=0.8), tb - 0.1), 0.22, -12)
    stab(b, w("held") - 0.03, [41, 48, 53, 57, 60], 0.28)
    for k in range(4):
        b.add("pluck", I.pluck(F((57, 53, 50, 45)[k]), 0.2, _r(), dur=0.3), w("wore") + 0.3 * k, 0.1)
    cut(b, tb)
    b.cues.append((S(19)[0], "course: a roll into 'them all'; the tune low on horn while the sea wears the rock away"))

    # ============ SHAKE: a wobbling tremolo on low horns, drum on 'wave'
    ta, tb = span(21)
    drum(b, w("wave2") - 0.03, 38, 0.6)
    for k in range(int((tb - w("wave2")) / 0.13)):
        b.add("pluck", I.pluck(F(57 if k % 2 else 63), 0.24, _r(), dur=0.18), w("wave2") + k * 0.13, 0.3 * (-1) ** k)
    pads(b, ta, ["Dm"], tb - ta, 0.14, 0.4); cut(b, tb)
    b.cues.append((ta, "shake: a wobbling tritone tremolo after the drum on 'wave'"))

    # ============ NEW TOWER: a proud band with the second half of the tune, a run up, a brass plop on 'land'
    ta, tb = span(22, 23)
    band(b, ta, w("top"), 0.26, 0.2, "light", 0.18, [5, 6, 7, 8]); horn(b, before(theme(ta, [5, 6, 7, 8], stretch=0.75), w("top") - 0.1), 0.26)
    horn(b, [(w("built") + 0.07 * k, 0.1, x) for k, x in enumerate((53, 57, 60, 65, 69, 72, 77))], 0.2)
    walk(w("top"), w("land") - 0.1, (77, 74, 72, 69, 65, 62), 0.2, 0.5); stab(b, w("land") - 0.03, [41, 48, 53, 57, 60, 65], 0.36); drum(b, w("land") - 0.03, 41, 0.5)
    cut(b, tb)
    b.cues.append((ta, "new tower: a proud band, a run up with it, a stab as the top half lands"))

    # ============ ENDING: straining bends on the ropes, a shrug on 'gave up'; the sea-song on musicbox at sunset and a two-note button
    ta, tb = span(24)
    pads(b, ta, ["Dm", "C"], (tb - ta) / 2, 0.12, 0.3)
    for k in range(3):
        bent(b, w("wouldnt") - 0.5 + k * 0.45, 57 + k, 0.38, 150, 0.2, 0.2)
    horn(b, [(w("gave2") - 0.03, 0.25, 65), (w("up2") - 0.03, 0.4, 60)], 0.24); cut(b, tb)
    ta = S(25)[0] + 0.03
    d = min(T.DUR - 0.95, w("leave") + 0.42)
    pads(b, ta, ["F", "C", "Dm", "C"], (d - ta) / 4, 0.14, 0.6)
    melody(b, "musicbox", before(theme(ta + 0.1, [5, 6, 8], stretch=0.95), d - 0.15), 0.24, 0, "musicbox", 0.1)
    cut(b, d - 0.03)
    b.add("pluck", I.pluck(F(72), 0.4, _r(), dur=0.3), d, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.8), d + 0.2, 0.0)
    b.add("pad", I.pad([F(x) for x in [41, 57, 60, 65]], max(0.4, T.DUR - d - 0.3), 0.3, _r(), att=0.04), d + 0.2)
    sparkle(b, d + 0.2, (77, 81, 84, 89), 0.3); drum(b, d + 0.2, 41, 0.4)
    b.cues.append((S(24)[0], "ending: straining bends, a shrug on 'gave up', the sea-song on musicbox at sunset, a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
