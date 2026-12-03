# Original score for "A Pocketful of Radar" (Percy Spencer and the microwave oven, 1945), composed and synthesized here:
# our own bouncy 8-bar tune in F major (112 bpm), a gadget-shop line that hops up an octave and tumbles back, on
# plucks, vibes and a breathy flute over soft pads. Following the picture: a low pluck pulse in the hook with a heavy
# tuba "thud" on "pounds", a roll into the flash | the tune on plucks through the lab and the factory, a glock on the
# invisible waves, a dead stop and a stab on "sticky", a sinking horn on "melted" | a bouncy pulse for the snacks, a
# cymbal + glock burst on "pop" | a drum on "patents", the tune bright on "luckily", a plodding tuba for the five grown
# men | vibes over a soft pulse under the science cards | the tune on flute in the 1967 kitchen | the tune quiet for
# the reward, a stop on "two dollars", a wah-wah horn on "not even enough", and a dry two-note button on "bars".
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
M.Q = Q = 60 / 112          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
M.CH.update({
    "F": dict(oom=(41, 36), pah=[53, 57, 60], hi=[57, 60, 65]),
    "Bb": dict(oom=(34, 41), pah=[53, 58, 62], hi=[58, 62, 65]),
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "D7": dict(oom=(38, 45), pah=[54, 57, 60], hi=[57, 60, 66]),
    "D": dict(oom=(38, 45), pah=[54, 57, 62], hi=[57, 62, 66]),
    "Em": dict(oom=(40, 47), pah=[55, 59, 64], hi=[59, 64, 67]),
    "Am": dict(oom=(45, 40), pah=[57, 60, 64], hi=[60, 64, 69]),
    "Bm": dict(oom=(47, 42), pah=[54, 59, 62], hi=[59, 62, 66]),
})
M.TARGET.update({"whistle": 0.0, "horns": -4.0})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, oompah, snare_bar, roll, melody, cut, render, TARGET = M.Band, M.oompah, M.snare_bar, M.roll, M.melody, M.cut, M.render, M.TARGET

