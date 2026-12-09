# Every sound effect + ambience bed of "Fixed by a Bird" (Japan's bullet train booming out of tunnels, the engineer
# Eiji Nakatsu who watched birds, the kingfisher's dive, the long beak-shaped nose, the owl-feather pantograph) as a cue
# list timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py
# (events placed SFX_DB = -6 dB under their naive level, beds not reduced). The tunnel boom, the passing train, the
# kingfisher's call, the owl's hoot and the small splash are synthesized here.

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


# ================================================================ Magdeburg sounds
def am(*xs):
    """sum mono clips of different lengths (zero-padded)"""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs:
        out[:len(x)] += x
    return out


def whinny(r, dur=1.1, f0=None, sad=False, rise=False):
    """a horse's neigh: a high whinnying tone with fast vibrato falling to a nickering stutter, through nasal formants"""
    t = tt(dur)
    f0 = f0 or r.uniform(520, 640)
    u = t / dur
    if rise:   # a puzzled, rising whinny
        cont = 0.75 + 0.6 * u ** 1.5
    elif sad:  # a sagging one
        cont = 1.0 - 0.45 * u
    else:
        cont = np.interp(u, [0, 0.12, 0.45, 1.0], [0.9, 1.45, 1.2, 0.55])
    vib = 1 + 0.06 * np.sin(2 * np.pi * (11 + 4 * u) * t) * np.minimum(1, u * 6)
    stut = np.where(u > 0.55, 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 14 * t)), 1.0)
    ph = 2 * np.pi * np.cumsum(f0 * cont * vib) / SR
    y = sum(np.sin(h * ph) / h ** 1.1 for h in range(1, 16))
    y = bp(y, 700, 1300, 2) + 0.7 * bp(y, 1900, 2900, 2) + 0.3 * bp(y, 3300, 4300, 2)
    y += bp(r.standard_normal(len(t)), 1500, 5000, 1) * 0.12
    env = np.sin(np.pi * np.minimum(1, u * 1.02)) ** 0.5 * stut
    return fades(y * env, 0.02, 0.12)


def snort(r, dur=0.4):
    """a horse blowing through its nose: a fluttering breathy burst"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 200, 2200, 1) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 34 * t)))
    y *= np.exp(-t / (dur * 0.4)) * (1 - np.exp(-t / 0.02))
    return fades(y, 0.005, 0.08)


def clop(r, f=None):
    """one hoof on cobbles"""
    f = f or r.uniform(700, 1100)
    return am(modal(0.14, [(f, 1.0, 0.02), (f * 2.3, 0.5, 0.012), (f * 0.45, 0.6, 0.03)], r), hp(r.standard_normal(ns(0.02)), 2500, 2) * 0.4)


def hooves(r, n=8, gap=0.11, jit=0.03):
    """stamping and scrabbling hooves"""
    out = np.zeros(ns(gap * n + 0.3))
    for k in range(n):
        c = clop(r) * r.uniform(0.5, 1.0); i = ns(max(0, gap * k + r.uniform(-jit, jit))); out[i:i + len(c)] += c[: len(out) - i]
    return out


def whip(r):
    """a whip crack: a swish up into a sharp supersonic snap"""
    sw = G.whoosh(0.3, r, 0.24, 600, 3200, 0.7, 0.04, 0.3)
    t = tt(0.08)
    snap = hp(r.standard_normal(len(t)), 1500, 2) * np.exp(-t / 0.006) * 2.5
    out = np.zeros(ns(0.45))
    out[: len(sw)] += sw * 0.5
    i = ns(0.25); out[i:i + len(snap)] += snap[: len(out) - i]
    return fades(out, 0.002, 0.05)


def hyah(r, base=None):
    """a driver's shout"""
    return G.hurrah(r, base or r.uniform(105, 135), r.uniform(0.95, 1.05))


def strain_bed(dur, r, level=1.0):
    """two teams pulling: chains groaning, hooves scrabbling, harness creak"""
    y = G.chain_groan(dur, r, 0.6, 1.0, 20, 34) * 0.8 * level
    k = r.uniform(0.0, 0.3)
    while k < dur - 0.4:
        c = hooves(r, int(r.integers(2, 5)), 0.13) * 0.35 * level; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.35, 0.8)
    cr = G.creak(dur, r, 40, 70, scale=0.8) * 0.25 * level
    return mx(st(y), st(cr[: len(y)]))


def square_bed(dur, r, level=1.0, horses=True):
    """the town square, 1654: breeze, a crowd talking, sparrows, a horse shifting its feet now and then"""
    y = np.zeros(ns(dur))
    if horses:
        k = r.uniform(0.4, 1.5)
        while k < dur - 0.6:
            c = (snort(r) * 0.25 if r.uniform() < 0.4 else hooves(r, 2, 0.2) * 0.2); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
            k += r.uniform(1.4, 3.0)
    return mx(st(G.breeze(dur, r, 0.4 * level, 0.1, 800)), B._murmur(dur, r, 8) * 0.4 * level, st(G.bird_chirps(dur, r, 0.3, "sparrow")) * 0.2, st(y))


def tense_bed(dur, r):
    return mx(square_bed(dur, r, 0.7), strain_bed(dur, r, 0.8))


