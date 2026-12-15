# Every sound effect + ambience bed of "Mom Took the Car" (benz) as a cue list timed to the picture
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


def putt(dur, r, rate=7.0, rate1=None, level=1.0, miss=0.0):
    """the one-cylinder engine: a soft round 'putt' per stroke, belt slap and a clinking valve; it can speed up, slow down or misfire"""
    n = ns(dur)
    y = np.zeros(n + ns(0.4))
    rate1 = rate if rate1 is None else rate1
    t = 0.0
    k = 0
    while t < dur - 0.02:
        u = t / max(dur, 1e-6)
        if r.random() > miss:
            x = tt(0.16)
            f = 92 + r.uniform(-4, 4)
            p = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * np.exp(-x / 0.014))) / SR) * np.exp(-x / 0.034) * r.uniform(0.85, 1.05)
            p += bp(r.standard_normal(len(x)), 240, 1300, 1) * np.exp(-x / 0.022) * 0.42
            i = ns(t); y[i:i + len(p)] += p
            if k % 2 == 0:
                c = G.clink(r, 2500, 0.02, 0.4) * 0.07
                j = i + ns(0.05); y[j:j + len(c)] += c[: max(0, len(y) - j)]
        t += 1 / (rate + (rate1 - rate) * u) * r.uniform(0.96, 1.04)
        k += 1
    whir_ = bp(r.standard_normal(n), 180, 520, 2) * 0.08
    y[:n] += whir_
    return fades(y[:n] * level, 0.04, 0.08)


def rattle_road(dur, r):
    """iron tyres on a country road"""
    g = lp(r.standard_normal(ns(dur)), 900, 1) * (0.5 + 0.5 * smooth_noise(ns(dur), r, 6)) * 0.35
    return fades(g, 0.05, 0.08)


def drive_bed(rate0=7.0, rate1=None, road=1.0, level=1.0):
    return lambda dur, r: mx(st(putt(dur, r, rate0, rate1, level)), st(rattle_road(dur, r)) * road, st(G.bird_chirps(dur, r, 0.15, "sparrow")) * 0.12)


def country_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.5, 0.15, 900)) * 0.7, st(G.bird_chirps(dur, r, 0.3, "sparrow")) * 0.25)


def cricket_bed(dur, r):
    """a warm night: crickets and a little air"""
    t = tt(dur)
    c = np.sin(2 * np.pi * 4300 * t) * np.clip(np.sin(2 * np.pi * 23 * t), 0, 1) * (np.sin(2 * np.pi * 1.4 * t) > 0.1) * 0.10
    return mx(st(fades(c, 0.1, 0.1)), st(G.breeze(dur, r, 0.4, 0.1, 700)) * 0.5)


def snore(r):
    """one long snore in, a little whistle out"""
    a = tt(0.95)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(62 + 14 * a) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * a))
    y = bp(y + r.standard_normal(len(a)) * 0.5, 130, 900, 2) * np.interp(a, [0, 0.5, 0.85, 0.95], [0, 1, 0.8, 0])
    b = tt(0.7)
    w = np.sin(2 * np.pi * np.cumsum(1050 - 260 * b) / SR) * np.interp(b, [0, 0.1, 0.6, 0.7], [0, 0.22, 0.12, 0])
    return np.concatenate([fades(y, 0.02, 0.05), np.zeros(ns(0.12)), w])


def cough(r, n=3):
    """the engine chokes: weak uneven putts and a wheeze"""
    y = np.zeros(ns(1.3))
    for k, t in enumerate((0.0, 0.2, 0.52)[:n]):
        p = putt(0.14, r, 8.0, None, 1.0 - 0.25 * k); i = ns(t); y[i:i + len(p)] += p
        c = np.atleast_2d(chuff(r, 0.5)).mean(0); y[i:i + len(c)] += c
    w = bp(r.standard_normal(ns(0.6)), 400, 1500, 2) * np.interp(tt(0.6), [0, 0.1, 0.6], [0, 0.35, 0]); i = ns(0.65); y[i:i + len(w)] += w[: len(y) - i]
    return fades(y, 0.005, 0.1)


def squeal(r, dur=2.0):
    """wooden brake blocks on an iron rim: a groaning, shuddering rub"""
    t = tt(dur)
    f = 310 + 60 * np.sin(2 * np.pi * 1.1 * t) + 40 * smooth_noise(len(t), r, 5)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t))
    y = bp(y, 280, 2400, 2) + bp(r.standard_normal(len(t)), 500, 2600, 1) * 0.35
    return fades(y * np.interp(t, [0, 0.2, dur * 0.8, dur], [0, 0.8, 1, 0.5]), 0.03, 0.2)


