# Every sound effect + ambience bed of "He Flew a Lawn Chair to 16,000 Feet" (lawnchair) as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB =
# -6 dB under their naive level, beds not reduced). Balloons, wind, jet, sparks and radio are synthesized here.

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



# ================================================================ balloons, sky, street
def balloon_pop(r, big=1.0):
    """a big weather balloon bursting: a sharp crack, a low thump, a flap of rubber"""
    t = tt(0.6)
    y = hp(r.standard_normal(len(t)), 900, 1) * np.exp(-t / 0.012) * 2.2
    y += np.sin(2 * np.pi * (70 + 120 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.07) * 1.5 * big
    y += bp(r.standard_normal(len(t)), 300, 1400, 1) * np.abs(np.sin(2 * np.pi * 23 * t)) * np.exp(-t / 0.14) * 0.5
    return fades(y, 0.0003, 0.1)


def rubber(r, dur=0.4, f0=420.0, f1=760.0):
    """a squeak of stretched latex"""
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur) * (1 + 0.03 * smooth_noise(len(t), r, 30.0))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h for h in range(1, 7)) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 37 * t)))
    return fades(bp(y, 500, 3800, 1) * np.sin(np.pi * t / dur) ** 0.7, 0.01, 0.06)


def hiss(r, dur=0.9):
    """helium from the bottle, the note rising as the balloon fills"""
    t = tt(dur)
    y = hp(r.standard_normal(len(t)), 3000, 2) * (0.6 + 0.4 * t / dur)
    f = 240 + 260 * t / dur
    y += np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12
    return fades(y, 0.03, 0.1)


def fizz_up(r, dur=0.8, f0=180.0, f1=900.0):
    """whoosh upward with a rising tone"""
    t = tt(dur)
    f = f0 * (f1 / f0) ** ((t / dur) ** 1.2)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    return fades(am(y, G.whoosh(dur, r, dur * 0.4, 300, 2600, 0.9, 0.2, 0.2)), 0.02, 0.2)


def jet_by(r, dur=1.4):
    """an airliner crossing: a roar that swells and drops in pitch, a faint turbine whine on top"""
    t = tt(dur)
    k = t / dur
    env = np.exp(-((k - 0.42) / 0.26) ** 2)
    roar = lp(colored(len(t), r, 1.0), 1500, 1) * 1.6
    f = 2300 * (1.12 - 0.3 / (1 + np.exp(-(k - 0.45) * 14)))
    whine = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.07 + np.sin(2 * np.pi * np.cumsum(f * 0.502) / SR) * 0.08
    x = fades((roar + whine) * env, 0.05, 0.2)
    p = np.linspace(0.8, -0.8, len(x))
    return np.vstack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)])


def radio_talk(r, dur=1.0):
    """a pilot on the radio: squelch click, a nasal mumble, squelch tail (no words)"""
    y = G.babble(dur, r, 128, 1.0, 6.0, 0.9, fmax=3000)
    y = bp(y / max(1e-9, np.abs(y).max()), 500, 2400, 2)
    y = np.tanh(y * 5) * 0.5 + bp(r.standard_normal(len(y)), 900, 3000, 1) * 0.06
    c = hp(r.standard_normal(ns(0.05)), 1500, 1) * 0.5
    return fades(np.concatenate([c, y, c * 0.8]), 0.002, 0.02)


def zap(r, dur=0.5):
    """power-line arcing: a harsh mains buzz torn into bursts, with bright snaps"""
    t = tt(dur)
    buzz = np.sign(np.sin(2 * np.pi * 120 * t)) * (0.5 + 0.5 * np.sign(smooth_noise(len(t), r, 28.0)))
    y = bp(buzz, 300, 5200, 1) * 0.9 + hp(r.standard_normal(len(t)), 3500, 2) * (np.abs(np.sin(2 * np.pi * 60 * t)) ** 6) * 0.9
    return fades(am(y * np.exp(-t / (dur * 0.6)), crackle(r, dur * 0.8, 90, 3000) * 0.8), 0.001, 0.08)


def power_down(r, dur=0.8):
    """lamps and fridge dying away"""
    t = tt(dur)
    f = 240 * (0.22) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h for h in range(1, 8)) * (1 - t / dur) ** 0.8
    return fades(am(G.clink(r, 700, 0.08, 0.5) * 0.8, lp(y, 1600, 1)), 0.003, 0.15)


def siren(r, dur=0.7):
    """a short dying police siren, a little way off"""
    t = tt(dur)
    f = 520 + 420 * np.sin(np.pi * np.minimum(1, t / dur * 1.15)) ** 0.8
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h ** 1.2 for h in range(1, 8))
    return fades(lp(y, 2600, 1), 0.04, 0.2)