def museum_bed(dur, r):
    """a quiet gallery: a soft room tone, a far footstep, a low hum"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 450, 2) * 0.25 + np.sin(2 * np.pi * 100 * t) * 0.01
    k = 0.3
    while k < dur - 0.3:
        c = G.stroll_step(r, 0.2) * 0.08; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.5, 0.8)
    return mx(st(y), B._murmur(dur, r, 2) * 0.08)


def golden_square(dur, r):
    return mx(st(G.breeze(dur, r, 0.3, 0.05, 600)), st(G.crickets(dur, r, 3)) * 0.2, st(G.bird_chirps(dur, r, 0.25, "sparrow")) * 0.2)


def pump_stroke(r):
    """one stroke of the hand pump: the leather piston wheezes, the lever creaks, a little valve clicks"""
    t = tt(0.55)
    wh = bp(r.standard_normal(len(t)), 500, 3000, 1) * np.sin(np.pi * np.clip(t / 0.4, 0, 1)) ** 1.5 * 0.5
    cr = G.creak(0.4, r, 140, 210, scale=1.0) * 0.4
    tick = G.clink(r, 2600, 0.05, 0.7) * 0.4
    return fades(am(wh, cr, np.concatenate([np.zeros(ns(0.4)), tick])), 0.01, 0.08)


def hiss(r, dur=1.6):
    """air rushing back in through the valve: a thin hiss that swells then dies"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 3500, 9000, 2) * np.interp(t, [0, 0.12, dur * 0.7, dur], [0, 1, 0.8, 0])
    y += bp(r.standard_normal(len(t)), 900, 2000, 2) * 0.15 * np.interp(t, [0, dur], [1, 0])
    return fades(y, 0.01, 0.1)


def tap_squeak(r):
    """the little brass tap turned: a short metallic squeak"""
    return G.creak(0.3, r, 380, 620, G.SMALLMETAL, scale=1.0) * 0.8


def copper_clang(r):
    """the two copper bowls drop apart onto the table: a ringing copper clang and a wooden thud"""
    ring = modal(1.6, [(612.0, 1.0, 0.5), (1430.0, 0.6, 0.3), (2380.0, 0.4, 0.18), (3610.0, 0.2, 0.1)], r)
    ring2 = modal(1.6, [(655.0, 0.8, 0.45), (1515.0, 0.5, 0.28), (2490.0, 0.3, 0.15)], r)
    thud = G.clink(r, 160, 0.3, 0.3) * 1.2
    out = am(ring * 0.7, thud)
    i = ns(0.06); out[i:i + len(ring2)] += ring2[: len(out) - i] * 0.6
    return fades(out, 0.001, 0.3)


def scrape(r, dur=0.6):
    """copper sliding on wood"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 400, 2500, 1) * (0.55 + 0.45 * smooth_noise(len(t), r, 3.0))
    return fades(y * 0.6, 0.05, 0.12)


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


def press_ticks(r, n=10, gap=0.07):
    """the little arrows arriving one by one: soft pitched ticks"""
    out = np.zeros(ns(gap * n + 0.3))
    for k in range(n):
        c = G.clink(r, 1800 + 120 * k, 0.07, 0.6) * 0.5; i = ns(gap * k); out[i:i + len(c)] += c[: len(out) - i]
    return out


def press_swirl(r, dur=1.4):
    """the whole sky leaning in: a low rising wind whoosh"""
    return G.whoosh(dur, r, dur * 0.75, 200, 1100, 1.0, 0.35, 0.1)


def thump(r):
    """a bag of sugar landing on a fingertip: a soft papery thump"""
    return am(G.clink(r, 140, 0.2, 0.2) * 1.2, crackle(r, 0.25, 160, 2500)[: ns(0.25)] * 0.3)


def zap(r, big=1.0):
    """a Leyden jar discharge: a sharp crack, a short buzzing crackle and a low thump"""
    t = tt(0.5)
    crack = hp(r.standard_normal(ns(0.012)), 2500, 2) * np.exp(-np.arange(ns(0.012)) / ns(0.003))
    buzz = np.sign(np.sin(2 * np.pi * 120 * t)) * np.exp(-t / 0.08) * 0.25
    body = lp(r.standard_normal(len(t)), 160, 2) * np.exp(-t / 0.05) * 1.2 * big
    return am(crack * 1.4, buzz, body, crackle(r, 0.35, 140, 3000) * 0.6)


def whir(r, dur=2.0):
    """the friction globe turning against a leather pad: a squeaky rubbing hum, with the crank's tick"""
    t = tt(dur)
    rot = 3.2
    y = bp(r.standard_normal(len(t)), 600, 3200, 1) * (0.45 + 0.35 * np.sin(2 * np.pi * rot * t) ** 2) * 0.5
    y += np.sin(2 * np.pi * (180 + 8 * np.sin(2 * np.pi * rot * t)) * t) * 0.08
    k = 0.05
    while k < dur - 0.1:
        c = G.clink(r, 900, 0.03, 0.5) * 0.25; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += 1 / rot
    return fades(y, 0.08, 0.2)


