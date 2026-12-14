# Original score for "Goodyear's Bad Years" (Charles Goodyear and vulcanised rubber, Woburn, 1839), composed and
# synthesized here: our own jaunty 8-bar tinkerer's tune in G major (112 bpm) that hops D-G-B-A-G over G, skips
# E-G-C-B over C, trots A-F#-D-A over D7, lands B-G-G over G; then climbs B-D-E-G over Em, sways C-E-G-E over C,
# runs A-B-C-D-F# over D7 and closes on G; on plucks, vibes, musicbox, pads, horn and a little band, following the
# picture: a hush and a stab on 'stove' | the band for the rubber craze, a sticky bend on 'goo', a crack on 'cracked' |
# a plodding minor climb through the failed mixtures, a sinking horn on 'prison' | a hush, a stab on 'touched', a
# bright bloom on 'bendy' | soft pads and plucks under the cards | the band and the tune on horn for the tyres | the
# tune home on vibes, a button on 'gone'.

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
M.Q = Q = 60 / 112       # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "G": dict(oom=(43, 50), pah=[62, 67, 71], hi=[67, 71, 74]),
    "C": dict(oom=(48, 43), pah=[64, 67, 72], hi=[67, 72, 76]),
    "D7": dict(oom=(50, 45), pah=[60, 66, 69], hi=[66, 69, 72]),
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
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
    (1, 0, .5, 62), (1, .5, .5, 67), (1, 1, 1, 71), (1, 2, 1, 69), (1, 3, 1, 67),
    (2, 0, .5, 64), (2, .5, .5, 67), (2, 1, 1, 72), (2, 2, 2, 71),
    (3, 0, 1, 69), (3, 1, .5, 66), (3, 1.5, .5, 62), (3, 2, 2, 69),
    (4, 0, 1.5, 71), (4, 1.5, .5, 67), (4, 2, 2, 67),
    (5, 0, .5, 71), (5, .5, .5, 74), (5, 1, 1, 76), (5, 2, 2, 79),
    (6, 0, 1, 72), (6, 1, .5, 76), (6, 1.5, .5, 79), (6, 2, 2, 76),
    (7, 0, .5, 69), (7, .5, .5, 71), (7, 1, .5, 72), (7, 1.5, .5, 74), (7, 2, 2, 78),
    (8, 0, 3, 79), (8, 3, 1, 67),
]
CHB = {1: ["G"] * 4, 2: ["C"] * 4, 3: ["D7"] * 4, 4: ["G"] * 4, 5: ["Em"] * 4, 6: ["C"] * 4, 7: ["D7"] * 4, 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("craze", T.FLASH, S(4)[1]), ("struggle", S(5)[0], S(10)[1]), ("stove", S(11)[0], S(14)[1]),
    ("years", S(15)[0], S(15)[1]), ("science", S(16)[0], S(19)[1]), ("today", S(20)[0], S(21)[1]), ("ending", S(22)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 62, 67, 71], "C": [48, 64, 67, 72], "D7": [50, 60, 66, 69], "Em": [40, 64, 67, 71], "Am": [45, 64, 69, 72], "Bm": [47, 62, 66, 71]}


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

    # ============ HOOK: musicbox tune over a soft G pad, a hush, a stab on 'stove', a glock bloom on 'world', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["G", "C"], (T.FLASH - t0) / 2, 0.13, 0.3)
    melody(b, "musicbox", before(theme(t0 + 0.1, [1, 2], stretch=0.8), w("hot") - 0.1), 0.2, 12, "musicbox", 0.1)
    stab(b, w("stove") - 0.03, [43, 50, 55, 59, 62], 0.34)
    b.add("cymbal", I.cymbal(0.16, _r()), w("stove") - 0.03)
    sparkle(b, w("world") - 0.04, (79, 83, 86, 91), 0.3)
    roll(b, T.FLASH - 0.4, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: musicbox over a G pad, a stab on 'stove', glock on 'world', a roll into the flash"))

    # ============ CRAZE: the band and the tune on plucks for the craze; a sticky bend on 'goo'; a hush and a stab on 'cracked'
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.06
    band(b, t1, e1 + 0.3, 0.26, 0.2, "light", 0.18, [1, 2, 3, 4])
    plucks(b, before(theme(t1, [1, 2, 3, 4]), e1 - 0.1), 0.26)
    cut(b, e1)
    t2 = S(3)[0] + 0.05
    pads(b, t2, ["G", "C"], (S(3)[1] - t2) / 2, 0.12, 0.5)
    plucks(b, before(theme(t2, [1, 2], stretch=1.4), w("melted") - 0.1), 0.2)
    bent(b, w("goo") - 0.03, 67, 0.9, -300, 0.3, 0.22)
    cut(b, S(3)[1] - 0.06)
    t3 = S(4)[0] + 0.05
    pads(b, t3, ["Em"], S(4)[1] - t3, 0.1, 0.8)
    b.add("vibes", I.vibes(F(76), 0.2, _r()), t3 + 0.1, 0.2)
    stab(b, w("cracked") - 0.03, [40, 47, 52, 55, 59], 0.36)
    sparkle(b, w("cracked") - 0.03, (88, 91, 95), 0.22)
    cut(b, S(4)[1] - 0.06)
    b.cues.append((t1, "craze: the band and plucks for the craze, a sticky bend on 'goo', a stab and glass on 'cracked'"))

    # ============ STRUGGLE: tiptoe plucks as he's sure; glock pings on magnesia, lime, acid; a plodding minor climb on
    # 'nothing worked'; a falling stab on 'sold'; a sinking horn on 'prison'; a wobbly bend on 'lost his mind'
    t4 = S(5)[0] + 0.05
    e4 = S(6)[1] - 0.06
    plucks(b, before(theme(t4, [1, 2, 3], stretch=0.85), w("magnesia") - 0.15), 0.22)
    pads(b, t4, ["G", "C", "D7"], (e4 - t4) / 3, 0.12, 0.6)
    for k, key in enumerate(("magnesia", "lime", "acid")):
        sparkle(b, w(key) - 0.04, (79 + 2 * k, 83 + 2 * k), 0.24)
    cut(b, e4)
    t5 = S(7)[0] + 0.05
    e5 = S(8)[1] - 0.06
    pads(b, t5, ["Em", "Am", "Bm", "Em"], (e5 - t5) / 4, 0.12, 0.6)
    climb(t5, w("sold") - 0.08, 40, 0.14, 1, 6)
    stab(b, w("sold") - 0.03, [40, 47, 52, 55], 0.3, fall=3.0)
    cut(b, e5)
    t6 = S(9)[0] + 0.03
    pads(b, t6, ["Em"], S(9)[1] - t6, 0.1, 0.4)
    bent(b, w("prison") - 0.03, 64, 1.1, -400, 0.3, 0.28)
    drum(b, w("prison") - 0.03, 40, 0.4)
    cut(b, S(9)[1] - 0.06)
    t7 = S(10)[0] + 0.05
    plucks(b, [(t7 + k * Q / 2, Q / 2, [64, 67, 71, 67][k % 4]) for k in range(int((S(10)[1] - t7 - 0.1) / (Q / 2)))], 0.16)
    bent(b, w("lost") - 0.03, 71, 0.7, 200, 0.3, 0.2)
    cut(b, S(10)[1] - 0.06)
    b.cues.append((t4, "struggle: tiptoe plucks, glock pings on each mixture, a minor climb, a falling stab on 'sold', a sinking horn on 'prison', a wobbly bend on 'lost his mind'"))

    # ============ STOVE: a hush with a creeping climb to 'touched', a stab there; a held breath on 'should have melted';
    # a bright stab and glock bloom on 'bendy'; the tune on vibes for 'luckily', a glock on 'heat'
    t8 = S(11)[0] + 0.05
    pads(b, t8, ["G"], w("touched") - t8, 0.1, 0.8)
    climb(w("lump") - 0.2, w("touched") - 0.08, 55, 0.12, 1, 3)
    stab(b, w("touched") - 0.03, [43, 50, 55, 59, 62], 0.38)
    b.add("cymbal", I.cymbal(0.2, _r()), w("touched") - 0.03)
    pads(b, w("touched") + 0.3, ["D7"], S(12)[1] - w("touched") - 0.3, 0.11, 0.6)
    cut(b, S(12)[1] - 0.06)
    t9 = S(13)[0] + 0.02
    pads(b, t9, ["Em"], w("bendy") - t9, 0.1, 0.4)
    stab(b, w("bendy") - 0.03, [43, 50, 55, 59, 62, 67], 0.4)
    sparkle(b, w("bendy") - 0.03, (79, 83, 86, 91, 95), 0.34)
    cut(b, S(13)[1] - 0.06)
    t10 = S(14)[0] + 0.05
    e10 = S(14)[1] - 0.06
    melody(b, "vibes", before(theme(t10, [5, 6], stretch=0.9), e10 - 0.1), 0.22, 0, "vibes")
    pads(b, t10, ["Em", "C"], (e10 - t10) / 2, 0.13, 0.6)
    sparkle(b, w("realised") - 0.04, (83, 86, 91), 0.26)
    cut(b, e10)
    b.cues.append((t8, "stove: a hush and a climb to a stab on 'touched', a bright stab and glock bloom on 'bendy', the tune on vibes for 'luckily'"))

    # ============ YEARS: a falling stab on 'unluckily', slow plucks that plod on, a little glock on 'every time'
    t11 = S(15)[0] + 0.02
    stab(b, w("unluckily") - 0.03, [45, 52, 57, 60], 0.3, fall=3.0)
    pads(b, t11 + 0.3, ["Am", "D7"], (S(15)[1] - t11 - 0.4) / 2, 0.12, 0.6)
    plucks(b, [(w("took") + k * Q, Q, [57, 60, 62, 60][k % 4]) for k in range(int((S(15)[1] - w("took") - 0.15) / Q))], 0.15)
    sparkle(b, w("time") - 0.04, (79, 83), 0.2)
    cut(b, S(15)[1] - 0.06)
    b.cues.append((t11, "years: a falling stab on 'unluckily', plodding plucks, glock on 'every time'"))

    # ============ SCIENCE: soft pads and plucks under the cards; a slide down on 'melting', glock on 'bridges' and 'spring back'
    for i in (16, 17, 18, 19):
        ta, tb = S(i)[0] + 0.08, S(i)[1] - 0.06
        ch = {16: ["G", "C", "D7", "G"], 17: ["Em", "C"], 18: ["G", "C", "D7"], 19: ["G", "D7"]}[i]
        pads(b, ta, ch, (tb - ta) / len(ch), 0.13, 0.6)
        plucks(b, [(ta + k * Q, Q, [67, 71, 74, 71][k % 4]) for k in range(int((tb - ta) / Q))], 0.14)
        cut(b, tb)
    bent(b, w("melting") - 0.05, 71, 0.8, -500, 0.2, 0.2)
    sparkle(b, w("bridges") - 0.04, (83, 86, 91), 0.26)
    sparkle(b, w("spring") - 0.04, (79, 86, 91, 95), 0.28)
    b.cues.append((S(16)[0], "science: soft pads and plucks under the cards, a slide on 'melting', glock on 'bridges' and 'spring back'"))

    # ============ TODAY: the band and the tune on horn for the road and the tyre shop, a stab on 'Goodyear'
    t12 = S(20)[0] + 0.05
    e12 = S(21)[1] - 0.06
    band(b, t12, e12 + 0.4, 0.28, 0.22, "light", 0.2, ALL)
    horn(b, before(theme(t12, ALL, stretch=0.95), w("goodyear3") - 0.1), 0.24)
    stab(b, w("goodyear3") - 0.03, [43, 50, 55, 59, 62], 0.36)
    sparkle(b, w("goodyear3") - 0.03, (83, 86, 91, 95), 0.28)
    cut(b, e12)
    b.cues.append((t12, "today: the band and horn for the road and the tyres, a stab on 'Goodyear'"))

    # ============ ENDING: a puzzled bend on 'nothing to do with it', the tune home on vibes, a button on 'gone'
    t13 = S(22)[0] + 0.05
    stop = w("gone") - 0.05
    bent(b, w("nothing2") - 0.03, 71, 0.7, -200, 0.4, 0.2)
    pads(b, t13, ["C", "D7", "G"], (stop - t13) / 3, 0.14, 0.6)
    th = before(theme(w("named") - 0.1, [7, 8], stretch=0.6), stop - 0.1)
    melody(b, "vibes", th, 0.18, 0, "vibes")
    cut(b, stop)
    d = min(T.DUR - 1.0, w("gone") + 0.12)
    b.add("pluck", I.pluck(F(62), 0.4, _r(), dur=0.3), d, 0.0)
    b.add("pluck", I.pluck(F(67), 0.55, _r(), dur=0.9), d + 0.3, 0.0)
    b.add("pad", I.pad([F(m) for m in [43, 62, 67, 71]], max(0.5, T.DUR - d - 0.6), 0.3, _r(), att=0.05), d + 0.3)
    sparkle(b, d + 0.3, (79, 83, 86, 91), 0.28)
    drum(b, d + 0.3, 43, 0.4)
    b.cues.append((t13, "ending: a bend on 'nothing to do with it', the tune home on vibes, a two-note button on 'gone'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
