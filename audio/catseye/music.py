# Original score for "The Cat That Lit Up the Road" (catseye), composed and synthesized here: our own 8-bar cat walk in E minor,
# 4/4 at 116 bpm: a chromatic look over the shoulder (B - B flat - B) and a slow step down. It opens into G major whenever the
# light comes back, and the cat has the last word.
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
M.Q = Q = 60 / 116          # quarter note (s): an unhurried cat in four
BAR = 4 * Q
M.TARGET.update({"horn": -1.5, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.5})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.melody

# our theme: (bar, beat, length in quarters, midi), E minor
THEME = [
    (1, 0, 1, 71), (1, 1, .66, 70), (1, 1.66, .34, 71), (1, 2, 1.4, 67), (1, 3.66, .34, 66), (2, 0, .66, 64), (2, 1, .66, 66), (2, 1.66, .34, 67), (2, 2, 1.5, 64),
    (3, 0, 1, 72), (3, 1, .66, 71), (3, 1.66, .34, 72), (3, 2, 1.4, 69), (3, 3.66, .34, 67), (4, 0, .66, 66), (4, 1, .66, 69), (4, 1.66, .34, 70), (4, 2, 1.5, 71),
    (5, 0, 1, 74), (5, 1, .66, 73), (5, 1.66, .34, 74), (5, 2, 1, 71), (5, 3, .66, 67), (6, 0, 1, 76), (6, 1, .66, 75), (6, 1.66, .34, 76), (6, 2, 1, 72), (6, 3, .66, 67),
    (7, 0, .66, 69), (7, 1, .66, 71), (7, 2, .66, 75), (7, 3, .66, 78), (8, 0, .66, 76), (8, 1, .66, 71), (8, 2, 1.5, 64),
]
CHB = {1: "Em", 2: "Em", 3: "Am", 4: "B7", 5: "G", 6: "C", 7: "B7", 8: "Em"}
CW = {"Em": dict(walk=[40, 43, 47, 46], pah=[55, 59, 64]), "Am": dict(walk=[45, 48, 52, 48], pah=[57, 60, 64]), "B7": dict(walk=[47, 51, 54, 51], pah=[57, 63, 66]),
      "G": dict(walk=[43, 47, 50, 47], pah=[55, 59, 62]), "C": dict(walk=[48, 52, 55, 52], pah=[55, 60, 64]), "D": dict(walk=[38, 42, 45, 42], pah=[57, 62, 66])}
