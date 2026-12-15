# Every sound effect + ambience bed of "Why 21 Elephants Crossed the Brooklyn Bridge" (jumbo) as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB =
# -6 dB under their naive level, beds not reduced). Elephants, camels, wires, crowd and harbour are synthesized here.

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



# ================================================================ elephants, crowd, wire
def foot(r, big=1.0):
    """one big soft elephant foot on planks: a low pad, the deck answering"""
    t = tt(0.5)
    y = np.sin(2 * np.pi * (58 + 26 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.085) * 1.6 * big
    y += modal(0.5, [(104.0, 0.8, 0.10), (196.0, 0.45, 0.07), (352.0, 0.2, 0.04)], r)[: len(t)] * 0.8
    y += lp(r.standard_normal(len(t)), 900, 1) * np.exp(-t / 0.03) * 0.35
    return fades(y, 0.002, 0.1)


def herd_walk(r, dur, n=5, big=1.0):
    """several elephants walking, four feet per 34-frame cycle each, spread left to right; a little brass jingles along"""
    out = np.zeros((2, ns(dur + 0.6)))
    for k in range(n):
        ph, g, p = r.uniform(0, 1), r.uniform(0.45, 1.0) if k else 1.0, r.uniform(-0.6, 0.6) if k else 0.0
        j = 0
        while True:
            t0 = (ph + j) * 1.123 / 4 + r.uniform(-0.02, 0.02)
            if t0 >= dur:
                break
            place(out, pan(foot(r, big) * g * (1.0 if j % 2 == 0 else 0.7), p), max(0.0, t0))
            if j % 2 == 0:
                place(out, pan(G.clink(r, r.uniform(3200, 5200), 0.09, 0.5) * 0.09 * g, p), max(0.0, t0 + 0.05))
            j += 1
    return out


def camels(r, dur):
    """lighter soft steps and harness bells"""
    out = np.zeros((2, ns(dur + 0.6)))
    t0 = 0.0
    while t0 < dur:
        place(out, pan(G.stroll_step(r, 0.6) * r.uniform(0.5, 1.0), r.uniform(-0.6, 0.6)), t0)
        if r.uniform() < 0.5:
            place(out, pan(ting(r, r.uniform(2300, 3100), 0.12, 0.5) * 0.35, r.uniform(-0.6, 0.6)), t0)
        t0 += r.uniform(0.07, 0.14)
    return out


def trumpet(r, dur=0.9, f0=330.0, f1=640.0, rough=0.35):
    """our own elephant call: a raspy rising horn, with a rolling growl in it"""
    t = tt(dur)
    f = np.interp(t / dur, [0, 0.18, 0.6, 1.0], [f0, f1, f1 * 1.08, f0 * 1.15]) * (1 + 0.02 * smooth_noise(len(t), r, 22.0))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(h * ph) / h ** 0.75 for h in range(1, 12))
    y = bp(y, 450, 1500, 1) + bp(y, 1900, 3400, 2) * 0.7
    y *= (1 - rough) + rough * np.sign(np.sin(2 * np.pi * 41 * t))
    y += bp(r.standard_normal(len(t)), 900, 4200, 1) * 0.5
    return fades(y * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.5, 0.02, 0.15)


def rumble(r, dur=0.8, f=46.0):
    """a happy low elephant rumble"""
    t = tt(dur)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.12 * np.sin(np.pi * t / dur))) / SR
    y = sum(np.sin(h * ph) / h for h in range(1, 9)) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t))
    return fades(lp(y, 420, 2), 0.08, 0.25)


def jumbo_step(r):
    t = tt(1.1)
    y = np.sin(2 * np.pi * (38 + 34 * np.exp(-t / 0.04)) * t) * np.exp(-t / 0.2) * 2.4
    y += lp(r.standard_normal(len(t)), 600, 1) * np.exp(-t / 0.09) * 0.8
    y = am(y, modal(1.1, [(92.0, 1.0, 0.2), (171.0, 0.6, 0.13), (309.0, 0.3, 0.08)], r) * 1.2, G.rattle(0.5, r, 30) * 0.12)
    return fades(y, 0.001, 0.3)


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


