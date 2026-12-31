# Every sound effect + ambience bed of "Breakfast on a Tightrope" (blondin) as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB =
# -6 dB under their naive level, beds not reduced). The falls, the rope, the stove, the crowds and the steam whistle are synthesized here.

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


# ================================================================ crowd helpers
def am(*xs):
    """sum mono clips of different lengths (zero-padded)"""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs:
        out[:len(x)] += x
    return out


def laugh(dur, r, people=12, env=None):
    """a crowd laughing: many short 'ha' pulses at different pitches"""
    n = ns(dur)
    out = np.zeros((2, n))
    for v in range(people):
        base = r.uniform(100, 150) if v % 2 else r.uniform(190, 260)
        y = G.babble(dur, r, base, 1.0 if v % 2 else 1.15, r.uniform(6.5, 8.5), 0.9, fmax=3400)
        tt_ = np.arange(len(y)) / SR
        y = y * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * r.uniform(4.5, 6.0) * tt_ + r.uniform(0, 6))))
        out[:, : len(y)] += pan(lp(y, 3200, 1) * r.uniform(0.4, 1.0), r.uniform(-0.85, 0.85))[:, :n]
    e = env if env is not None else np.interp(np.arange(n) / SR, [0, 0.25, dur * 0.6, dur], [0, 1, 0.8, 0])
    return fades(out * e[None, :], 0.03, 0.3)


def gasp(dur, r):
    """the crowd's 'ooh!'"""
    out = np.zeros((2, ns(dur)))
    for v in range(10):
        h = G.whoa(r, r.uniform(110, 240), dur * r.uniform(0.6, 0.9))
        place(out, pan(lp(h, 3000, 1) * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, 0.12))
    return out


def pop(r, f=1500):
    return G.clink(r, f, 0.15, 0.6)



def twang(r, f=880.0, dur=0.5, up=False):
    """one thin wire or hair under tension"""
    t = tt(dur)
    fq = f * (1 + (0.5 if up else -0.12) * (t / dur))
    y = np.sin(2 * np.pi * np.cumsum(fq) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(fq) / SR) + 0.25 * np.sin(6.02 * np.pi * np.cumsum(fq) / SR)
    return fades(y * np.exp(-t / (dur * 0.35)), 0.002, 0.08)


def snap(r, big=1.0):
    t = tt(0.25)
    y = hp(r.standard_normal(len(t)), 1500, 2) * np.exp(-t / 0.006) * 2.0
    return fades(am(y, modal(0.25, [(1900.0, 0.6, 0.03), (3300.0, 0.4, 0.02)], r) * big), 0.0003, 0.05)


def coins(r, n=6, gap=0.07):
    out = np.zeros(ns(gap * n + 0.4))
    for k in range(n):
        c = G.clink(r, r.uniform(2700, 3900), 0.15, 0.8); i = ns(gap * k); out[i:i + len(c)] += c[: len(out) - i]
    return out


def cheer(r, dur=1.0):
    return B._cheer(dur, r)



# ================================================================ falls, rope, stove, boat
def falls_roar(dur, r, level=1.0, env=None):
    """a big waterfall: a deep rumble under a broad hiss, slowly surging"""
    t = tt(dur)
    low = lp(colored(len(t), r, 1.0), 160, 2) * 1.6
    mid = bp(colored(len(t), r, 0.5), 250, 2600, 1) * 0.8
    air = hp(lp(r.standard_normal(len(t)), 7000, 1), 1800, 2) * 0.18
    surge = 0.82 + 0.18 * smooth_noise(len(t), r, 0.4)
    y = (low + mid + air) * surge * level
    if env is not None:
        y = y * env
    return widen(y, r, 11.0, 0.6)


def fizz_up(r, dur=0.8, f0=180.0, f1=900.0):
    """whoosh upward with a rising tone"""
    t = tt(dur)
    f = f0 * (f1 / f0) ** ((t / dur) ** 1.2)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    return fades(am(y, G.whoosh(dur, r, dur * 0.4, 300, 2600, 0.9, 0.2, 0.2)), 0.02, 0.2)