MAJ = {1: "G", 2: "G", 3: "C", 4: "D", 5: "G", 6: "C", 7: "D", 8: "G"}
FC = {"Em": [40, 55, 59, 64], "Am": [45, 57, 60, 64], "B7": [47, 57, 63, 66], "G": [43, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em9": [40, 55, 59, 66], "Cm": [48, 55, 60, 63]}
G1, G5, BAD = [43, 50, 59, 62, 67], [59, 62, 67, 71], [40, 53, 58, 59, 64]
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("road", T.FLASH, S(3)[1]), ("rails", S(4)[0], S(5)[1]), ("eyes", S(6)[0], S(7)[1]), ("shop", S(8)[0], S(9)[1]), ("test", S(10)[0], S(12)[1]),
    ("mud", S(13)[0], S(15)[1]), ("mirror", *S(16)), ("ball", *S(17)), ("bead", S(18)[0], S(19)[1]), ("stall", *S(20)), ("war", *S(21)), ("boom", *S(22)),
    ("rich", S(23)[0], S(24)[1]), ("nothing", *S(25)), ("joke", S(26)[0], S(28)[1]), ("ending", S(29)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = [(t0 + (bars.index(b) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose) for (b, beat, d, m) in THEME if b in bars]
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


def ride(b, t0, t1, bars=ALL, vel=0.4, pah=0.22, low="pluck", br=0.15, stretch=1.0, major=False):
    """a walking bass, brushes with a swung skip, soft chords on two and four, until t1 (the caller cuts)"""
    k, q = 0, Q * stretch
    while t0 + k * 4 * q < t1 - 0.05:
        c, t = CW[(MAJ if major else CHB)[bars[k % len(bars)]]], t0 + k * 4 * q
        for h in range(4):
            x, mm = t + h * q, c["walk"][h]
            if low == "tuba":
                b.add("tuba", I.brass(F(mm), 0.26, vel, _r(), "tuba"), x, -0.1)
            else:
                b.add("pluck", I.pluck(F(mm + 12), vel, _r(), dur=0.5), x, -0.1)
            if br:
                b.add("snare", I.brush(br * (1.15 if h % 2 else 0.8), _r()), x, 0.05)
                if h % 2:
                    b.add("snare", I.brush(br * 0.6, _r()), x + 0.66 * q, 0.05)
            if h % 2:
                for j, n in enumerate(c["pah"]):
                    b.add("vibes" if low == "tuba" else "pluck", (I.vibes(F(n), pah * 0.7, _r()) if low == "tuba" else I.pluck(F(n), pah, _r(), dur=0.3)), x + 0.012 * j, 0.3 - 0.15 * j)
        k += 1
    return t0 + k * 4 * q


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def run_up(b, t0, t1, lo=60, n=16, vel=0.28, kind="pluck"):
    """a D scale climbing from t0 to t1"""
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

    def part(t, e, bars, lead="vibes", vel=0.34, tr=0, stretch=1.0, **kw):
        ride(b, t, e, bars, stretch=stretch, **kw)
        ev = tune(bars, t, e - 0.08, stretch=stretch)
        if lead == "pluck":
            plucks(b, ev, vel, tr=tr)
        elif lead == "horn":
            horn(b, ev, vel, tr - 12, 0.0, "soft")
        elif lead:
            melody(b, lead, ev, vel, tr, lead, 0.1)
        cut(b, e)

    def hit(t, notes=G5, vel=0.36, gl=False):
        stab(b, t, notes, vel)
        if gl:
            sparkle(b, t + 0.04, (84, 88, 91))

    def droop(t, notes, gap=0.17, vel=0.34):
        for k, mm in enumerate(notes):
            b.add("tuba", I.brass(F(mm), gap * 1.1, vel, _r(), "tuba", scoop=-16), t + gap * k, -0.1)

    def tiptoe(t, e, pat=(50, 53, 57, 56), vel=0.28, step=None):
        ostinato(b, t, e, pat, vel, step or Q / 2, 0.3)
        cut(b, e)

    def rise(t, e, notes, kind="vibes", vel=0.28):
        for k, mm in enumerate(notes):
            x = t + (e - t) * k / len(notes)
            b.add("glock" if kind == "glock" else "vibes", (I.glock if kind == "glock" else I.vibes)(F(mm), vel, _r()), x, 0.4 * np.sin(k * 0.9))

    def walk(t, notes, gap, vel=0.34, oct_=0):
        for k, mm in enumerate(notes):
            b.add("tuba", I.brass(F(mm + oct_), gap * 0.8, vel, _r(), "tuba", scoop=-12), t + gap * k, -0.1)

    # hook: two eyes, then the road
    tc, tl, e = w("cat"), fr(T.C1), T.FLASH - 0.03
    plucks(b, [(0.02, .3, 64), (0.2, .3, 66)], 0.36)
    hit(tc, [52, 59, 64, 70], 0.34, True)
    cut(b, tl - 0.02)
    stab(b, tl, G1, 0.44)
    drum(b, tl, 43, 0.6)
    b.add("cymbal", I.cymbal(0.34, _r()), tl)
    rise(tl + 0.05, e, (67, 71, 74, 79, 83, 86, 91), "glock", 0.28)
    cut(b, e)
    cue(0.0, "hook: two plucks and a sour chord for the stare, then G major runs up the road with the studs")
    # the drive home, the rails
    t, tp, td, t3, ts, e = T.FLASH + 0.05, w("percy"), w("drop"), A(3), w("shine"), Z(3)
    part(t, td, [1, 2, 3], "vibes", 0.34)
    hit(td, BAD, 0.34)
    droop(td + 0.25, (47, 46, 45, 40), 0.13)
    cut(b, t3 - 0.04)
    part(t3, ts, [5], "pluck", 0.38, major=True)
    hit(ts, G5, 0.36, True)
    ride(b, ts + Q, e, [6, 7], major=True)
    cut(b, e)
    cue(t, "road: the cat walk theme for the drive, a slide at the drop, G major when the rails shine")
    # the rails go
    t, tt, t5, th, e = A(4), w("takes"), A(5), w("hope"), Z(5)
    ride(b, t, tt, [3], low="tuba")
    cut(b, tt)
    hit(tt, [45, 57, 60, 63], 0.38)
    walk(tt + 0.3, (45, 47, 48, 45), 0.22)
    cut(b, t5 - 0.04)
    tiptoe(t5, th, (52, 55, 59, 58), 0.3)
    hit(th, BAD, 0.28)
    cut(b, e)
    cue(t, "rails: heavy steps for the workmen, tiptoeing when the light has gone")
    # two eyes; the cat; the drop
    t, tw, t7, tc, td, e = A(6), w("two"), A(7), w("cat2"), w("drop2"), Z(7)
    pads(b, t, ["Em"], tw - t, 0.3, 0.3)
    roll(b, t + 0.3, tw, 0.04, 0.28)
    cut(b, tw)
    stab(b, tw, [40, 52, 58, 59, 64], 0.44)
    b.add("vibes", I.vibes(F(83), 0.34, _r()), w("stared"), 0.2)
    cut(b, tc - 0.02)
    hit(tc, G5, 0.34, True)
    plucks(b, before(theme(tc + 0.3, [1]), td - 0.05), 0.38)
    cut(b, td)
    stab(b, td, BAD, 0.36, fall=4.0)
    cut(b, e)
    cue(t, "eyes: a held breath, a hard chord for two lights, and the cat's tune as soon as we see it is a cat")
    # the workshop
    t, tb, te, t9, tg, tm, tr_, e = A(8), w("built"), w("eyes"), A(9), w("beads"), w("mirror"), w("rubber"), Z(9)
    part(t, te, [5, 6], "pluck", 0.36, major=True)
    hit(te, [59, 62, 67], 0.34)
    cut(b, t9 - 0.04)
    ostinato(b, t9, tr_, [55, 62, 59, 62], 0.28, Q / 2)
    for x, n in ((tg, [67, 71]), (tm, [69, 74]), (tr_, [55, 59, 62, 67])):
        hit(x, n, 0.32, x == tr_)
    cut(b, e)
    cue(t, "shop: a busy major tune, one chord for each part")
    # dug up at night, the test, twins
    t, ta, tp, t11, tr_, t12, tc, e = A(10), w("asking"), w("planted"), A(11), w("road2"), A(12), w("cat3"), Z(12)
    tiptoe(t, ta, (52, 53, 52, 51), 0.32)
    cut(b, ta)
    b.add("musicbox", I.musicbox(F(83), 0.28, _r()), ta + 0.1, 0.2)
    hit(tp, [52, 59, 64, 67], 0.34)
    cut(b, t11 - 0.04)
    ride(b, t11, tr_ - 0.1, [7])
    roll(b, t11, tr_, 0.04, 0.26)
    cut(b, tr_)
    stab(b, tr_, G1, 0.44)
    drum(b, tr_, 43, 0.6)
    sparkle(b, tr_ + 0.05, (83, 86, 91, 95), 0.3)
    cut(b, t12 - 0.04)
    horn(b, before([(t12, .9 * Q, 74), (t12 + Q, .6 * Q, 73), (t12 + 1.66 * Q, .3 * Q, 74), (tc, 1.3 * Q, 79)], e), 0.38, 0, 0.0, "soft")
    pads(b, t12, ["G"], e - t12, 0.3, 0.1)
    cut(b, e)
    cue(t, "test: burglar's tiptoe, a drum roll, and the hook's G major chord when the road stares back")
    # mud, the eyelid, the tyre
    t, tf, tb, t14, tl, t15, ts, tw, tg, e = A(13), w("filthy"), w("blind"), A(14), w("eyelid"), A(15), w("squeezes"), w("wipes"), w("glass"), Z(15)
    part(t, tf, [3], "fife", 0.34, low="tuba")
    stab(b, tf, BAD, 0.36)
    droop(tf + 0.35, (47, 46, 45, 43), 0.24)
    cut(b, t14 - 0.04)
    part(t14, tl, [5], "pluck", 0.36, major=True)
    for x in (w("gave"), tl):
        b.add("vibes", I.vibes(F(74), 0.3, _r()), x + 0.1, 0.2)
        b.add("vibes", I.vibes(F(67), 0.3, _r()), x + 0.24, -0.2)
    cut(b, t15 - 0.04)
    walk(t15, (43, 45, 47, 48, 50), (ts - t15) / 5)
    cut(b, ts)
    stab(b, ts, [43, 55, 59, 62], 0.36)
    rise(ts + 0.5, tg, (67, 69, 71, 74, 76, 79), "vibes", 0.28)
    hit(tg, G5, 0.36, True)
    cut(b, e)
    cue(t, "mud: a cheerful wheel and a dirty chord, two blinks on the vibes, the tuba rolls over and the glass comes up clean")
    # the mirror
    t, tt, e = A(16), w("throws"), Z(16)
    ostinato(b, t, tt, [55, 59, 62, 59], 0.28, Q / 2)
    rise(tt, e, (79, 76, 74, 71, 69, 67), "vibes", 0.26)
    cut(b, e)
    cue(t, "mirror: a small question; the answer walks off the other way")
    # the ball
    t, tb, tw, tk, e = A(17), w("bounces"), w("twice"), w("back"), Z(17)
    ride(b, t, tb, [5, 6], major=True, vel=0.34)
    cut(b, tb)
    hit(tb, [60, 64, 67], 0.34)
    hit(tw, [62, 66, 69], 0.34)
    rise(tw + 0.2, tk, (74, 76, 78, 81), "vibes", 0.26)
    hit(tk, G5, 0.36, True)
    cut(b, e)
    cue(t, "ball: one chord per bounce, and home")
    # the bead
    t, tl, t19, th, e = A(18), w("light"), A(19), w("home"), Z(19)
    pads(b, t, ["C", "D"], (t19 - t) / 2, 0.34, 0.15)
    rise(t, tl, (67, 72, 76, 79), "glock", 0.24)
    rise(tl, t19, (84, 79, 76, 74), "glock", 0.24)
    pads(b, t19, ["G"], e - t19, 0.38, 0.1)
    horn(b, before([(t19, .6 * Q, 71), (th, 1.2 * Q, 74), (w("car"), 1.4 * Q, 79)], e), 0.38, 0, 0.0, "soft")
    sparkle(b, th, (83, 86, 91), 0.28)
    cut(b, e)
    cue(t, "bead: bells go in and the same bells come back; a warm horn for 'home'")
    # nobody bought them
    t, tb, e = A(20), w("bought"), Z(20)
    part(t, tb, [1], "musicbox", 0.28, br=0)
    droop(tb, (47, 46, 45), 0.17)
    cut(b, e)
    cue(t, "stall: the tune, small and alone, and a shrug from the tuba")
    # the war: lamps
    t, tw, tl, td, e = A(21), w("war"), w("lamp"), w("dark"), Z(21)
    pads(b, t, ["Am", "Em", "Cm"], (e - t) / 3, 0.38, 0.3)
    drum(b, tw, 40, 0.5)
    for k, mm in enumerate((76, 74, 71, 69, 67, 64, 62)):
        b.add("vibes", I.vibes(F(mm), 0.3, _r()), fr(W["lamp"] - 12 + 5.3 * k), 0.4 * np.cos(k))
    cut(b, e)
    cue(t, "war: slow chords; the vibes lose one step with every lamp")
    # forty thousand a week
    t, tf, e = A(22), w("forty"), Z(22)
    run_up(b, t, tf, 55, 12, 0.3)
    cut(b, tf)
    hit(tf, G1, 0.4, True)
    ride(b, tf + Q, e, [5, 7], major=True, low="tuba", vel=0.38)
    cut(b, e)
    cue(t, "boom: a run up to forty thousand and the band marches")
    # rich
    t, tr_, tc, t24, tv, e = A(23), w("rolls"), fr(T.C23), A(24), w("televisions"), Z(24)
    roll(b, t, tr_, 0.04, 0.24)
    stab(b, tr_, G1, 0.38)
    horn(b, before([(tr_, .3 * Q, 74), (tr_ + .4 * Q, .3 * Q, 74), (tr_ + .8 * Q, Q, 79)], tc), 0.4)
    cut(b, tc - 0.02)
    part(tc, t24 - 0.05, [6, 7], "fife", 0.34, low="tuba", major=True)
    for k in range(4):
        stab(b, fr(W["four"] - 9 + 5 * k), [55 + [0, 4, 7, 12][k], 59 + [0, 3, 8, 12][k]], 0.3)
    part(tv + 0.3, e, [1, 2], "vibes", 0.3, major=True)
    cut(b, e)
    cue(t, "rich: a little fanfare for the car, a tumble of carpets, four chords for four televisions")
    # nothing for the cat
    t, tn, e = A(25), w("nothing"), Z(25)
    plucks(b, [(t, .5 * Q, 71), (t + .55 * Q, .3 * Q, 70)], 0.36)
    b.add("vibes", I.vibes(F(64), 0.32, _r()), tn, 0.1)
    b.add("vibes", I.vibes(F(60), 0.28, _r()), tn + 0.02, -0.1)
    cut(b, e)
    cue(t, "nothing: the cat's three notes, and no more")
    # the comedian; facing; the other way
    t, td, t27, tl, t28, tr_, e = A(26), w("dodd"), A(27), w("lucky"), A(28), w("round"), Z(28)
    part(t, td, [5], "fife", 0.34, low="tuba", major=True)
    hit(td, G5, 0.34)
    cut(b, t27 - 0.04)
    part(t27, t28 - 0.05, [1, 2], "pluck", 0.38)
    cut(b, t28 - 0.04)
    hit(w("other"), [52, 58, 64], 0.32)
    droop(tr_, (47, 46, 45), 0.15)
    cut(b, e)
    cue(t, "joke: a music hall vamp, the cat walk again, a stop when the cat turns round")
    # the sharpener
    t, ts = A(29), w("sharpener")
    tiptoe(t, ts, (52, 55, 59, 58), 0.3)
    cut(b, ts)
    hit(ts, G5, 0.38, True)
    x = ts + 0.75
    plucks(b, [(x, .5 * Q, 71), (x + .5 * Q, .3 * Q, 70), (x + .8 * Q, .3 * Q, 71)], 0.4)
    stab(b, x + 1.4 * Q, [43, 55, 62, 67], 0.36)
    b.add("tuba", I.brass(F(43), 0.25, 0.44, _r(), "tuba", scoop=-10), x + 1.4 * Q, -0.1)
    cue(t, "ending: the crank winds up to the punchline; the cat walk's three notes close in the major")
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
