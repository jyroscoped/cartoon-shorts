# Original score for "Concorde Ate Their Hats" (the supersonic airliner grows up to 30 cm in flight; the flight
# engineers' caps get wedged in the gap), composed and synthesized here: our own soaring 8-bar tune in F major
# (120 bpm) that leaps down from the high C and climbs back over a C7, on horn, fife, vibes, pluck and oom-pah, following
# the picture: a pad and plucks under the hook with a glock rise on "grow" | the tune on horn for the jet set, a stab
# on "sound" | vibes and glock for champagne and tiny windows | a brisk drive for two thousand km/h, a bend on "effect" |
# a tremolo climb while the air squashes and the skin heats, a hit on "boiling" | a jaunty musicbox for the painters,
# a stab on "grew" | hopeful plucks on "luckily", a fall on "unluckily", a hit on the gap | vibes under the cards |
# the tune slow and golden as it shrinks, a thunk on "closed" | sneaky plucks for the idea, a hit on "closed", a sag on
# "stuck" | the tune home on horn and fife, a button on "richer".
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
M.Q = Q = 60 / 120         # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(41, 48), pah=[65, 69, 72], hi=[69, 72, 77]),
    "Bb": dict(oom=(34, 41), pah=[62, 65, 70], hi=[65, 70, 74]),
    "C": dict(oom=(36, 43), pah=[64, 67, 72], hi=[67, 72, 76]),
    "C7": dict(oom=(36, 43), pah=[64, 70, 72], hi=[67, 70, 76]),
    "Dm": dict(oom=(38, 45), pah=[62, 65, 69], hi=[65, 69, 74]),
    "Gm": dict(oom=(31, 38), pah=[62, 67, 70], hi=[67, 70, 74]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): a long high C falling through A to F and back up in bar 1, a held
