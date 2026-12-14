# Original score for "The Broom That Broke the Sound Barrier" (1947: a rocket plane, a bad fall off a horse, a sawn-off
# broom handle, the first flight faster than sound, all top secret), composed and synthesized here: our own heroic 8-bar
# tune in Bb major (132 bpm) that climbs F-Bb-D up to the high Eb and walks home over an F7, on horn, fife, vibes,
# pluck and oom-pah, following the picture: a pad and plucks under the hook with a glock on "broom" | a creeping minor
# climb for the fearful pilots and the shaking plane, a stab on "shook" | the tune on horn for the bullet plane, a glock
# heart on "Glennis", a falling slide on "dropped" | a gentle musicbox for the night ride, a stop and a hit on "fell", a
# sagging bend on "hurt" | sneaky plucks for the secret plan, a stab on "doctors", a hit on "shut" | a drive with the
# tune on horn and fife as he flies, a stab and cymbal on "sound", a fall on "unluckily" | the tune on vibes under the
# cards, a hit on "boom" | the tune home on horn and fife at golden hour, a button on "inside".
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
M.Q = Q = 60 / 132         # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "Bb": dict(oom=(34, 41), pah=[62, 65, 70], hi=[65, 70, 74]),
    "Eb": dict(oom=(39, 46), pah=[63, 67, 70], hi=[67, 70, 75]),
    "F7": dict(oom=(41, 48), pah=[63, 69, 72], hi=[69, 72, 75]),
    "Gm": dict(oom=(31, 38), pah=[62, 67, 70], hi=[67, 70, 74]),
    "Cm": dict(oom=(36, 43), pah=[63, 67, 72], hi=[67, 72, 75]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): a fanfare climb F-Bb-D-C in bar 1, the high Eb held on Eb in 2,
