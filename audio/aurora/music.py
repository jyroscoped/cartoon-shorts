# Original score for "Powered by the Sky" (the Carrington Event, 1859), composed and synthesized here: our own 8-bar
# tune in G major (100 bpm), a wondering line that climbs and floats, on plucks, vibes and a breathy flute over soft pads.
# Following the picture: a hushed pluck pulse in the hook with a glock shimmer on "northern lights", roll into the flash |
# the tune on plucks in Carrington's garden, a dead stop and a bright glock flash on "blinding", a tense pad to "gone" |
# the tune on vibes over airy pads under the aurora and the miners' camp | a tense tuba pulse for the sparks, a stab on
# "zapped", a roll into "fire" | a flute lift on the idea, a light pluck pulse for unplugging, the tune bright on "luckily",
# a sinking horn on "switch it off" | soft vibes + pluck pulse under the science cards | plucks for today | the tune back,
# warm and full, for the two operators, ending on an open G chord on "cell".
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
M.Q = Q = 60 / 100          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
M.CH.update({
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

# our theme: (bar, beat, length in quarters, midi), G major: a line that climbs a sixth and floats back down
THEME = [
    (1, 0, 1, 67), (1, 1, 1, 71), (1, 2, 1.5, 74), (1, 3.5, .5, 72),
    (2, 0, 1, 71), (2, 1, 1, 69), (2, 2, 2, 67),
    (3, 0, 1, 64), (3, 1, 1, 67), (3, 2, 1, 72), (3, 3, 1, 76),
    (4, 0, 2.5, 74), (4, 2.5, .5, 72), (4, 3, 1, 71),
    (5, 0, 1, 72), (5, 1, .5, 74), (5, 1.5, .5, 76), (5, 2, 2, 79),
    (6, 0, 1, 76), (6, 1, 1, 74), (6, 2, 1, 72), (6, 3, 1, 69),
    (7, 0, 1.5, 71), (7, 1.5, .5, 72), (7, 2, 1, 74), (7, 3, 1, 69),
    (8, 0, 3, 67), (8, 3, 1, 62),
]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("england", T.FLASH, S(3)[1]), ("sky", S(4)[0], S(5)[1]), ("chaos", S(6)[0], S(7)[1]),
    ("idea", S(8)[0], S(11)[1]), ("science", S(12)[0], S(15)[1]), ("today", S(16)[0], S(16)[1]), ("finale", S(17)[0], T.DUR),
]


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


def drum(b, t, m=43, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(79, 83, 86, 91), vel=0.4, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


GP = [[43, 50, 59], [40, 47, 55], [36, 43, 52], [38, 45, 54]]   # G  Em  C  D (open voicings)


def build():
    b = Band()
    for name, send in [("whistle", 0.25), ("glock", 0.22), ("tuba", 0.10), ("timpani", 0.2), ("pad", 0.3), ("vibes", 0.28),
                       ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("horns", 0.2)]:
        b.track(name, send)

    # ============ HOOK
    t0 = 0.12
    ostinato(b, t0, T.FLASH - 0.7, [67, 74, 71, 74], 0.24)
    pads(b, t0, GP[:2], (T.FLASH - t0) / 2, 0.24)
    sparkle(b, fr(W["northern"]) - 0.05, (86, 91, 95), 0.35)
    roll(b, T.FLASH - 0.6, T.FLASH - 0.03, 0.08, 0.5)
    b.add("cymbal", I.cymbal(0.45, _r()), T.FLASH)
    b.cues.append((t0, "hook: hushed pluck pulse over G and Em pads, glock shimmer on 'northern lights', roll into the flash"))

    # ============ ENGLAND: the tune on plucks, dead stop + glock flash on 'blinding', tense pad to 'gone'
    t1 = T.FLASH + 0.1
    plucks(b, before(theme(t1, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W["suddenly"]) - 0.1), 0.42)
    pads(b, t1, GP * 2, 4 * Q, 0.25)
    cut(b, fr(W["suddenly"]) - 0.08)
    sparkle(b, fr(W["blinding"]) - 0.06, (91, 95, 98, 103), 0.45)
    b.add("pad", I.pad([F(48), F(55), F(61)], fr(W["gone"]) - fr(W["blinding"]), 0.26, _r(), att=0.3), fr(W["blinding"]))
    for k in range(int((fr(W["gone"]) - fr(W["blinding"])) / Q)):
        b.add("pluck", I.pluck(F([61, 60][k % 2]), 0.26, _r(), dur=0.3), fr(W["blinding"]) + k * Q, 0.2)
    b.add("vibes", I.vibes(F(67), 0.22, _r(), dur=1.4), fr(W["gone"]) - 0.05, 0.1)
    cut(b, S(3)[1] - 0.05)
    b.cues.append((t1, "england: the tune on plucks over pads, a dead stop on 'suddenly', a bright glock flash on 'blinding', a tense pad + tick to 'gone'"))

    # ============ SKY: the tune on vibes over airy pads for the aurora and the camp
    t2 = S(4)[0] + 0.08
    vibes(b, before(theme(t2, [1, 2, 3, 4, 5, 6, 7, 8], stretch=1.1), S(5)[1] - 0.2), 0.27)
    pads(b, t2, [GP[0], GP[2], GP[1], GP[3]] * 2, 4 * Q * 1.1, 0.27, 1.0)
    sparkle(b, fr(W["wild"]) - 0.05, (79, 83, 86, 91, 95), 0.4)
    flute(b, before(theme(fr(W["rocky"]) - 0.05, [5, 6, 7, 8]), S(5)[1] - 0.15), 0.5)
    cut(b, S(5)[1] - 0.05)
    b.cues.append((t2, "sky: the tune on vibes over slow airy pads under the aurora, glock on 'wild', the flute joins at the miners' camp"))

    # ============ CHAOS: tense tuba pulse, stab on 'zapped', roll into 'fire'
    t3 = S(6)[0] + 0.05
    for k in range(int((S(7)[1] - 0.1 - t3) / (Q / 2))):
        b.add("tuba", I.brass(F([43, 43, 44, 43][k % 4]), 0.16, 0.34 + 0.01 * (k % 8), _r(), "tuba"), t3 + k * Q / 2, -0.1)
    b.add("pad", I.pad([F(55), F(61), F(66)], S(7)[1] - t3, 0.22, _r(), att=0.6), t3)
    for m in [43, 55, 61, 67]:
        b.add("stab", I.brass(F(m), 0.5, 0.6, _r(), "stab", scoop=-8), fr(W["zapped"]) - 0.04, 0.0)
    drum(b, fr(W["zapped"]) - 0.04, 43, 0.55)
    roll(b, fr(W["fire"]) - 0.55, fr(W["fire"]) - 0.04, 0.08, 0.55)
    b.add("cymbal", I.cymbal(0.4, _r()), fr(W["fire"]) - 0.03)
    cut(b, S(7)[1] - 0.05)
    b.cues.append((t3, "chaos: tense half-step tuba pulse under the sparks, a brass stab + drum on 'zapped', a roll and cymbal into 'fire'"))

    # ============ IDEA: flute lift on the idea, pluck pulse for unplugging, the tune bright on 'luckily', sinking horn on 'off'
    t4 = S(8)[0] + 0.05
    b.add("pad", I.pad([F(43), F(50), F(59)], fr(W["idea"]) - t4, 0.2, _r(), att=0.5), t4)
    sparkle(b, fr(W["idea"]) - 0.06, (79, 86, 91), 0.42)
    flute(b, [(fr(W["idea"]) + 0.05, Q, 74), (fr(W["idea"]) + 0.05 + Q, Q, 79), (fr(W["he"]), 2 * Q, 83)], 0.55)
    ostinato(b, fr(W["asks"]) - 0.05, S(9)[1] - 0.1, [67, 71, 74, 71], 0.26)
    pads(b, fr(W["asks"]) - 0.05, [GP[0], GP[3], GP[0], GP[2]], (S(9)[1] - fr(W["asks"])) / 4, 0.24)
    t4b = S(10)[0] + 0.05
    th = before(theme(t4b, [5, 6, 7, 8]), S(10)[1] - 0.1)
    plucks(b, th, 0.44); flute(b, th, 0.55)
    sparkle(b, fr(W["better"]) - 0.05, (83, 86, 91), 0.38)
    cut(b, fr(W["unluckily"]) - 0.08)
    b.add("pad", I.pad([F(40), F(47), F(55)], S(11)[1] - fr(W["unluckily"]), 0.22, _r(), att=0.4), fr(W["unluckily"]))
    vibes(b, [(fr(W["running"]), 2 * Q, 76), (fr(W["sky2"]), 2 * Q, 74)], 0.24)
    b.add("horns", I.brass(F(55), 0.9, 0.42, _r(), "soft", scoop=-6, fall=3.0), fr(W["off"]) - 0.04, 0.1)
    cut(b, S(11)[1] - 0.05)
    b.cues.append((t4, "idea: glock + a rising flute on the idea, a light pluck pulse while they unplug, the tune bright on 'luckily', an Em pad and a sinking horn on 'switch it off'"))

    # ============ SCIENCE
    t5 = S(12)[0] + 0.12
    vibes(b, before(theme(t5, [1, 2, 3, 4, 5, 6, 7, 8], stretch=1.15) + theme(t5 + 32 * Q * 1.15, [1, 2, 3, 4], stretch=1.15), S(15)[1] - 0.2), 0.24)
    ostinato(b, t5, S(15)[1] - 0.2, [67, 71, 74, 71], 0.2, Q)
    pads(b, t5, GP * 4, 4 * Q * 1.15, 0.24)
    sparkle(b, fr(W["lights3"]) - 0.05, (86, 91, 95), 0.4)
    cut(b, S(15)[1] - 0.05)
    b.cues.append((t5, "science: the tune on vibes over a soft pluck pulse and pads for the cards, glock when the bicycle lamp lights"))

    # ============ TODAY
    t6 = S(16)[0] + 0.1
    ostinato(b, t6, S(16)[1] - 0.1, [67, 74, 72, 74], 0.24)
    pads(b, t6, [GP[0], GP[2], GP[3]], (S(16)[1] - t6) / 3, 0.22)
    sparkle(b, fr(W["warned"]) - 0.05, (86, 91), 0.35)
    cut(b, S(16)[1] - 0.05)
    b.cues.append((t6, "today: a light pluck pulse over pads, a glock on 'warned'"))

    # ============ FINALE: the tune back, warm and full; open G chord on 'cell'
    t7 = S(17)[0] + 0.1
    th = before(theme(t7, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W["cell"]) - 0.1)
    plucks(b, th, 0.42); flute(b, th, 0.6); plucks(b, th, 0.28, -0.2, -12)
    pads(b, t7, GP * 3, 4 * Q, 0.27)
    cut(b, fr(W["cell"]) - 0.08)
    for m in [43, 55, 62, 67, 71, 74]:
        b.add("pad", I.pad([F(m)], T.DUR - fr(W["cell"]), 0.3, _r(), att=0.1), fr(W["cell"]) - 0.05)
    sparkle(b, fr(W["cell"]), (91, 95, 98), 0.4)
    drum(b, fr(W["cell"]) - 0.05, 43, 0.4)
    b.cues.append((t7, "finale: the tune back on plucks + flute + low plucks for the two operators and the solar cell, an open G chord on 'cell'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.25)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
