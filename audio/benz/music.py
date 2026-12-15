# Original score for "Mom Took the Car" (Bertha Benz, 1888), composed and synthesized here: our own road song in G major
# (116 bpm): a skipping D-G-B-A motif that keeps tripping over its own feet like a one-cylinder engine, answered by a
# run down over C and D7; the second half strides up over Em and Am. See the cue list at each section below.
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
M.Q = Q = 60 / 116       # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "D": dict(oom=(38, 45), pah=[54, 57, 60], hi=[57, 60, 66]),
    "Em": dict(oom=(40, 47), pah=[55, 59, 64], hi=[59, 64, 67]),
    "Am": dict(oom=(45, 40), pah=[57, 60, 64], hi=[60, 64, 69]),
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
    (1, 0, .5, 62), (1, .5, .5, 67), (1, 1, .5, 71), (1, 1.5, 1, 69), (1, 2.5, .5, 67), (1, 3, 1, 71),
    (2, 0, .5, 72), (2, .5, .5, 71), (2, 1, .5, 69), (2, 1.5, 1, 67), (2, 2.5, .5, 64), (2, 3, 1, 67),
    (3, 0, .5, 66), (3, .5, .5, 69), (3, 1, .5, 72), (3, 1.5, 1, 71), (3, 2.5, .5, 69), (3, 3, 1, 66),
    (4, 0, .5, 67), (4, .5, .5, 69), (4, 1, 1, 71), (4, 2, 1, 67), (4, 3, 1, 62),
    (5, 0, 1, 76), (5, 1, .5, 74), (5, 1.5, .5, 71), (5, 2, 1, 67), (5, 3, 1, 71),
    (6, 0, 1, 76), (6, 1, .5, 72), (6, 1.5, .5, 69), (6, 2, 2, 72),
    (7, 0, .5, 74), (7, .5, .5, 72), (7, 1, .5, 71), (7, 1.5, .5, 69), (7, 2, 1, 66), (7, 3, 1, 69),
    (8, 0, .5, 71), (8, .5, .5, 69), (8, 1, 1, 67), (8, 2, 2, 67),
]
CHB = {1: ["G"] * 4, 2: ["C"] * 4, 3: ["D"] * 4, 4: ["G"] * 4, 5: ["Em"] * 4, 6: ["Am"] * 4, 7: ["D"] * 4, 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, S(2)[1]), ("proud", S(3)[0], S(4)[1]), ("paid", S(5)[0], S(5)[1]), ("leave", S(6)[0], S(7)[1]), ("tests", S(8)[0], S(9)[1]),
    ("fixes", S(10)[0], S(11)[1]), ("hills", S(12)[0], S(13)[1]), ("cobbler", S(14)[0], S(14)[1]), ("water", S(15)[0], S(17)[1]),
    ("explain", S(18)[0], S(20)[1]), ("sweat", S(21)[0], S(22)[1]), ("arrive", S(23)[0], S(24)[1]), ("ending", S(25)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 59, 62, 67], "C": [48, 60, 64, 67], "D": [38, 57, 60, 66], "Em": [40, 59, 64, 67], "Am": [45, 60, 64, 69]}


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

    MAJ, DIM = [43, 50, 55, 59, 62, 67], [42, 48, 51, 57]
    # ============ HOOK: the road song at once, a stab on 'mom'; the sneak on tiptoe plucks, a wink on 'taking the car'
    t0 = 0.05
    stab(b, t0, MAJ, 0.24); band(b, t0, S(1)[1], 0.28, 0.22, "light", 0.2)
    horn(b, before(theme(t0, [1, 2], stretch=0.82), w("mom") - 0.05), 0.28)
    cut(b, S(1)[1] - 0.02)
    ta, tb = S(2)[0] + 0.05, T.FLASH
    stab(b, w("mom") - 0.03, MAJ, 0.26)
    walk(ta + 0.3, w("taking") - 0.1, (55, 58, 59, 62, 60, 58, 55, 50), 0.2, 0.5)
    bent(b, w("tell") - 0.03, 62, 0.4, 100, 0.3, 0.16)
    horn(b, [(w("taking") - 0.03, 0.14, 67), (w("taking") + 0.2, 0.14, 71), (w("car") - 0.03, 0.3, 74)], 0.24)
    roll(b, tb - 0.3, tb - 0.03, 0.1, 0.35, accent=0.4); cut(b, tb - 0.02)
    b.cues.append((t0, "hook: the road song starts with the engine, tiptoe plucks past the sleeping husband, three winking notes on 'taking the car'"))

    # ============ PROUD: a puffed-up tuba march for Karl, a fall on 'nobody', a flat plop on 'one'
    ta, tb = span(3)
    band(b, ta, tb, 0.28, 0.22, "light", 0.2, [1, 4, 5, 7]); horn(b, before(theme(ta, [5, 6, 7], -12, 0.8), tb - 0.1), 0.26)
    stab(b, w("karl") - 0.03, MAJ, 0.28); sparkle(b, w("built") - 0.03, (79, 83, 86), 0.24); cut(b, tb)
    ta, tb = span(4)
    horn(b, [(ta + 0.02, 0.24, 62), (ta + 0.3, 0.24, 61), (w("wanted") - 0.03, 0.4, 60)], 0.24); drum(b, w("one") - 0.03, 38, 0.5); bent(b, w("one") - 0.03, 55, 0.3, -300, 0.2, 0.22); cut(b, tb)
    b.cues.append((S(3)[0], "proud: a puffed-up low march for Karl; three sinking notes and a plop on 'nobody wanted one'"))

    # ============ PAID: coins on glock over warm pads; a dead stop on 'done', a spring back on 'waiting'
    ta, tb = span(5)
    pads(b, ta, ["G", "C"], (w("done") - ta) / 2, 0.14, 0.3); plucks(b, before(theme(ta, [1, 2, 3], stretch=0.75), w("done") - 0.1), 0.24)
    sparkle(b, w("paid") - 0.03, (79, 83, 86, 91), 0.26); stab(b, w("done") - 0.03, DIM, 0.34); horn(b, [(w("waiting") - 0.03, 0.12, 62), (w("waiting") + 0.14, 0.12, 67), (w("waiting") + 0.28, 0.2, 71)], 0.22)
    cut(b, tb)
    b.cues.append((ta, "paid: glock coins over plucks; a hard stab on 'done'"))

    # ============ LEAVE: music box at dawn, then the full band when the car pulls away; the tune rides out over the wide shot
    ta = span(6)[0]; tb = w("took") - 0.06
    pads(b, ta, ["G", "Em"], (tb - ta) / 2, 0.13, 0.5); melody(b, "musicbox", before(theme(ta + 0.1, [1, 2, 4], stretch=0.85), tb - 0.1), 0.2, 0, "musicbox")
    cut(b, tb); ta, tb = w("took") - 0.03, span(7)[1]
    stab(b, ta, MAJ, 0.34); band(b, ta, tb, 0.34, 0.26, "light", 0.26, [1, 2, 3, 4]); horn(b, before(theme(ta, [1, 2, 3], stretch=0.85), tb - 0.1), 0.32)
    b.add("cymbal", I.cymbal(0.24, _r(), 1.2), ta); cut(b, tb)
    b.cues.append((S(6)[0], "leave: a music box at dawn; the whole band on 'took the car' and out over the fields"))

    # ============ TESTS: a short silly march that bumps into the hay; nervous plucks and a wheeze on 'blocked'
    ta, tb = span(8)
    band(b, ta, w("short") - 0.05, 0.28, 0.22, "light", 0.18, [5, 6]); plucks(b, before(theme(ta, [5, 6], stretch=0.6), w("short") - 0.1), 0.24)
    stab(b, w("short") - 0.03, DIM, 0.3, fall=0.4); drum(b, w("short") - 0.03, 38, 0.5); cut(b, tb)
    ta, tb = span(9)
    walk(ta, w("blocked") - 0.05, (55, 59, 62, 59), 0.2, 0.5); pads(b, ta, ["G", "D"], (tb - ta) / 2, 0.12, 0.3)
    bent(b, w("blocked") - 0.06, 60, 0.6, -700, 0.15, 0.26); cut(b, tb)
    b.cues.append((S(8)[0], "tests: a small march that runs into the hay; the horn wheezes out on 'blocked'"))

    # ============ FIXES: sly pizzicato for the hatpin, zap trills, a proud little flourish on 'garter'
    ta, tb = span(10)
    walk(ta, w("hatpin") - 0.05, (67, 66, 67, 71, 69, 66, 62, 66), 0.2, 0.5); sparkle(b, w("hatpin") - 0.03, (79, 83, 86, 91), 0.3); cut(b, tb)
    ta, tb = span(11)
    pads(b, ta, ["Em", "D"], (w("garter") - ta) / 2, 0.12, 0.3); walk(ta, w("garter") - 0.1, (64, 67, 66, 67, 64, 63, 64, 59), 0.18, 0.5)
    horn(b, [(w("garter") - 0.03, 0.1, 67), (w("garter") + 0.1, 0.1, 71), (w("garter") + 0.2, 0.22, 74)], 0.28); sparkle(b, w("garter"), (83, 86, 91), 0.26); cut(b, tb)
    b.cues.append((S(10)[0], "fixes: sly pizzicato, glock on 'hatpin', a three-note flourish on 'garter'"))

    # ============ HILLS: the tune heaves uphill in low steps; then tumbles downhill ever faster
    ta, tb = span(12)
    for k in range(int((tb - ta - 0.2) / (Q * 1.0))):
        mm = 43 + (0, 2, 4, 5, 7, 9, 11)[k % 7]; horn(b, [(ta + k * Q, 0.3, mm + 12)], 0.2 + 0.01 * k); drum(b, ta + k * Q, 38, 0.24)
    stab(b, w("pushed") - 0.03, MAJ, 0.3); cut(b, tb)
    ta, tb = span(13)
    stab(b, w("worse") - 0.03, DIM, 0.34)
    n, t, d = 0, ta, 0.26
    while t < tb - 0.15:
        b.add("pluck", I.pluck(F(79 - (n * 2) % 25), 0.22, _r(), dur=0.2), t, 0.3 * (-1) ** n); t += d; d = max(0.1, d * 0.965); n += 1
    roll(b, w("brakes"), w("out2"), 0.06, 0.26, accent=0.2); bent(b, w("out2") - 0.03, 67, 0.4, -900, 0.1, 0.26); cut(b, tb)
    b.cues.append((S(12)[0], "hills: the tune heaves up in low steps; plucks tumble down faster and faster to 'wearing out'"))

    # ============ COBBLER: a friendly village waltz feel on fife and band, stab on 'leather', a proud cadence on 'lining'
    ta, tb = span(14)
    band(b, ta, w("invented") - 0.05, 0.26, 0.22, "light", 0.18, [1, 2, 3, 4]); melody(b, "fife", before(theme(ta, [1, 2, 3, 4], 12, 0.8), w("invented") - 0.1), 0.18, 0, "fife")
    stab(b, w("leather") - 0.03, MAJ, 0.26); horn(b, [(w("invented") - 0.03 + 0.11 * k, 0.12, x) for k, x in enumerate((62, 66, 69, 74))], 0.24)
    stab(b, w("lining") - 0.03, MAJ, 0.32); sparkle(b, w("lining"), (79, 83, 86, 91), 0.3); cut(b, tb)
    b.cues.append((ta, "cobbler: a village tune on fife, a run and a cadence for the first brake lining"))

    # ============ WATER: a panting two-note vamp, the tune on plucks while filling, rising tremolo to the boil
    ta, tb = span(15)
    for k in range(int((tb - ta) / (Q / 2))):
        b.add("pluck", I.pluck(F(55 if k % 2 else 59), 0.2, _r(), dur=0.2), ta + k * Q / 2, 0.15 * (-1) ** k)
    bent(b, w("thirsty") - 0.03, 59, 0.45, -300, 0.3, 0.22); cut(b, tb)
    ta, tb = span(16)
    pads(b, ta, ["C", "G", "C", "D"], (tb - ta) / 4, 0.13, 0.4); plucks(b, before(theme(ta, [5, 6, 8], stretch=0.8), tb - 0.1), 0.24); cut(b, tb)
    ta, tb = span(17)
    walk(ta, w("boiling") - 0.05, (64, 63, 64, 60), 0.18, 0.5); stab(b, w("boiling") - 0.03, DIM, 0.32)
    for k in range(int((w("water2") - w("boiling")) / 0.1)):
        b.add("pluck", I.pluck(F(66 + (k % 2) * 3 + k // 3), 0.2, _r(), dur=0.15), w("boiling") + 0.1 + k * 0.1, 0.3 * (-1) ** k)
    horn(b, [(w("water2") - 0.03, 0.2, 63), (w("away") - 0.03, 0.4, 58)], 0.22); cut(b, tb)
    b.cues.append((S(15)[0], "water: a panting vamp, the tune on plucks, a rising tremolo to 'boiling', two sinking notes on 'away'"))

    # ============ EXPLAIN: a ticking question vamp; heat climbs by half steps to a dead stop on 'jams'; the jacket blooms in C and G
    ta, tb = span(18)
    walk(ta, tb, (55, 59, 62, 66, 64, 59), 0.18, 0.5); stab(b, w("heat") - 0.03, [40, 47, 55, 59, 64], 0.3); b.add("glock", I.glock(F(91), 0.3, _r()), w("push") - 0.03, 0.2); cut(b, tb)
    ta, tb = span(19)
    tj = w("jams") - 0.05
    pads(b, ta, ["Em", "Am"], (tj - ta) / 2, 0.14, 0.4)
    for k in range(int((tj - ta) / (Q / 2))):
        b.add("pluck", I.pluck(F(52 + k // 2 + 12 * (k % 2)), 0.16 + 0.006 * k, _r(), dur=0.2), ta + k * Q / 2, 0.2 * (-1) ** k)
    cut(b, tj); stab(b, w("jams") - 0.03, DIM, 0.4); drum(b, w("jams") - 0.03, 31, 0.7); cut(b, tb)
    ta, tb = span(20)
    pads(b, ta, ["C", "G", "C", "D", "G"], (tb - ta) / 5, 0.15, 0.4); melody(b, "vibes", before(theme(w("jacket"), [5, 6, 7, 8], stretch=0.75), tb - 0.1), 0.22, 0, "vibes")
    stab(b, w("jacket") - 0.03, [48, 55, 60, 64, 67], 0.28); sparkle(b, w("steam") - 0.03, (79, 84, 88, 91), 0.26); cut(b, tb)
    b.cues.append((S(18)[0], "explain: a ticking vamp, heat climbing by half steps to a dead stop on 'jams'; cool vibes over C for the jacket of water"))

    # ============ SWEAT: a brisk run on plucks; a laughing turn on 'sweating'
    ta, tb = span(21)
    band(b, ta, tb, 0.24, 0.2, "light", 0.2, [1]); plucks(b, before(theme(ta, [1, 2], 0, 0.6), tb - 0.1), 0.24); cut(b, tb)
    ta, tb = span(22)
    walk(ta, w("sweating") - 0.1, (62, 60, 59, 57), 0.18, 1.0); horn(b, [(w("sweating") - 0.03 + 0.09 * k, 0.09, x) for k, x in enumerate((74, 71, 74, 71, 67))], 0.26); cut(b, tb)
    b.cues.append((S(21)[0], "sweat: the tune at a run; a laughing turn on 'sweating'"))

    # ============ ARRIVE: a tired music box in the dark, the band wakes on 'made it'; a shocked chord for the telegram
    ta = span(23)[0]; tb = w("made") - 0.06
    pads(b, ta, ["Em"], tb - ta, 0.14, 0.4); melody(b, "musicbox", before(theme(ta, [5], stretch=0.8), tb - 0.1), 0.2, 0, "musicbox")
    horn(b, [(w("made") - 0.03, 0.12, 62), (w("made") + 0.11, 0.12, 67), (w("made") + 0.22, 0.4, 71)], 0.3); stab(b, w("made") + 0.22, MAJ, 0.3); sparkle(b, w("made") + 0.22, (79, 83, 86, 91), 0.28); cut(b, span(23)[1])
    ta, tb = span(24)
    walk(ta, w("telegram") - 0.05, (55, 62), 0.2, 0.5); stab(b, w("telegram") - 0.03, DIM, 0.36); cut(b, tb)
    b.cues.append((S(23)[0], "arrive: a tired music box, then a fanfare on 'made it'; a shocked chord on 'telegram'"))

    # ============ ENDING: the list tumbles down on plucks, a shop waltz on vibes; the full band for the first gas station and a two-note button
    ta, tb = span(25)
    pads(b, ta, ["G", "D"], (tb - ta) / 2, 0.12, 0.3)
    for k in range(13):
        b.add("pluck", I.pluck(F(86 - 2 * k), 0.22, _r(), dur=0.2), w("list") - 0.03 + 0.075 * k, 0.2 * (-1) ** k)
    horn(b, [(w("fix") - 0.03, 0.3, 62)], 0.2); cut(b, tb)
    ta, tb = span(26)
    pads(b, ta, ["C", "G"], (tb - ta) / 2, 0.13, 0.4); melody(b, "vibes", before(theme(ta, [5, 6, 7], stretch=0.75), tb - 0.1), 0.2, 0, "vibes"); b.add("glock", I.glock(F(91), 0.34, _r()), w("bought") - 0.03, 0.2); cut(b, tb)
    ta = S(27)[0] + 0.03
    d = min(T.DUR - 0.95, w("world") + 0.4)
    band(b, ta, w("gas") - 0.05, 0.28, 0.22, "light", 0.2, [1, 2]); plucks(b, before(theme(ta, [1, 2, 3], stretch=0.7), w("gas") - 0.1), 0.24)
    stab(b, w("gas") - 0.03, MAJ, 0.34); horn(b, before(theme(w("gas"), [5, 8], stretch=0.8), d - 0.1), 0.28); pads(b, w("gas"), ["C", "D"], (d - w("gas")) / 2, 0.14, 0.2)
    cut(b, d - 0.03)
    stab(b, d, [38, 50, 54, 57, 62], 0.28); stab(b, d + 0.24, MAJ + [71], 0.4); drum(b, d + 0.24, 43, 0.5)
    b.add("pad", I.pad([F(x) for x in [43, 59, 62, 67]], max(0.4, T.DUR - d - 0.35), 0.3, _r(), att=0.04), d + 0.24); sparkle(b, d + 0.24, (79, 83, 86, 91), 0.32)
    b.cues.append((S(25)[0], "ending: plucks tumble down the list, vibes in the pharmacy, the band back for 'gas station' and a two-chord button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
