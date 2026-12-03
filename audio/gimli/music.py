# Original score for "The Jet That Finished the Race" (Gimli, 1983), composed and synthesized here: a bright prairie
# fair-band tune in G major (128 bpm, our own 8-bar theme) on whistle and horns over tuba oom-pah and snare.
# Following the picture: a hushed pluck pulse under the gliding jet in the hook, a stab on "landed", roll into the
# flash | the jaunty theme for the new jet, a sinking horn on "broken", plucks + vibes for the maths card and a sad
# horn fall on "less than half" | calm vibes over the cruise, silence when the engines stop, a low timpani on "zero
# engines", a dreamy glider theme | the racing theme with driving snare for the racetrack | soft science plucks for the
# glide and bike cards | tense tuba pulses and a building roll for the approach, a crash on "collapses", silence at
# the stop | a warm relief chord on "nobody hurt", the theme on vibes for the first officer, full band for "flies
# again" | the whole band with driving snare for the finale and a last chord on "jet".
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
M.Q = Q = 60 / 128          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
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

# our theme: (bar, beat, length in quarters, midi), G major, a bright fairground tune with a rising "take-off" leap
THEME = [
    (1, 0, 1, 62), (1, 1, .5, 67), (1, 1.5, .5, 69), (1, 2, 1.5, 71), (1, 3.5, .5, 69),
    (2, 0, 1, 67), (2, 1, 1, 64), (2, 2, 2, 62),
    (3, 0, 1, 60), (3, 1, .5, 64), (3, 1.5, .5, 67), (3, 2, 1.5, 72), (3, 3.5, .5, 71),
    (4, 0, 1, 69), (4, 1, 1, 66), (4, 2, 2, 69),
    (5, 0, 1, 62), (5, 1, .5, 67), (5, 1.5, .5, 69), (5, 2, 1.5, 71), (5, 3.5, .5, 72),
    (6, 0, 1, 74), (6, 1, 1, 71), (6, 2, 1, 67), (6, 3, 1, 71),
    (7, 0, 1.5, 72), (7, 1.5, .5, 71), (7, 2, 1, 69), (7, 3, 1, 66),
    (8, 0, 2, 67), (8, 2, 1, 62), (8, 3, 1, 55),
]
CHB = {1: ["G"] * 4, 2: ["Em", "Em", "G", "G"], 3: ["C"] * 4, 4: ["D7"] * 4, 5: ["G"] * 4,
       6: ["G", "G", "Em", "Em"], 7: ["C", "C", "D7", "D7"], 8: ["G", "G", "D7", "G"]}
CB = lambda bar: CHB[((bar - 1) % 8) + 1]

S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("setup", T.FLASH, S(5)[1]), ("cruise", S(6)[0], S(8)[1]), ("race", S(9)[0], S(10)[1]),
    ("science", S(11)[0], S(12)[1]), ("landing", S(13)[0], S(14)[1]), ("after", S(15)[0], S(17)[1]), ("finale", S(18)[0], T.DUR),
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


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in ch], each * 1.1, vel, _r(), att=att), t0 + k * each)


def nbars(t0, t1):
    return max(1, int((t1 - t0) / (4 * Q)) + 1)


GP = [[43, 50, 59], [40, 47, 55], [36, 43, 52], [38, 45, 54]]   # G Em C D pads


