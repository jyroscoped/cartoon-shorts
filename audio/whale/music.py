# Original score for "Get a Whale of a Deal" (whale, Florence, Oregon 1970), composed and synthesized here: a breezy
# 1970s TV-comedy tune in F major (116 bpm, our own 8-bar theme) whistled over tuba bass, after-beat horns, vibes and
# brushed snare. Following the picture: a light whistle for the hook, timpani on "dynamite", roll into the flash |
# jaunty theme for the whale's size, sour horn wobble on "smell", tuba fall on "problem" | glock "ding" for the idea,
# pompous brass for "blow it up", plucks for the card | tense tuba pulses for the warning, stab on "far too much",
# cheeky theme on "anyway" | snare roll building under the TV crew, dead silence before BOOM | pizzicato "rain" for
# the blubber, warm relief chord for "way back" | glock sparkle for the new car, ominous low note at "a quarter mile"
# | soft vibes for the science, silence for each stomp | slow sad tuba, plod for the burial, silence before the crunch
# | sad trombone after "Get a Whale of a Deal" | warm reprise for the vote, full band for the park name, final chord.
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
M.Q = Q = 60 / 116          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
M.CH.update({
    "F": dict(oom=(41, 36), pah=[57, 60, 65], hi=[60, 65, 69]),
    "C7": dict(oom=(36, 43), pah=[55, 58, 64], hi=[58, 64, 67]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "Bb": dict(oom=(34, 41), pah=[58, 62, 65], hi=[62, 65, 70]),
    "Gm": dict(oom=(43, 38), pah=[55, 58, 62], hi=[58, 62, 67]),
    "Dm": dict(oom=(38, 45), pah=[57, 62, 65], hi=[62, 65, 69]),
    "G7": dict(oom=(43, 38), pah=[55, 59, 65], hi=[59, 65, 67]),
})
M.TARGET.update({"whistle": 0.0, "horns": -4.0, "lead": -2.0})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, oompah, snare_bar, roll, melody, cut, render, TARGET = M.Band, M.oompah, M.snare_bar, M.roll, M.melody, M.cut, M.render, M.TARGET

# our theme: (bar, beat, length in quarters, midi), F major, a skipping "beach" tune
THEME = [
    (1, 0, .5, 72), (1, .5, .5, 69), (1, 1, 1, 65), (1, 2, .5, 67), (1, 2.5, .5, 69), (1, 3, 1, 72),
    (2, 0, 1, 74), (2, 1, .5, 72), (2, 1.5, .5, 70), (2, 2, 2, 69),
    (3, 0, .5, 70), (3, .5, .5, 67), (3, 1, 1, 64), (3, 2, .5, 65), (3, 2.5, .5, 67), (3, 3, 1, 70),
    (4, 0, 1, 72), (4, 1, .5, 70), (4, 1.5, .5, 69), (4, 2, 2, 67),
    (5, 0, .5, 72), (5, .5, .5, 69), (5, 1, 1, 65), (5, 2, .5, 67), (5, 2.5, .5, 69), (5, 3, 1, 72),
    (6, 0, 1, 77), (6, 1, .5, 76), (6, 1.5, .5, 74), (6, 2, 1, 72), (6, 3, 1, 70),
    (7, 0, 1, 69), (7, 1, 1, 74), (7, 2, .5, 72), (7, 2.5, .5, 70), (7, 3, 1, 67),
    (8, 0, 2, 65), (8, 2, 1, 60), (8, 3, 1, 65),
]
CHB = {1: ["F"] * 4, 2: ["Bb", "Bb", "F", "F"], 3: ["C7"] * 4, 4: ["C7", "C7", "C", "C7"], 5: ["F"] * 4,
       6: ["Bb", "Bb", "Gm", "Gm"], 7: ["F", "F", "C7", "C7"], 8: ["F", "F", "C7", "F"]}
CB = lambda bar: CHB[((bar - 1) % 8) + 1]

S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("setup", T.FLASH, S(3)[1]), ("idea", S(4)[0], S(5)[1]), ("warn", S(6)[0], S(7)[1]),
    ("crew", S(8)[0], S(8)[1]), ("boom", S(9)[0], S(10)[1]), ("car", *S(11)), ("science", S(12)[0], S(14)[1]),
    ("after", S(15)[0], S(16)[1]), ("owner", *S(17)), ("finale", S(18)[0], T.DUR),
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


def whistle(b, notes, vel=0.8, tr=0, p=0.1):
    if not notes:
        return
    t0, y = I.whistle([(t, d, m + tr, vel) for (t, d, m) in notes], _r())
    b.add("whistle", y, t0, p)


def bars_of(b, t0, n, first=1, vel=0.55, pah=0.34, sn="light", snv=0.45):
    for k in range(n):
        tb = t0 + k * 4 * Q
        oompah(b, tb, CB(first + k), vel, True, pah)
        if sn:
            snare_bar(b, tb, sn, snv)


def chord(b, ms, t, dur=0.5, vel=0.75, kind="stab", track="stab", scoop=-10, fall=0.0):
    for m in ms:
        b.add(track, I.brass(F(m), dur, vel, _r(), kind, scoop=scoop, fall=fall), t, 0.0)


def nbars(t0, t1):
    return max(1, int((t1 - t0) / (4 * Q)) + 1)


def build():
    b = Band()
    for name, send in [("whistle", 0.2), ("horns", 0.2), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.18), ("snare", 0.13),
                       ("cymbal", 0.16), ("stab", 0.16), ("timpani", 0.18), ("pad", 0.25), ("vibes", 0.26), ("pluck", 0.18),
                       ("triangle", 0.25)]:
        b.track(name, send)

    # ============ HOOK: a light whistle over vibes; timpani + stab on "dynamite"; roll into the flash
    t0 = fr(W["y1970"]) + 0.1
    th = before(theme(t0, [1, 2, 3, 4]), fr(W["dynamite"]) - 0.3)
    whistle(b, th, 0.6)
    for k, ch in enumerate([[53, 57, 60], [58, 62, 65], [52, 55, 58, 60], [52, 55, 58, 60]]):
        b.add("pad", I.pad([F(m) for m in ch], 4 * Q, 0.3, _r()), t0 + k * 4 * Q)
    cut(b, fr(W["dynamite"]) - 0.25, fr(W["dynamite"]))
    chord(b, [41, 53, 60, 65], fr(W["dynamite"]) + 0.02, 0.4, 0.7)
    b.add("timpani", I.timpani(F(41), 0.75, _r()), fr(W["dynamite"]) + 0.02)
    roll(b, T.FLASH - 1.2, T.FLASH - 0.03, 0.12, 0.7)
    b.add("cymbal", I.cymbal(0.55, _r()), T.FLASH)
    b.cues.append((t0, "hook: light whistle over a soft pad, stab + timpani on 'dynamite', snare roll into the flash"))

    # ============ SETUP: jaunty theme (whistle, tuba, after-beat horns, light snare); sour wobble on "smell"
    t1 = T.FLASH + 0.15
    th = before(theme(t1, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W["smell"]) - 0.1)
    whistle(b, th, 0.75)
    bars_of(b, t1, nbars(t1, fr(W["smell"])), 1)
    cut(b, fr(W["smell"]) - 0.1)
    for k, m in enumerate([60, 59, 58]):
        b.add("horns", I.brass(F(m), 0.35 if k < 2 else 0.8, 0.5, _r(), "soft", scoop=-6, fall=(1.5 if k == 2 else 0.0)), fr(W["smell"]) + 0.32 * k, 0.1)
    t1b = fr(W["oregon2"]) - 0.1
    th = before(theme(t1b, [5, 6, 7, 8]), fr(W["problem"]) - 0.1)
    for (t, d, m) in th:
        b.add("pluck", I.pluck(F(m), 0.45, _r()), t, 0.15)
    bars_of(b, t1b, nbars(t1b, fr(W["problem"])), 5, 0.5, 0.3, "light", 0.35)
    cut(b, fr(W["problem"]) - 0.08)
    b.add("tuba", I.brass(F(41), 1.1, 0.55, _r(), "soft", fall=3), fr(W["problem"]) + 0.05, -0.1)
    cut(b, S(3)[1] - 0.05)
    b.cues.append((t1, "setup: jaunty whistled theme with oom-pah and brushes, sour horn wobble on 'smell', plucks for the highway department, tuba fall on 'problem'"))

    # ============ IDEA: glock "ding" on "deal", pompous brass for "boulder... blow it up", plucks for the card
    for k, m in enumerate([72, 77, 81, 84]):
        b.add("glock", I.glock(F(m), 0.55, _r()), fr(W["deal"]) + 0.06 * k, -0.2)
    b.add("triangle", I.triangle(0.4, _r()), fr(W["deal"]))
    t2 = fr(W["boulder"])
    for k in range(int((fr(W["blow"]) - 0.1 - t2) / Q)):
        b.add("tuba", I.brass(F([41, 45, 48, 45][k % 4]), 0.2, 0.5, _r(), "tuba"), t2 + k * Q, -0.1)
    chord(b, [41, 53, 60, 65, 69], fr(W["blow"]), 0.9, 0.7, "horn", "horns", -12)
    b.add("cymbal", I.cymbal(0.5, _r()), fr(W["blow"]))
    t2b = S(5)[0] + 0.1
    th = before(theme(t2b, [1, 2, 3, 4], stretch=1.0), S(5)[1])
    for (t, d, m) in th:
        b.add("pluck", I.pluck(F(m), 0.42, _r()), t, 0.15)
        b.add("vibes", I.vibes(F(m), 0.25, _r(), dur=max(1.0, d + 0.6)), t, -0.25)
    for k, ch in enumerate([[53, 57, 60], [58, 62, 65], [52, 55, 58, 60], [52, 55, 58, 60]]):
        b.add("pad", I.pad([F(m) for m in ch], 4 * Q, 0.3, _r()), t2b + k * 4 * Q)
    cut(b, S(5)[1] - 0.05)
    b.cues.append((fr(W["deal"]), "idea: glock 'ding', pompous tuba walk into a brass chord + cymbal on 'blow it up', plucks + vibes for the card"))

    # ============ WARN: tense tuba pulses, stab on "far too much"; cheeky theme on "anyway"
    t3 = S(6)[0] + 0.1
    for k in range(int((fr(W["far"]) - 0.1 - t3) / (Q))):
        b.add("tuba", I.brass(F([38, 38, 37, 37][k % 4]), 0.18, 0.42, _r(), "tuba"), t3 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([62, 61][k // 2 % 2]), 0.35, _r()), t3 + k * Q + Q / 2, 0.2)
    for m in [37, 49, 55, 61]:
        b.add("stab", I.brass(F(m), 0.4, 0.85, _r(), "stab", scoop=-8), fr(W["far"]) - 0.08, 0.0)
    b.add("timpani", I.timpani(F(37), 0.7, _r()), fr(W["far"]) - 0.08)
    cut(b, fr(W["thank"]) - 0.1)
    t3b = fr(W["thank"])
    for k, m in enumerate([65, 69, 72]):
        b.add("pluck", I.pluck(F(m), 0.45, _r()), t3b + 0.18 * k, 0.15)
    t3c = fr(W["pack"]) - 0.05
    th = before(theme(t3c, [5, 6, 7, 8]), S(7)[1])
    whistle(b, th, 0.72)
    bars_of(b, t3c, nbars(t3c, S(7)[1]), 5, 0.55, 0.34, "march", 0.4)
    b.add("cymbal", I.cymbal(0.45, _r()), fr(W["anyway"]))
    cut(b, S(7)[1] - 0.05)
    b.cues.append((t3, "warn: tense tuba + plucks, dissonant stab on 'far too much', cheeky whistled theme with march snare, cymbal on 'anyway'"))

    # ============ CREW: tick-tock pluck pulse + snare roll building; dead silence before BOOM
    t4 = S(8)[0] + 0.05
    for k in range(int((fr(W["boom"]) - 0.6 - t4) / (Q / 2))):
        b.add("pluck", I.pluck(F([72, 65][k % 2]), 0.25 + 0.2 * k / 24, _r(), dur=0.3), t4 + k * Q / 2, 0.25)
    b.add("pad", I.pad([F(41), F(48), F(53)], fr(W["boom"]) - 0.6 - t4, 0.3, _r(), att=1.5), t4)
    roll(b, fr(W["backs"]), fr(W["boom"]) - 0.55, 0.1, 0.65)
    cut(b, fr(W["boom"]) - 0.5)
    b.cues.append((t4, "crew: ticking pluck pulse + snare roll building, then silence for the boom"))

    # ============ BOOM: silence for the blast; pizzicato "rain" for the blubber; relief chord on "way back"
    t5 = fr(W["blubber"]) + 0.1
    for k in range(int((fr(1039) - t5) / (Q / 2))):
        m = [84, 81, 77, 76, 72, 69, 65, 64][k % 8]
        b.add("pluck", I.pluck(F(m), 0.4, _r(), dur=0.35), t5 + k * Q / 2 + R.uniform(-0.02, 0.02), R.uniform(-0.5, 0.5))
    t5b = fr(W["luckily"]) - 0.05
    for k, m in enumerate([60, 62, 64, 65]):
        b.add("pluck", I.pluck(F(m), 0.4, _r()), t5b + 0.12 * k, 0.1)
    chord(b, [41, 53, 57, 60, 65], fr(W["way"]), 1.2, 0.5, "soft", "horns", -10)
    b.add("pad", I.pad([F(53), F(57), F(60)], S(10)[1] - fr(W["way"]), 0.35, _r(), att=0.3), fr(W["way"]))
    cut(b, S(10)[1] - 0.05)
    b.cues.append((t5, "boom: silence for the blast, descending pizzicato 'rain' for the blubber, warm relief chord on 'way back'"))

    # ============ CAR: glock sparkle on "brand new car"; ominous low note on "a quarter of a mile"
    for w in ["brand", "car"]:
        for k, m in enumerate([77, 81, 84, 89]):
            b.add("glock", I.glock(F(m), 0.45, _r()), fr(W[w]) + 0.05 * k, 0.2)
    chord(b, [41, 53, 57, 60, 65], fr(W["brand"]), 0.6, 0.45, "horn", "horns", -12)
    b.add("tuba", I.brass(F(30), 1.6, 0.6, _r(), "soft"), fr(W["quarter"]), -0.1)
    b.add("timpani", I.timpani(F(37), 0.5, _r()), fr(W["quarter"]))
    cut(b, S(11)[1] - 0.05)
    b.cues.append((fr(W["brand"]), "car: glock sparkles + bright horn chord on the brand new car, ominous low tuba + timpani at 'a quarter of a mile'"))

    # ============ SCIENCE: soft vibes over a pad; silence for the ketchup stomp and the big stomp
    t6 = S(12)[0] + 0.15
    for k, ch in enumerate([[53, 57, 60], [58, 62, 65], [55, 58, 64], [53, 57, 60]]):
        b.add("pad", I.pad([F(m) for m in ch], 2.2, 0.38, _r()), t6 + k * 2.0)
    for (t, d, m) in before(theme(t6, [1, 2, 3, 4], stretch=1.3), fr(W["stomped"]) - 0.3):
        b.add("vibes", I.vibes(F(m), 0.38, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    cut(b, fr(W["stomped"]) - 0.25, fr(W["stomped"]) + 0.4)
    for k, m in enumerate([72, 76, 79, 84]):
        b.add("pluck", I.pluck(F(m), 0.4, _r()), fr(W["goes"]) + 0.08 * k, 0.3 - 0.2 * k)
    b.add("horns", I.brass(F(58), 0.8, 0.45, _r(), "soft", fall=2), fr(W["mostly"]), 0.1)
    t6b = S(14)[0] + 0.1
    for k in range(int((fr(W["stomp"]) - 0.25 - t6b) / Q)):
        b.add("timpani", I.timpani(F(41 + (2 if k >= 4 else 0) + (3 if k >= 8 else 0)), 0.3 + 0.03 * k, _r(), dur=0.8), t6b + k * Q)
    cut(b, fr(W["stomp"]) - 0.2, fr(W["stomp"]) + 0.3)
    chord(b, [41, 53, 60, 65], fr(W["stomp"]) + 0.3, 0.5, 0.55, "horn", "horns", -12)
    cut(b, S(14)[1] - 0.05)
    b.cues.append((t6, "science: soft vibes theme over a pad, silence for the ketchup stomp, pluck splash on 'everywhere', timpani build, silence for the big stomp"))

    # ============ AFTER: slow sad tuba under the smoke; plodding for the burial; silence before the crunch, stab after
    t7 = S(15)[0] + 0.2
    for k, m in enumerate([48, 46, 45, 43, 41]):
        b.add("tuba", I.brass(F(m), 0.7, 0.45, _r(), "soft"), t7 + 0.75 * k, -0.1)
    b.add("pad", I.pad([F(53), F(56), F(60)], fr(W["bury"]) - t7, 0.3, _r(), att=0.8), t7)
    for k in range(int((S(15)[1] - 0.1 - fr(W["bury"])) / Q)):
        b.add("tuba", I.brass(F([41, 36][k % 2]), 0.25, 0.45, _r(), "tuba"), fr(W["bury"]) + k * Q, -0.1)
    cut(b, S(15)[1] - 0.05)
    t7b = S(16)[0] + 0.1
    for (t, d, m) in before(theme(t7b, [1, 2], stretch=1.15), fr(W["flattened"]) - 1.0):
        b.add("pluck", I.pluck(F(m), 0.4, _r()), t, 0.15)
    cut(b, fr(W["flattened"]) - 0.9)
    for m in [37, 49, 55, 61]:
        b.add("stab", I.brass(F(m), 0.4, 0.8, _r(), "stab", scoop=-8), fr(W["flattened"]) + 0.35, 0.0)
    b.add("tuba", I.brass(F(36), 1.2, 0.5, _r(), "soft", fall=4), fr(W["giant"]), -0.1)
    cut(b, S(16)[1] - 0.05)
    b.cues.append((t7, "after: sad descending tuba, plodding burial, plucks into silence before the crunch, stab after it"))

    # ============ OWNER: a deadpan bass walk; sad trombone after "Get a Whale of a Deal"
    t8 = S(17)[0] + 0.1
    for k in range(int((fr(W["get"]) - 0.2 - t8) / Q)):
        b.add("tuba", I.brass(F([41, 40, 38, 36][k % 4]), 0.22, 0.42, _r(), "tuba"), t8 + k * Q, -0.1)
    t8b = fr(W["deal2"]) + 0.35
    for k, m in enumerate([59, 58, 57, 56]):
        b.add("horns", I.brass(F(m), 0.3 if k < 3 else 1.1, 0.6, _r(), "soft", scoop=-8, fall=(0.0 if k < 3 else 1.0)), t8b + 0.33 * k, 0.0)
    b.cues.append((t8b, "owner: deadpan bass walk, then a 'wah-wah-wah-waaah' sad trombone after 'Get a Whale of a Deal'"))

    # ============ FINALE: warm vibes theme for the vote, full band from "officially", final chord on "park"
    t9 = fr(W["years"])
    th = before(theme(t9, [5, 6, 7, 8], stretch=1.2), fr(W["officially"]) - 0.3)
    for (t, d, m) in th:
        b.add("vibes", I.vibes(F(m), 0.36, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    for k, ch in enumerate([[53, 57, 60], [58, 62, 65], [53, 57, 60], [55, 58, 64]]):
        b.add("pad", I.pad([F(m) for m in ch], 4 * Q * 1.2, 0.32, _r()), t9 + k * 4 * Q * 1.2)
    b.add("glock", I.glock(F(84), 0.45, _r()), fr(W["vote"]), -0.2)
    cut(b, fr(W["officially"]) - 0.25)
    t9b = fr(W["officially"]) - 0.1
    th = before(theme(t9b, [1, 2, 5, 6]), fr(W["park2"]) - 0.1)
    whistle(b, th, 0.8)
    melody(b, "glock", th, 0.35, 12, "glock", -0.3)
    bars_of(b, t9b, nbars(t9b, fr(W["park2"])), 1, 0.6, 0.38, "march", 0.45)
    b.add("cymbal", I.cymbal(0.5, _r()), fr(W["exploding"]))
    cut(b, fr(W["park2"]) - 0.1)
    chord(b, [41, 53, 57, 60, 65, 69], fr(W["park2"]) - 0.05, 1.4, 0.6, "horn", "horns", -10)
    b.add("timpani", I.timpani(F(41), 0.6, _r()), fr(W["park2"]) - 0.05)
    b.add("cymbal", I.cymbal(0.5, _r()), fr(W["park2"]) - 0.05)
    b.cues.append((t9, "finale: warm vibes theme for the vote, the full band with whistle from 'officially', cymbal on 'exploding', final F major chord on 'park'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
