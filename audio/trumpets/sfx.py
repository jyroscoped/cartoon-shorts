# Every sound effect + ambience bed of "Out of Tune on Purpose" (1845: Buys Ballot's trumpet train tests Doppler's
# idea) as a cue list timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of
# audio/sfx.py (events placed SFX_DB = -6 dB under their naive level, beds not reduced). The train (chuffs, rail
# clacks, whistle), the trumpets' chord with its Doppler glide, the hail, the siren, the radar and the cards are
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


# ================================================================ the trumpet train
def chuff(r, big=1.0):
    """one steam exhaust beat: a breathy band-limited burst"""
    n = ns(0.22)
    t = np.arange(n) / SR
    y = bp(r.standard_normal(n), 250, 2600, 2) * np.exp(-t / 0.06) * (1 - np.exp(-t / 0.006))
    y += lp(r.standard_normal(n), 180, 2) * np.exp(-t / 0.05) * 0.8 * big
    return y


def clack(r):
    """a wheel over a rail joint: two quick metallic knocks"""
    out = np.zeros(ns(0.3))
    for k, dt in enumerate((0.0, 0.11)):
        c = G.clink(r, 700 + 90 * k, 0.07, 0.5) * 0.6
        c = c + lp(r.standard_normal(len(c)), 300, 2) * np.exp(-np.arange(len(c)) / ns(0.02)) * 0.6
        i = ns(dt); out[i:i + len(c)] += c[: len(out) - i]
    return out


def train_run(dur, r, rate=4.0, rate1=None, clacks=1.2, rumble=0.5):
    """a running locomotive: chuffs (rate per s, ramping to rate1), rail clacks and a low rumble"""
    n = ns(dur)
    out = np.zeros(n)
    rate1 = rate if rate1 is None else rate1
    t, k = 0.02, 0
    while t < dur - 0.25:
        c = chuff(r, 1.0 if k % 2 == 0 else 0.6) * (1.0 if k % 2 == 0 else 0.7) * r.uniform(0.85, 1.05)
        i = ns(t); out[i:i + len(c)] += c[: n - i]
        t += 1 / (rate + (rate1 - rate) * t / dur); k += 1
    t = r.uniform(0, 0.4)
    while clacks and t < dur - 0.3:
        c = clack(r) * 0.5; i = ns(t); out[i:i + len(c)] += c[: n - i]
        t += 1 / clacks * r.uniform(0.9, 1.1)
    out += lp(r.standard_normal(n), 120, 2) * rumble * 0.5
    return fades(out, 0.1, 0.3)


def whistle(r, dur=1.1, bend=0.0):
    """a steam whistle: a breathy three-pipe chord, optional pitch fall (semitones) across its length"""
    t = tt(dur)
    k = 2 ** (-bend * t / dur / 12)
    y = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) * a for f, a in ((587.0, 1.0), (740.0, 0.8), (880.0, 0.6)))
    y = y * (1 + 0.04 * np.sin(2 * np.pi * 5 * t)) + bp(r.standard_normal(len(t)), 500, 3000, 1) * 0.35
    return fades(y, 0.06, 0.25)


def blare(r, dur=1.4, cents0=0.0, cents1=0.0, root=72):
    """the trumpets on the car: a held brassy F-major chord, pitch gliding from cents0 to cents1 (the Doppler shift)"""
    t = tt(dur)
    c = cents0 + (cents1 - cents0) / (1 + np.exp(-(t - dur / 2) / (dur * 0.06)))
    k = 2 ** (c / 1200)
    y = np.zeros(len(t))
    for m, a in ((root, 1.0), (root + 4, 0.8), (root + 7, 0.7), (root - 12, 0.5)):
        f = 440 * 2 ** ((m - 69) / 12)
        ph = 2 * np.pi * np.cumsum(f * k) / SR
        y += a * sum(np.sin(h * ph) / h ** 0.9 for h in range(1, 9))
    y *= 1 + 0.05 * np.sin(2 * np.pi * 5.5 * t)
    return fades(y, 0.05, 0.25)


