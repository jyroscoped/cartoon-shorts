# Original score for "Breakfast on a Tightrope" (blondin), composed and synthesized here: our own 8-bar circus galop in
# F major (a tune that keeps slipping a semitone and catching itself) for fife, glock, horn, vibes, pluck, tuba and snare
# at 126 bpm. It holds its breath for the stove, the wobbles and the falling pencil, and ends on a tidy button.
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
M.Q = Q = 60 / 126          # quarter note (s): a galop in two
BAR = 2 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), F major: it steps down a semitone, wobbles back and jumps
THEME = [
    (1, 0, .5, 72), (1, .5, .5, 71), (1, 1, .5, 72), (1, 1.5, .5, 77), (2, 0, 1, 81), (2, 1, .5, 77), (2, 1.5, .5, 72),
    (3, 0, .5, 79), (3, .5, .5, 78), (3, 1, .5, 79), (3, 1.5, .5, 82), (4, 0, 1.5, 81), (4, 1.5, .5, 77),
    (5, 0, .5, 74), (5, .5, .5, 73), (5, 1, .5, 74), (5, 1.5, .5, 81), (6, 0, .5, 79), (6, .5, .5, 82), (6, 1, .5, 79), (6, 1.5, .5, 74),
    (7, 0, .5, 76), (7, .5, .5, 79), (7, 1, .5, 82), (7, 1.5, .5, 76), (8, 0, 1, 77), (8, 1, .5, 72), (8, 1.5, .5, 77),
]
CHB = {1: "F", 2: "F", 3: "C7", 4: "F", 5: "Dm", 6: "Gm", 7: "C7", 8: "F"}
CW = {"F": dict(oom=(41, 36), pah=[57, 60, 65]), "C7": dict(oom=(36, 43), pah=[58, 60, 64]), "Dm": dict(oom=(38, 45), pah=[57, 62, 65]), "Gm": dict(oom=(43, 38), pah=[58, 62, 67])}
FC = {"F": [41, 57, 60, 65], "C7": [48, 55, 58, 64], "Dm": [38, 57, 62, 65], "Gm": [43, 55, 58, 62], "Bb": [46, 53, 58, 62], "Bbm": [46, 53, 58, 61], "Db": [49, 56, 61, 65], "A7": [45, 55, 61, 64]}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("arrive", T.FLASH, S(2)[1]), ("idea", *S(3)), ("rope", S(4)[0], S(5)[1]), ("crowd", *S(6)), ("bottle", S(7)[0], S(8)[1]),
    ("easy", *S(9)), ("tricks", S(10)[0], S(11)[1]), ("stove", *S(12)), ("heap", *S(13)), ("harry", S(14)[0], S(15)[1]), ("wobble", *S(16)), ("secret", *S(17)),
    ("why", S(18)[0], S(19)[1]), ("fix", *S(20)), ("again", S(21)[0], S(22)[1]), ("break", S(23)[0], S(24)[1]), ("ending", S(25)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = [(t0 + (bars.index(b) * 2 + beat) * Q * stretch, d * Q * stretch, m + transpose) for (b, beat, d, m) in THEME if b in bars]
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def horn(b, notes, vel=0.5, tr=0, p=0.05, kind="horn"):
    for (t, d, m) in notes:
        b.add("horn", I.brass(F(m + tr), d * 0.88, vel * R.uniform(0.94, 1.04), _r(), kind, scoop=-14), t, p)


def plucks(b, notes, vel=0.42, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("pluck", I.pluck(F(m + tr), vel, _r(), dur=max(0.5, d + 0.3)), t, p)


def ostinato(b, t0, t1, pat, vel=0.3, step=None, p=0.25):
    step = step or Q
    for k in range(int((t1 - t0) / step)):
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel, _r(), dur=0.35), t0 + k * step, p * np.sin(k * 0.9))


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in FC[ch]], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=38, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(84, 89, 93), vel=0.3, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


