# Every sound effect + ambience bed of "He Pedalled a Plane to France" (albatross) as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB =
# -6 dB under their naive level, beds not reduced). The pedals, propeller, wind, film, gulls, cramps, crowds and beds are synthesized here.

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


# ================================================================ pedals, propeller, film, radio
def chain(r, dur=1.0, rate=9.0):
    """a chain running round: soft metallic ticks and a whirr"""
    out = np.zeros(ns(dur + 0.1)); k = 0.0
    while k < dur:
        c = G.clink(r, r.uniform(1700, 2100), 0.03, 0.5) * r.uniform(0.5, 1.0); i = ns(k); out[i:i + len(c)] += c[: len(out) - i]; k += 1 / rate
    t = tt(dur)
    return fades(am(out, bp(r.standard_normal(len(t)), 900, 2600, 1) * 0.12), 0.05, 0.1)


def prop_bed(dur, r, rate=4.4, lvl=1.0):
    """the slow propeller: soft swishes, one per blade"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 250, 1300, 1) * (0.25 + 0.75 * np.abs(np.sin(np.pi * rate * t)) ** 3)
    return y * lvl


def flutter(r, dur=0.6):
    """thin plastic film shivering"""
    t = tt(dur)
    y = hp(r.standard_normal(len(t)), 2200, 2) * (0.3 + 0.7 * np.abs(np.sin(np.pi * 19 * t + 2 * np.sin(9 * t)))) * 0.6
    return fades(am(y, crackle(r, dur * 0.9, 90, 3000) * 0.6), 0.04, 0.2)


def gust(r, dur=0.9):
    return G.whoosh(dur, r, dur * 0.45, 200, 1700, 0.9, 0.3, 0.3)


def static(r, dur=0.5):
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 700, 3600, 1) * (smooth_noise(len(t), r, 30.0) > 0.4)
    return fades(am(y * 0.7, crackle(r, dur * 0.9, 80, 2500)), 0.003, 0.05)


def huff(r, dur=0.4):
    """a tired breath out"""
    t = tt(dur)
    return fades(bp(r.standard_normal(len(t)), 500, 2200, 1) * np.sin(np.pi * t / dur) ** 1.3, 0.04, 0.12)


def yelp(r, f0=260.0):
    return lp(G.oof(r, "oof", f0, 1.0), 3000, 1)


def chug(r, dur=1.0, rate=7.0):
    """a man being an engine: puffing"""
    out = np.zeros(ns(dur + 0.2)); k = 0.0
    while k < dur:
        t = tt(0.1); c = (lp(r.standard_normal(len(t)), 700, 1) * 1.4 + bp(r.standard_normal(len(t)), 1500, 3500, 1) * 0.3) * np.exp(-t / 0.03); i = ns(k); out[i:i + len(c)] += c[: len(out) - i]; k += 1 / rate
    return fades(out, 0.005, 0.1)


def papers(r, dur=0.7):
    return fades(hp(r.standard_normal(ns(dur)), 1800, 1) * smooth_noise(ns(dur), r, 16.0) ** 2, 0.02, 0.2)


def press_pat(r):
    return am(crackle(r, 0.1, 160, 1200) * 0.6, G.push_thump(r) * 0.35)


# ---------------- beds
def fly_bed(dur, r):
    return mx(sea_bed(dur, r), st(prop_bed(dur, r, 4.4, 0.35)), st(chain(r, dur, 7.0)[: ns(dur)]) * 0.12)


def tired_bed(dur, r):
    return mx(sea_bed(dur, r), st(prop_bed(dur, r, 2.8, 0.35)), st(chain(r, dur, 4.4)[: ns(dur)]) * 0.12)


def field_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.5, 0.08, 800)), st(G.bird_chirps(dur, r, 0.5, "sparrow")) * 0.35)


def sky_bed(dur, r):
    return st(G.breeze(dur, r, 0.5, 0.15, 1100))


def snow_bed(dur, r):
    return st(G.breeze(dur, r, 0.6, 0.12, 1500))


def beach_bed(dur, r):
    return mx(sea_bed(dur, r), lapping(dur, r, 0.8))


def cues():
    C = []
    R = rng(1979)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    row = [(1, "fly", fly_bed, -28), (2, "field", field_bed, -32), (3, "shed", room, -36), (4, "field2", field_bed, -32), (5, "shed2", room, -36), (6, "office", room, -36), (10, "beach", beach_bed, -30),
           (11, "fly2", fly_bed, -29), (15, "tired", tired_bed, -30), (19, "fly3", fly_bed, -30), (22, "sky", sky_bed, -34), (24, "snow", snow_bed, -33), (25, "fly4", fly_bed, -30), (27, "tired2", tired_bed, -30),
           (28, "fly5", fly_bed, -29), (29, "sand", beach_bed, -30), (30, "office2", room, -36), (31, "sand2", beach_bed, -31)]
    for k, (i, name, gen, lvl) in enumerate(row):
        a = max(0, S(i)[0] - 4)
        b = S(row[k + 1][0])[0] + 4 if k + 1 < len(row) else T.TOTAL
        d = fr(b) - fr(a)
        add(Cue(fr(a), "amb_" + name, f"ambience from shot {i}", B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.2, 0.3), lvl, "bed", send=0.0, group="amb_" + name))

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(max(0, f)), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -9, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -20, 0.1, 0.07)
    for i in T.XFADE:
        ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -19, 0.15, 0.32)

    # 1-4
    ev(2, "chain", "pedals turning", lambda r: chain(r, 2.8, 10), -17, 0.1)
    ev(W["pedalled"] - 1, "huff", "hard work", huff, -18, 0.1)
    ev(W["through"] - 4, "wide", "the plane is seen", lambda r: swell(r, 1.1, 300, 900), -14, 0.35)
    ev(W["air"] - 1, "gull", "a gull looks", gull, -17, 0.3)
    ev(W["wings"] - 1, "ting", "wings", lambda r: ting(r, 2093, 0.5, 0.5), -18, 0.3)
    ev(W["airliner"] - 3, "jet", "as wide as an airliner", lambda r: lp(G.whoosh(1.1, r, 0.4, 100, 1200, 1.0, 0.4, 0.3), 1500, 1), -14, 0.2, 0.4)
    ev(W["tubes"] - 2, "bend", "a thin tube bends", lambda r: twang(r, 190, 0.5), -14, 0.15)
    ev(W["foam"] - 1, "tap", "foam", lambda r: pop(r, 600), -16, 0.1)
    ev(W["plastic"] - 2, "film", "plastic film", flutter, -14, 0.1)
    ev(W["film"] + 6, "film", "it floats", flutter, -18, 0.1)
    ev(W["weighed"] - 3, "creak", "on the scales", lambda r: rope_creak(r, 0.5), -14, 0.15)
    ev(W["ten"] - 2, "giggle", "a ten-year-old", lambda r: laugh(0.6, r, 2), -17, 0.15)
    # 5-9
    ev(334, "chug", "the engine", lambda r: chug(r, 1.2, 6), -14, 0.1)
    ev(W["cyclist"] - 2, "bike", "it is a cyclist", lambda r: am(ting(r, 2637, 0.3, 0.6), np.concatenate([np.zeros(ns(0.12)), ting(r, 2637, 0.4, 0.6)])), -11, 0.25)
    ev(W["bryan"] - 2, "chime", "Bryan", chime, -17, 0.3)
    ev(W["paul"] - 2, "chime", "Paul", chime, -18, 0.3)
    ev(W["loan"] - 1, "sign", "signed", lambda r: am(rub(r, 0.3, 6), np.concatenate([np.zeros(ns(0.3)), pop(r, 700)])), -14, 0.1)
    for k in range(5):
        ev(W["owed"] - 4 + 5 * k, "papers", "bills pile up", papers, -14, 0.1)
    ev(W["hundred"] - 1, "thud", "a heavy pile", lambda r: G.push_thump(r), -10, 0.15)
    ev(W["dollars"], "sag", "oh dear", lambda r: slide_down(r, 0.5, 480, 220), -17, 0.2)
    ev(W["big"] - 3, "pop", "a thought", lambda r: pop(r, 1500), -17, 0.15)
    ev(W["prize"] - 1, "coins", "a prize", coins, -11, 0.25)
    ev(W["crossing"] - 1, "slide", "across the map", lambda r: G.whoosh(0.7, r, 0.3, 500, 2600, 0.8, 0.2, 0.2), -18, 0.1, 0.3)
    ev(W["muscle"] - 2, "flex", "muscle", lambda r: boing(r, 130, 0.5), -12, 0.15)
    # 10-14
    ev(646, "chain", "faster and faster", lambda r: chain(r, 1.9, 13), -15, 0.1)
    for k in range(6):
        ev(652 + 7 * k, "steps", "the crew runs along", step, -19, 0.1)
    ev(W["took"] - 2, "lift", "off she goes", lambda r: fizz_up(r, 0.9, 150, 600), -10, 0.25)
    ev(W["off"] + 2, "cheer", "the crew cheers", lambda r: cheer(r, 0.9), -16, 0.2)
    ev(W["feet"] - 3, "duck", "a gull ducks", lambda r: gull(r, 1700), -13, 0.2)
    ev(W["sea"] - 1, "splash", "so close", lambda r: splash(r, 0.5), -16, 0.15)
    ev(W["water"] - 3, "gulp", "drinking", lambda r: gulps(r, 3), -12, 0.1)
    ev(W["wind"] - 6, "gust", "the wind turns", gust, -11, 0.15, 0.3)
    ev(W["turned"] - 2, "film", "the film shivers", lambda r: flutter(r, 0.9), -12, 0.1)
    ev(W["against"] - 3, "gust", "against him", gust, -9, 0.15, 0.3)
    ev(W["radio"] - 2, "beep", "the radio", lambda r: static(r, 0.25), -17, 0.1)
    ev(W["failed"] - 2, "zap", "the radio dies", lambda r: am(static(r, 0.5), snap(r) * 0.8, slide_down(r, 0.5, 900, 120) * 0.5), -8, 0.15)
    # 15-19
    ev(W["water2"] - 2, "drip", "the last drop", lambda r: drip(r, 800), -12, 0.25)
    ev(W["gone"] - 1, "tap", "empty", lambda r: cork(r), -11, 0.2)
    ev(W["legs"] - 1, "huff", "tired legs", huff, -16, 0.1)
    for k in range(2):
        ev(W["cramping"] - 2 + 9 * k, "cramp", "cramp", lambda r: twang(r, 150, 0.4, True), -10 - 2 * k, 0.15)
    ev(W["cramping"], "yelp", "ouch", yelp, -15, 0.1)
    ev(W["still"] - 4, "haze", "only haze", lambda r: swell(r, 1.3, 500, 260), -17, 0.35)
    ev(1040, "putt", "the boat comes alongside", lambda r: am(chug(r, 1.6, 8), splash(r, 0.8) * 0.3), -15, 0.1)
    ev(W["over"] - 1, "huff", "it is over", lambda r: huff(r, 0.6), -14, 0.1)
    ev(W["climbed"] - 3, "climb", "one last climb", lambda r: fizz_up(r, 1.2, 140, 420), -13, 0.2)
    ev(W["hook"] - 2, "gaff", "the hook goes up", lambda r: am(G.whoosh(0.4, r, 0.15, 600, 2600, 0.7, 0.1, 0.1), G.clink(r, 1500, 0.1, 0.6)), -14, 0.15)
    # 20-21
    ev(W["smoother"] - 4, "smooth", "smooth air", lambda r: swell(r, 1.2), -13, 0.35)
    ev(1186, "gull", "a gull glides by", gull, -19, 0.3)
    ev(W["unluckily"] - 1, "sag", "but", lambda r: slide_down(r, 0.5, 420, 200), -17, 0.2)
    ev(W["keep"] - 2, "chain", "pedalling again", lambda r: chain(r, 0.8, 11), -13, 0.1)
    # 22-25
    ev(W["wing"] - 2, "air", "air over the wing", lambda r: G.whoosh(1.0, r, 0.4, 300, 2600, 0.8, 0.3, 0.3), -15, 0.15, 0.4)
    for k in range(3):
        ev(W["pushing"] - 2 + 5 * k, "push", "air pushed down", lambda r, k=k: am(G.push_thump(r) * 0.7, G.whoosh(0.35, r, 0.1, 200, 1000, 0.8, 0.1, 0.1)), -11, 0.15)
    ev(W["stays"], "lift2", "up she stays", lambda r: fizz_up(r, 0.6, 240, 700), -14, 0.2)
    ev(W["rush"] - 4, "rush", "a small wing has to rush", lambda r: G.whoosh(0.9, r, 0.25, 500, 4000, 0.9, 0.2, 0.3), -10, 0.15, 0.25)
    ev(W["engine2"] - 3, "roar", "a big engine", lambda r: fades(lp(colored(ns(1.0), r, 1.0), 420, 2) * 2 + bp(r.standard_normal(ns(1.0)), 300, 1800, 1) * 0.4, 0.05, 0.3), -9, 0.15)
    ev(1425, "sink", "down into the snow", lambda r: am(rub(r, 0.4, 3), G.push_thump(r) * 0.6), -12, 0.1)
    ev(W["snowshoe"] - 2, "pat", "a snowshoe stays on top", lambda r: am(press_pat(r), np.concatenate([np.zeros(ns(0.2)), press_pat(r)])), -11, 0.1)
    ev(W["spreads"] - 4, "spread", "the weight spreads", lambda r: swell(r, 1.1, 300, 700), -15, 0.3)
    ev(W["slowly"] + 4, "gull", "overtaken by a gull", gull, -13, 0.3)
    # 26-29
    ev(W["legs2"] - 2, "ting", "one pair of legs", lambda r: ting(r, 2349, 0.4, 0.5), -15, 0.3)
    for f, l, f0 in ((W["oneleg"], -11, 150), (W["other"], -10, 175), (W["both"], -8, 200)):
        ev(f - 1, "cramp", "a leg cramps", lambda r, f0=f0: twang(r, f0, 0.45, True), l, 0.15)
        ev(f + 2, "yelp", "ouch", lambda r, f0=f0: yelp(r, f0 + 90), l - 4, 0.1)
    ev(W["fortynine"] - 2, "wide2", "France", lambda r: swell(r, 1.0, 400, 1000), -14, 0.35)
    ev(1700, "cheer", "people on the beach", lambda r: cheer(r, 1.4), -15, 0.25)
    ev(1726, "land", "wheels on the sand", lambda r: am(G.push_thump(r), rub(r, 0.8, 9) * 0.8), -8, 0.15)
    ev(W["beach"] - 1, "cheer", "hurrah", lambda r: cheer(r, 1.2), -14, 0.25)
    # 30-32
    ev(W["worth"] - 2, "coins", "money", coins, -14, 0.2)
    ev(W["twice"] - 2, "coins", "twice as much", lambda r: am(coins(r, 9, 0.05), G.push_thump(r) * 0.6), -10, 0.2)
    ev(W["owed2"] - 4, "papers", "the bills fly", papers, -13, 0.1)
    ev(W["pilot"] - 3, "snap", "goggles on", lambda r: am(twang(r, 300, 0.2), snap(r) * 0.6), -12, 0.15)
    ev(W["passenger"] - 2, "pop", "holiday wear", lambda r: pop(r, 1100), -13, 0.15)
    ev(W["passenger"] + 6, "camera", "a snapshot", lambda r: np.concatenate([G.clink(r, 3200, 0.03, 0.7), np.zeros(ns(0.05)), G.clink(r, 2600, 0.04, 0.6)]), -13, 0.1)
    ev(W["engine3"] - 5, "chug", "the engine", lambda r: chug(r, 0.7, 11), -10, 0.1)
    ev(W["needed"] - 2, "huff", "worn out", lambda r: huff(r, 0.6), -15, 0.1)
    ev(W["lie"] + 1, "fall", "over he goes", lambda r: slide_down(r, 0.35, 600, 220), -13, 0.15)
    ev(W["down2"] + 1, "flop", "flat in the sand", lambda r: am(G.push_thump(r), rub(r, 0.4, 3) * 0.7), -7, 0.15)
    ev(W["down2"] + 24, "gull", "a gull lands on him", lambda r: gull(r, 1650), -15, 0.3)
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
