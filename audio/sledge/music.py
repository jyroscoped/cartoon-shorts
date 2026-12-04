# Original score for "The Water Boy Was Right" (the Egyptian sledge and the man pouring water), composed and synthesized
# here: our own 8-bar desert tune in D phrygian dominant (100 bpm) on flute and plucks over a plodding haul pulse.
# Following the picture: a plucked desert ripple in the hook | the tune on flute over a heavy two-step tuba and timpani
# as the crew hauls, the pulse straining while the heap grows | bright plucks for the water man | a hushed pad in the
# tomb and silence for "a bit of a ceremony" | vibes in the lab, a glock as the damp sledge glides | plucks on
# "luckily", one sagging chord on "unluckily" then silence | a nervous low pulse for the trickiest job | vibes and pads
# for bridges and sandcastles, a slide on "slumps" | the tune broad again as the sledge slides | the tune warm in the
# golden evening with a two-note button on "years".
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
M.Q = Q = 60 / 100          # quarter note (s)
M.TARGET.update({"whistle": 0.0, "horns": -4.0})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET = M.Band, M.roll, M.cut, M.render, M.TARGET

# our theme: (bar, beat, length in quarters, midi), D phrygian dominant (D Eb F# G A Bb C): a winding desert tune that
# climbs to the high D in bar 5 and sinks home
THEME = [
    (1, 0, 1, 62), (1, 1, .5, 63), (1, 1.5, .5, 66), (1, 2, 1.5, 67), (1, 3.5, .5, 66),
    (2, 0, 1, 66), (2, 1, 1, 63), (2, 2, 2, 62),
    (3, 0, 1, 69), (3, 1, .5, 70), (3, 1.5, .5, 69), (3, 2, 1.5, 67), (3, 3.5, .5, 66),
    (4, 0, 1, 67), (4, 1, 1, 66), (4, 2, 2, 63),
    (5, 0, 1, 62), (5, 1, .5, 66), (5, 1.5, .5, 69), (5, 2, 1.5, 74), (5, 3.5, .5, 72),
    (6, 0, 1, 70), (6, 1, 1, 69), (6, 2, 1, 67), (6, 3, 1, 66),
    (7, 0, 1.5, 67), (7, 1.5, .5, 66), (7, 2, 1, 63), (7, 3, 1, 66),
    (8, 0, 3, 62), (8, 3, 1, 57),
]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("haul", T.FLASH, S(4)[1]), ("waterman", *S(5)), ("tomb", *S(6)), ("lab", S(7)[0], S(9)[1]),
    ("unluckily", *S(10)), ("tricky", *S(11)), ("science", S(12)[0], S(13)[1]), ("slide", S(14)[0], S(15)[1]),
    ("finale", S(16)[0], T.DUR),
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


FP = [[38, 45, 54], [43, 50, 58], [39, 46, 55], [38, 45, 54]]   # D  Gm  Eb  D (open voicings)
RIPPLE = [62, 66, 69, 74, 70, 66]
BASS = [38, 43, 39, 38]