def wires_in(r, n=26, dur=1.0):
    """many wires sliding together: a fast run of small bright metal ticks and a closing clamp"""
    out = np.zeros((2, ns(dur + 0.5)))
    for k in range(n):
        place(out, pan(ting(r, r.uniform(1700, 4200), 0.05, 0.5) * r.uniform(0.25, 0.7), r.uniform(-0.7, 0.7)), dur * (k / n) ** 0.8)
    place(out, st(modal(0.4, [(410.0, 1.0, 0.07), (990.0, 0.5, 0.04)], r) * 1.1), dur)
    return out


def rolls(r, n=14, dur=0.6):
    """wire rolls dropping on their pegs"""
    out = np.zeros((2, ns(dur + 0.5)))
    for k in range(n):
        c = modal(0.3, [(r.uniform(260, 420), 1.0, 0.04), (r.uniform(1200, 1900), 0.5, 0.06)], r)
        place(out, pan(c * r.uniform(0.4, 0.9), -0.7 + 1.4 * k / n), dur * k / n)
    return out


def rust(r, dur=0.6):
    """a dry gritty scrape"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 700, 3200, 1) * (np.abs(np.sin(2 * np.pi * 14 * t)) ** 3 * 0.8 + 0.2)
    return fades(am(y, G.creak(dur, r, 60, 110, scale=1.3)[: ns(dur)] * 0.5), 0.02, 0.15)


def coins(r, n=6, gap=0.07):
    out = np.zeros(ns(gap * n + 0.4))
    for k in range(n):
        c = G.clink(r, r.uniform(2700, 3900), 0.15, 0.8); i = ns(gap * k); out[i:i + len(c)] += c[: len(out) - i]
    return out


def cheer(r, dur=1.0):
    return B._cheer(dur, r)


# ---------------- beds
def harbour_bed(dur, r):
    return mx(lapping(dur, r, 0.7), sea_bed(dur, r) * 0.5)


def parade_bed(dur, r):
    """evening on the bridge, a big crowd a little way off"""
    return mx(B._murmur(dur, r, 9) * 0.45, golden_bed(dur, r), lapping(dur, r, 0.25))


def stairs_bed(dur, r):
    return mx(B._murmur(dur, r, 8) * 0.5, st(G.breeze(dur, r, 0.4, 0.08, 800)))


def quiet_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.5, 0.12, 600)), lapping(dur, r, 0.2))


def circus_bed(dur, r):
    return mx(B._murmur(dur, r, 6) * 0.35, st(G.breeze(dur, r, 0.3, 0.05, 800)), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.25)


def yard_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.4, 0.08, 800)), st(G.rattle(dur, r, 1.2)[: ns(dur)]) * 0.08, st(G.bird_chirps(dur, r, 0.3, "sparrow")) * 0.2)


def night_bed(dur, r):
    return mx(lapping(dur, r, 0.5), st(G.crickets(dur, r, 3)) * 0.2, st(G.creak(dur, r, 24, 38, scale=0.5)[: ns(dur)]) * 0.08)


def card_bed(dur, r):
    return st(G.breeze(dur, r, 0.4, 0.06, 900))


def traffic_bed(dur, r):
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 260, 2) * (0.6 + 0.4 * smooth_noise(len(t), r, 0.7))
    return mx(st(y), harbour_bed(dur, r) * 0.5)


def horn_car(r, f=392.0, dur=0.22):
    t = tt(dur)
    y = sum(np.sin(2 * np.pi * f * h * t) / h + np.sin(2 * np.pi * f * 1.26 * h * t) / h for h in range(1, 8))
    return fades(lp(y, 2600, 1), 0.008, 0.04)


def cues():
    C = []
    R = rng(1884)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_hook", "sunset crowd on the bridge (hook)", parade_bed, -29),
        (S(2)[0] - 4, S(3)[0] + 4, "amb_harbour", "the East River, 1883 (shot 2)", harbour_bed, -30),
        (S(3)[0] - 4, W["panicked"], "amb_stairs", "the crowd on the stairs (shot 3)", stairs_bed, -30),
        (W["panicked"] - 6, S(5)[0] + 4, "amb_quiet", "only wind on the empty stairs (shots 3-4)", quiet_bed, -33),
        (S(5)[0] - 4, S(6)[0] + 4, "amb_trust", "uneasy people at the tower (shot 5)", stairs_bed, -32),
        (S(6)[0] - 4, S(7)[0] + 4, "amb_circus", "the circus ground (shot 6)", circus_bed, -31),
        (S(7)[0] - 4, S(8)[0] + 4, "amb_office", "the bridge company's office (shot 7)", study_bed, -34),
        (S(8)[0] - 4, S(10)[0] + 4, "amb_parade", "the evening parade (shots 8-9)", parade_bed, -29),
        (S(10)[0] - 4, S(11)[0] + 4, "amb_breath", "everyone holds their breath (shot 10)", quiet_bed, -36),
        (S(11)[0] - 4, S(12)[0] + 4, "amb_parade2", "the bridge at sunset (shot 11)", parade_bed, -30),
        (S(12)[0] - 4, S(13)[0] + 4, "amb_cable", "up at the cable (shot 12)", card_bed, -34),
        (S(13)[0] - 4, S(15)[0] + 4, "amb_circus2", "the circus ground (shots 13-14)", circus_bed, -32),
        (S(15)[0] - 4, S(16)[0] + 4, "amb_night", "the bridge at night (shot 15)", night_bed, -31),
        (S(16)[0] - 4, S(18)[0] + 4, "amb_yard", "the wire yard (shots 16-17)", yard_bed, -32),
        (S(18)[0] - 4, S(19)[0] + 4, "amb_study", "Roebling's study: a clock (shot 18)", study_bed, -34),
        (S(19)[0] - 4, S(20)[0] + 4, "amb_works", "the works by the river (shot 19)", yard_bed, -32),
        (S(20)[0] - 4, S(21)[0] + 4, "amb_today", "traffic on the bridge today (shot 20)", traffic_bed, -31),
        (S(21)[0] - 4, T.TOTAL, "amb_ending", "the parade again (shot 21)", parade_bed, -30),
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

    def walk(a, b, name, desc, lvl, n=5, big=1.0):
        ev(a, name, desc, lambda r: herd_walk(r, fr(b) - fr(a), n, big), lvl, 0.1)

    # 1 hook: they are already walking
    walk(0, S(2)[0] - 3, "herd_hook", "the herd is already marching", -13, 6, 1.1)
    ev(W["elephants"] - 2, "trumpet", "the first elephant calls", lambda r: trumpet(r, 0.8), -17, 0.3)
    ev(W["marched"] - 1, "stomp", "marched: one big step", jumbo_step, -13, 0.15)
    ev(W["toprove"] - 2, "cheer", "people cheer", lambda r: cheer(r, 0.9), -23, 0.15)
    ev(W["fall"] - 2, "creak", "'fall down'?: the deck creaks", lambda r: G.creak(0.6, r, 60, 110, scale=0.7), -17, 0.2)
    # 2 the opening
    ev(W["whenit"] + 4, "gull", "a gull", lambda r: gull(r, 1500), -22, 0.25)
    ev(W["y1883"] - 2, "ferry", "a ferry toots", lambda r: horn_car(r, 196.0, 0.5), -20, 0.3)
    ev(W["longest"] - 2, "chime", "longest on Earth: a sparkle", chime, -18, 0.3)
    # 3-4 the panic, plain and quiet: no comic sound here
    ev(W["fell"] - 1, "thud", "someone falls", lambda r: G.push_thump(r), -17, 0.1)
    ev(W["crowd"] - 2, "gasp", "the crowd: a gasp", lambda r: gasp(0.7, r), -19, 0.15)
    # 5 trust
    ev(W["stopped"] - 2, "murmur", "uneasy 'ooh'", lambda r: gasp(0.6, r), -22, 0.15)
    ev(W["trusting"] - 2, "pop", "a '?' pops up", lambda r: pop(r, 1200), -19, 0.1)
    # 6 Barnum
    ev(W["circus"] - 2, "cheer", "the circus", lambda r: cheer(r, 0.9), -22, 0.15)
    ev(W["barnum"] - 2, "sparkle", "Barnum: a sparkle", chime, -18, 0.3)
    ev(W["five"] - 2, "coins", "five thousand dollars", lambda r: coins(r, 7), -16, 0.2)
    ev(W["dollars"] - 2, "bag", "the money bag lands", lambda r: am(G.push_thump(r), coins(r, 3) * 0.5), -17, 0.15)
    ev(W["star"] - 2, "sparkle", "his star elephant", chime, -18, 0.3)
    ev(W["elephant"] + 2, "rumble", "a happy rumble", lambda r: rumble(r, 0.8), -17, 0.15)
    # 7 the bosses
    ev(W["no"] - 1, "no", "no: two low knocks", lambda r: am(knock(r), np.concatenate([np.zeros(ns(0.12)), knock(r)])) * 1.0, -13, 0.2)
    ev(W["no"] + 1, "pop", "the cross pops", lambda r: pop(r, 800), -17, 0.1)
    ev(W["yes"] - 1, "chime", "yes: the tick", chime, -15, 0.3)
    ev(W["yes"] + 2, "laugh", "the bosses beam", lambda r: laugh(0.5, r, 4), -22, 0.15)
    # 8-9 the parade
    walk(S(8)[0] + 4, W["seventeen"] - 4, "herd_parade", "twenty elephants come out", -13, 7, 1.0)
    ev(W["twenty"] - 2, "trumpet", "trumpet", lambda r: trumpet(r, 0.8, 300, 600), -17, 0.3)
    ev(W["elephants2"] + 2, "cheer", "the crowd", lambda r: cheer(r, 1.0), -22, 0.15)
    ev(W["seventeen"] - 2, "camels", "seventeen camels and their bells", lambda r: camels(r, fr(S(9)[0]) - fr(W["seventeen"])), -15, 0.15)
    ev(W["back"] - 2, "step", "Jumbo: a step", jumbo_step, -13, 0.15)
    ev(W["sixt"] - 1, "step", "six", jumbo_step, -11, 0.2)
    ev(W["tons"] - 1, "step", "tons", jumbo_step, -10, 0.2)
    ev(W["jumbo"] - 1, "trumpet_big", "JUMBO", lambda r: am(trumpet(r, 0.6, 210, 420, 0.45), jumbo_step(r) * 0.8), -12, 0.3)
    # 10-11 the held breath; nothing happens
    ev(W["held"] - 2, "breath", "one big breath in", lambda r: G.whoosh(0.7, r, 0.5, 500, 1900, 0.9, 0.1, 0.1), -17, 0.1)
    ev(W["breath"] + 4, "creak", "one tiny creak", lambda r: G.creak(0.35, r, 130, 190, scale=0.9), -22, 0.25)
    walk(S(11)[0] + 2, S(12)[0] - 4, "herd_hold", "the herd simply walks on", -16, 6)
    ev(W["flinch"] - 1, "cheer", "it holds!", lambda r: cheer(r, 0.9), -18, 0.2)
    # 12 the cable
    ev(W["cable"] - 2, "ting", "one giant cable", lambda r: ting(r, 988, 0.5, 0.6), -18, 0.3)
    ev(W["bundle"] - 4, "wires", "it opens into thousands of wires", lambda r: wires_in(r, 30, 0.9), -17, 0.25)
    ev(W["steel"] - 2, "ting", "steel", lambda r: ting(r, 2093, 0.4, 0.6), -18, 0.3)
    # 13 the hair
    ev(W["pull"] - 2, "stretch", "one hair stretches", lambda r: twang(r, 700, 0.6, True), -20, 0.15)
    ev(W["snaps"] - 1, "snap", "it snaps", lambda r: am(snap(r), twang(r, 1500, 0.3) * 0.4), -11, 0.2)
    ev(W["pull2"] - 2, "stretch", "pulling the ponytail", lambda r: G.creak(0.8, r, 80, 150, scale=1.1), -19, 0.15)
    ev(W["entire"] - 1, "yank", "the entire person", lambda r: am(zip_up(r, 0.35), G.whoa(r, 290, 0.5) * 0.6), -14, 0.2)
    ev(W["person"] + 4, "thud", "a soft landing", lambda r: G.push_thump(r), -18, 0.1)
    # 14 sharing
    ev(W["carries"] - 2, "twang", "wires take the load", lambda r: am(*[np.concatenate([np.zeros(ns(0.06 * k)), twang(r, 330 * 1.189 ** k, 0.5)]) for k in range(5)]), -17, 0.25)
    ev(W["tiny"] - 2, "ting", "a tiny share", lambda r: ting(r, 2637, 0.3, 0.5), -20, 0.3)
    ev(W["jumbo2"] - 2, "rumble", "Jumbo is comfortable", lambda r: rumble(r, 0.7), -18, 0.15)
    ev(W["thin"] - 2, "squash", "spread thin", lambda r: am(squelch(r, 0.45), slide_down(r, 0.35, 420, 180) * 0.4), -14, 0.2)
    # 15 hiding something
    ev(W["hiding"] - 2, "rust", "a rusty wire pokes out", lambda r: am(rust(r, 0.5), twang(r, 260, 0.5) * 0.5), -15, 0.3)
    # 16 the dealer
    ev(W["dealer"] - 2, "pop", "the dealer", lambda r: pop(r, 900), -20, 0.1)
    ev(W["slipped"] - 2, "slip", "the rolls swap", lambda r: G.whoosh(0.4, r, 0.18, 400, 2200, 0.9, 0.12, 0.1), -17, 0.15, 0.18)
    ev(W["rotten"] - 1, "rust", "rotten", lambda r: rust(r, 0.5), -15, 0.2)
    # 17 the test
    ev(W["tested"] - 2, "twang", "a wire on the test bench", lambda r: twang(r, 520, 0.6), -18, 0.2)
    ev(W["rolls"] - 8, "rolls", "eighty rolls", lambda r: rolls(r, 18, 0.6), -16, 0.2)
    ev(W["fiveg"] - 2, "fall", "nearly all turn bad", lambda r: slide_down(r, 0.5, 520, 210), -18, 0.2)
    for k in range(5):
        ev(W["fiveg"] + 3 * k, "good", "a good one", lambda r, k=k: ting(r, 1568 * 1.1225 ** k, 0.25, 0.5), -19, 0.3)
    ev(W["woven"] - 2, "wires", "woven into the cable", lambda r: am(rust(r, 0.5), ting(r, 620, 0.3, 0.6)), -16, 0.2)
    # 18 Roebling
    ev(W["roebling"] - 2, "sparkle", "Roebling: a sparkle", chime, -18, 0.3)
    ev(W["sixtimes"] - 1, "ting", "six times", lambda r: ting(r, 1319, 0.5, 0.6), -17, 0.3)
    for k in range(6):
        ev(W["sixtimes"] + 3 * k, "toy", "a toy elephant joins the model", lambda r, k=k: G.clink(r, 900 + 130 * k, 0.1, 0.7), -18, 0.2)
    ev(W["badwire"] - 2, "rust", "the cables turn to rust", lambda r: rust(r, 0.5), -17, 0.2)
    ev(W["four"] - 1, "chime", "still four times", chime, -17, 0.3)
    # 19 adding wire
    ev(W["hundred"] - 2, "wires", "new wires slide on", lambda r: wires_in(r, 26, 0.9), -16, 0.25)
    ev(W["everyc"] - 1, "clamp", "the cable is closed", lambda r: G.hammer_hit(r, 0.7), -15, 0.2)
    ev(W["pay"] - 2, "coins", "the crook pays", lambda r: coins(r, 6), -15, 0.2)
    # 20 today
    ev(W["nobody"] + 6, "carhorn", "a car horn", lambda r: horn_car(r, 392.0, 0.18), -22, 0.25)
    ev(W["out2"] - 2, "carhorn", "another", lambda r: horn_car(r, 330.0, 0.25), -23, 0.25)
    ev(W["still"] - 2, "rust", "it is still in there", lambda r: rust(r, 0.5), -17, 0.25)
    # 21 ending
    walk(S(21)[0] + 2, W["rotten2"] - 6, "herd_end", "the herd again", -15, 6)
    ev(W["prove"] - 2, "cheer", "they proved it", lambda r: cheer(r, 1.0), -20, 0.2)
    ev(W["rotten2"] - 2, "twang", "a rusty wire springs out: '!'", lambda r: am(rust(r, 0.4), twang(r, 240, 0.7) * 0.8), -13, 0.3)
    ev(W["all"] + 9, "trumpet_small", "one small worried toot", lambda r: trumpet(r, 0.45, 420, 520, 0.2), -15, 0.3)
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