def teeth(r, dur=0.9):
    """chattering teeth"""
    out = np.zeros(ns(dur + 0.1))
    k = 0.0
    while k < dur:
        c = G.clink(r, r.uniform(1500, 2000), 0.03, 0.4) * r.uniform(0.5, 1.0); i = ns(k); out[i:i + len(c)] += c[: len(out) - i]
        k += 0.062 if int(k / 0.35) % 2 == 0 else 0.07
    return out


def shiver(r, dur=0.7):
    return am(G.babble(dur, r, 210, 1.05, 11.0, 1.0, fmax=1800) * np.abs(np.sin(2 * np.pi * 9 * tt(dur)))[: ns(dur)], np.zeros(1))


def bite(r):
    """a crunchy bite"""
    return am(crackle(r, 0.12, 160, 1800), bp(r.standard_normal(ns(0.14)), 500, 2400, 1) * np.exp(-tt(0.14) / 0.04) * 0.8)


def page(r):
    return fades(hp(r.standard_normal(ns(0.22)), 2200, 1) * np.sin(np.pi * tt(0.22) / 0.22) ** 2 * (0.6 + 0.4 * smooth_noise(ns(0.22), r, 60.0)), 0.01, 0.04)


def chair_creak(r, dur=0.5):
    """webbing and aluminium"""
    return am(G.creak(dur, r, 70, 130, scale=1.4), np.concatenate([np.zeros(ns(0.1)), ting(r, 1850, 0.06, 0.4) * 0.3]))


def heave(r):
    """small air people pushing: a little high 'hup'"""
    return am(G.oof(r, "oof", 330, 1.35), np.concatenate([np.zeros(ns(0.03)), G.oof(r, "oof", 392, 1.45) * 0.8]))


# ---------------- beds
def card_bed(dur, r):
    return st(G.breeze(dur, r, 0.4, 0.06, 900))


def yard_bed(dur, r):
    """a garden in summer: birds, a far lawn mower"""
    t = tt(dur)
    mower = lp(np.sign(np.sin(2 * np.pi * 52 * t + 2 * smooth_noise(len(t), r, 1.0))), 420, 1) * 0.05
    return mx(st(G.breeze(dur, r, 0.35, 0.05, 800)), st(G.bird_chirps(dur, r, 0.5, "sparrow")) * 0.35, st(mower))


def sky_bed(dur, r):
    """high up: a steady open wind"""
    return mx(st(G.breeze(dur, r, 0.9, 0.3, 1300)), st(chairs(dur, r)) * 0.12)


def chairs(dur, r):
    y = np.zeros(ns(dur)); k = r.uniform(0.2, 0.8)
    while k < dur - 0.6:
        c = G.creak(0.4, r, 50, 80, scale=1.2); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]; k += r.uniform(1.2, 2.4)
    return y


def cold_bed(dur, r):
    """thin, whistling wind"""
    t = tt(dur)
    w = bp(r.standard_normal(len(t)), 900, 1300, 2) * (0.5 + 0.5 * smooth_noise(len(t), r, 1.6))
    return mx(st(G.breeze(dur, r, 1.0, 0.45, 1500)), st(w) * 0.5)


def pool_bed(dur, r):
    return mx(lapping(dur, r, 1.0), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.2)


def cockpit_bed(dur, r):
    t = tt(dur)
    return mx(st(lp(colored(len(t), r, 1.0), 700, 1)), st(np.sin(2 * np.pi * 218 * t) * 0.04))


def shop_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.3, 0.04, 500)), st(G.creak(dur, r, 20, 30, scale=0.6)[: ns(dur)]) * 0.05)


def dusk_bed(dur, r):
    return mx(golden_bed(dur, r), st(np.sin(2 * np.pi * 120 * tt(dur))) * 0.015)


def hall_bed(dur, r):
    return mx(B._murmur(dur, r, 6) * 0.4, st(G.breeze(dur, r, 0.3, 0.04, 600)))


