# Original score for "A Thermometer for Two" (Joule's honeymoon thermometer), composed and synthesized here: our own
# sweet, slightly giddy 8-bar honeymoon tune in F major (104 bpm) on plucks, vibes and a breathy flute over soft pads.
# Following the picture: a twinkling plucked ripple in the hook | the tune down a Manchester street over a walking tuba,
# vibes in the workshop, a ticking pulse as the weights sink, silence for "very, very slightly" | vibes over a pulse
# for the cards | wedding glocks, a jaunty walk, the tune broad on flute for the Alps | one sagging chord on "unluckily",
# then silence | a pulse that doubles at the crash for the science cards | hushed vibes in the night workshop and a soft
# horn call for the medal | the tune warm in the golden evening and a two-note button on "honeymoon".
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

# our theme: (bar, beat, length in quarters, midi), F major: a sweet, slightly giddy honeymoon tune that climbs to the top
# of bar 6 and settles home
THEME = [
    (1, 0, 1, 65), (1, 1, 1, 69), (1, 2, 1.5, 72), (1, 3.5, .5, 70),
    (2, 0, 1, 69), (2, 1, 1, 67), (2, 2, 2, 65),
    (3, 0, 1, 62), (3, 1, 1, 65), (3, 2, 1.5, 70), (3, 3.5, .5, 69),
    (4, 0, 1, 67), (4, 1, 1, 64), (4, 2, 2, 67),
    (5, 0, 1, 65), (5, 1, 1, 69), (5, 2, 1.5, 72), (5, 3.5, .5, 74),
    (6, 0, 1, 77), (6, 1, 1, 76), (6, 2, 1, 74), (6, 3, 1, 72),
    (7, 0, 1.5, 70), (7, 1.5, .5, 69), (7, 2, 1, 67), (7, 3, 1, 64),
    (8, 0, 3, 65), (8, 3, 1, 60),
]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("shop", T.FLASH, S(3)[1]), ("cards", S(4)[0], S(5)[1]), ("alps", S(6)[0], S(9)[1]),
    ("unluckily", S(10)[0], S(10)[1]), ("science", S(11)[0], S(13)[1]), ("lamp", S(14)[0], S(15)[1]), ("finale", S(16)[0], T.DUR),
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
RIPPLE = [65, 69, 72, 77, 72, 69]
BASS = [41, 38, 34, 36]


