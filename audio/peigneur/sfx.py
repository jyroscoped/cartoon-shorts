# Every sound effect + ambience bed of "Down the Drain" (peigneur) as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB =
# -6 dB under their naive level, beds not reduced). The plug, rig, whirlpool, drums, barges, falls and beds are synthesized here.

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


def hall_bed(dur, r):
    """a big glass hall full of people"""
    return mx(street_bed(dur, r), lp(laugh(dur, r, 9), 900, 1) * 0.15)


def clack(r, f=300.0):
    """a spring end dropping into an iron tooth"""
    return am(iron_clank(r, f), G.push_thump(r) * 0.6, snap(r) * 0.4)


def ratchet(r, n=6, gap=0.09):
    y = np.zeros(ns(n * gap + 0.2))
    for k in range(n):
        c = G.clink(r, 900 + 60 * (k % 2), 0.05, 0.6)
        c = np.asarray(c).ravel()
        i = ns(k * gap)
        y[i:i + len(c)] += c[: len(y) - i]
    return y


def ding(r, f=1318.0):
    """a lift bell, two notes"""
    a, c = ting(r, f, 0.5, 0.7), ting(r, f * 0.794, 0.6, 0.6)
    return am(a, np.concatenate([np.zeros(ns(0.22)), c]))


def plop(r, f=260.0):
    """a plug leaving its hole: a round pop, then a wet gulp"""
    return am(cork(r) * 1.1, np.concatenate([np.zeros(ns(0.05)), gulps(r, 2)]), G.push_thump(r) * 0.5)


def vortex(r, dur=1.5, lvl=1.0):
    """water going round a hole: a swishing roar that turns, with a low gurgle"""
    t = tt(dur)
    y = bp(colored(len(t), r, 0.6), 200, 1900, 1) * (0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(1.2 + 1.3 * t / dur) / SR))
    return fades(am(y * lvl, G.bubbles(dur, r, 26, 140, 600) * 0.7), 0.12, 0.25)


def groan(r, dur=0.9):
    """steel bending"""
    return am(G.creak(dur, r, 55, 95, scale=1.5), fades(twang(r, 90, dur) * 0.4, 0.05, 0.2))


def drumhit(r, f=150.0):
    """an empty fuel drum bumping a wall"""
    return modal(0.9, [(f, 1.0, 0.2), (f * 2.3, 0.7, 0.16), (f * 3.9, 0.45, 0.1), (f * 6.7, 0.2, 0.05)], r)


def siren(r, dur=0.9):
    """the mine alarm: a hand-cranked wail"""
    t = tt(dur)
    f = 420 + 330 * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.8
    ph = 2 * np.pi * np.cumsum(f) / SR
    return fades(lp(sum(np.sin(h * ph) / h for h in range(1, 8)), 2600, 1) * 0.6, 0.05, 0.2)


def big_splash(r, dur=1.4):
    return am(splash(r, dur, 4200), lp(r.standard_normal(ns(0.5)), 220, 2) * np.exp(-tt(0.5) / 0.12) * 1.6)


def mine_bed(dur, r):
    """a wide salt hall: low air, far drips"""
    y = lp(colored(ns(dur), r, 1.0), 380, 2) * 0.35
    k = 0.4
    while k < dur - 0.3:
        c = drip(r, r.uniform(900, 1500)) * r.uniform(0.05, 0.12); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]; k += r.uniform(0.5, 1.2)
    return st(y)


def flood_bed(dur, r):
    return mx(mine_bed(dur, r), falls_roar(dur, r, 0.5), lapping(dur, r, 0.6))


def whirl_bed(dur, r):
    return mx(falls_roar(dur, r, 0.7), st(vortex(r, dur, 0.8)[: ns(dur)]))