def bite(r):
    """a crunchy bite"""
    return am(crackle(r, 0.12, 160, 1800), bp(r.standard_normal(ns(0.14)), 500, 2400, 1) * np.exp(-tt(0.14) / 0.04) * 0.8)


def boing(r, f=150.0, dur=0.7):
    """a tight rope plucked and wobbling"""
    t = tt(dur)
    f_ = f * (1 + 0.10 * np.sin(2 * np.pi * 7 * t) * np.exp(-t / 0.25))
    ph = 2 * np.pi * np.cumsum(f_) / SR
    y = sum(np.sin(h * ph) / h ** 1.1 for h in range(1, 7)) * np.exp(-t / (dur * 0.35))
    return fades(y, 0.002, 0.1)


def rope_creak(r, dur=0.4):
    return G.creak(dur, r, 80, 140, scale=1.3)


def sizzle(r, dur=0.8):
    y = hp(r.standard_normal(ns(dur)), 3500, 2) * (0.5 + 0.5 * smooth_noise(ns(dur), r, 24.0))
    return fades(am(y * 0.5, crackle(r, dur * 0.9, 70, 2600) * 0.7), 0.03, 0.2)


def fwoomp(r):
    """a fire catching"""
    t = tt(0.7)
    return fades(am(lp(r.standard_normal(len(t)), 500, 1) * np.sin(np.pi * np.minimum(1, t / 0.5)) ** 1.5, crackle(r, 0.6, 70, 1800) * 0.4), 0.02, 0.2)


def iron_clank(r, f=420.0):
    return modal(0.6, [(f, 1.0, 0.12), (f * 2.71, 0.6, 0.08), (f * 4.9, 0.35, 0.04)], r)


def cork(r):
    t = tt(0.12)
    y = np.sin(2 * np.pi * np.cumsum(500 + 900 * t / 0.12) / SR) * np.exp(-t / 0.03)
    return fades(am(y * 1.4, hp(r.standard_normal(ns(0.02)), 1200, 1) * 0.8), 0.0005, 0.03)


def gulps(r, n=3):
    out = np.zeros(ns(0.2 * n + 0.2))
    for k in range(n):
        c = drip(r, 300 + 30 * k); i = ns(0.19 * k); out[i:i + len(c)] += c
    return out


def steam_toot(r, dur=0.8):
    """the boat's whistle: two reedy notes in steam"""
    t = tt(dur)
    y = sum(np.sin(2 * np.pi * f * h * t) / h for f in (392.0, 494.0) for h in (1, 2, 3))
    y += bp(r.standard_normal(len(t)), 1200, 5000, 1) * 0.5
    return fades(y * np.minimum(1, t / 0.08), 0.03, 0.15)