def jump_land(r, people=40, spread=0.06):
    """a crowd landing from a startled hop: many soft thuds plus cloth flap"""
    out = np.zeros(ns(0.6))
    for _ in range(people):
        c = G.boot(r, r.uniform(0.3, 0.8)) * r.uniform(0.3, 0.7); i = ns(r.uniform(0, spread)); out[i:i + len(c)] += c[: len(out) - i]
    return am(out, bp(r.standard_normal(ns(0.25)), 900, 4000, 1) * np.exp(-np.arange(ns(0.25)) / ns(0.06)) * 0.3)


def yelp_crowd(r, n=10, base=230):
    """a crowd's 'ow!': many short yelps"""
    out = np.zeros(ns(0.8))
    for _ in range(n):
        c = G.oof(r, "oof", base * r.uniform(0.8, 1.4)) * r.uniform(0.4, 0.9); i = ns(r.uniform(0, 0.1)); out[i:i + len(c)] += c[: len(out) - i]
    return out


# ================================================================ the hovercraft
def oar(r):
    """one oar stroke: a dip and a soft wooden knock in the rowlock"""
    return am(splash(r, 0.45, 2200) * 0.5, np.r_[np.zeros(ns(0.05)), knock(r) * 0.35])


def coin(r, n=2):
    """a couple of coins dropped into a nearly empty tin"""
    out = np.zeros(ns(0.2 * n + 0.6))
    for k in range(n):
        c = ting(r, r.uniform(3000, 3600), 0.25, 0.5); i = ns(0.18 * k); out[i:i + len(c)] += c[: len(out) - i]
    return out


def tin(r):
    """a tin can set down: a hollow clank"""
    return modal(0.5, [(690.0, 1.0, 0.09), (1530.0, 0.6, 0.05), (2810.0, 0.35, 0.03)], r)


def fan(dur, r, level=1.0, spray=0.6):
    """the hovercraft: an aero engine's buzz, the big fan's blade throb, a roar of air and spray hiss"""
    n = ns(dur)
    t = np.arange(n) / SR
    f0 = 52.0 * (1 + 0.01 * np.sin(2 * np.pi * 0.3 * t))
    ph = 2 * np.pi * np.cumsum(f0) / SR
    buzz = sum(np.sin(h * ph) / h ** 0.8 for h in range(1, 14)) * 0.25
    roar = bp(r.standard_normal(n), 120, 1500, 2) * (0.75 + 0.25 * np.sin(2 * np.pi * 13.0 * t))
    hissy = hp(r.standard_normal(n), 2500, 2) * spray * 0.35
    return fades((buzz + roar + hissy) * level, 0.4, 0.5)


def drone(dur, r):
    """Bleriot's little engine: a buzzing three-cylinder putter, passing by"""
    t = tt(dur)
    f = 34.0 * 2 ** (-(1 / (1 + np.exp(-(t - dur / 2) / (dur * 0.1)))) * 1.2 / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h ** 0.6 for h in range(1, 30)) * 0.15 + bp(r.standard_normal(len(t)), 300, 2500, 1) * 0.1
    g = 1 / (1 + ((t - dur / 2) / (dur * 0.35)) ** 2)
    return fades(y * (0.3 + 0.7 * g), 0.3, 0.4)


def river_bed(dur, r):
    """the Norfolk river: water lapping at the staithe, a breeze, birds in the reeds"""
    return mx(lapping(dur, r, 0.8), st(G.breeze(dur, r, 0.4, 0.12, 900)), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.3)


def day_room(dur, r):
    """a quiet university room by day: soft air, a slow clock, a few sparrows outside"""
    t = tt(dur)
    y = np.zeros(len(t))
    k = 0.4
    while k < dur:
        c = G.clink(r, 2500 if int(k) % 2 else 2100, 0.03, 0.6) * 0.18
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += 1.0
    return mx(room(dur, r), st(y), st(G.bird_chirps(dur, r, 0.2, "sparrow")) * 0.12)


def dark_bed(dur, r):
    """the power is out: only the crickets"""
    return st(G.crickets(dur, r, 2)) * 0.5


def plop(r, big=1.0):
    """a drop of pitch landing on the pile: a soft, heavy blob"""
    return am(squelch(r, 0.3) * 0.7 * big, thump(r) * 0.5 * big)


def snip(r):
    return am(G.clink(r, 3600, 0.03, 1.0), G.clink(r, 3000, 0.04, 0.8))


def shatter(r):
    y = crackle(r, 0.7, 260, 6000)
    for k in range(6):
        c = G.clink(r, 2600 + 900 * r.uniform(), 0.08, 0.9) * (0.7 - 0.08 * k)
        z = np.zeros(ns(0.8)); i = ns(0.04 * k + 0.02 * r.uniform()); z[i:i + len(c)] += c[: len(z) - i]
        y = am(y, z)
    return y


# ================================================================ the bus, the bridge, the river
def engine(dur, r, level=1.0, rev0=1.0, rev1=1.0):
    """a 1950s diesel bus: a low knocking idle-to-pull throb with a gear whine, revs gliding rev0 -> rev1"""
    t = tt(dur)
    rev = rev0 + (rev1 - rev0) * (t / max(dur, 1e-6))
    f0 = 28.0 * rev
    ph = 2 * np.pi * np.cumsum(f0) / SR
    knock = sum(np.sin(h * ph) / h ** 0.7 for h in range(1, 18)) * 0.22
    knock *= 0.75 + 0.25 * np.sign(np.sin(ph / 2))
    rumble = lp(r.standard_normal(len(t)), 260, 2) * 0.5
    whine = np.sin(2 * np.pi * np.cumsum(110 * rev) / SR) * 0.03
    return fades((knock + rumble + whine) * level, 0.2, 0.3)


