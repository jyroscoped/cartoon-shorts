# Every sound effect + ambience bed of "The Guests Never Noticed" (Chicago, 1860: the row of shops and the hotel lifted
# on screw jacks) as a cue list timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared
# rules of audio/sfx.py (events placed SFX_DB = -6 dB under their naive level, beds not reduced). The muddy town, the
# lake, the jack ratchets and the groaning timbers, the foreman's whistle, the dining room and the sleeping car are
# synthesized here.


import os
import sys
import importlib.util
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, make_ir, convolve_st, momentary_max, integrated, colored, modal, smooth_noise, widen  # noqa: E402
import sfx_gen as G  # noqa: E402
import timeline as T  # noqa: E402

_spec = importlib.util.spec_from_file_location("sfx_base", os.path.join(os.path.dirname(HERE), "sfx.py"))
B = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(B)
Cue = B.Cue
N = ns(T.DUR)


def mx(*xs):
    """sum mono/stereo clips of different lengths (padded) into one stereo clip"""
    xs = [st(np.asarray(x, float)) if np.ndim(x) == 1 else np.asarray(x, float) for x in xs]
    out = np.zeros((2, max(x.shape[1] for x in xs)))
    for x in xs:
        out[:, :x.shape[1]] += x
    return out


def env_pts(dur, pts):
    """piecewise-linear envelope over `dur` s from [(t, v)]"""
    t = tt(dur)
    ts, vs = zip(*pts)
    return np.interp(t, ts, vs)


# ================================================================ small effects
def ting(r, f=2637.0, tau=0.5, vel=0.6):
    t = tt(tau * 3)
    y = modal(tau * 3, [(f, 1.0, tau), (f * 2.32, 0.35, tau * 0.45), (f * 4.25, 0.15, tau * 0.25)], r)
    y += hp(r.standard_normal(len(t)), 4000, 2) * np.exp(-t / 0.002) * 0.3
    return fades(y * vel / max(1e-9, np.abs(y).max()), 0.0003, 0.2)


def slide_down(r, dur=0.9, f0=700, f1=160):
    """sad descending slide whistle (less than half)"""
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.3 * np.sin(2 * np.pi * 6 * t))
    y += bp(r.standard_normal(len(t)), 600, 3000, 1) * 0.05
    return fades(y, 0.02, 0.15)

def crackle(r, dur, density=60.0, bright=3500.0):
    """a spray of short bright snaps"""
    out = np.zeros(ns(dur) + ns(0.05))
    n = int(dur * density)
    for _ in range(n):
        t0 = r.uniform(0, dur)
        L = ns(r.uniform(0.002, 0.012))
        c = hp(r.standard_normal(L), bright, 2) * np.exp(-np.arange(L) / (L / 3)) * r.uniform(0.3, 1.0)
        i = ns(t0); out[i:i + L] += c[: len(out) - i]
    return fades(out, 0.001, 0.05)


def chime(r, notes=(1568.0, 1976.0, 2349.0), gap=0.09):
    out = np.zeros(ns(gap * len(notes) + 1.6))
    for k, f in enumerate(notes):
        c = ting(r, f, 0.45, 0.6); i = ns(gap * k); out[i:i + len(c)] += c[: len(out) - i]
    return out


def study_bed(dur, r):
    """the study at night: quiet room, a slow clock, crickets outside"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 500, 2) * 0.2
    k = 0.3
    while k < dur:
        c = G.clink(r, 2600 if int(k) % 2 else 2200, 0.03, 0.6) * 0.22
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += 1.0
    return mx(st(y), st(G.crickets(dur, r, 2)) * 0.12)


def room(dur, r):
    return st(G.breeze(dur, r, 0.5, 0.06, 700))


def squelch(r, dur=0.45):
    """sticky: a wet squish"""
    t = tt(dur)
    f = 300 + 500 * np.sin(np.pi * t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 * np.exp(-t / 0.2)
    y += bp(r.standard_normal(len(t)), 400, 2500, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t)) * np.exp(-t / 0.15) * 0.6
    return fades(y, 0.005, 0.1)


def rub(r, dur=1.0, rate=5.0):
    """hands rubbing: brushy noise swells back and forth"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 800, 5000, 1) * (0.3 + 0.7 * np.abs(np.sin(np.pi * rate * t)))
    return fades(y * 0.6, 0.05, 0.15)


