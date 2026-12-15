# Every sound effect + ambience bed of "The Lighthouse That Outlived Its Rock" (eddystone) as a cue list timed to the picture
# (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB = -6 dB
# under their naive level, beds not reduced). The rocket roars, the press and the typewriters are synthesized here.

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
# ================================================================ frog effects
def croak(r, n=2, f0=None):
    """a small frog: a couple of throaty 'rrbit' croaks (a buzzy pulse train under a nasal formant)"""
    f0 = f0 or r.uniform(170, 210)
    out = np.zeros(ns(0.32 * n + 0.2))
    for k in range(n):
        d = 0.2; t = tt(d)
        pulses = (np.sin(2 * np.pi * 38 * t) > 0.2).astype(float)
        tone = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.25 * t / d)) / SR)
        c = bp(tone * pulses + 0.2 * r.standard_normal(len(t)) * pulses, 300, 1800, 1) * np.sin(np.pi * t / d) ** 0.7
        i = ns(0.3 * k); out[i:i + len(c)] += c[: len(out) - i]
    return fades(out, 0.005, 0.05)


def twitch(r):
    """the leg kicks: a quick wet flick and a tiny rattle of the hook"""
    t = tt(0.25)
    flick = bp(r.standard_normal(len(t)), 800, 4000, 1) * np.exp(-t / 0.03)
    return am(flick * 0.8, G.clink(r, 2600, 0.04, 0.5) * 0.4, G.clink(r, 3300, 0.03, 0.4) * 0.25)


def hook_iron(r):
    """a brass hook touching an iron rail: a small bright tink"""
    return am(G.clink(r, 3100, 0.06, 0.8), G.clink(r, 1900, 0.05, 0.4) * 0.4)


def spark(r, dur=0.35):
    """a crackling little electric spark"""
    return mx(crackle(r, dur, 140, 5000) * 0.8, zap(r, 0.4) * 0.3)


def disc(r, k=0):
    """a metal disc set down on the pile: a dull clink, pitch rising a touch as the pile grows"""
    f = 1300 + 40 * k + r.uniform(-60, 60)
    return am(G.clink(r, f, 0.05, 0.7), G.clink(r, f * 1.9, 0.03, 0.4) * 0.3, knock(r) * 0.2)


def city_bed(dur, r):
    """Bologna from a roof: a breeze, swallows, a far murmur of the streets, a church bell now and then"""
    y = np.zeros(ns(dur))
    k = r.uniform(1.5, 3.0)
    while k < dur - 2.0:
        c = modal(2.0, [(392.0, 1.0, 1.2), (784.0 * 1.19, 0.3, 0.6), (980.0, 0.2, 0.4)], r) * 0.06
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(4.0, 6.0)
    return mx(st(G.breeze(dur, r, 0.45, 0.1, 900)), st(G.bird_chirps(dur, r, 0.35, "sparrow")) * 0.25, B._murmur(dur, r, 6) * 0.18, st(y))


def lab_bed(dur, r):
    """a quiet room of the 1790s: room tone, a slow clock, a page now and then"""
    t = tt(dur)
    y = np.zeros(len(t))
    k = 0.3
    while k < dur - 0.2:
        c = G.clink(r, 1600, 0.02, 0.4) * 0.05; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += 1.0
    return mx(room(dur, r), st(y))


def evening_bed(dur, r):
    """the terrace at sunset: breeze, swallows, a far bell, frogs singing down by the canal"""
    return mx(city_bed(dur, r) * 0.8, st(G.crickets(dur, r, 2)) * 0.05)


def garden_bed(dur, r):
    """a Clapham garden: breeze in the trees, sparrows, a far murmur of the road"""
    return mx(st(G.breeze(dur, r, 0.45, 0.1, 900)), st(G.bird_chirps(dur, r, 0.45, "sparrow")) * 0.3, B._murmur(dur, r, 4) * 0.12)


def dusk_bed(dur, r):
    """the garden at dusk: a soft breeze, a blackbird, crickets"""
    return mx(st(G.breeze(dur, r, 0.35, 0.05, 700)), st(G.bird_chirps(dur, r, 0.2, "sparrow")) * 0.18, st(G.crickets(dur, r, 2)) * 0.05)


def buzz(r, dur=1.5):
    """the induction coil running: a whir with a crackle of sparks"""
    return mx(whir(r, dur), crackle(r, dur, 30.0, 4000.0))