def spin(r, dur=1.6, rate=6.0):
    """a bar whirling round: fast little swishes"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 500, 2600, 1) * np.abs(np.sin(np.pi * rate * t)) ** 3
    return fades(y, 0.05, 0.3)


def wheel(r, dur=1.1):
    """a barrow wheel squeaking round on hemp"""
    out = np.zeros(ns(dur + 0.3))
    k = 0.0
    while k < dur:
        t = tt(0.14); f = 1150 + 250 * np.sin(np.pi * t / 0.14)
        c = fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5, 0.02, 0.05); i = ns(k); out[i:i + len(c)] += c; k += 0.27
    return am(out, G.creak(dur, r, 60, 90, scale=1.0) * 0.5)


# ---------------- beds
def rope_bed(dur, r):
    """high over the gorge: the falls, a steady wind"""
    return mx(falls_roar(dur, r, 0.8), st(G.breeze(dur, r, 0.7, 0.25, 1200)) * 0.7)


def rim_bed(dur, r):
    """at the lookout: the falls a little way off, birds, people"""
    return mx(falls_roar(dur, r, 0.45), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.3, B._murmur(dur, r, 5) * 0.25)


def crowd_bed(dur, r):
    return mx(falls_roar(dur, r, 0.4), B._murmur(dur, r, 14) * 0.9)


def boat_bed(dur, r):
    """down on the river: water on the hull, the engine chuffing"""
    t = tt(dur)
    chuff = bp(r.standard_normal(len(t)), 150, 900, 1) * np.maximum(0, np.sin(2 * np.pi * 2.6 * t)) ** 3
    return mx(falls_roar(dur, r, 0.6), lapping(dur, r, 0.8), st(chuff) * 0.4)


def cues():
    C = []
    R = rng(1859)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    row = [(1, "hook", rope_bed, -28), (2, "rim", rim_bed, -31), (4, "gorge", rope_bed, -29), (6, "crowd", crowd_bed, -28), (7, "rope", rope_bed, -29), (9, "rim2", rim_bed, -31),
           (10, "dusk", rope_bed, -30), (13, "rim3", rim_bed, -31), (14, "rope2", rope_bed, -29), (18, "park", calm_bed, -34), (20, "rope3", rope_bed, -30),
           (22, "street", golden_bed, -32), (23, "rope4", rope_bed, -30), (24, "boat", boat_bed, -29), (25, "end", rope_bed, -29)]
    for k, (i, name, gen, lvl) in enumerate(row):
        a = max(0, S(i)[0] - 4)
        b = S(row[k + 1][0])[0] + 4 if k + 1 < len(row) else T.TOTAL
        d = fr(b) - fr(a)
        add(Cue(fr(a), "amb_" + name, f"ambience from shot {i}", B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.25, 0.35), lvl, "bed", send=0.0, group="amb_" + name))

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(max(0, f)), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -9, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -20, 0.1, 0.07)
    for i in T.XFADE:
        ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -19, 0.15, 0.32)

    # 1 hook
    ev(0, "sizzle", "the omelette in the pan", lambda r: sizzle(r, 0.9), -16, 0.05)
    ev(6, "flip", "up it goes", lambda r: zip_up(r, 0.35), -18, 0.15)
    ev(33, "plop", "back in the pan", lambda r: am(iron_clank(r, 620) * 0.5, sizzle(r, 0.5)), -13, 0.1)
    ev(W["tightrope"] - 1, "boing", "it is a rope", boing, -11, 0.3)
    ev(W["high"] + 2, "gull", "a startled gull", lambda r: gull(r, 1650), -18, 0.3)
    # 2-3
    for k in range(6):
        ev(114 + 9 * k, "steps", "he arrives", step, -21, 0.1)
    ev(W["blondin"] - 2, "chime", "here he is", chime, -19, 0.3)
    ev(W["waterfalls"] - 4, "roar", "the falls", lambda r: falls_roar(1.4, r, 1.0) * np.sin(np.pi * tt(1.4) / 1.4) ** 0.8, -14, 0.1)
    ev(W["admired"] - 2, "ooh", "people admire the view", lambda r: gasp(0.7, r), -20, 0.2)
    ev(W["wanted"] - 3, "pop", "a thought", lambda r: pop(r, 1500), -17, 0.15)
    ev(W["walk"] - 2, "chime2", "his idea", chime, -17, 0.3)
    # 4 the rope
    ev(W["stretched"] - 4, "heave", "heave", lambda r: am(G.oof(r, "oof", 130, 1.0), rope_creak(r, 0.5)), -15, 0.15)
    ev(W["gorge"] - 2, "taut", "the rope snaps tight", lambda r: am(boing(r, 95, 0.9), G.push_thump(r) * 0.5), -9, 0.3)
    ev(W["football"] - 2, "sweep", "the whole length", lambda r: fizz_up(r, 0.9, 200, 700), -18, 0.25)
    ev(W["sixteen"] - 2, "drop", "a long way down", lambda r: slide_down(r, 0.7, 900, 220), -17, 0.3)
    ev(W["up"] - 1, "toot", "the tour boat", steam_toot, -19, 0.3)
    # 5-6
    ev(W["pole"] - 1, "pole", "just a pole", lambda r: am(knock(r), ting(r, 1760, 0.3, 0.4) * 0.6), -13, 0.2)
    ev(W["thousands"] - 4, "crowd", "thousands of people", lambda r: cheer(r, 1.0), -18, 0.25)
    ev(W["watch"] - 2, "gasp", "they hold their breath", lambda r: gasp(0.6, r), -17, 0.25)
    # 7 the bottle
    ev(W["sat"] - 1, "sit", "down he sits", lambda r: am(boing(r, 130, 0.6), G.push_thump(r) * 0.4), -11, 0.25)
    ev(W["lowered"] - 2, "line", "the line runs out", lambda r: slide_down(r, 0.9, 1100, 380), -18, 0.25)
    ev(W["boat"] - 2, "toot", "the boat answers", lambda r: steam_toot(r, 0.5), -18, 0.3)
    for k in range(4):
        ev(W["pulled"] - 8 + 6 * k, "pull", "hand over hand", lambda r, k=k: twang(r, 240 + 50 * k, 0.16, True), -19, 0.15)
    ev(W["bottle"] - 1, "bottle", "a bottle", lambda r: am(ting(r, 1960, 0.3, 0.6), np.concatenate([np.zeros(ns(0.05)), cork(r)])), -11, 0.25)
    # 8-9
    ev(W["drink"] - 3, "gulp", "glug glug", gulps, -13, 0.1)
    for k in range(3):
        ev(W["strolled"] + 7 * k, "ropestep", "strolling on", lambda r: am(step(r), rope_creak(r, 0.2) * 0.6), -19, 0.15)
    ev(764, "cheer", "the crowd loves it", lambda r: cheer(r, 1.0), -18, 0.25)
    ev(W["too"] - 2, "sigh", "too easy", lambda r: slide_down(r, 0.35, 420, 300), -20, 0.15)
    # 10-12
    ev(W["blindfolded"] - 1, "wrap", "a blindfold", lambda r: am(G.whoosh(0.3, r, 0.1, 600, 3000, 0.9, 0.1, 0.1), pop(r, 900) * 0.6), -13, 0.15, 0.08)
    ev(W["blindfolded"] + 5, "gull2", "the gull cannot believe it", lambda r: gull(r, 1350), -16, 0.3)
    ev(866, "wheel", "the squeaky wheel", wheel, -16, 0.15)
    ev(W["wheelbarrow"] - 1, "bonk", "a wheelbarrow", lambda r: am(knock(r), iron_clank(r, 520) * 0.4), -13, 0.2)
    ev(W["stove"] - 1, "clank", "a stove on his back", lambda r: am(iron_clank(r, 260), G.oof(r, "oof", 120, 1.0) * 0.6), -9, 0.2)
    ev(W["lit"] - 1, "match", "a match", lambda r: fades(hp(r.standard_normal(ns(0.3)), 2500, 1) * np.exp(-tt(0.3) / 0.1), 0.01, 0.1), -17, 0.1)
    ev(W["fire"] - 1, "fire", "the fire catches", fwoomp, -11, 0.15)
    ev(W["made"] - 1, "sizzle2", "the omelette", lambda r: sizzle(r, 0.8), -15, 0.05)
    ev(W["made"] + 2, "flip2", "flip", lambda r: zip_up(r, 0.3), -18, 0.15)
    ev(W["omelette2"] - 1, "chime3", "perfect", chime, -15, 0.3)
    # 13-16 the manager
    ev(W["things"] - 3, "hmm", "nothing left", lambda r: G.whoa(r, 130, 0.35), -19, 0.1)
    ev(W["carry"] - 2, "idea", "a look at Harry", lambda r: ting(r, 1568, 0.4, 0.5), -15, 0.3)
    ev(W["manager"] - 1, "yelp", "his manager", lambda r: am(boing(r, 110, 0.7), np.concatenate([np.zeros(ns(0.03)), G.whoa(r, 260, 0.4)]) * 0.9), -8, 0.3)
    for f in (W["harry"] - 4, W["exactly"], W["told"] - 4):
        ev(f, "creak", "careful steps", lambda r: rope_creak(r, 0.3), -18, 0.15)
    for k, f in ((0, W["wobble"]), (1, W["wobble2"])):
        ev(f - 1, "wobble", "wobble", lambda r, k=k: am(boing(r, 120 - 14 * k, 0.9), rope_creak(r, 0.5) * 0.7), -9, 0.3)
        ev(f + 1, "whoa", "whoa", lambda r, k=k: am(G.whoa(r, 140, 0.5), np.concatenate([np.zeros(ns(0.05)), G.whoa(r, 230, 0.5)])), -15, 0.25)
    # 17-20 the pole
    ev(W["secret"] - 2, "gleam", "the secret", chime, -16, 0.3)
    ev(W["pole2"] - 1, "pole", "the pole", lambda r: am(knock(r), ting(r, 1318, 0.4, 0.4) * 0.6), -13, 0.2)
    ev(W["pencil"] - 1, "tick", "a pencil on a finger", lambda r: G.clink(r, 1900, 0.08, 0.6), -16, 0.1)
    ev(W["falls"] - 6, "fall", "over it goes", lambda r: slide_down(r, 0.3, 1200, 500), -17, 0.15)
    ev(W["falls"] + 8, "clatter", "on the stones", lambda r: am(G.clink(r, 1500, 0.08, 0.7), np.concatenate([np.zeros(ns(0.09)), G.clink(r, 1300, 0.08, 0.5)])), -14, 0.15)
    ev(W["broom"] - 2, "broom", "a broom", lambda r: am(knock(r), rub(r, 0.25, 6) * 0.5), -15, 0.1)
    ev(W["tips"] - 3, "sway", "it tips slowly", lambda r: G.creak(0.9, r, 40, 60, scale=0.8), -18, 0.15)
    ev(W["catch"] - 1, "catch", "caught", lambda r: ting(r, 1760, 0.4, 0.5), -15, 0.3)
    ev(W["far"] - 7, "spin", "near weights whirl", lambda r: spin(r, 1.5, 6.0), -16, 0.1)
    ev(W["hard"] - 4, "slow", "far weights creep", lambda r: G.creak(0.9, r, 30, 45, scale=1.4), -16, 0.15)
    ev(W["pole3"] - 1, "pole", "the long pole", knock, -16, 0.2)
    ev(W["wobbled"] - 4, "wobble", "a slow wobble", lambda r: am(boing(r, 80, 1.1), rope_creak(r, 0.8) * 0.6), -13, 0.3)
    ev(W["fix"] - 1, "fix", "fixed", chime, -16, 0.3)
    # 21-22
    ev(W["again2"] - 2, "cheer", "again", lambda r: cheer(r, 0.9), -18, 0.25)
    ev(W["again3"] - 2, "cheer", "and again", lambda r: cheer(r, 1.1), -16, 0.25)
    ev(W["house"] - 1, "gleam", "Niagara House", chime, -14, 0.3)
    # 23-25
    ev(W["and"], "sizzle3", "breakfast", lambda r: sizzle(r, 0.7), -18, 0.05)
    ev(W["lowered2"] - 5, "line2", "down it goes", lambda r: slide_down(r, 1.3, 1100, 260), -18, 0.25)
    ev(W["boat2"] - 2, "bell", "breakfast is served", lambda r: ting(r, 2093, 0.5, 0.6), -14, 0.3)
    ev(1803, "munch", "munching", lambda r: am(bite(r), np.concatenate([np.zeros(ns(0.28)), bite(r)])), -17, 0.05)
    ev(W["tipped"] - 1, "oops", "nobody tipped", lambda r: am(pop(r, 700), slide_down(r, 0.4, 500, 240) * 0.7), -14, 0.15)
    ev(W["never2"] - 7, "wobble", "one last wobble", lambda r: am(boing(r, 120, 0.7), G.whoa(r, 150, 0.35) * 0.6), -13, 0.3)
    ev(W["did"] - 1, "cheer", "he never did", lambda r: cheer(r, 1.2), -15, 0.3)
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
