# Every sound effect + ambience bed of "Left, Right, Splash" (Broughton Suspension Bridge, 1831: riflemen marching in
# step bounce a chain bridge until a bolt snaps) as a cue list timed to the picture (timeline.py), rendered into one
# stereo SFX stem with the shared rules of audio/sfx.py (events placed SFX_DB = -6 dB under their naive level, beds not
# reduced). The boots, the iron, the river, the whistling and the study are synthesized here.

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



# ================================================================ bridge sounds
def boots(r, plank=True, heavy=1.0, men=16):
    """one footfall of a whole column: many boots landing almost together, a low thud, and the deck answering"""
    out = np.zeros(ns(0.55))
    for k in range(men):
        c = G.stroll_step(r, 0.35) * r.uniform(0.3, 0.8); i = ns(abs(r.normal(0, 0.012))); out[i:i + len(c)] += c[: len(out) - i]
    t = tt(0.55)
    out[: len(t)] += (np.sin(2 * np.pi * 68 * t) * np.exp(-t / 0.07) * 2.2 * heavy)[: len(out)]
    if plank:
        m = modal(0.55, [(118.0, 1.0, 0.11), (233.0, 0.6, 0.07), (410.0, 0.3, 0.05)], r)[: len(out)]
        out[: len(m)] += m * 1.4 * heavy
    for _ in range(3):
        c = G.clink(r, r.uniform(2600, 4800), 0.08, 0.5) * 0.25; i = ns(r.uniform(0.01, 0.12)); out[i:i + len(c)] += c[: len(out) - i]
    return fades(out, 0.001, 0.08)


def march(r, frames, plank=True, grow=(0.8, 1.0), jitter=0.0, heavy=1.0):
    """footfalls on the given frames (relative to the first); jitter > 0 = men out of step"""
    t0 = frames[0]
    out = np.zeros(ns((frames[-1] - t0) / 30 + 0.8))
    for k, f in enumerate(frames):
        g = grow[0] + (grow[1] - grow[0]) * k / max(1, len(frames) - 1)
        for _ in range(7 if jitter else 1):
            if jitter:
                c = boots(r, plank, heavy * 0.35, 2) * g * r.uniform(0.35, 0.7)
                i = ns(max(0.0, (f - t0) / 30 + r.uniform(-jitter, jitter)))
            else:
                c = boots(r, plank, heavy) * g
                i = ns((f - t0) / 30)
            out[i:i + len(c)] += c[: max(0, len(out) - i)]
    return out


def whistling(r, notes, q=0.3):
    """several soldiers whistling our own little tune, not quite in unison. notes = [(beats, midi)]"""
    dur = sum(b for b, _ in notes) * q + 0.4
    out = np.zeros((2, ns(dur)))
    for v in range(4):
        t0 = r.uniform(0, 0.025)
        det = r.uniform(-0.12, 0.12)
        for b, m in notes:
            d = b * q
            t = tt(d * 0.9)
            f = 440 * 2 ** ((m + det - 69) / 12) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t + v)) * (1 - 0.03 * np.exp(-t / 0.03))
            y = np.sin(2 * np.pi * np.cumsum(f) / SR) + bp(r.standard_normal(len(t)), 1500, 4500, 1) * 0.06
            place(out, pan(fades(y, 0.02, 0.05) * 0.4, -0.6 + 0.4 * v), t0)
            t0 += d
    return out


def volley_bang(r, big=1.0):
    t = tt(0.9)
    snap = hp(r.standard_normal(len(t)), 900, 2) * np.exp(-t / 0.012) * 2.2
    boom = np.sin(2 * np.pi * 74 * t) * np.exp(-t / 0.12) * 1.3 * big
    ring = modal(0.9, [(523.0, 0.6, 0.18), (1397.0, 0.45, 0.12), (2650.0, 0.25, 0.07)], r)
    return fades(am(snap + boom, ring * 0.8), 0.0005, 0.2)


def iron_groan(r, dur=1.2, scale=0.45):
    return G.creak(dur, r, 45, 120, scale=scale)[: ns(dur)]