def build():
    b = Band()
    for name, send in [("whistle", 0.25), ("glock", 0.22), ("tuba", 0.10), ("timpani", 0.2), ("pad", 0.3), ("vibes", 0.28),
                       ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("horns", 0.2)]:
        b.track(name, send)

    # ============ HOOK: a twinkling plucked ripple over an F pad, glock on 'thermometer', a swell to the falls, roll into the flash
    ostinato(b, 0.06, T.FLASH - 0.1, RIPPLE, 0.32, Q / 3)
    pads(b, 0.06, [FP[0], FP[2]], (T.FLASH - 0.06) / 2, 0.2)
    sparkle(b, fr(W["thermometer"]) - 0.05, (84, 89, 93), 0.38)
    sparkle(b, fr(W["honeymoon"]) - 0.05, (81, 84), 0.3)
    roll(b, T.FLASH - 1.0, T.FLASH - 0.03, 0.12, 0.45, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((0.06, "hook: a plucked ripple over F and Bb pads, glock on 'thermometer' and 'honeymoon', a snare roll into the flash"))

    # ============ SHOP: the tune on plucks over a walking tuba down the street; in the workshop vibes, glock on 'idea',
    # a ticking pulse as the paddles turn, then silence for 'very, very slightly' and one tiny glock note
    t1 = T.FLASH + 0.05
    th = before(theme(t1, ALL), S(3)[0] - 0.1)
    plucks(b, th, 0.4)
    for k in range(int((S(3)[0] - 0.1 - t1) / Q)):
        b.add("tuba", I.brass(F(BASS[(k // 4) % 4] + (7 if k % 2 else 0)), 0.26, 0.36, _r(), "tuba"), t1 + k * Q, -0.1)
    t1s = S(3)[0] + 0.05
    vibes(b, before(theme(t1s, [3, 4, 5, 6], stretch=1.0), fr(W["tested"]) - 0.1), 0.24)
    pads(b, t1s, [FP[1], FP[2]], (fr(W["tested"]) - t1s) / 2, 0.22)
    sparkle(b, fr(W["idea"]) - 0.05, (84, 88, 91), 0.4)
    tp = fr(W["tested"]) - 0.05
    ostinato(b, tp, fr(W["very"]) - 0.1, [72, 77, 72, 79], 0.22, Q / 2)
    pads(b, tp, [FP[0], FP[3]], (fr(W["very"]) - tp) / 2, 0.22)
    sparkle(b, fr(W["warms"]) - 0.05, (86, 89), 0.34)
    cut(b, fr(W["very"]) - 0.08)
    b.add("glock", I.glock(F(96), 0.22, _r()), fr(W["slightly"]) + 0.25, 0.1)
    b.cues.append((t1, "shop: the tune on plucks with a walking tuba down the street; vibes and pads in the workshop, glock on 'idea', a ticking pulse while the weights sink; silence for 'very, very slightly' with one tiny glock note"))

    # ============ CARDS: vibes and a soft pulse for the falling-water reasoning, a drum and glock on 'one whole degree'
    t2 = S(4)[0] + 0.1
    vibes(b, before(theme(t2, ALL, stretch=1.05), S(5)[0] - 0.1), 0.24)
    ostinato(b, t2, S(5)[1] - 0.15, [65, 69, 72, 69], 0.18, Q)
    pads(b, t2, (FP * 3)[: int((S(5)[1] - t2) / (4 * Q * 1.05)) + 1], 4 * Q * 1.05, 0.22)
    drum(b, fr(W["whole"]) - 0.03, 41, 0.45)
    sparkle(b, fr(W["degree"]) - 0.05, (84, 89, 93), 0.36)
    sparkle(b, fr(W["fifth"]) - 0.05, (89,), 0.3)
    cut(b, S(5)[1] - 0.04)
    b.cues.append((t2, "cards: the tune on vibes over a soft pluck pulse and pads, a drum and glock on 'one whole degree', a single glock on 'a fifth'"))

    # ============ ALPS: wedding glocks and the tune on flute; a jaunty walk up the road; the tune broad for the peaks,
    # cymbal on 'waterfalls', glock on 'lots and lots'; light pizzicato on the road; bright plucks on 'luckily'
    t3 = S(6)[0] + 0.05
    for k in range(3):
        sparkle(b, fr(W["marries"]) - 0.2 + k * 0.55, (77, 81, 84), 0.3)
    flute(b, before(theme(t3, [1, 2, 3, 4]), fr(W["newlyweds"]) - 0.1), 0.45)
    pads(b, t3, [FP[0], FP[2], FP[3]], (fr(W["newlyweds"]) - t3) / 3, 0.24)
    tn = fr(W["newlyweds"]) - 0.08
    for k in range(int((S(7)[0] - 0.1 - tn) / (Q / 2))):
        b.add("pluck", I.pluck(F([65, 72, 69, 72][k % 4]), 0.28, _r(), dur=0.3), tn + k * Q / 2, 0.2 * np.sin(k))
        if k % 2 == 0:
            b.add("tuba", I.brass(F(BASS[(k // 8) % 4]), 0.2, 0.34, _r(), "tuba"), tn + k * Q / 2, -0.1)
    t3p = S(7)[0] + 0.05
    th = before(theme(t3p, [5, 6, 7, 8], stretch=0.95), S(8)[0] - 0.1)
    flute(b, th, 0.52); plucks(b, th, 0.3, -0.15, -12)
    pads(b, t3p, [FP[0], FP[1], FP[2], FP[3]], (S(8)[0] - t3p) / 4, 0.3, 1.0)
    b.add("cymbal", I.cymbal(0.3, _r()), fr(W["waterfalls2"]) - 0.04)
    sparkle(b, fr(W["lots2"]) - 0.05, (84, 88, 91, 96), 0.38)
    t3r = S(8)[0] + 0.05
    for k in range(int((S(8)[1] - 0.12 - t3r) / Q)):
        b.add("tuba", I.brass(F(BASS[(k // 4) % 4]), 0.2, 0.32, _r(), "tuba"), t3r + k * Q, -0.1)
        b.add("pluck", I.pluck(F([69, 72, 77, 72][k % 4]), 0.24, _r(), dur=0.22), t3r + (k + 0.5) * Q, 0.2)
    sparkle(b, fr(W["measuring"]) - 0.05, (86, 89), 0.32)
    t3l = S(9)[0] + 0.03
    drum(b, fr(W["luckily"]) - 0.04, 41, 0.45)
    th = before(theme(t3l, [5, 6]), S(9)[1] - 0.1)
    plucks(b, th, 0.42); plucks(b, th, 0.28, -0.2, -12)
    pads(b, t3l, [FP[0]], S(9)[1] - t3l, 0.28)
    cut(b, S(9)[1] - 0.04)
    b.cues.append((t3, "alps: wedding glocks and the tune on flute; a jaunty pluck walk to the Alps; the tune broad on flute for the peaks, cymbal on 'waterfalls', glock on 'lots and lots'; light tuba and pizzicato on the road; bright plucks on 'luckily'"))

    # ============ UNLUCKILY: one sagging brass chord, then nothing (deadpan)
    for mm in [41, 48, 53, 56]:
        b.add("stab", I.brass(F(mm), 0.5, 0.36, _r(), "stab", scoop=-6, fall=3.0), fr(W["unluckily"]) - 0.04, 0.0)
    cut(b, S(10)[1] - 0.04)
    b.cues.append((S(10)[0], "unluckily: one sagging brass chord on 'unluckily', then silence for the deadpan"))

    # ============ SCIENCE: vibes over a pulse that speeds up with the falling drops, timpani and cymbal on 'crashes',
    # warm pads for 'heat', a twinkle for the paperclip
    t4 = S(11)[0] + 0.1
    vibes(b, before(theme(t4, ALL, stretch=1.1), S(13)[1] - 0.2), 0.24)
    ostinato(b, t4, fr(W["crashes"]) - 0.1, [65, 72], 0.2, Q / 2)
    ostinato(b, fr(W["crashes"]) + 0.2, S(13)[1] - 0.2, [65, 69, 72, 77], 0.2, Q / 3)
    pads(b, t4, (FP * 3)[: int((S(13)[1] - t4) / (4 * Q * 1.1)) + 1], 4 * Q * 1.1, 0.24)
    drum(b, fr(W["crashes"]) - 0.03, 36, 0.5)
    b.add("cymbal", I.cymbal(0.28, _r()), fr(W["crashes"]) - 0.03)
    sparkle(b, fr(W["heat2"]) - 0.05, (84, 89), 0.32)
    sparkle(b, fr(W["warm"]) - 0.05, (86, 89, 93), 0.34)
    cut(b, S(13)[1] - 0.05)
    b.cues.append((t4, "science: the tune on vibes over a pulse that doubles after 'crashes' (timpani + cymbal), glock on 'heat' and 'warm'"))

    # ============ LAMP: hushed vibes in the lamp-lit workshop; soft horns and glock for the joule medal
    t5 = S(14)[0] + 0.1
    vibes(b, before(theme(t5, [1, 2, 3, 4], stretch=1.2), S(15)[0] - 0.1), 0.24)
    pads(b, t5, FP, (S(15)[0] - t5) / 4, 0.24)
    sparkle(b, fr(W["changes"]) - 0.05, (84, 88, 91), 0.32)
    t5m = S(15)[0] + 0.05
    for k, mm in enumerate([60, 65, 69, 72]):
        b.add("horns", I.brass(F(mm), 0.9 if k == 3 else 0.35, 0.34, _r(), "soft", scoop=-4), t5m + 0.3 + k * 0.32, 0.1)
    pads(b, t5m, [FP[0], FP[3]], (S(15)[1] - t5m) / 2, 0.26)
    sparkle(b, fr(W["joule3"]) - 0.05, (84, 89, 93, 96), 0.42)
    cut(b, S(15)[1] - 0.04)
    b.cues.append((t5, "lamp: hushed vibes and pads in the night workshop, glock on 'changes'; a soft horn call and glock for the joule medal"))

    # ============ FINALE: the tune warm on flute with low plucks over wide pads, a two-note button on 'honeymoon'
    t6 = S(16)[0] + 0.1
    stop = fr(W["honeymoon2"]) - 0.3
    th = before(theme(t6, ALL, stretch=0.98), stop)
    flute(b, th, 0.5); plucks(b, th, 0.32, -0.15, -12)
    pads(b, t6, [FP[0], FP[2], FP[3]], (stop - t6) / 3, 0.3)
    sparkle(b, fr(W["label"]) - 0.05, (84, 88), 0.32)
    cut(b, stop)
    d = fr(W["honeymoon2"])
    b.add("pluck", I.pluck(F(72), 0.42, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.3, 0.0)
    b.add("pad", I.pad([F(41), F(53), F(60), F(69)], max(0.5, T.DUR - d - 0.35), 0.34, _r(), att=0.05), d + 0.3)
    drum(b, d + 0.3, 41, 0.4)
    sparkle(b, d + 0.34, (89, 93, 96), 0.34)
    b.cues.append((t6, "finale: the tune warm on flute with low plucks over wide pads, a two-note button with pad, drum and glock on 'honeymoon'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