def rev_up(r, dur=1.6):
    """foot down: the engine roars up"""
    return engine(dur, r, 1.0, 1.0, 2.4) * np.interp(tt(dur), [0, 0.2, dur], [0.6, 1.0, 1.1])


def bell(r, n=5, gap=0.32):
    """the warning bell: a bright brass bell rung n times"""
    out = np.zeros(ns(gap * n + 1.8))
    for k in range(n):
        c = modal(1.6, [(1180.0, 1.0, 0.7), (2710.0, 0.55, 0.4), (3950.0, 0.3, 0.25), (590.0, 0.25, 0.9)], r) * (0.9 if k % 2 else 1.0)
        i = ns(gap * k); out[i:i + len(c)] += c[: len(out) - i]
    return fades(out, 0.001, 0.4)


def machinery(dur, r, level=1.0):
    """the bascule machinery: a deep groaning hydraulic hum with slow creaks"""
    t = tt(dur)
    hum = (np.sin(2 * np.pi * 46 * t) + 0.5 * np.sin(2 * np.pi * 92 * t)) * 0.12
    groan = G.chain_groan(dur, r, 0.4, 0.9, 14, 22) * 0.6
    cr = G.creak(dur, r, 30, 50, scale=0.7)[: len(t)] * 0.3
    y = hum + groan[: len(t)]
    y[: len(cr)] += cr
    return fades(y * level, 0.3, 0.4)


def horn_toot(r, f=360.0, dur=0.5):
    """a car's horn: two reedy tones"""
    t = tt(dur)
    y = sum(np.sign(np.sin(2 * np.pi * ff * t)) * 0.3 for ff in (f, f * 1.26))
    return fades(bp(y, 300, 2500, 2), 0.01, 0.05)


def ship_horn(r, dur=1.6):
    t = tt(dur)
    y = sum(np.sin(2 * np.pi * h * 98 * t) / h for h in range(1, 9)) * np.interp(t, [0, 0.15, dur - 0.3, dur], [0, 1, 0.9, 0])
    return fades(lp(y, 1200, 2), 0.02, 0.2)


def brakes(r, dur=0.8):
    """tyres squeal and a car stops"""
    t = tt(dur)
    y = np.sin(2 * np.pi * np.cumsum(1800 + 200 * np.sin(2 * np.pi * 9 * t)) / SR) * np.interp(t, [0, 0.1, dur * 0.8, dur], [0, 0.5, 0.4, 0])
    return fades(y + bp(r.standard_normal(len(t)), 1500, 5000, 1) * 0.15, 0.01, 0.1)


def slam(r):
    """the bus landing: a huge metal crash, a thud, rattles and glass tinkle"""
    t = tt(1.4)
    boom = lp(r.standard_normal(len(t)), 120, 2) * np.exp(-t / 0.12) * 2.2
    clang = modal(1.4, [(180.0, 1.0, 0.25), (433.0, 0.7, 0.18), (870.0, 0.5, 0.12), (1460.0, 0.3, 0.08)], r) * 1.2
    out = am(boom, clang[: len(t)], crackle(r, 0.9, 120, 3500)[: len(t)] * 0.5)
    rat = G.rattle(1.0, r, 40, heavy=True)
    out[ns(0.05): ns(0.05) + len(rat)] += rat[: len(out) - ns(0.05)] * 0.5
    return fades(out, 0.001, 0.3)


def boing(r, dur=0.9):
    """a broken spring: a wobbling twang"""
    t = tt(dur)
    f = 140 * (1 + 0.5 * np.exp(-t / 0.2) * np.sin(2 * np.pi * 11 * t))
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35), 0.002, 0.15)


def river_bed2(dur, r, level=1.0):
    """the river under the bridge: lapping, a breeze, gulls now and then, distant traffic"""
    y = np.zeros(ns(dur))
    k = r.uniform(0.4, 1.4)
    while k < dur - 0.5:
        c = gull(r, r.uniform(1300, 1800)) * r.uniform(0.03, 0.08); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(1.6, 3.6)
    traffic = lp(colored(ns(dur), r, 1.0), 400, 2) * 0.25
    return mx(lapping(dur, r, 0.7 * level), st(G.breeze(dur, r, 0.5, 0.15, 1000)), st(y), st(traffic))


def office_bed(dur, r):
    """a 1950s office: room tone, a typewriter far off, the slow clock"""
    y = np.zeros(ns(dur))
    k = 0.3
    while k < dur - 0.2:
        c = G.clink(r, 2600, 0.02, 0.8) * 0.06; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.09, 0.2) if r.uniform() < 0.8 else r.uniform(0.6, 1.2)
    return mx(day_room(dur, r), st(y))


def home_bed(dur, r):
    """the front room at golden hour: a crackling fire, the clock, a bird outside"""
    return mx(st(crackle(r, dur, 9, 2200)[: ns(dur)] * 0.12), day_room(dur, r), st(G.bird_chirps(dur, r, 0.25, "sparrow")) * 0.2)


