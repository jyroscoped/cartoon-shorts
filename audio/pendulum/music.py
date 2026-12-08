# Original score for "The Pendulum That Never Turned" (1851: Foucault's pendulum in the cellar, the Observatory and the
# Pantheon; 2010: its wire snaps in the museum), composed and synthesized here: our own swinging 8-bar tune in G major
# (96 bpm) that rocks D-B-G-B like a pendulum, swings up the C chord, steps down the D7 and lands on G, answered by an Em
# climb, an Am sigh and a D7 run up to the high G, on vibes, horn, fife, musicbox, pluck and oom-pah, following the
# picture: musicbox and a ticking pluck under the hook | the tune on vibes for the idea and the cellar, a stab on
# 'Pantheon', the horn under the long wire | fife for the invitations, slow plucks and a climb under the sand ring, a
# stab on 'right', silence for "Nobody touched it." | plucks on 'luckily', a falling stab on 'unluckily', an eerie climb
# as the hall turns | the tune on vibes under the cards | the horn as people watch | musicbox in the museum, hits on
# 'snapped' and 'crashed' | the tune home, a button on 'won'.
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
M.Q = Q = 60 / 96         # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "G": dict(oom=(31, 38), pah=[62, 67, 71], hi=[67, 71, 74]),
    "C": dict(oom=(36, 43), pah=[64, 67, 72], hi=[67, 72, 76]),
    "D7": dict(oom=(38, 45), pah=[62, 66, 72], hi=[66, 72, 74]),
    "Em": dict(oom=(40, 47), pah=[64, 67, 71], hi=[67, 71, 76]),
    "Am": dict(oom=(33, 40), pah=[64, 69, 72], hi=[69, 72, 76]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): bar 1 rocks D-B-G-B like a pendulum, 2 swings up C-E-G and back to