def sour(r, dur=0.9):
    """frozen fingers: a cracked, wobbly trumpet squawk that sags"""
    t = tt(dur)
    f = 466 * 2 ** (-(t / dur) * 2.5 / 12) * (1 + 0.02 * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h for h in range(1, 10)) + bp(r.standard_normal(len(t)), 900, 4000, 1) * 0.3
    return fades(y, 0.02, 0.2)


def hail(dur, r, density=90.0):
    """hailstones on planks, hats and brass: a dense patter of small clicks and tinks"""
    n = ns(dur)
    out = np.zeros(n)
    for _ in range(int(dur * density)):
        if r.uniform() < 0.15:
            c = G.clink(r, r.uniform(2200, 4200), 0.04, 0.8) * r.uniform(0.2, 0.5)
        else:
            m = ns(0.02); c = hp(r.standard_normal(m), 1500, 2) * np.exp(-np.arange(m) / ns(0.003)) * r.uniform(0.2, 0.7)
        i = int(r.uniform(0, n - 1)); out[i:i + len(c)] += c[: n - i]
    return fades(out, 0.2, 0.3)


def chatter(r, dur=0.8):
    """teeth chattering"""
    out = np.zeros(ns(dur))
    t = 0.0
    while t < dur - 0.05:
        c = G.clink(r, 2600, 0.02, 0.4) * 0.4; i = ns(t); out[i:i + len(c)] += c[: len(out) - i]
        t += 1 / 16
    return out


def siren(r, dur=2.4, drop=1.0):
    """an ambulance siren wail (two tones), dropping `drop` semitones at its middle"""
    t = tt(dur)
    tone = np.where((t * 1.4) % 1 < 0.5, 960.0, 760.0)
    tone = lp(tone, 25, 1)
    k = 2 ** (-drop / 12 / (1 + np.exp(-(t - dur / 2) / 0.08)))
    ph = 2 * np.pi * np.cumsum(tone * k) / SR
    y = sum(np.sin(h * ph) / h ** 1.2 for h in range(1, 6))
    g = 1 / (1 + ((t - dur / 2) / (dur * 0.3)) ** 2)
    return fades(y * (0.3 + 0.7 * g), 0.1, 0.3)


def ping(r, f=1300.0):
    """a radar ping"""
    t = tt(1.2)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.25) + np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.12) * 0.3
    return fades(y, 0.002, 0.3)


def toss(r):
    """a ball thrown and caught: a short whoosh and a soft pat"""
    return am(G.whoosh(0.35, r, 0.15, 400, 2000, 0.8, 0.12, 0.1), np.r_[np.zeros(ns(0.28)), G.clink(r, 260, 0.08, 0.2) * 0.8])


def country_bed(dur, r, level=1.0):
    """open Dutch fields: breeze, larks, a cow far off"""
    return mx(st(G.breeze(dur, r, 0.5 * level, 0.12, 900)), st(G.bird_chirps(dur, r, 0.45, "sparrow")) * 0.3 * level)


def winter_bed(dur, r):
    """a February platform: gusty cold wind"""
    return st(G.breeze(dur, r, 1.0, 0.35, 1400))