def cues():
    C = []
    R = rng(1982)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_hook", "open wind over the city (hook)", sky_bed, -29),
        (S(2)[0] - 4, S(3)[0] + 4, "amb_yard", "the garden (shot 2)", yard_bed, -31),
        (S(3)[0] - 4, S(5)[0] + 4, "amb_rooms", "eye test and store (shots 3-4)", shop_bed, -35),
        (S(5)[0] - 4, S(7)[0] + 4, "amb_evening", "the garden in the evening (shots 5-6)", golden_bed, -32),
        (S(7)[0] - 4, S(9)[0] + 4, "amb_morning", "the garden in the morning (shots 7-8)", yard_bed, -31),
        (S(9)[0] - 4, S(10)[0] + 4, "amb_launch", "wind rushing past (shot 9)", sky_bed, -27),
        (S(10)[0] - 4, S(11)[0] + 4, "amb_why", "a calm garden (shot 10)", calm_bed, -34),
        (S(11)[0] - 4, S(12)[0] + 4, "amb_pool", "the pool (shot 11)", pool_bed, -31),
        (S(12)[0] - 4, S(14)[0] + 4, "amb_sky", "climbing (shots 12-13)", sky_bed, -29),
        (S(14)[0] - 4, S(15)[0] + 4, "amb_cold", "freezing wind (shot 14)", cold_bed, -28),
        (S(15)[0] - 4, S(16)[0] + 4, "amb_cockpit", "in the cockpit (shot 15)", cockpit_bed, -31),
        (S(16)[0] - 4, S(20)[0] + 4, "amb_high", "three miles up (shots 16-19)", sky_bed, -29),
        (S(20)[0] - 4, S(21)[0] + 4, "amb_sink", "a soft evening wind (shot 20)", card_bed, -32),
        (S(21)[0] - 4, S(22)[0] + 4, "amb_street", "the street at dusk (shot 21)", dusk_bed, -32),
        (S(22)[0] - 4, W["dark"] - 1, "amb_living", "the neighbours' room (shot 22)", room, -33),
        (S(23)[0] - 4, S(24)[0] + 4, "amb_police", "the dark street (shot 23)", golden_bed, -32),
        (S(24)[0] - 4, S(26)[0] + 4, "amb_office", "the officials' office: a clock (shots 24-25)", study_bed, -34),
        (S(26)[0] - 4, S(27)[0] + 4, "amb_museum", "the museum hall (shot 26)", hall_bed, -31),
        (S(27)[0] - 4, S(28)[0] + 4, "amb_press", "reporters in the garden (shot 27)", street_bed, -32),
        (S(28)[0] - 4, T.TOTAL, "amb_end", "a warm wind at sunset (shot 28)", card_bed, -31),
    ]
    for (a, b, name, desc, gen, lvl) in beds:
        a = max(0, a)
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.25, 0.35), lvl, "bed", send=0.0, group=name))

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(max(0, f)), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -9, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -20, 0.1, 0.07)
    for i in T.XFADE:
        ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -19, 0.15, 0.32)

    # 1 hook: he is already up there
    ev(2, "creak", "the chair swings", chair_creak, -18, 0.2)
    ev(10, "gull", "a startled gull", lambda r: gull(r, 1650), -18, 0.3)
    ev(W["lawn"] - 2, "squeak", "the balloons rub together", lambda r: rubber(r, 0.35), -18, 0.2)
    ev(W["three"], "pullback", "back to all the balloons", lambda r: fizz_up(r, 1.0, 160, 620), -15, 0.25)
    # 2-3
    ev(W["always"] - 2, "toy", "the toy plane dips and climbs", lambda r: zip_up(r, 0.5), -21, 0.2)
    ev(W["fly"] - 2, "chime", "fly: a sparkle", chime, -17, 0.3)
    ev(W["good"] - 2, "no", "not good enough: the cross", lambda r: am(knock(r), np.concatenate([np.zeros(ns(0.12)), knock(r)]), pop(r, 800) * 0.6), -13, 0.2)
    # 4 the store
    for k in range(5):
        ev(S(4)[0] + 6 + 9 * k, "steps", "he walks in", lambda r: step(r), -21, 0.1)
    ev(W["bought"] - 2, "coins", "he pays", lambda r: coins(r, 4), -17, 0.2)
    ev(W["balloons"] - 3, "squeak", "out comes a limp balloon", lambda r: rubber(r, 0.45, 300, 520), -15, 0.2)
    # 5-6 balloons
    ev(S(5)[0] + 2, "hiss", "helium", lambda r: hiss(r, 0.55), -19, 0.1)
    ev(W["taller"] - 2, "squeak", "taller than him: '!'", lambda r: am(rubber(r, 0.35, 380, 900), pop(r, 1300) * 0.7), -14, 0.2)
    for k in range(9):
        ev(W["tied"] + 4 * k, "bonk", "one more balloon joins", lambda r, k=k: am(rubber(r, 0.14, 420 + 45 * k, 560 + 60 * k), ting(r, 784 * 1.0595 ** (2 * k), 0.12, 0.35)), -18, 0.2)
    ev(W["tied2"] - 2, "rope", "the rope is pulled tight", lambda r: G.creak(0.4, r, 110, 170, scale=1.2), -17, 0.15)
    ev(W["jeep"] - 1, "jeep", "his Jeep: two pats on the bonnet", lambda r: am(G.push_thump(r), np.concatenate([np.zeros(ns(0.13)), G.push_thump(r)])), -15, 0.15)
    # 7 the plan
    ev(W["theplan"] - 1, "pop", "the thought pops up", lambda r: pop(r, 1500), -18, 0.15)
    ev(W["float"] - 2, "float", "floating gently", lambda r: swell(r, 1.0, 420, 840), -19, 0.25)
    ev(W["sandwiches"] - 1, "bite", "a bite", bite, -14, 0.1)
    ev(W["sandwiches"] + 5, "chime", "perfect", lambda r: ting(r, 2349, 0.3, 0.5), -21, 0.3)
    # 8 the rope
    ev(W["thenrope"] - 2, "fray", "strands ping apart", lambda r: am(G.creak(0.4, r, 150, 260, scale=1.2), twang(r, 900, 0.2) * 0.4, np.concatenate([np.zeros(ns(0.16)), twang(r, 1200, 0.2) * 0.5])), -14, 0.15)
    ev(W["snapped"] - 1, "snap", "the rope snaps", lambda r: am(snap(r, 1.4), twang(r, 190, 0.5) * 0.9, G.push_thump(r) * 0.7), -7, 0.3)
    # 9 up
    ev(S(9)[0], "launch", "and he is gone", lambda r: fizz_up(r, 1.1, 150, 1100), -10, 0.25)
    ev(W["shot"] + 2, "gasp", "the neighbours", lambda r: gasp(0.7, r), -19, 0.2)
    ev(W["up"] + 3, "yell", "he yells", lambda r: G.whoa(r, 250, 0.6), -16, 0.3)
    # 10 why
    ev(W["lighter"] - 4, "tip", "the scale tips", lambda r: am(G.creak(0.35, r, 90, 140, scale=0.8), zip_up(r, 0.35) * 0.4), -17, 0.2)
    ev(W["lighter"] + 8, "ting", "up it goes", lambda r: ting(r, 1760, 0.35, 0.5), -20, 0.3)
    for k in range(4):
        ev(W["sotheair"] + 3 * k, "pop", "air people pop in", lambda r, k=k: pop(r, 1000 + 220 * k), -22, 0.15)
    ev(W["shoves"] - 1, "heave", "a shove", heave, -12, 0.2)
    ev(W["upward"] - 2, "heave", "and upward", lambda r: fizz_up(r, 0.6, 240, 900), -17, 0.2)
    # 11 the beach ball
    ev(W["ball"] - 2, "squeak", "pushing the ball down", lambda r: rubber(r, 0.4, 520, 360), -17, 0.1)
    ev(W["under"] - 2, "bubbles", "under water", lambda r: trickle(r, 0.8), -16, 0.1)
    ev(W["go"] - 1, "whoop", "it shoots out", lambda r: am(splash(r, 0.8), fizz_up(r, 0.5, 260, 1200) * 0.8), -9, 0.25)
    # 12-13
    for k in range(7):
        ev(W["fortytwo2"] - 2 + k, "flip", "balloons turn into beach balls", lambda r, k=k: am(pop(r, 700 + 160 * k), rubber(r, 0.1, 500 + 60 * k, 700 + 60 * k) * 0.5), -20, 0.2)
    ev(W["passed"] - 2, "gull", "gulls left behind", lambda r: gull(r, 1500), -18, 0.3)
    ev(W["onet"] + 8, "gull", "another", lambda r: gull(r, 1250), -21, 0.3)
    ev(W["thenten"] - 3, "rise", "through the clouds", lambda r: fizz_up(r, 1.0, 200, 700), -16, 0.3)
    # 14 cold
    ev(S(14)[0] + 4, "teeth", "chattering teeth", lambda r: teeth(r, 1.1), -18, 0.1)
    ev(W["freezing"] - 2, "shiver", "a shiver and a tinkle of ice", lambda r: am(shiver(r, 0.6), chime(r, (2637.0, 3136.0, 3951.0), 0.05) * 0.4), -17, 0.2)
    # 15-16
    ev(W["pilots"] - 3, "double", "the pilots look again: '!'", lambda r: pop(r, 1400), -16, 0.15)
    ev(W["reporting"] - 3, "radio", "on the radio", lambda r: radio_talk(r, 0.75), -17, 0.05)
    ev(S(16)[0] - 4, "jet", "the airliner goes by", lambda r: jet_by(r, 1.5), -12, 0.2)
    # 17
    ev(W["down"] - 2, "gulp", "a long way down", lambda r: slide_down(r, 0.6, 620, 170), -18, 0.25)
    ev(W["balloons2"] - 2, "idea", "an idea", chime, -16, 0.3)
    # 18 pops
    ev(W["pulled"] - 1, "pull", "out comes the pellet gun", lambda r: G.whoosh(0.3, r, 0.1, 500, 2500, 0.9, 0.1, 0.1), -17, 0.1, 0.1)
    ev(W["gun"] - 1, "click", "click", lambda r: am(G.clink(r, 1500, 0.06, 0.7), np.concatenate([np.zeros(ns(0.07)), G.clink(r, 1100, 0.06, 0.7)])), -15, 0.1)
    for f in (W["carefully"] + 8, W["popping"] - 1, W["them"] - 1):
        ev(f, "balloon_pop", "a balloon bursts", balloon_pop, -7, 0.3)
    # 19 the gun
    ev(W["itworked"] - 1, "chime", "it worked", chime, -16, 0.3)
    ev(W["dropped"] - 1, "fall", "the gun falls away", lambda r: slide_down(r, 0.9, 900, 180), -14, 0.3)
    # 20
    ev(W["allhe"] + 4, "creak", "only the chair creaks", chair_creak, -17, 0.2)
    ev(W["sit"] + 6, "creak", "again", chair_creak, -19, 0.2)
    ev(W["sank"] - 2, "sag", "sinking", lambda r: slide_down(r, 0.6, 380, 190), -19, 0.2)
    # 21-22 the wires
    ev(W["power"] - 2, "zap", "into the power lines", lambda r: zap(r, 0.6), -8, 0.25)
    ev(W["power"] + 5, "zap", "and again", lambda r: zap(r, 0.35), -13, 0.25)
    ev(W["neighborhood"] + 2, "tv", "the neighbours laugh at the television", lambda r: laugh(0.6, r, 5), -22, 0.1)
    ev(W["dark"] - 2, "dark", "the lights go out", power_down, -10, 0.15)
    ev(W["dark"] + 4, "pop", "a '?'", lambda r: pop(r, 900), -20, 0.1)
    # 23 police
    ev(W["climbed"] - 2, "rope", "down the rope", lambda r: G.creak(0.5, r, 90, 150, scale=1.1), -18, 0.15)
    ev(W["down2"] + 3, "land", "two feet on the ground", lambda r: G.push_thump(r), -15, 0.1)
    ev(W["scratch"] - 2, "chime", "without a scratch", chime, -17, 0.3)
    ev(W["thepolice"] - 3, "siren", "the police", lambda r: siren(r, 0.7), -15, 0.3)
    ev(W["waiting"] - 2, "pop", "'!'", lambda r: pop(r, 1100), -19, 0.1)
    # 24-25 the law
    ev(W["knew"] - 1, "knock", "a knuckle on the desk", lambda r: knock(r), -16, 0.2)
    ev(W["law"] - 2, "knock", "the law", lambda r: am(knock(r), np.concatenate([np.zeros(ns(0.11)), knock(r)])), -16, 0.2)
    for k in range(4):
        ev(W["theyjust"] + 7 * k, "page", "leafing through the law books", page, -18, 0.1)
    ev(W["which"] - 2, "pop", "which one? a '?'", lambda r: pop(r, 950), -17, 0.1)
    ev(W["fined"] - 1, "stamp", "fined", lambda r: G.hammer_hit(r, 0.6), -13, 0.2)
    ev(W["dollars"] - 3, "coins", "he pays up", lambda r: coins(r, 7), -16, 0.2)
    # 26-27
    ev(W["smithsonian"] - 2, "sparkle", "in the Smithsonian", chime, -15, 0.35)
    for f in (W["when"] + 4, W["asked"] + 8, W["why"] + 2):
        ev(f, "camera", "a camera flash", lambda r: am(G.clink(r, 2100, 0.05, 0.6), page(r) * 0.4), -18, 0.1)
    ev(W["around"] - 1, "laugh", "the reporters laugh", lambda r: laugh(0.55, r, 6), -20, 0.15)
    # 28
    ev(W["strange"] - 2, "bite", "the last sandwich", bite, -15, 0.1)
    ev(W["exactly"] - 4, "pullback", "back to all the balloons", lambda r: fizz_up(r, 1.2, 150, 520), -17, 0.3)
    ev(W["flew2"] + 10, "gull", "one last gull", lambda r: gull(r, 1400), -17, 0.35)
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