# a walk down C-A-F-A over F7 in 3 landing on Bb in 4; bar 5 rises D-Eb-F on Gm, 6 falls Eb-C-G on Cm, 7 climbs the F7
# and bar 8 settles on Bb with a low F pickup
THEME = [
    (1, 0, 1, 65), (1, 1, 1, 70), (1, 2, 1.5, 74), (1, 3.5, .5, 72),
    (2, 0, 2, 75), (2, 2, 1, 74), (2, 3, 1, 72),
    (3, 0, 1, 72), (3, 1, 1, 69), (3, 2, 1, 65), (3, 3, 1, 69),
    (4, 0, 3, 70), (4, 3, 1, 65),
    (5, 0, 1.5, 74), (5, 1.5, .5, 75), (5, 2, 1, 77), (5, 3, 1, 74),
    (6, 0, 1, 75), (6, 1, 1, 72), (6, 2, 2, 67),
    (7, 0, 1, 69), (7, 1, .5, 72), (7, 1.5, .5, 75), (7, 2, 1, 77), (7, 3, 1, 72),
    (8, 0, 3, 70), (8, 3, 1, 65),
]
CHB = {1: ["Bb"] * 4, 2: ["Eb"] * 4, 3: ["F7"] * 4, 4: ["Bb"] * 4, 5: ["Gm"] * 4, 6: ["Cm"] * 4, 7: ["F7"] * 4, 8: ["Bb"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("barrier", T.FLASH, S(4)[1]), ("build", S(5)[0], S(7)[1]), ("night", S(8)[0], S(10)[1]),
    ("plan", S(11)[0], S(14)[1]), ("flight", S(15)[0], S(16)[1]), ("explain", S(17)[0], S(20)[1]), ("finale", S(21)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"Bb": [34, 58, 62, 65], "Eb": [39, 58, 63, 67], "F7": [41, 57, 63, 65], "Gm": [31, 58, 62, 67], "Cm": [36, 55, 63, 67]}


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

    def chug(t0, t1, vel=0.24, pat=(53, 60, 57, 60)):
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel * (1.0 if k % 2 == 0 else 0.7), _r(), dur=0.25), t0 + k * Q / 2, 0.25 * np.sin(k * 0.9))
            k += 1

    def climb(t0, t1, m0=50, vel=0.2, step=1):
        """a creeping tremolo climb: repeated eighths rising a semitone every bar"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / 8)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: a pad and walking plucks, the first bars on musicbox, a glock on 'broom', a roll into the flash
    t0 = 0.05
    pads(b, t0, ["Bb"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, T.FLASH - 0.2, 0.18, (46, 53, 50, 53))
    melody(b, "musicbox", before(theme(t0, [1, 2]), w("broom") - 0.1), 0.3, 12, "musicbox", 0.1)
    sparkle(b, w("broom") - 0.04, (77, 82, 86, 89), 0.34)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a pad and walking plucks, the first bars on musicbox, a glock on 'broom', a roll into the flash"))

    # ============ BARRIER: a creeping tremolo climb over minor pads for the scared pilots and the shaking plane; a stab
    # and timpani on 'shook', a drum on 'control'
    t1 = T.FLASH + 0.05
    e1 = w("so") - 0.08
    pads(b, t1, ["Gm", "Cm", "Gm", "F7"], (e1 - t1) / 4, 0.2, 0.6)
    climb(t1, e1 - 0.1, 43, 0.2)
    stab(b, w("shook") - 0.03, [31, 38, 43, 46, 50], 0.4)
    drum(b, w("shook") - 0.03, 31, 0.5)
    drum(b, w("control") - 0.03, 36, 0.45)
    cut(b, e1 + 0.03)
    b.cues.append((t1, "barrier: a creeping tremolo climb over Gm-Cm pads as pilots fear the sound barrier, a stab and timpani on 'shook', a drum on 'control'"))

    # ============ BUILD: the tune on horn over a light oom-pah for the bullet plane and its pilot; a glock heart on
    # 'Glennis'; a falling slide of plucks on 'dropped'
    t2 = w("so") - 0.03
    e2 = w("but") - 0.06
    band(b, t2, e2 + 0.2, 0.32, 0.22, "light", 0.2, ALL)
    horn(b, before(theme(t2, ALL), w("dropped") - 0.2), 0.36)
    sparkle(b, w("glennis") - 0.04, (82, 86, 89, 94), 0.32)
    plucks(b, [(w("dropped") - 0.03 + k * Q / 4, Q / 4, m) for k, m in enumerate((77, 74, 70, 65, 62, 58))], 0.3)
    cut(b, e2 + 0.03)
    b.cues.append((t2, "build: the tune on horn over a light oom-pah for the bullet-shaped rocket plane, a glock heart on 'Glennis', plucks tumbling down on 'dropped'"))

    # ============ NIGHT: a gentle musicbox over soft pads for the moonlit ride; a stop, a stab and timpani on 'fell', a
    # sagging horn bend on 'hurt'; nervous semitone plucks for the pain at the door
    t3 = w("but") - 0.03
    e3 = w("fell") - 0.12
    pads(b, t3, ["Bb", "Gm", "Eb", "F7"], (e3 - t3) / 4, 0.16, 0.8)
    melody(b, "musicbox", before(theme(t3, [5, 6, 7, 8], stretch=1.2), e3 - 0.1), 0.28, 12, "musicbox", -0.1)
    cut(b, e3)
    stab(b, w("fell") - 0.03, [34, 41, 46, 49, 52], 0.42, fall=2.0)
    drum(b, w("fell") - 0.03, 34, 0.55)
    bent(b, w("hurt") - 0.04, 70, 0.9, -150, 0.3, 0.3)
    for k in range(int((S(10)[1] - w("now")) / (Q / 2)) - 1):
        b.add("pluck", I.pluck(F([62, 63][k % 2]), 0.18, _r(), dur=0.18), w("now") - 0.03 + k * Q / 2, 0.2 * (-1) ** k)
    cut(b, S(10)[1] - 0.04)
    b.cues.append((t3, "night: a gentle musicbox over soft pads for the moonlit ride, a stop and a falling stab on 'fell', a horn sagging on 'hurt', nervous plucks at the door"))

    # ============ PLAN: a stab on 'doctors'; sneaky staccato plucks for the secret, glock on 'broom', a hit on 'shut'
    t4 = S(11)[0] + 0.05
    stab(b, w("doctors") - 0.03, [36, 43, 48, 51], 0.36)
    e4 = w("shut") - 0.06
    sneak = [46, 49, 50, 53, 55, 53, 50, 49]
    k = 0
    while t4 + 0.3 + k * Q / 2 < e4 - 0.1:
        if k % 4 != 3:
            b.add("pluck", I.pluck(F(sneak[k % 8]), 0.22, _r(), dur=0.15), t4 + 0.3 + k * Q / 2, 0.2 * np.sin(k))
        k += 1
    pads(b, t4, ["Gm", "Cm", "F7"], (e4 - t4) / 3, 0.14, 0.6)
    sparkle(b, w("broom2") - 0.04, (77, 82, 86, 89), 0.32)
    cut(b, e4 + 0.03)
    stab(b, w("shut") - 0.03, [34, 41, 46, 50, 53], 0.44)
    drum(b, w("shut") - 0.03, 34, 0.5)
    b.cues.append((t4, "plan: a stab on 'doctors', sneaky staccato plucks for the secret with Ridley, a glock on 'broom', a stab and timpani on 'shut'"))

    # ============ FLIGHT: a drive with the tune on horn and fife; a stab and cymbal on 'sound'; a falling stab on
    # 'unluckily', muted plucks for the secret
    t5 = w("luckily") - 0.03
    e5 = w("unluckily") - 0.06
    band(b, t5, e5 + 0.2, 0.36, 0.26, "drive", 0.26, [1, 2, 3, 4])
    th = before(theme(t5, [1, 2, 3, 4], stretch=0.85), e5 - 0.1)
    horn(b, th, 0.38); melody(b, "fife", th, 0.22, 12, "fife", -0.1)
    stab(b, w("sound3") - 0.03, [34, 41, 46, 50, 58], 0.46)
    b.add("cymbal", I.cymbal(0.24, _r()), w("sound3") - 0.03)
    cut(b, e5 + 0.03)
    stab(b, w("unluckily") - 0.03, [36, 43, 48, 51], 0.4, fall=3.0)
    plucks(b, [(w("secret") - 0.03, Q / 2, 62), (w("secret") - 0.03 + Q / 2, Q / 2, 58), (w("tell") - 0.03, Q, 53)], 0.26)
    cut(b, S(16)[1] - 0.04)
    b.cues.append((t5, "flight: a drive with the tune on horn and fife as he flies, a stab and cymbal on 'faster than sound', a falling stab on 'unluckily', three hushed plucks for the secret"))

    # ============ EXPLAIN: the tune on vibes over soft pads and a pluck under the cards; a stab, cymbal and timpani on
    # 'boom'; glock on 'sliced'
    t6 = S(17)[0] + 0.1
    e6 = w("boom") - 0.08
    melody(b, "vibes", before(theme(t6, ALL + ALL, stretch=1.15), e6), 0.22, 0, "vibes")
    pads(b, t6, ["Bb", "Eb", "F7", "Bb", "Gm", "Cm", "F7", "Bb"], (e6 - t6) / 8, 0.2, 0.8)
    chug(t6, e6, 0.12, (46, 53))
    sparkle(b, w("wave") - 0.05, (77, 82, 86, 89), 0.28)
    cut(b, e6 + 0.04)
    stab(b, w("boom") - 0.03, [34, 41, 46, 50, 53], 0.46)
    b.add("cymbal", I.cymbal(0.24, _r()), w("boom") - 0.03)
    drum(b, w("boom") - 0.03, 34, 0.55)
    pads(b, w("boom") + 0.4, ["Eb", "F7"], (S(20)[1] - w("boom") - 0.5) / 2, 0.16, 0.5)
    sparkle(b, w("sliced") - 0.04, (82, 86, 89, 94), 0.3)
    cut(b, S(20)[1] - 0.04)
    b.cues.append((t6, "explain: the tune on vibes over soft pads under the cards, glock on 'wave', a stab, cymbal and timpani on 'boom', glock on 'sliced'"))

    # ============ FINALE: bars 5-8 on horn and fife over a light oom-pah at golden hour; glock on 'broom'; a stab and
    # cymbal after 'inside', a two-note button
    t7 = S(21)[0] + 0.05
    stop = w("inside") + 0.3
    band(b, t7, stop, 0.34, 0.24, "light", 0.2, [5, 6, 7, 8, 5, 6, 7, 8])
    th = before(theme(t7, [5, 6, 7, 8, 5, 6, 7, 8], stretch=0.95), stop - 0.2)
    horn(b, th, 0.36); melody(b, "fife", th, 0.2, 12, "fife", -0.1)
    sparkle(b, w("broom3") - 0.04, (82, 86, 89, 94), 0.32)
    cut(b, stop)
    stab(b, stop + 0.02, [34, 41, 46, 50, 58], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop + 0.02)
    d = min(T.DUR - 0.6, stop + 0.4)
    b.add("pluck", I.pluck(F(53), 0.4, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(58), 0.55, _r(), dur=0.6), d + 0.1, 0.0)
    drum(b, d + 0.1, 34, 0.4)
    b.cues.append((t7, "finale: bars 5-8 twice on horn and fife over a light oom-pah at golden hour, glock on 'broom'; a stab and cymbal after 'inside', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
