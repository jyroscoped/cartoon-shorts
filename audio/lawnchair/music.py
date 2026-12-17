# Original score for "He Flew a Lawn Chair to 16,000 Feet" (lawnchair), composed and synthesized here: our own 8-bar
# floating waltz in D major for fife, horn, vibes, pluck, tuba and brushes at 152 bpm. It stops dead for the snapped rope,
# the dropped gun and the blackout, and comes home with the whole band for the last picture.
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
M.Q = Q = 60 / 152          # quarter note (s): a light, floating waltz
BAR = 3 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), D major: each idea leans back and then floats up a third or a sixth
THEME = [
    (1, 0, 1.5, 69), (1, 1.5, .5, 74), (1, 2, 1, 78), (2, 0, 2, 76), (2, 2, 1, 74),
    (3, 0, 1.5, 71), (3, 1.5, .5, 74), (3, 2, 1, 79), (4, 0, 2, 78), (4, 2, 1, 69),
    (5, 0, 1.5, 81), (5, 1.5, .5, 79), (5, 2, 1, 78), (6, 0, 1, 79), (6, 1, 1, 76), (6, 2, 1, 71),
    (7, 0, 1, 73), (7, 1, 1, 76), (7, 2, 1, 79), (8, 0, 2, 74), (8, 2, 1, 78),
]
CHB = {1: "D", 2: "D", 3: "G", 4: "D", 5: "Bm", 6: "Em", 7: "A7", 8: "D"}
CW = {"D": dict(oom=(38, 45), pah=[57, 62, 66]), "G": dict(oom=(43, 38), pah=[59, 62, 67]), "A7": dict(oom=(45, 40), pah=[57, 61, 67]),
      "Em": dict(oom=(40, 47), pah=[55, 59, 64]), "Bm": dict(oom=(47, 42), pah=[59, 62, 66]), "Gm": dict(oom=(43, 38), pah=[58, 62, 67])}