# D on Bb in 2, a climb G-Bb-C-E over C7 in 3 landing on the high F in 4; bar 5 answers from D down on Dm, 6 climbs on
# Gm, 7 runs down the C7 and bar 8 settles on F with a low C pickup
THEME = [
    (1, 0, 1.5, 72), (1, 1.5, .5, 69), (1, 2, 1, 65), (1, 3, 1, 69),
    (2, 0, 2, 74), (2, 2, 1, 72), (2, 3, 1, 70),
    (3, 0, 1, 67), (3, 1, 1, 70), (3, 2, 1, 72), (3, 3, 1, 76),
    (4, 0, 3, 77), (4, 3, 1, 72),
    (5, 0, 1.5, 74), (5, 1.5, .5, 72), (5, 2, 1, 69), (5, 3, 1, 65),
    (6, 0, 1, 67), (6, 1, 1, 70), (6, 2, 2, 74),
    (7, 0, 1, 76), (7, 1, .5, 74), (7, 1.5, .5, 72), (7, 2, 1, 70), (7, 3, 1, 67),
    (8, 0, 3, 65), (8, 3, 1, 60),
]
CHB = {1: ["F"] * 4, 2: ["Bb", "Bb", "Bb", "Bb"], 3: ["C7", "C7", "C7", "C7"], 4: ["F", "F", "F", "F"],
       5: ["Dm", "Dm", "Dm", "Dm"], 6: ["Gm", "Gm", "Gm", "Gm"], 7: ["C7", "C7", "C7", "C7"], 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("jetset", T.FLASH, S(5)[1]), ("heat", S(6)[0], S(8)[1]), ("paint", S(9)[0], S(11)[1]),
    ("gap", *S(12)), ("explain", S(13)[0], S(16)[1]), ("shrink", S(17)[0], S(18)[1]), ("caps", S(19)[0], S(21)[1]),
    ("finale", S(22)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [34, 58, 62, 65], "C": [36, 55, 64, 67], "C7": [36, 58, 64, 67], "Dm": [38, 57, 62, 65],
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

    def climb(t0, t1, m0=50, vel=0.2, step=1):
        """a creeping tremolo climb: repeated eighths rising a semitone every bar"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / 8)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: a pad and walking plucks, the first bars on musicbox, glock rise on 'grow', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["F"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, T.FLASH - 0.2, 0.18)
    melody(b, "musicbox", before(theme(t0, [1, 2]), w("grow") - 0.1), 0.3, 12, "musicbox", 0.1)
    sparkle(b, w("grow") - 0.04, (77, 81, 84, 89), 0.34)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a pad and walking plucks, the first bars on musicbox, a glock rise on 'grow', a roll into the flash"))

    # ============ JET SET: the tune on horn over a light oom-pah at the airport and through the streak, a stab and cymbal
    # on 'sound'; vibes and glock for champagne and tiny windows; a brisk drive with fife for two thousand km/h; a horn
    # bend on 'side effect'
    t1 = T.FLASH + 0.05
    e1 = w("champagne") - 0.06
    band(b, t1, e1, 0.32, 0.22, "light", 0.2, ALL)
    horn(b, before(theme(t1, ALL), e1 - 0.1), 0.36)
    stab(b, w("sound") - 0.03, [41, 48, 53, 57, 60], 0.36)
    b.add("cymbal", I.cymbal(0.18, _r()), w("sound") - 0.03)
    cut(b, e1 + 0.03)
    t2 = w("champagne") - 0.03
    e2 = w("over") - 0.06
    melody(b, "vibes", before(theme(t2, [5, 6]), e2), 0.26, 0, "vibes")
    pads(b, t2, ["Dm", "Gm"], (e2 - t2) / 2, 0.16, 0.3)
    sparkle(b, w("champagne") - 0.03, (84, 89, 93), 0.3)
    for k in range(3):
        b.add("glock", I.glock(F([89, 84, 81][k]), 0.3, _r()), w("windows") - 0.03 + k * Q / 2, 0.2)
    cut(b, e2 + 0.03)
    t3 = w("over") - 0.03
    e3 = w("but") - 0.06
    band(b, t3, e3 + 0.2, 0.36, 0.26, "drive", 0.24, [3, 4])
    melody(b, "fife", before(theme(t3, [3, 4], stretch=0.75), e3 - 0.1), 0.28, 12, "fife", 0.1)
    chug(t3, e3, 0.16)
    cut(b, e3 + 0.03)
    bent(b, w("effect") - 0.03, 72, 0.9, -120, 0.35, 0.32)
    b.cues.append((t1, "jet set: the tune on horn over a light oom-pah, a stab and cymbal on 'sound'; vibes and glock for champagne and 'tiny windows'; a brisk drive with fife for 'two thousand km/h'; a horn bending flat on 'side effect'"))

    # ============ HEAT: a creeping tremolo climb over minor pads while the air piles up and the skin heats; a drum on
    # 'squashes', a stab on 'heats', a timpani roll into 'boiling' and a hit
    t4 = w("air") - 0.05
    e4 = w("so") - 0.1
    pads(b, t4, ["Dm", "Gm", "Dm", "C7"], (w("nose2") - t4) / 4, 0.2, 0.6)
    climb(t4, w("boiling") - 0.1, 50, 0.2)
    drum(b, w("squashes") - 0.02, 38, 0.45)
    stab(b, w("heats") - 0.03, [38, 45, 50, 53, 57], 0.38)
    roll(b, w("boiling") - 0.6, w("boiling") - 0.03, 0.1, 0.45, accent=0.6)
    stab(b, w("boiling") - 0.03, [41, 48, 53, 60, 65], 0.44)
    drum(b, w("boiling") - 0.03, 41, 0.5)
    pads(b, w("boiling") + 0.2, ["C7"], e4 - w("boiling") - 0.2, 0.14, 0.4)
    cut(b, e4)
    b.cues.append((t4, "heat: a creeping tremolo climb over minor pads as the air piles up and the skin heats, a drum on 'squashes', a stab on 'heats', a timpani roll and a hit on 'boiling'"))

    # ============ PAINT: a jaunty musicbox and pluck oom-pah for the painters, glock on 'white', a little drop on
    # 'cooler'; a stab and timpani on 'grew'; hopeful plucks on 'luckily', a falling stab on 'unluckily'
    t5 = w("so") - 0.03
    e5 = w("still") - 0.06
    band(b, t5, e5 + 0.3, 0.26, 0.18, "light", 0.18, [1, 2, 3, 4])
    melody(b, "musicbox", before(theme(t5, [1, 2, 3, 4]), e5 - 0.1), 0.3, 12, "musicbox", -0.1)
    sparkle(b, w("white") - 0.04, (81, 84, 89, 93), 0.34)
    plucks(b, [(w("cooler") - 0.03, Q / 2, 72), (w("cooler") - 0.03 + Q / 2, Q, 65)], 0.3)
    cut(b, e5 + 0.03)
    stab(b, w("grew") - 0.03, [36, 43, 48, 52, 58], 0.42)
    drum(b, w("grew") - 0.03, 36, 0.5)
    t6 = w("luckily") - 0.04
    plucks(b, [(t6 + k * Q / 2, Q / 2, [65, 69, 72, 77][k % 4]) for k in range(int((w("unluckily") - t6) / (Q / 2)))], 0.24)
    sparkle(b, w("nothing") - 0.04, (81, 84, 89), 0.28)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [38, 45, 50, 53], 0.4, fall=3.0)
    b.cues.append((t5, "paint: a jaunty musicbox over a pluck oom-pah for the painters, glock on 'white', two plucks dropping on 'cooler'; a stab and timpani on 'grew'; hopeful plucks on 'luckily', a falling stab on 'unluckily'"))

    # ============ GAP: a low pad and a slow climb in the cockpit, a hit and cymbal on 'gap', nervous plucks on 'engineer'
    t7 = w("cockpit") - 0.05
    e7 = S(12)[1] - 0.06
    pads(b, t7, ["Dm"], e7 - t7, 0.2, 0.5)
    climb(t7, w("gap") - 0.08, 45, 0.18)
    stab(b, w("gap") - 0.03, [38, 45, 50, 57, 62], 0.44)
    b.add("cymbal", I.cymbal(0.2, _r()), w("gap") - 0.03)
    drum(b, w("gap") - 0.03, 38, 0.5)
    for k in range(6):
        b.add("pluck", I.pluck(F([62, 63][k % 2]), 0.2, _r(), dur=0.18), w("engineer") - 0.03 + k * Q / 4, 0.2 * (-1) ** k)
    cut(b, e7 + 0.03)
    b.cues.append((t7, "gap: a low Dm pad and a slow tremolo climb in the cockpit, a stab, cymbal and timpani on 'gap', nervous semitone plucks on 'engineer'"))

    # ============ EXPLAIN: the tune on vibes over soft pads and a pluck under the cards; glock on 'off' and on 'see'
    t8 = S(13)[0] + 0.1
    e8 = S(16)[1] - 0.1
    melody(b, "vibes", before(theme(t8, ALL + ALL, stretch=1.15), e8), 0.22, 0, "vibes")
    pads(b, t8, ["F", "Bb", "C7", "F", "Dm", "Gm", "C7", "F"], (e8 - t8) / 8, 0.2, 0.8)
    chug(t8, e8, 0.12, (53, 60))
    for key in ("off", "see"):
        sparkle(b, w(key) - 0.05, (81, 84, 89, 93), 0.3)
    cut(b, e8 + 0.06)
    b.cues.append((t8, "explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'twists right off' and on 'a gap you can see'"))

    # ============ SHRINK: bars 5-8 slow and golden on horn over pads as it cools; a falling glock on 'shrank', a stab
    # thunk on 'closed'
    t9 = S(17)[0] + 0.05
    e9 = w("and") - 0.08
    th = before(theme(t9, [5, 6, 7, 8], stretch=1.25), e9 - 0.1)
    horn(b, th, 0.3)
    pads(b, t9, ["Dm", "Gm", "C7", "F"], (e9 - t9) / 4, 0.2, 0.8)
    for k, m in enumerate((89, 84, 81, 77)):
        b.add("glock", I.glock(F(m), 0.3, _r()), w("shrank") - 0.03 + 0.09 * k, 0.15)
    cut(b, e9 + 0.03)
    stab(b, w("closed") - 0.03, [41, 48, 53], 0.36)
    drum(b, w("closed") - 0.03, 41, 0.45)
    b.cues.append((t9, "shrink: bars 5-8 slow on horn over golden pads as Concorde cools, a falling glock on 'shrank', a stab thunk on 'closed'"))

    # ============ CAPS: sneaky staccato plucks for the idea, glock on 'idea', a two-pluck tuck on 'tucked'; a climb as it
    # cools, a hit on 'closed', a sag on 'stuck'
    t10 = w("so2") - 0.03
    e10 = w("plane3") - 0.06
    sneak = [53, 56, 57, 60, 62, 60, 57, 56]
    k = 0
    while t10 + k * Q / 2 < e10 - 0.1:
        if k % 4 != 3:
            b.add("pluck", I.pluck(F(sneak[k % 8]), 0.22, _r(), dur=0.15), t10 + k * Q / 2, 0.2 * np.sin(k))
        k += 1
    sparkle(b, w("idea") - 0.04, (77, 81, 84, 89), 0.34)
    plucks(b, [(w("tucked") - 0.03, Q / 2, 72), (w("caps") - 0.03, Q, 77)], 0.32)
    cut(b, e10 + 0.03)
    climb(w("plane3") - 0.03, w("closed2") - 0.08, 48, 0.2, 2)
    stab(b, w("closed2") - 0.03, [41, 48, 53, 57, 60], 0.44)
    drum(b, w("closed2") - 0.03, 41, 0.5)
    bent(b, w("stuck") - 0.04, 69, 0.9, -150, 0.3, 0.32)
    bent(b, w("wall") - 0.04, 65, 0.8, -100, 0.3, 0.28)
    cut(b, S(21)[1] - 0.04)
    b.cues.append((t10, "caps: sneaky staccato plucks for the engineers' idea, glock on 'idea', two plucks on 'tucked their caps'; a climb as the plane cools, a hit on 'closed', horn sags on 'stuck' and 'wall'"))

    # ============ FINALE: bars 5-8 on horn and fife over a light oom-pah; a stab and cymbal on 'richer', a two-note button
    t11 = w("thirty2") - 0.05
    stop = w("richer") + 0.25
    band(b, t11, stop, 0.34, 0.24, "light", 0.2, [5, 6, 7, 8])
    th = before(theme(t11, [5, 6, 7, 8], stretch=0.85), stop - 0.2)
    horn(b, th, 0.38); melody(b, "fife", th, 0.22, 12, "fife", -0.1)
    sparkle(b, w("hat") - 0.04, (81, 84, 89, 93), 0.32)
    cut(b, stop)
    stab(b, stop + 0.02, [41, 48, 53, 57, 65], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop + 0.02)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(60), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(65), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 41, 0.4)
    b.cues.append((t11, "finale: bars 5-8 on horn and fife over a light oom-pah, glock on 'hat'; a stab and cymbal after 'richer', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
