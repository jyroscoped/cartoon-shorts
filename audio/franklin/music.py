# Original score for "Can Oil Stop a Storm?" (Franklin and the oil on the pond), composed and synthesized here: our own
# gently rocking 8-bar pond tune in D major (104 bpm), rising in thirds and settling like a ripple, on plucks, vibes
# and a breathy flute over soft pads. Following the picture: a plucked ripple in the hook that goes still on
# "flattened", a roll into the flash | the tune through London and out to sea, a rolling tuba under the fleet and deck,
# vibes for the old writer | a light snare march to the windy pond, a wah-wah horn when the oil blows back, a quick
# oompah round the pond, a swelling pad as the slick spreads and the tune broad on flute for the mirror | bright on
# "luckily", a tiptoe tuba on "unluckily" | vibes over a soft pulse for the science cards | hushed vibes for Lord
# Rayleigh | the tune warm and wide in the golden evening and a two-note button on "deep".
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
M.Q = Q = 60 / 104          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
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

# our theme: (bar, beat, length in quarters, midi), D major: rocks upward in thirds and settles like a ripple
THEME = [
    (1, 0, 1.5, 66), (1, 1.5, .5, 69), (1, 2, 1, 74), (1, 3, 1, 73),
    (2, 0, 1.5, 71), (2, 1.5, .5, 74), (2, 2, 2, 69),
    (3, 0, 1.5, 67), (3, 1.5, .5, 71), (3, 2, 1, 76), (3, 3, 1, 74),
    (4, 0, 1, 73), (4, 1, .5, 71), (4, 1.5, .5, 69), (4, 2, 2, 73),
    (5, 0, 1.5, 66), (5, 1.5, .5, 69), (5, 2, 1, 74), (5, 3, 1, 78),
    (6, 0, 1.5, 79), (6, 1.5, .5, 78), (6, 2, 1, 76), (6, 3, 1, 71),
    (7, 0, 1, 74), (7, 1, 1, 71), (7, 2, 1, 73), (7, 3, .5, 76), (7, 3.5, .5, 73),
    (8, 0, 3, 74), (8, 3, 1, 69),
]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("sea", T.FLASH, S(5)[1]), ("pond", S(6)[0], S(8)[1]), ("mirror", S(9)[0], S(10)[1]),
    ("unluckily", S(11)[0], S(11)[1]), ("science", S(12)[0], S(14)[1]), ("rayleigh", S(15)[0], S(16)[1]), ("finale", S(17)[0], T.DUR),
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


FP = [[38, 45, 54], [35, 42, 50], [31, 38, 47], [33, 40, 49]]   # D  Bm  G  A (open voicings)
RIPPLE = [62, 66, 69, 74, 69, 66]


