# Every sound effect + ambience bed of "The Wave That Wouldn't Stop" (Union Canal, 1834: a towed boat stops dead and the
# hump of water at its bow rolls on alone; John Scott Russell chases it on horseback) as a cue list timed to the picture
# (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB = -6 dB
# under their naive level, beds not reduced). The canal, the horses, the water, the rooms, the computer, the ribbon and the
# road are synthesized here.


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


# ================================================================ canal sounds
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


def gallop(dur, r, rate=2.2, level=1.0):
    """a cantering horse on a beaten path: three beats and a breath, over and over"""
    out = np.zeros(ns(dur))
    k = 0.02
    while k < dur - 0.3:
        for d, v in ((0.0, 0.7), (0.085, 0.85), (0.17, 1.0)):
            c = clop(r, r.uniform(480, 760)) * v * r.uniform(0.8, 1.0); i = ns(k + d); out[i:i + len(c)] += c[: len(out) - i]
        k += 1.0 / rate
    return out * level


def walk_team(dur, r):
    """two tow horses plodding"""
    out = np.zeros(ns(dur))
    k = 0.05
    while k < dur - 0.3:
        c = clop(r, r.uniform(380, 640)) * r.uniform(0.4, 1.0); i = ns(k); out[i:i + len(c)] += c[: len(out) - i]
        k += r.uniform(0.16, 0.34)
    return out


