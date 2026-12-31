# Every sound effect + ambience bed of "The Dog Behind Velcro" (velcro) as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB =
# -6 dB under their naive level, beds not reduced). The dog, the hook-and-loop rips, the scissors, the crowds and the beds are synthesized here.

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


# ================================================================ dog, burrs, hook-and-loop
def bark(r, f0=330.0, dur=0.17):
    """one small friendly woof"""
    t = tt(dur)
    f = f0 * (0.75 + 0.55 * np.sin(np.pi * np.minimum(1, t / dur)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h ** 0.8 for h in range(1, 12)) + r.standard_normal(len(t)) * 0.5
    y = bp(y, 350, 1500, 1) + 0.4 * bp(y, 1700, 2900, 2)
    return fades(y * np.sin(np.pi * t / dur) ** 0.7, 0.004, 0.05)


def barks(r, n=2, f0=330.0, gap=0.24):
    out = np.zeros(ns(gap * n + 0.3))
    for k in range(n):
        c = bark(r, f0 * (1 + 0.06 * (k % 2))); i = ns(gap * k); out[i:i + len(c)] += c
    return out


def whine(r, dur=0.5):
    t = tt(dur)
    f = 900 + 260 * np.sin(np.pi * t / dur) + 25 * np.sin(2 * np.pi * 11 * t)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur), 0.03, 0.1)


def pant(r, dur=1.0, rate=5.0):
    t = tt(dur)
    return fades(bp(r.standard_normal(len(t)), 900, 3200, 1) * np.maximum(0, np.sin(2 * np.pi * rate * t)) ** 2, 0.05, 0.1)


def rip(r, dur=0.5, density=230.0, rise=1.6):
    """hook-and-loop tape opening: a dense run of tiny snaps, brighter as it goes"""
    n = ns(dur)
    y = np.zeros(n + ns(0.04))
    for _ in range(int(dur * density)):
        u = r.uniform(0, 1); L = ns(r.uniform(0.002, 0.007))
        c = bp(r.standard_normal(L + 32), 900 + 900 * u * rise, 5200, 1)[:L] * np.exp(-np.arange(L) / (L / 3)) * r.uniform(0.4, 1)
        i = int(u * n); y[i:i + L] += c[: len(y) - i]
    return fades(y, 0.004, 0.04)


def tick_row(r):
    """one row letting go"""
    return am(rip(r, 0.09, 260), pop(r, 1100) * 0.3)


def press(r):
    """two strips pressed together: a soft crunch"""
    return am(crackle(r, 0.12, 220, 1500) * 0.7, G.push_thump(r) * 0.5)


def shear_snip(r):
    """scissors closing: a steel slide, then the click"""
    t = tt(0.16)
    slide = hp(r.standard_normal(len(t)), 3000, 2) * np.linspace(0.1, 1, len(t)) ** 2 * 0.5
    return np.concatenate([slide, am(ting(r, 3100, 0.12, 0.6), snap(r) * 0.4)])


