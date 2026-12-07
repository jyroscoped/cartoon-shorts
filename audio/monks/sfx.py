# Every sound effect + ambience bed of "Two Hundred Monks Jumped at Once" (1746: the Leyden jar shocks Musschenbroek;
# the Abbe Nollet zaps 180 royal guards for Louis XV, then a mile-long ring of about 200 monks) as a cue list timed to
# the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed
# SFX_DB = -6 dB under their naive level, beds not reduced). Lab, study, square, monastery, the zaps, the friction
# machine, the cards and the golden ending are synthesized here.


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


def lab_bed(dur, r):
    """the Leiden lab by day: room tone, birds through the window, a slow clock"""
    return mx(study_bed(dur, r) * 0.6, st(G.bird_chirps(dur, r, 0.3, "sparrow")) * 0.2)


def monastery_bed(dur, r, level=1.0):
    """an open meadow: breeze, larks, a distant bell now and then"""
    return mx(st(G.breeze(dur, r, 0.5 * level, 0.12, 900)), st(G.bird_chirps(dur, r, 0.45, "sparrow")) * 0.3 * level)


def court_bed(dur, r):
    return mx(square_bed(dur, r, 0.8, horses=False), B._murmur(dur, r, 10) * 0.3)


def cues():
    C = []
    R = rng(1746)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_meadow", "the monastery meadow (hook)", monastery_bed, -30),
        (S(2)[0] - 4, S(6)[0] + 4, "amb_lab", "the Leiden lab (shots 2-5)", lab_bed, -32),
        (S(6)[0] - 4, S(7)[0] + 4, "amb_study", "Paris at night (shot 6)", study_bed, -31),
        (S(7)[0] - 4, S(10)[0] + 4, "amb_court", "the king's courtyard (shots 7-9)", court_bed, -29),
        (S(10)[0] - 4, S(12)[0] + 4, "amb_meadow", "the monastery (shots 10-11)", monastery_bed, -30),
        (S(12)[0] - 4, S(14)[0] + 4, "amb_golden", "golden meadow (shots 12-13)", golden_square, -30),
        (S(14)[0] - 4, S(17)[0] + 4, "amb_card", "the explainer cards (shots 14-16)", lambda d, r: st(G.breeze(d, r, 0.3, 0.04, 600)), -37),
        (S(17)[0] - 4, S(18)[0] + 4, "amb_golden", "the ring at golden hour (shot 17)", golden_square, -30),
        (S(18)[0] - 4, S(19)[0] + 4, "amb_study", "Paris lamplight / Leiden (shot 18)", study_bed, -31),
        (S(19)[0] - 4, S(20)[0] + 4, "amb_card", "the gadget card (shot 19)", lambda d, r: st(G.breeze(d, r, 0.3, 0.04, 600)), -37),
        (S(20)[0] - 4, S(21)[0] + 4, "amb_lab", "the lab again (shot 20)", lab_bed, -32),
        (S(21)[0] - 4, T.TOTAL, "amb_court", "the courtyard, golden (shot 21)", court_bed, -30),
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

    # 1 hook: the zap runs round the ring, two hundred monks hop and yelp
    ev(W["jumped"] - 3, "zap", "the jar discharges into the ring", lambda r: zap(r, 1.3), -11, 0.3)
    ev(W["jumped"] - 1, "yelp", "two hundred 'ow!'s", lambda r: yelp_crowd(r, 14), -15, 0.2)
    ev(W["jumped"] + 12, "land", "they land together", lambda r: jump_land(r, 60), -14, 0.2)
    # 2-3 the lab, the friction globe
    ev(S(2)[0] + 6, "whir", "the friction globe turns", lambda r: whir(r, (S(4)[0] - S(2)[0] - 10) / T.FPS), -21, 0.1)
    ev(W["stored"] - 2, "sparkle", "stored: a sparkle", chime, -18, 0.35)
    ev(W["glass"] - 2, "crackle", "little sparks on the brass ball", lambda r: crackle(r, 1.2, 30, 3500), -19, 0.2)
    ev(W["water"] - 2, "ting", "glass ting", lambda r: ting(r, 2900, 0.4, 0.5), -19, 0.3)
    # 4 he touches it
    ev(W["it"] - 2, "zap", "ZAP", zap, -10, 0.3)
    ev(W["it"] + 1, "oof", "'ow!'", lambda r: G.oof(r, "oof", 170), -14, 0.2)
    # 5 the letter
    ev(W["writes"] - 2, "scribble", "a quill scratching", lambda r: rub(r, 0.9, 9.0) * 0.6, -21, 0.1)
    ev(W["not"] - 2, "pop", "no: a pop", pop, -18, 0.15)
    ev(W["france"] - 3, "pop", "the crown bubble pops in", lambda r: pop(r, 1200), -17, 0.15)
    # 6 Nollet in Paris
    ev(W["letter"] - 2, "paper", "the letter rustles", lambda r: rub(r, 0.5, 6.0) * 0.5, -21, 0.1)
    ev(W["own"] - 2, "sparkle", "his own jar: a sparkle", chime, -17, 0.35)
    # 7 the court, the guards march in
    ev(W["king"] - 2, "fanfare", "a little court flourish", lambda r: chime(r, (784.0, 988.0, 1175.0, 1568.0), 0.11), -19, 0.35)
    for f in range(W["lines"] - 6, W["lines"] + 36, 9):
        ev(f, "march", "180 guards march in step", lambda r: G.column_stomp(r, 0.8)[0], -19, 0.15, 0.0, "march")
    ev(W["hand"] - 2, "clasp", "they join hands", lambda r: rub(r, 0.3, 4.0) * 0.6, -21, 0.1)
    # 8 one spark: the whole line leaps
    ev(W["spark"] - 2, "zap", "the spark", lambda r: zap(r, 1.2), -10, 0.3)
    ev(W["spark"] + 1, "oof", "the first guard: 'ow!'", lambda r: G.oof(r, "oof", 150), -15, 0.2)
    ev(W["leap"] - 3, "yelp", "180 guards yelp", lambda r: yelp_crowd(r, 14, 170), -14, 0.2)
    ev(W["leap"] + 8, "land", "they land, boots", lambda r: jump_land(r, 70), -13, 0.2)
    ev(W["together"] + 2, "laugh", "the court laughs", lambda r: laugh(1.8, r, 14), -16, 0.15)
    # 9 the dazed guards
    ev(W["nobody"] - 2, "fizz", "smoking hair fizzles", lambda r: crackle(r, 1.0, 25, 3000) * 0.6, -21, 0.2)
    ev(W["guards2"] - 2, "slide", "a sad whistle", lambda r: slide_down(r, 0.6, 750, 420) * 0.5, -19, 0.2)
    # 10 the monastery
    ev(W["monastery"] - 2, "bell", "the chapel bell", lambda r: ting(r, 440, 1.2, 0.8), -18, 0.4)
    for f in range(W["links"], W["circle"] - 3, 14):
        ev(f, "step", "Nollet walks the ring", lambda r: G.stroll_step(r, 0.4), -22, 0.1, 0.0, "step")
    ev(W["wire"] - 2, "wire", "the iron wire uncoils", lambda r: G.rattle(0.7, r, 30), -19, 0.15)
    ev(W["circle"] - 3, "swish", "crane up to the whole circle", lambda r: G.whoosh(0.9, r, 0.4, 300, 1800, 0.9, 0.2, 0.1), -19, 0.15, 0.4)
    # 11 the first monk, the ring jumps
    ev(W["monk"] - 2, "zap", "the first monk", zap, -11, 0.3)
    ev(W["jumps"] - 3, "yelp", "200 monks yelp", lambda r: yelp_crowd(r, 14, 240), -14, 0.2)
    ev(W["jumps"] + 10, "land", "they land", lambda r: jump_land(r, 60), -14, 0.2)
    ev(W["at"] - 2, "puff", "dust puffs", lambda r: G.whoosh(0.5, r, 0.1, 200, 900, 0.8, 0.2, 0.1), -20, 0.15)
    # 12-13 luckily / unluckily
    ev(W["travels"] - 2, "sparkle", "an idea: a sparkle", chime, -17, 0.35)
    ev(W["fast"] - 2, "sparkle", "incredibly fast!", lambda r: chime(r, (1568.0, 1976.0, 2349.0, 3136.0), 0.06), -16, 0.4)
    ev(W["unluckily"] - 2, "slide", "unluckily: a deflating whistle", lambda r: slide_down(r, 0.8, 800, 360) * 0.5, -17, 0.2)
    ev(W["monks4"] - 2, "fizz", "two hundred smoking heads", lambda r: crackle(r, 1.0, 30, 3000) * 0.6, -20, 0.2)
    # 14-16 the cards
    ev(S(14)[0] + 2, "pop", "the bucket card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["bucket"] - 3, "fill", "the jar fills like a bucket", lambda r: G.bubbles(1.2, r, 14, 500, 2200), -19, 0.15)
    ev(W["stops"] - 2, "ting", "the glass stops it", lambda r: ting(r, 2600, 0.35, 0.5), -18, 0.3)
    ev(S(15)[0] + 2, "pop", "the wire card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["rushes"] - 3, "zap", "it all rushes out", lambda r: zap(r, 0.8), -13, 0.3)
    ev(S(16)[0] + 2, "pop", "the hose card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["open"] - 2, "squeak", "the tap opens", tap_squeak, -16, 0.2)
    ev(W["open"] + 2, "gush", "water gushes", lambda r: splash(r, 1.0), -17, 0.2)
    ev(W["instantly"] - 2, "splash", "out of the far end at once", lambda r: splash(r, 0.6, 4000), -17, 0.2)
    # 17 the push round the whole circle
    ev(W["push"] - 3, "hum", "the wire charges", lambda r: whir(r, 0.9) * 0.6, -21, 0.2)
    ev(W["circle2"] - 3, "zap", "the whole circle at once", lambda r: zap(r, 1.3), -11, 0.3)
    ev(W["circle2"] + 10, "land", "they land", lambda r: jump_land(r, 60), -15, 0.2)
    # 18 named
    ev(W["leyden"] - 2, "sparkle", "the Leyden jar: a sparkle", chime, -17, 0.35)
    ev(W["zapped"] - 1, "zap", "the professor zapped again", zap, -11, 0.3)
    ev(W["zapped"] + 2, "oof", "'ow!'", lambda r: G.oof(r, "oof", 170), -15, 0.2)
    # 19 the gadget card
    ev(S(19)[0] + 2, "pop", "the gadget card", pop, -17, 0.1, 0.0, "card_pop")
    for k, f in enumerate([W["capacitors"], W["capacitors"] + 10, W["capacitors"] + 20]):
        ev(f, "pop", "a gadget pops in", lambda r, k=k: pop(r, 1300 + 200 * k), -19, 0.1, 0.0, "gadget_pop")
    # 20 the refusal
    ev(W["france2"] - 3, "pop", "the crown bubble", lambda r: pop(r, 1200), -17, 0.15)
    # 21 the guards zapped once more, the king laughs
    ev(W["handed"] - 2, "zap", "the jar to the guards", lambda r: zap(r, 1.2), -10, 0.3)
    ev(W["instead"] - 3, "yelp", "they yelp", lambda r: yelp_crowd(r, 14, 170), -14, 0.2)
    ev(W["instead"] + 8, "land", "they land", lambda r: jump_land(r, 70), -14, 0.2)
    ev(W["kings"] - 2, "laugh", "the king and court laugh", lambda r: laugh(2.2, r, 14), -16, 0.15)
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