def haul_pulse(b, t0, t1, vel=0.26, drum_every=2, dvel=0.3):
    """the crew's plodding two-step: tuba on every beat, a low drum every other bar-half"""
    for k in range(int((t1 - t0) / Q)):
        b.add("tuba", I.brass(F(BASS[(k // 4) % 4] + (7 if k % 2 else 0)), 0.3, vel, _r(), "tuba"), t0 + k * Q, -0.1)
        if k % drum_every == 0:
            drum(b, t0 + k * Q, 38, dvel)


def build():
    b = Band()
    for name, send in [("whistle", 0.25), ("glock", 0.22), ("tuba", 0.10), ("timpani", 0.2), ("pad", 0.3), ("vibes", 0.28),
                       ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("horns", 0.2)]:
        b.track(name, send)

    # ============ HOOK: a plucked desert ripple over D and Eb pads, glock on 'smartest', a drum on 'priest', roll into the flash
    ostinato(b, 0.06, T.FLASH - 0.1, RIPPLE, 0.32, Q / 3)
    pads(b, 0.06, [FP[0], FP[2]], (T.FLASH - 0.06) / 2, 0.2)
    sparkle(b, fr(W["smartest"]) - 0.05, (86, 90, 93), 0.38)
    drum(b, fr(W["priest"]) - 0.03, 38, 0.4)
    roll(b, T.FLASH - 1.0, T.FLASH - 0.03, 0.12, 0.45, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((0.06, "hook: a plucked D phrygian ripple over D and Eb pads, glock on 'smartest', drum on 'priest', a snare roll into the flash"))

    # ============ HAUL: the tune on flute over the plodding tuba/drum two-step as the crew hauls; at 'drag' the pulse
    # gets heavier, plucks on the heap, a drum on 'harder' and a rising pad while the heap grows
    t1 = T.FLASH + 0.05
    tdrag = fr(W["drag"]) - 0.05
    flute(b, before(theme(t1, ALL), tdrag - 0.1), 0.48)
    haul_pulse(b, t1, tdrag, 0.24)
    pads(b, t1, [FP[0], FP[1], FP[2], FP[3]], (tdrag - t1) / 4, 0.22)
    th = before(theme(tdrag, [3, 4, 5, 6], -12, 1.1), S(4)[1] - 0.15)
    plucks(b, th, 0.36)
    haul_pulse(b, tdrag, S(4)[1] - 0.15, 0.3, 1, 0.34)
    pads(b, tdrag, [FP[2], FP[1], FP[2], FP[0]], (S(4)[1] - tdrag) / 4, 0.24)
    sparkle(b, fr(W["snow"]) - 0.05, (86, 90), 0.3)
    drum(b, fr(W["harder"]) - 0.03, 36, 0.5)
    b.add("cymbal", I.cymbal(0.22, _r()), fr(W["grows"]) - 0.04)
    cut(b, S(4)[1] - 0.05)
    b.cues.append((t1, "haul: the tune on flute over a plodding tuba/drum two-step; heavier pulse and low plucks from 'drag', glock on 'snow', drum on 'harder', cymbal on 'grows'"))

    # ============ WATERMAN: bright plucks and vibes, a glock cascade as the water pours
    t2 = S(5)[0] + 0.05
    th = before(theme(t2, [5, 6, 7, 8]), S(5)[1] - 0.1)
    plucks(b, th, 0.4); vibes(b, th, 0.2, -0.15, -12)
    pads(b, t2, [FP[0], FP[3]], (S(5)[1] - t2) / 2, 0.24)
    sparkle(b, fr(W["pouring"]) - 0.05, (86, 90, 93, 98), 0.38)
    cut(b, S(5)[1] - 0.04)
    b.cues.append((t2, "waterman: the tune's second half on plucks and low vibes, a glock cascade on 'pouring'"))

    # ============ TOMB: a hushed low pad and three vibes notes; silence for 'a bit of a ceremony' (deadpan)
    t3 = S(6)[0] + 0.1
    tb = fr(W["bit"]) - 0.1
    pads(b, t3, [FP[2], FP[1]], (tb - t3) / 2, 0.22, 1.0)
    vibes(b, [(t3 + 0.5, 1.5, 62), (t3 + 1.7, 1.5, 63), (fr(W["ritual"]) - 0.05, 2.0, 66)], 0.22)
    cut(b, tb)
    b.cues.append((t3, "tomb: a hushed Eb/Gm pad and three vibes notes, cut to silence for 'a bit of a ceremony'"))

    # ============ LAB: the tune on vibes over a light pluck pulse; a drum on 'ploughs', glock on 'glides'; bright plucks
    # for 'luckily' with a drum on 'half'
    t4 = S(7)[0] + 0.1
    tl = S(9)[0] + 0.03
    vibes(b, before(theme(t4, ALL, stretch=1.05), tl - 0.1), 0.24)
    ostinato(b, t4, tl - 0.15, [62, 69, 66, 69], 0.18, Q)
    pads(b, t4, (FP * 3)[: int((tl - t4) / (4 * Q * 1.05)) + 1], 4 * Q * 1.05, 0.22)
    drum(b, fr(W["ploughs"]) - 0.03, 38, 0.42)
    sparkle(b, fr(W["glides"]) - 0.05, (86, 90, 93), 0.36)
    drum(b, fr(W["luckily"]) - 0.04, 38, 0.45)
    th = before(theme(tl, [5, 6]), S(9)[1] - 0.1)
    plucks(b, th, 0.42); plucks(b, th, 0.28, -0.2, -12)
    pads(b, tl, [FP[0]], S(9)[1] - tl, 0.28)
    sparkle(b, fr(W["half"]) - 0.05, (86, 93), 0.34)
    cut(b, S(9)[1] - 0.04)
    b.cues.append((t4, "lab: the tune on vibes over a pluck pulse, drum on 'ploughs', glock on 'glides'; bright plucks on 'luckily', glock on 'half'"))

    # ============ UNLUCKILY: one sagging brass chord, then nothing (deadpan)
    for mm in [38, 45, 50, 53]:
        b.add("stab", I.brass(F(mm), 0.5, 0.36, _r(), "stab", scoop=-6, fall=3.0), fr(W["unluckily"]) - 0.04, 0.0)
    cut(b, S(10)[1] - 0.04)
    b.cues.append((S(10)[0], "unluckily: one sagging brass chord on 'unluckily', then silence for the deadpan"))

    # ============ TRICKY: a nervous low pluck pulse on D/Eb under a thin pad
    t5 = S(11)[0] + 0.05
    ostinato(b, t5, S(11)[1] - 0.1, [50, 51, 50, 51, 57, 51], 0.24, Q / 2)
    pads(b, t5, [FP[2]], S(11)[1] - t5, 0.18)
    cut(b, S(11)[1] - 0.04)
    b.cues.append((t5, "tricky: a nervous low D/Eb pluck pulse under a thin Eb pad"))

    # ============ SCIENCE: vibes over a soft pulse for bridges and sandcastles; glock on 'cling' and 'holds', a sagging
    # slide on 'slumps'
    t6 = S(12)[0] + 0.1
    vibes(b, before(theme(t6, ALL, stretch=1.1), S(13)[1] - 0.2), 0.24)
    ostinato(b, t6, S(13)[1] - 0.2, [62, 66, 69, 66], 0.18, Q)
    pads(b, t6, (FP * 3)[: int((S(13)[1] - t6) / (4 * Q * 1.1)) + 1], 4 * Q * 1.1, 0.24)
    sparkle(b, fr(W["cling"]) - 0.05, (86, 90), 0.32)
    sparkle(b, fr(W["holds"]) - 0.05, (86, 90, 93), 0.34)
    cut(b, fr(W["slumps"]) - 0.06)
    for mm in [45, 50, 54]:
        b.add("stab", I.brass(F(mm), 0.45, 0.3, _r(), "stab", scoop=-4, fall=2.5), fr(W["slumps"]) - 0.04, 0.0)
    b.cues.append((t6, "science: the tune on vibes over a soft pulse and pads, glock on 'cling' and 'holds'; a sagging chord on 'slumps'"))

    # ============ SLIDE: the tune broad on flute with plucks as the sledge slides over, timpani on 'half'
    t7 = S(14)[0] + 0.05
    th = before(theme(t7, ALL, stretch=0.95), S(15)[1] - 0.15)
    flute(b, th, 0.5); plucks(b, th, 0.3, -0.15, -12)
    pads(b, t7, FP + FP, (S(15)[1] - t7) / 8, 0.28, 1.0)
    sparkle(b, fr(W["slides"]) - 0.05, (86, 90, 93, 98), 0.36)
    drum(b, fr(W["half2"]) - 0.03, 38, 0.5)
    b.add("cymbal", I.cymbal(0.26, _r()), fr(W["half2"]) - 0.03)
    cut(b, S(15)[1] - 0.04)
    b.cues.append((t7, "slide: the tune broad on flute over plucks and pads, glock on 'slides', timpani and cymbal on 'half'"))

    # ============ FINALE: the tune warm on flute with low plucks over wide pads, a two-note button on 'years'
    t8 = S(16)[0] + 0.1
    stop = fr(W["years"]) - 0.3
    th = before(theme(t8, ALL, stretch=0.98), stop)
    flute(b, th, 0.48); plucks(b, th, 0.3, -0.15, -12)
    pads(b, t8, [FP[0], FP[1], FP[2]], (stop - t8) / 3, 0.3)
    sparkle(b, fr(W["jug"]) - 0.05, (86, 90), 0.3)
    cut(b, stop)
    d = fr(W["years"])
    b.add("pluck", I.pluck(F(69), 0.42, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(74), 0.55, _r(), dur=0.9), d + 0.3, 0.0)
    b.add("pad", I.pad([F(38), F(50), F(57), F(66)], max(0.5, T.DUR - d - 0.35), 0.34, _r(), att=0.05), d + 0.3)
    drum(b, d + 0.3, 38, 0.4)
    sparkle(b, d + 0.34, (86, 90, 93), 0.34)
    b.cues.append((t8, "finale: the tune warm on flute with low plucks over wide pads, a two-note button with pad, drum and glock on 'years'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
