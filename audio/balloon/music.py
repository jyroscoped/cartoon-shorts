# Original score for "The Sheep Who Flew First" (balloon, Versailles 1783), composed and synthesized here: a dainty
# court gavotte in F major (112 bpm, our own 8-bar theme) on pizzicato, music box, fife and a light tuba oom-pah,
# following the picture: hook tutti cut by the white flash | the brothers (music box) | the fire (fife, comic
# flourishes on straw / wool / shoes) | the pompous king, "dun-dun" on "criminals" | three rising pings for the
# passengers | launch tutti, roll into "go", soaring theme | falling vibes for the landing, near silence for the
# deadpan lines | a sneaky walk into the kick | gentle vibes + pad for the explanation, music box at the fountain,
# "bonk" stab | fanfare for the heroes | grand reprise, sudden stop on "criminal", soft button on "palace".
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
    "C": dict(oom=(36, 43), pah=[52, 55, 60], hi=[55, 60, 64]),
    "C7": dict(oom=(36, 43), pah=[52, 55, 58], hi=[58, 60, 64]),
    "Dm": dict(oom=(38, 45), pah=[53, 57, 62], hi=[57, 62, 65]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, oompah, snare_bar, roll, melody, cut, render, TARGET = M.Band, M.oompah, M.snare_bar, M.roll, M.melody, M.cut, M.render, M.TARGET

# our theme: (bar, beat, length in quarters, midi), F major
THEME = [
    (1, 0, 1, 72), (1, 1, .5, 69), (1, 1.5, .5, 70), (1, 2, 1, 72), (1, 3, 1, 77),
    (2, 0, .5, 76), (2, .5, .5, 74), (2, 1, .5, 72), (2, 1.5, .5, 70), (2, 2, 1, 69), (2, 3, 1, 67),
    (3, 0, .5, 69), (3, .5, .5, 70), (3, 1, 1, 72), (3, 2, .5, 74), (3, 2.5, .5, 72), (3, 3, .5, 70), (3, 3.5, .5, 69),
    (4, 0, 2, 67), (4, 2, 1, 72),
    (5, 0, 1, 72), (5, 1, .5, 69), (5, 1.5, .5, 70), (5, 2, 1, 72), (5, 3, 1, 77),
    (6, 0, .5, 79), (6, .5, .5, 77), (6, 1, .5, 76), (6, 1.5, .5, 74), (6, 2, 1, 72), (6, 3, 1, 69),
    (7, 0, .75, 70), (7, .75, .25, 69), (7, 1, 1, 67), (7, 2, 1, 76), (7, 3, 1, 79),
    (8, 0, 2, 77), (8, 2, 1, 72), (8, 3, 1, 77),
]
CHB = {1: ["F"] * 4, 2: ["C7", "C7", "F", "C7"], 3: ["F", "F", "Bb", "Bb"], 4: ["C", "C", "C7", "C7"], 5: ["F"] * 4,
       6: ["C", "C", "F", "F"], 7: ["Bb", "Bb", "C7", "C7"], 8: ["F", "F", "C7", "F"]}
CB = lambda bar: CHB[((bar - 1) % 8) + 1]

SECTIONS = [
    ("hook", 0.0, T.FLASH), ("build", T.FLASH, fr(264)), ("fire", fr(264), fr(443)), ("king", fr(443), fr(594)),
    ("animals", fr(594), fr(696)), ("launch", fr(696), fr(W["go"])), ("flight", fr(W["go"]), fr(915)), ("landing", fr(915), fr(1004)),
    ("deadpan", fr(1004), fr(1130)), ("kick", fr(1130), fr(1233)), ("explain", fr(1233), fr(1464)), ("fountain", fr(1464), fr(1595)),
    ("zoo", fr(1595), fr(1787)), ("finale", fr(1787), T.DUR),
]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        ev.append((t0 + ((bars.index(b)) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose))
    return sorted(ev)


def bars_of(b, t0, n, first=1, vel=0.55, pah=0.35, sn="light", snv=0.4):
    for k in range(n):
        tb = t0 + k * 4 * Q
        oompah(b, tb, CB(first + k), vel, True, pah)
        if sn:
            snare_bar(b, tb, sn, snv)


def plucks(b, notes, vel=0.55, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("pluck", I.pluck(F(m + tr), vel * R.uniform(0.92, 1.05), _r()), t, p)


def build():
    b = Band()
    for name, send in [("fife", 0.16), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.18), ("snare", 0.13), ("cymbal", 0.16), ("stab", 0.16),
                       ("timpani", 0.18), ("pad", 0.25), ("vibes", 0.26), ("musicbox", 0.26), ("pluck", 0.18), ("triangle", 0.25)]:
        b.track(name, send)

    # ============ HOOK: theme bars 1-2 tutti, cut by the flash, stab on it
    h = theme(0.05, [1, 2])
    melody(b, "fife", h, 0.65, 0, "fife", 0.2)
    plucks(b, h, 0.5, -0.2)
    melody(b, "glock", h, 0.4, 12, "glock", -0.35)
    bars_of(b, 0.05, 2, 1, 0.6, 0.38)
    b.add("triangle", I.triangle(0.4, _r()), 0.05)
    cut(b, T.FLASH, T.FLASH + 0.01)
    for m in [41, 53, 57, 60, 65]:
        b.add("stab", I.brass(F(m), 0.2, 0.8, _r(), "stab", scoop=-15), T.FLASH, 0.0)
    b.add("timpani", I.timpani(F(41), 0.7, _r()), T.FLASH)
    b.cues.append((0.0, "hook: gavotte bars 1-2 tutti (fife, pizzicato, glock, oom-pah), cut by the flash; stab + timpani"))

    # ============ BUILD: music box theme 1-4 over pizzicato bass (the brothers, the paper balloon)
    t0 = T.FLASH + 0.3
    melody(b, "musicbox", theme(t0, [1, 2, 3, 4]), 0.5, 12, "musicbox", 0.25)
    for k in range(int((fr(264) - t0) / Q)):
        c = M.CH[CB(1 + int(k // 4))[k % 4]]
        b.add("pluck", I.pluck(F(c["oom"][k % 2] + 12), 0.45, _r()), t0 + k * Q, -0.2)
    b.add("glock", I.glock(F(84), 0.5, _r()), fr(W["balloon"]), 0.2)
    b.cues.append((t0, "build: music-box theme 1-4 over a walking pizzicato bass; glock ping on 'balloon'"))

    # ============ FIRE: fife theme 5-8 + oom-pah; comic rising flourishes on straw / wool / shoes
    t1 = fr(264) + 0.1
    melody(b, "fife", theme(t1, [5, 6, 7, 8, 1, 2]), 0.6, 0, "fife", 0.2)
    bars_of(b, t1, int((fr(443) - t1) / (4 * Q)), 5, 0.55, 0.35, "light", 0.35)
    for k, w in enumerate(["straw", "wool", "shoes"]):
        for j, m in enumerate([72, 76, 79, 84]):
            b.add("glock", I.glock(F(m + 2 * k), 0.45, _r()), fr(W[w]) + 0.06 * j, -0.3)
    cut(b, fr(443) - 0.05)
    b.cues.append((t1, "fire: fife theme 5-8 + oom-pah; glock flourishes on straw, wool, old shoes"))

    # ============ KING: pompous brass chords on the king, a slow tuba walk; "dun-dun" on "criminals"
    t2 = fr(W["king"])
    for k, (ch, dt) in enumerate([(["F", 53, 57, 60, 65], 0.0), (["C", 52, 55, 60, 64], 1.1), (["F", 53, 57, 60, 65], 2.2)]):
        for m in ch[1:]:
            b.add("stab", I.brass(F(m), 0.7, 0.55, _r(), "horn", scoop=-10), t2 + dt, 0.0)
        b.add("tuba", I.brass(F(41 if k != 1 else 36), 0.8, 0.6, _r(), "tuba"), t2 + dt, -0.1)
    t3 = fr(W["suggestion"]) - 0.1
    for k in range(int((fr(W["criminals"]) - 0.2 - t3) / Q)):
        b.add("tuba", I.brass(F([41, 45, 48, 45][k % 4]), 0.16, 0.45, _r(), "tuba"), t3 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([65, 69][k // 2 % 2]), 0.4, _r()), t3 + k * Q + Q / 2, 0.2)
    for j, (m, dt) in enumerate([(37, 0.0), (36, 0.45)]):
        for mm in [m, m + 12, m + 18]:
            b.add("stab", I.brass(F(mm), 0.35, 0.8, _r(), "stab", scoop=-8), fr(W["criminals"]) + dt, 0.0)
        b.add("timpani", I.timpani(F(m), 0.7, _r()), fr(W["criminals"]) + dt)
    cut(b, fr(594) - 0.05)
    b.cues.append((t2, "king: pompous horn chords, a sneaky tuba walk under 'suggestion', 'dun-dun' stabs + timpani on 'criminals'"))

    # ============ ANIMALS: polite pizzicato, three rising pings for the sheep, duck, rooster
    t4 = fr(594) + 0.1
    plucks(b, theme(t4, [1, 2]), 0.45, 0.1)
    for k, w in enumerate(["sheep2", "duck", "rooster"]):
        b.add("glock", I.glock(F([77, 81, 84][k]), 0.55, _r()), fr(W[w]) - 0.08, -0.2)
    b.add("triangle", I.triangle(0.35, _r()), fr(676))

    # ============ LAUNCH: tutti theme with snare, cymbal on "crowd", roll into "go"
    t5 = fr(696) + 0.05
    th = theme(t5, [1, 2, 3, 4, 5, 6])
    melody(b, "fife", [e for e in th if e[0] < fr(W["ropes"])], 0.7, 0, "fife", 0.2)
    melody(b, "glock", [e for e in th if e[0] < fr(W["ropes"])], 0.45, 12, "glock", -0.3)
    bars_of(b, t5, int((fr(W["ropes"]) - t5) / (4 * Q)) + 1, 1, 0.65, 0.45, "march", 0.55)
    b.add("cymbal", I.cymbal(0.55, _r()), fr(W["crowd"]))
    cut(b, fr(W["ropes"]) - 0.05)
    roll(b, fr(W["ropes"]), fr(W["go"]), 0.2, 0.85, accent=0.9)
    b.cues.append((t5, "launch: tutti gavotte with snare, cymbal on 'crowd'; snare roll from 'ropes' into 'go'"))

    # ============ FLIGHT: on "go" cymbal + glock glissando up, soaring fife theme 5-8 over a pad
    t6 = fr(W["go"])
    b.add("cymbal", I.cymbal(0.7, _r()), t6)
    for k in range(12):
        b.add("glock", I.glock(F(65 + [0, 2, 4, 5, 7, 9, 11, 12][k % 8] + 12 * (k // 8)), 0.42, _r()), t6 + 0.05 * k, -0.3)
    b.add("pad", I.pad([F(53), F(57), F(60), F(65)], fr(915) - t6, 0.5, _r(), att=0.4), t6)
    melody(b, "fife", theme(t6 + 0.4, [5, 6]), 0.7, 0, "fife", 0.2)
    for k in range(int((fr(915) - t6 - 0.4) / (2 * Q))):
        b.add("tuba", I.brass(F([41, 36][k % 2]), 0.4, 0.5, _r(), "tuba"), t6 + 0.4 + k * 2 * Q, -0.1)
    cut(b, fr(915) - 0.05)

    # ============ LANDING: falling vibes, a soft timpani bump on "down", then near silence
    t7 = fr(915) + 0.1
    for k, m in enumerate([84, 81, 77, 76, 72, 69]):
        b.add("vibes", I.vibes(F(m), 0.45, _r(), dur=1.3), t7 + k * 0.32, 0.25)
    b.add("timpani", I.timpani(F(41), 0.6, _r()), fr(W["down"]))
    b.add("pluck", I.pluck(F(65), 0.5, _r()), fr(W["alive"]), 0.1)
    b.add("pluck", I.pluck(F(72), 0.5, _r()), fr(W["well"] - 2), 0.1)

    # ============ DEADPAN: one sad tuba slide on "hurt wing", a pluck on "luckily"
    b.add("tuba", I.brass(F(43), 1.2, 0.55, _r(), "soft", fall=3), fr(W["hurt"]), -0.1)
    b.add("pluck", I.pluck(F(77), 0.45, _r()), fr(W["luckily"]), 0.1)
    b.add("pluck", I.pluck(F(72), 0.4, _r()), fr(W["flight"]), 0.1)

    # ============ KICK: sneaky walk, stab + cymbal on "kick", then silence
    t8 = fr(1130) + 0.1
    for k in range(int((fr(W["kick"]) - 0.1 - t8) / Q)):
        b.add("tuba", I.brass(F([38, 45, 41, 45][k % 4]), 0.12, 0.45, _r(), "tuba"), t8 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([62, 65][k // 2 % 2]), 0.4, _r()), t8 + k * Q + Q / 2, 0.2)
    for m in [38, 50, 56, 62]:
        b.add("stab", I.brass(F(m), 0.3, 0.85, _r(), "stab"), fr(W["kick"]), 0.0)
    b.add("cymbal", I.cymbal(0.55, _r()), fr(W["kick"]))
    cut(b, fr(W["kick"]) + 0.6)

    # ============ EXPLAIN: gentle vibes theme (slowed) over a warm pad
    t9 = fr(1233) + 0.2
    for k, ch in enumerate([[53, 57, 60], [52, 55, 60], [53, 58, 62], [53, 57, 60]]):
        b.add("pad", I.pad([F(m) for m in ch], 2.1, 0.45, _r()), t9 + k * 1.9)
    for (t, d, m) in theme(t9, [1, 2, 3, 4], stretch=1.25):
        if t < fr(1464) - 0.3:
            b.add("vibes", I.vibes(F(m), 0.42, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    b.add("glock", I.glock(F(89), 0.5, _r()), fr(W["pushes"]), -0.2)
    cut(b, fr(1464) - 0.1)

    # ============ FOUNTAIN: music box, a roll as the ball goes under, "bonk" stab
    t10 = fr(1464) + 0.1
    melody(b, "musicbox", [e for e in theme(t10, [5, 6, 7]) if e[0] < fr(W["push"])], 0.5, 12, "musicbox", 0.25)
    roll(b, fr(W["push"]), fr(W["shoves"]), 0.1, 0.6)
    for k in range(8):
        b.add("glock", I.glock(F(72 + [0, 2, 4, 5, 7, 9, 11, 12][k]), 0.4, _r()), fr(W["shoves"]) + 0.05 * k, -0.3)
    for m in [41, 53, 60]:
        b.add("stab", I.brass(F(m), 0.25, 0.75, _r(), "stab"), fr(W["up"]) + 0.03, 0.0)
    cut(b, fr(1595) - 0.05)

    # ============ ZOO: shoes pluck, fanfare on "heroes", light theme in the zoo
    b.add("pluck", I.pluck(F(65), 0.5, _r()), fr(W["shoes2"]), 0.1)
    b.add("pluck", I.pluck(F(60), 0.5, _r()), fr(W["fire"]), 0.1)
    roll(b, fr(W["heroes"]) - 0.8, fr(W["heroes"]), 0.2, 0.7, accent=0.8)
    for m in [41, 53, 57, 60, 65]:
        b.add("stab", I.brass(F(m), 0.45, 0.8, _r(), "stab"), fr(W["heroes"]), 0.0)
    b.add("cymbal", I.cymbal(0.55, _r()), fr(W["heroes"]))
    t11 = fr(W["heroes"]) + 0.6
    plucks(b, [e for e in theme(t11, [1, 2, 3]) if e[0] < fr(1787) - 0.2], 0.5, 0.1)
    melody(b, "glock", [e for e in theme(t11, [1, 2, 3]) if e[0] < fr(1787) - 0.2], 0.35, 12, "glock", -0.3)
    cut(b, fr(1787) - 0.05)
    b.cues.append((fr(W["heroes"]), "zoo: roll + fanfare stab on 'heroes', then a light pizzicato theme"))

    # ============ FINALE: grand reprise from "two months later", sudden stop on "criminal", soft button on "palace"
    t12 = fr(1787) + 0.05
    th = [e for e in theme(t12, [1, 2, 3, 4, 5, 6, 7, 8]) if e[0] < fr(W["criminal"]) - 0.1]
    melody(b, "fife", th, 0.72, 0, "fife", 0.2)
    melody(b, "glock", th, 0.45, 12, "glock", -0.3)
    bars_of(b, t12, int((fr(W["criminal"]) - t12) / (4 * Q)) + 1, 1, 0.65, 0.45, "march", 0.5)
    b.add("cymbal", I.cymbal(0.55, _r()), t12)
    cut(b, fr(W["criminal"]) - 0.05)
    for m in [37, 49, 55, 61]:
        b.add("stab", I.brass(F(m), 0.4, 0.85, _r(), "stab"), fr(W["criminal"]), 0.0)
    b.add("timpani", I.timpani(F(37), 0.7, _r()), fr(W["criminal"]))
    t13 = fr(W["flight2"]) + 0.2
    melody(b, "musicbox", [e for e in theme(t13, [5, 6, 7, 8]) if e[0] < fr(W["palace3"]) - 0.1], 0.5, 12, "musicbox", 0.25)
    b.add("pad", I.pad([F(53), F(57), F(60)], fr(W["palace3"]) - t13, 0.4, _r(), att=0.8), t13)
    for m in [41, 53, 57, 60, 65]:
        b.add("stab", I.brass(F(m), 0.6, 0.6, _r(), "horn", scoop=-8), fr(W["palace3"]) + 0.1, 0.0)
    b.add("glock", I.glock(F(89), 0.55, _r()), fr(W["palace3"]) + 0.1, -0.3)
    b.add("triangle", I.triangle(0.4, _r()), fr(W["palace3"]) + 0.1)
    b.cues.append((t12, "finale: tutti gavotte from 'two months later', dead stop + stab on 'criminal', music box to a soft button on 'palace'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