# our theme: (bar, beat, length in quarters, midi), F major: hops up an octave and tumbles back down
THEME = [
    (1, 0, 1, 65), (1, 1, .5, 69), (1, 1.5, .5, 72), (1, 2, 1, 77), (1, 3, 1, 76),
    (2, 0, 1, 74), (2, 1, 1, 72), (2, 2, 2, 69),
    (3, 0, 1, 70), (3, 1, .5, 74), (3, 1.5, .5, 77), (3, 2, 1, 79), (3, 3, 1, 77),
    (4, 0, 1.5, 76), (4, 1.5, .5, 74), (4, 2, 2, 72),
    (5, 0, 1, 65), (5, 1, 1, 69), (5, 2, 1, 72), (5, 3, 1, 77),
    (6, 0, 1.5, 81), (6, 1.5, .5, 79), (6, 2, 1, 77), (6, 3, 1, 74),
    (7, 0, 1, 72), (7, 1, .5, 76), (7, 1.5, .5, 79), (7, 2, 1, 77), (7, 3, 1, 76),
    (8, 0, 3, 77), (8, 3, 1, 72),
]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("lab", T.FLASH, S(5)[1]), ("melt", S(6)[0], S(6)[1]), ("snacks", S(7)[0], S(8)[1]),
    ("oven", S(9)[0], S(11)[1]), ("science", S(12)[0], S(14)[1]), ("kitchen", S(15)[0], S(16)[1]), ("finale", S(17)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        ev.append((t0 + ((bars.index(b)) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose))
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def flute(b, notes, vel=0.6, tr=0, p=0.1):
    if not notes:
        return
    t0, y = I.whistle([(t, d, m + tr, vel) for (t, d, m) in notes], _r(), vib_depth=10.0, breath=0.12, bright=0.02)
    b.add("whistle", y, t0, p)


def plucks(b, notes, vel=0.42, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("pluck", I.pluck(F(m + tr), vel, _r(), dur=max(0.6, d + 0.4)), t, p)


def vibes(b, notes, vel=0.25, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("vibes", I.vibes(F(m + tr), vel, _r(), dur=max(1.2, d + 0.8)), t, p)


def ostinato(b, t0, t1, pat, vel=0.3, step=None, p=0.25):
    step = step or Q / 2
    for k in range(int((t1 - t0) / step)):
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel, _r(), dur=0.35), t0 + k * step, p * np.sin(k * 0.9))


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in ch], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=41, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(77, 81, 84, 89), vel=0.4, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


FP = [[41, 48, 57], [38, 45, 53], [34, 41, 50], [36, 43, 52]]   # F  Dm  Bb  C (open voicings)


def build():
    b = Band()
    for name, send in [("whistle", 0.25), ("glock", 0.22), ("tuba", 0.10), ("timpani", 0.2), ("pad", 0.3), ("vibes", 0.28),
                       ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("horns", 0.2)]:
        b.track(name, send)

    # ============ HOOK: low pluck pulse, a heavy tuba thud on 'pounds', glock on 'melted', roll into the flash
    t0 = 0.1
    ostinato(b, t0, T.FLASH - 0.7, [53, 60, 57, 60], 0.24)
    pads(b, t0, FP[:2], (T.FLASH - t0) / 2, 0.22)
    b.add("tuba", I.brass(F(29), 0.7, 0.5, _r(), "tuba"), fr(W["pounds"]) - 0.04, 0.0)
    drum(b, fr(W["pounds"]) - 0.04, 41, 0.5)
    sparkle(b, fr(W["melted"]) - 0.05, (84, 89, 93), 0.35)
    roll(b, T.FLASH - 0.6, T.FLASH - 0.03, 0.08, 0.5)
    b.add("cymbal", I.cymbal(0.45, _r()), T.FLASH)
    b.cues.append((t0, "hook: low pluck pulse over F and Dm pads, a tuba thud + drum on 'pounds', glock on 'melted', roll into the flash"))

    # ============ LAB: the tune on plucks over pads through the lab, study, magnetron and factory; stop on 'sticky'
    t1 = T.FLASH + 0.1
    stop = fr(W["feels"]) - 0.1
    th = before(theme(t1, ALL) + theme(t1 + 32 * Q, ALL), stop)
    plucks(b, th, 0.4)
    plucks(b, [e for e in th if e[0] > S(4)[0]], 0.24, -0.2, -12)
    ch = FP * 6
    pads(b, t1, ch[: int((stop - t1) / (4 * Q)) + 1], 4 * Q, 0.24)
    sparkle(b, fr(W["invisible"]) - 0.06, (84, 89, 93, 96), 0.4)
    sparkle(b, fr(W["thousand"]) - 0.05, (81, 84, 89), 0.32)
    cut(b, stop)
    b.add("pad", I.pad([F(48), F(54), F(60)], fr(W["sticky"]) - fr(W["feels"]), 0.24, _r(), att=0.3), fr(W["feels"]))
    for k in range(int((fr(W["sticky"]) - fr(W["feels"])) / (Q / 2))):
        b.add("pluck", I.pluck(F([60, 61][k % 2]), 0.22, _r(), dur=0.25), fr(W["feels"]) + k * Q / 2, 0.2)
    for m in [41, 53, 60, 66]:
        b.add("stab", I.brass(F(m), 0.45, 0.55, _r(), "stab", scoop=-8), fr(W["sticky"]) - 0.04, 0.0)
    cut(b, S(5)[1] - 0.05)
    b.cues.append((t1, "lab: the tune on plucks (low plucks join at the factory), glock on 'invisible waves' and the tube count, a tense tick from 'feels', a brass stab on 'sticky'"))

    # ============ MELT: a sinking horn on 'melted'
    t2 = S(6)[0] + 0.03
    b.add("pad", I.pad([F(38), F(45), F(53)], S(6)[1] - t2, 0.2, _r(), att=0.2), t2)
    b.add("horns", I.brass(F(57), 0.9, 0.42, _r(), "soft", scoop=-6, fall=3.0), fr(W["melted2"]) - 0.04, 0.1)
    cut(b, S(6)[1] - 0.04)
    b.cues.append((t2, "melt: an Dm pad and a sinking horn on 'melted'"))

    # ============ SNACKS + POPCORN: a bouncy pulse, the tune on flute, a cymbal + glock burst on 'pop'
    t3 = S(7)[0] + 0.05
    ostinato(b, t3, S(8)[1] - 0.1, [65, 72, 69, 72, 70, 74, 72, 74], 0.26)
    pads(b, t3, [FP[0], FP[2], FP[3], FP[0], FP[2], FP[3]], 4 * Q, 0.22)
    flute(b, before(theme(fr(W["gets"]) - 0.05, [5, 6, 7, 8]), fr(W["pop"]) - 0.15), 0.5)
    roll(b, fr(W["pop"]) - 0.5, fr(W["pop"]) - 0.04, 0.07, 0.45)
    b.add("cymbal", I.cymbal(0.45, _r()), fr(W["pop"]) - 0.03)
    sparkle(b, fr(W["pop"]) - 0.03, (77, 81, 84, 89, 93, 96), 0.45)
    drum(b, fr(W["pop"]) - 0.04, 41, 0.55)
    b.cues.append((t3, "snacks: a bouncy pluck pulse, the tune on flute from 'gets', a roll, cymbal, drum and glock burst on 'pop'"))

    # ============ OVEN: drum on 'patents', the tune bright on 'luckily', a plodding tuba for the five men, sinking horn on 'cool'
    t4 = S(9)[0] + 0.05
    pads(b, t4, [FP[0], FP[3]], (S(9)[1] - t4) / 2, 0.22)
    drum(b, fr(W["patents"]) - 0.04, 41, 0.6)
    sparkle(b, fr(W["patents"]) - 0.02, (81, 84, 89), 0.38)
    t4b = S(10)[0] + 0.04
    th = before(theme(t4b, [5, 6, 7, 8]), S(10)[1] - 0.1)
    plucks(b, th, 0.44); flute(b, th, 0.55)
    cut(b, fr(W["unluckily"]) - 0.08)
    t4c = fr(W["unluckily"])
    for k in range(int((S(11)[1] - 0.1 - t4c) / Q)):
        b.add("tuba", I.brass(F([29, 29, 36, 29][k % 4]), 0.3, 0.4, _r(), "tuba"), t4c + k * Q, -0.1)
    b.add("pad", I.pad([F(38), F(45), F(53)], S(11)[1] - t4c, 0.2, _r(), att=0.4), t4c)
    b.add("horns", I.brass(F(53), 0.9, 0.4, _r(), "soft", scoop=-6, fall=3.0), fr(W["cool"]) - 0.04, 0.1)
    cut(b, S(11)[1] - 0.05)
    b.cues.append((t4, "oven: a drum + glock on 'patents', the tune bright on plucks + flute for 'luckily', a plodding tuba under 'unluckily', a sinking horn on 'cool'"))

    # ============ SCIENCE: vibes over a soft pulse and pads, glock on 'heat'
    t5 = S(12)[0] + 0.12
    vibes(b, before(theme(t5, ALL, stretch=1.1) + theme(t5 + 32 * Q * 1.1, [1, 2, 3, 4], stretch=1.1), S(14)[1] - 0.2), 0.24)
    ostinato(b, t5, S(14)[1] - 0.2, [65, 69, 72, 69], 0.2, Q)
    pads(b, t5, FP * 3, 4 * Q * 1.1, 0.24)
    sparkle(b, fr(W["heat"]) - 0.05, (84, 89, 93), 0.38)
    cut(b, S(14)[1] - 0.05)
    b.cues.append((t5, "science: the tune on vibes over a soft pluck pulse and pads for the cards, glock on 'heat'"))

    # ============ KITCHEN: the tune on flute + plucks, glock on 'kitchen counter'
    t6 = S(15)[0] + 0.08
    th = before(theme(t6, ALL), S(16)[1] - 0.1)
    plucks(b, th, 0.38); flute(b, th, 0.55)
    pads(b, t6, FP * 2, 4 * Q, 0.24)
    sparkle(b, fr(W["kitchen"]) - 0.05, (84, 89, 93), 0.35)
    cut(b, S(16)[1] - 0.05)
    b.cues.append((t6, "kitchen: the tune on plucks + flute over pads, glock on 'kitchen counter'"))

    # ============ FINALE: the tune quiet on vibes, stop on 'two dollars', wah-wah horn, a dry two-note button on 'bars'
    t7 = S(17)[0] + 0.1
    vibes(b, before(theme(t7, ALL), fr(W["two2"]) - 0.1), 0.24)
    pads(b, t7, FP, (fr(W["two2"]) - t7) / 4, 0.22)
    cut(b, fr(W["two2"]) - 0.08)
    b.add("pluck", I.pluck(F(72), 0.38, _r(), dur=0.5), fr(W["dollars"]) - 0.04, 0.1)
    b.add("pluck", I.pluck(F(65), 0.38, _r(), dur=0.8), fr(W["dollars"]) + Q - 0.04, 0.1)
    for k, m in enumerate([57, 56, 55, 54]):
        b.add("horns", I.brass(F(m), 0.38 if k < 3 else 0.9, 0.38, _r(), "soft", scoop=-4, fall=2.0 if k == 3 else 0.0), fr(W["not"]) - 0.04 + k * 0.38, 0.1)
    b.add("pluck", I.pluck(F(60), 0.45, _r(), dur=0.3), fr(W["bars"]) - 0.25, 0.0)
    b.add("pluck", I.pluck(F(53), 0.5, _r(), dur=0.5), fr(W["bars"]) + 0.08, 0.0)
    drum(b, fr(W["bars"]) + 0.08, 41, 0.35)
    b.cues.append((t7, "finale: the tune quiet on vibes for the reward, a stop + two plucks on 'dollars', a wah-wah horn on 'not even enough', a dry two-note button on 'bars'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