def pop(r, f=1500):
    return G.clink(r, f, 0.15, 0.6)


def lapping(dur, r, level=1.0):
    """small waves slapping a bank: low wash swelling and falling, with little bubbly slaps"""
    t = tt(dur)
    wash = lp(colored(len(t), r, 1.0), 900, 2) * (0.55 + 0.45 * smooth_noise(len(t), r, 1.3))
    return mx(st(wash * 0.5 * level), st(G.bubbles(dur, r, 7, 300, 1100)) * 0.35 * level)


def park_bed(dur, r):
    return mx(lapping(dur, r, 0.7), st(G.breeze(dur, r, 0.5, 0.1, 900)), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.28)


def windy_bed(dur, r):
    return mx(lapping(dur, r, 1.0), st(G.breeze(dur, r, 1.0, 0.45, 1300)))


def calm_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.35, 0.05, 700)), st(G.bird_chirps(dur, r, 0.55, "sparrow")) * 0.35)


def street_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.4, 0.08, 800)), B._murmur(dur, r, 5) * 0.35, st(G.bird_chirps(dur, r, 0.25, "sparrow")) * 0.2)


def gull(r, f0=1500.0):
    t = tt(0.34)
    f = f0 * (1 + 0.45 * np.sin(np.pi * np.minimum(1, t / 0.3)) - 0.3 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.sin(np.pi * t / 0.34) ** 0.7
    return fades(bp(y + r.standard_normal(len(t)) * 0.15, 900, 5000, 2), 0.01, 0.05)


def sea_bed(dur, r):
    t = tt(dur)
    swell = lp(colored(len(t), r, 1.0), 600, 2) * (0.5 + 0.5 * smooth_noise(len(t), r, 0.6))
    y = np.zeros(ns(dur))
    k = r.uniform(0.3, 1.0)
    while k < dur - 0.5:
        c = gull(r, r.uniform(1200, 1800)) * r.uniform(0.04, 0.12); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.9, 2.4)
    return mx(st(swell * 0.6), st(y), st(G.breeze(dur, r, 0.7, 0.3, 1100)))


def golden_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.3, 0.04, 600)), st(G.crickets(dur, r, 3)) * 0.22, st(G.bird_chirps(dur, r, 0.25, "sparrow")) * 0.2)


def quack(r, f0=330.0, n=2):
    """a duck: two nasal quacks"""
    out = np.zeros(ns(0.22 * n + 0.1))
    for k in range(n):
        t = tt(0.15)
        f = f0 * (1.18 - 0.9 * t) * (1 - 0.05 * k)
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum(np.sin(h * ph) / h for h in range(1, 14))
        y = bp(y, 800, 1700, 2) + bp(y, 2200, 3200, 2) * 0.5
        y *= np.sin(np.pi * t / 0.15) ** 0.6
        i = ns(0.2 * k); out[i:i + len(y)] += y[: len(out) - i]
    return fades(out, 0.004, 0.04)


def drip(r, f=900.0):
    """one fat drop: a quick upward blip"""
    t = tt(0.16)
    fq = f * (1 + 2.2 * (t / 0.16) ** 1.5)
    return fades(np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.exp(-t / 0.05), 0.002, 0.03)


def trickle(r, dur=1.0):
    y = G.bubbles(dur, r, 34, 700, 2600)
    return fades(y, 0.05, 0.2)


def splash(r, dur=0.8, bright=3500.0):
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 300, bright, 1) * np.exp(-t / 0.18) * 0.8
    b_ = G.bubbles(dur, r, 40, 300, 1800)[: len(t)]
    y[: len(b_)] += b_ * 0.8
    return fades(y, 0.004, 0.15)


def swell(r, dur=1.4, f0=420.0, f1=1250.0):
    """the calm spreading: a soft rising glassy tone"""
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.4 * np.sin(1.5 * ph) + 0.25 * np.sin(2.01 * ph)) * np.sin(np.pi * t / dur) ** 1.5
    y += hp(r.standard_normal(len(t)), 5000, 2) * np.sin(np.pi * t / dur) ** 2 * 0.12
    return fades(y * 0.4, 0.05, 0.2)


