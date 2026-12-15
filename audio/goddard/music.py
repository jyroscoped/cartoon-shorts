# Original score for "Why Do Doctors Wear a Tube?" (Rene Laennec and the first stethoscope, Paris, 1816), composed and
# synthesized here: our own gentle promenade tune in F major (92 bpm): C-F-A-G-F over F, D-F-Bb-A over Bb, G-E-C-G over
# C7, A-F-F over F; then climbs A-C-D-F over Dm, sways Bb-D-F-D over Bb, runs G-A-Bb-C-E over C7 and lands on F; on
# musicbox, plucks, vibes, pads, horn and a little band, following the picture: a heartbeat pulse under the hook | the
# tune on horn through Paris | hushed pads in the consulting room, a wobble on 'improper', a held breath on 'stuck' |
# pluck taps for the beam and pin, a glock on 'loud and clear' | a heartbeat swell on 'louder', a droop on 'floppy',
# plodding plucks for the years | soft cards with ring-like glocks | the tune on vibes for the name | the band home on
# horn, a button on 'necks'.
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
M.Q = Q = 60 / 92       # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(41, 48), pah=[60, 65, 69], hi=[65, 69, 72]),
    "Bb": dict(oom=(46, 41), pah=[62, 65, 70], hi=[65, 70, 74]),
    "C7": dict(oom=(48, 43), pah=[58, 64, 67], hi=[64, 67, 70]),
    "Dm": dict(oom=(50, 45), pah=[62, 65, 69], hi=[65, 69, 74]),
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
    (1, 0, .5, 72), (1, .5, .5, 77), (1, 1, 1, 81), (1, 2, 1, 79), (1, 3, 1, 77),
    (2, 0, .5, 74), (2, .5, .5, 77), (2, 1, 1, 82), (2, 2, 2, 81),
    (3, 0, 1, 79), (3, 1, .5, 76), (3, 1.5, .5, 72), (3, 2, 2, 79),
    (4, 0, 1.5, 81), (4, 1.5, .5, 77), (4, 2, 2, 77),
    (5, 0, .5, 81), (5, .5, .5, 84), (5, 1, 1, 86), (5, 2, 2, 89),
    (6, 0, 1, 82), (6, 1, .5, 86), (6, 1.5, .5, 89), (6, 2, 2, 86),
    (7, 0, .5, 79), (7, .5, .5, 81), (7, 1, .5, 82), (7, 1.5, .5, 84), (7, 2, 2, 88),
    (8, 0, 3, 89), (8, 3, 1, 77),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["Dm"] * 4, 6: ["Bb"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("paris", T.FLASH, S(3)[1]), ("patient", S(4)[0], S(8)[1]), ("trick", S(9)[0], S(10)[1]),
    ("luckily", S(11)[0], S(13)[1]), ("cards", S(14)[0], S(16)[1]), ("named", S(17)[0], S(18)[1]), ("ending", S(19)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [46, 62, 65, 70], "C7": [48, 58, 64, 67], "Dm": [50, 62, 65, 69], "Gm": [43, 62, 67, 70], "Am": [45, 60, 64, 69]}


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

    def beat(t0, t1, vel=0.35, bpm=72):
        """a soft lub-dub heartbeat on the timpani"""
        k = 0
        while t0 + k * 60 / bpm < t1 - 0.1:
            drum(b, t0 + k * 60 / bpm, 41, vel); drum(b, t0 + k * 60 / bpm + 0.22, 41, vel * 0.7)
            k += 1

    # ============ HOOK: a heartbeat pulse under an F pad and the tune on musicbox, a glock on 'paper', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["F", "Bb", "C7"], (T.FLASH - t0) / 3, 0.13, 0.3)
    beat(t0 + 0.2, T.FLASH - 0.4, 0.22)
    melody(b, "musicbox", before(theme(t0 + 0.3, [1, 2, 3], stretch=0.9), w("roll") - 0.1), 0.2, 0, "musicbox", 0.1)
    sparkle(b, w("paper") - 0.04, (84, 89, 93), 0.26)
    roll(b, T.FLASH - 0.4, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a heartbeat pulse, the tune on musicbox over F pads, glock on 'paper', a roll into the flash"))

    # ============ PARIS: the band and the tune on horn along the street; a puzzled bend on 'awkward'; soft pads under the ear card
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.06
    band(b, t1, e1 + 0.3, 0.22, 0.18, "light", 0.15, ALL)
    horn(b, before(theme(t1, ALL, stretch=0.95), w("awkward") - 0.1), 0.2)
    bent(b, w("awkward") - 0.03, 77, 0.8, -200, 0.4, 0.2)
    cut(b, e1)
    t2 = S(3)[0] + 0.08
    pads(b, t2, ["Dm", "Bb"], (S(3)[1] - t2) / 2, 0.12, 0.6)
    beat(w("chest") - 0.3, S(3)[1] - 0.2, 0.18)
    cut(b, S(3)[1] - 0.06)
    b.cues.append((t1, "paris: the band and horn through the street, a bend on 'awkward', a faint heartbeat under the ear card"))

    # ============ PATIENT: hushed pads and tiptoe plucks; a sad slide on 'sick heart'; a wobble on 'improper'; a held breath and a stab on 'stuck'
    t3 = S(4)[0] + 0.05
    e3 = S(8)[1] - 0.06
    pads(b, t3, ["F", "Dm", "Bb", "C7"], (w("stuck") - t3) / 4, 0.12, 0.6)
    plucks(b, [(t3 + k * Q, Q, [65, 69, 72, 69][k % 4]) for k in range(int((w("improper") - t3 - 0.2) / Q))], 0.12)
    bent(b, w("sick") - 0.05, 77, 0.8, -300, 0.3, 0.18)
    bent(b, w("improper") - 0.03, 74, 0.6, 150, 0.2, 0.2)
    stab(b, w("stuck") - 0.03, [41, 48, 53, 57], 0.3)
    pads(b, w("then") - 0.1, ["F"], e3 - w("then") + 0.1, 0.12, 0.3)
    sparkle(b, w("remembered") - 0.04, (84, 89, 93, 96), 0.3)
    cut(b, e3)
    b.cues.append((t3, "patient: hushed pads and plucks, a sad slide on 'sick heart', a wobble on 'improper', a stab on 'stuck', glock on 'remembered'"))

    # ============ TRICK: pluck taps for the pin, a glock on 'loud and clear'; the tune on plucks as he rolls the paper
    t4 = S(9)[0] + 0.08
    e4 = S(9)[1] - 0.06
    pads(b, t4, ["F", "C7", "F"], (e4 - t4) / 3, 0.12, 0.6)
    for k in range(6):
        b.add("pluck", I.pluck(F(84 + (k % 2) * 2), 0.14, _r(), dur=0.15), w("scratch") - 0.03 + k * 0.12, 0.3)
    sparkle(b, w("loud") - 0.04, (84, 89, 93, 96), 0.3)
    cut(b, e4)
    t5 = S(10)[0] + 0.05
    e5 = S(10)[1] - 0.06
    plucks(b, before(theme(t5, [1, 2, 3, 4], stretch=0.85), e5 - 0.1), 0.22)
    pads(b, t5, ["F", "Bb", "C7", "F"], (e5 - t5) / 4, 0.12, 0.6)
    cut(b, e5)
    b.cues.append((t4, "trick: pin taps and a glock on 'loud and clear', the tune on plucks as he rolls the paper"))

    # ============ LUCKILY: a heartbeat swell and stab on 'louder'; a droop on 'floppy'; plodding plucks and a drum for the years
    t6 = S(11)[0] + 0.03
    pads(b, t6, ["F", "Bb"], (S(11)[1] - t6) / 2, 0.13, 0.4)
    beat(w("heard") - 0.1, S(11)[1] - 0.2, 0.3)
    stab(b, w("louder") - 0.03, [41, 48, 53, 57, 60, 65], 0.36)
    sparkle(b, w("louder") - 0.03, (84, 89, 93, 96, 101), 0.3)
    cut(b, S(11)[1] - 0.06)
    t7 = S(12)[0] + 0.02
    stab(b, w("unluckily") - 0.03, [43, 50, 55, 58], 0.28, fall=3.0)
    bent(b, w("floppy") - 0.05, 77, 1.0, -500, 0.2, 0.22)
    cut(b, S(12)[1] - 0.06)
    t8 = S(13)[0] + 0.05
    pads(b, t8, ["Dm", "C7"], (S(13)[1] - t8) / 2, 0.12, 0.6)
    plucks(b, [(t8 + k * Q, Q, [62, 65, 67, 65][k % 4]) for k in range(int((S(13)[1] - t8 - 0.15) / Q))], 0.15)
    drum(b, w("three") - 0.03, 41, 0.35)
    cut(b, S(13)[1] - 0.06)
    b.cues.append((t6, "luckily: a heartbeat and a stab on 'louder', a droop on 'floppy', plodding plucks for the years"))

    # ============ CARDS: soft pads and plucks; glock ripples on 'spreads'; a fading bend on 'fades'; a glock on 'ear'
    for i in (14, 15, 16):
        ta, tb = S(i)[0] + 0.08, S(i)[1] - 0.06
        ch = {14: ["F", "Bb", "C7"], 15: ["Dm", "Bb", "C7", "F"], 16: ["F", "C7", "F"]}[i]
        pads(b, ta, ch, (tb - ta) / len(ch), 0.13, 0.6)
        plucks(b, [(ta + k * Q, Q, [77, 81, 84, 81][k % 4]) for k in range(int((tb - ta) / Q))], 0.13)
        cut(b, tb)
    sparkle(b, w("spreads") - 0.04, (77, 81, 84, 89, 93), 0.24)
    bent(b, w("fades") - 0.05, 81, 0.9, -400, 0.2, 0.16)
    sparkle(b, w("ear3") - 0.04, (89, 93, 96), 0.28)
    b.cues.append((S(14)[0], "cards: soft pads and plucks, glock ripples on 'spreads', a fading bend on 'fades', glock on 'ear'"))

    # ============ NAMED: the tune on vibes, a bloom on 'Stethoscope', a giggle of plucks on 'chest-looker'
    t9 = S(17)[0] + 0.05
    e9 = S(18)[1] - 0.06
    pads(b, t9, ["Bb", "C7", "F"], (e9 - t9) / 3, 0.13, 0.6)
    melody(b, "vibes", before(theme(t9, [5, 6, 7], stretch=0.9), w("stethoscope") - 0.15), 0.2, 0, "vibes")
    stab(b, w("stethoscope") - 0.03, [41, 48, 53, 57, 60], 0.34)
    sparkle(b, w("stethoscope") - 0.03, (84, 89, 93, 96), 0.3)
    for k in range(4):
        b.add("pluck", I.pluck(F([77, 81, 79, 84][k]), 0.18, _r(), dur=0.2), w("looker") + k * 0.1, 0.2)
    cut(b, e9)
    b.cues.append((t9, "named: the tune on vibes, a stab and bloom on 'Stethoscope', a pluck giggle on 'chest-looker'"))

    # ============ ENDING: the band home on horn, a two-note button on 'necks'
    t10 = S(19)[0] + 0.05
    stop = w("necks") - 0.05
    band(b, t10, stop + 0.2, 0.24, 0.2, "light", 0.16, [5, 6, 7, 8])
    horn(b, before(theme(t10, [5, 6, 7, 8], stretch=0.75), stop - 0.1), 0.22)
    cut(b, stop)
    d = min(T.DUR - 1.0, w("necks") + 0.15)
    b.add("pluck", I.pluck(F(72), 0.4, _r(), dur=0.3), d, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.25, 0.0)
    b.add("pad", I.pad([F(m) for m in [41, 60, 65, 69]], max(0.5, T.DUR - d - 0.5), 0.3, _r(), att=0.05), d + 0.25)
    sparkle(b, d + 0.25, (84, 89, 93, 96), 0.3)
    drum(b, d + 0.25, 41, 0.4)
    b.cues.append((t10, "ending: the band home on horn, a two-note button on 'necks'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