def rush(dur, r, level=1.0):
    """the hump of water sliding along: a smooth low rush with a bright hiss on its crest"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 700, 2) * (0.75 + 0.25 * smooth_noise(len(t), r, 2.0))
    y += bp(r.standard_normal(len(t)), 2200, 5500, 1) * 0.12 * (0.6 + 0.4 * smooth_noise(len(t), r, 4.0))
    return mx(st(y * level), st(G.bubbles(dur, r, 14, 350, 1400)) * 0.25)


def canal_bed(dur, r):
    return mx(lapping(dur, r, 0.6), st(G.breeze(dur, r, 0.4, 0.07, 800)), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.24)


def chase_bed(dur, r):
    return mx(rush(dur, r, 0.8), st(gallop(dur, r)) * 0.55, st(G.breeze(dur, r, 0.6, 0.2, 1100)))


def tow_bed(dur, r):
    cr = G.creak(dur, r, 50, 80, scale=0.8)[: ns(dur)]
    return mx(canal_bed(dur, r), st(walk_team(dur, r)) * 0.4, st(cr) * 0.12)


def roll_bed(dur, r):
    return mx(canal_bed(dur, r), rush(dur, r, 0.9))


def tank_bed(dur, r):
    return mx(room(dur, r), lapping(dur, r, 0.35), study_bed(dur, r) * 0.5)


def computer_bed(dur, r):
    """a machine room: a mains hum, a tape motor and little beeps"""
    t = tt(dur)
    y = np.sin(2 * np.pi * 100 * t) * 0.05 + np.sin(2 * np.pi * 300 * t) * 0.012 + lp(colored(len(t), r, 1.0), 900, 2) * 0.16
    k = 0.2
    while k < dur - 0.2:
        f = r.choice([880, 1175, 1319, 1760]); c = np.sin(2 * np.pi * f * tt(0.07)) * np.hanning(ns(0.07)) * 0.14
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.13, 0.4)
    return st(y)


def fete_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.35, 0.06, 800)), B._murmur(dur, r, 10) * 0.5, lapping(dur, r, 0.3))


def road_bed(dur, r):
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 260, 2) * (0.7 + 0.3 * smooth_noise(len(t), r, 0.8))
    return mx(st(y), st(G.breeze(dur, r, 0.3, 0.05, 700)), st(G.bird_chirps(dur, r, 0.2, "sparrow")) * 0.14, rush(dur, r, 0.25))


def car_pass(r, dur=1.0):
    t = tt(dur)
    e = np.exp(-((t - dur * 0.5) / (dur * 0.2)) ** 2)
    f = 95 * (1.12 - 0.24 / (1 + np.exp(-(t - dur * 0.5) * 14)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h for h in range(1, 7)) * 0.35 + lp(r.standard_normal(len(t)), 1200, 1) * 0.5
    return fades(y * e, 0.05, 0.1)


def toot(r):
    t = tt(0.2)
    y = np.sin(2 * np.pi * 415 * t) + np.sin(2 * np.pi * 523 * t) + 0.4 * np.sign(np.sin(2 * np.pi * 415 * t))
    return fades(lp(y, 2400, 2) * 0.35, 0.01, 0.05)


def snip(r):
    """ribbon scissors"""
    a = G.clink(r, 3400, 0.06, 0.7); b_ = G.clink(r, 2900, 0.07, 0.7)
    return am(a, np.concatenate([np.zeros(ns(0.07)), b_]))


def plop(r):
    """a stone into still water"""
    return am(drip(r, 340) * 1.2, np.concatenate([np.zeros(ns(0.05)), splash(r, 0.5, 2600)[: ns(0.5)] * 0.6]))


def sizzle(r, dur=1.0):
    return fades(crackle(r, dur, 130, 3200) * 0.8, 0.05, 0.25)


def cues():
    C = []
    R = rng(1834)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_chase", "the gallop beside the hump of water (hook)", chase_bed, -27),
        (S(2)[0] - 4, S(3)[0] + 4, "amb_canal", "the towpath: lapping, birds (shot 2)", canal_bed, -30),
        (S(3)[0] - 4, W["stops"] - 3, "amb_tow", "the passage boat behind its horses (shot 3)", tow_bed, -28),
        (W["stops"] - 3, W["rolls"] - 3, "amb_canal", "stopped: water piling at the bow (shots 3-4)", canal_bed, -30),
        (W["rolls"] - 3, S(6)[0] + 4, "amb_roll", "the hump rolls on alone (shots 4-5)", roll_bed, -28),
        (S(6)[0] - 4, W["thisone"] - 4, "amb_still", "ordinary ripples on still water (shot 6)", canal_bed, -34),
        (W["thisone"] - 4, S(7)[0] + 4, "amb_roll", "this one keeps going (shot 6)", roll_bed, -28),
        (S(7)[0] - 4, W["horse"] - 2, "amb_roll", "by the horse as the hump slides past (shot 7)", roll_bed, -30),
        (W["horse"] - 2, W["loses"] - 4, "amb_chase", "the chase (shots 7-8)", chase_bed, -27),
        (W["loses"] - 4, S(9)[0] + 4, "amb_evening", "the horse reined in, evening (shot 8)", golden_bed, -31),
        (S(9)[0] - 4, S(10)[0] + 4, "amb_tank", "his wave tank at home (shot 9)", tank_bed, -33),
        (S(10)[0] - 4, S(11)[0] + 4, "amb_hall", "the learned gentlemen (shot 10)", lambda d, r: mx(room(d, r), B._murmur(d, r, 3) * 0.2), -32),
        (S(11)[0] - 4, S(15)[0] + 4, "amb_card", "the explainer cards (shots 11-14)", lambda d, r: st(G.breeze(d, r, 0.3, 0.04, 600)), -37),
        (S(15)[0] - 4, S(16)[0] + 4, "amb_computer", "the computer room (shot 15)", computer_bed, -31),
        (S(16)[0] - 4, S(17)[0] + 4, "amb_card2", "the fibre card (shot 16)", lambda d, r: st(G.breeze(d, r, 0.3, 0.04, 600)), -37),
        (S(17)[0] - 4, S(18)[0] + 4, "amb_fete", "the naming on the aqueduct, 1995 (shot 17)", fete_bed, -29),
        (S(18)[0] - 4, T.TOTAL, "amb_road", "the canal over the road, golden (shot 18)", road_bed, -29),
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

    # 1 hook
    ev(W["engineer"] - 2, "hyah", "'hyah!'", hyah, -19, 0.2)
    ev(W["wave"] - 2, "splash", "the hump of water breaks at the crest", splash, -13, 0.2)
    ev(W["horseback"] - 2, "whinny", "the horse whinnies at full gallop", whinny, -16, 0.25)
    # 2 John Scott Russell
    ev(W["russell"] - 2, "sparkle", "his name: a sparkle", chime, -19, 0.3)
    ev(W["how"] - 3, "pop", "the thought of a boat pops up", lambda r: pop(r, 1300), -18, 0.1)
    ev(W["faster"] - 2, "swish", "the little boat shoots off", lambda r: G.whoosh(0.5, r, 0.3, 400, 2600, 0.8, 0.12, 0.2), -19, 0.15, 0.25)
    # 3 the boat stops dead
    ev(W["pulled"] - 2, "snort", "a tow horse blows", snort, -19, 0.15)
    ev(W["stops"] - 3, "creak", "the boat stops dead: timber and rope", lambda r: am(G.creak(0.6, r, 90, 150, scale=1.0) * 0.8, G.clink(r, 180, 0.3, 0.4)), -13, 0.15)
    ev(W["stops"] - 1, "splash", "water slaps the bow", splash, -14, 0.15)
    ev(W["stops"] + 3, "whinny_q", "a horse, puzzled", lambda r: whinny(r, 0.7, 560, rise=True), -18, 0.25)
    # 4 piling up, rolling off alone
    ev(W["pushing"] - 3, "gurgle", "the water pushes on", lambda r: trickle(r, 1.2), -17, 0.15)
    ev(W["piles"] - 3, "swell", "it piles up", lambda r: swell(r, 1.0, 220, 620), -16, 0.25)
    ev(W["rolls"] - 3, "surge", "the hump rolls off the bow", lambda r: G.whoosh(1.0, r, 0.25, 150, 1400, 1.0, 0.3, 0.1), -12, 0.2, 0.25)
    ev(W["rolls"] - 1, "splash", "a heavy slosh", lambda r: splash(r, 1.0, 2200), -15, 0.15)
    ev(W["alone"] - 2, "pop", "the '!' pops", pop, -19, 0.15)
    # 5 smooth hump, measured
    ev(W["smooth"] - 2, "ting", "smooth: a glassy ting", lambda r: ting(r, 2349, 0.5, 0.6), -19, 0.35)
    ev(W["thirty"] - 3, "tick", "thirty feet long", lambda r: G.clink(r, 1800, 0.1, 0.7), -18, 0.2)
    ev(W["foot"] - 3, "tick", "a foot high", lambda r: G.clink(r, 2150, 0.1, 0.7), -18, 0.2)
    ev(W["sliding"] - 2, "slide_water", "sliding along", lambda r: G.whoosh(0.9, r, 0.5, 200, 900, 0.9, 0.3, 0.1), -18, 0.15, 0.4)
    # 6 ordinary ripples fade; this one keeps going
    ev(650, "plop", "a stone drops in", plop, -14, 0.25)
    ev(W["spread"] - 2, "ripples", "the rings spread and die away", lambda r: swell(r, 1.0, 900, 380) * 0.6, -21, 0.35)
    ev(W["going"] - 3, "surge", "the hump comes on", lambda r: G.whoosh(1.0, r, 0.7, 150, 1200, 1.0, 0.3, 0.1), -16, 0.2, 0.6)
    # 7 into the saddle
    ev(W["so"] - 2, "pop", "an idea: '!'", pop, -19, 0.15)
    ev(W["jumps"] - 3, "boing", "he leaps up", lambda r: zip_up(r, 0.45), -16, 0.15)
    ev(W["jumps"] + 12, "saddle", "into the saddle", lambda r: am(G.clink(r, 220, 0.25, 0.3), G.creak(0.25, r, 160, 240, scale=0.7) * 0.5), -16, 0.15)
    ev(W["horse"], "whinny", "the horse takes off", whinny, -15, 0.25)
    ev(W["follows"] - 2, "gasp", "onlookers: 'ooh!'", lambda r: gasp(0.8, r), -20, 0.15)
    # 8 the bends
    ev(W["break1"] - 2, "ting", "it will not break", lambda r: ting(r, 2100, 0.35, 0.5), -21, 0.3)
    ev(W["shrinks"] - 2, "shrink", "it only shrinks", lambda r: slide_down(r, 0.8, 620, 340) * 0.5, -20, 0.2)
    ev(W["loses"] - 3, "whoa", "he reins in: a snort and scrabbling hooves", lambda r: am(snort(r, 0.5), hooves(r, 5, 0.1) * 0.6), -14, 0.15)
    ev(W["loses"] - 1, "pop", "the '?' pops", lambda r: pop(r, 1300), -17, 0.15)
    # 9 the tank
    ev(W["hooked"] - 2, "sparkle", "hooked: a sparkle", chime, -19, 0.3)
    ev(W["builds"] - 14, "splash", "the weight drops in the tank", lambda r: splash(r, 0.6, 3000) * 0.7, -17, 0.15)
    ev(W["tank"] - 2, "trickle", "the little hump runs", lambda r: trickle(r, 1.0), -19, 0.15)
    ev(W["home"] - 2, "pop", "at home!", pop, -20, 0.1)
    # 10 doubt
    ev(W["scientists"] - 2, "murmur", "grave murmuring", lambda r: B._murmur(1.1, r, 4), -20, 0.15)
    ev(W["believe"] - 2, "slide", "they do not believe him", lambda r: slide_down(r, 0.8, 520, 190) * 0.6, -17, 0.2)
    ev(W["believe"], "pop", "the '?' pops", lambda r: pop(r, 1100), -20, 0.15)
    # 11-14 the cards
    for k in (11, 12, 13, 14):
        ev(S(k)[0] + 2, "pop", "an explainer card", lambda r: pop(r, 1500), -17, 0.1, 0.0, "card_pop")
    ev(W["taller"] - 3, "up", "the taller wave", lambda r: zip_up(r, 0.35) * 0.7, -20, 0.15)
    ev(W["faster2"] - 2, "swish", "it races ahead", lambda r: G.whoosh(0.6, r, 0.3, 400, 2800, 0.8, 0.14, 0.2), -17, 0.15, 0.25)
    ev(W["flat"] - 2, "flatten", "it wants to go flat", lambda r: slide_down(r, 0.7, 700, 260) * 0.5, -19, 0.2)
    ev(W["pancake"] - 2, "sizzle", "like batter in a pan: a sizzle", sizzle, -18, 0.15)
    ev(W["tall"] - 3, "up", "the tall middle", lambda r: zip_up(r, 0.35) * 0.7, -19, 0.15)
    ev(W["rushing"] - 3, "swish", "rushing forward", lambda r: G.whoosh(0.8, r, 0.5, 300, 2400, 0.8, 0.2, 0.2), -17, 0.15, 0.4)
    ev(W["edges"] - 2, "ting", "it catches its own edge", lambda r: ting(r, 2637, 0.4, 0.6), -17, 0.3)
    ev(W["cancel"] - 2, "chime", "the two cancel", chime, -16, 0.35)
    ev(W["holds"] - 2, "ting", "the shape holds", lambda r: ting(r, 1976, 0.7, 0.6), -18, 0.35)
    ev(W["rollson"] - 3, "surge", "and rolls on", lambda r: G.whoosh(0.8, r, 0.4, 200, 1200, 0.9, 0.25, 0.1), -17, 0.15, 0.35)
    # 15 computers
    ev(W["computers"] - 2, "beeps", "the computer wakes: rising beeps", lambda r: press_ticks(r, 9, 0.07), -18, 0.2)
    ev(W["catchup"] - 2, "chime", "they catch up", chime, -17, 0.3)
    ev(W["catchup"] + 2, "hurrah", "two scientists cheer", lambda r: B._cheer(0.9, r), -22, 0.15)
    # 16 the fibre
    ev(W["sending"] - 3, "light", "a pulse of light runs down the glass", lambda r: swell(r, 1.5, 600, 1900), -17, 0.35)
    ev(W["fibres"] + 10, "ting", "it arrives whole", lambda r: ting(r, 3136, 0.5, 0.6), -18, 0.35)
    # 17 the naming
    ev(W["named"] - 18, "murmur", "the crowd waits", lambda r: B._murmur(0.9, r, 8), -21, 0.15)
    ev(W["named"] - 3, "snip", "the ribbon is cut", snip, -13, 0.2)
    ev(W["named"], "cheer", "the crowd cheers", lambda r: B._cheer(2.0, r), -16, 0.15)
    ev(W["named"] + 4, "applause", "applause", lambda r: G.applause(2.0, r, 20), -20, 0.15)
    ev(W["man"] - 2, "ting", "the plaque: the man", lambda r: ting(r, 2093, 0.3, 0.5), -20, 0.3)
    ev(W["wave2"] - 2, "slosh", "the wave", lambda r: splash(r, 0.5, 2400) * 0.6, -21, 0.2)
    ev(W["horse2"] - 2, "whinny", "the horse, far off", lambda r: whinny(r, 0.8, 640) * 0.6, -20, 0.35)
    # 18 the road
    ev(W["carries"] - 2, "surge", "the little wave goes over", lambda r: G.whoosh(1.0, r, 0.5, 200, 1000, 0.9, 0.3, 0.1), -20, 0.2, 0.4)
    ev(W["busy"] - 2, "car", "a car passes under", lambda r: car_pass(r, 1.1), -17, 0.15, 0.5)
    ev(W["road"] + 6, "toot", "toot", toot, -21, 0.25)
    ev(W["cars"] - 2, "car", "more cars", lambda r: car_pass(r, 0.9), -16, 0.15, 0.4)
    ev(W["cars"] + 22, "sparkle", "button sparkle", lambda r: chime(r, (1568.0, 1976.0, 2349.0, 3136.0), 0.07), -16, 0.4)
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