FC = {"D": [38, 57, 62, 66], "G": [43, 55, 59, 62], "A7": [45, 55, 61, 64], "Em": [40, 55, 59, 64], "Bm": [47, 54, 59, 62], "Gm": [43, 55, 58, 62],
      "Dm": [38, 57, 62, 65], "Bb": [46, 53, 58, 62]}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("dream", T.FLASH, S(3)[1]), ("store", *S(4)), ("tying", S(5)[0], S(6)[1]), ("plan", *S(7)),
    ("launch", S(8)[0], S(9)[1]), ("why", *S(10)), ("pool", S(11)[0], S(12)[1]), ("climb", *S(13)), ("cold", S(14)[0], S(16)[1]),
    ("down", *S(17)), ("gun", S(18)[0], S(19)[1]), ("sink", *S(20)), ("wires", S(21)[0], S(22)[1]), ("police", *S(23)),
    ("law", S(24)[0], S(25)[1]), ("museum", S(26)[0], S(27)[1]), ("ending", S(28)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = [(t0 + (bars.index(b) * 3 + beat) * Q * stretch, d * Q * stretch, m + transpose) for (b, beat, d, m) in THEME if b in bars]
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


def sparkle(b, t, notes=(81, 86, 90), vel=0.3, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


def waltz(b, t0, t1, bars=ALL, vel=0.42, pah=0.3, brush=0.3, low="tuba"):
    """oom-pah-pah under the theme's chords from t0 until t1 (a bar more is allowed; the caller cuts)"""
    k = 0
    while t0 + k * BAR < t1 - 0.05:
        c, t = CW[CHB[bars[k % len(bars)]]], t0 + k * BAR
        if low == "tuba":
            b.add("tuba", I.brass(F(c["oom"][k % 2]), 0.34, vel, _r(), "tuba"), t, -0.1)
        else:
            b.add("pluck", I.pluck(F(c["oom"][k % 2] + 12), vel, _r(), dur=0.7), t, -0.1)
        for beat in (1, 2):
            for j, m in enumerate(c["pah"]):
                b.add("pah", I.brass(F(m), 0.16, pah * (1.0 if beat == 1 else 0.85), _r(), "horn", scoop=-12), t + beat * Q + 0.004 * j, 0.32 - 0.12 * j)
            if brush:
                b.add("snare", I.brush(brush, _r()), t + beat * Q, 0.05)
        k += 1
    return t0 + k * BAR


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def run_up(b, t0, t1, lo=62, n=16, vel=0.28, kind="pluck"):
    """a D major scale climbing from t0 to t1"""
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

    # hook: the waltz is already floating
    e = T.FLASH - 0.03
    waltz(b, 0.0, e, [1, 2, 3], 0.44, 0.32, 0.32)
    melody(b, "fife", before(theme(0.0, [1, 2, 3]), e - 0.15), 0.38, 0, "fife", 0.1)
    b.add("cymbal", I.cymbal(0.2, _r()), w("three") - 0.04)
    sparkle(b, w("sky") - 0.04)
    cut(b, e)
    cue(0.0, "hook: the waltz on fife over oom-pah-pah, a cymbal as the picture opens to all the balloons, glock on 'sky'")

    # dream and eye test: musicbox; a sour chord on "good"
    t, g, e = T.FLASH + 0.05, w("good") - 0.06, Z(3)
    pads(b, t, ["D", "G"], (g - t) / 2, 0.22, 0.4)
    melody(b, "musicbox", before(theme(t, [5, 6, 7, 8], stretch=1.1), g - 0.1), 0.3, 0, "musicbox", 0.1)
    sparkle(b, w("fly") - 0.04, (86, 90, 93))
    cut(b, g)
    stab(b, g, [38, 50, 53, 56], 0.34, fall=2.0)
    cut(b, e)
    cue(t, "dream: the tune on musicbox, glock on 'fly', a falling sour stab on 'good enough'")

    # store: pluck bass and brushes
    t, e = A(4), Z(4)
    waltz(b, t, e, [1, 2, 3, 4], 0.42, 0.22, 0.26, "pluck")
    plucks(b, before(theme(t, [1, 2, 3, 4], -0), e), 0.36)
    stab(b, w("balloons") - 0.04, [50, 57, 62, 66], 0.32)
    cut(b, e)
    cue(t, "store: the tune on pluck over brushes, a small chord on 'balloons'")

    # tying: the band grows balloon by balloon
    t, tt_, t2, e = A(5), w("taller") - 0.05, w("tied") - 0.05, Z(6)
    pads(b, t, ["A7"], tt_ - t, 0.22, 0.2)
    sparkle(b, tt_, (78, 81, 86, 90))
    pads(b, tt_, ["D"], t2 - tt_, 0.22, 0.2)
    waltz(b, t2, e, [5, 6, 7, 8], 0.46, 0.34, 0.34)
    horn(b, before(theme(t2, [5, 6, 7, 8]), e), 0.4, -12)
    run_up(b, t2, t2 + 1.4, 62, 14, 0.28)
    stab(b, w("jeep") - 0.04, [38, 50, 57, 62, 66], 0.36)
    cut(b, e)
    cue(t2, "tying: the full waltz with horn, a scale climbing as the balloons join, a chord on 'Jeep'")

    # plan: lazy and content
    t, e = A(7), Z(7)
    waltz(b, t, e, [1, 2, 3, 4], 0.34, 0.2, 0.2, "pluck")
    melody(b, "vibes", before(theme(t, [1, 2, 3, 4]), e), 0.32, 0, "vibes")
    cut(b, e)
    cue(t, "plan: a lazy vibes waltz")

    # rope and launch: a held tremble, silence on the snap, then everything goes up
    ts, t9, e = w("snapped") - 0.05, A(9), Z(9)
    roll(b, A(8), ts - 0.03, 0.06, 0.34)
    cut(b, ts)
    waltz(b, t9, e, [5, 7, 8], 0.5, 0.38, 0.4)
    melody(b, "fife", before(theme(t9, [5, 7, 8]), e), 0.4, 0, "fife", 0.1)
    run_up(b, t9, t9 + 1.3, 62, 20, 0.34)
    b.add("cymbal", I.cymbal(0.24, _r()), t9)
    drum(b, t9, 38, 0.6)
    cut(b, e)
    cue(ts, "launch: a snare tremble, silence when the rope snaps, then the band and a racing scale")

    # why: clear and soft
    t, tp, e = A(10), w("shoves") - 0.05, Z(10)
    pads(b, t, ["D", "Em", "A7"], (tp - t) / 3, 0.24, 0.5)
    ostinato(b, t, tp, [62, 69, 74, 64, 71, 76], 0.24)
    stab(b, tp, [38, 50, 57, 62], 0.32)
    pads(b, tp, ["G"], e - tp, 0.26, 0.2)
    run_up(b, tp + 0.05, e, 67, 9, 0.28)
    cut(b, e)
    cue(t, "why: pads and a slow pluck figure, a push chord on 'shoves', a run upward")

    # pool and beach balls
    t, tg, t2, e = A(11), w("go") - 0.05, A(12), Z(12)
    waltz(b, t, w("under"), [1, 2], 0.36, 0.22, 0.24, "pluck")
    plucks(b, before(theme(t, [1, 2, 3]), w("under")), 0.34)
    cut(b, w("under") - 0.02)
    roll(b, w("under") + 0.1, tg - 0.03, 0.05, 0.3)
    cut(b, tg)
    stab(b, tg, [50, 57, 62, 66, 74], 0.4)
    waltz(b, t2, e, [7, 8], 0.46, 0.34, 0.34)
    melody(b, "fife", before(theme(t2, [7, 8]), e), 0.38, 0, "fife", 0.1)
    sparkle(b, w("beachballs") - 0.04)
    cut(b, e)
    cue(t, "pool: pluck waltz, it holds its breath under water, a bright chord on 'go'; the band for forty-two beach balls")

    # climb: up a key
    t, tt_, e = A(13), w("thenten") - 0.06, Z(13)
    waltz(b, t, tt_, [1, 2], 0.42, 0.3, 0.3)
    horn(b, before(theme(t, [1, 2]), tt_), 0.36, -12)
    cut(b, tt_)
    pads(b, tt_, ["Bb", "D"], (e - tt_) / 2, 0.3, 0.2)
    run_up(b, tt_, e - 0.1, 70, 9, 0.22, "glock")
    cut(b, e)
    cue(t, "climb: horn waltz, then an open B flat to D as he comes out above the clouds")

    # cold, pilots, jet
    t, t2, t3, e = A(14), A(15), w("aman") - 0.05, Z(16)
    for k in range(int((t2 - t) / (Q / 2))):
        b.add("glock", I.glock(F([86, 89, 88, 93][k % 4]), 0.14, _r()), t + k * Q / 2, 0.3 * np.sin(k))
    pads(b, t, ["Dm"], t2 - t, 0.2, 0.3)
    cut(b, t2 - 0.04)
    ostinato(b, t2, t3 - 0.1, [50, 57, 62], 0.3, Q)
    cut(b, t3)
    stab(b, w("chair4") - 0.04, [50, 57, 62, 66], 0.36)
    cut(b, e)
    cue(t, "cold: a shivering glock over D minor; a stiff pluck for the pilots, a pause for 'a man in a', a chord on 'chair'")

    # only one way down
    t, ti, e = A(17), w("balloons2") - 0.05, Z(17)
    pads(b, t, ["Gm", "Dm"], (ti - t) / 2, 0.24, 0.4)
    b.add("tuba", I.brass(F(38), 0.7, 0.3, _r(), "tuba", scoop=-30, fall=3.0), w("down") - 0.03, -0.1)
    cut(b, ti)
    sparkle(b, ti, (81, 85, 88, 93), 0.34)
    pads(b, ti, ["A7"], e - ti, 0.24, 0.1)
    cut(b, e)
    cue(t, "down: minor pads, a sagging tuba on 'down', an idea on 'balloons'")

    # the pellet gun: tiptoe, stops for each pop; the tune when it works; silence for the dropped gun
    t, e1, t2, td, e = A(18), w("carefully") + fr(6), A(19), w("dropped") - 0.05, Z(19)
    ostinato(b, t, e1 - 0.05, [50, 57, 53, 57, 50, 56], 0.32, Q)
    cut(b, e1)
    ostinato(b, e1 + 0.45, w("popping") - 0.1, [62, 65, 69], 0.26, Q)
    cut(b, w("popping") - 0.06)
    waltz(b, t2, td, [1, 2], 0.42, 0.3, 0.3)
    melody(b, "fife", before(theme(t2, [1, 2]), td), 0.36, 0, "fife", 0.1)
    cut(b, td)
    stab(b, w("gun2") - 0.02, [38, 50, 53, 56], 0.3, fall=3.0)
    cut(b, e)
    cue(t, "gun: tiptoe pluck with holes for the pops, the waltz on 'it worked', dead stop on 'dropped'")

    # sinking: the tune slow and low
    t, e = A(20), Z(20)
    pads(b, t, ["D", "G", "Em", "A7"], (e - t) / 4, 0.24, 0.5)
    horn(b, before(theme(t, [1, 2, 3, 4], stretch=1.25), e), 0.32, -12, 0.0, "soft")
    cut(b, e)
    cue(t, "sink: the tune slow on soft horn")

    # wires and the dark room
    t, tz, t2, td, e = A(21), w("power") - 0.07, A(22), w("dark") - 0.07, Z(22)
    roll(b, t, tz - 0.03, 0.06, 0.34)
    cut(b, tz)
    stab(b, tz + 0.02, [38, 44, 50, 56], 0.36)
    cut(b, t2 - 0.06)
    waltz(b, t2, td, [1, 2], 0.3, 0.2, 0.2, "pluck")
    cut(b, td)
    cue(t, "wires: a snare tremble into the sparks; a parlour waltz that dies when the lights go out")

    # police
    t, tp, e = A(23), w("thepolice") - 0.06, Z(23)
    plucks(b, before(theme(t, [5, 6, 7, 8]), tp), 0.36)
    waltz(b, t, tp, [5, 6, 7, 8], 0.32, 0.2, 0.2, "pluck")
    cut(b, tp)
    for k, m in enumerate((38, 37, 38)):
        b.add("tuba", I.brass(F(m), 0.24, 0.32, _r(), "tuba", scoop=-16), w("waiting") - 0.04 + k * Q, -0.1)
    cut(b, e)
    cue(t, "police: the tune on pluck, silence, three low tuba steps on 'waiting'")

    # the law: a pompous tuba; the fine
    t, t2, t3, e = A(24), w("theyjust") - 0.05, A(25), Z(25)
    horn(b, before(theme(t, [1, 2, 3, 4], stretch=1.1), t2), 0.32, -24)
    waltz(b, t, t2, [1, 2, 3, 4], 0.34, 0.18, 0.0)
    cut(b, t2)
    ostinato(b, t2, w("which") - 0.1, [50, 53, 57, 56, 53, 50], 0.28, Q * 0.75)
    cut(b, w("which") - 0.06)
    stab(b, w("fined") - 0.04, [38, 50, 53, 56], 0.34, fall=1.0)
    ostinato(b, w("fifteen"), e, [62, 66, 69], 0.28, Q)
    cut(b, e)
    cue(t, "law: the tune pompous and low, a puzzled pluck through the law books that stops on 'which', a stab on 'fined'")

    # museum and reporters
    t, t2, tq, e = A(26), A(27), w("he2") - 0.06, Z(27)
    pads(b, t, ["D", "A7"], (t2 - t) / 2, 0.26, 0.3)
    horn(b, before(theme(t, [5, 6, 7, 8]), t2), 0.38, -12)
    sparkle(b, w("smithsonian") - 0.04, (81, 86, 90, 93), 0.32)
    waltz(b, t2, tq, [1, 2], 0.36, 0.24, 0.24, "pluck")
    cut(b, tq)
    pads(b, tq + 0.1, ["G", "A7"], (e - tq) / 2, 0.2, 0.4)
    cut(b, w("around") + 0.1)
    cue(t, "museum: noble horn, glock on 'Smithsonian'; a light waltz for the reporters, pads under his answer, silence after 'around'")

    # ending: the waltz home
    t, tx, d = A(28), w("exactly") - 0.08, w("flew2") + 0.34
    melody(b, "vibes", before(theme(t, [1, 2, 3, 4]), tx), 0.3, 0, "vibes")
    waltz(b, t, tx, [1, 2, 3, 4], 0.36, 0.24, 0.24, "pluck")
    cut(b, tx)
    waltz(b, tx, d + 0.1, [7, 8], 0.46, 0.34, 0.34)
    melody(b, "fife", before(theme(tx, [7]), d - 0.05), 0.4, 0, "fife", 0.1)
    cut(b, d + 0.3)
    for m in (50, 57, 62, 66):
        b.add("pluck", I.pluck(F(m), 0.46, _r(), dur=1.0), d + 0.36, 0.0)
    b.add("tuba", I.brass(F(38), 0.4, 0.42, _r(), "tuba", scoop=-16), d + 0.36, -0.1)
    sparkle(b, d + 0.4, (86, 90, 93))
    cue(t, "ending: vibes, then the full waltz as the picture opens, a warm D major button after 'flew'")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
