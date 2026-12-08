# Original score for "A Liner That Really Sucked" (1911: HMS Hawke is sucked into the Olympic; 1912: the New York swings at
# the Titanic), composed and synthesized here: our own striding 8-bar march in F major (108 bpm) that drops from the C
# to the F, climbs a Bb arpeggio, steps down a C7 and lands, answered by a Dm climb, a Gm sigh and a C7 run up to the
# high F, on horn, fife, vibes, pluck and oom-pah, following the picture: musicbox under the hook and a sour horn bend
# on "rude" | the tune on horn for the docks, a stab on "biggest" | a drive for the Solent, a low Gm stab on the Hawke,
# a creeping climb as the ships close, silence for "It didn't listen", an eerie climb as she slides and swings |
# silence, then a hit on "crunch", plucks on "luckily", a falling stab on "unluckily", a sag on "sucked" | the tune
# on vibes under the cards | a gavel hit for the court, a sag on "pay", a ledger for the shaft | the tune softly as
# the Titanic leaves, a hit on "snapped", a climb, silence for "It missed by about a metre" | the tune home, a button
# on "again".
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

# our theme: (bar, beat, length in quarters, midi): bar 1 drops from C to A and F and back to A, 2 climbs Bb-D-F, 3 steps
# down the C7 (C-Bb-G-E-G), 4 holds the F with a low C pickup; bar 5 climbs D-F-A-D on Dm, 6 sighs D-Bb-G on Gm, 7 runs
# E-G-Bb-C-E up the C7 and 8 lands on the high F
THEME = [
    (1, 0, 1.5, 72), (1, 1.5, .5, 69), (1, 2, 1, 65), (1, 3, 1, 69),
    (2, 0, 1, 70), (2, 1, 1, 74), (2, 2, 1.5, 77), (2, 3.5, .5, 74),
    (3, 0, 1, 72), (3, 1, .5, 70), (3, 1.5, .5, 67), (3, 2, 1, 64), (3, 3, 1, 67),
    (4, 0, 3, 65), (4, 3, 1, 60),
    (5, 0, 1, 62), (5, 1, 1, 65), (5, 2, 1, 69), (5, 3, 1, 74),
    (6, 0, 1.5, 74), (6, 1.5, .5, 70), (6, 2, 2, 67),
    (7, 0, 1, 64), (7, 1, .5, 67), (7, 1.5, .5, 70), (7, 2, 1, 72), (7, 3, 1, 76),
    (8, 0, 3, 77), (8, 3, 1, 60),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["Dm"] * 4, 6: ["Gm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("docks", T.FLASH, S(3)[1]), ("solent", S(4)[0], S(8)[1]), ("crunch", S(9)[0], S(11)[1]),
    ("explain", S(12)[0], S(16)[1]), ("court", S(17)[0], S(19)[1]), ("april", S(20)[0], S(22)[1]), ("ending", S(23)[0], T.DUR),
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

    # ============ HOOK: an F pad and walking plucks, the first bar on musicbox, a sour horn bend on 'rude', a roll into
    # the flash
    t0 = 0.05
    pads(b, t0, ["F"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, T.FLASH - 0.2, 0.18, (53, 60, 57, 60))
    melody(b, "musicbox", before(theme(t0 + 0.1, [1]), w("rude") - 0.1), 0.3, 12, "musicbox", 0.1)
    bent(b, w("rude") - 0.04, 69, 0.8, -100, 0.35, 0.34)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: an F pad and walking plucks, the first bar on musicbox, a sour horn bend on 'rude', a roll into the flash"))

    # ============ DOCKS: the tune on horn over a light oom-pah, glock on 'Olympic', a stab and cymbal on 'biggest'; fife
    # joins as Captain Smith steams out
    t1 = T.FLASH + 0.05
    e1 = S(3)[1] - 0.06
    band(b, t1, e1 + 0.4, 0.32, 0.22, "light", 0.2, ALL)
    th = before(theme(t1, ALL), e1 - 0.1)
    horn(b, th, 0.36)
    melody(b, "fife", [e for e in th if e[0] >= w("captain") - 0.1], 0.2, 12, "fife", -0.1)
    sparkle(b, w("olympic") - 0.04, (77, 81, 84), 0.3)
    stab(b, w("biggest") - 0.03, [41, 48, 53, 57, 60], 0.38)
    b.add("cymbal", I.cymbal(0.18, _r()), w("biggest") - 0.03)
    cut(b, e1 + 0.03)
    b.cues.append((t1, "docks: the tune on horn over a light oom-pah, glock on 'Olympic', a stab and cymbal on 'biggest', fife joins as Smith steams out"))

    # ============ SOLENT: a drive with the tune for the two ships, a low Gm stab on 'Hawke'; a creeping climb on
    # 'closer and closer', a stab on 'steered', silence for "It didn't listen."; then a low eerie climb under Dm as she
    # slides, glock on 'invisible', faster on 'swung', cut before 'crunch'
    t2 = S(4)[0] + 0.05
    e2 = w("closer") - 0.06
    band(b, t2, e2 + 0.3, 0.32, 0.22, "drive", 0.2, [5, 6, 7, 8])
    horn(b, before(theme(t2, [5, 6, 7, 8]), e2 - 0.1), 0.34)
    stab(b, w("hawke") - 0.03, [31, 38, 43, 46, 50], 0.4)
    drum(b, w("hawke") - 0.03, 31, 0.45)
    cut(b, e2 + 0.03)
    climb(w("closer") - 0.03, w("steered") - 0.08, 50, 0.2, 1, 4)
    pads(b, w("closer") - 0.03, ["Dm"], w("steered") - w("closer"), 0.16, 0.4)
    stab(b, w("steered") - 0.03, [38, 45, 50, 53], 0.36)
    cut(b, w("didnt") - 0.1)
    t3 = w("slid") - 0.03
    pads(b, t3, ["Dm", "Gm"], (w("swung") - t3) / 2, 0.15, 0.6)
    climb(t3, w("swung") - 0.05, 45, 0.16, 1, 6)
    sparkle(b, w("invisible") - 0.04, (81, 84, 89), 0.26)
    climb(w("swung") - 0.03, w("crunch") - 0.12, 52, 0.2, 1, 2)
    cut(b, w("crunch") - 0.1)
    b.cues.append((t2, "solent: a drive and bars 5-8 on horn for the two ships, a low Gm stab on 'Hawke'; a creeping climb on 'closer and closer', a stab on 'steered', silence for 'It didn't listen'; an eerie climb as she slides, glock on 'invisible', quicker on 'swung', cut before 'crunch'"))

    # ============ CRUNCH: timpani, stab and cymbal on 'crunch', a second hit on 'holes'; hopeful plucks on 'luckily', a
    # falling stab on 'unluckily', a low hit on 'blamed', a horn sag on 'sucked'
    t4 = w("crunch") - 0.03
    drum(b, t4, 29, 0.6)
    stab(b, t4, [29, 36, 41, 48, 53], 0.46)
    b.add("cymbal", I.cymbal(0.24, _r()), t4)
    stab(b, w("holes") - 0.03, [34, 41, 46, 50], 0.36)
    t5 = w("luckily") - 0.04
    plucks(b, [(t5 + k * Q / 2, Q / 2, [65, 69, 72, 77][k % 4]) for k in range(int((w("unluckily") - t5) / (Q / 2)))], 0.24)
    pads(b, t5, ["F", "Bb"], (w("unluckily") - t5) / 2, 0.16, 0.5)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [41, 48, 53, 56], 0.38, fall=3.0)
    pads(b, w("unluckily") + 0.3, ["Dm", "Gm"], (w("sucked") - w("unluckily") - 0.3) / 2, 0.15, 0.6)
    drum(b, w("blamed") - 0.03, 31, 0.4)
    bent(b, w("sucked") - 0.04, 65, 1.1, -200, 0.3, 0.34)
    cut(b, S(11)[1] - 0.06)
    b.cues.append((t4, "crunch: timpani, stab and cymbal on 'crunch', a hit on 'holes'; hopeful plucks on 'luckily', a falling stab on 'unluckily', a low thud on 'blamed', a horn sag on 'sucked'"))

    # ============ EXPLAIN: the tune on vibes over soft pads and a pluck under the cards; glock on 'gap', 'shoots' and
    # 'less', a stab on 'shoved', a low hit on 'pull'
    t6 = S(12)[0] + 0.1
    e6 = S(16)[1] - 0.1
    melody(b, "vibes", before(theme(t6, ALL + ALL, stretch=1.1), e6), 0.22, 0, "vibes")
    pads(b, t6, ["F", "Bb", "C7", "F", "Dm", "Gm", "C7", "F"], (e6 - t6) / 8, 0.2, 0.8)
    chug(t6, e6, 0.12, (53, 60))
    for key in ("gap", "shoots", "less"):
        sparkle(b, w(key) - 0.05, (77, 81, 84, 89), 0.28)
    stab(b, w("shoved") - 0.03, [34, 41, 46, 50], 0.34)
    drum(b, w("pull") - 0.03, 29, 0.45)
    cut(b, e6 + 0.06)
    b.cues.append((t6, "explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'gap', 'shoots' and 'less', a stab on 'shoved', a low hit on 'pull'"))

    # ============ COURT: a gavel hit (timpani and stab) on 'court', a falling stab on 'pay'; a ledger of plucks for the
    # borrowed shaft and a sag on 'delaying'; bars 5-8 slow on horn for April
    t7 = S(17)[0] + 0.05
    drum(b, w("court") - 0.03, 36, 0.5)
    stab(b, w("court") - 0.03, [36, 43, 48, 52], 0.36)
    pads(b, t7 + 0.4, ["Gm", "C7"], (w("pay") - t7 - 0.4) / 2, 0.15, 0.5)
    stab(b, w("pay") - 0.03, [41, 48, 53, 57], 0.38, fall=2.0)
    cut(b, S(17)[1] - 0.06)
    t8 = S(18)[0] + 0.1
    pads(b, t8, ["F", "Dm", "Bb", "C7"], (w("delaying") - t8) / 4, 0.15, 0.6)
    for k in range(10):
        b.add("pluck", I.pluck(F([53, 57, 60, 62, 65][k % 5]), 0.2, _r(), dur=0.2), w("borrowed") + k * Q / 3, 0.2 * np.sin(k))
    sparkle(b, w("shaft") - 0.04, (77, 81, 84), 0.26)
    bent(b, w("delaying") - 0.04, 65, 1.0, -120, 0.3, 0.3)
    cut(b, S(18)[1] - 0.06)
    t9 = S(19)[0] + 0.05
    e9 = S(19)[1] - 0.05
    horn(b, before(theme(t9, [5, 6], stretch=0.75), e9), 0.3)
    pads(b, t9, ["Dm", "Gm"], (e9 - t9) / 2, 0.18, 0.6)
    cut(b, e9 + 0.04)
    b.cues.append((t7, "court: a gavel hit on 'court', a falling stab on 'pay'; a ledger of plucks for the borrowed shaft, glock on 'shaft', a sag on 'delaying'; bars 5-6 on horn for April"))

    # ============ APRIL: the tune softly on horn as the Titanic passes the New York, a hit and cymbal on 'snapped', a
    # quick climb as she swings, silence for "It missed by about a metre."
    t10 = S(20)[0] + 0.05
    e10 = w("snapped") - 0.06
    band(b, t10, e10 + 0.3, 0.28, 0.2, "light", 0.18, [7, 8, 1, 2])
    horn(b, before(theme(t10, [7, 8, 1, 2]), e10 - 0.1), 0.32)
    cut(b, e10 + 0.03)
    stab(b, w("snapped") - 0.03, [36, 43, 48, 52, 58], 0.42)
    b.add("cymbal", I.cymbal(0.2, _r()), w("snapped") - 0.03)
    drum(b, w("snapped") - 0.03, 36, 0.45)
    climb(w("snapped") + 0.3, w("missed") - 0.15, 52, 0.2, 1, 2)
    cut(b, w("missed") - 0.12)
    b.cues.append((t10, "april: the tune softly on horn as the Titanic passes the New York, a hit and cymbal on 'snapped', a quick climb as it swings, silence for 'It missed by about a metre'"))

    # ============ ENDING: the tune home on horn and fife over the oom-pah from 'shown everyone the trick', a stab and
    # cymbal on 'again', a two-note button
    t11 = w("olympic4") - 0.03
    stop = w("again") - 0.03
    band(b, t11, stop, 0.32, 0.22, "light", 0.2, ALL)
    th = before(theme(t11, [5, 6, 7, 8], stretch=0.8), stop - 0.1)
    horn(b, th, 0.36)
    melody(b, "fife", [e for e in th if e[0] >= w("little") - 0.1], 0.2, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop, [41, 48, 53, 57, 65], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop)
    d = min(T.DUR - 1.0, stop + 0.7)
    b.add("pluck", I.pluck(F(60), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(65), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 29, 0.4)
    b.cues.append((t11, "ending: the tune home on horn and fife from 'shown everyone the trick', a stab and cymbal on 'again', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
