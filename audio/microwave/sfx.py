# Every sound effect + ambience bed of the microwave short ("A Pocketful of Radar", Percy Spencer, 1945) as a cue
# list timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py
# (events placed SFX_DB = -6 dB under their naive level, beds not reduced). The lab hum, the magnetron's buzz, the
# sticky squelch, the paper bag, popcorn, the patent stamp, steam, water pipes, the 1960s kitchen, hands rubbing and
# the till ding are synthesized here.


import os
import sys
import importlib.util
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, make_ir, convolve_st, momentary_max, integrated, colored, modal, smooth_noise  # noqa: E402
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

def page_flips(r, dur, n):
    out = np.zeros(ns(dur))
    for k in range(n):
        tm = dur * (k / n) ** 0.8
        t = tt(0.08)
        c = bp(r.standard_normal(len(t)), 1500, 7000, 1) * np.exp(-t / 0.02) * r.uniform(0.5, 1.0)
        out[ns(tm):ns(tm) + len(c)] += c[: len(out) - ns(tm)]
    return fades(out, 0.002, 0.05)

def pops(r, k=3, gap=0.12):
    out = np.zeros(ns(gap * k + 0.3))
    for i in range(k):
        c = G.clink(r, r.uniform(1100, 1700), 0.12, 0.6)
        out[ns(gap * i):ns(gap * i) + len(c)] += c[: len(out) - ns(gap * i)]
    return out

def pop(r, f=1500):
    return G.clink(r, f, 0.15, 0.6)

# ================================================================ microwave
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


def buzz(dur, r, f0=120.0, edge=0.5):
    """the magnetron running: a tube hum with a warbling high whine on top"""
    t = tt(dur)
    y = np.sin(2 * np.pi * f0 * t) * 0.35 + np.sin(2 * np.pi * 2 * f0 * t) * 0.2 + np.sin(2 * np.pi * 3 * f0 * t) * 0.08
    wh = np.sin(2 * np.pi * (2400 + 60 * np.sin(2 * np.pi * 3 * t)) * t) * 0.04 * edge
    y += wh + bp(r.standard_normal(len(t)), 1500, 5000, 1) * 0.05 * edge * (0.6 + 0.4 * smooth_noise(len(t), r, 4))
    return fades(y, 0.25, 0.3)


def lab_bed(dur, r):
    """the 1945 lab: room tone, a distant machine hum, an occasional tool clink"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 700, 2) * 0.3 + np.sin(2 * np.pi * 60 * t) * 0.03 + np.sin(2 * np.pi * 180 * t) * 0.01
    k = r.uniform(0.6, 1.6)
    while k < dur - 0.2:
        c = G.clink(r, r.uniform(1800, 3200), 0.06, 0.6) * r.uniform(0.08, 0.2)
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(1.4, 3.2)
    return st(y)


def factory_bed(dur, r):
    """the factory: a busy hall rumble with rhythmic machine thumps"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 400, 2) * 0.5 + np.sin(2 * np.pi * 50 * t) * 0.04
    k = 0.0
    while k < dur:
        c = lp(r.standard_normal(ns(0.08)), 300, 2) * np.exp(-tt(0.08) / 0.02) * 0.5
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += 0.42
    return mx(st(y), B._murmur(dur, r, 6) * 0.25)


def yard_bed(dur, r):
    return mx(st(G.breeze(dur, r, 0.6, 0.12, 900)), st(G.bird_chirps(dur, r, 0.35, "sparrow")) * 0.3, st(factory_bed(dur, r)[0]) * 0.25)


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


def kitchen_bed(dur, r):
    """a 1960s kitchen: fridge hum, birds through the window"""
    t = tt(dur)
    y = np.sin(2 * np.pi * 100 * t) * 0.05 + lp(colored(len(t), r, 1.0), 600, 2) * 0.2
    return mx(st(y), st(G.bird_chirps(dur, r, 0.5, "sparrow")) * 0.25)


def room(dur, r):
    return st(G.breeze(dur, r, 0.5, 0.06, 700))


def squelch(r, dur=0.45):
    """sticky: a wet squish"""
    t = tt(dur)
    f = 300 + 500 * np.sin(np.pi * t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 * np.exp(-t / 0.2)
    y += bp(r.standard_normal(len(t)), 400, 2500, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t)) * np.exp(-t / 0.15) * 0.6
    return fades(y, 0.005, 0.1)