def galop(b, t0, t1, bars=ALL, vel=0.42, pah=0.3, sn=0.3, low="tuba"):
    """oom-pah, oom-pah under the theme's chords from t0 until t1 (a bar more is allowed; the caller cuts)"""
    k = 0
    while t0 + k * BAR < t1 - 0.05:
        c, t = CW[CHB[bars[k % len(bars)]]], t0 + k * BAR
        for h in (0, 1):
            u = t + h * Q
            if low == "tuba":
                b.add("tuba", I.brass(F(c["oom"][h]), 0.2, vel * (1 - 0.1 * h), _r(), "tuba"), u, -0.1)
            else:
                b.add("pluck", I.pluck(F(c["oom"][h] + 12), vel, _r(), dur=0.4), u, -0.1)
            for j, m in enumerate(c["pah"]):
                b.add("pah", I.brass(F(m), 0.11, pah, _r(), "horn", scoop=-12), u + Q / 2 + 0.004 * j, 0.32 - 0.12 * j)
            if sn:
                b.add("snare", I.brush(sn, _r()), u + Q / 2, 0.05)
                if h:
                    b.add("snare", I.brush(sn * 0.6, _r()), u + 0.75 * Q, 0.05)
        k += 1
    return t0 + k * BAR


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def run_up(b, t0, t1, lo=65, n=16, vel=0.28, kind="pluck"):
    """an F major scale climbing from t0 to t1"""
    sc = [0, 2, 4, 5, 7, 9, 11]
    for k in range(n):
        m, t = lo + 12 * (k // 7) + sc[k % 7], t0 + (t1 - t0) * k / n
        b.add(kind, I.pluck(F(m), vel, _r(), dur=0.35) if kind == "pluck" else I.glock(F(m), vel, _r()), t, 0.4 * np.sin(k * 0.7))


def build():
    b = Band()
    for name, send in [("horn", 0.2), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3)]:
        b.track(name, send)
    w = lambda k: fr(W[k])
    cue = lambda t, d: b.cues.append((t, d))
    A, Z = (lambda i: S(i)[0] + 0.04), (lambda i: S(i)[1] - 0.05)

    tune = lambda bars, t, e, **k: before(theme(t, bars, **k), e)

    # hook: the galop in full swing, a dead stop on "tightrope", then a high tremble
    ts, e = w("tightrope") - 0.05, T.FLASH - 0.03
    galop(b, 0.0, ts, [1, 2], 0.46, 0.34, 0.36)
    melody(b, "fife", tune([1, 2], 0.0, ts - 0.1), 0.4, 0, "fife", 0.1)
    cut(b, ts)
    stab(b, ts, [41, 53, 57, 60, 65], 0.42)
    pads(b, ts + 0.3, ["Db", "C7"], (e - ts - 0.3) / 2, 0.3, 0.2)
    sparkle(b, w("high") - 0.04, (84, 85, 84, 88), 0.24)
    cut(b, e)
    cue(0.0, "hook: the galop on fife, a chord on 'tightrope', then dizzy pads and glock as the camera opens")

    # arrive: the tune at a stroll on vibes, plucked bass
    t, e = T.FLASH + 0.05, Z(2)
    galop(b, t, w("waterfalls") - 0.1, ALL, 0.36, 0.2, 0.22, "pluck")
    melody(b, "vibes", tune(ALL, t, w("waterfalls") - 0.1), 0.32, 0, "vibes")
    cut(b, w("waterfalls") - 0.06)
    pads(b, w("waterfalls") - 0.04, ["Bb"], e - w("waterfalls"), 0.34, 0.1)
    b.add("cymbal", I.cymbal(0.24, _r()), w("waterfalls") - 0.04)
    cut(b, e)
    cue(t, "arrive: vibes over plucks; a wide chord and a cymbal for the falls")

    # idea
    t, tw, e = A(3), w("wanted") - 0.05, Z(3)
    pads(b, t, ["F", "Gm"], (tw - t) / 2, 0.24, 0.4)
    horn(b, tune([5, 6], t, tw, stretch=1.5), 0.3, -12, 0.0, "soft")
    cut(b, tw)
    melody(b, "glock", tune([1, 2], tw + 0.1, e), 0.3, 0, "glock", 0.1)
    cut(b, e)
    cue(t, "idea: soft horn for the view, the galop tune on glock when he has his idea")

    # rope and pole: a pull that gives, then the band grows; one held note for the height
    t, tg, tx, t5, e = A(4), w("gorge") - 0.05, w("sixteen") - 0.05, A(5), Z(5)
    roll(b, t, tg - 0.03, 0.06, 0.3)
    ostinato(b, t, tg - 0.1, [41, 48, 53, 48], 0.3, Q / 2)
    cut(b, tg)
    galop(b, tg, tx, ALL, 0.44, 0.32, 0.32)
    horn(b, tune(ALL, tg, tx), 0.38, -12)
    cut(b, tx)
    pads(b, tx, ["Dm"], t5 - tx - 0.05, 0.3, 0.1)
    b.add("tuba", I.brass(F(38), 0.9, 0.3, _r(), "tuba", scoop=-20, fall=4.0), tx, -0.1)
    cut(b, t5 - 0.05)
    plucks(b, tune([1, 2], t5, w("pole") - 0.1), 0.36)
    stab(b, w("pole") - 0.04, [53, 57, 60, 65], 0.32)
    cut(b, e)
    cue(t, "rope: a snare pull, the band when it goes tight, a falling tuba for the height; plucks and a small chord for the pole")

    # crowd
    t, e = A(6), Z(6)
    galop(b, t, w("watch") - 0.05, [5, 6], 0.46, 0.36, 0.4)
    melody(b, "fife", tune([5, 6], t, w("watch") - 0.1), 0.38, 0, "fife", 0.1)
    cut(b, w("watch") - 0.05)
    roll(b, w("watch"), e, 0.05, 0.2)
    cut(b, e)
    cue(t, "crowd: the full band, then a held snare as they watch")

    # bottle and drink: lazy vibes, plucks going down and up the line
    t, tl, tp, tb, t8, e = A(7), w("lowered") - 0.05, w("pulled") - 0.3, w("bottle") - 0.05, A(8), Z(8)
    melody(b, "vibes", tune([1, 2, 3, 4], t, tl), 0.32, 0, "vibes")
    galop(b, t, w("sat") - 0.1, [1, 2], 0.34, 0.2, 0.2, "pluck")
    n = 14
    for k in range(n):
        b.add("pluck", I.pluck(F(84 - k * 2 + (k % 2)), 0.3, _r(), dur=0.4), tl + k * (tp - tl) / n, 0.3)
    run_up(b, tp, tb, 65, 7, 0.32)
    stab(b, tb, [53, 57, 60, 65], 0.36)
    pads(b, t8, ["F"], w("strolled") - 0.1 - t8, 0.24, 0.1)
    cut(b, w("strolled") - 0.08)
    galop(b, w("strolled") - 0.05, e, [1, 2], 0.42, 0.3, 0.3)
    melody(b, "fife", tune([1, 2], w("strolled") - 0.05, e), 0.38, 0, "fife", 0.1)
    cut(b, e)
    cue(t, "bottle: vibes, plucks that walk down the line and back up, a chord on 'bottle'; the galop when he strolls on")

    # too easy: the tune yawns
    t, e = A(9), Z(9)
    galop(b, t, w("too") - 0.1, [5], 0.38, 0.26, 0.26)
    cut(b, w("too") - 0.1)
    for (dt, m) in ((0.0, 65), (0.28, 64), (0.56, 62)):
        b.add("horn", I.brass(F(m - 12), 0.32, 0.34, _r(), "horn", scoop=-10, fall=1.5), w("too") - 0.02 + dt, 0.0)
    cut(b, e)
    cue(t, "easy: a bar of galop, then a yawning horn on 'too easy'")

    # blindfold and wheelbarrow
    t, tb, t11, tw, e = A(10), w("blindfolded") - 0.05, A(11), w("wheelbarrow") - 0.05, Z(11)
    ostinato(b, t, tb - 0.05, [53, 56, 60, 56], 0.3, Q / 2)
    cut(b, tb)
    stab(b, tb, [41, 53, 56, 60], 0.32)
    melody(b, "vibes", tune([5], tb + 0.35, t11), 0.3, 0, "vibes")
    cut(b, t11 - 0.05)
    galop(b, t11, tw, [1, 2], 0.42, 0.3, 0.3)
    plucks(b, tune([1, 2], t11, tw), 0.36)
    stab(b, tw, [53, 57, 60, 65], 0.34)
    cut(b, e)
    cue(t, "tricks: tiptoe plucks, a minor chord on 'blindfolded', the galop on plucks behind the wheelbarrow")

    # stove
    t, tv, tf, tm, to, e = A(12), w("stove") - 0.05, w("fire") - 0.05, w("made") - 0.05, w("omelette2") - 0.05, Z(12)
    for k, m in enumerate((41, 40, 39, 38)):
        b.add("tuba", I.brass(F(m), 0.2, 0.36, _r(), "tuba", scoop=-16), t + k * (tv - t) / 4, -0.1)
    cut(b, tv)
    drum(b, tv, 41, 0.6)
    roll(b, tv + 0.25, tf - 0.03, 0.05, 0.3)
    cut(b, tf)
    run_up(b, tf, to, 65, 14, 0.34)
    pads(b, tf, ["C7"], to - tf, 0.24, 0.1)
    cut(b, to)
    stab(b, to, [41, 53, 57, 60, 65], 0.42)
    sparkle(b, to + 0.05)
    cut(b, e)
    cue(t, "stove: heavy tuba steps, a drum on 'stove', a scale climbing from the fire to a big chord on 'omelette'")

    # nothing left to carry
    t, tc, e = A(13), w("carry") - 0.05, Z(13)
    plucks(b, tune([5, 6], t, tc), 0.32)
    galop(b, t, tc, [5, 6], 0.32, 0.18, 0.18, "pluck")
    cut(b, tc)
    pads(b, tc, ["Db"], e - tc, 0.26, 0.05)
    cut(b, e)
    cue(t, "heap: plucks that stop on 'carry' with a sly chord")

    # manager, Harry
    t, tm, t2, e = A(14), w("manager") - 0.05, A(15), Z(15)
    roll(b, t, tm - 0.02, 0.05, 0.26)
    cut(b, tm)
    stab(b, tm, [41, 47, 53, 56, 62], 0.4)
    cut(b, t2 - 0.05)
    galop(b, t2, e, [5, 6, 7, 8], 0.36, 0.22, 0.2, "pluck")
    horn(b, tune([5, 6, 7, 8], t2, e), 0.32, -12, 0.0, "soft")
    cut(b, e)
    cue(t, "harry: a crooked chord on 'manager'; a careful galop on soft horn")

    # wobble: the band slips twice
    t, tw, t2, e = A(16), w("wobble") - 0.05, w("wobble2") - 0.05, Z(16)
    ostinato(b, t, tw - 0.1, [53, 56, 59, 56], 0.28, Q / 2)
    pads(b, t, ["Bbm"], tw - t, 0.2, 0.3)
    cut(b, tw)
    for k, tt0 in enumerate((tw, t2)):
        for m in (53, 56, 59):
            b.add("stab", I.brass(F(m - k), 0.5, 0.32, _r(), "stab", scoop=30, fall=2.5), tt0, 0.0)
        b.add("tuba", I.brass(F(41 - k), 0.45, 0.34, _r(), "tuba", scoop=40, fall=3.0), tt0, -0.1)
    cut(b, e)
    cue(t, "wobble: nervous plucks, silence, two sliding chords on the two wobbles")

    # the secret
    t, e = A(17), Z(17)
    pads(b, t, ["Bb", "C7"], (w("pole2") - t) / 2, 0.26, 0.3)
    stab(b, w("pole2") - 0.04, [53, 57, 60, 65], 0.34)
    sparkle(b, w("secret") - 0.04)
    cut(b, e)
    cue(t, "secret: two open pads, glock on 'secret', a chord on 'pole'")

    # why: pencil fast, broom slow, weights
    t, tf, t2, t3, tm, e = A(18), w("falls") - 0.2, fr(T.W["broom"] - 6), A(19), w("middle") - 0.05, Z(19)
    ostinato(b, t, tf, [65, 69, 72, 77], 0.26, Q / 2)
    cut(b, tf)
    for k, m in enumerate((84, 80, 77, 74, 71)):
        b.add("glock", I.glock(F(m), 0.3, _r()), tf + 0.05 * k, 0.2)
    cut(b, t2 - 0.05)
    pads(b, t2, ["Dm", "Gm", "C7"], (t3 - t2) / 3, 0.24, 0.5)
    ostinato(b, t2, t3 - 0.1, [53, 60, 65, 60], 0.24, Q)
    ostinato(b, t3, tm, [77, 74, 72, 69, 65, 69, 72, 74], 0.24, Q / 4)
    cut(b, tm)
    horn(b, tune([1, 2], tm, e, stretch=1.4), 0.3, -24, 0.0, "soft")
    pads(b, tm, ["C7"], e - tm, 0.22, 0.2)
    cut(b, e)
    cue(t, "why: quick plucks and a tumble for the pencil, slow ones for the broom; fast figures for the near weights, a low slow horn for the far ones")

    # time to fix it
    t, tw, tf, e = A(20), w("wobbled") - 0.1, w("fix") - 0.05, Z(20)
    galop(b, t, tw, [1, 2, 3], 0.36, 0.22, 0.22, "pluck")
    melody(b, "vibes", tune([1, 2, 3], t, tw), 0.3, 0, "vibes")
    cut(b, tw)
    pads(b, tw, ["Bbm", "F"], (tf - tw) / 2, 0.28, 0.3)
    stab(b, tf, [53, 57, 60, 65], 0.36)
    cut(b, e)
    cue(t, "fix: vibes galop, a slow leaning chord that comes back to F on 'fix'")

    # again and again
    t, th, e = A(21), w("house") - 0.05, Z(22)
    galop(b, t, th, ALL, 0.46, 0.34, 0.36)
    melody(b, "fife", tune(ALL, t, w("never") - 0.05), 0.38, 0, "fife", 0.1)
    horn(b, tune(ALL, t, th), 0.34, -12)
    cut(b, th)
    stab(b, th, [41, 53, 57, 60, 65], 0.38)
    sparkle(b, th + 0.04)
    cut(b, e)
    cue(t, "again: the whole band; a warm chord on 'House'")

    # breakfast goes down; nobody tipped
    t, tl, t2, tt_, e = A(23), w("lowered2") - 0.05, A(24), w("tipped") - 0.05, Z(24)
    galop(b, t, tl, [5, 6], 0.34, 0.2, 0.2, "pluck")
    melody(b, "vibes", tune([5, 6], t, tl), 0.32, 0, "vibes")
    cut(b, tl)
    n = 14
    for k in range(n):
        b.add("glock", I.glock(F(96 - 2 * k + (k % 2)), 0.22, _r()), tl + k * (w("boat2") - tl) / n, 0.2)
    stab(b, w("boat2") - 0.04, [53, 57, 60, 65], 0.3)
    cut(b, t2 - 0.05)
    plucks(b, tune([1, 2], t2, tt_ - 0.05), 0.32)
    cut(b, tt_)
    b.add("tuba", I.brass(F(36), 0.3, 0.36, _r(), "tuba", scoop=-16, fall=3.0), tt_ + 0.02, -0.1)
    cut(b, e)
    cue(t, "breakfast: vibes, glock walking down with the pan, plucks; one flat tuba note on 'tipped'")

    # ending: he never did
    t, tx, d = A(25), w("never2") - 0.1, w("did") + 0.24
    galop(b, t, tx, [5, 6], 0.36, 0.22, 0.24, "pluck")
    melody(b, "vibes", tune([5, 6], t, tx), 0.32, 0, "vibes")
    cut(b, tx)
    for m in (41, 53, 57, 60, 65):
        b.add("stab", I.brass(F(m), 0.3, 0.4, _r(), "stab", scoop=-6), d, 0.0)
    b.add("tuba", I.brass(F(36), 0.16, 0.4, _r(), "tuba", scoop=-10), d + Q / 2 + 0.1, -0.1)
    b.add("tuba", I.brass(F(41), 0.4, 0.44, _r(), "tuba", scoop=-16), d + Q + 0.1, -0.1)
    stab(b, d + Q + 0.1, [53, 57, 60, 65], 0.4)
    sparkle(b, d + Q + 0.12)
    cue(t, "ending: vibes, a breath held on 'never', then the tidy oom-pah button after 'did'")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