def zip_up(r, dur=0.45):
    t = tt(dur)
    f = 350 * (5.0) ** ((t / dur) ** 1.4)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6, 0.01, 0.08)


def step(r):
    return G.stroll_step(r, 0.5)


def knock(r):
    """bamboo on the ground"""
    return modal(0.35, [(520.0, 1.0, 0.04), (1180.0, 0.6, 0.025), (2350.0, 0.3, 0.012)], r)


def bubbles_diver(r, dur=2.0):
    return fades(G.bubbles(dur, r, 11, 220, 800, (0.015, 0.06)), 0.1, 0.3)


# ================================================================ Chicago sounds
def am(*xs):
    """sum mono clips of different lengths (zero-padded)"""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs:
        out[:len(x)] += x
    return out


def scrape(r, dur=1.0, bright=1.0):
    """a spade or a beam grinding: gritty band noise with a slow shove"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 250, 2200 * bright, 1) * (0.55 + 0.45 * smooth_noise(len(t), r, 2.0))
    y += crackle(r, dur, 120, 3000)[: len(t)] * 0.25
    return fades(y, 0.08, 0.2)


def thunk(r):
    """something heavy stopping dead"""
    return G.clink(r, 180, 0.25, 0.3) * 1.2


def ratchet(r, clicks=6, gap=0.055, f=2100.0):
    """a screw jack's ratchet pawl: a quick run of hard metal clicks with a low iron body"""
    out = np.zeros(ns(gap * clicks + 0.2))
    for k in range(clicks):
        c = am(G.clink(r, f * r.uniform(0.92, 1.08), 0.06, 0.7), modal(0.08, [(420.0 * r.uniform(0.95, 1.05), 0.5, 0.02)], r) * 0.6)
        i = ns(gap * k + r.uniform(0, 0.006)); out[i:i + len(c)] += c[: len(out) - i] * r.uniform(0.7, 1.0)
    return fades(out, 0.001, 0.05)


def crew_turn(r, men=14, spread=0.35):
    """a whole row of jacks turned together: many ratchets spread a little in time and space, plus the building's groan"""
    out = np.zeros((2, ns(spread + 0.9)))
    for k in range(men):
        c = pan(ratchet(r, int(r.integers(4, 8)), r.uniform(0.045, 0.07), r.uniform(1700, 2600)), r.uniform(-0.8, 0.8))
        i = ns(r.uniform(0, spread)); out[:, i:i + c.shape[1]] += c[:, : out.shape[1] - i] * r.uniform(0.4, 0.8)
    g = st(G.creak(0.8, r, 40, 70, scale=0.7)) * 0.7
    out[:, ns(0.1): ns(0.1) + g.shape[1]] += g[:, : out.shape[1] - ns(0.1)]
    return out


def groan(r, dur=1.6):
    """a whole brick block shifting on its timbers: a slow, low wooden groan"""
    return st(G.creak(dur, r, 30, 55, scale=0.55, shape_pts=[(0, 0), (0.3, 1), (0.8, 0.8), (1, 0)]))


def frog(r, n=3):
    """a bullfrog: low throaty croaks"""
    out = np.zeros(ns(0.35 * n + 0.2))
    for k in range(n):
        t = tt(0.22)
        f = 110 * (1 + 0.15 * np.sin(np.pi * t / 0.22))
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum(np.sin(h * ph) / h ** 0.8 for h in range(1, 18)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 28 * t)))
        y = bp(y, 150, 1400, 2) * np.sin(np.pi * t / 0.22) ** 0.5
        i = ns(0.33 * k + r.uniform(0, 0.04)); out[i:i + len(y)] += y[: len(out) - i]
    return fades(out, 0.005, 0.05)


