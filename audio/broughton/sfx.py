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


def cues():
    C = []
    R = rng(1831)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_span", "the river under the marching column (hook)", span_bed, -29),
        (S(2)[0] - 4, S(3)[0] + 4, "amb_town", "Manchester on the Irwell (shot 2)", town_bed, -30),
        (S(3)[0] - 4, S(5)[0] + 4, "amb_road", "the road to town (shots 3-4)", street_bed, -31),
        (S(5)[0] - 4, S(11)[0] + 4, "amb_bridge", "on the bridge: water and working iron (shots 5-10)", span_bed, -30),
        (S(11)[0] - 4, S(13)[0] + 4, "amb_wading", "men standing in the shallows (shots 11-12)", wading_bed, -29),
        (S(13)[0] - 4, S(14)[0] + 4, "amb_evening", "the bank, evening (shot 13)", evening_bed, -31),
        (S(14)[0] - 4, S(15)[0] + 4, "amb_card", "the bounce card (shot 14)", card_bed, -37),
        (S(15)[0] - 4, S(16)[0] + 4, "amb_garden", "the swing in the garden (shot 15)", golden_bed, -31),
        (S(16)[0] - 4, S(17)[0] + 4, "amb_card2", "the boots card (shot 16)", card_bed, -37),
        (S(17)[0] - 4, S(18)[0] + 4, "amb_bolt", "back at the bolt (shot 17)", span_bed, -31),
        (S(18)[0] - 4, S(19)[0] + 4, "amb_stone", "the old stone bridge, evening (shot 18)", evening_bed, -31),
        (S(19)[0] - 4, S(20)[0] + 4, "amb_study", "the owner's study: a clock (shot 19)", study_bed, -34),
        (S(20)[0] - 4, T.TOTAL, "amb_ending", "the wreck at sunset (shot 20)", wading_bed, -31),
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

    # ------------------------------------------------ marching, locked to the deck's bounce (a footfall every 18 f)
    def steps(a, b, name, desc, lvl, plank=True, grow=(0.8, 1.0), jitter=0.0, heavy=1.0):
        fs = list(range(((a + 17) // 18) * 18, b, 18))
        if fs:
            ev(fs[0], name, desc, lambda r, fs=fs: march(r, fs, plank, grow, jitter, heavy), lvl, 0.1)

    steps(0, S(2)[0] - 2, "march_hook", "the column stamps on the bridge", -13)
    steps(S(3)[0], S(4)[0] - 2, "march_road", "boots on the road", -15, False)
    steps(S(5)[0], S(6)[0], "march_on", "boots reach the planks", -16, True, (0.6, 1.0))
    steps(S(6)[0], S(7)[0], "march_bounce", "in step: the deck thumps back", -14)
    steps(S(7)[0], S(8)[0], "march_fun", "they carry on", -15)
    steps(S(8)[0], S(9)[0], "march_stamp", "stamping harder", -13, True, (0.9, 1.25), 0.0, 1.3)
    steps(S(9)[0], W["bang"] - 4, "march_high", "higher, higher", -12, True, (1.0, 1.3), 0.0, 1.5)
    steps(W["andthe"] - 3, S(18)[0] - 2, "march_finish", "the boots that finished the bolt", -13, True, (0.9, 1.3), 0.0, 1.4)
    steps(S(18)[0] + 2, W["brk"] - 4, "march_stone", "in step on the stone bridge", -16, False)
    steps(W["brk"] + 6, S(19)[0] - 2, "march_broken", "break step: a shuffle of boots", -17, False, (1.0, 0.8), 0.28)

    # 1 hook
    ev(W["wreck"] - 2, "crack", "something gives: iron crack", lambda r: volley_bang(r, 0.7), -15, 0.25)
    ev(W["wreck"], "gasp", "onlookers: 'ooh!'", lambda r: gasp(0.8, r), -20, 0.15)
    ev(W["walking"] - 2, "whistle_bit", "a snatch of whistling", lambda r: whistling(r, [(1, 86), (1, 90), (2, 93)], 0.16), -21, 0.2)
    # 2 the bridge
    ev(W["broughton"] - 2, "sparkle", "Broughton bridge: a sparkle", chime, -20, 0.3)
    ev(W["iron"] - 2, "ting", "iron", lambda r: ting(r, 1568, 0.5, 0.6), -18, 0.3)
    ev(W["chains"] - 2, "chains", "the chains clank", lambda r: chain_rattle(r, 0.7), -17, 0.2)
    # 3 coming home
    ev(W["home"] - 2, "cheer", "someone cheers them home", lambda r: B._cheer(0.8, r), -24, 0.15)
    for k in range(4):
        ev(W["four"] - 1 + 3 * k, "count", "four abreast: a tick each", lambda r, k=k: G.clink(r, 1700 + 220 * k, 0.1, 0.7), -20, 0.2)
    # 4 the lieutenant
    ev(W["fitzgerald"] - 2, "sparkle", "Fitzgerald: a sparkle", chime, -18, 0.3)
    ev(W["remember"] - 2, "ting", "remember", lambda r: ting(r, 2093, 0.3, 0.5), -20, 0.3)
    ev(W["name"] - 2, "ting", "that name", lambda r: ting(r, 2794, 0.5, 0.6), -18, 0.35)
    # 5 left, right
    for key in ("left", "right", "left2", "right2"):
        ev(W[key] - 1, "boot", "left / right: one heavy boot", lambda r: boots(r, True, 1.3, 8), -14, 0.15)
    # 6 bouncing
    ev(W["bouncing"] - 2, "boing", "the deck bounces: '!'", lambda r: wobble(r, 0.9, 190, 1.67), -16, 0.2)
    ev(W["exactly"] - 2, "wobble", "in time with the boots", lambda r: wobble(r, 1.9, 120, 1.67), -19, 0.2)
    # 7 sensible people
    ev(W["stop"] - 2, "gasp", "the sensible ones: 'stop!'", lambda r: gasp(0.7, r), -19, 0.15)
    ev(W["stop"] - 1, "pop", "the '!' pops", pop, -19, 0.1)
    ev(W["wonderful"] - 2, "laugh", "the men think it's wonderful", lambda r: laugh(1.1, r, 8), -21, 0.15)
    # 8-9 whistling, higher
    tune = [(1, 81), (1, 86), (.5, 90), (.5, 88), (1, 86), (1, 83), (1, 86), (2, 88), (1, 81), (1, 86), (.5, 90), (.5, 93), (2, 90)]
    ev(W["whistle"] - 3, "whistling", "the column whistles our own tune", lambda r: whistling(r, tune, 0.24), -19, 0.2)
    ev(W["stamp"] - 1, "stamp", "stamp!", lambda r: boots(r, True, 2.0, 20), -11, 0.15)
    ev(W["bounce"] - 2, "creak", "the bridge groans back", lambda r: iron_groan(r, 0.9, 0.6), -18, 0.15)
    for k, key in enumerate(("higher", "higher2", "higher3")):
        ev(W[key] - 2, "up", "higher", lambda r, k=k: zip_up(r, 0.3) * (0.7 + 0.15 * k), -19 + k, 0.2)
    # 10 bang
    ev(W["bang"] - 1, "bang", "the bolt goes: BANG", lambda r: volley_bang(r, 1.4), -8, 0.35)
    ev(W["bang"] + 4, "groan", "iron complains", lambda r: iron_groan(r, 1.1, 0.4), -17, 0.2)
    for k in range(4):
        ev(W["ragged"] - 2 + 6 * k, "volley", "like a ragged volley of rifles", lambda r: volley_bang(r, r.uniform(0.4, 0.9)), -13 - (k % 2) * 2, 0.35)
    # 11 collapse
    ev(W["an"] - 4, "groan", "the post leans", lambda r: iron_groan(r, 1.3, 0.35), -13, 0.2)
    ev(W["topples"] - 1, "chains", "chains running out", lambda r: chain_rattle(r, 1.1), -13, 0.2)
    ev(W["corner"] - 2, "crash", "a corner drops: iron and timber", iron_crash, -9, 0.3)
    ev(W["drops"] - 1, "splash", "the first splash", lambda r: splash(r, 1.1, 3200), -11, 0.2)
    ev(W["forty"] - 6, "splashes", "about forty men go in", lambda r: many_splashes(r, 22, 1.6), -11, 0.2)
    ev(W["thrown"] - 2, "cry", "'whoa!'", lambda r: gasp(1.0, r), -17, 0.2)
    ev(W["against"] - 2, "clang", "against the chains", lambda r: modal(0.9, [(330.0, 1.0, 0.25), (870.0, 0.6, 0.15), (1900.0, 0.3, 0.08)], r), -14, 0.25)
    ev(W["against"], "chains", "chain rattle", lambda r: chain_rattle(r, 0.5), -18, 0.2)
    # 12 shallow
    ev(W["onlyw"] - 2, "trickle", "only water", lambda r: trickle(r, 0.9), -19, 0.15)
    ev(W["two"] - 2, "tick", "two", lambda r: G.clink(r, 1800, 0.1, 0.7), -20, 0.2)
    ev(W["feet"] - 2, "tick", "feet deep", lambda r: G.clink(r, 2150, 0.1, 0.7), -20, 0.2)
    ev(W["nobody"] - 2, "chime", "nobody dies: relief", chime, -17, 0.35)
    # 13 hurt
    ev(W["unluckily"] - 2, "slide", "unluckily", lambda r: slide_down(r, 0.7, 480, 240) * 0.5, -21, 0.2)
    ev(W["hurt"] - 2, "drip", "a drip off a shako", lambda r: drip(r, 700), -19, 0.2)
    ev(W["bones"] - 2, "creak", "someone moves carefully", lambda r: G.creak(0.35, r, 130, 190, scale=0.9) * 0.6, -21, 0.15)
    # 14 natural bounce
    ev(S(14)[0] + 2, "card_pop", "an explainer card", lambda r: pop(r, 1500), -17, 0.1)
    ev(W["natural"] - 4, "wobble", "its natural bounce", lambda r: wobble(r, 1.8, 170, 1.0), -18, 0.25)
    # 15 swing
    ev(W["push"] - 2, "push", "one small push", lambda r: G.whoosh(0.4, r, 0.2, 200, 900, 0.9, 0.12, 0.1), -19, 0.15, 0.2)
    ev(W["nothing"] - 2, "pop", "almost nothing: '?'", lambda r: pop(r, 1100), -19, 0.15)
    for k, key in enumerate(("timeit", "push2", "justright")):
        ev(W[key] - 2, "push", "a push on time", lambda r, k=k: G.whoosh(0.5, r, 0.25, 250, 1200 + 350 * k, 0.9, 0.12, 0.1), -18 + k, 0.15, 0.25)
    ev(W["climbs"] - 2, "creak", "the ropes creak at the top", lambda r: G.creak(0.6, r, 100, 170, scale=1.1), -18, 0.2)
    ev(W["higher4"] - 2, "up", "higher", lambda r: zip_up(r, 0.35), -19, 0.2)
    ev(W["higher5"] - 2, "whee", "and higher: whee", lambda r: am(zip_up(r, 0.45), G.hurrah(r, 300, 0.7)[: ns(0.45)] * 0.3), -18, 0.2)
    # 16 boots card
    ev(S(16)[0] + 2, "card_pop", "an explainer card", lambda r: pop(r, 1500), -17, 0.1)
    bs = list(range(W["boots2"] - 1, S(17)[0] - 4, 18))
    ev(bs[0], "card_boots", "boots landing together on the card", lambda r: march(r, bs, True, (0.9, 1.15)), -14, 0.15)
    ev(W["beat"] - 2, "chime", "on the beat", chime, -18, 0.3)
    # 17 the bolt
    ev(W["bolt"] - 2, "ting", "one bolt", lambda r: ting(r, 1245, 0.3, 0.5), -19, 0.3)
    ev(W["abadly"] - 2, "creak", "badly made: it grinds", lambda r: iron_groan(r, 0.8, 0.9), -17, 0.15)
    ev(W["snapped"] - 1, "snap", "snapped", lambda r: volley_bang(r, 0.8), -10, 0.3)
    ev(W["weak"] - 2, "slide", "weak already", lambda r: slide_down(r, 0.6, 420, 220) * 0.5, -21, 0.2)
    # 18 break step
    ev(W["order"] - 4, "ting", "a new order", lambda r: ting(r, 1760, 0.3, 0.5), -21, 0.3)
    ev(W["brk"] - 2, "shout", "'Break step!' (a drill shout under the narrator)", lambda r: G.hurrah(r, 120, 0.6), -20, 0.2)
    # 19 the owner
    ev(W["paid"] - 2, "coins", "he paid for it: coins", lambda r: am(G.clink(r, 3100, 0.12, 0.8), np.concatenate([np.zeros(ns(0.08)), G.clink(r, 3600, 0.14, 0.8)]), np.concatenate([np.zeros(ns(0.17)), G.clink(r, 2900, 0.16, 0.8)])), -18, 0.2)
    ev(W["fitz2"] - 2, "pop", "that name again: '!'", lambda r: pop(r, 1300), -17, 0.15)
    ev(W["too"] - 2, "sparkle", "the portrait sparkles", chime, -18, 0.35)
    # 20 ending
    ev(W["stomped"] - 2, "splashes", "stomped: splashes", lambda r: many_splashes(r, 3, 0.25), -15, 0.15)
    ev(W["dads"] - 2, "pop", "dad's: '!'", pop, -18, 0.15)
    ev(W["river2"] - 2, "splash", "into the river", lambda r: splash(r, 1.2, 3000), -12, 0.25)
    ev(W["river2"] + 12, "drip", "one last drop", lambda r: drip(r, 820), -17, 0.3)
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