# ================================================================ the rotor ship
HULL = [(140, 22, 1.0), (310, 26, 0.9), (620, 30, 0.7), (1040, 34, 0.5), (1700, 40, 0.3)]


def harbour_bed(dur, r, level=1.0):
    """Kiel harbour: water lapping at the quay, a breeze, gulls now and then, a far hammer in a yard"""
    y = np.zeros(ns(dur))
    k = r.uniform(0.3, 1.2)
    while k < dur - 0.5:
        c = gull(r, r.uniform(1300, 1900)) * r.uniform(0.04, 0.1); i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(1.4, 3.2)
    h = np.zeros(ns(dur))
    k = r.uniform(0.5, 1.5)
    while k < dur - 0.3:
        c = G.clink(r, r.uniform(700, 900), 0.05, 0.4) * 0.04; i = ns(k); h[i:i + len(c)] += c[: len(h) - i]
        k += r.uniform(0.5, 0.7) if r.uniform() < 0.7 else r.uniform(2.0, 4.0)
    return mx(lapping(dur, r, 0.8 * level), st(G.breeze(dur, r, 0.5, 0.15, 1000)), st(y), st(lp(h, 2500, 1)))


def rotor_hum(dur, r, level=1.0):
    """the towers turning: a low electric motor hum and an airy whoosh pulsing with the spin"""
    t = tt(dur)
    hum = (np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 100 * t) + 0.25 * np.sin(2 * np.pi * 150 * t)) * 0.06
    air = bp(r.standard_normal(len(t)), 250, 1400, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.6 * t) ** 2) * 0.35
    whine = np.sin(2 * np.pi * np.cumsum(620 + 6 * np.sin(2 * np.pi * 0.4 * t)) / SR) * 0.012
    return fades(st((hum + air + whine) * level), 0.3, 0.4)


def deck_bed(dur, r):
    """on deck at sea: the swell, the wind in the rigging and the towers humming round"""
    return mx(sea_bed(dur, r), rotor_hum(dur, r, 0.8))


def beach_bed(dur, r):
    """the beach at golden hour: waves breaking on shingle, a gull, a soft breeze"""
    t = tt(dur)
    surf = lp(colored(len(t), r, 1.0), 1400, 2) * (0.35 + 0.65 * np.clip(np.sin(2 * np.pi * t / 5.5), 0, 1) ** 2)
    rattle = hp(r.standard_normal(len(t)), 3000, 2) * 0.08 * np.clip(np.sin(2 * np.pi * (t - 0.8) / 5.5), 0, 1) ** 3
    return mx(st(surf * 0.6 + rattle), st(G.breeze(dur, r, 0.35, 0.05, 700)))


def card_bed(dur, r):
    return st(G.breeze(dur, r, 0.3, 0.04, 600))


def canvas(r, dur=1.0):
    """sails coming down: canvas flapping and a rope running through a block"""
    t = tt(dur)
    flap = bp(r.standard_normal(len(t)), 200, 2400, 1) * np.abs(np.sin(2 * np.pi * 3.2 * t + r.uniform(0, 6))) ** 3
    rope = hp(r.standard_normal(len(t)), 1800, 2) * 0.12 * np.interp(t, [0, 0.1, dur * 0.7, dur], [0, 1, 0.6, 0])
    return fades(flap * 0.7 + rope, 0.02, 0.2)


def rise(r, dur=1.4, up=True):
    """the towers going up out of the deck (or down): a rising metal groan over a motor whir"""
    lo, hi = (40, 95) if up else (95, 40)
    g = G.creak(dur, r, lo, hi, HULL, scale=1.0) * 0.8
    t = tt(len(g) / SR)
    f = np.interp(t, [0, t[-1]], [180, 420] if up else [420, 160])
    w = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.08 * np.sin(np.pi * t / t[-1])
    return g + w


def drum_clunk(r):
    """an empty fuel drum set down: a hollow steel clunk"""
    return modal(0.5, [(210.0, 1.0, 0.14), (520.0, 0.55, 0.08), (1130.0, 0.3, 0.05)], r)


def kick(r):
    """a boot kicking a football: a thud and a smack"""
    return am(thump(r) * 0.8, G.clink(r, 900, 0.03, 0.8) * 0.6)


def swish(r, dur=0.7, lo=500, hi=2600):
    return G.whoosh(dur, r, dur * 0.45, lo, hi, 0.9, dur * 0.3, 0.2)


def hall_bed(dur, r, level=1.0):
    """the Pantheon's hall: a big stone room, a soft shuffle of the crowd, a far cough, the long echo"""
    t = tt(dur)
    tone = lp(colored(len(t), r, 1.0), 500, 2) * 0.25 * level
    return mx(st(tone), B._murmur(dur, r, 5) * 0.25 * level)


def cellar_bed(dur, r):
    """the cellar: a close room tone, a slow drip"""
    y = np.zeros(ns(dur))
    k = r.uniform(0.5, 1.5)
    while k < dur - 0.3:
        c = drip(r, r.uniform(800, 1100)) * 0.08; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(1.4, 2.6)
    return mx(day_room(dur, r), st(y))


def tick(r, f=2400.0):
    """the pin's soft tick at the end of a swing"""
    return G.clink(r, f, 0.015, 0.6) * 0.5