def crinkle(r, dur=0.6, density=70.0):
    """a paper bag crinkling"""
    out = np.zeros(ns(dur) + ns(0.05))
    for _ in range(int(dur * density)):
        L = ns(r.uniform(0.004, 0.02)); i = ns(r.uniform(0, dur))
        c = bp(r.standard_normal(L), 1500, 8000, 1) * np.exp(-np.arange(L) / (L / 2.5)) * r.uniform(0.2, 1.0)
        out[i:i + L] += c[: len(out) - i]
    return fades(out, 0.005, 0.05)


def popcorn(r, dur=1.6, rate=22.0):
    """popcorn: a burst of popping kernels, dense at first and thinning out"""
    out = np.zeros(ns(dur) + ns(0.1))
    k = 0.0
    while k < dur:
        f = r.uniform(700, 1800)
        L = ns(0.04)
        t = tt(0.04)
        c = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) + hp(r.standard_normal(L), 1200, 2) * np.exp(-t / 0.004) * 0.8) * r.uniform(0.4, 1.0)
        i = ns(k); out[i:i + L] += c[: len(out) - i]
        k += r.exponential(1.0 / (rate * (1.0 - 0.6 * k / dur)))
    return fades(out, 0.001, 0.15)


def stamp(r):
    """the patent office stamp: a thump on paper and a little rattle"""
    t = tt(0.4)
    y = lp(r.standard_normal(len(t)), 600, 2) * np.exp(-t / 0.03) + np.sin(2 * np.pi * 90 * t) * np.exp(-t / 0.06) * 0.8
    c = G.clink(r, 2200, 0.05, 0.5)[: len(t)]
    y[: len(c)] += c * 0.2
    return fades(y, 0.001, 0.1)


def steam(r, dur=1.2):
    """a steam hiss puffing out"""
    t = tt(dur)
    y = hp(r.standard_normal(len(t)), 2500, 2) * env_pts(dur, [(0, 0), (0.05, 1), (dur * 0.5, 0.6), (dur, 0)])
    return fades(y * 0.5, 0.01, 0.2)


def pipes(dur, r):
    """water gurgling in the pipes, drips"""
    y = G.bubbles(dur, r, 14, 250, 1200)
    k = 0.2
    while k < dur - 0.1:
        c = G.clink(r, r.uniform(1800, 2600), 0.05, 0.4) * 0.35
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(0.25, 0.45)
    return fades(y, 0.1, 0.2)


