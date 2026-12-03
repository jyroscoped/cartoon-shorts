# Original score for "The Dragon That Felt It First" (Zhang Heng's seismoscope, year 132), composed and synthesized here:
# our own 8-bar pentatonic tune in D (96 bpm) on plucked strings and a breathy flute over soft pads and a low drum.
# Following the picture: a hushed pluck pulse in the hook with a drum hit on the first clang, roll into the flash | the
# theme on plucks for the palace, flute joins for Zhang's jar, glock sparkle on "new" | a tense low pulse for the
# demonstration that stops dead for the clang, a bright chord for "impressed" | sparse vibes for the quiet years, silence
# before the west dragon lets go, a drum on the clang | sneaky low plucks for the rivals, a galloping pulse for the
# messenger, a sting on "far away" | soft plucks + vibes under the science cards | a sad pad for the lost jar | the theme
# back, warm and full, for the lab and the finale, ending on a soft open chord.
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
M.Q = Q = 60 / 96          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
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

# our theme: (bar, beat, length in quarters, midi), D major pentatonic (D E F# A B), a calm rising line that "drops" a fourth
THEME = [
    (1, 0, 1, 62), (1, 1, 1, 64), (1, 2, 1.5, 66), (1, 3.5, .5, 69),
    (2, 0, 1.5, 71), (2, 1.5, .5, 69), (2, 2, 2, 66),
    (3, 0, 1, 69), (3, 1, .5, 71), (3, 1.5, .5, 74), (3, 2, 1.5, 76), (3, 3.5, .5, 74),
    (4, 0, 1, 71), (4, 1, 1, 69), (4, 2, 2, 69),
    (5, 0, 1, 74), (5, 1, 1, 76), (5, 2, 1.5, 78), (5, 3.5, .5, 76),
    (6, 0, 1, 74), (6, 1, 1, 71), (6, 2, 2, 69),
    (7, 0, 1, 66), (7, 1, .5, 69), (7, 1.5, .5, 71), (7, 2, 1, 69), (7, 3, 1, 64),
    (8, 0, 3, 62), (8, 3, 1, 57),
]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("palace", T.FLASH, S(6)[1]), ("demo", S(7)[0], S(8)[1]), ("quiet", S(9)[0], S(11)[1]),
    ("rivals", S(12)[0], S(14)[1]), ("science", S(15)[0], S(18)[1]), ("lost", S(19)[0], S(19)[1]), ("finale", S(20)[0], T.DUR),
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


def ostinato(b, t0, t1, pat, vel=0.3, step=None, p=0.25):
    step = step or Q / 2
    for k in range(int((t1 - t0) / step)):
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel, _r(), dur=0.35), t0 + k * step, p * np.sin(k * 0.9))


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in ch], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=38, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


DP = [[50, 57, 62], [47, 54, 62], [43, 50, 59], [45, 52, 57]]   # D  Bm  G  A (open voicings)