def pour(r, dur=1.4):
    """water poured into a brass tank, the note climbing as it fills"""
    t = tt(dur)
    y = G.bubbles(dur, r, 40, 350, 1300)[: len(t)]
    f = 340 + 420 * t / dur
    g = bp(r.standard_normal(len(t)), 900, 4200, 1) * 0.25
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.10 * (0.5 + 0.5 * smooth_noise(len(t), r, 14))
    out = g + tone
    out[: len(y)] += y
    return fades(out, 0.05, 0.2)


def paper(r, dur=0.4):
    t = tt(dur)
    return fades(bp(r.standard_normal(len(t)), 1800, 8000, 1) * (0.2 + 0.8 * smooth_noise(len(t), r, 22)) * 0.6, 0.01, 0.1)


def cues():
    C = []
    R = rng(1888)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced): one bed per place, merged across shots
    PLACE = {1: "drive", 2: "dawn", 3: "town", 4: "town", 5: "room", 6: "dawn2", 7: "drivefar", 8: "town2", 9: "country", 10: "country", 11: "country", 12: "country", 13: "down", 14: "town3",
             15: "idle", 16: "town4", 17: "town4", 18: "card", 19: "card", 20: "card", 21: "country2", 22: "idle2", 23: "night", 24: "room2", 25: "room3", 26: "shop", 27: "dusk"}
    T_ = lambda desc, lvl=-31: (park_bed, lvl, desc)
    GEN = {"drive": (drive_bed(7.5), -24, "the little engine putting along, iron tyres on the road"), "dawn": (calm_bed, -33, "the yard at dawn"), "town": T_("the yard by day"), "room": (room, -38, "the living room"),
           "dawn2": (calm_bed, -32, "the yard at dawn"), "drivefar": (drive_bed(8.0, 8.0, 0.5), -28, "the car far off in the fields"), "town2": T_("the yard by day"), "country": (country_bed, -30, "the country road: breeze and birds"),
           "down": (drive_bed(8.0, 13.0, 1.6), -25, "downhill, faster and faster"), "town3": T_("the village street"), "idle": (drive_bed(5.0, 4.2, 0.0), -26, "the hot engine labouring"), "town4": T_("the village pump"),
           "card": (card_bed, -37, "the explainer cards"), "country2": (country_bed, -30, "the country road today"), "idle2": (drive_bed(6.5, 6.5, 0.6), -27, "the car, sweating but fine"),
           "night": (cricket_bed, -30, "a warm night with crickets"), "room2": (room, -38, "the living room by lamplight"), "room3": (room, -38, "the living room"), "shop": (room, -37, "the pharmacy"), "dusk": (calm_bed, -31, "the village at sunset")}
    for i in sorted(PLACE):
        if i > 1 and PLACE[i - 1] == PLACE[i]:
            continue
        j = i
        while j + 1 in PLACE and PLACE[j + 1] == PLACE[i]:
            j += 1
        a, b = fr(S(i)[0]), fr(S(j)[1])
        g, lvl, desc = GEN[PLACE[i]]
        d = b - a
        add(Cue(a, "bed_" + PLACE[i], desc, (lambda r=rr(), g=g, d=d: (fades(g(d, r), 0.1, 0.1), 0.0)), lvl, kind="bed", send=0.0))

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(f), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -13, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -21, 0.1, 0.07)
    for i in T.XFADE:
        if T.XFADE[i]:
            ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -22, 0.15, 0.32)
    drive = lambda f, dur, name, desc, lvl, r0=7.0, r1=None, miss=0.0: ev(f, name, desc, lambda r: putt(dur, r, r0, r1, 1.0, miss), lvl, 0.1)

    # 1-2 the hook: the road, then on tiptoe past the window
    ev(4, "cheer", "the boys whoop", lambda r: laugh(0.6, r, 2), -23, 0.25)
    ev(52, "snore", "Karl snores", snore, -20, 0.2); ev(106, "snore", "Karl snores on", snore, -20, 0.2)
    for f in (54, 71, 88, 105, 122):
        ev(f, "tiptoe", "tiptoe steps on the cobbles", step, -26, 0.15, 0.0, "tiptoe")
    ev(66, "creak", "a wheel creaks", lambda r: scrape(r, 0.4), -26, 0.15); ev(W["husband"] + 4, "creak", "another creak", lambda r: scrape(r, 0.3), -25, 0.15)
    # 3-4 proud, and nobody
    ev(W["karl"] - 2, "chime", "ta-da", lambda r: chime(r, (1568.0, 1976.0, 2349.0)), -23, 0.3)
    for k in range(6):
        ev(146 + k * 14, "step", "people walking by", step, -27, 0.15, 0.0, "walkers")
    ev(W["wanted"] - 2, "droop", "his smile falls", lambda r: slide_down(r, 0.5, 640, 300), -21, 0.15)
    # 5 the purse
    ev(W["paid"] - 5, "purse", "the purse clicks open", lambda r: G.clink(r, 1900, 0.03, 0.5), -21, 0.15)
    for k in range(6):
        ev(W["paid"] + 10 + k * 5, "coin", "coins on the table", lambda r: coin(r, 1), -22, 0.2, 0.0, "coins")
    ev(W["most"] - 3, "pop", "the bubble with the car", pop, -20, 0.1)
    ev(W["done"] - 1, "knock", "enough", lambda r: mx(knock(r), thump(r)), -17, 0.15)
    # 6-7 away
    ev(374, "snore", "Karl is still asleep", snore, -21, 0.2); ev(422, "snore", "and still", snore, -22, 0.2)
    ev(436, "crank", "the flywheel is swung", lambda r: scrape(r, 0.45), -20, 0.15)
    drive(W["took"] - 4, 1.0, "start", "the engine catches and the car pulls away", -15, 4.0, 9.0)
    ev(W["took"] + 2, "cheer", "off they go", lambda r: laugh(0.7, r, 3), -22, 0.25)
    # 8 the hay
    drive(526, 0.85, "putt", "Karl's little test drive", -18, 6.5, 8.0)
    ev(552, "hay", "into the hay", lambda r: mx(thump(r), swish(r, 0.5)), -13, 0.2); ev(558, "boing", "he bounces", lambda r: boing(r, 0.6), -22, 0.15)
    # 9-11 the pipe and the wire
    drive(577, 0.85, "putt", "rolling along", -18, 7.5); ev(605, "cough", "the engine chokes and dies", cough, -13, 0.15); ev(W["blocked"] + 6, "hiss", "a last breath of steam", lambda r: hiss(r, 0.6), -22, 0.15)
    for k in range(2):
        ev(W["poked"] - 1 + k * 8, "poke", "poking in the pipe", lambda r: scrape(r, 0.16), -20, 0.12, 0.0, "pokes")
    ev(W["clean"] - 1, "plop", "the dirt pops out", plop, -15, 0.15); ev(W["hatpin"] - 2, "ting", "the hatpin", lambda r: ting(r, 2349.0, 0.5), -18, 0.3)
    for f in (681, 694, 707, 722, 735):
        ev(f, "spark", "the bare wire sparks", spark, -20, 0.12, 0.0, "sparks")
    ev(W["garter"] - 3, "zip", "the garter goes round", lambda r: zip_up(r, 0.3), -18, 0.15); ev(W["garter"] + 1, "boing", "elastic snap", lambda r: boing(r, 0.35), -19, 0.15)
    # 12-13 uphill, downhill
    drive(762, 2.7, "strain", "the engine labours uphill", -19, 5.5, 3.2)
    for k in range(5):
        ev(766 + k * 16, "step", "pushing feet on gravel", step, -23, 0.15, 0.0, "pushers")
    ev(W["pushed"] - 2, "grunt", "heave", lambda r: yelp_crowd(r, 2, 190), -20, 0.15)
    ev(W["worse"] - 2, "yelp", "too fast", lambda r: yelp_crowd(r, 3, 320), -18, 0.2)
    ev(W["wooden"] - 4, "squeal", "the wooden brakes rub and smoke", lambda r: squeal(r, 1.45), -19, 0.15); ev(W["wearing"] + 4, "sizzle", "they are burning", lambda r: sizzle(r, 0.6), -22, 0.15)
    # 14 the shoemaker
    for f in (W["leather"] - 1, W["leather"] + 7, W["leather"] + 15, W["leather"] + 23, W["leather"] + 31):
        ev(f, "tap", "the shoemaker's hammer", lambda r: mx(knock(r), G.clink(r, 900, 0.03, 0.4) * 0.4), -18, 0.2, 0.0, "hammer")
    ev(W["brake"] - 3, "pop", "the brake up close", pop, -20, 0.1); ev(W["lining"] - 2, "ting", "done", lambda r: ting(r, 2093.0, 0.5), -20, 0.3)
    # 15-17 water
    ev(W["engine"] - 2, "pop", "the bubble with the glass", pop, -20, 0.1); ev(W["thirsty"] - 1, "pant", "a thirsty wheeze", lambda r: hiss(r, 0.5), -21, 0.15)
    ev(1112, "pour", "a bucket of water into the tank", lambda r: pour(r, 1.5), -16, 0.15)
    ev(1182, "pour", "another bucket", lambda r: pour(r, 0.55), -20, 0.15)
    ev(1190, "boil", "it starts to bubble", lambda r: G.bubbles(1.6, r, 45, 250, 1100), -18, 0.12)
    ev(W["boiling"] - 3, "steam", "steam roars out of the tank", lambda r: hiss(r, 1.5), -16, 0.2); ev(W["water2"] + 2, "drip", "the bucket is empty", drip, -19, 0.25); ev(W["away"] + 2, "drip", "one last drop", drip, -19, 0.25)
    # 18-20 cards
    for k in range(5):
        ev(W["makes"] - 5 + k * 4, "flare", "heat bursts out", lambda r: G.whoosh(0.4, r, 0.08, 300, 2000, 0.9, 0.1, 0.2), -20, 0.1, 0.05, "flares")
    ev(W["push"] - 2, "pip", "one small push", lambda r: pop(r, 1900), -19, 0.1)
    for k in range(5):
        ev(1324 + k * 15, "piston", "the piston slides", lambda r: mx(thump(r) , scrape(r, 0.12) * 0.4), -24, 0.1, 0.0, "pistons")
    ev(W["stays"], "fire", "it gets hotter", lambda r: roar(1.7, r, 60, 900, ((0, 0), (0.6, 0.7), (1, 1))), -21, 0.1)
    ev(W["swells"] - 3, "swell", "the metal swells", lambda r: swell(r, 0.6), -21, 0.1); ev(W["jams"] - 1, "jam", "it jams", lambda r: mx(slam(r), thump(r)), -13, 0.2)
    for k in range(6):
        ev(1418 + k * 15, "piston", "sliding easily again", lambda r: thump(r), -26, 0.1, 0.0, "pistons2")
    ev(W["jacket"] - 4, "zip", "the jacket of water goes on", lambda r: mx(zip_up(r, 0.35), swish(r, 0.4)), -18, 0.15); ev(W["water3"] - 2, "bubbles", "cool water", lambda r: G.bubbles(1.2, r, 26, 400, 1500), -21, 0.15)
    ev(W["steam"] - 2, "steam", "steam lifts the heat away", lambda r: hiss(r, 1.2), -20, 0.2)
    # 21-22 sweat
    for k in range(8):
        ev(1525 + k * 7.5, "run", "running feet", step, -21, 0.12, 0.0, "runs")
    ev(W["sweat"] - 1, "drip", "sweat flies", drip, -20, 0.2); ev(W["sweating"] - 4, "drip", "drops on the tank", drip, -19, 0.2); ev(W["sweating"] + 1, "drip", "and more", drip, -20, 0.2)
    ev(W["sweating"] + 2, "laugh", "they laugh", lambda r: laugh(0.6, r, 3), -22, 0.25)
    # 23-24 night
    drive(1643, 1.1, "putt", "the last few metres", -18, 6.0, 3.0); ev(W["made"] - 2, "cheer", "they made it", lambda r: laugh(0.8, r, 8), -20, 0.25); ev(W["finally"] - 6, "brake", "the car stops", lambda r: squeal(r, 0.4), -24, 0.15)
    for k in range(5):
        ev(1710 + k * 3, "morse", "telegraph ticks", lambda r: tick(r, 2000.0), -23, 0.15, 0.0, "morse")
    ev(W["telegram"] - 1, "gasp", "Karl reads it", lambda r: yelp_crowd(r, 1, 260), -19, 0.15); ev(W["telegram"] + 2, "paper", "the paper shakes", paper, -22, 0.1)
    # 25-27 the list, the pharmacy, the first gas station
    ev(W["list"] - 4, "unroll", "the list rolls out to the floor", lambda r: paper(r, 0.8), -16, 0.15); ev(W["list"] + 17, "thump", "it hits the floor", thump, -20, 0.15)
    ev(W["bought"] - 2, "bottle", "a bottle changes hands", lambda r: G.clink(r, 2100, 0.12, 0.7), -18, 0.25); ev(W["pharmacy"] - 1, "shopbell", "the shop bell", lambda r: ting(r, 1760.0, 0.7), -21, 0.3)
    ev(1890, "pour", "fuel glugs into the tank", lambda r: pour(r, 0.7), -18, 0.15)
    ev(W["known"] - 2, "carpass", "a car of today rolls in", lambda r: engine(1.3, r, 0.8, 2.2, 1.2), -20, 0.15); ev(W["known"] + 32, "brake", "it stops behind them", lambda r: brakes(r, 0.35), -25, 0.15)
    ev(W["gas"] + 2, "toot", "beep beep", lambda r: np.concatenate([horn_toot(r, 420, 0.14), np.zeros(ns(0.07)), horn_toot(r, 420, 0.2)]), -21, 0.2)
    ev(W["world"] + 3, "cheer", "everyone is pleased", lambda r: laugh(0.8, r, 5), -22, 0.25)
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