def kitchen_bed(dur, r):
    """Goodyear's kitchen: the stove fire crackling and ticking, room tone"""
    return mx(st(crackle(r, dur, 14, 2000)[: ns(dur)] * 0.18), day_room(dur, r))


def sizzle(r, dur=1.4):
    """rubber on a hot plate: a frying hiss with spits"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 2500, 9000, 2) * (0.35 + 0.15 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.04) * np.exp(-t / (dur * 0.7))
    return mx(st(fades(y, 0.005, 0.2)), st(crackle(r, dur, 40, 3000)[: len(t)] * 0.5))


def car_pass(r, dur=2.2, left=True):
    """a car passing: a rising-then-falling tyre roar and engine hum panned across"""
    t = tt(dur)
    k = np.exp(-((t - dur / 2) / (dur / 5)) ** 2)
    roar = bp(r.standard_normal(len(t)), 300, 2200, 2) * 0.5 + np.sin(2 * np.pi * np.cumsum(90 + 25 * np.tanh((dur / 2 - t) * 3)) / SR) * 0.2
    y = roar * k
    p = np.linspace(-0.9, 0.9, len(t)) * (1 if left else -1)
    return np.stack([y * np.sqrt((1 - p) / 2), y * np.sqrt((1 + p) / 2)])


def traffic_bed(dur, r):
    """a modern street: a far traffic wash, birds in the trees"""
    wash = st(lp(r.standard_normal(ns(dur)), 700, 2) * 0.25)
    return mx(wash, st(G.breeze(dur, r, 0.4, 0.08, 800)), st(G.bird_chirps(dur, r, 0.25, "sparrow")) * 0.2)


def chuff(r, k=1.0):
    """one puff of the little engine: a soft low-mid breath of steam with a tiny valve click"""
    t = tt(0.32)
    y = bp(r.standard_normal(len(t)), 300, 2400, 2) * np.interp(t, [0, 0.03, 0.12, 0.32], [0, 1, 0.5, 0]) * k
    return fades(mx(y, G.clink(r, 2200, 0.04, 0.6) * 0.15), 0.004, 0.06)


def workshop_bed(dur, r):
    """the college workshop by day: room tone, a far clock, birds outside the window"""
    return mx(st(lp(colored(ns(dur), r, 1.0), 500, 2) * 0.2), st(G.bird_chirps(dur, r, 0.2, "sparrow")) * 0.12)


def mill_bed(dur, r):
    """the engine house and the mill far off across the Green: a low thud-and-hum, a breeze"""
    t = tt(dur)
    thud = np.sin(2 * np.pi * 52 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t)) ** 4 * 0.2
    return mx(st(thud), st(G.breeze(dur, r, 0.5, 0.1, 900)), st(G.bird_chirps(dur, r, 0.25, "sparrow")) * 0.2)


def roar(dur, r, lo=40, hi=900, pts=((0, 0), (0.06, 1), (0.8, 0.9), (1.0, 0.0))):
    """a rocket burning: filtered noise with a flutter, envelope given in fractions of `dur`"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), lo, hi, 2) + 0.35 * bp(r.standard_normal(len(t)), hi, hi * 4, 1)
    y *= 1 + 0.35 * lp(r.standard_normal(len(t)), 30, 2) * 4
    return fades(y * np.interp(t / dur, *zip(*pts)), 0.01, 0.1)


def space_bed(dur, r):
    """space: almost nothing, a very soft low tone and a far shimmer"""
    t = tt(dur)
    return st(0.2 * np.sin(2 * np.pi * 55 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t)) + 0.05 * np.sin(2 * np.pi * 220.5 * t) * np.sin(2 * np.pi * 0.13 * t) ** 2)


def snow_bed(dur, r):
    """the winter farm: a cold thin breeze, a sparrow now and then"""
    return mx(st(G.breeze(dur, r, 0.55, 0.1, 1100)), st(G.bird_chirps(dur, r, 0.12, "sparrow")) * 0.14)


def news_bed(dur, r):
    """the newspaper office: room tone and typewriters in the next room"""
    y = np.zeros(ns(dur))
    k = 0.2
    while k < dur - 0.2:
        c = G.clink(r, r.uniform(1500, 2300), 0.012, 0.5) * r.uniform(0.04, 0.09)
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.choice([0.09, 0.11, 0.13, 0.5, 0.9], p=[0.35, 0.3, 0.2, 0.1, 0.05])
    return mx(room(dur, r), st(y))