def scratch(r, dur=0.5):
    """the pin dragging a line through sand"""
    t = tt(dur)
    return fades(bp(r.standard_normal(len(t)), 1500, 6000, 1) * np.sin(np.pi * t / dur) * 0.6, 0.02, 0.1)


def swoosh_swing(r, dur=1.6):
    """the heavy ball passing: a deep slow air swoosh"""
    return G.whoosh(dur, r, dur * 0.5, 150, 700, 0.9, dur * 0.35, 0.3)


def desert_bed(dur, r):
    """Syene at noon: hot dry wind, a far bird, nothing else"""
    return mx(st(G.breeze(dur, r, 0.8, 0.3, 1200)), st(G.bird_chirps(dur, r, 0.12, "sparrow")) * 0.12)


def court_bed(dur, r):
    """the courtyard of the Library: open air, a soft crowd, sparrows"""
    return mx(st(G.breeze(dur, r, 0.4, 0.08, 800)), B._murmur(dur, r, 5) * 0.28, st(G.bird_chirps(dur, r, 0.3, "sparrow")) * 0.22)


def library_bed(dur, r):
    """the Library: a quiet stone room, a scroll turned now and then"""
    y = np.zeros(ns(dur))
    k = r.uniform(0.4, 1.2)
    while k < dur - 0.6:
        c = rub(r, 0.4, 2.0) * 0.06; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(1.6, 3.0)
    return mx(room(dur, r), st(y), B._murmur(dur, r, 3) * 0.12)


def stick_in(r):
    """a wooden stick pushed into packed ground: a crunch and a dull thud"""
    return am(thump(r) * 0.7, scratch(r, 0.25) * 0.5, G.clink(r, 700, 0.05, 0.5) * 0.3)


def tap(r):
    """the stick's foot tapped on stone"""
    return am(knock(r) * 0.8, G.clink(r, 1100, 0.04, 0.7) * 0.3)


def echo_drip(r):
    """a drop falling down the deep well: a plink and its long stone echo"""
    d = drip(r, 950)
    out = np.zeros(ns(1.6))
    for k, (dt, g) in enumerate([(0.0, 1.0), (0.21, 0.45), (0.43, 0.22), (0.66, 0.1)]):
        i = ns(dt); out[i:i + len(d)] += d[: len(out) - i] * g
    return out


# ================================================================ kingfisher effects
def tunnel_boom(r, dur=1.8):
    """the tunnel boom: a hard crack, then a deep thud that rolls away"""
    t = tt(dur)
    crack = hp(r.standard_normal(len(t)), 2500, 2) * np.exp(-t / 0.012) * 0.8
    thud = np.sin(2 * np.pi * np.cumsum(55 - 22 * np.minimum(1, t / 0.6)) / SR) * np.exp(-t / 0.45)
    roll = lp(colored(len(t), r, 1.0), 160, 2) * np.exp(-t / 0.6) * 1.4
    y = crack + thud + roll
    return fades(y / max(1e-9, np.abs(y).max()), 0.0005, 0.3)


def train_pass(r, dur=2.6, level=1.0):
    """a high-speed train going by: a swelling rumble, rushing air and a hiss of the wheels"""
    t = tt(dur)
    env = np.exp(-((t - dur * 0.45) / (dur * 0.22)) ** 2)
    rumble = lp(colored(len(t), r, 1.0), 200, 2) * env
    air = bp(r.standard_normal(len(t)), 500, 3200, 1) * env ** 1.4 * 0.35
    hiss = hp(r.standard_normal(len(t)), 4000, 2) * env ** 2 * 0.08
    y = rumble / max(1e-9, np.abs(rumble).max()) + air + hiss
    return fades(y * level, 0.05, 0.3)


def train_run(dur, r, level=1.0):
    """riding alongside the train: a steady rumble, rushing air and the rail joints ticking by"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 220, 2)
    y = y / max(1e-9, np.abs(y).max())
    y += bp(r.standard_normal(len(t)), 600, 2800, 1) * 0.12
    k = 0.1
    while k < dur - 0.1:
        c = G.clink(r, 900, 0.03, 0.4) * 0.25; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += 0.16
    return fades(y * level, 0.2, 0.3)


def kf_call(r, n=3):
    """the kingfisher's call: a few sharp high whistled 'chee' notes"""
    out = np.zeros(ns(0.11 * n + 0.2))
    for k in range(n):
        d = 0.07; t = tt(d); f0 = r.uniform(4300, 4900)
        f = f0 * (0.82 ** (t / d))
        c = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.5
        i = ns(0.11 * k); out[i:i + len(c)] += c[: len(out) - i]
    return fades(out, 0.001, 0.05)


def owl_hoot(r, n=2):
    """an owl: two soft round 'hoo' notes"""
    out = np.zeros(ns(0.55 * n + 0.4))
    for k in range(n):
        d = 0.42 if k else 0.3; t = tt(d); f0 = 390 if k else 420
        f = f0 * (1 - 0.06 * t / d)
        c = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) ** 2
        c += lp(r.standard_normal(len(t)), 900, 2) * np.sin(np.pi * t / d) ** 2 * 0.06
        i = ns(0.5 * k); out[i:i + len(c)] += c[: len(out) - i]
    return fades(out, 0.01, 0.1)


def plip(r):
    """a tiny clean entry into the water: barely a splash"""
    return mx(drip(r, 700) * 0.8, splash(r, 0.25, 2500) * 0.25)