def build():
    b = Band()
    for name, send in [("whistle", 0.25), ("glock", 0.22), ("tuba", 0.10), ("timpani", 0.2), ("pad", 0.3), ("vibes", 0.28),
                       ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("horns", 0.2)]:
        b.track(name, send)

    # ============ HOOK: a plucked ripple that goes still on 'flattened', a glock on 'teaspoon', roll into the flash
    flat = fr(W["flattened"])
    ostinato(b, 0.06, flat, RIPPLE, 0.34, Q / 3)
    pads(b, 0.06, [FP[1]], flat - 0.06, 0.2)
    drum(b, flat - 0.03, 38, 0.45)
    pads(b, flat, [[50, 57, 66, 69]], T.FLASH - flat - 0.1, 0.3, 0.15)
    vibes(b, before([(flat + k * Q, Q, m) for k, m in enumerate([74, 73, 69, 74, 78])], T.FLASH - 0.6), 0.3)
    sparkle(b, fr(W["teaspoon"]) - 0.05, (86, 90, 93), 0.38)
    roll(b, T.FLASH - 0.55, T.FLASH - 0.03, 0.06, 0.42)
    b.add("cymbal", I.cymbal(0.4, _r()), T.FLASH)
    b.cues.append((0.06, "hook: a plucked ripple over a Bm pad that stops on 'flattened' for a wide D pad and vibes, glock on 'teaspoon', roll into the flash"))

    # ============ SEA: the tune on plucks and flute in London, a rolling tuba out with the fleet, vibes for the old writer
    t1 = T.FLASH + 0.08
    th = before(theme(t1, ALL) + theme(t1 + 32 * Q, ALL), S(5)[0] - 0.1)
    plucks(b, th, 0.42)
    flute(b, [e for e in th if S(3)[0] - 0.1 < e[0] < S(4)[0] - 0.1], 0.42)
    pads(b, t1, (FP * 4)[: int((S(5)[0] - t1) / (4 * Q)) + 1], 4 * Q, 0.22)
    for k in range(int((S(5)[0] - 0.1 - S(3)[0]) / Q)):
        b.add("tuba", I.brass(F([38, 45, 38, 33][k % 4]), 0.28, 0.4 if k % 2 == 0 else 0.3, _r(), "tuba"), S(3)[0] + k * Q, -0.1)
    sparkle(b, fr(W["strangely"]) - 0.05, (81, 86, 90), 0.34)
    drum(b, fr(W["overboard"]) - 0.04, 38, 0.5)
    t1r = S(5)[0] + 0.05
    ostinato(b, t1r, S(5)[1] - 0.15, [62, 69, 74, 76, 74, 69], 0.24, Q / 2)
    vibes(b, before(theme(t1r, [3, 4]), S(5)[1] - 0.2), 0.3)
    pads(b, t1r, [FP[2], FP[3]], (S(5)[1] - t1r) / 2, 0.22)
    sparkle(b, fr(W["bottom"]) - 0.05, (86, 90, 93, 98), 0.38)
    cut(b, S(5)[1] - 0.04)
    b.cues.append((t1, "sea: the tune on plucks over pads, flute and a rolling tuba from the fleet, glock on 'strangely', a drum on 'overboard', vibes and harp-like plucks for the old writer"))

    # ============ POND: a light snare march, a tense tick as he pours, wah-wah when it blows back, quick oompah round
    t2 = S(6)[0] + 0.04
    pour = fr(W["pours"]) - 0.1
    for k in range(int((pour - t2) / (4 * Q)) + 1):
        if t2 + k * 4 * Q < pour - 0.5:
            snare_bar(b, t2 + k * 4 * Q, "light", 0.22)
    cut(b, pour)
    th = before(theme(t2, [1, 2, 5, 6]), pour)
    plucks(b, th, 0.42); flute(b, [e for e in th if e[0] > fr(W["franklin2"]) - 0.2], 0.45)
    pads(b, t2, [FP[0], FP[1], FP[2], FP[3]], (pour - t2) / 4, 0.2)
    for k in range(int((fr(W["back"]) - 0.15 - pour) / (Q / 2))):
        b.add("pluck", I.pluck(F([62, 63][k % 2]), 0.2 + 0.015 * k, _r(), dur=0.25), pour + k * Q / 2, 0.2)
    for k, mm in enumerate([62, 61, 60, 57]):
        b.add("horns", I.brass(F(mm), 0.22 if k < 3 else 0.6, 0.4, _r(), "soft", scoop=-4, fall=2.0 if k == 3 else 0.0), fr(W["back"]) + 0.04 + k * 0.22, 0.1)
    t2w = S(8)[0] + 0.03
    for k in range(int((S(8)[1] - 0.12 - t2w) / Q)):
        b.add("tuba", I.brass(F([38, 45, 33, 45][k % 4]), 0.2, 0.42, _r(), "tuba"), t2w + k * Q, -0.1)
        b.add("pluck", I.pluck(F([66, 69, 67, 69][k % 4]), 0.3, _r(), dur=0.3), t2w + (k + 0.5) * Q, 0.2)
    flute(b, before(theme(t2w, [7]), S(8)[1] - 0.15), 0.4)
    cut(b, S(8)[1] - 0.04)
    b.cues.append((t2, "pond: a light snare march with the tune on plucks + flute, a rising tick as he pours, a wah-wah horn when it blows back, a quick oompah round to the far side"))

    # ============ MIRROR: hold on one teaspoon, a swelling pad and glock run as it spreads, the tune broad on flute
    t3 = S(9)[0] + 0.04
    pads(b, t3, [FP[2]], fr(W["it"]) - t3, 0.2, 0.3)
    sparkle(b, fr(W["teaspoon2"]) - 0.05, (86, 90), 0.35)
    ti = fr(W["it"])
    pads(b, ti, [[50, 57, 62, 66]], fr(W["half"]) - ti, 0.34, 1.0)
    for k in range(int((fr(W["half"]) - ti) / (Q / 2))):
        b.add("glock", I.glock(F([74, 78, 81, 86][k % 4] + (12 if k > 7 else 0)), 0.14 + 0.012 * k, _r()), ti + k * Q / 2, 0.25 * np.sin(k))
    th = before(theme(fr(W["half"]) - 0.05, ALL), S(10)[0] - 0.1)
    flute(b, th, 0.56); vibes(b, th, 0.18, -0.2, 12)
    pads(b, fr(W["half"]), [FP[0], FP[2]], (S(10)[0] - fr(W["half"])) / 2, 0.3)
    b.add("cymbal", I.cymbal(0.32, _r()), fr(W["mirror"]) - 0.04)
    t3b = S(10)[0] + 0.03
    th = before(theme(t3b, [7, 8]), S(10)[1] - 0.1)
    plucks(b, th, 0.46); flute(b, th, 0.52)
    drum(b, fr(W["luckily"]) - 0.04, 38, 0.45)
    cut(b, S(10)[1] - 0.04)
    b.cues.append((t3, "mirror: a G pad and glock on 'teaspoon', a swelling D pad with a rising glock run as it spreads, the tune broad on flute, cymbal on 'mirror', bright plucks for 'luckily'"))

    # ============ UNLUCKILY: a tiptoe tuba and pizzicato, a stab on 'nearby', a glock on 'hollow'
    t4 = S(11)[0] + 0.05
    for k in range(int((S(11)[1] - 0.12 - t4) / Q)):
        b.add("tuba", I.brass(F([38, 38, 45, 44][k % 4]), 0.2, 0.38, _r(), "tuba"), t4 + k * Q, -0.1)
        b.add("pluck", I.pluck(F([62, 65, 69, 68][k % 4]), 0.28, _r(), dur=0.22), t4 + (k + 0.5) * Q, 0.2)
    for mm in [50, 57, 62, 65]:
        b.add("stab", I.brass(F(mm), 0.35, 0.42, _r(), "stab", scoop=-8), fr(W["nearby"]) - 0.04, 0.0)
    sparkle(b, fr(W["hollow"]) - 0.05, (84, 88, 91), 0.36)
    flute(b, before(theme(fr(W["ready"]) - 0.05, [4]), S(11)[1] - 0.15), 0.45)
    cut(b, S(11)[1] - 0.04)
    b.cues.append((t4, "unluckily: a tiptoe tuba and pizzicato in D minor, a brass stab on 'nearby', glock on 'hollow', a sly flute phrase at the puddle"))

    # ============ SCIENCE: vibes over a soft pulse and pads, glock on 'film', a drum on 'off'
    t5 = S(12)[0] + 0.12
    vibes(b, before(theme(t5, ALL, stretch=1.1), S(14)[1] - 0.2), 0.25)
    ostinato(b, t5, S(14)[1] - 0.2, [62, 66, 69, 66], 0.2, Q)
    pads(b, t5, (FP * 3)[: int((S(14)[1] - t5) / (4 * Q * 1.1)) + 1], 4 * Q * 1.1, 0.24)
    sparkle(b, fr(W["spreads3"]) - 0.05, (86, 90, 93), 0.34)
    drum(b, fr(W["off"]) - 0.03, 33, 0.45)
    cut(b, S(14)[1] - 0.05)
    b.cues.append((t5, "science: the tune on vibes over a soft pluck pulse and pads, glock as the film spreads, a drum on 'off'"))

    # ============ RAYLEIGH: hushed vibes in the lamp-lit room, a glock on 'molecule'
    t6 = S(15)[0] + 0.1
    vibes(b, before(theme(t6, [1, 2, 3, 4], stretch=1.2), S(16)[0] - 0.1), 0.24)
    pads(b, t6, FP, (S(16)[0] - t6) / 4, 0.24)
    sparkle(b, fr(W["measured"]) + 0.25, (90, 93), 0.3)
    t6b = S(16)[0] + 0.05
    ostinato(b, t6b, S(16)[1] - 0.1, [74, 78, 81, 78], 0.2, Q / 2)
    pads(b, t6b, [FP[2], FP[3]], (S(16)[1] - t6b) / 2, 0.26)
    sparkle(b, fr(W["molecule"]) - 0.05, (86, 90, 93, 98), 0.4)
    cut(b, S(16)[1] - 0.04)
    b.cues.append((t6, "rayleigh: hushed vibes over pads in the lamp-lit room, a high plucked pulse and glock for the single molecule layer"))

    # ============ FINALE: the tune warm and wide, a breath before 'one molecule deep', a two-note button on 'deep'
    t7 = S(17)[0] + 0.1
    stop = fr(W["with2"]) - 0.1
    th = before(theme(t7, ALL), stop)
    flute(b, th, 0.5); plucks(b, th, 0.34, -0.15, -12)
    pads(b, t7, [FP[0], FP[2]], (stop - t7) / 2, 0.3)
    cut(b, stop)
    pads(b, stop + 0.1, [[43, 50, 59, 62]], fr(W["deep"]) - stop - 0.25, 0.24, 0.3)
    for k, mm in enumerate([67, 69, 71, 73]):
        b.add("pluck", I.pluck(F(mm), 0.3, _r(), dur=0.5), fr(W["with2"]) - 0.02 + k * 0.28, 0.1)
    d = fr(W["deep"])
    b.add("pluck", I.pluck(F(69), 0.42, _r(), dur=0.3), d - 0.22, 0.0)
    b.add("pluck", I.pluck(F(74), 0.55, _r(), dur=0.9), d + 0.02, 0.0)
    b.add("pad", I.pad([F(38), F(50), F(57), F(66)], max(0.5, T.DUR - d - 0.05), 0.34, _r(), att=0.05), d + 0.02)
    drum(b, d + 0.02, 38, 0.4)
    sparkle(b, d + 0.06, (86, 93, 98), 0.34)
    b.cues.append((t7, "finale: the tune warm on flute with low plucks over wide pads, a breath and a climbing pluck line, a two-note button with pad, drum and glock on 'deep'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