# E, 3 steps down the D7 (A-F#-D-C-D), 4 holds the G with a low D pickup; bar 5 climbs E-G-B-E on Em, 6 sighs E-C-A on
# Am, 7 runs D-F#-A-C-D up the D7 and 8 lands on the high G
THEME = [
    (1, 0, 1, 74), (1, 1, 1, 71), (1, 2, 1, 67), (1, 3, 1, 71),
    (2, 0, 1, 72), (2, 1, 1, 76), (2, 2, 1.5, 79), (2, 3.5, .5, 76),
    (3, 0, 1, 81), (3, 1, .5, 78), (3, 1.5, .5, 74), (3, 2, 1, 72), (3, 3, 1, 74),
    (4, 0, 3, 71), (4, 3, 1, 62),
    (5, 0, 1, 64), (5, 1, 1, 67), (5, 2, 1, 71), (5, 3, 1, 76),
    (6, 0, 1.5, 76), (6, 1.5, .5, 72), (6, 2, 2, 69),
    (7, 0, 1, 74), (7, 1, .5, 78), (7, 1.5, .5, 81), (7, 2, 1, 84), (7, 3, 1, 86),
    (8, 0, 3, 79), (8, 3, 1, 62),
]
CHB = {1: ["G"] * 4, 2: ["C"] * 4, 3: ["D7"] * 4, 4: ["G"] * 4, 5: ["Em"] * 4, 6: ["Am"] * 4, 7: ["D7"] * 4, 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("setup", T.FLASH, S(7)[1]), ("invite", S(8)[0], S(11)[1]), ("turn", S(12)[0], S(13)[1]),
    ("explain", S(14)[0], S(18)[1]), ("watch", S(19)[0], S(19)[1]), ("museum", S(20)[0], S(21)[1]), ("ending", S(22)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 59, 62, 67], "C": [36, 60, 64, 67], "D7": [38, 60, 66, 69], "Em": [40, 59, 64, 67], "Am": [33, 60, 64, 69]}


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

    def climb(t0, t1, m0=50, vel=0.2, step=1, every=8):
        """a creeping tremolo climb: repeated eighths rising a semitone every `every` eighths"""
        k = 0
        while t0 + k * Q / 2 < t1 - 0.05:
            m = m0 + step * int(k / every)
            b.add("pluck", I.pluck(F(m), vel * (1.0 if k % 2 == 0 else 0.75), _r(), dur=0.2), t0 + k * Q / 2, 0.2 * np.sin(k))
            b.add("pluck", I.pluck(F(m + 12), vel * 0.5, _r(), dur=0.2), t0 + k * Q / 2 + Q / 4, -0.2 * np.sin(k))
            k += 1

    # ============ HOOK: a G pad and a ticking pluck like a clock, bar 1 on musicbox swinging B-G-B, a roll into the flash
    t0 = 0.05
    pads(b, t0, ["G"], T.FLASH - t0, 0.18, 0.3)
    chug(t0, T.FLASH - 0.2, 0.16, (55, 62))
    melody(b, "musicbox", before(theme(t0 + 0.1, [1]), T.FLASH - 0.3), 0.3, 12, "musicbox", 0.1)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a G pad and a ticking pluck, bar 1 on musicbox, a roll into the flash"))

    # ============ SETUP: the tune on vibes over a soft swinging pluck for the idea and the cellar, glock on 'idea', the
    # horn takes it as he goes big, a stab on 'Pantheon', bars 5-8 on horn under the long wire, glock on 'pin'
    t1 = T.FLASH + 0.05
    e1 = w("big") - 0.06
    th = before(theme(t1, ALL), e1 - 0.1)
    melody(b, "vibes", th, 0.24, 0, "vibes")
    pads(b, t1, [CHB[k][0] for k in ALL], (e1 - t1) / 8, 0.16, 0.6)
    chug(t1, e1, 0.14, (43, 50))
    sparkle(b, w("idea") - 0.04, (79, 83, 86), 0.3)
    cut(b, e1 + 0.03)
    t1b = w("big") - 0.03
    stab(b, w("pantheon") - 0.03, [43, 50, 55, 59, 62], 0.38)
    b.add("cymbal", I.cymbal(0.18, _r()), w("pantheon") - 0.03)
    e1b = S(7)[1] - 0.06
    band(b, t1b, e1b + 0.3, 0.3, 0.2, "light", 0.18, [5, 6, 7, 8])
    horn(b, before(theme(t1b, [5, 6, 7, 8]), e1b - 0.1), 0.34)
    sparkle(b, w("pin") - 0.04, (83, 86, 91), 0.28)
    cut(b, e1b + 0.03)
    b.cues.append((t1, "setup: the tune on vibes over a swinging pluck for the idea and the cellar, glock on 'idea'; a stab on 'Pantheon', bars 5-8 on horn under the long wire, glock on 'pin'"))

    # ============ INVITE: the tune on fife and horn, light oom-pah, for the invitations; glock on 'turn'; under the sand
    # ring the tune slows to a pluck, a rising step on each new line, a stab on 'right'
    t2 = S(8)[0] + 0.05
    e2 = S(8)[1] - 0.06
    band(b, t2, e2 + 0.3, 0.3, 0.2, "light", 0.18, [1, 2, 3, 4])
    th = before(theme(t2, [1, 2, 3, 4]), e2 - 0.1)
    melody(b, "fife", th, 0.22, 12, "fife", -0.1)
    sparkle(b, w("turn") - 0.04, (79, 83, 86, 91), 0.3)
    cut(b, e2 + 0.03)
    t3 = S(9)[0] + 0.05
    e3 = w("nobody") - 0.12
    pads(b, t3, ["G", "Em", "C", "D7"], (e3 - t3) / 4, 0.16, 0.6)
    plucks(b, before(theme(t3, [1, 2, 3, 4], stretch=1.2), w("but") - 0.1), 0.24)
    climb(w("but") - 0.03, w("right") - 0.08, 50, 0.18, 1, 4)
    stab(b, w("right") - 0.03, [38, 45, 50, 54, 60], 0.36)
    cut(b, e3)
    b.cues.append((t2, "invite: the tune on fife over a light oom-pah for the invitations, glock on 'turn'; the tune slow on plucks under the sand ring, a creeping climb on 'each new line', a D7 stab on 'right'; silence for 'Nobody touched it'"))

    # ============ TURN: a low drum on 'turning', hopeful plucks on 'luckily', a falling stab on 'unluckily', an eerie
    # Em-Am climb as the whole hall turns
    drum(b, w("turning") - 0.03, 31, 0.4)
    t4 = w("luckily") - 0.04
    plucks(b, [(t4 + k * Q / 2, Q / 2, [67, 71, 74, 79][k % 4]) for k in range(int((w("unluckily") - t4) / (Q / 2)))], 0.24)
    pads(b, t4, ["G", "C"], (w("unluckily") - t4) / 2, 0.16, 0.5)
    cut(b, w("unluckily") - 0.06)
    stab(b, w("unluckily") - 0.03, [40, 47, 52, 55], 0.38, fall=3.0)
    t5 = w("unluckily") + 0.4
    e5 = S(13)[1] - 0.06
    pads(b, t5, ["Em", "Am"], (e5 - t5) / 2, 0.16, 0.6)
    climb(t5, e5, 45, 0.16, 1, 6)
    bent(b, w("turning2") - 0.04, 64, 1.0, -150, 0.3, 0.32)
    cut(b, e5 + 0.03)
    b.cues.append((w("turning") - 0.03, "turn: a low drum on 'turning', hopeful plucks on 'luckily', a falling stab on 'unluckily', an eerie climb as the hall turns, a horn sag on 'turning'"))

    # ============ EXPLAIN: the tune on vibes over soft pads and a pluck under the cards and the office chair; glock on
    # 'yo-yo', 'chair' and 'Paris'
    t6 = S(14)[0] + 0.1
    e6 = S(18)[1] - 0.1
    melody(b, "vibes", before(theme(t6, ALL + ALL, stretch=1.15), e6), 0.22, 0, "vibes")
    pads(b, t6, [CHB[k][0] for k in ALL + ALL], (e6 - t6) / 16, 0.18, 0.8)
    chug(t6, e6, 0.12, (55, 62))
    for key in ("yoyo", "chair4", "paris3"):
        sparkle(b, w(key) - 0.05, (79, 83, 86, 91), 0.26)
    drum(b, w("thirtytwo") - 0.03, 31, 0.4)
    cut(b, e6 + 0.06)
    b.cues.append((t6, "explain: the tune on vibes over soft pads and a pluck under the cards and the office chair, glock on 'yo-yo', 'chair' and 'Paris', a drum on 'thirty-two'"))

    # ============ WATCH: bars 5-8 on horn over the oom-pah as the people watch, a lift on 'watch'
    t7 = S(19)[0] + 0.05
    e7 = S(19)[1] - 0.06
    band(b, t7, e7 + 0.3, 0.3, 0.2, "light", 0.18, [5, 6, 7, 8])
    horn(b, before(theme(t7, [5, 6, 7, 8]), e7 - 0.1), 0.34)
    sparkle(b, w("watch") - 0.04, (79, 83, 86), 0.26)
    cut(b, e7 + 0.03)
    b.cues.append((t7, "watch: bars 5-8 on horn over the oom-pah as the people watch, glock on 'watch'"))

    # ============ MUSEUM: bar 1-2 softly on musicbox for the retired ball, a creeping climb on the old wire, a hit and
    # cymbal on 'snapped', a big low stab and timpani on 'crashed', silence after
    t8 = S(20)[0] + 0.05
    melody(b, "musicbox", before(theme(t8, [1, 2], stretch=0.9), w("then3") - 0.1), 0.26, 12, "musicbox", 0.1)
    pads(b, t8, ["G", "C"], (w("then3") - t8) / 2, 0.15, 0.6)
    cut(b, w("then3") - 0.06)
    climb(w("y2010") - 0.03, w("snapped") - 0.08, 50, 0.2, 1, 2)
    stab(b, w("snapped") - 0.03, [38, 45, 50, 54, 60], 0.4)
    b.add("cymbal", I.cymbal(0.2, _r()), w("snapped") - 0.03)
    cut(b, w("crashed") - 0.1)
    drum(b, w("crashed") - 0.03, 31, 0.62)
    stab(b, w("crashed") - 0.03, [31, 38, 43, 47, 50], 0.46, fall=2.0)
    b.add("cymbal", I.cymbal(0.24, _r()), w("crashed") - 0.03)
    cut(b, S(21)[1] - 0.06)
    b.cues.append((t8, "museum: bars 1-2 softly on musicbox, a climb on the old wire, a hit on 'snapped', a big low stab and timpani on 'crashed'"))

    # ============ ENDING: the tune home on horn and fife over the oom-pah from 'a hundred and fifty years', a stab and
    # cymbal on 'won', a two-note button
    t9 = S(22)[0] + 0.05
    stop = w("won") - 0.03
    band(b, t9, stop, 0.32, 0.22, "light", 0.2, ALL)
    th = before(theme(t9, [5, 6, 7, 8], stretch=0.85), stop - 0.1)
    horn(b, th, 0.36)
    melody(b, "fife", [e for e in th if e[0] >= w("proving") - 0.1], 0.2, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop, [43, 50, 55, 59, 67], 0.44)
    b.add("cymbal", I.cymbal(0.24, _r()), stop)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(62), 0.4, _r(), dur=0.3), d - 0.25, 0.0)
    b.add("pluck", I.pluck(F(67), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["G"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 31, 0.4)
    b.cues.append((t9, "ending: the tune home on horn and fife from 'a hundred and fifty years', a stab and cymbal on 'won', a two-note button"))

    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