def rub(r, dur=1.0, rate=5.0):
    """hands rubbing: brushy noise swells back and forth"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 800, 5000, 1) * (0.3 + 0.7 * np.abs(np.sin(np.pi * rate * t)))
    return fades(y * 0.6, 0.05, 0.15)


def till(r):
    """a cash-register ding with a drawer clunk"""
    t = tt(0.25)
    clunk = lp(r.standard_normal(len(t)), 800, 2) * np.exp(-t / 0.04) * 0.6
    out = np.zeros(ns(1.8)); out[:len(clunk)] += clunk
    d = ting(r, 2637, 0.6, 0.7); i = ns(0.06); out[i:i + len(d)] += d[: len(out) - i]
    return out


def boing(r, dur=0.5):
    """a cartoon boing (a weight lands)"""
    t = tt(dur)
    f = 180 * (1 + 0.5 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)
    return fades(y, 0.002, 0.1)


# ================================================================ cues
def cues():
    C = []
    R = rng(1945)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, W["melted"] - 2, "amb_lab", "hook: the lab around the giant oven (shot 1)", lambda d, r: lab_bed(d, r), -30),
        (W["melted"] - 2, 161, "amb_card", "the candy bar card (shot 1)", lambda d, r: room(d, r), -36),
        (157, W["percy"] - 2, "amb_yard", "the factory yard: breeze, sparrows, the works (shot 2)", lambda d, r: yard_bed(d, r), -29),
        (W["percy"] - 2, 299, "amb_lab", "the lab (shot 2)", lambda d, r: lab_bed(d, r), -30),
        (291, 372, "amb_study", "the study at night: clock, crickets (shot 3)", lambda d, r: study_bed(d, r), -31),
        (364, W["he3"] - 2, "amb_lab", "the lab (shot 4)", lambda d, r: lab_bed(d, r), -30),
        (W["he3"] - 2, 584, "amb_factory", "the factory hall (shot 4)", lambda d, r: factory_bed(d, r), -28),
        (584, 704, "amb_lab", "the lab (shot 5)", lambda d, r: lab_bed(d, r), -30),
        (704, 742, "amb_card", "the melted candy card (shot 6)", lambda d, r: room(d, r), -36),
        (742, 946, "amb_lab", "the lab (shots 7-8)", lambda d, r: lab_bed(d, r), -30),
        (946, 1024, "amb_card", "the patent card (shot 9)", lambda d, r: room(d, r), -36),
        (1024, 1201, "amb_lab", "the lab and the giant oven (shots 10-11)", lambda d, r: lab_bed(d, r), -30),
        (1197, 1584, "amb_card", "cards (shots 12-14)", lambda d, r: room(d, r), -36),
        (1576, 1668, "amb_kitchen", "the kitchen in 1967 (shot 15)", lambda d, r: kitchen_bed(d, r), -30),
        (1668, 1742, "amb_card", "the oven card (shot 16)", lambda d, r: room(d, r), -36),
        (1738, T.TOTAL, "amb_lab", "the lab (shots 17-18)", lambda d, r: lab_bed(d, r), -30),
    ]
    for (a, b, name, desc, gen, lvl) in beds:
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.3, 0.4), lvl, "bed", send=0.0, group=name))

    # ------------------------------------------------ the magnetron humming whenever it runs on screen
    for (a, b, lvl, desc) in [(0, W["melted"] - 2, -30, "the giant oven hums"), (W["percy"] - 2, 295, -28, "the magnetron on the bench"),
                              (368, W["he3"] - 2, -20, "the magnetron close up"), (584, 704, -22, "the running magnetron"),
                              (742, 946, -25, "the magnetron"), (1024, 1201, -27, "the giant oven running")]:
        add(Cue(fr(a), "buzz", desc, (lambda r=rr(), d=fr(b) - fr(a): (st(buzz(d, r)), 0.0)), lvl, "bed", send=0.0, group="buzz"))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -17, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        if i in (13, 14):
            continue
        add(Cue(fr(S(i)[0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -17, send=0.15, group="whoosh_xfade"))

    # 1 hook
    add(Cue(fr(W["pounds"] - 2), "boing", "seven hundred and fifty pounds: a heavy cartoon boing", lambda: (boing(rng(25)), 0.0), -15, send=0.15))
    add(Cue(fr(W["pounds"] + 2), "whoa", "the men: whoa", lambda: (B._whoas(rng(26)), 0.0), -17, send=0.3))
    add(Cue(fr(W["melted"] - 2), "squelch", "the candy bar melting", lambda: (squelch(rng(128), 0.6), 0.0), -15, send=0.1))
    # 3 the study
    add(Cue(fr(W["books"] - 3), "pages", "pages turning", lambda: (crinkle(rng(353), 0.5, 25) * 0.6, 0.0), -21, send=0.1))
    add(Cue(fr(W["physics"] - 3), "ding", "the idea pops up: physics!", lambda: (chime(rng(342)), 0.0), -16, send=0.3))
    # 4 the magnetron, the factory
    add(Cue(fr(W["invisible"] - 3), "waves", "the invisible waves roll out", lambda: (B._shimmer(rng(471)) * 0.7, 0.0), -17, send=0.35))
    add(Cue(fr(W["thousand"] - 2), "clatter", "the tables filling with tubes", lambda: (pops(rng(558), 5, 0.08), 0.0), -20, send=0.2))
    # 5 the pocket
    add(Cue(fr(W["warm"] - 3), "warm", "something warm: a rising wobble", lambda: (slide_up(rng(660)), 0.0), -20, send=0.2))
    add(Cue(fr(W["sticky"] - 2), "squelch", "sticky", lambda: (squelch(rng(674)), 0.0), -13, send=0.1))
    add(Cue(fr(W["sticky"] + 4), "uh", "Percy: uh-oh", lambda: (G.oof(rng(675), "oh"), 0.0), -17, send=0.2))
    add(Cue(fr(W["melted2"] - 2), "squelch", "melted", lambda: (squelch(rng(727), 0.7), 0.0), -15, send=0.1))
    # 7 snacks
    add(Cue(fr(W["gets"] - 2), "pop", "the snacks pop onto the bench", lambda: (pop(rng(803)), 0.0), -15, send=0.1))
    add(Cue(fr(W["snacks"] - 1), "crinkle", "the paper bag", lambda: (crinkle(rng(813), 0.5), 0.0), -18, send=0.1))
    # 8 popcorn
    add(Cue(fr(W["holds"] - 2), "crinkle", "he holds up the bag", lambda: (crinkle(rng(834), 0.7), 0.0), -18, send=0.1))
    add(Cue(fr(W["pop"] - 2), "popcorn", "the popcorn pops all over the lab", lambda: (popcorn(rng(907), 1.5), 0.0), -9, send=0.25))
    add(Cue(fr(W["all"]), "whoa", "the colleague: whoa", lambda: (G.whoa(rng(915)), 0.0), -16, send=0.2))
    # 9 patent
    add(Cue(fr(944), "slide", "the patent slides in", lambda: (G.whoosh(0.5, rng(944), 0.25, 300, 2000, 0.8, 0.15, 0.3), 0.25), -18, send=0.1))
    add(Cue(fr(W["patents"] - 3), "stamp", "the seal stamped", lambda: (stamp(rng(979)), 0.0), -10, send=0.2))
    # 10-11 the giant oven
    add(Cue(fr(W["cook2"] - 3), "steam", "steam puffs from the oven", lambda: (st(steam(rng(1041), 1.0)), 0.0), -17, send=0.15))
    add(Cue(fr(W["minutes"] - 2), "ding", "food in minutes: ding", lambda: (ting(rng(1054), 2093, 0.7, 0.7), 0.0), -14, send=0.3))
    for k in range(5):
        add(Cue(fr(W["five"] - 4 + k * 3), "plonk", "a grown man appears", (lambda r=rr(), k=k: (G.clink(r, 520 + 60 * k, 0.12, 0.3), 0.0)), -17, send=0.1, group="plonk"))
    add(Cue(fr(W["water"] - 3), "pipes", "the water pipes gurgle and drip", lambda: (st(pipes(fr(1201) - fr(W["water"] - 3), rng(1162))), 0.0), -18, send=0.15))
    # cards
    for f in (1201, 1358, 1473, 1668):
        add(Cue(fr(f), "pop", "a card pops up", (lambda r=rr(): (pop(r), 0.0)), -17, send=0.1, group="card_pop"))
    add(Cue(fr(W["twist"] - 3), "wobble", "the molecules twist", lambda: (B._shimmer(rng(1282)) * 0.5, 0.0), -19, send=0.3))
    add(Cue(fr(W["bump"] - 2), "bumps", "the molecules bump and rub", lambda: (pops(rng(1393), 6, 0.09), 0.0), -18, send=0.15))
    add(Cue(fr(W["heat"] - 3), "warm", "it makes heat", lambda: (slide_up(rng(1463)), 0.0), -19, send=0.2))
    add(Cue(fr(W["rubbing2"] - 2), "rub", "hands rubbing", lambda: (st(rub(rng(1480), fr(W["fast"]) - fr(W["rubbing2"]) + 0.2, 2.5)), 0.0), -18, send=0.1))
    add(Cue(fr(W["fast"] - 3), "rub", "very very fast", lambda: (st(rub(rng(1561), 0.6, 9.0)), 0.0), -16, send=0.1))
    # 15 kitchen
    add(Cue(fr(W["counter"] - 3), "ding", "the kitchen oven: ding", lambda: (ting(rng(1652), 1760, 0.8, 0.7), 0.0), -15, send=0.25))
    # 16 the oven card
    add(Cue(fr(W["candy3"] - 2), "squelch", "the candy bar melts again", lambda: (squelch(rng(1711), 0.6), 0.0), -16, send=0.1))
    # 17-18 paid
    add(Cue(fr(W["paid"] - 2), "envelope", "the envelope", lambda: (crinkle(rng(1777), 0.4, 40), 0.0), -18, send=0.1))
    add(Cue(fr(W["dollars"] - 2), "till", "two dollars: ding", lambda: (till(rng(1831)), 0.0), -12, send=0.25))
    add(Cue(fr(W["not"] - 2), "slide_down", "not even enough", lambda: (slide_down(rng(1851), 0.8, 650, 260) * 0.5, 0.0), -18, send=0.2))
    add(Cue(fr(W["lifetime"] - 3), "stack", "a tower of candy bars stacks up", lambda: (pops(rng(1871), 9, 0.067), 0.0), -17, send=0.15))
    return C


def slide_up(r, dur=0.7, f0=300, f1=900):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.3 * np.sin(2 * np.pi * 8 * t))
    return fades(y * 0.5, 0.03, 0.2)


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
    # a brick lab and a kitchen: short early echoes
    field = make_ir(1.0, 1945, pre=0.015, hf=1.4, early=[(0.07, 0.4, -0.5), (0.16, 0.3, 0.6), (0.29, 0.18, -0.2)])
    out += 0.4 * convolve_st(send, field)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