def build():
    b = Band()
    for name, send in [("whistle", 0.2), ("horns", 0.2), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.18), ("snare", 0.13),
                       ("cymbal", 0.16), ("stab", 0.16), ("timpani", 0.18), ("pad", 0.25), ("vibes", 0.26), ("pluck", 0.18),
                       ("triangle", 0.25)]:
        b.track(name, send)

    # ============ HOOK: hushed pluck pulse + pad under the gliding jet; stab on "landed"; roll into the flash
    t0 = 0.15
    for k in range(int((fr(W["landed"]) - 0.2 - t0) / (Q / 2))):
        b.add("pluck", I.pluck(F([55, 62, 59, 62][k % 4]), 0.3 + 0.1 * k / 24, _r(), dur=0.35), t0 + k * Q / 2, 0.25 * np.sin(k))
    pads(b, t0, GP, 4 * Q * 0.9, 0.28)
    cut(b, fr(W["landed"]) - 0.15, fr(W["landed"]))
    chord(b, [43, 55, 59, 62, 67], fr(W["landed"]) - 0.05, 0.45, 0.75)
    b.add("timpani", I.timpani(F(43), 0.6, _r()), fr(W["landed"]) - 0.05)
    for (t, d, m) in before(theme(fr(W["landed"]) + 0.4, [1, 2]), T.FLASH - 1.1):
        b.add("glock", I.glock(F(m + 12), 0.35, _r()), t, -0.2)
    roll(b, T.FLASH - 1.0, T.FLASH - 0.03, 0.12, 0.7)
    b.add("cymbal", I.cymbal(0.55, _r()), T.FLASH)
    b.cues.append((t0, "hook: hushed pluck pulse over pads as the jet glides in, brass stab + timpani on 'landed', glock theme, snare roll into the flash"))

    # ============ SETUP: jaunty theme for the new jet; sinking horn on "broken"; card plucks; sad fall on "less"
    t1 = T.FLASH + 0.12
    th = before(theme(t1, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W["broken"]) - 0.15)
    whistle(b, th, 0.75)
    bars_of(b, t1, nbars(t1, fr(W["broken"])), 1)
    for k, m in enumerate([74, 79, 83, 86]):
        b.add("glock", I.glock(F(m), 0.45, _r()), fr(W["newest"]) + 0.06 * k, -0.2)
    cut(b, fr(W["broken"]) - 0.12)
    b.add("horns", I.brass(F(62), 1.0, 0.5, _r(), "soft", scoop=-6, fall=3.0), fr(W["broken"]) + 0.05, 0.1)
    t1b = fr(W["so"]) - 0.05
    for k in range(int((S(4)[1] - 0.1 - t1b) / (Q / 2))):
        b.add("pluck", I.pluck(F([67, 62, 64, 62][k % 4]), 0.3, _r(), dur=0.3), t1b + k * Q / 2, 0.2)
    pads(b, t1b, GP[:2], (S(4)[1] - t1b) / 2, 0.28)
    cut(b, S(4)[1] - 0.05)
    t1c = S(5)[0] + 0.12
    th = before(theme(t1c, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W["theres2"]) - 0.1)
    for (t, d, m) in th:
        b.add("pluck", I.pluck(F(m), 0.42, _r()), t, 0.15)
        b.add("vibes", I.vibes(F(m), 0.22, _r(), dur=max(1.0, d + 0.6)), t, -0.25)
    pads(b, t1c, GP * 2, 4 * Q, 0.28)
    for k, m in enumerate([67, 71, 74, 79]):
        b.add("glock", I.glock(F(m + 12), 0.4, _r()), fr(W["plenty"]) + 0.06 * k, 0.2)
    cut(b, fr(W["theres2"]) - 0.1)
    for k, m in enumerate([62, 61, 60, 59]):
        b.add("horns", I.brass(F(m), 0.3 if k < 3 else 1.1, 0.5, _r(), "soft", scoop=-8, fall=(0.0 if k < 3 else 2.0)), fr(W["less"]) + 0.3 * k, 0.0)
    cut(b, S(5)[1] - 0.05)
    b.cues.append((t1, "setup: whistled theme with oom-pah and snare, glock on 'newest', sinking horn on 'broken', plucks for the dipstick, vibes + plucks for the maths card, 'wah-wah' horn on 'less than half'"))

    # ============ CRUISE: calm vibes over the cruise; silence from "one engine stops"; low timpani for "zero"; glider dream
    t2 = S(6)[0] + 0.1
    for (t, d, m) in before(theme(t2, [1, 2, 3, 4], stretch=1.3), fr(W["stops"]) - 0.3):
        b.add("vibes", I.vibes(F(m), 0.3, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    pads(b, t2, GP, 4 * Q * 1.3, 0.3)
    cut(b, fr(W["stops"]) - 0.25, fr(W["stops"]))
    b.add("timpani", I.timpani(F(38), 0.45, _r()), fr(W["other"]) - 0.03)
    b.add("pad", I.pad([F(38), F(45), F(50)], S(6)[1] - fr(W["other"]) + 1.0, 0.22, _r(), att=1.0), fr(W["other"]) + 0.3)
    cut(b, S(7)[0] + 0.1)
    b.add("timpani", I.timpani(F(31), 0.75, _r()), fr(W["zero"]) - 0.04)
    b.add("horns", I.brass(F(43), 1.4, 0.45, _r(), "soft", scoop=-10), fr(W["zero"]) + 0.05, 0.0)
    cut(b, S(7)[1] - 0.05)
    t2b = fr(W["luckily"]) - 0.05
    for (t, d, m) in before(theme(t2b, [5, 6, 7, 8], stretch=1.0), S(8)[1] - 0.1):
        b.add("vibes", I.vibes(F(m + 12), 0.28, _r(), dur=max(1.2, d + 0.8)), t, -0.2)
    pads(b, t2b, GP, (S(8)[1] - t2b) / 4, 0.28)
    for k, m in enumerate([74, 79, 83, 86, 91]):
        b.add("glock", I.glock(F(m), 0.35, _r()), fr(W["gliders"]) + 0.07 * k, 0.2)
    cut(b, S(8)[1] - 0.05)
    b.cues.append((t2, "cruise: calm vibes theme over pads, music cuts out with the first engine, low timpani + horn for 'zero engines', a dreamy vibes + glock glider theme"))

    # ============ RACE: tense tuba on "unluckily", then the theme with driving snare for the racetrack
    t3 = S(9)[0] + 0.1
    for k in range(int((fr(W["racetrack"]) - 0.15 - t3) / Q)):
        b.add("tuba", I.brass(F([43, 43, 44, 44][k % 4]), 0.18, 0.42 + 0.01 * k, _r(), "tuba"), t3 + k * Q, -0.1)
    t3b = fr(W["racetrack"]) - 0.1
    th = before(theme(t3b, [1, 2, 3, 4]), S(10)[1] - 0.1)
    whistle(b, th, 0.8)
    bars_of(b, t3b, nbars(t3b, S(10)[1]), 1, 0.6, 0.38, "drive", 0.5)
    b.add("cymbal", I.cymbal(0.5, _r()), t3b + 0.1)
    cut(b, S(10)[1] - 0.05)
    b.cues.append((t3, "race: tense tuba steps for 'unluckily', then the whistled theme with driving snare for the racetrack"))

    # ============ SCIENCE: soft plucks + vibes for the glide card, glock falling on "rock", bike-ride plucks
    t4 = S(11)[0] + 0.15
    for (t, d, m) in before(theme(t4, [1, 2, 3, 4, 5, 6, 7, 8], stretch=1.0), S(11)[1] - 0.1):
        b.add("vibes", I.vibes(F(m), 0.3, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    pads(b, t4, GP * 2, 4 * Q, 0.3)
    for k, m in enumerate([91, 86, 83, 79, 74, 67]):
        b.add("glock", I.glock(F(m), 0.38, _r()), fr(W["drop"]) + 0.06 * k, -0.2)
    cut(b, S(11)[1] - 0.05)
    t4b = S(12)[0] + 0.12
    for k in range(int((fr(W["but"]) - 0.1 - t4b) / (Q / 2))):
        b.add("pluck", I.pluck(F([67, 71, 74, 79, 74, 71][k % 6]), 0.34, _r(), dur=0.4), t4b + k * Q / 2, 0.3 * np.sin(k * 0.8))
    pads(b, t4b, GP, (fr(W["but"]) - t4b) / 4, 0.28)
    cut(b, fr(W["but"]) - 0.1)
    for k, m in enumerate([74, 72, 71, 69, 67]):
        b.add("vibes", I.vibes(F(m), 0.32, _r(), dur=1.0), fr(W["downhill"]) + 0.12 * k, 0.1)
    b.add("glock", I.glock(F(79), 0.45, _r()), fr(W["once"]) + 0.02, 0.0)
    cut(b, S(12)[1] - 0.05)
    b.cues.append((t4, "science: vibes theme for the glide card, glock tumble on 'drop like a rock', rolling plucks for the bike, a falling vibes line on 'downhill'"))

    # ============ LANDING: tense pulses + building roll on the approach; crash on "collapses"; silence at the stop
    t5 = S(13)[0] + 0.1
    for k in range(int((fr(W["hit"]) - 0.15 - t5) / Q)):
        b.add("tuba", I.brass(F([38, 38, 39, 39][k % 4]), 0.18, 0.4 + 0.012 * k, _r(), "tuba"), t5 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([62, 63][k // 2 % 2]), 0.3, _r()), t5 + k * Q + Q / 2, 0.2)
    b.add("pad", I.pad([F(38), F(45), F(51)], fr(W["hit"]) - t5, 0.3, _r(), att=1.0), t5)
    roll(b, fr(W["hit"]) - 2.2, fr(W["hit"]) - 0.04, 0.1, 0.65)
    cut(b, fr(W["hit"]) - 0.06)
    for m in [38, 50, 57, 62]:
        b.add("stab", I.brass(F(m), 0.35, 0.8, _r(), "stab", scoop=-8), fr(W["hit"]) - 0.04, 0.0)
    b.add("timpani", I.timpani(F(38), 0.7, _r()), fr(W["collapses"]) - 0.1)
    b.add("cymbal", I.cymbal(0.6, _r()), fr(W["collapses"]) - 0.1)
    roll(b, fr(W["collapses"]) + 0.2, fr(W["stop"]) - 0.05, 0.25, 0.55)
    cut(b, fr(W["stop"]) - 0.03)
    b.add("timpani", I.timpani(F(43), 0.5, _r()), fr(W["stop"]))
    cut(b, S(14)[1] - 0.05)
    b.cues.append((t5, "landing: tense tuba + pluck pulses and a building snare roll on the approach, stab on 'hit', timpani + crash on 'collapses', roll to a dead stop"))

    # ============ AFTER: relief chord on "nobody hurt", vibes theme for the first officer, band back for "flies again"
    chord(b, [43, 55, 59, 62, 67], fr(W["hurt"]) - 0.05, 1.3, 0.5, "soft", "horns", -10)
    b.add("pad", I.pad([F(55), F(59), F(62)], S(15)[1] - fr(W["hurt"]) + 0.5, 0.35, _r(), att=0.2), fr(W["hurt"]))
    cut(b, S(15)[1] - 0.05)
    t6 = S(16)[0] + 0.12
    for (t, d, m) in before(theme(t6, [1, 2, 3, 4], stretch=1.2), S(16)[1] - 0.1):
        b.add("vibes", I.vibes(F(m), 0.32, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    pads(b, t6, GP, 4 * Q * 1.2, 0.3)
    for k, m in enumerate([74, 79, 83, 86]):
        b.add("glock", I.glock(F(m), 0.4, _r()), fr(W["base2"]) + 0.06 * k, 0.2)
    cut(b, S(16)[1] - 0.05)
    t6b = S(17)[0] + 0.1
    th = before(theme(t6b, [5, 6, 7, 8]), S(17)[1] - 0.1)
    whistle(b, th, 0.78)
    bars_of(b, t6b, nbars(t6b, S(17)[1]), 5, 0.55, 0.34, "light", 0.42)
    b.add("cymbal", I.cymbal(0.45, _r()), fr(W["flies2"]))
    cut(b, S(17)[1] - 0.05)
    b.cues.append((fr(W["hurt"]), "after: warm horn chord on 'nobody hurt', vibes theme for the first officer, glock on 'that exact base', the band back for 'flies passengers'"))

    # ============ FINALE: glock fanfare on the nickname, the full band with driving snare, final chord on "jet"
    t7 = S(18)[0] + 0.1
    for k, m in enumerate([67, 71, 74, 79]):
        b.add("glock", I.glock(F(m + 12), 0.45, _r()), fr(W["gimli"]) - 0.05 + 0.07 * k, 0.2)
    chord(b, [55, 59, 62, 67], fr(W["gimli"]) - 0.05, 0.6, 0.5, "horn", "horns", -12)
    t7b = fr(W["and7"]) - 0.05
    th = before(theme(t7b, [1, 2, 5, 6, 7, 8]), fr(W["jet6"]) - 0.1)
    whistle(b, th, 0.82)
    melody(b, "glock", [e for e in th if e[0] > fr(W["wasnt"])], 0.3, 12, "glock", -0.3)
    bars_of(b, t7b, nbars(t7b, fr(W["jet6"])), 1, 0.6, 0.38, "drive", 0.45)
    b.add("cymbal", I.cymbal(0.5, _r()), t7b + 0.05)
    cut(b, fr(W["jet6"]) - 0.1)
    chord(b, [31, 43, 55, 59, 62, 67], fr(W["jet6"]) - 0.05, 1.4, 0.6, "horn", "horns", -10)
    b.add("timpani", I.timpani(F(31), 0.6, _r()), fr(W["jet6"]) - 0.05)
    b.add("cymbal", I.cymbal(0.5, _r()), fr(W["jet6"]) - 0.05)
    b.cues.append((t7, "finale: glock + horn fanfare on 'Gimli Glider', the whole band with whistle and driving snare, final G major chord on 'jet'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