def build():
    b = Band()
    for name, send in [("whistle", 0.25), ("glock", 0.22), ("tuba", 0.10), ("timpani", 0.2), ("pad", 0.28), ("vibes", 0.26),
                       ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("horns", 0.2)]:
        b.track(name, send)
    W_ = W
    clang = [fr(f) for f in T.CLANGS]

    # ============ HOOK
    t0 = 0.12
    ostinato(b, t0, clang[0] - 0.12, [62, 69, 66, 69], 0.28)
    pads(b, t0, DP[:1], T.FLASH - t0, 0.26)
    cut(b, clang[0] - 0.1, clang[0])
    drum(b, clang[0] - 0.02, 38, 0.55)
    roll(b, T.FLASH - 0.6, T.FLASH - 0.03, 0.08, 0.5)
    b.add("cymbal", I.cymbal(0.45, _r()), T.FLASH)
    b.cues.append((t0, "hook: hushed pentatonic pluck pulse over a D pad, cut for the first clang + a low drum, roll into the flash"))

    # ============ PALACE: theme on plucks, flute joins for Zhang + the jar
    t1 = T.FLASH + 0.1
    plucks(b, before(theme(t1, [1, 2, 3, 4, 5, 6, 7, 8]), S(6)[1] - 0.1), 0.42)
    pads(b, t1, DP * 3, 4 * Q, 0.26)
    t1b = fr(W_["zhang"]) - 0.05
    flute(b, before(theme(t1b, [1, 2, 3, 4, 5, 6, 7, 8]), S(6)[1] - 0.1), 0.62)
    for k, m in enumerate([74, 78, 81, 86]):
        b.add("glock", I.glock(F(m), 0.4, _r()), fr(W_["new"]) + 0.07 * k, -0.2)
    for k, m in enumerate([81, 86]):
        b.add("glock", I.glock(F(m), 0.35, _r()), fr(W_["jar"]) + 0.08 * k, 0.2)
    cut(b, S(6)[1] - 0.06)
    b.cues.append((t1, "palace: the pluck theme over pads, flute joins on 'Zhang Heng', glock sparkles on 'new' and 'jar'"))

    # ============ DEMO: tense low pulse, dead stop for the clang, bright chord for "impressed"
    t2 = S(7)[0] + 0.05
    for k in range(int((clang[1] - 0.15 - t2) / Q)):
        b.add("tuba", I.brass(F([38, 38, 39, 38][k % 4]), 0.2, 0.36 + 0.015 * k, _r(), "tuba"), t2 + k * Q, -0.1)
    b.add("pad", I.pad([F(50), F(57), F(63)], clang[1] - t2, 0.25, _r(), att=0.8), t2)
    roll(b, fr(W_["drops"]) - 0.2, clang[1] - 0.05, 0.08, 0.5)
    cut(b, clang[1] - 0.06)
    drum(b, clang[1], 38, 0.6)
    t2b = fr(W_["points"]) - 0.05
    plucks(b, before(theme(t2b, [5, 6]), S(8)[1] - 0.1), 0.4)
    for m in [50, 62, 66, 69, 74]:
        b.add("stab", I.brass(F(m), 0.9, 0.45, _r(), "soft", scoop=-8), fr(W_["impressed"]) - 0.05, 0.0)
    for k, m in enumerate([74, 78, 81, 86]):
        b.add("glock", I.glock(F(m), 0.4, _r()), fr(W_["impressed"]) + 0.07 * k, 0.2)
    cut(b, S(8)[1] - 0.05)
    b.cues.append((t2, "demo: tense tuba pulse + pad as the earth shakes, roll to a dead stop for the clang + drum, a warm horn chord and glock on 'impressed'"))

    # ============ QUIET: sparse vibes, silence before 'lets go', drum on the clang, hush
    t3 = S(9)[0] + 0.1
    for (t, d, m) in before(theme(t3, [1, 2, 3, 4], stretch=1.4), fr(W_["lets"]) - 0.4):
        b.add("vibes", I.vibes(F(m), 0.26, _r(), dur=max(1.2, d + 0.8)), t, 0.15)
    pads(b, t3, DP[:2], (fr(W_["lets"]) - t3) / 2, 0.24)
    cut(b, fr(W_["lets"]) - 0.35, fr(W_["lets"]))
    drum(b, clang[2] - 0.02, 33, 0.7)
    b.add("cymbal", I.cymbal(0.3, _r()), clang[2] - 0.02)
    b.add("pad", I.pad([F(45), F(52), F(57)], S(11)[1] - clang[2], 0.18, _r(), att=1.2), clang[2] + 0.4)
    cut(b, S(11)[1] - 0.05)
    b.cues.append((t3, "quiet: slow vibes theme for the passing years, silence before the west dragon lets go, low drum + cymbal on its clang, a held hush"))

    # ============ RIVALS: sneaky low plucks, galloping pulse for the messenger, sting on 'far away'
    t4 = S(12)[0] + 0.05
    for k in range(int((S(12)[1] - 0.1 - t4) / (Q / 2))):
        if k % 4 in (0, 3):
            b.add("pluck", I.pluck(F([45, 47, 45, 44][(k // 4) % 4]), 0.4, _r(), dur=0.3), t4 + k * Q / 2, -0.2)
    b.add("horns", I.brass(F(57), 0.9, 0.45, _r(), "soft", scoop=-6, fall=3.0), fr(W_["broken"]), 0.1)
    cut(b, S(12)[1] - 0.05)
    t4b = S(13)[0] + 0.05
    step = 60 / 96 / 3
    for k in range(int((S(13)[1] - 0.1 - t4b) / step)):
        if k % 3 != 1:
            b.add("pluck", I.pluck(F([50, 57, 50, 57, 52, 57][k % 6]), 0.34, _r(), dur=0.25), t4b + k * step, 0.2)
    b.add("pad", I.pad([F(50), F(57), F(62)], S(13)[1] - t4b, 0.22, _r(), att=0.5), t4b)
    flute(b, before(theme(fr(W_["luckily"]) + 0.3, [1, 2]), S(13)[1] - 0.1), 0.55)
    cut(b, fr(W_["unluckily"]) - 0.08)
    for k in range(int((fr(W_["far"]) - 0.1 - fr(W_["unluckily"])) / Q)):
        b.add("tuba", I.brass(F([38, 38, 39, 39][k % 4]), 0.2, 0.38, _r(), "tuba"), fr(W_["unluckily"]) + k * Q, -0.1)
    cut(b, fr(W_["far"]) - 0.06)
    for m in [50, 57, 62, 66, 69]:
        b.add("stab", I.brass(F(m), 0.6, 0.6, _r(), "stab", scoop=-8), fr(W_["far"]) - 0.04, 0.0)
    drum(b, fr(W_["far"]) - 0.04, 38, 0.55)
    b.add("pad", I.pad([F(50), F(57), F(62), F(66)], S(14)[1] - fr(W_["far"]), 0.25, _r(), att=0.2), fr(W_["far"]))
    cut(b, S(14)[1] - 0.05)
    b.cues.append((t4, "rivals: sneaky low pluck steps, a sinking horn on 'broken', a galloping pluck pulse + flute for the messenger, tense tuba for 'unluckily', a bright stab + drum on 'far away'"))

    # ============ SCIENCE: soft plucks + vibes under the cards
    t5 = S(15)[0] + 0.12
    th = before(theme(t5, [1, 2, 3, 4, 5, 6, 7, 8], stretch=1.15), S(18)[1] - 0.2)
    for (t, d, m) in th:
        b.add("vibes", I.vibes(F(m), 0.24, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    ostinato(b, t5, S(18)[1] - 0.2, [62, 66, 69, 66], 0.22, Q)
    pads(b, t5, DP * 3, 4 * Q * 1.15, 0.24)
    for k, m in enumerate([86, 81, 78, 74]):
        b.add("glock", I.glock(F(m), 0.35, _r()), fr(W_["out"]) + 0.07 * k, 0.2)
    cut(b, S(18)[1] - 0.05)
    b.cues.append((t5, "science: the theme on vibes over a soft pluck pulse and pads for the cards, a falling glock on 'one ball out'"))

    # ============ LOST
    t6 = S(19)[0] + 0.1
    b.add("pad", I.pad([F(47), F(54), F(62)], S(19)[1] - t6, 0.3, _r(), att=1.0), t6)
    flute(b, [(fr(W_["original"]), 3 * Q, 66), (fr(W_["lost"]) - 0.05, 4 * Q, 64)], 0.5)
    cut(b, S(19)[1] - 0.05)
    b.cues.append((t6, "lost: a Bm pad and two slow flute notes falling on 'lost'"))

    # ============ FINALE: the theme back, warm and full; final open chord
    t7 = S(20)[0] + 0.12
    plucks(b, before(theme(t7, [1, 2, 3, 4, 5, 6, 7, 8]), clang[3] - 0.15), 0.42)
    pads(b, t7, DP * 2, 4 * Q, 0.26)
    cut(b, clang[3] - 0.1, clang[3])
    for k, m in enumerate([74, 78, 81, 86]):
        b.add("glock", I.glock(F(m), 0.45, _r()), fr(W_["worked"]) + 0.07 * k, 0.2)
    t7b = S(21)[0] + 0.1
    th = before(theme(t7b, [1, 2, 3, 4, 5, 6, 7, 8]), fr(W_["either"]) - 0.1)
    flute(b, th, 0.6)
    plucks(b, th, 0.3, -0.2, -12)
    pads(b, t7b, DP * 2, 4 * Q, 0.28)
    cut(b, fr(W_["either"]) - 0.08)
    for m in [38, 50, 57, 62, 64, 69]:
        b.add("pad", I.pad([F(m)], T.DUR - fr(W_["either"]), 0.3, _r(), att=0.1), fr(W_["either"]) - 0.05)
    b.add("glock", I.glock(F(86), 0.4, _r()), fr(W_["either"]))
    drum(b, fr(W_["either"]) - 0.05, 38, 0.4)
    b.cues.append((t7, "finale: the pluck theme back for the lab, glock on 'worked', flute + low plucks for the hillside, a soft open D chord on 'either'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.25)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