def gale_bed(dur, r):
    """the storm at sea: a heavy swell, a howling wind, steady rain"""
    t = tt(dur)
    sea = lp(colored(len(t), r, 1.0), 700, 2) * (0.55 + 0.45 * smooth_noise(len(t), r, 0.5))
    howl = bp(r.standard_normal(len(t)), 380, 760, 2) * (0.3 + 0.7 * smooth_noise(len(t), r, 0.8)) ** 2
    rain = hp(r.standard_normal(len(t)), 3500, 1) * 0.1
    return mx(st(sea * 0.7 + howl * 0.5), st(rain), st(G.breeze(dur, r, 1.0, 0.5, 1400)) * 0.6)


def big_wave(r, dur=1.9):
    """a breaker bursting on the rock: a low rush, a boom, a long hiss of spray"""
    t = tt(dur)
    n = r.standard_normal(len(t))
    rush = lp(n, 500, 2) * np.interp(t, [0, 0.35, 0.5, 1.1], [0, 0.8, 1, 0])
    boom = np.sin(2 * np.pi * np.cumsum(62 * np.exp(-np.maximum(0, t - 0.38) * 1.2)) / SR) * np.where(t > 0.38, np.exp(-(t - 0.38) / 0.22), 0)
    spray = bp(r.standard_normal(len(t)), 900, 6500, 1) * np.interp(t, [0, 0.36, 0.46, dur], [0, 0.1, 0.8, 0]) ** 1.3
    return fades(rush + 0.9 * boom + 0.9 * spray, 0.02, 0.25)


def stone_knock(r):
    """one block sliding home: a short grind and a dull knock"""
    g = scrape(r, 0.18) * 0.4
    k = G.clink(r, 520, 0.05, 0.5) * 0.7
    out = np.zeros(ns(0.5)); out[:len(g)] += g[: len(out)]; i = ns(0.15); out[i:i + len(k)] += k[: len(out) - i]
    th = thump(r); n = min(len(th), len(out) - i) if np.ndim(th) == 1 else 0
    if n:
        out[i:i + n] += th[:n] * 0.5
    return out


