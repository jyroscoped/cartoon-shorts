# Original score for "The Dog Behind Velcro" (velcro), composed and synthesized here: our own 8-bar mountain waltz in
# G major (a tune whose notes keep catching on the one above) for plucked strings, fife, soft horn, vibes, glock and
# tuba at 168 bpm. It stops for each sticking and each snip, thins out on the moon and ends on a button.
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
M.Q = Q = 60 / 168          # quarter note (s): a quick waltz
BAR = 3 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), G major: each phrase hooks onto the note above and lets go
THEME = [
    (1, 0, 1, 74), (1, 1, 1, 79), (1, 2, .5, 81), (1, 2.5, .5, 79), (2, 0, 2, 83), (2, 2, 1, 79),
    (3, 0, 1, 72), (3, 1, 1, 78), (3, 2, .5, 79), (3, 2.5, .5, 78), (4, 0, 2, 81), (4, 2, 1, 74),
    (5, 0, 1, 76), (5, 1, 1, 79), (5, 2, .5, 84), (5, 2.5, .5, 83), (6, 0, 1, 83), (6, 1, 1, 79), (6, 2, 1, 74),
    (7, 0, 1, 81), (7, 1, .5, 79), (7, 1.5, .5, 78), (7, 2, 1, 72), (8, 0, 2, 79), (8, 2, 1, 74),
]
CHB = {1: "G", 2: "G", 3: "D7", 4: "D7", 5: "C", 6: "G", 7: "D7", 8: "G"}
CW = {"G": dict(oom=43, pah=[59, 62, 67]), "D7": dict(oom=38, pah=[60, 62, 66]), "C": dict(oom=36, pah=[60, 64, 67])}
FC = {"G": [43, 55, 59, 62], "D7": [38, 54, 60, 62], "C": [48, 55, 60, 64], "Em": [40, 55, 59, 64], "Am": [45, 57, 60, 64], "Eb": [51, 58, 63, 67], "Cm": [48, 55, 60, 63], "Gm": [43, 55, 58, 62]}
G1, G5 = [43, 55, 59, 62, 67], [55, 59, 62, 67]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("walk", T.FLASH, S(3)[1]), ("burr", S(4)[0], S(5)[1]), ("scope", S(6)[0], S(8)[1]), ("lyon", S(9)[0], S(10)[1]), ("strips", S(11)[0], S(13)[1]),
    ("nylon", S(14)[0], S(16)[1]), ("noh", S(17)[0], S(18)[1]), ("snip", *S(19)), ("tug", S(20)[0], S(21)[1]), ("peel", S(22)[0], S(23)[1]), ("years", S(24)[0], S(25)[1]), ("moon", S(26)[0], S(27)[1]), ("ending", S(28)[0], T.DUR),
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


