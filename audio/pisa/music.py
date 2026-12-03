# Original score for "Saved by a War" (Pisa, 1173-2001), composed and synthesized here: a sunny Italian
# piazza tune in C major (120 bpm, our own 8-bar theme) on tremolo mandolin and whistle over tuba oom-pah, after-beat
# horns and brushes. Following the picture: a light mandolin hook, a clang stab on "war", roll into the flash |
# jaunty theme for the building, a sliding "uh-oh" horn on "lean", plucks + vibes for the soil card | a minor march
# for the war, the calendar ticking through a hundred years, soft vibes for the squeeze card | the theme comes back on
# "still standing", glock slide for the banana | a relief chord on "never falls", tense low pulses for 1990, stab on
# "close" | soft vibes for the science, silence when the kid tips, a "wah" when they land | ticking pulse for the
# drill, warm chord as the tower comes back, a rewind glide for "200 years earlier" | slow tremolo for "very, very
# slowly", the full band from "stand up straight", final chord on "years".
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
M.Q = Q = 60 / 120          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
M.CH.update({
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "G7": dict(oom=(43, 38), pah=[55, 59, 65], hi=[59, 65, 67]),
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "F": dict(oom=(41, 36), pah=[57, 60, 65], hi=[60, 65, 69]),
    "Am": dict(oom=(45, 40), pah=[57, 60, 64], hi=[60, 64, 69]),
    "Dm": dict(oom=(38, 45), pah=[57, 62, 65], hi=[62, 65, 69]),
    "E7": dict(oom=(40, 35), pah=[56, 62, 64], hi=[59, 62, 68]),
})
M.TARGET.update({"whistle": 0.0, "horns": -4.0, "mando": -1.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, oompah, snare_bar, roll, melody, cut, render, TARGET = M.Band, M.oompah, M.snare_bar, M.roll, M.melody, M.cut, M.render, M.TARGET

# our theme: (bar, beat, length in quarters, midi), C major, a strolling piazza tune
THEME = [
    (1, 0, 1.5, 67), (1, 1.5, .5, 69), (1, 2, 1, 67), (1, 3, 1, 64),
    (2, 0, 1, 65), (2, 1, 1, 69), (2, 2, 2, 72),
    (3, 0, 1.5, 71), (3, 1.5, .5, 72), (3, 2, 1, 74), (3, 3, 1, 71),
    (4, 0, 1, 67), (4, 1, 1, 65), (4, 2, 2, 64),
    (5, 0, 1.5, 67), (5, 1.5, .5, 69), (5, 2, 1, 67), (5, 3, 1, 64),
    (6, 0, 1, 65), (6, 1, 1, 69), (6, 2, 1, 72), (6, 3, 1, 76),
    (7, 0, 1.5, 74), (7, 1.5, .5, 72), (7, 2, 1, 71), (7, 3, 1, 74),
    (8, 0, 2, 72), (8, 2, 1, 67), (8, 3, 1, 60),
]
CHB = {1: ["C"] * 4, 2: ["F", "F", "F", "F"], 3: ["G7"] * 4, 4: ["G7", "G7", "C", "C"], 5: ["C"] * 4,
       6: ["F", "F", "Am", "Am"], 7: ["Dm", "Dm", "G7", "G7"], 8: ["C", "C", "G7", "C"]}
CB = lambda bar: CHB[((bar - 1) % 8) + 1]
# the war march: same tune in A minor
CHM = {1: ["Am"] * 4, 2: ["Dm"] * 4, 3: ["E7"] * 4, 4: ["E7", "E7", "Am", "Am"]}

S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("build", T.FLASH, S(3)[1]), ("war", S(4)[0], S(5)[1]), ("return", S(6)[0], S(8)[1]),
    ("y1990", S(9)[0], S(10)[1]), ("science", S(11)[0], S(13)[1]), ("fix", S(14)[0], S(16)[1]), ("finale", S(17)[0], T.DUR),
]


def theme(t0, bars, transpose=0, stretch=1.0, minor=False):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        mm = m + transpose
        if minor and (mm % 12) in (4, 9, 11):   # E, A, B -> Eb, Ab, Bb: C minor colour
            mm -= 1
        ev.append((t0 + ((bars.index(b)) * 4 + beat) * Q * stretch, d * Q * stretch, mm))
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def whistle(b, notes, vel=0.8, tr=0, p=0.1):
    if not notes:
        return
    t0, y = I.whistle([(t, d, m + tr, vel) for (t, d, m) in notes], _r())
    b.add("whistle", y, t0, p)


def mando(b, notes, vel=0.5, p=-0.15, tr=0):
    """tremolo mandolin: each note re-picked in sixteenths (two courses, a hair apart)"""
    for (t, d, m) in notes:
        k = max(1, int(round(d / (Q / 4))))
        for i in range(k):
            v = vel * (1.0 if i == 0 else 0.62) * (1 - 0.15 * i / k)
            b.add("mando", I.pluck(F(m + tr), v, _r(), dur=0.28, bright=0.85, pos=0.11), t + i * Q / 4 + R.uniform(-0.006, 0.006), p)


def bars_of(b, t0, n, first=1, vel=0.55, pah=0.34, sn="light", snv=0.45, chm=None):
    for k in range(n):
        tb = t0 + k * 4 * Q
        oompah(b, tb, (chm or CB)(first + k), vel, True, pah)
        if sn:
            snare_bar(b, tb, sn, snv)


def chord(b, ms, t, dur=0.5, vel=0.75, kind="stab", track="stab", scoop=-10, fall=0.0):
    for m in ms:
        b.add(track, I.brass(F(m), dur, vel, _r(), kind, scoop=scoop, fall=fall), t, 0.0)


def nbars(t0, t1):
    return max(1, int((t1 - t0) / (4 * Q)) + 1)


def build():
    b = Band()
    for name, send in [("whistle", 0.2), ("mando", 0.22), ("horns", 0.2), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.18), ("snare", 0.13),
                       ("cymbal", 0.16), ("stab", 0.16), ("timpani", 0.18), ("pad", 0.25), ("vibes", 0.26), ("pluck", 0.18),
                       ("triangle", 0.25)]:
        b.track(name, send)
    chm = lambda bar: CHM[((bar - 1) % 4) + 1]

    # ============ HOOK: light mandolin theme over a pad; clang stab on "war"; roll into the flash
    t0 = fr(W["italys"]) + 0.15
    mando(b, before(theme(t0, [1, 2, 3, 4]), fr(W["war"]) - 0.3), 0.5)
    for k, ch in enumerate([[48, 55, 64], [53, 57, 65], [55, 59, 65], [55, 59, 65]]):
        b.add("pad", I.pad([F(m) for m in ch], 4 * Q, 0.3, _r()), t0 + k * 4 * Q)
    cut(b, fr(W["war"]) - 0.25, fr(W["war"]))
    chord(b, [45, 57, 60, 64], fr(W["war"]) - 0.06, 0.4, 0.75)
    b.add("timpani", I.timpani(F(45), 0.7, _r()), fr(W["war"]) - 0.06)
    roll(b, T.FLASH - 1.0, T.FLASH - 0.03, 0.12, 0.7)
    b.add("cymbal", I.cymbal(0.55, _r()), T.FLASH)
    b.cues.append((t0, "hook: tremolo mandolin theme over a soft pad, minor stab + timpani on 'war', snare roll into the flash"))

    # ============ BUILD: jaunty theme (whistle + mandolin, tuba, after-beat horns, light snare); "uh-oh" slide on "lean"
    t1 = T.FLASH + 0.15
    th = before(theme(t1, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W["lean"]) - 0.15)
    whistle(b, th, 0.75)
    mando(b, [e for e in th if e[0] > t1 + 8 * Q], 0.35, 0.25, -12)
    bars_of(b, t1, nbars(t1, fr(W["lean"])), 1)
    for k, m in enumerate([72, 76, 79, 84]):
        b.add("glock", I.glock(F(m), 0.45, _r()), fr(W["gleaming"]) + 0.06 * k, -0.2)
    cut(b, fr(W["lean"]) - 0.12)
    for k, m in enumerate([67, 63]):
        b.add("horns", I.brass(F(m), 0.3 if k == 0 else 0.9, 0.55, _r(), "soft", scoop=-6, fall=(2.0 if k else 0.0)), fr(W["lean"]) + 0.02 + 0.3 * k, 0.1)
    t1b = S(3)[0] + 0.1
    th = before(theme(t1b, [1, 2, 3, 4]), S(3)[1])
    for (t, d, m) in th:
        b.add("pluck", I.pluck(F(m), 0.42, _r()), t, 0.15)
        b.add("vibes", I.vibes(F(m), 0.25, _r(), dur=max(1.0, d + 0.6)), t, -0.25)
    for k, ch in enumerate([[48, 55, 64], [53, 57, 65], [55, 59, 65], [55, 59, 65]]):
        b.add("pad", I.pad([F(m) for m in ch], 4 * Q, 0.3, _r()), t1b + k * 4 * Q)
    cut(b, S(3)[1] - 0.05)
    b.cues.append((t1, "build: whistled theme with mandolin, oom-pah and brushes, glock gleam on 'marble', sliding 'uh-oh' horn on 'lean', plucks + vibes for the soil card"))

    # ============ WAR: A minor march (tuba, snare march, horns), calendar ticks; soft vibes for the squeeze card
    t2 = S(4)[0] + 0.1
    th = before(theme(t2, [1, 2, 3, 4], minor=True, transpose=-3), fr(W["almost"]) - 0.1)
    for (t, d, m) in th:
        b.add("horns", I.brass(F(m - 12), min(d, 0.9) * 0.9, 0.45, _r(), "horn", scoop=-8), t, 0.1)
    bars_of(b, t2, nbars(t2, fr(W["almost"])), 1, 0.6, 0.3, "march", 0.55, chm)
    b.add("cymbal", I.cymbal(0.4, _r()), fr(W["down"]))
    cut(b, fr(W["almost"]) - 0.1)
    for k in range(int((S(4)[1] - 0.1 - fr(W["almost"])) / (Q / 2))):
        b.add("pluck", I.pluck(F([69, 64][k % 2]), 0.32 + 0.15 * k / 16, _r(), dur=0.25), fr(W["almost"]) + k * Q / 2, 0.25)
    b.add("pad", I.pad([F(45), F(52), F(57)], S(4)[1] - fr(W["almost"]), 0.3, _r(), att=0.5), fr(W["almost"]))
    cut(b, S(4)[1] - 0.05)
    t2b = S(5)[0] + 0.1
    for k, ch in enumerate([[45, 52, 60], [41, 48, 57], [43, 50, 59]]):
        b.add("pad", I.pad([F(m) for m in ch], 1.1, 0.35, _r()), t2b + k * 1.0)
    for (t, d, m) in before(theme(t2b, [5, 6], stretch=1.2), fr(W["firms"]) - 0.2):
        b.add("vibes", I.vibes(F(m), 0.33, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    for k, m in enumerate([60, 64, 67, 72]):
        b.add("glock", I.glock(F(m + 12), 0.4, _r()), fr(W["firms"]) + 0.07 * k, -0.2)
    cut(b, S(5)[1] - 0.05)
    b.cues.append((t2, "war: A minor march with horns and snare, cymbal as the tools drop, ticking plucks for a hundred years, soft vibes + glock 'firms up' for the card"))

    # ============ RETURN: the theme comes back on "still standing", bigger for "taller", glock slide for "banana"
    t3 = fr(W["when"])
    for k, m in enumerate([60, 62, 64, 65, 67]):
        b.add("pluck", I.pluck(F(m), 0.4, _r()), t3 + 0.1 * k, 0.1)
    t3b = fr(W["still"]) - 0.1
    th = before(theme(t3b, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W["banana"]) - 0.15)
    whistle(b, th, 0.78)
    mando(b, [e for e in th if e[0] > fr(W["build"])], 0.38, 0.25, -12)
    bars_of(b, t3b, nbars(t3b, fr(W["banana"])), 1, 0.6, 0.38, "light", 0.45)
    b.add("cymbal", I.cymbal(0.45, _r()), fr(W["still"]))
    chord(b, [48, 60, 64, 67], fr(W["taller"]) - 0.05, 0.6, 0.55, "horn", "horns", -12)
    cut(b, fr(W["banana"]) - 0.12)
    for k, m in enumerate([84, 81, 79, 76, 72, 79]):
        b.add("glock", I.glock(F(m), 0.45, _r()), fr(W["banana"]) + 0.05 * k, 0.2)
    b.add("tuba", I.brass(F(43), 0.6, 0.5, _r(), "soft", scoop=-14), fr(W["banana"]) + 0.32, -0.1)
    cut(b, S(8)[1] - 0.05)
    b.cues.append((t3b, "return: the whistled theme comes back on 'still standing', horn chord on 'taller', glock tumble + tuba on 'banana'"))

    # ============ 1990: relief chord on "never falls"; tense low pulses for "tipping", stab on "close"
    chord(b, [48, 55, 60, 64, 67], fr(W["never"]) - 0.05, 1.0, 0.5, "soft", "horns", -10)
    b.add("pad", I.pad([F(60), F(64), F(67)], S(9)[1] - fr(W["never"]), 0.35, _r(), att=0.2), fr(W["never"]))
    cut(b, S(9)[1] - 0.05)
    t4 = S(10)[0] + 0.1
    for k in range(int((fr(W["close"]) - 0.15 - t4) / Q)):
        b.add("tuba", I.brass(F([40, 40, 41, 41][k % 4]), 0.18, 0.42 + 0.01 * k, _r(), "tuba"), t4 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([64, 65][k // 2 % 2]), 0.32, _r()), t4 + k * Q + Q / 2, 0.2)
    for m in [41, 53, 59, 65]:
        b.add("stab", I.brass(F(m), 0.45, 0.85, _r(), "stab", scoop=-8), fr(W["close"]) - 0.06, 0.0)
    b.add("timpani", I.timpani(F(41), 0.7, _r()), fr(W["close"]) - 0.06)
    b.add("horns", I.brass(F(55), 1.0, 0.45, _r(), "soft", fall=3), fr(W["close"]) + 0.5, 0.1)
    cut(b, S(10)[1] - 0.05)
    b.cues.append((fr(W["never"]), "1990: warm relief chord on 'never falls', tense tuba + pluck pulses for the tipping, stab + timpani on 'close', falling horn"))

    # ============ SCIENCE: soft vibes theme over a pad; silence as the kid tips; "wah" on landing; loop card plucks
    t5 = S(11)[0] + 0.15
    for k, ch in enumerate([[48, 55, 64], [53, 57, 65], [55, 59, 65], [48, 55, 64]]):
        b.add("pad", I.pad([F(m) for m in ch], 1.8, 0.36, _r()), t5 + k * 1.6)
    for (t, d, m) in before(theme(t5, [1, 2, 3, 4], stretch=1.15), S(11)[1] - 0.1):
        b.add("vibes", I.vibes(F(m), 0.36, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    b.add("glock", I.glock(F(84), 0.4, _r()), fr(W["base"]) + 0.2, -0.2)
    cut(b, S(11)[1] - 0.05)
    t5b = S(12)[0] + 0.15
    th = before(theme(t5b, [5, 6, 7, 8], stretch=1.0), fr(W["sinks"]) - 0.2)
    for (t, d, m) in th:
        b.add("pluck", I.pluck(F(m), 0.4, _r()), t, 0.15)
    for k, ch in enumerate([[48, 55, 64], [53, 57, 65], [50, 57, 65]]):
        b.add("pad", I.pad([F(m) for m in ch], 2.0, 0.3, _r()), t5b + k * 2.0)
    cut(b, fr(W["sinks"]) - 0.2)
    b.add("horns", I.brass(F(62), 0.25, 0.4, _r(), "soft"), fr(W["sinks"]), 0.1)
    b.add("horns", I.brass(F(61), 0.25, 0.4, _r(), "soft"), fr(W["sinks"]) + 0.3, 0.1)
    cut(b, fr(W["tip"]) - 0.1)
    for k, m in enumerate([62, 61, 60, 59]):
        b.add("horns", I.brass(F(m), 0.28 if k < 3 else 1.0, 0.55, _r(), "soft", scoop=-8, fall=(0.0 if k < 3 else 1.0)), fr(W["lands"]) + 0.12 + 0.28 * k, 0.0)
    cut(b, S(12)[1] - 0.05)
    t5c = S(13)[0] + 0.1
    for k in range(int((S(13)[1] - 0.1 - t5c) / (Q / 2))):
        m = [60, 64, 67, 72, 67, 64][k % 6]
        b.add("pluck", I.pluck(F(m), 0.36, _r(), dur=0.4), t5c + k * Q / 2, 0.3 * np.sin(k * 0.8))
    b.add("pad", I.pad([F(48), F(55), F(60)], S(13)[1] - t5c, 0.3, _r(), att=0.4), t5c)
    cut(b, S(13)[1] - 0.05)
    b.cues.append((t5, "science: soft vibes theme for the weight card, plucks on the mattress, silence as the kid tips, 'wah-wah-wah-waah' on landing, circling plucks for the loop"))

    # ============ FIX: ticking pulse for the drill; warm chord + theme as the tower comes back; rewind glide for the card
    t6 = S(14)[0] + 0.1
    for k in range(int((S(14)[1] - 0.1 - t6) / (Q / 2))):
        b.add("pluck", I.pluck(F([72, 67][k % 2]), 0.28 + 0.12 * k / 28, _r(), dur=0.3), t6 + k * Q / 2, 0.25)
    b.add("pad", I.pad([F(48), F(55), F(62)], S(14)[1] - t6, 0.3, _r(), att=1.0), t6)
    for w in ["pull", "out"]:
        b.add("glock", I.glock(F(79), 0.35, _r()), fr(W[w]) + 0.05, -0.2)
    cut(b, S(14)[1] - 0.05)
    t6b = fr(W["settles"]) - 0.1
    chord(b, [48, 55, 60, 64, 67], fr(W["comes"]) - 0.05, 1.2, 0.5, "soft", "horns", -10)
    th = before(theme(t6b, [5, 6, 7, 8]), S(15)[1] - 0.1)
    mando(b, th, 0.45)
    bars_of(b, t6b, nbars(t6b, S(15)[1]), 5, 0.5, 0.3, "light", 0.35)
    for k, m in enumerate([72, 76, 79, 84]):
        b.add("glock", I.glock(F(m), 0.4, _r()), fr(W["forty"]) + 0.06 * k, 0.2)
    cut(b, S(15)[1] - 0.05)
    t6c = S(16)[0] + 0.1
    for k, m in enumerate([84, 79, 76, 72, 67, 64, 60]):
        b.add("vibes", I.vibes(F(m), 0.3, _r(), dur=1.2), fr(W["leaned"]) - 0.1 + 0.08 * k, 0.2)
    b.add("pad", I.pad([F(48), F(55), F(64)], S(16)[1] - t6c, 0.32, _r(), att=0.3), t6c)
    cut(b, S(16)[1] - 0.05)
    b.cues.append((t6, "fix: ticking plucks for the drill, glock as the soil comes out, horn chord + mandolin theme as the tower comes back, glock on '40 cm', vibes rewind for '200 years earlier'"))

    # ============ FINALE: slow tremolo for "very, very slowly", full band from "stand up straight", final chord on "years"
    t7 = S(17)[0] + 0.1
    th = before(theme(t7, [1, 2], stretch=1.6), fr(W["speed"]) - 0.2)
    mando(b, th, 0.4)
    for k, ch in enumerate([[48, 55, 64], [53, 57, 65]]):
        b.add("pad", I.pad([F(m) for m in ch], 4 * Q * 1.6, 0.3, _r()), t7 + k * 4 * Q * 1.6)
    cut(b, fr(W["speed"]) - 0.2)
    t7b = fr(W["speed"]) - 0.1
    th = before(theme(t7b, [1, 2, 5, 6, 7, 8]), fr(W["years3"]) - 0.1)
    whistle(b, th, 0.8)
    mando(b, th, 0.4, 0.25, -12)
    melody(b, "glock", [e for e in th if e[0] > fr(W["stand"])], 0.3, 12, "glock", -0.3)
    bars_of(b, t7b, nbars(t7b, fr(W["years3"])), 1, 0.6, 0.38, "march", 0.45)
    b.add("cymbal", I.cymbal(0.5, _r()), fr(W["stand"]))
    cut(b, fr(W["years3"]) - 0.1)
    chord(b, [36, 48, 55, 60, 64, 67], fr(W["years3"]) - 0.05, 1.4, 0.6, "horn", "horns", -10)
    b.add("timpani", I.timpani(F(36), 0.6, _r()), fr(W["years3"]) - 0.05)
    b.add("cymbal", I.cymbal(0.5, _r()), fr(W["years3"]) - 0.05)
    b.cues.append((t7, "finale: slow tremolo mandolin for 'very, very slowly', the full band with whistle from the speed line, cymbal on 'stand up', final C major chord on 'years'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