def valley_bed(dur, r):
    """the open valley: a breeze over the rice fields, birds, crickets far off"""
    return mx(st(G.breeze(dur, r, 0.5, 0.12, 900)), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.3, st(G.crickets(dur, r, 2)) * 0.06)


def roof_bed(dur, r):
    """on the roof of the stopped train: wind, the faint buzz of the overhead wire"""
    t = tt(dur)
    buzz = (np.sin(2 * np.pi * 60 * t) + 0.4 * np.sin(2 * np.pi * 120 * t)) * 0.04
    return mx(st(G.breeze(dur, r, 0.8, 0.2, 1100)), st(buzz))


def cues():
    C = []
    R = rng(974)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced): one bed per place, merged across shots
    PLACE = {1: "valley", 2: "valley", 3: "valley", 4: "office", 5: "office", 6: "river", 7: "card", 8: "card", 9: "card", 10: "card",
             11: "river", 12: "river", 13: "card", 14: "office", 15: "card", 16: "valley", 17: "valley", 18: "office", 19: "roof", 20: "golden"}
    GEN = {"valley": (valley_bed, -31, "the valley: breeze over the rice fields, birds"), "office": (office_bed, -34, "the engineering office: room tone, a clock"),
           "river": (river_bed, -31, "the river bank: lapping water, reeds, birds"), "card": (card_bed, -37, "the explainer cards"),
           "roof": (roof_bed, -32, "the train roof: wind and the wire's buzz"), "golden": (golden_bed, -33, "the fence at golden hour: breeze, crickets")}
    spans = []
    for i in sorted(PLACE):
        a, b = S(i)[0], S(i)[1]
        if spans and spans[-1][2] == PLACE[i]:
            spans[-1][1] = b
        else:
            spans.append([a, b, PLACE[i]])
    for (a, b, kind) in spans:
        gen, lvl, desc = GEN[kind]
        a0, b0 = max(0, a - 4), min(T.TOTAL, b + 4)
        d = fr(b0) - fr(a0)
        add(Cue(fr(a0), "amb_" + kind, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.25, 0.35), lvl, "bed", send=0.0, group="amb_" + kind))

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(f), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -12, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -18, 0.1, 0.07)
    for i in T.XFADE:
        if T.XFADE[i]:
            ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -19, 0.15, 0.32)
    for i in (7, 8, 9, 10, 13, 15):
        ev(S(i)[0] + 2, "pop", f"card {i}", pop, -19, 0.1, 0.0, "card_pop")

    # 1 the hook: a rumble building inside the hill, then BOOM out of the tunnel mouth
    ev(10, "rumble_in", "the train rumbling inside the tunnel", lambda r: lp(train_pass(r, (fr(W["boom"]) - fr(10)) * 2, 1.0), 300, 2)[: ns(fr(W["boom"]) - fr(10) + 0.1)], -22, 0.2)
    ev(W["boom"] - 1, "boom", "the tunnel boom", tunnel_boom, -8, 0.35)
    ev(W["boom"] - 2, "pass", "the train bursts out and past", lambda r: train_pass(r, 2.4), -15, 0.2, 0.9)
    # 2 the valley: riding alongside
    ev(S(2)[0], "run", "pacing the blunt-nosed train", lambda r: train_run(fr(S(2)[1]) - fr(S(2)[0]), r), -21, 0.1)
    ev(W["faster2"] - 2, "swish", "faster and faster", lambda r: swish(r, 0.6, 600, 3000), -21, 0.1)
    # 3 the bang at the tunnel mouth, the villagers, a paper bag popping
    ev(W["tunnel"], "rumble_in", "the train rumbling in the tunnel", lambda r: lp(train_pass(r, 2.0), 300, 2)[: ns(fr(W["bang"]) - fr(W["tunnel"]) + 0.1)], -22, 0.2)
    ev(W["bang"] - 1, "boom", "BANG out of the tunnel", tunnel_boom, -8, 0.35)
    ev(W["bang"] - 2, "pass", "the train out of the tunnel", lambda r: train_pass(r, 2.2), -16, 0.2, 0.8)
    ev(W["bag"] - 2, "bagpop", "a giant paper bag popping", lambda r: mx(pop(r, 700), crackle(r, 0.15, 120, 2500) * 0.6), -14, 0.25)
    # 4-5 the office
    ev(W["job"] - 3, "rustle", "the boss hands over the job sheet", lambda r: rub(r, 0.5, 3.0), -24, 0.1)
    ev(W["nakatsu"] - 2, "ding", "his name", lambda r: ting(r, 2093, 0.6, 0.7), -21, 0.3)
    ev(W["quieter"] - 2, "shh", "quieter", lambda r: swish(r, 0.6, 400, 1800), -23, 0.1)
    ev(W["down"] - 2, "slide", "without slowing down", lambda r: slide_down(r, 0.6, 900, 400), -22, 0.15)
    # 6 the river bank: the birdwatcher
    ev(W["birdwatcher"] - 2, "binoc", "binoculars up", lambda r: am(G.clink(r, 1800, 0.05, 0.6), G.clink(r, 2400, 0.04, 0.5) * 0.5), -22, 0.1)
    ev(S(6)[0] + 8, "kfcall", "a kingfisher calls off-screen", lambda r: kf_call(r, 3), -26, 0.25)
    # 7 the syringe card
    ev(W["plunger"] - 2, "hiss", "the plunger pushes the air", lambda r: hiss(r, 0.9), -22, 0.1)
    ev(W["blunt"] - 2, "swish", "the blunt nose", lambda r: swish(r, 0.6, 500, 2400), -22, 0.1)
    # 8 the squeeze card
    ev(W["shoves"] - 2, "push", "the nose shoves the air", lambda r: G.whoosh(0.7, r, 0.25, 300, 1800, 0.9, 0.2, 0.1), -20, 0.1)
    ev(W["squeezing"] - 2, "rise", "squeezing tighter and tighter", lambda r: rise(r, 1.4, True), -22, 0.15)
    # 9 the boom card
    ev(W["boom2"] - 1, "boom", "the pressure wave booms out", lambda r: tunnel_boom(r, 1.4), -12, 0.3)
    # 10 the speed card
    ev(W["faster3"] - 2, "swish", "faster", lambda r: swish(r, 0.5, 700, 3200), -21, 0.1)
    ev(W["bang2"] - 1, "boom", "the bigger bang", tunnel_boom, -11, 0.3)
    # 11 the bank again: the kingfisher on its branch
    ev(W["creature"] - 2, "ting", "a creature that solves it", lambda r: ting(r, 2637, 0.4, 0.6), -22, 0.3)
    ev(W["kingfisher"] - 2, "kfcall", "the kingfisher calls", lambda r: kf_call(r, 3), -17, 0.25)
    # 12 the dive
    ev(W["dives"] - 2, "dive", "the kingfisher dives", lambda r: G.whoosh(0.9, r, 0.6, 600, 3500, 0.7, 0.15, 0.25), -18, 0.1, 0.6)
    ev(W["splash"] - 4, "plip", "barely a splash", plip, -16, 0.3)
    # 13 the beak card
    ev(W["punch"] - 2, "swish", "the beak punches in", lambda r: swish(r, 0.5, 900, 3600), -21, 0.1)
    ev(W["parts"] - 2, "ting", "it parts the water", lambda r: ting(r, 2349, 0.5, 0.6), -22, 0.3)
    # 14 the lab: bullets fired through pipes, model beaks dropped in water
    for k, key in enumerate(("fired", "bullets", "pipes")):
        ev(W[key] - 1, "shot", "a test bullet through the pipe", lambda r: am(G.whoosh(0.4, r, 0.05, 800, 4000, 0.6, 0.1, 0.3), knock(r) * 0.5), -19, 0.15, 0.05, "lab_shot")
    ev(W["dropped"] - 2, "plop", "a model nose dropped in the tank", lambda r: plop(r, 1.0), -17, 0.25)
    ev(W["water3"] - 2, "plip", "a beak-shaped one slips in", plip, -18, 0.25)
    ev(W["winning"] - 2, "chime", "the winning shape", lambda r: chime(r, (1568.0, 1976.0, 2349.0)), -20, 0.35)
    # 15 the match card
    ev(W["exactly"] - 2, "ding", "exactly", lambda r: ting(r, 2349, 0.5, 0.6), -21, 0.3)
    ev(W["beak2"] - 2, "kfcall", "the kingfisher's beak", lambda r: kf_call(r, 2), -22, 0.2)
    # 16 the new train glides by the village
    ev(S(16)[0], "run", "the new train", lambda r: train_run(fr(S(16)[1]) - fr(S(16)[0]), r, 0.8), -23, 0.1)
    ev(W["new"] - 2, "chime", "the new train enters service", lambda r: chime(r, (1175.0, 1568.0, 2349.0)), -20, 0.3)
    # 17 the tunnel mouth again: no boom this time
    ev(W["thirty"] - 4, "pass", "the new nose slides out quietly", lambda r: train_pass(r, 3.0, 0.6), -24, 0.1, 1.2)
    ev(W["faster4"] - 2, "swish", "and faster", lambda r: swish(r, 0.5, 700, 3200), -22, 0.1)
    # 18 the office: not the first bird
    ev(W["wasnt"] - 2, "boing", "wasn't the first bird", lambda r: boing(r, 0.6), -21, 0.15)
    # 19 the roof: the arm on the wire, and an owl
    ev(W["arm"] - 2, "clank", "the arm that touches the wire", copper_clang, -21, 0.25)
    ev(W["owls"] - 2, "hoot", "an owl", lambda r: owl_hoot(r, 2), -16, 0.3)
    ev(W["feathers"] - 2, "swish", "soft owl feathers", lambda r: swish(r, 0.7, 300, 1500), -23, 0.1)
    # 20 golden: the two birds on the posts, the new train gliding by below
    ev(S(20)[0] + 6, "pass", "the new train glides past far below", lambda r: train_pass(r, 4.0, 0.6), -27, 0.1)
    ev(W["kingfisher2"] - 2, "kfcall", "the kingfisher", lambda r: kf_call(r, 3), -18, 0.25)
    ev(W["owl"] - 2, "hoot", "the owl", lambda r: owl_hoot(r, 1), -18, 0.3)
    ev(W["fly"] - 2, "ting", "it still doesn't fly", lambda r: ting(r, 2093, 0.5, 0.6), -21, 0.3)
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