def rock_crack(r, dur=1.1):
    """rock breaking off: a sharp crack, then rubble"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 200, 4200, 1) * np.exp(-t / 0.05)
    for _ in range(16):
        i = ns(0.08 + abs(r.normal(0, 0.28))); c = G.clink(r, r.uniform(250, 800), 0.04, 0.4) * r.uniform(0.15, 0.5)
        if i + len(c) < len(y):
            y[i:i + len(c)] += c
    return fades(y, 0.001, 0.2)


def fire_bed(dur, r):
    """the burning tower: a low roar and a lot of crackle over the sea"""
    return mx(st(roar(dur, r, 60, 700, ((0, 0.3), (0.2, 1), (0.8, 0.9), (1, 0.6)))) * 0.5, st(crackle(r, dur, 45)), lapping(dur, r, 0.4))


def cues():
    C = []
    R = rng(1759)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced): one bed per place, merged across shots
    PLACE = {1: "gale", 2: "sea", 3: "sea", 4: "gale", 5: "fire", 6: "study", 7: "study", 8: "windhill", 9: "hill", 10: "yard", 11: "sea", 12: "quay", 13: "quay",
             14: "gale", 15: "sea", 16: "beach", 17: "play", 18: "card", 19: "sea", 20: "gale", 21: "gale", 22: "sea", 23: "hoe", 24: "sea", 25: "dusk"}
    GEN = {"gale": (gale_bed, -27, "the storm: swell, howling wind, rain"), "sea": (sea_bed, -30, "the reef on a calm day: swell and gulls"),
           "fire": (fire_bed, -27, "the burning tower"), "study": (workshop_bed, -36, "Smeaton's study: a quiet room"), "windhill": (windy_bed, -27, "the gale on the hill"),
           "hill": (park_bed, -32, "the hill: breeze and birds"), "yard": (harbour_bed, -31, "the stone yard: hammers, water, gulls"), "quay": (harbour_bed, -31, "the quay"),
           "beach": (beach_bed, -30, "the beach"), "play": (room, -38, "the play room"), "card": (card_bed, -37, "the explainer card"),
           "hoe": (calm_bed, -32, "the Hoe: breeze and birds"), "dusk": (beach_bed, -30, "the reef at sunset")}
    seq = sorted(PLACE)
    i0 = 0
    while i0 < len(seq):
        j = i0
        while j + 1 < len(seq) and PLACE[seq[j + 1]] == PLACE[seq[i0]]:
            j += 1
        a, b = fr(S(seq[i0])[0]), fr(S(seq[j])[1])
        g, lvl, desc = GEN[PLACE[seq[i0]]]
        d = b - a
        add(Cue(a, "bed_" + PLACE[seq[i0]], desc, (lambda r=rr(), g=g, d=d: (fades(g(d, r), 0.12, 0.12), 0.0)), lvl, kind="bed", send=0.0))
        i0 = j + 1

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(f), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -12, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -20, 0.1, 0.07)
    for i in T.XFADE:
        if T.XFADE[i]:
            ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -21, 0.15, 0.32)
    wave = lambda f, lvl, name="wave": ev(f, name, "a breaker bursts on the rock", big_wave, lvl, 0.25, 0.42)

    # 1 hook
    wave(24, -13)
    ev(W["gave"] - 2, "crack", "the rock lets go", rock_crack, -15, 0.2)
    ev(W["gave"] + 9, "splash", "lumps of rock in the sea", splash, -18, 0.2)
    # 2-3 the ship
    ev(W["far"] - 4, "gull", "a gull", gull, -24, 0.3)
    ev(W["england"], "creak", "the ship's timbers", lambda r: scrape(r, 0.5), -25, 0.2)
    ev(W["smashing"] - 1, "smash", "the ship runs onto the reef", lambda r: mx(slam(r), thump(r)), -12, 0.3)
    ev(W["smashing"] + 3, "splinter", "splintering timber", lambda r: crackle(r, 0.5, 40), -19, 0.15)
    # 4-5 the first two lighthouses
    wave(W["swept"] - 1, -11, "great_wave")
    ev(W["swept"] + 2, "splinter", "the wooden tower goes", lambda r: crackle(r, 0.8, 45), -18, 0.2)
    ev(W["away"] + 10, "splash", "gone", lambda r: splash(r, 1.0), -18, 0.2)
    ev(352, "ignite", "the second tower catches fire", lambda r: roar(1.4, r, 70, 1000, ((0, 0), (0.15, 1), (1, 0))), -18, 0.2)
    ev(W["burned"] + 2, "collapse", "it comes down", lambda r: mx(rock_crack(r), thump(r)), -15, 0.25)
    # 6-7 the study
    ev(W["engineer"] - 6, "scratch", "a quill on paper", lambda r: scratch(r, 0.5), -27, 0.1)
    ev(W["smeaton"] - 2, "chime", "John Smeaton", lambda r: chime(r, (1397.0, 1760.0, 2093.0)), -22, 0.35)
    ev(W["what"] - 4, "pop", "the storm bubble", pop, -20, 0.1)
    ev(W["storm2"], "rumble", "far thunder", lambda r: roar(1.3, r, 30, 160, ((0, 0), (0.1, 1), (1, 0))), -22, 0.3)
    # 8-9 the oak and the tower
    ev(W["oak"] - 5, "gust", "a gust tears at the leaves", lambda r: G.whoosh(1.2, r, 0.4, 500, 3500, 0.9, 0.3, 0.3), -17, 0.15, 0.2)
    ev(W["drew"] - 3, "scratch", "the pen", lambda r: scratch(r, 0.3), -24, 0.1)
    ev(W["tower"] - 3, "rise", "the tower rises", lambda r: rise(r, 0.7, True), -19, 0.2)
    ev(W["wide"] - 2, "thump", "wide", thump, -19, 0.15)
    ev(W["bottom"] - 2, "thump", "heavy at the bottom", thump, -17, 0.2)
    # 10-11 cutting and locking the stones
    for k, f in enumerate((696, 704, 712, 720)):
        ev(f, "chisel", "a chisel on stone", lambda r: G.clink(r, r.uniform(1700, 2200), 0.05, 0.6), -22, 0.2, 0.0, "chisels")
    ev(W["jigsaw"] + 8, "lock", "two stones slide together", stone_knock, -17, 0.2)
    for k in range(9):
        ev(716 + ((k * 1) % 10) * 5 if 716 + k * 5 > 760 else 761 + k, "lockq", "a stone drops in", stone_knock, -27, 0.15, 0.0, "ring")
    ev(W["locked"] - 1, "lock", "the last stone locks the ring", lambda r: mx(stone_knock(r), thump(r)), -14, 0.25)
    ev(W["rock2"] - 2, "thump", "into the rock", thump, -19, 0.2)
    # 12-13 the press gang and the medal
    for k in range(5):
        ev(W["navy"] - 5 + k * 5, "step", "sailors' feet", step, -24, 0.15, 0.0, "steps_navy")
    ev(W["kidnapping"] - 2, "yelp", "grabbed", lambda r: yelp_crowd(r, 1, 250), -21, 0.15)
    for k in range(5):
        ev(W["kidnapping"] + 5 + k * 8, "step", "carried off", step, -24, 0.15, 0.0, "steps_off")
    ev(W["medal"] - 3, "ting", "the medal", lambda r: ting(r, 2093.0, 0.6), -17, 0.35)
    ev(W["dont"] - 2, "droop", "the officer's face falls", lambda r: slide_down(r, 0.5, 700, 330), -22, 0.15)
    # 14-15 a century of storms, and the rock
    wave(1059, -13); wave(1089, -11); wave(1114, -15)
    ev(W["century"], "laugh", "the keepers laugh", lambda r: laugh(0.7, r, 2), -23, 0.25)
    ev(W["didnt"] - 1, "crack", "the rock breaks", lambda r: mx(rock_crack(r), thump(r)), -11, 0.25)
    for k in range(3):
        ev(W["didnt"] + 9 + k * 4, "splash", "rocks in the sea", splash, -18 - k, 0.2, 0.0, "rocks_splash")
    # 16-18 blocks, jigsaw, neighbours
    for k in range(5):
        ev(1192 + k * 8, "block", "a toy block", lambda r: G.clink(r, r.uniform(650, 850), 0.05, 0.5), -20, 0.15, 0.0, "blocks")
    ev(W["push"] + 2, "splash", "a small wave pushes one out", splash, -15, 0.15)
    for k, f in enumerate((1274, 1278, 1282)):
        ev(f, "block", "the stack comes down", lambda r: G.clink(r, r.uniform(450, 650), 0.06, 0.6), -17, 0.15, 0.0, "tumble")
    for k in range(4):
        ev(W["pulling"] + k * 15, "tug", "tugging at the piece", lambda r: scrape(r, 0.2), -24, 0.1, 0.0, "tugs")
    ev(W["cant"] - 2, "strain", "the sea pulls", lambda r: G.bubbles(1.2, r, 22, 250, 900), -23, 0.15)
    for k in range(4):
        ev(W["neighbours"] - 1 + k * 3, "grab", "the neighbours grab hold", pop, -20, 0.1, 0.0, "grabs")
    # 19-21 the ring, the rock wearing away, the shake
    wave(W["sea2"] + 1, -14)
    ev(W["them2"] - 3, "ringknock", "the whole ring jolts and settles", lambda r: mx(stone_knock(r), thump(r)), -16, 0.25)
    for f in (1508, 1548, 1578):
        wave(f, -16)
    for k in range(4):
        ev(W["wore"] + 9 * k, "crumble", "the rock crumbles", rock_crack, -20, 0.2, 0.0, "crumble")
    wave(W["wave2"] - 2, -11, "great_wave2")
    ev(W["shake"] - 12, "rattle", "everything on the tower rattles", lambda r: fades(sum(np.pad(G.clink(r, r.uniform(900, 2200), 0.03, 0.4), (ns(0.055 * k), ns(0.055 * (14 - k))))[: ns(0.8)] for k in range(14)), 0.01, 0.1), -20, 0.2)
    # 22-25
    ev(W["built"] - 2, "rise", "the new lighthouse goes up", lambda r: rise(r, 0.9, True), -20, 0.2)
    ev(W["took"] - 2, "creak", "the hoist", lambda r: scrape(r, 0.9), -23, 0.2)
    ev(W["land"] - 2, "land", "the top half lands on its plinth", lambda r: mx(thump(r), slam(r)), -13, 0.25)
    ev(W["land"] + 4, "cheer", "the crowd is pleased", lambda r: laugh(0.6, r, 8), -23, 0.25)
    for k in range(3):
        ev(W["bottom2"] + k * 18, "strain", "heaving on the ropes", lambda r: scrape(r, 0.45), -23, 0.2, 0.0, "heaves")
    ev(W["up2"] - 1, "droop", "they give up", lambda r: slide_down(r, 0.5, 620, 300), -21, 0.15)
    for f in (W["still"] + 6, W["refusing"] - 2, W["refusing"] + 9):
        ev(f, "gull", "the gulls on the stump", gull, -21, 0.3)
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