def iron_crash(r):
    t = tt(1.8)
    clang = modal(1.8, [(142.0, 1.0, 0.5), (367.0, 0.8, 0.35), (811.0, 0.6, 0.25), (1630.0, 0.35, 0.15)], r)
    thud = np.sin(2 * np.pi * 52 * t) * np.exp(-t / 0.22) * 1.8
    rubble = lp(r.standard_normal(len(t)), 1400, 1) * np.exp(-t / 0.3) * 0.5
    return fades(am(clang, thud + rubble), 0.001, 0.4)


def splash(r, dur=0.8, bright=3500.0):
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 300, bright, 1) * np.exp(-t / 0.18) * 0.8
    b_ = G.bubbles(dur, r, 40, 300, 1800)[: len(t)]
    y[: len(b_)] += b_ * 0.8
    return fades(y, 0.004, 0.15)


def many_splashes(r, n=18, spread=1.5):
    out = np.zeros((2, ns(spread + 1.2)))
    for k in range(n):
        c = splash(r, r.uniform(0.6, 1.0), r.uniform(2200, 4200)) * r.uniform(0.4, 1.0)
        place(out, pan(c, r.uniform(-0.8, 0.8)), spread * (k / n) ** 0.8 + r.uniform(0, 0.08))
    return out


def chain_rattle(r, dur=0.8):
    return G.rattle(dur, r, 40, heavy=True)


def wobble(r, dur=1.8, f=150.0, rate=1.7):
    """the bridge's own bounce: a deep rubbery tone swaying at its natural pace"""
    t = tt(dur)
    fq = f * (1 + 0.22 * np.sin(2 * np.pi * rate * t))
    ph = 2 * np.pi * np.cumsum(fq) / SR
    y = (np.sin(ph) + 0.45 * np.sin(2 * ph)) * (0.55 + 0.45 * np.abs(np.sin(np.pi * rate * t)))
    return fades(y * 0.5, 0.08, 0.35)


def river_bed(dur, r):
    return mx(lapping(dur, r, 0.75), st(G.breeze(dur, r, 0.45, 0.08, 800)), st(G.bird_chirps(dur, r, 0.35, "sparrow")) * 0.22)


def span_bed(dur, r):
    """on the bridge: the river under it and iron working"""
    return mx(river_bed(dur, r), st(G.creak(dur, r, 28, 44, scale=0.55)[: ns(dur)]) * 0.09)


def town_bed(dur, r):
    return mx(river_bed(dur, r) * 0.8, B._murmur(dur, r, 4) * 0.25)


def wading_bed(dur, r):
    return mx(lapping(dur, r, 1.0), st(G.bubbles(dur, r, 9, 300, 1200)) * 0.3, B._murmur(dur, r, 5) * 0.22)


def evening_bed(dur, r):
    return mx(golden_bed(dur, r), lapping(dur, r, 0.4))


def card_bed(dur, r):
    return st(G.breeze(dur, r, 0.3, 0.04, 600))


def buzz(r, dur=1.4):
    """a couple of flies: a wavering nasal buzz"""
    t = tt(dur)
    out = np.zeros(len(t))
    for k in range(2):
        f = r.uniform(170, 230) * (1 + 0.12 * smooth_noise(len(t), r, 3.0))
        ph = 2 * np.pi * np.cumsum(f) / SR
        out += np.sign(np.sin(ph)) * (0.5 + 0.5 * smooth_noise(len(t), r, 1.5)) * 0.3
    return fades(bp(out, 300, 3000, 2), 0.1, 0.25)


def saw(r, dur=1.0, strokes=4):
    """an ice saw: rasping strokes"""
    t = tt(dur)
    env = np.abs(np.sin(np.pi * strokes * t / dur)) ** 0.6
    y = bp(r.standard_normal(len(t)), 1800, 7000, 2) * env * 0.6
    return fades(y, 0.02, 0.08)