def scratch(r, dur=1.2, rate=7.2):
    """a dog's back leg going"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 500, 2600, 1) * np.maximum(0, np.sin(2 * np.pi * rate * t)) ** 1.5
    return fades(am(y, G.rattle(dur, r, 14.0) * 0.12), 0.02, 0.1)


def heave(r, dur=0.7):
    out = np.zeros((2, ns(dur + 0.3)))
    for v in range(8):
        place(out, pan(lp(G.oof(r, "oof", r.uniform(100, 210), 1.0), 3000, 1) * r.uniform(0.4, 1), r.uniform(-0.8, 0.8)), r.uniform(0, 0.09))
    return out


# ---------------- beds
def meadow_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.4, 0.06, 800)), st(G.bird_chirps(dur, r, 0.6, "sparrow")) * 0.4)


def macro_bed(dur, r):
    """very close: a soft airy hush"""
    return widen(lp(colored(ns(dur), r, 1.0), 420, 2) * 0.5, r, 9.0, 0.5)


def shop_bed(dur, r):
    """a loom working next door"""
    y = np.zeros(ns(dur)); k = 0.2
    while k < dur - 0.2:
        c = knock(r) * 0.35; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]; k += 0.52 if int(k * 10) % 2 else 0.34
    return mx(room(dur, r), st(lp(y, 1200, 1)) * 0.4)


def lamp_bed(dur, r):
    t = tt(dur)
    return mx(st(sum(np.sin(2 * np.pi * 100 * h * t) / h ** 1.5 for h in (1, 2, 3)) * 0.12), room(dur, r))


def moon_bed(dur, r):
    t = tt(dur)
    return mx(st(lp(colored(len(t), r, 1.0), 200, 2) * 0.4), st(bp(r.standard_normal(len(t)), 500, 1800, 1) * np.maximum(0, np.sin(2 * np.pi * 0.7 * t)) ** 2 * 0.12))


def night_bed(dur, r):
    return mx(st(G.crickets(dur, r, 3)) * 0.3, B._murmur(dur, r, 6) * 0.3)


def cues():
    C = []
    R = rng(1941)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    row = [(1, "meadow", meadow_bed, -30), (4, "macro", macro_bed, -36), (5, "garden", meadow_bed, -31), (6, "study", room, -36), (7, "macro2", macro_bed, -36), (8, "study2", room, -36),
           (9, "street", street_bed, -31), (10, "shop", shop_bed, -33), (12, "macro3", macro_bed, -36), (14, "study3", room, -36), (15, "lamp", lamp_bed, -33), (16, "study4", room, -36),
           (19, "macro4", macro_bed, -36), (23, "study5", room, -36), (26, "moon", moon_bed, -32), (27, "night", night_bed, -31), (28, "dusk", golden_bed, -31)]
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

    # 1-3 the dog
    ev(2, "bark", "the dog is delighted", lambda r: barks(r, 2), -17, 0.15)
    ev(W["idea"] - 2, "gleam", "the best idea", chime, -17, 0.3)
    ev(W["stuck"] - 1, "stick", "stuck", lambda r: am(rip(r, 0.12), pop(r, 700)), -10, 0.15)
    ev(W["dog"] - 1, "whine", "to your dog", lambda r: whine(r, 0.4), -17, 0.15)
    for k in range(6):
        ev(84 + 10 * k, "steps", "walking", step, -22, 0.1)
    ev(80, "pant", "a happy dog", lambda r: pant(r, 2.0), -23, 0.05)
    ev(W["george"] - 2, "chime", "George", chime, -19, 0.3)
    ev(W["mountains"] - 4, "wide", "the mountains", lambda r: swell(r, 1.0, 300, 900), -18, 0.35)
    ev(W["happy"] - 2, "bark", "very happy", lambda r: barks(r, 3, 340, 0.2), -15, 0.15)
    for k in range(4):
        ev(W["covered"] + 4 * k, "pop", "burr after burr", lambda r, k=k: pop(r, 900 + 160 * k), -17, 0.15)
    ev(W["burrs"] - 1, "stick", "burrs", lambda r: rip(r, 0.15), -14, 0.1)
    # 4-5
    ev(306, "clink", "tweezers take hold", lambda r: G.clink(r, 2600, 0.1, 0.8), -16, 0.15)
    ev(W["prickly"] - 1, "ting", "prickly", lambda r: ting(r, 2349, 0.3, 0.5), -17, 0.25)
    ev(W["dont"] - 1, "strain", "pulling", lambda r: am(rope_creak(r, 0.5), rip(r, 0.4, 60) * 0.5), -14, 0.1)
    ev(W["letgo"] + 3, "boing", "back it goes", lambda r: am(boing(r, 190, 0.6), pop(r, 700)), -10, 0.2)
    ev(W["pull"] - 1, "rip", "pulling them off", lambda r: rip(r, 0.3), -13, 0.1)
    ev(W["off"] - 1, "pop2", "off", lambda r: pop(r, 800), -13, 0.15)
    ev(W["grumble"] - 2, "grumble", "grumbling", lambda r: G.babble(0.7, r, 95, 0.95, 5.0, 0.9, fmax=1800), -16, 0.1)
    # 6-8
    ev(W["one"] - 1, "set", "one burr on the glass", lambda r: G.clink(r, 1900, 0.08, 0.6), -16, 0.1)
    ev(W["microscope"] - 3, "focus", "turning the knob", lambda r: G.rattle(0.4, r, 26.0) * 0.6, -19, 0.1)
    ev(W["covered2"] - 3, "reveal", "the forest of hooks", lambda r: swell(r, 1.2), -16, 0.35)
    ev(W["hooks"] - 1, "ting", "tiny hooks", lambda r: am(ting(r, 2637, 0.4, 0.5), np.concatenate([np.zeros(ns(0.08)), ting(r, 3136, 0.4, 0.4)])), -15, 0.3)
    ev(W["grabbed"] - 1, "stick", "they grab", lambda r: am(rip(r, 0.14), twang(r, 300, 0.4)), -10, 0.2)
    ev(W["loops"] - 1, "twang", "a loop holds", lambda r: twang(r, 420, 0.5), -15, 0.2)
    ev(W["wondered"] - 5, "pop", "a thought", lambda r: pop(r, 1500), -17, 0.15)
    ev(W["purpose"] - 2, "gleam", "hook meets loop", chime, -14, 0.3)
    # 9-11
    for k in range(5):
        ev(686 + 11 * k, "steps", "over the cobbles", step, -21, 0.1)
    ev(W["lyon"] - 1, "bell", "a shop bell", lambda r: ting(r, 2093, 0.6, 0.5), -17, 0.3)
    ev(W["hardly"] - 1, "laugh", "they laugh", lambda r: laugh(1.6, r, 7), -15, 0.2)
    ev(W["seriously"] - 1, "sag", "poor George", lambda r: slide_down(r, 0.6, 520, 260), -18, 0.2)
    ev(W["two"] - 2, "gleam", "two strips", chime, -16, 0.3)
    # 12-13
    ev(W["onehooks"] - 1, "tick", "hooks", lambda r: rip(r, 0.12, 120), -16, 0.1)
    ev(W["oneloops"] - 1, "tick", "loops", lambda r: rub(r, 0.2, 5), -18, 0.1)
    ev(W["stuck2"] - 1, "press", "they stick", press, -9, 0.15)
    ev(W["wore"] - 4, "fray", "the cotton frays", lambda r: rip(r, 0.6, 90, 0.6), -13, 0.1)
    ev(W["out"] - 1, "flop", "apart", lambda r: am(slide_down(r, 0.4, 420, 180), G.push_thump(r) * 0.4), -13, 0.15)
    # 14-18
    ev(W["nylon"] - 2, "gleam", "shiny nylon", chime, -14, 0.3)
    ev(W["lamp"] - 3, "switch", "the lamp goes on", lambda r: am(G.clink(r, 1300, 0.06, 0.6), lp(fwoomp(r), 900, 1) * 0.5), -13, 0.15)
    for k in range(6):
        ev(W["set"] - 6 + 4 * k, "loop", "loops stand up", lambda r, k=k: drip(r, 500 + 90 * k), -19, 0.2)
    for f, l in ((W["indestr"] - 2, -9), (W["indestr"] + 12, -11)):
        ev(f, "hammer", "the hammer bounces off", lambda r: am(G.hammer_hit(r, 0.8), boing(r, 210, 0.6) * 0.9), l, 0.2)
    ev(W["perfect"] - 2, "gleam2", "perfect loops", chime, -14, 0.3)
    ev(W["perfect"] + 6, "bark", "the dog agrees", lambda r: barks(r, 1), -19, 0.15)
    ev(W["unluckily"] + 10, "pat", "two loop strips meet", lambda r: rub(r, 0.2, 5), -18, 0.1)
    ev(W["also"] - 1, "slip", "and slide apart", lambda r: slide_down(r, 0.6, 620, 220), -15, 0.2)
    ev(W["hooks3"] - 1, "pock", "hooks", lambda r: pop(r, 600), -15, 0.1)
    ev(W["scissors"] - 2, "shears", "a pair of scissors", shear_snip, -10, 0.25)
    ev(W["scissors"] + 9, "shears", "snip in the air", shear_snip, -15, 0.2)
    # 19-20
    ev(W["snip"] - 3, "slide", "the blades slide in", lambda r: G.whoosh(0.5, r, 0.2, 1500, 6000, 0.9, 0.2, 0.2), -18, 0.15, 0.2)
    ev(W["top"], "snip", "snip", shear_snip, -7, 0.25)
    ev(W["hook"] - 2, "gleam", "a hook", chime, -14, 0.3)
    ev(W["little"] - 2, "pull", "one little hook pulled", lambda r: twang(r, 260, 0.5, True), -15, 0.15)
    ev(W["weak"] - 1, "ping", "it gives way", lambda r: am(twang(r, 700, 0.5), pop(r, 1200)), -9, 0.25)
    # 21-22
    ev(W["hundreds2"] - 1, "strain2", "hundreds hold", lambda r: am(rope_creak(r, 0.7), rip(r, 0.6, 40) * 0.4), -12, 0.15)
    ev(W["crowd"] - 4, "heave", "heave", heave, -14, 0.2)
    ev(W["tug"] - 2, "heave", "heave", heave, -12, 0.2)
    ev(W["tug"], "creak", "the rope", lambda r: rope_creak(r, 0.6), -16, 0.15)
    ev(W["peel"] - 1, "rip", "a corner peels", lambda r: rip(r, 0.35), -11, 0.1)
    for k in range(5):
        ev(W["onerow"] - 8 + 9 * k, "row", "row by row", tick_row, -11, 0.12)
    # 23-25
    ev(W["holds"] - 1, "press2", "it holds", press, -13, 0.15)
    ev(W["tight"] - 1, "creak", "tight", lambda r: rope_creak(r, 0.3), -17, 0.15)
    ev(W["toddler"] - 2, "giggle", "a toddler", lambda r: laugh(0.6, r, 2), -20, 0.15)
    ev(W["open"] - 2, "bigrip", "rrrip", lambda r: rip(r, 0.32, 300), -7, 0.15)
    ev(W["it"] + 6, "thud", "down he comes", lambda r: am(G.push_thump(r), G.oof(r, "oof", 130, 1.0) * 0.6), -9, 0.2)
    ev(W["ten"] - 1, "clock", "years go by", lambda r: np.concatenate([G.clink(r, 2400, 0.05, 0.6), np.zeros(ns(0.18)), G.clink(r, 2100, 0.05, 0.6), np.zeros(ns(0.18)), G.clink(r, 2400, 0.05, 0.6)]), -17, 0.2)
    ev(W["right"] - 2, "gleam", "he had it right", chime, -14, 0.3)
    ev(W["velcro"] - 1, "rip", "the name", lambda r: rip(r, 0.25), -11, 0.1)
    ev(W["velvet"] - 1, "soft", "velvet", lambda r: rub(r, 0.35, 4), -17, 0.1)
    ev(W["hook2"] - 2, "ting", "hook", lambda r: ting(r, 2349, 0.5, 0.6), -13, 0.3)
    # 26-29
    ev(W["flew"] - 6, "zoom", "to the moon", lambda r: fizz_up(r, 0.8), -14, 0.3)
    ev(W["moon"] - 1, "hop", "a slow hop", lambda r: boing(r, 90, 0.6), -15, 0.3)
    ev(W["people"] - 1, "cheer", "people cheer", lambda r: cheer(r, 1.2), -17, 0.25)
    ev(W["nasa"] - 1, "sag", "the dog is not amused", lambda r: whine(r, 0.45), -16, 0.2)
    ev(W["dog3"] - 2, "bark", "it was a dog", lambda r: barks(r, 2, 320), -11, 0.25)
    ev(1916, "scratch", "scratch scratch", lambda r: scratch(r, 1.35), -13, 0.1)
    ev(W["off2"] - 1, "pop3", "off it comes", lambda r: am(rip(r, 0.12), pop(r, 900)), -9, 0.15)
    ev(W["off2"] + 5, "stick", "onto his nose", lambda r: am(pop(r, 600), boing(r, 240, 0.5) * 0.8), -9, 0.2)
    ev(W["off2"] + 14, "bark", "very happy again", lambda r: barks(r, 2, 350, 0.2), -14, 0.25)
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