def cues():
    C = []
    R = rng(1980)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    row = [(1, "lake", windy_bed, -31), (3, "calm", park_bed, -31), (5, "rig", windy_bed, -30), (7, "shore", park_bed, -31), (8, "mine", mine_bed, -33), (9, "flood", flood_bed, -29), (11, "whirl", whirl_bed, -27),
           (13, "shore2", park_bed, -31), (14, "mud", calm_bed, -34), (15, "bath", room, -36), (17, "salt", flood_bed, -31), (19, "gone", golden_bed, -33), (20, "canal", golden_bed, -31), (21, "falls", falls_roar, -26), (22, "full", golden_bed, -32), (23, "lake2", park_bed, -31)]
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

    # 1-3 the plug; the calm lake
    ev(4, "chain", "a chain taking the strain", lambda r: ratchet(r, 7, 0.09), -15, 0.1)
    ev(W["pulled"] - 5, "creak", "pull", lambda r: rope_creak(r, 0.35), -14, 0.15)
    ev(W["plug"] - 1, "plop", "out comes the plug", plop, -4, 0.2)
    ev(T.C1 - 2, "vortex", "the lake turns", lambda r: vortex(r, 1.2), -9, 0.2)
    ev(W["accident"] - 1, "gulp", "oops", lambda r: gulps(r, 1), -10, 0.1)
    for k in range(3):
        ev(108 + 11 * k, "gull", "gulls", lambda r: gull(r, r.uniform(1200, 1700)), -21, 0.3)
    ev(T.C3, "dive", "under water", lambda r: bubbles_diver(r, 1.1), -14, 0.15)
    # 4-7 the rig
    for k in range(4):
        ev(186 + 20 * k, "turn", "the drill turns", lambda r: ratchet(r, 6, 0.06), -18, 0.1)
    ev(W["drill"] - 6, "grind", "slower", lambda r: groan(r, 0.45), -12, 0.15)
    ev(W["stuck"] - 1, "clank", "stuck", lambda r: am(iron_clank(r, 240), G.push_thump(r) * 0.7), -5, 0.2)
    ev(308, "groan", "the rig leans", lambda r: groan(r, 1.0), -7, 0.25)
    for k in range(6):
        ev(342 + 4 * k, "steps", "running along the jetty", lambda r: am(step(r), knock(r) * 0.3), -15, 0.1)
    ev(T.C6, "groan", "going", lambda r: groan(r, 0.7), -9, 0.2)
    ev(W["sank"] - 2, "sink", "the tower goes under", lambda r: big_splash(r, 1.6), -5, 0.3)
    for k in range(3):
        ev(W["sank"] + 14 + 9 * k, "glug", "glug", lambda r: gulps(r, 2), -13, 0.15)
    ev(W["nothow"] - 2, "huh", "puzzled", lambda r: pop(r, 800), -16, 0.15)
    # 8-10 the mine
    ev(W["junius"] - 2, "chime", "Junius Gaddison", chime, -17, 0.35)
    for f, lv in ((W["heard"] + 2, -11), (W["banging"] - 1, -8), (W["banging"] + 7, -10)):
        ev(f, "bang", "banging far off", lambda r: drumhit(r, 120), lv, 0.5)
    for k, f in enumerate((604, 611, 622, 636, 648, 660, 671)):
        ev(f, "drum", "a drum bumps the wall", lambda r, k=k: am(drumhit(r, 130 + 17 * (k % 4)), splash(r, 0.4) * 0.4), -11 + (k % 2) * -3, 0.35)
    ev(W["towards"] + 6, "gasp", "a fright", lambda r: gasp(0.45, r), -14, 0.2)
    ev(W["raised"] - 2, "siren", "the alarm", lambda r: siren(r, 0.9), -11, 0.35)
    for k in range(7):
        ev(T.C10 + 4 * k, "wade", "running through water", lambda r: splash(r, 0.3, 2600), -15, 0.2)
    ev(T.C10B, "gate", "the cage gate", lambda r: am(iron_clank(r, 330), ratchet(r, 3, 0.05)), -9, 0.25)
    for k in range(8):
        ev(W["held"] - 7 + 2.3 * k, "pop", "one more", lambda r, k=k: pop(r, 700 + 90 * k), -17, 0.15)
    ev(W["eight"] + 2, "ding", "full", ding, -13, 0.25)
    # 11-14 the whirlpool
    ev(W["spin"] - 22, "vortex", "it begins to turn", lambda r: vortex(r, 1.5), -9, 0.2)
    ev(W["swallowed"] - 1, "gulp", "swallowed", lambda r: am(gulps(r, 3), G.push_thump(r) * 0.5), -7, 0.2)
    ev(W["second"] + 2, "groan", "a second rig", lambda r: groan(r, 0.7), -11, 0.2)
    for k in range(5):
        ev(W["elevenb"] + 4 * k, "barge", "barges go under", lambda r: am(splash(r, 0.5), knock(r) * 0.5), -11, 0.2)
    ev(T.C12B + 4, "crumble", "the car park breaks off", lambda r: am(crackle(r, 0.6, 110, 1400), G.push_thump(r)), -7, 0.2)
    ev(W["lot"] - 2, "toot", "a last car horn", lambda r: steam_toot(r, 0.35), -15, 0.2)
    ev(W["person"] - 2, "cheer", "everyone is out", lambda r: cheer(r, 1.1), -12, 0.3)
    ev(W["unluckily"], "squelch", "mud", squelch, -13, 0.1)
    for k in range(3):
        ev(984 + 8 * k, "flop", "a fish on the mud", lambda r: squelch(r, 0.16), -15, 0.1)
    ev(W["lake2"] - 2, "sag", "where is it", lambda r: slide_down(r, 0.45, 520, 220), -14, 0.2)
    # 15-16 the tub, the pizza
    ev(W["bathtub"] - 2, "quack", "a rubber duck", lambda r: quack(r, 420, 2), -15, 0.15)
    ev(1020, "bubbles", "bath water", lambda r: bubbles_diver(r, 1.2), -17, 0.15)
    ev(W["plug2"] - 1, "clink", "the plug", lambda r: pop(r, 1300), -14, 0.2)
    ev(W["salt2"] - 1, "ting", "salt", lambda r: ting(r, 2637, 0.5, 0.6), -14, 0.3)
    for k in range(3):
        ev(1088 + 8 * k, "turn", "the drill goes down", lambda r: ratchet(r, 5, 0.05), -15, 0.1)
    ev(W["hole"] - 1, "crack", "through", lambda r: am(snap(r), crackle(r, 0.3, 120, 1600) * 0.6), -6, 0.2)
    ev(W["pizza"] - 2, "tada", "a large pizza", lambda r: am(swell(r, 0.5, 600, 1500), ting(r, 2093, 0.4, 0.5) * 0.6), -13, 0.25)
    # 17-18 salt and water
    ev(W["fresh"] - 1, "trickle", "fresh water", lambda r: trickle(r, 1.4), -12, 0.15)
    ev(W["dissolves"] - 1, "fizz", "salt dissolving", lambda r: sizzle(r, 1.1), -14, 0.15)
    ev(W["more"] - 2, "pour", "more water", lambda r: am(splash(r, 1.0), trickle(r, 1.2)), -10, 0.2)
    ev(W["bigger"] - 1, "crack", "bigger", lambda r: crackle(r, 0.5, 100, 1500), -9, 0.2)
    ev(W["bigger2"] - 1, "crack", "bigger still", lambda r: am(crackle(r, 0.6, 130, 1400), G.push_thump(r) * 0.6), -8, 0.2)
    ev(W["got2"], "turnarrow", "round it goes", lambda r: spin(r, 1.3, 4.0), -13, 0.15)
    ev(W["ran2"] - 2, "pour", "more water", lambda r: big_splash(r, 0.9), -9, 0.2)
    # 19-22 gone, the sea, the falls
    ev(W["gone"] - 1, "glug", "the last of it", lambda r: gulps(r, 2), -11, 0.35)
    for k in range(5):
        ev(1402 + 10 * k, "chug", "the shrimp boat", lambda r: chug(r, 0.3, 7.0), -18, 0.15)
    ev(W["backwards"] - 2, "zip", "backwards", lambda r: zip_up(r, 0.4), -15, 0.2)
    ev(T.C20 + 1, "wave", "the sea comes in", lambda r: am(big_splash(r, 1.3), G.whoosh(1.0, r, 0.5, 200, 1800, 0.9, 0.3, 0.3)), -6, 0.3)
    ev(W["fifteen"] - 8, "rise", "fifteen floors", lambda r: fizz_up(r, 0.6, 160, 760), -12, 0.25)
    ev(W["high"] - 1, "ting", "high", lambda r: ting(r, 2349, 0.5, 0.6), -15, 0.35)
    ev(T.C22 + 4, "sip", "a sip", lambda r: gulps(r, 1), -12, 0.1)
    ev(W["salty"] - 2, "spit", "salty", lambda r: am(splash(r, 0.35, 5000), huff(r, 0.3)), -10, 0.1)
    # 23 the barges: one pop each, on the frame it breaks the surface
    for k, f in enumerate(T.POPS):
        ev(f - 1, "barge_pop", f"barge {k + 1} is back", lambda r, k=k: am(cork(r) * 0.9, splash(r, 0.55)), -9 - (k % 3), 0.25)
    # 24-25
    ev(W["investigators"] + 4, "paper", "a clipboard", lambda r: papers(r, 0.5), -18, 0.1)
    ev(W["fault"] - 1, "huh", "no idea", lambda r: pop(r, 700), -15, 0.15)
    ev(W["evidence"] - 2, "paper", "papers", lambda r: papers(r, 0.5), -16, 0.1)
    ev(W["gone2"] - 1, "drip", "drip", lambda r: drip(r, 900), -14, 0.2)
    ev(T.C25 + 1, "vortex", "down the drain", lambda r: vortex(r, 1.1), -10, 0.2)
    ev(W["drain"] + 12, "plop", "the last gulp", lambda r: gulps(r, 3), -7, 0.2)
    ev(W["drain"] + 30, "ting", "a last wink", lambda r: ting(r, 2093, 0.5, 0.6), -15, 0.35)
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