def ice_clink(r, n=3):
    """ice blocks knocking: glassy high ticks"""
    out = np.zeros(ns(0.12 * n + 0.3))
    for k in range(n):
        c = ting(r, r.uniform(2600, 3600), 0.12, 0.5) * r.uniform(0.6, 1.0); i = ns(0.12 * k + r.uniform(0, 0.03))
        out[i:i + len(c)] += c[: len(out) - i]
    return out


def coins(r, n=6):
    out = np.zeros(ns(0.09 * n + 0.3))
    for k in range(n):
        c = G.clink(r, r.uniform(2700, 3800), 0.14, 0.8) * r.uniform(0.5, 1.0); i = ns(0.09 * k + r.uniform(0, 0.03))
        out[i:i + len(c)] += c[: len(out) - i]
    return out


def clang(r):
    """an iron cell door shutting"""
    return mx(modal(1.2, [(180.0, 1.0, 0.35), (460.0, 0.7, 0.25), (1170.0, 0.4, 0.12), (2300.0, 0.2, 0.06)], r), st(knock(r)) * 0.8)


def pour(r, dur=1.4):
    """sawdust poured: soft dry hiss"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 900, 6000, 1) * (0.4 + 0.6 * np.sin(np.pi * t / dur)) * 0.5
    return fades(y, 0.1, 0.3)


def sizzle(r, dur=1.2):
    return crackle(r, dur, 90.0, 5000.0)


def harbour_bed(dur, r):
    return mx(lapping(dur, r, 0.8), sea_bed(dur, r) * 0.5, B._murmur(dur, r, 6) * 0.3)


def cell_bed(dur, r):
    y = room(dur, r)
    d = np.zeros(ns(dur)); k = 0.5
    while k < dur - 0.3:
        c = drip(r, 820) * 0.25; i = ns(k); d[i:i + len(c)] += c[: len(d) - i]; k += 1.3
    return mx(y, st(d))


def hold_bed(dur, r):
    y = np.zeros(ns(dur)); k = 0.6
    while k < dur - 1.0:
        c = G.creak(0.8, r, 80, 130, scale=0.8) * 0.3; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]; k += r.uniform(1.6, 2.6)
    return mx(room(dur, r), st(y), lapping(dur, r, 0.4))


def pond_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.6, 0.3, 900)), st(G.bird_chirps(dur, r, 0.15, "sparrow")) * 0.15)


def tropic_bed(dur, r):
    return mx(lapping(dur, r, 0.6), st(G.crickets(dur, r, 2)) * 0.18, st(G.breeze(dur, r, 0.3, 0.05, 700)))


def cues():
    C = []
    R = rng(1806)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_tropic", "a hot tropical wharf (hook)", tropic_bed, -30),
        (S(2)[0] - 4, S(3)[0] + 4, "amb_boston", "Boston harbour (shot 2)", harbour_bed, -30),
        (S(3)[0] - 4, S(4)[0] + 4, "amb_pond", "a frozen pond in winter (shot 3)", pond_bed, -31),
        (S(4)[0] - 4, S(5)[0] + 4, "amb_tropic2", "the Caribbean bakes (shot 4)", tropic_bed, -30),
        (S(5)[0] - 4, S(6)[0] + 4, "amb_loading", "loading the Favorite (shot 5)", harbour_bed, -30),
        (S(6)[0] - 4, S(7)[0] + 4, "amb_card", "the newspaper card (shot 6)", card_bed, -37),
        (S(7)[0] - 4, S(8)[0] + 4, "amb_street", "Boston street (shot 7)", street_bed, -31),
        (S(8)[0] - 4, S(9)[0] + 4, "amb_sea", "three weeks at sea (shot 8)", sea_bed, -29),
        (S(9)[0] - 4, S(10)[0] + 4, "amb_tropic3", "the wharf, a puddle (shot 9)", tropic_bed, -30),
        (S(10)[0] - 4, S(11)[0] + 4, "amb_cell", "debtors' prison (shot 10)", cell_bed, -33),
        (S(11)[0] - 4, S(12)[0] + 4, "amb_chase", "the wharf at evening (shot 11)", harbour_bed, -30),
        (S(12)[0] - 4, S(13)[0] + 4, "amb_fruit", "the tropic wharf at evening (shot 12)", tropic_bed, -30),
        (S(13)[0] - 4, S(15)[0] + 4, "amb_boston2", "Boston wharf (shots 13-14)", harbour_bed, -31),
        (S(15)[0] - 4, S(17)[0] + 4, "amb_card2", "the heat and sweater cards (15-16)", card_bed, -37),
        (S(17)[0] - 4, S(18)[0] + 4, "amb_hold", "the ship's hold (shot 17)", hold_bed, -32),
        (S(18)[0] - 4, S(19)[0] + 4, "amb_card3", "the crumbs card (shot 18)", card_bed, -37),
        (S(19)[0] - 4, S(20)[0] + 4, "amb_sea2", "the Tuscany at sea (shot 19)", sea_bed, -29),
        (S(20)[0] - 4, S(21)[0] + 4, "amb_card4", "the map card (shot 20)", card_bed, -37),
        (S(21)[0] - 4, S(22)[0] + 4, "amb_boston3", "loading 180 tons (shot 21)", harbour_bed, -30),
        (S(22)[0] - 4, S(23)[0] + 4, "amb_calcutta", "Calcutta wharf, a crowd (shot 22)", street_bed, -29),
        (S(23)[0] - 4, S(24)[0] + 4, "amb_card5", "the newspaper again (shot 23)", card_bed, -37),
        (S(24)[0] - 4, T.TOTAL, "amb_ending", "Calcutta at sunset (shot 24)", street_bed, -30),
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
        ev(f, "whoosh_cut", "camera cut accent", lambda r: G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), -20, 0.1, 0.07)
    for i in T.XFADE:
        ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -19, 0.15, 0.32)
    for i in (6, 15, 16, 18, 20, 23):
        ev(S(i)[0] + 2, "card_pop", f"explainer card pops (shot {i})", lambda r: pop(r, 1500), -17, 0.1)

    # 1 hook: frozen pond water in the tropics
    ev(W["frozen"] - 2, "ice", "a block of ice: glassy clink", lambda r: ice_clink(r, 2), -18, 0.25)
    ev(W["water"] - 2, "drip", "it starts to drip", lambda r: drip(r, 900), -17, 0.25)
    ev(W["water"] + 8, "drip", "another drip", lambda r: drip(r, 760), -19, 0.25)
    ev(W["people"] - 2, "pop", "a local: '?'", lambda r: pop(r, 1100), -18, 0.15)
    ev(W["tropics"] - 2, "pop", "another: '?'", lambda r: pop(r, 1300), -19, 0.15)
    # 2 Boston 1806
    ev(W["frederic"] - 2, "sparkle", "Frederic Tudor: a sparkle", chime, -20, 0.3)
    ev(W["plan"] - 2, "idea", "a plan: lightbulb ting", lambda r: ting(r, 2093, 0.45, 0.6), -17, 0.35)
    # 3 the pond
    ev(W["freeze"] - 2, "creak", "the ice groans as it freezes", lambda r: G.creak(0.6, r, 80, 120, scale=0.6), -20, 0.2)
    ev(W["solid"] - 3, "saw", "sawing blocks out of the pond", lambda r: saw(r, 0.9, 4), -18, 0.15)
    # 4 the Caribbean bakes
    ev(W["caribbean"] - 2, "sizzle", "the heat: a faint sizzle", lambda r: sizzle(r, 1.2), -22, 0.15)
    ev(W["bakes"] - 2, "sweat", "phew: a sweat drop", lambda r: drip(r, 1200), -19, 0.2)
    # 5 loading the Favorite
    ev(W["fills"] - 2, "ice", "blocks stacked: clinks", lambda r: ice_clink(r, 4), -18, 0.2)
    ev(W["pondice"] - 2, "ice", "more pond ice", lambda r: ice_clink(r, 3), -19, 0.2)
    ev(W["favorite"] - 2, "sparkle", "the name board: a sparkle", chime, -18, 0.3)
    ev(W["sends"] - 2, "sail", "the sails fill: a big whoosh", lambda r: G.whoosh(1.1, r, 0.4, 150, 900, 0.9, 0.3, 0.2), -16, 0.2, 0.4)
    ev(W["martinique"] - 2, "creak", "the ship creaks away", lambda r: G.creak(0.8, r, 90, 140, scale=1.0), -20, 0.2)
    # 6 the paper
    ev(W["reports"] - 2, "rustle", "the paper rustles", lambda r: rub(r, 0.5, 6.0), -19, 0.1)
    ev(W["no"] - 2, "circle", "the headline gets circled", lambda r: zip_up(r, 0.4), -18, 0.2)
    # 7 laughter
    ev(S(7)[0] - 1, "laugh", "Boston laughs", lambda r: laugh(1.0, r, 8), -17, 0.15)
    # 8 at sea
    ev(W["sea"] - 2, "creak", "the hull creaks", lambda r: G.creak(0.9, r, 70, 110, scale=1.1), -19, 0.2)
    ev(W["turns"] - 2, "trickle", "the cargo turns to water", lambda r: trickle(r, 1.2), -17, 0.15)
    ev(W["water2"] - 2, "splash", "a slosh on deck", lambda r: splash(r, 0.6, 2400), -18, 0.2)
    # 9 the loss
    ev(W["four"] - 2, "coins", "money flies away", lambda r: coins(r, 7), -16, 0.2)
    ev(W["dollars"] - 2, "slide", "losing it all", lambda r: slide_down(r, 0.8, 520, 200) * 0.5, -19, 0.2)
    ev(W["keeps"] - 2, "ice", "picks up another block", lambda r: ice_clink(r, 2), -19, 0.2)
    ev(W["loses2"] - 2, "laugh", "the locals laugh", lambda r: laugh(0.8, r, 5), -21, 0.15)
    # 10 prison
    ev(W["prison"] - 3, "clang", "the cell door clangs shut", clang, -12, 0.3)
    # 11 the chase
    ev(W["sheriffs"] - 2, "pop", "sheriffs: '!'", lambda r: pop(r, 1300), -17, 0.15)
    ev(W["sheriffs"], "running", "running boots on planks", lambda r: boots(r, True, 0.8, 3), -15, 0.15)
    ev(W["chasing"], "running", "more running", lambda r: boots(r, True, 0.8, 3), -16, 0.15)
    ev(W["wharf"] - 2, "sail", "off he sails", lambda r: G.whoosh(0.8, r, 0.3, 200, 1200, 0.9, 0.2, 0.15), -18, 0.15, 0.3)
    # 12 fruit
    ev(W["iceh"] - 2, "ice", "fruit packed in ice", lambda r: ice_clink(r, 2), -20, 0.2)
    ev(W["nearly"] - 2, "squelch", "rotten: a squelch", squelch, -16, 0.15)
    ev(W["rots"] - 4, "flies", "flies buzz", lambda r: buzz(r, 1.6), -19, 0.15)
    # 13 luckily
    ev(W["luckily"] - 2, "chime", "luckily", chime, -19, 0.3)
    ev(W["give"] - 2, "fist", "a determined fist: whoosh", lambda r: G.whoosh(0.35, r, 0.12, 400, 2200, 0.8, 0.1, 0.1), -18, 0.15, 0.12)
    # 14 the melting block
    ev(W["unluckily"] - 2, "slide", "unluckily", lambda r: slide_down(r, 0.7, 480, 240) * 0.5, -20, 0.2)
    ev(W["never2"] - 2, "trickle", "the block melts", lambda r: trickle(r, 1.4), -17, 0.15)
    ev(W["stay"] - 1, "pop", "'?!'", lambda r: pop(r, 1200), -18, 0.15)
    ev(W["frozen2"] + 4, "drip", "plip", lambda r: drip(r, 820), -17, 0.25)
    # 15 heat
    ev(W["cold"] - 2, "cross", "the snowflake crossed out", lambda r: zip_up(r, 0.3), -19, 0.2)
    ev(W["creeps"] - 2, "creep", "heat creeps in: rising warble", lambda r: swell(r, 1.2, 300, 900) * 0.6, -20, 0.2)
    # 16 sweater
    ev(W["fluffy"] - 2, "fluff", "fluffy: a soft puff", lambda r: G.whoosh(0.5, r, 0.2, 200, 900, 0.9, 0.2, 0.3), -20, 0.15, 0.2)
    ev(W["traps"] - 2, "bubbles", "still air pockets appear", lambda r: am(pop(r, 1700), np.concatenate([np.zeros(ns(0.1)), pop(r, 2000)]), np.concatenate([np.zeros(ns(0.2)), pop(r, 2300)])), -19, 0.2)
    ev(W["terrible"] - 2, "boing", "the cold bounces off", lambda r: wobble(r, 0.7, 200, 3.0), -19, 0.2)
    # 17 the hold
    ev(W["stacks"] - 2, "ice", "blocks stacked tight", lambda r: ice_clink(r, 4), -17, 0.2)
    ev(W["bricks"] - 2, "thunk", "like bricks: a thunk", knock, -18, 0.2)
    ev(W["sawdust"] - 4, "pour", "buried in sawdust", lambda r: pour(r, 1.6), -18, 0.15)
    # 18 crumbs
    ev(W["pockets"] - 2, "bubbles", "tiny pockets of air", lambda r: am(pop(r, 1900), np.concatenate([np.zeros(ns(0.12)), pop(r, 2400)])), -19, 0.2)
    ev(W["sweater2"] - 2, "chime", "a sweater for ice", chime, -17, 0.3)
    # 19 Tuscany
    ev(W["tuscany"] - 2, "sparkle", "the Tuscany", chime, -19, 0.3)
    ev(W["sails2"] - 2, "sail", "sails fill", lambda r: G.whoosh(1.0, r, 0.4, 150, 900, 0.9, 0.3, 0.2), -17, 0.2, 0.4)
    ev(W["calcutta"] - 2, "gull", "a gull", lambda r: gull(r, 1500), -21, 0.2)
    # 20 the map
    ev(W["four2"] - 2, "route", "the ship sails the route", lambda r: swell(r, 1.4, 350, 1100) * 0.6, -20, 0.2)
    ev(W["miles"] - 2, "ting", "sixteen thousand miles", lambda r: ting(r, 2349, 0.4, 0.5), -19, 0.3)
    # 21 tons
    ev(W["hundred"] - 4, "ice", "a hundred and eighty tons: lots of clinks", lambda r: ice_clink(r, 6), -17, 0.2)
    # 22 Calcutta
    ev(W["arrives"] - 2, "creak", "the ship docks", lambda r: G.creak(0.7, r, 80, 120, scale=1.0), -19, 0.2)
    ev(W["calcutta2"] - 2, "cheer", "Calcutta cheers", lambda r: B._cheer(1.2, r), -16, 0.15)
    ev(W["fool"] - 2, "slide", "the fool of Boston", lambda r: slide_down(r, 0.6, 440, 250) * 0.5, -20, 0.2)
    ev(W["iceking"] - 2, "crown", "the Ice King: a crown sparkle", lambda r: chime(r, (1568.0, 1976.0, 2349.0, 3136.0), 0.08), -15, 0.35)
    ev(W["king"] + 4, "cheer", "the crowd roars", lambda r: B._cheer(1.0, r), -17, 0.15)
    # 23 the newspaper again
    ev(W["newspaper"] - 2, "rustle", "the old paper", lambda r: rub(r, 0.5, 6.0), -19, 0.1)
    ev(W["newspaper"] + 6, "wink", "a wink: ting", lambda r: ting(r, 2794, 0.3, 0.5), -18, 0.3)
    # 24 ending
    ev(W["right"] - 2, "cheer", "the crowd cheers", lambda r: B._cheer(1.0, r), -18, 0.15)
    ev(W["joke2"] - 2, "sparkle", "no joke: a last sparkle", chime, -16, 0.35)
    ev(W["joke2"] + 6, "ice", "one last clink", lambda r: ice_clink(r, 2), -18, 0.3)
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