def oink(r, n=2):
    """a pig in the mud: two snorty grunts"""
    out = np.zeros(ns(0.3 * n + 0.2))
    for k in range(n):
        t = tt(0.2)
        f = 180 * (1.2 - 0.6 * t / 0.2)
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum(np.sin(h * ph) / h for h in range(1, 20))
        y = bp(y, 300, 2500, 2) + bp(r.standard_normal(len(t)), 500, 2000, 1) * 0.6
        y *= np.sin(np.pi * t / 0.2) ** 0.6 * (0.6 + 0.4 * np.sin(2 * np.pi * 35 * t))
        i = ns(0.27 * k); out[i:i + len(y)] += y[: len(out) - i]
    return fades(out, 0.004, 0.04)


def pipe_clang(r):
    """a clay-and-iron pipe set down on another: a hollow clonk"""
    return am(modal(0.9, [(310.0, 1.0, 0.25), (742.0, 0.5, 0.12), (1290.0, 0.25, 0.06)], r), G.clink(r, 900, 0.1, 0.5) * 0.4)


def door_creak(r):
    return st(G.creak(0.9, r, 150, 260, scale=1.1))


def shopbell(r):
    """the little bell over a shop door"""
    return chime(r, (2637.0, 3136.0, 2637.0), 0.06)


def coins(r, n=6):
    out = np.zeros(ns(0.5 + 0.06 * n))
    for k in range(n):
        c = G.clink(r, r.uniform(3000, 5200), 0.15, 1.0)
        i = ns(0.055 * k + r.uniform(0, 0.02)); out[i:i + len(c)] += c[: len(out) - i] * r.uniform(0.5, 1.0)
    return out


def quill(r, dur=0.9):
    """a pen scratching a signature"""
    t = tt(dur)
    y = hp(r.standard_normal(len(t)), 3500, 2) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 7 * t))) ** 2
    return fades(y * 0.5, 0.02, 0.1)


def rustle(r, dur=0.6):
    """paper: a crisp crumpling rustle"""
    return fades(am(crackle(r, dur, 140, 2500), hp(r.standard_normal(ns(dur) + ns(0.05)), 2000, 1) * 0.08), 0.01, 0.1)


def cupclink(r):
    return am(G.clink(r, 3800, 0.25, 0.8) * 0.7, G.clink(r, 2900, 0.2, 0.6) * 0.3)


def wood_step(r):
    """a boot on a wooden step"""
    return am(modal(0.25, [(180.0, 1.0, 0.04), (420.0, 0.5, 0.02)], r), np.asarray(G.stroll_step(r, 0.3))[: ns(0.25)] * 0.5)


def slide_up(r, dur=0.6, f0=500, f1=1200):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.3 * np.sin(2 * np.pi * 6 * t)), 0.02, 0.1)


def snore(r, dur=2.2):
    """a soft snore: two breaths, a buzzy in and a sighing out"""
    t = tt(dur)
    inb = bp(r.standard_normal(len(t)), 100, 900, 1) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 32 * t))) * np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 2
    out = bp(r.standard_normal(len(t)), 400, 2500, 1) * np.sin(np.pi * np.clip((t - 1.0) / 1.0, 0, 1)) ** 2 * 0.4
    return fades((inb + out) * 0.5, 0.05, 0.2)


def steam(r, dur=1.4):
    t = tt(dur)
    return fades(hp(r.standard_normal(len(t)), 2500, 2) * np.exp(-t / (dur * 0.5)) * 0.6, 0.01, 0.3)


def train_whistle(r, dur=1.4):
    """an old steam whistle, far off: a chord of three soft pipes"""
    t = tt(dur)
    y = sum(np.sin(2 * np.pi * f * t + r.uniform(0, 6)) for f in (523.0, 659.0, 784.0)) * (1 + 0.04 * np.sin(2 * np.pi * 5 * t))
    y += bp(r.standard_normal(len(t)), 500, 1500, 1) * 0.3
    return fades(lp(y, 2400, 2) * 0.4, 0.15, 0.4)


def town_bed(dur, r, level=1.0):
    """1860 Lake Street: breeze, far voices, a cart and a horse now and then, sparrows"""
    y = np.zeros(ns(dur))
    k = r.uniform(0.5, 2.0)
    while k < dur - 0.6:
        c = G.creak(0.5, r, 60, 90, scale=1.2) * 0.12; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(2.0, 4.0)
    return mx(st(G.breeze(dur, r, 0.45 * level, 0.1, 800)), B._murmur(dur, r, 6) * 0.3 * level, st(G.bird_chirps(dur, r, 0.35, "sparrow")) * 0.22, st(y))