def sparkle(b, t, notes=(84, 89, 93), vel=0.3, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


def waltz(b, t0, t1, bars=ALL, vel=0.4, pah=0.28, low="tuba", br=0.2):
    """oom-pah-pah under the theme's chords from t0 until t1 (a bar more is allowed; the caller cuts)"""
    k = 0
    while t0 + k * BAR < t1 - 0.05:
        c, t = CW[CHB[bars[k % len(bars)]]], t0 + k * BAR
        if low == "tuba":
            b.add("tuba", I.brass(F(c["oom"]), 0.26, vel, _r(), "tuba"), t, -0.1)
        else:
            b.add("pluck", I.pluck(F(c["oom"] + 12), vel, _r(), dur=0.6), t, -0.1)
        for h in (1, 2):
            for j, mm in enumerate(c["pah"]):
                b.add("pluck", I.pluck(F(mm), pah * (1 if h == 1 else 0.85), _r(), dur=0.3), t + h * Q + 0.006 * j, 0.32 - 0.12 * j)
            if br:
                b.add("snare", I.brush(br, _r()), t + h * Q, 0.05)
        k += 1
    return t0 + k * BAR


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def run_up(b, t0, t1, lo=67, n=16, vel=0.28, kind="pluck"):
    """a G major scale climbing from t0 to t1"""
    sc = [0, 2, 4, 5, 7, 9, 11]
    for k in range(n):
        m, t = lo + 12 * (k // 7) + sc[k % 7], t0 + (t1 - t0) * k / n
        b.add(kind, I.pluck(F(m), vel, _r(), dur=0.35) if kind == "pluck" else I.glock(F(m), vel, _r()), t, 0.4 * np.sin(k * 0.7))


def build():
    b = Band()
    for name, send in [("horn", 0.24), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3)]:
        b.track(name, send)
    w = lambda k: fr(W[k]) - 0.05
    cue = lambda t, d: b.cues.append((t, d))
    A, Z = (lambda i: S(i)[0] + 0.04), (lambda i: S(i)[1] - 0.05)
    tune = lambda bars, t, e, **k: before(theme(t, bars, **k), e)

    def part(t, e, bars, lead="vibes", vel=0.34, tr=0, **kw):
        waltz(b, t, e, bars, **kw)
        if lead == "pluck":
            plucks(b, tune(bars, t, e - 0.08), vel, tr=tr)
        elif lead == "horn":
            horn(b, tune(bars, t, e - 0.08), vel, tr - 12, 0.0, "soft")
        elif lead:
            melody(b, lead, tune(bars, t, e - 0.08), vel, tr, lead, 0.1)
        cut(b, e)

    def hit(t, notes=G5, vel=0.36, gl=False):
        stab(b, t, notes, vel)
        if gl:
            sparkle(b, t + 0.04, (86, 91, 95))

    # hook
    ts, e = w("stuck"), T.FLASH - 0.03
    part(0.0, ts, [1, 2], "fife", 0.4)
    hit(ts, [43, 55, 58, 61, 67], 0.42)
    b.add("tuba", I.brass(F(38), 0.4, 0.36, _r(), "tuba", scoop=-16, fall=3.0), w("dog"), -0.1)
    cut(b, e)
    cue(0.0, "hook: the waltz on fife, a sticky chord on 'stuck', a sagging tuba on 'dog'")
    # walk
    t, tm, t3, e = T.FLASH + 0.05, w("mountains"), A(3), Z(3)
    part(t, tm, ALL, "horn", 0.36)
    pads(b, tm, ["C"], t3 - tm, 0.34, 0.1)
    b.add("cymbal", I.cymbal(0.2, _r()), tm)
    cut(b, t3 - 0.05)
    part(t3, w("burrs"), [5, 6, 7, 8], "fife", 0.36)
    hit(w("burrs"), [43, 55, 58, 61, 67], 0.36)
    cut(b, e)
    cue(t, "walk: a soft horn strolls, a wide chord for the mountains; fife for the happy dog, the sticky chord on 'burrs'")
    # burr, grumble
    t, td, tl, t5, e = A(4), w("dont"), w("letgo") + 0.1, A(5), Z(5)
    ostinato(b, t, td, [55, 62, 58, 62], 0.28, Q)
    roll(b, td, tl - 0.02, 0.05, 0.28)
    cut(b, tl)
    b.add("tuba", I.brass(F(43), 0.4, 0.36, _r(), "tuba", scoop=-30), tl, -0.1)
    cut(b, t5 - 0.05)
    part(t5, w("grumble"), [3, 4], None)
    for k, mm in enumerate((45, 44, 43)):
        b.add("tuba", I.brass(F(mm), 0.2, 0.36, _r(), "tuba", scoop=-16), w("grumble") + 0.17 * k, -0.1)
    cut(b, e)
    cue(t, "burr: tiptoe plucks, a drum pull that snaps back; three grumbling tuba notes")
    # scope, micro, wonder
    t, t7, tg, t8, tp, e = A(6), A(7), w("grabbed"), A(8), w("purpose"), Z(8)
    ostinato(b, t, t7 - 0.05, [67, 71, 74, 71, 66, 72], 0.26, Q)
    pads(b, t7, ["Em", "C", "Am"], (tg - t7) / 3, 0.28, 0.4)
    for k in range(int((tg - t7) / Q)):
        b.add("glock", I.glock(F([79, 83, 86, 91, 88, 86][k % 6]), 0.18, _r()), t7 + k * Q, 0.3 * np.sin(k))
    cut(b, tg)
    hit(tg, [43, 55, 59, 62, 67], 0.36)
    pads(b, tg + 0.2, ["G"], t8 - tg - 0.3, 0.24, 0.2)
    cut(b, t8 - 0.05)
    melody(b, "vibes", tune([1, 2, 3], t8, tp), 0.32, 0, "vibes")
    pads(b, t8, ["C"], tp - t8, 0.2, 0.3)
    cut(b, tp)
    hit(tp, G5, 0.34, True)
    cut(b, e)
    cue(t, "scope: plucks turning like a knob, pads and glock among the hooks, a chord when they grab; vibes think, a chord on 'purpose'")
    # lyon, laughs
    t, t10, tr, e = A(9), w("hardly"), w("seriously"), Z(10)
    part(t, t10, ALL, "fife", 0.36)
    waltz(b, t10, tr, [3, 4], 0.4, 0.3)
    horn(b, [(t10 + 0.18 * k, 0.12, 67 - (k % 2)) for k in range(int((tr - t10) / 0.18))], 0.3, -12)
    cut(b, tr)
    for k, mm in enumerate((62, 61, 60)):
        b.add("horn", I.brass(F(mm - 12), 0.2, 0.32, _r(), "horn", scoop=-10, fall=1.2), tr + 0.18 * k, 0.0)
    cut(b, e)
    cue(t, "lyon: the fife waltz; laughing horns, then a small sad slide on 'seriously'")
    # weaver, pair, worn
    t, tt_, t12, ts, t13, to, e = A(11), w("two"), A(12), w("stuck2"), A(13), w("out"), Z(13)
    part(t, tt_, [5], "pluck", 0.36)
    hit(tt_, G5, 0.32, True)
    cut(b, t12 - 0.05)
    plucks(b, tune([1, 2], t12, ts - 0.1), 0.36)
    cut(b, ts)
    hit(ts, G1, 0.42)
    cut(b, t13 - 0.05)
    for k in range(6):
        b.add("vibes", I.vibes(F(79 - 2 * k - (k % 2)), 0.28, _r()), t13 + k * (to - t13) / 6, 0.1)
    cut(b, to)
    b.add("tuba", I.brass(F(38), 0.45, 0.36, _r(), "tuba", scoop=-16, fall=4.0), to, -0.1)
    cut(b, e)
    cue(t, "strips: plucks, a bright chord for two strips, a full one on 'stuck'; vibes unravel, tuba falls on 'out'")
    # nylon, lamp, perfect
    t, tn, t15, ts, th, t16, tp, e = A(14), w("nylon"), A(15), w("set"), w("indestr"), A(16), w("perfect"), Z(16)
    ostinato(b, t, tn, [62, 66, 69, 72], 0.28, Q / 2)
    cut(b, tn)
    hit(tn, [54, 60, 62, 69], 0.32, True)
    cut(b, t15 - 0.05)
    pads(b, t15, ["Am"], ts - t15, 0.28, 0.3)
    cut(b, ts)
    run_up(b, ts - 0.1, th, 67, 12, 0.32)
    cut(b, th)
    for d, v in ((0.0, 0.42), (0.47, 0.36)):
        stab(b, th + d, G1, v)
    cut(b, t16 - 0.05)
    waltz(b, t16, tp, [7])
    cut(b, tp)
    hit(tp, G1, 0.42, True)
    cut(b, e)
    cue(t, "nylon: rising plucks to a bright chord; warm pads under the lamp, a scale as the loops stand up, two hammer chords; the big chord on 'perfect'")
    # no hooks, scissors
    t, ta, t18, tc, e = A(17), w("also"), A(18), w("scissors"), Z(18)
    pads(b, t, ["Cm"], ta - t, 0.26, 0.15)
    for k, mm in enumerate((67, 63, 60, 55)):
        b.add("vibes", I.vibes(F(mm), 0.3, _r()), ta + 0.12 * k, 0.1)
    cut(b, t18 - 0.05)
    roll(b, t18, tc - 0.02, 0.05, 0.28)
    cut(b, tc)
    hit(tc, G1, 0.42, True)
    cut(b, e)
    cue(t, "no hooks: a minor pad and vibes sliding off; a snare roll to the scissors")
    # snip
    t, tt_, th, e = A(19), fr(W["top"] + 5) - 0.03, w("hook"), Z(19)
    ostinato(b, t, tt_ - 0.15, [67, 74, 71, 74, 72, 74], 0.28, Q / 2)
    cut(b, tt_ - 0.1)
    pads(b, tt_ + 0.05, ["D7"], th - tt_ - 0.05, 0.28, 0.1)
    hit(th, G1, 0.38, True)
    cut(b, e)
    cue(t, "snip: ticking plucks, silence for the cut, a chord on 'hook'")
    # weak, tug
    t, tw, t21, tc, te, e = A(20), w("weak"), A(21), w("crowd") - 0.1, w("tug"), Z(21)
    plucks(b, tune([1, 2], t, tw - 0.05, stretch=1.2), 0.3)
    cut(b, tw)
    b.add("pluck", I.pluck(F(86), 0.36, _r(), dur=0.6), tw, 0.2)
    cut(b, t21 - 0.05)
    pads(b, t21, ["G", "C"], (tc - t21) / 2, 0.34, 0.1)
    roll(b, t21, tc, 0.05, 0.2)
    cut(b, tc)
    for k in range(int((e - tc) / (2 * Q)) + 1):
        for mm in G1:
            b.add("stab", I.brass(F(mm + (2 if k % 2 else 0)), 0.3, 0.32, _r(), "stab", scoop=-20), tc + 2 * Q * k, 0.0)
        drum(b, tc + 2 * Q * k, 43, 0.5)
    cut(b, e)
    cue(t, "tug: one thin pluck line that pings off; wide pads for hundreds, heaving chords and drums for the tug of war")
    # peel, wall
    t, tr, t23, tt_, to, e = A(22), w("onerow") - 0.25, A(23), w("toddler"), w("open"), Z(23)
    plucks(b, tune([5, 6], t, tr), 0.34)
    cut(b, tr)
    for k in range(int((Z(22) - tr) / 0.3)):
        b.add("vibes", I.vibes(F([79, 78, 76, 74, 72, 71, 69][k % 7]), 0.3, _r()), tr + 0.3 * k, 0.2)
    cut(b, t23 - 0.05)
    part(t23, tt_, [1, 2], "horn", 0.34)
    b.add("musicbox", I.musicbox(F(86), 0.3, _r()), tt_, 0.2)
    for k, mm in enumerate((83, 86, 91)):
        b.add("musicbox", I.musicbox(F(mm), 0.3, _r()), tt_ + 0.2 * (k + 1), 0.2)
    cut(b, to)
    for k, mm in enumerate((62, 59, 55, 50)):
        b.add("vibes", I.vibes(F(mm), 0.3, _r()), to + 0.1 + 0.09 * k, 0.0)
    cut(b, e)
    cue(t, "peel: plucks, then one vibes note per row; a proud horn on the wall, a music box for the toddler, a tumble")
    # years, words
    t, tr, tv, t25, th, e = A(24), w("right"), w("velcro"), A(25), w("hook2"), Z(25)
    melody(b, "vibes", tune([5, 6, 7], t, tr - 0.05), 0.3, 0, "vibes")
    pads(b, t, ["Em", "Am"], (tr - t) / 2, 0.24, 0.4)
    cut(b, tr)
    part(tr, tv, [1], "fife", 0.34)
    hit(tv, G1, 0.4, True)
    cut(b, t25 - 0.05)
    pads(b, t25, ["C", "D7"], (th - t25) / 2, 0.28, 0.2)
    cut(b, th)
    hit(th, G5, 0.34, True)
    cut(b, e)
    cue(t, "years: slow vibes and pads, the fife when it works, a full chord on 'Velcro', a small one on 'hook'")
    # moon, nasa
    t, tm, t27, tn, e = A(26), w("moon"), A(27), w("nasa"), Z(27)
    run_up(b, t, tm, 67, 8, 0.28, "glock")
    pads(b, tm, ["Eb"], t27 - tm, 0.34, 0.1)
    cut(b, t27 - 0.05)
    part(t27, tn, ALL, "fife", 0.38)
    stab(b, tn, [51, 55, 58, 63], 0.32, fall=2.0)
    cut(b, e)
    cue(t, "moon: a glock climb and a floating chord; the crowd's waltz, a crooked falling chord on 'NASA'")
    # ending
    t, tg, t29, tx, d = A(28), w("dog3"), A(29), w("off2") - 0.02, fr(W["off2"] + 5)
    pads(b, t, ["G", "C"], (tg - t) / 2, 0.28, 0.4)
    horn(b, tune([1, 2], t, tg, stretch=1.1), 0.34, -12, 0.0, "soft")
    cut(b, tg)
    hit(tg, G1, 0.4, True)
    cut(b, t29 - 0.05)
    part(t29, tx, [5, 6, 7], "pluck", 0.34)
    for mm in (43, 55, 58, 61, 67):
        b.add("stab", I.brass(F(mm), 0.3, 0.4, _r(), "stab", scoop=-6), d, 0.0)
    b.add("tuba", I.brass(F(38), 0.16, 0.4, _r(), "tuba", scoop=-10), d + 0.42, -0.1)
    b.add("tuba", I.brass(F(43), 0.4, 0.44, _r(), "tuba", scoop=-16), d + 0.42 + Q, -0.1)
    stab(b, d + 0.42 + Q, G5, 0.4)
    sparkle(b, d + 0.44 + Q, (86, 91, 95))
    cue(t, "ending: a noble horn for the dog, plucks for the scratching, the sticky chord on the nose, then the button")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
