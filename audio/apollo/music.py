# Original score for "How Duct Tape Saved Apollo 13" (April 1970), composed and synthesized here: our own stately 8-bar
# tune in F major (120 bpm; C-F-E-F up to the A, G-F-D-Bb over Bb, C-E-G to the Bb over C7, A-F-C home; then C-D-E-F up
# to the high C, A-F-D-F over Dm, G-E-C-E over C7, F). Following the picture: a heartbeat and a creeping climb under the
# hook | a stab and cymbal on 'exploded', grey pads and a creeping climb through the trouble, stabs on 'problem' and
# 'days', a falling stab on 'fast' and 'hole' | Houston: walking plucks pick up the tune, a light band at the table,
# the tune on horn as they tape it together, a stab and cymbal on 'worked' | back in the lander: pads and plucks, glock
# on 'mailbox', a stab on 'on', the tune on horn as the air clears | the tune home on horn and fife with the band at
# splashdown, a stab on 'splashed', a two-note button on 'four'.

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
M.Q = Q = 60 / 120        # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(41, 48), pah=[65, 69, 72], hi=[69, 72, 77]),
    "Bb": dict(oom=(46, 41), pah=[65, 70, 74], hi=[70, 74, 77]),
    "C7": dict(oom=(36, 43), pah=[64, 67, 70], hi=[67, 70, 76]),
    "Dm": dict(oom=(38, 45), pah=[65, 69, 74], hi=[69, 74, 77]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

THEME = [
    (1, 0, 1, 72), (1, 1, .5, 77), (1, 1.5, .5, 76), (1, 2, 1, 77), (1, 3, 1, 81),
    (2, 0, 1.5, 79), (2, 1.5, .5, 77), (2, 2, 1, 74), (2, 3, 1, 70),
    (3, 0, 1, 72), (3, 1, .5, 76), (3, 1.5, .5, 79), (3, 2, 1.5, 82), (3, 3.5, .5, 79),
    (4, 0, 1.5, 81), (4, 1.5, .5, 77), (4, 2, 2, 72),
    (5, 0, .5, 72), (5, .5, .5, 74), (5, 1, .5, 76), (5, 1.5, .5, 77), (5, 2, 2, 84),
    (6, 0, 1, 81), (6, 1, 1, 77), (6, 2, 1, 74), (6, 3, 1, 77),
    (7, 0, 1.5, 79), (7, 1.5, .5, 76), (7, 2, 1, 72), (7, 3, 1, 76),
    (8, 0, 3, 77), (8, 3, 1, 72),
]
CHB = {1: ["F"] * 4, 2: ["Bb"] * 4, 3: ["C7"] * 4, 4: ["F"] * 4, 5: ["F"] * 4, 6: ["Dm"] * 4, 7: ["C7"] * 4, 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("trouble", T.FLASH, S(11)[1]), ("houston", S(12)[0], S(16)[1]), ("mailbox", S(17)[0], S(18)[1]),
    ("ending", S(19)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 60, 65, 69], "Bb": [46, 62, 65, 70], "C7": [36, 58, 64, 67], "Dm": [38, 57, 62, 65]}


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        ev.append((t0 + ((bars.index(b)) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose))
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def horn(b, notes, vel=0.5, tr=0, p=0.05, kind="horn"):
    for (t, d, m) in notes:
        b.add("horn", I.brass(F(m + tr), d * 0.85, vel * R.uniform(0.94, 1.04), _r(), kind, scoop=-14), t, p)


def plucks(b, notes, vel=0.42, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("pluck", I.pluck(F(m + tr), vel, _r(), dur=max(0.5, d + 0.3)), t, p)


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in FC[ch]], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=38, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(78, 81, 86, 90), vel=0.4, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


def band(b, t0, t1, vel=0.5, pah=0.36, sn="light", snv=0.4, bars=ALL, every=True):
    """oom-pah (tuba + after-beat horns) and snare under the theme's chords from t0 until t1"""
    k = 0
    while t0 + (k + 1) * 4 * Q <= t1 + 0.02:
        bar = bars[k % len(bars)]
        oompah(b, t0 + k * 4 * Q, CHB[bar], vel, every, pah)
        if sn:
            snare_bar(b, t0 + k * 4 * Q, sn, snv)
        k += 1
    return t0 + k * 4 * Q


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def bent(b, t, m, dur, cents, at=0.45, vel=0.45):
    """one held horn note whose pitch slides by `cents` after `at` of its length"""
    x = I.brass(F(m), dur, vel, _r(), "horn", scoop=-10)
    n = len(x)
    k = np.ones(n)
    a = int(n * at)
    k[a:] = 2 ** ((cents / 1200) * np.minimum(1, np.arange(n - a) / max(1, int(0.12 * 48000))))
    pos = np.cumsum(k)
    pos = pos[pos < n - 1]
    y = np.interp(pos, np.arange(n), x)
    b.add("bend", y, t, 0.05)


def build():
    b = Band()
    for name, send in [("horn", 0.2), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3), ("bend", 0.22)]:
        b.track(name, send)
    w = lambda k: fr(W[k])

    def climb(t0, t1, m0=50, vel=0.2, step=1, every=8):
        """a creeping tremolo climb: repeated eighths rising a semitone every `every` eighths"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / every)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: a heartbeat on timpani, low pads and a creeping climb, a roll into the flash
    t0 = 0.05
    stop = T.FLASH - 0.45
    pads(b, t0, ["Dm", "C7"], (stop - t0) / 2, 0.14, 0.3)
    for k in range(int((stop - t0) / (2 * Q))):
        drum(b, t0 + k * 2 * Q, 38, 0.32)
        drum(b, t0 + k * 2 * Q + 0.22, 38, 0.22)
    climb(t0 + 0.2, stop, 50, 0.13, 1, 4)
    stab(b, w("breathing") - 0.03, [38, 45, 50, 53], 0.28)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a timpani heartbeat, low pads and a creeping climb, a stab on 'breathing', a roll into the flash"))

    # ============ TROUBLE: plucks of the tune on the way to the Moon, a stab + cymbal on 'exploded'; pads and a climb in the
    # lander, glock on 'lifeboat'; stabs on 'problem' and 'days'; plucks under the sponge card, a falling stab on 'fast';
    # the main ship's spares, glock on 'spare'; a falling stab on 'hole'
    t1 = T.FLASH + 0.05
    e1 = w("exploded") - 0.06
    plucks(b, before(theme(t1, [1, 2], stretch=0.8), e1 - 0.1), 0.2)
    pads(b, t1, ["F", "Bb"], (e1 - t1) / 2, 0.11, 0.6)
    cut(b, e1)
    stab(b, w("exploded") - 0.03, [38, 45, 50, 53, 57], 0.38, fall=2.0)
    b.add("cymbal", I.cymbal(0.24, _r()), w("exploded") - 0.03)
    t2 = w("exploded") + 0.6
    e2 = S(4)[1] - 0.06
    pads(b, t2, ["Dm", "Bb", "C7", "Dm"], (e2 - t2) / 4, 0.13, 0.8)
    climb(t2, w("lifeboat") - 0.1, 45, 0.14, 1, 6)
    sparkle(b, w("lifeboat") - 0.04, (81, 84, 89), 0.26)
    cut(b, e2)
    t3 = S(5)[0] + 0.05
    stab(b, w("problem") - 0.03, [38, 45, 50, 53], 0.32)
    plucks(b, [(t3 + k * Q / 2, Q / 2, [62, 65, 69, 65][k % 4]) for k in range(int((S(5)[1] - 0.2 - t3) / (Q / 2)))], 0.15)
    stab(b, w("days") - 0.03, [41, 48, 53, 57], 0.3)
    cut(b, S(5)[1] - 0.06)
    t4 = S(6)[0] + 0.05
    e4 = S(8)[1] - 0.06
    pads(b, t4, ["Dm", "C7", "Bb", "C7", "Dm"], (e4 - t4) / 5, 0.12, 0.6)
    plucks(b, [(t4 + k * Q, Q, [62, 65, 69, 65][k % 4]) for k in range(int((w("fast") - 0.3 - t4) / Q))], 0.14)
    sparkle(b, w("sponge") - 0.04, (81, 84, 89), 0.24)
    climb(w("full"), w("fast") - 0.08, 50, 0.13, 1, 3)
    stab(b, w("fast") - 0.03, [38, 45, 50, 53], 0.34, fall=3.0)
    cut(b, e4)
    t5 = S(9)[0] + 0.05
    e5 = S(11)[1] - 0.06
    pads(b, t5, ["Dm", "C7", "Dm"], (e5 - t5) / 3, 0.12, 0.6)
    sparkle(b, w("spare") - 0.04, (84, 89, 93), 0.26)
    plucks(b, [(t5 + k * Q / 2, Q / 2, [69, 65, 62, 65][k % 4]) for k in range(int((w("hole") - 0.1 - t5) / (Q / 2)))], 0.15)
    stab(b, w("hole") - 0.03, [40, 47, 52, 55], 0.34, fall=3.0)
    cut(b, e5)
    b.cues.append((t1, "trouble: plucks of the tune, a stab + cymbal on 'exploded', pads and a climb in the lander, stabs on 'problem' and 'days', a falling stab on 'fast' and 'hole'"))

    # ============ HOUSTON: walking plucks pick up the tune, a light band at the table, the tune on horn as they build it,
    # a stab + cymbal on 'worked', plucks under the radio
    t6 = S(12)[0] + 0.05
    e6 = S(12)[1] - 0.06
    plucks(b, before(theme(t6, [1, 2, 3, 4], stretch=0.9), e6 - 0.1), 0.2)
    pads(b, t6, ["F", "Bb", "C7"], (e6 - t6) / 3, 0.11, 0.6)
    cut(b, e6)
    t7 = S(13)[0] + 0.05
    e7 = S(14)[1] - 0.06
    band(b, t7, e7 + 0.4, 0.26, 0.18, "light", 0.18, [5, 6, 7, 8, 1, 2, 3, 4])
    th = before(theme(S(14)[0] + 0.05, [1, 2, 3, 4], stretch=0.8), e7 - 0.1)
    horn(b, th, 0.26)
    sparkle(b, w("tape") - 0.04, (81, 84, 89), 0.26)
    cut(b, e7)
    t8 = S(15)[0] + 0.05
    climb(t8, w("worked") - 0.08, 53, 0.14, 1, 2)
    stab(b, w("worked") - 0.03, [41, 48, 53, 57, 60], 0.38)
    b.add("cymbal", I.cymbal(0.26, _r()), w("worked") - 0.03)
    cut(b, S(15)[1] - 0.06)
    t9 = S(16)[0] + 0.05
    plucks(b, before(theme(t9, [5, 6], stretch=0.9), S(16)[1] - 0.15), 0.18)
    cut(b, S(16)[1] - 0.06)
    b.cues.append((t6, "houston: walking plucks of the tune, a light band at the table, the tune on horn for the build, a stab + cymbal on 'worked', plucks under the radio"))

    # ============ MAILBOX: pads and plucks as they tape it, glock on 'mailbox', a stab on 'on', the tune on horn as the air clears
    t10 = S(17)[0] + 0.05
    pads(b, t10, ["F", "Dm", "C7"], (w("on") - t10) / 3, 0.12, 0.6)
    plucks(b, [(t10 + k * Q, Q, [65, 69, 72, 69][k % 4]) for k in range(int((w("on") - 0.2 - t10) / Q))], 0.15)
    sparkle(b, w("mailbox") - 0.04, (81, 84, 89, 93), 0.28)
    stab(b, w("on") - 0.03, [41, 48, 53, 57, 60], 0.34)
    t11 = w("on") + 0.3
    e11 = S(18)[1] - 0.06
    horn(b, before(theme(t11, [5, 6], stretch=0.8), e11 - 0.1), 0.24)
    pads(b, t11, ["F", "Dm"], (e11 - t11) / 2, 0.11, 0.6)
    sparkle(b, w("again") - 0.04, (84, 89, 93), 0.26)
    cut(b, e11)
    b.cues.append((t10, "mailbox: pads and plucks as they tape it, glock on 'mailbox', a stab on 'on', the tune on horn as the air clears"))

    # ============ ENDING: the band and the tune home on horn and fife from splashdown, a stab on 'splashed', a button on 'four'
    t12 = S(19)[0] + 0.05
    stab(b, w("splashed") - 0.03, [41, 48, 53, 57, 60], 0.34)
    b.add("cymbal", I.cymbal(0.2, _r()), w("splashed") - 0.03)
    stop = w("four") - 0.4
    band(b, t12, stop, 0.24, 0.16, "light", 0.14, ALL)
    th = before(theme(t12, ALL, stretch=0.8), stop - 0.1)
    horn(b, th, 0.26)
    melody(b, "fife", th, 0.15, 0, "fife", -0.1)
    cut(b, stop)
    d = min(T.DUR - 1.0, w("four") + 0.05)
    b.add("pluck", I.pluck(F(72), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.12, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.12)
    drum(b, d + 0.12, 41, 0.4)
    b.cues.append((t12, "ending: a stab on 'splashed', the band and the tune home on horn and fife, a two-note button on 'four'"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