def cues():
    C = []
    R = rng(1845)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]
    card = lambda d, r: st(G.breeze(d, r, 0.3, 0.04, 600))

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_country", "the line in June (hook)", country_bed, -30),
        (S(2)[0] - 4, S(3)[0] + 4, "amb_study", "Doppler's study at night (shot 2)", study_bed, -31),
        (S(3)[0] - 4, S(4)[0] + 4, "amb_card", "the star card (shot 3)", card, -37),
        (S(4)[0] - 4, S(6)[0] + 4, "amb_study", "Utrecht study (shots 4-5)", study_bed, -31),
        (S(6)[0] - 4, S(8)[0] + 4, "amb_winter", "the February platform, wind (shots 6-7)", winter_bed, -28),
        (S(8)[0] - 4, S(12)[0] + 4, "amb_country", "the line in June (shots 8-11)", country_bed, -30),
        (S(12)[0] - 4, S(13)[0] + 4, "amb_study", "Doppler by lamplight (shot 12)", study_bed, -31),
        (S(13)[0] - 4, S(14)[0] + 4, "amb_country", "the line (shot 13)", country_bed, -30),
        (S(14)[0] - 4, S(18)[0] + 4, "amb_card", "the explainer cards (shots 14-17)", card, -37),
        (S(18)[0] - 4, S(19)[0] + 4, "amb_golden", "the institute at golden hour (shot 18)", golden_square, -30),
        (S(19)[0] - 4, S(20)[0] + 4, "amb_card", "the radar card (shot 19)", card, -37),
        (S(20)[0] - 4, T.TOTAL, "amb_country", "the line, golden (shot 20)", country_bed, -30),
    ]
    for (a, b, name, desc, gen, lvl) in beds:
        a = max(0, a)
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.25, 0.35), lvl, "bed", send=0.0, group=name))

    def ev(f, name, desc, gen, lvl, send=0.15, anchor=0.0, group=None):
        add(Cue(fr(f), name, desc, (lambda r=rr(), g=gen, an=anchor: (g(r), an)), lvl, send=send, group=group or name))

    def run(f0, f1, name, desc, lvl, rate=4.0, rate1=None):
        d = (f1 - f0) / T.FPS
        ev(f0, name, desc, lambda r: train_run(d, r, rate, rate1), lvl, 0.1)

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -9, send=0.2))
    for f in T.CUTS:
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -18, 0.1, 0.07)
    for i in T.XFADE:
        ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -18, 0.15, 0.32)

    # 1 hook: the train chuffs past, the trumpeters blare
    run(0, S(1)[1], "train", "the trumpet train chuffs along", -19, 4.5)
    ev(W["train"] - 2, "whistle", "the engine whistles", whistle, -18, 0.3)
    ev(W["trumpeters"] - 2, "blare", "the trumpeters blare their chord", lambda r: blare(r, 1.6), -17, 0.2)
    # 2 Doppler writes
    ev(W["makes"] - 2, "scribble", "a quill scratching", lambda r: rub(r, 0.9, 9.0) * 0.6, -21, 0.1)
    ev(W["bold"] - 2, "sparkle", "a bold claim: a sparkle", chime, -18, 0.35)
    # 3 the star card
    ev(S(3)[0] + 2, "pop", "the star card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["rushing"] - 2, "swish", "the star rushes toward", lambda r: G.whoosh(0.7, r, 0.35, 500, 3000, 0.9, 0.2, 0.1), -19, 0.15, 0.35)
    ev(W["bluer"] - 2, "chime", "bluer: a rising chime", chime, -18, 0.35)
    ev(W["rushing2"] - 2, "swish", "the star rushes away", lambda r: G.whoosh(0.7, r, 0.2, 300, 1500, 0.9, 0.3, 0.1), -19, 0.15, 0.2)
    ev(W["redder"] - 2, "slide", "redder: a falling whistle", lambda r: slide_down(r, 0.6, 700, 420) * 0.5, -19, 0.2)
    # 4-5 Buys Ballot
    ev(W["doesnt"] - 2, "pop", "no: a pop", pop, -18, 0.15)
    ev(W["race"] - 2, "swish", "race a star", lambda r: G.whoosh(0.6, r, 0.25, 400, 2400, 0.8, 0.18, 0.1), -19, 0.15, 0.25)
    ev(W["sound"] - 2, "sparkle", "race a sound: a sparkle", chime, -17, 0.35)
    # 6 February: the platform, the plan
    run(S(6)[0], S(7)[0], "train_idle", "the engine waits, panting", -25, 1.6)
    for k in range(4):
        ev(W["loads"] + 8 * k, "step", "musicians climb aboard", lambda r: G.stroll_step(r, 0.5), -21, 0.1, 0.0, "step")
    ev(W["hold"] - 2, "blare", "one steady note", lambda r: blare(r, 1.4), -18, 0.2)
    ev(W["rushes"] - 4, "whistle", "the whistle", lambda r: whistle(r, 0.8), -19, 0.3)
    # 7 the hail
    ev(W["hail"] - 4, "hail", "hail on planks and hats", lambda r: hail((S(7)[1] - W["hail"]) / T.FPS, r), -18, 0.1)
    ev(W["have"] - 2, "sour", "a trumpet squawks", sour, -18, 0.2)
    ev(W["frozen"] - 2, "chatter", "chattering teeth", chatter, -19, 0.1)
    ev(W["fingers"] - 2, "squawk", "a frozen squawk", lambda r: sour(r, 0.6), -19, 0.2)
    ev(W["cancelled"] - 2, "stamp", "CANCELLED: a thump", lambda r: G.boot(r, 1.0), -14, 0.2)
    # 8 June: off they go
    ev(S(8)[0] + 6, "whistle", "the whistle: off they go", lambda r: whistle(r, 1.2), -17, 0.3)
    run(S(8)[0] + 6, S(9)[0], "train", "the train gathers speed", -19, 2.0, 5.0)
    ev(W["rides"] - 2, "pop", "up front: a pop", lambda r: pop(r, 1200), -19, 0.15)
    # 9 the pass: the chord blares and drops as it goes by
    run(S(9)[0], S(10)[0], "train", "the train charges past", -17, 5.5)
    ev(W["trumpets"] - 3, "blare", "trumpets blaring past: high, then low", lambda r: blare(r, (W["frown"] - W["trumpets"] + 8) / T.FPS, 100, -100), -16, 0.2)
    ev(W["past2"] - 4, "whoosh", "the train passes", lambda r: G.whoosh(1.2, r, 0.5, 200, 1500, 1.0, 0.3, 0.1), -16, 0.15, 0.5)
    # 10-11 too high, too low
    run(S(10)[0], S(12)[0], "train", "the train in the distance", -23, 5.0)
    ev(W["note3"] - 3, "blare", "the note coming closer: too high", lambda r: blare(r, (S(10)[1] - W["note3"]) / T.FPS, 100, 100), -19, 0.2)
    ev(W["going"] - 3, "blare", "going away: too low", lambda r: blare(r, (S(11)[1] - W["going"]) / T.FPS, -100, -100), -20, 0.2)
    # 12-13 luckily / unluckily
    ev(W["agree"] - 2, "sparkle", "they agree: a sparkle", chime, -17, 0.35)
    run(S(13)[0], S(14)[0], "train", "the train rolls on", -20, 4.5)
    ev(W["unluckily"] - 2, "slide", "unluckily: a deflating whistle", lambda r: slide_down(r, 0.8, 800, 360) * 0.5, -17, 0.2)
    # 14-17 the cards
    ev(S(14)[0] + 2, "pop", "the wave card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["squeezed"] - 2, "squeeze", "squeezed air", lambda r: G.whoosh(0.5, r, 0.2, 300, 1200, 0.8, 0.15, 0.1), -20, 0.1, 0.2)
    ev(S(15)[0] + 2, "pop", "the ball card", pop, -17, 0.1, 0.0, "card_pop")
    for f in range(W["throwing"], S(16)[0] - 10, 30):
        ev(f, "toss", "a ball thrown and caught", toss, -20, 0.1, 0.0, "toss")
    ev(S(16)[0] + 2, "pop", "the pitch card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["higher"] - 2, "chime", "higher", chime, -18, 0.3)
    ev(W["lower"] - 2, "slide", "lower", lambda r: slide_down(r, 0.5, 600, 380) * 0.5, -19, 0.2)
    ev(S(17)[0] + 2, "pop", "the siren card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["siren"] - 4, "siren", "an ambulance passes: the siren drops", lambda r: siren(r, (S(17)[1] - W["siren"]) / T.FPS, 1.5), -18, 0.2)
    # 18 the institute
    ev(W["institute"] - 2, "sparkle", "the weather institute", chime, -17, 0.35)
    ev(W["measure"] - 2, "pop", "the radar card", pop, -17, 0.1, 0.0, "card_pop")
    # 19 the radar
    for k, f in enumerate([W["radar"], W["radar"] + 14]):
        ev(f, "ping", "a radar ping", lambda r, k=k: ping(r, 1300 - 120 * k), -19, 0.25, 0.0, "ping")
    # 20 the trumpet train once more
    run(S(20)[0], T.TOTAL, "train", "the trumpet train, golden", -20, 4.5)
    ev(W["trumpet"] - 3, "blare", "the trumpets once more", lambda r: blare(r, 1.4), -18, 0.2)
    ev(W["train5"] + 2, "whistle", "a last whistle", lambda r: whistle(r, 0.9), -18, 0.3)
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