def lake_bed(dur, r):
    return mx(lapping(dur, r, 1.0), st(G.breeze(dur, r, 0.6, 0.25, 1100)), st(G.bird_chirps(dur, r, 0.2, "sparrow")) * 0.15)


def work_bed(dur, r):
    """the sewer works: the town plus spades biting and the odd thud of earth"""
    y = np.zeros(ns(dur))
    k = r.uniform(0.2, 0.6)
    while k < dur - 0.6:
        c = scrape(r, 0.3, 1.2) * r.uniform(0.15, 0.3); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.35, 0.8)
    return mx(town_bed(dur, r, 0.8), st(y))


def under_bed(dur, r):
    """under the block: close, muffled, timbers ticking, men breathing"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 400, 2) * 0.2
    k = 0.4
    while k < dur - 0.3:
        c = G.creak(0.3, r, 80, 120, scale=0.9) * 0.1; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.9, 1.8)
    return mx(st(y), B._murmur(dur, r, 4) * 0.15, town_bed(dur, r, 0.4))


def dining_bed(dur, r):
    """the hotel dining room: low murmur, a clock, cups and spoons now and then"""
    y = np.zeros(ns(dur))
    k = 0.2
    while k < dur - 0.3:
        c = cupclink(r) * r.uniform(0.1, 0.25); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.5, 1.4)
    return mx(st(lp(colored(ns(dur), r, 1.0), 500, 2) * 0.15), B._murmur(dur, r, 5) * 0.25, st(y))


def rail_bed(dur, r):
    """the golden evening by the lake: lapping, crickets, a slow engine hiss"""
    t = tt(dur)
    hiss = hp(r.standard_normal(len(t)), 3000, 2) * 0.03 * (0.6 + 0.4 * smooth_noise(len(t), r, 0.3))
    return mx(lapping(dur, r, 0.6), st(G.crickets(dur, r, 3)) * 0.25, st(hiss), st(G.breeze(dur, r, 0.3, 0.05, 600)))


def cues():
    C = []
    R = rng(1860)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_town", "Lake Street with the row on its jacks (hook)", town_bed, -29),
        (S(2)[0] - 4, S(3)[0] + 4, "amb_town", "the town from high up (shot 2)", town_bed, -31),
        (S(3)[0] - 4, W["streets"] - 3, "amb_lake", "the lake shore (shot 3)", lake_bed, -29),
        (W["streets"] - 3, S(4)[0] + 4, "amb_town", "the muddy street (shot 3)", town_bed, -30),
        (S(4)[0] - 4, S(5)[0] + 4, "amb_work", "the sewer works (shot 4)", work_bed, -28),
        (S(5)[0] - 4, S(6)[0] + 4, "amb_town", "the new street level (shot 5)", town_bed, -30),
        (S(6)[0] - 4, S(9)[0] + 4, "amb_under", "the crews under the block (shots 6-8)", under_bed, -29),
        (S(9)[0] - 4, S(11)[0] + 4, "amb_town", "the hotel street (shots 9-10)", town_bed, -29),
        (S(11)[0] - 4, S(13)[0] + 4, "amb_card", "the explainer cards (shots 11-12)", lambda d, r: st(G.breeze(d, r, 0.3, 0.04, 600)), -37),
        (S(13)[0] - 4, S(14)[0] + 4, "amb_under", "one man at his jack (shot 13)", under_bed, -30),
        (S(14)[0] - 4, S(15)[0] + 4, "amb_dining", "the dining room (shot 14)", dining_bed, -29),
        (S(15)[0] - 4, S(17)[0] + 4, "amb_town", "the hotel steps, checkout, Pullman (shots 15-16)", town_bed, -30),
        (S(17)[0] - 4, T.TOTAL, "amb_rail", "the sleeping car by the lake, golden (shot 17)", rail_bed, -30),
    ]
    for (a, b, name, desc, gen, lvl) in beds:
        a = max(0, a)
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.25, 0.35), lvl, "bed", send=0.0, group=name))

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(f), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -9, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -18, 0.1, 0.07)
    for i in T.XFADE:
        ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -18, 0.15, 0.32)

    # 1 hook: the row turned up a notch every 34 frames; a shop bell on 'open'
    for f in range(6, 166, 34):
        ev(f, "crew_turn", "the jack men turn their screws together", crew_turn, -17, 0.15, 0.0, "crew_turn_hook")
    ev(W["rising"] - 3, "groan", "the brick row groans upward", groan, -19, 0.15)
    ev(W["open"] - 2, "shopbell", "the shop door bell: still open", shopbell, -15, 0.3)
    # 2-3 the swamp, the mud
    ev(W["swamp"] - 2, "frog", "a bullfrog in the swamp", frog, -17, 0.2)
    ev(W["lake"] - 3, "splash", "a small wave slaps the shore", lambda r: st(splash(r, 0.6, 2500)), -21, 0.2)
    ev(W["streets"] + 6, "oink", "the pig in the puddle", oink, -18, 0.15)
    ev(W["mud"] - 3, "squelch", "the cart wheel sinks: squelch", lambda r: squelch(r, 0.7), -13, 0.15)
    ev(W["mud"] + 10, "oink", "the pig again", lambda r: oink(r, 1), -21, 0.15)
    # 4-5 sewer pipes, dirt, the sunk door
    ev(W["pipes"] - 3, "pipe", "a pipe set down: hollow clonk", pipe_clang, -15, 0.2)
    ev(W["streets2"] - 2, "pipe", "another pipe", pipe_clang, -18, 0.2)
    ev(W["buries"] - 3, "earth", "spadefuls of earth pour in", lambda r: mx(crackle(r, 1.4, 90, 2200), scrape(r, 1.42, 0.8) * 0.5), -16, 0.1)
    ev(W["dirt"] - 2, "thud", "the fill lands", thunk, -13, 0.15)
    ev(W["doors"] - 3, "door", "the door below the street creaks open", door_creak, -16, 0.2)
    ev(W["lifts"] - 2, "groan", "the buildings will rise", groan, -18, 0.15)
    # 6-7 the crews crawl under; ten jacks; the signal and three turns
    ev(W["crawl"] - 3, "shuffle", "men crawl under on the timbers", lambda r: st(scrape(r, 1.0, 0.9)) * 0.6, -19, 0.1)
    for k in range(10):
        ev(W["ten"] - 2 + 2 * k, "ting", "ten jacks light up one by one", lambda r, k=k: ting(r, 1760 * 2 ** (k / 12), 0.3, 0.5), -21, 0.3, 0.0, "ten_tings")
    ev(W["signal"] - 3, "whistle", "the foreman's whistle", lambda r: B._whistle(r, 2), -11, 0.3)
    for w in ("turn2", "another", "another2"):
        ev(W[w] - 4, "crew_turn", "everyone turns at once", crew_turn, -14, 0.15, 0.0, "crew_turn_signal")
        ev(W[w] - 1, "groan", "the block lifts a notch", lambda r: groan(r, 0.9), -18, 0.15, 0.0, "groan_turn")
    # 8 the block rises, selling goes on
    for f in range(850, 963, 28):
        ev(f, "crew_turn", "the block turned up", lambda r: crew_turn(r, 10), -18, 0.15, 0.0, "crew_turn_rise")
    ev(W["rises"] - 3, "groan", "the whole block rises", lambda r: groan(r, 2.2), -15, 0.15)
    ev(W["shopkeepers"] - 3, "shopbell", "the shop bell", shopbell, -17, 0.3)
    ev(W["selling"] - 2, "coins", "coins on the counter", coins, -15, 0.2)
    # 9 the hotel signs
    ev(W["signs"] - 2, "quill", "the manager signs", quill, -17, 0.15)
    ev(W["next"] - 2, "stamp", "the seal goes on", lambda r: thunk(r) * 0.7, -17, 0.15)
    # 10 unluckily: the hotel stays open, five hundred men lift it
    ev(W["unluckily"] - 2, "slide", "unluckily: a deflating whistle", lambda r: slide_down(r, 0.6, 800, 400) * 0.5, -18, 0.2)
    for f in range(1060, 1218, 26):
        ev(f, "crew_turn", "the hotel crews turn", lambda r: crew_turn(r, 12), -18, 0.15, 0.0, "crew_turn_hotel")
    ev(W["lift"] - 3, "groan", "the hotel groans upward", lambda r: groan(r, 2.0), -15, 0.15)
    ev(W["all"] - 2, "cup", "a teacup on the balcony", cupclink, -16, 0.25)
    # 11-12 cards
    ev(S(11)[0] + 2, "pop", "the screw card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["wrapped"] - 2, "zip", "the ramp winds round the pole", zip_up, -16, 0.2)
    ev(S(12)[0] + 2, "pop", "the ramp card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["wall"] - 2, "thud", "the wall: thud", thunk, -17, 0.15)
    ev(W["high"] - 2, "chime", "just as high: chime", chime, -16, 0.35)
    # 13 one man like a dozen
    for w in ("turn3", "but", "push"):
        ev(W[w] - 8, "ratchet", "his jack's ratchet", lambda r: ratchet(r, 7), -15, 0.15, 0.0, "ratchet_one")
    ev(W["dozen"] - 2, "hup", "a dozen men's 'hup'", lambda r: G.babble(0.5, r, 130, 1.0, 6.0, 0.9), -18, 0.2)
    # 14 the dining room
    ev(W["barely2"] - 3, "cup", "a cup on its saucer", cupclink, -17, 0.25)
    ev(W["notice"] - 3, "rustle", "a newspaper page turns", rustle, -17, 0.15)
    # 15 the steps and the checkout
    for f0, n in ((1566, 6), (W["getting"], 3), (W["morning"], 3)):
        for k in range(n):
            ev(f0 + 8 * k, "step", "a boot on the hotel steps", wood_step, -19, 0.1, 0.0, "steps")
    ev(W["steeper"] - 3, "slide", "steeper: a rising slide whistle", lambda r: slide_up(r) * 0.4, -19, 0.2)
    ev(W["checked"] - 3, "bag", "the carpetbag set down", thunk, -19, 0.15)
    ev(W["head"] - 2, "bonk", "the windows are above his head", lambda r: G.clink(r, 520, 0.4, 0.4) * 1.1, -14, 0.2)
    # 16 Pullman
    ev(W["george"] - 3, "rustle", "Pullman's plans unroll", rustle, -18, 0.15)
    # 17 the sleeping car
    ev(S(17)[0] + 6, "steam", "the engine breathes", steam, -20, 0.15)
    ev(W["waking"] - 3, "snore", "a sleeper snores", snore, -18, 0.15)
    ev(W["rich"] - 2, "coins", "he got rich: coins", coins, -15, 0.25)
    ev(W["trains"] - 4, "train", "a far train whistle", train_whistle, -18, 0.3)
    ev(W["sleep"] - 2, "snore", "snore", snore, -19, 0.15)
    ev(W["in"] - 2, "sparkle", "button sparkle", lambda r: chime(r, (1568.0, 1976.0, 2349.0, 3136.0), 0.07), -15, 0.4)
    return C


# ================================================================ render (same rules as audio/sfx.py)
def render(v_ref, on_event=None):
    C = cues()
    out = np.zeros((2, N))
    send = np.zeros(N)
    for c in C:
        x, anchor = c.gen()
        x = np.asarray(x, float)
        x = pan(x, c.p) if x.ndim == 1 else x
        tgt = v_ref + c.applied
        cur = momentary_max(x) if c.kind == "event" else integrated(x)
        if np.isfinite(cur):
            x = x * B.dbg(tgt - cur)
        if c.lpf:
            x = lp(x, c.lpf, 1)
        c.measured = momentary_max(x) - v_ref if c.kind == "event" else integrated(x) - v_ref
        t0 = c.t - anchor
        place(out, x, t0)
        if on_event:
            on_event(c, x, t0)
        if c.send > 0:
            G._place_mono(send, c.send * x.mean(0), t0)
    # open air and small rooms: short early echoes
    field = make_ir(1.0, 1900, pre=0.015, hf=1.4, early=[(0.07, 0.4, -0.5), (0.16, 0.3, 0.6), (0.29, 0.18, -0.2)])
    out += 0.4 * convolve_st(send, field)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
