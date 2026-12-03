# Every sound effect + ambience bed of "Can Oil Stop a Storm?" (Benjamin Franklin's teaspoon of oil) as a cue list timed
# to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed
# SFX_DB = -6 dB under their naive level, beds not reduced). The lapping pond, the open sea, gulls, ducks, the slop
# bucket, oil drips, the magnifying chime and the buttery slide are synthesized here.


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


# ================================================================ cues
def cues():
    C = []
    R = rng(1773)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, W["flattened"], "amb_windy", "the choppy pond (hook)", windy_bed, -29),
        (W["flattened"] - 6, S(2)[0] + 4, "amb_calm", "the pond gone flat: birds", calm_bed, -31),
        (S(2)[0] - 4, W["famous"] - 3, "amb_street", "a London street (shot 2)", street_bed, -29),
        (W["famous"] - 3, S(3)[0] + 4, "amb_study", "his study: clock (shot 2)", study_bed, -32),
        (S(3)[0] - 4, S(5)[0] + 4, "amb_sea", "the open sea: swell, wind, gulls (shots 3-4)", sea_bed, -27),
        (S(5)[0] - 4, S(6)[0] + 4, "amb_card", "the old writer's card (shot 5)", room, -36),
        (S(6)[0] - 4, W["luckily"] - 30 if False else W["it"], "amb_windy", "the windy pond (shots 6-9)", windy_bed, -28),
        (W["it"] - 6, S(11)[0] + 4, "amb_calm", "the half acre gone flat (shots 9-10)", calm_bed, -31),
        (S(11)[0] - 4, W["oil4"] - 3, "amb_park", "the common (shot 11)", park_bed, -30),
        (W["oil4"] - 3, W["ready"] - 3, "amb_card", "the walking stick card", room, -36),
        (W["ready"] - 3, S(12)[0] + 4, "amb_park", "the puddle (shot 11)", park_bed, -31),
        (S(12)[0] - 4, S(15)[0] + 4, "amb_card", "science cards (shots 12-14)", room, -36),
        (S(15)[0] - 4, S(16)[0] + 4, "amb_study", "Lord Rayleigh's room at night (shot 15)", study_bed, -31),
        (S(16)[0] - 4, S(17)[0] + 4, "amb_card", "the one-molecule card (shot 16)", room, -36),
        (S(17)[0] - 4, T.TOTAL, "amb_golden", "golden evening: crickets (shot 17)", golden_bed, -29),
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
        if i in (13, 14):
            continue
        ev(S(i)[0], "whoosh_xfade", f"crossfade into shot {i}", lambda r: G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), -18, 0.15, 0.32)

    # 1 hook
    ev(W["flattened"] - 3, "calm", "flattened: the calm sweeps across the pond", lambda r: swell(r, 1.3, 1100, 380), -13, 0.35)
    ev(W["teaspoon"] - 2, "ting", "a teaspoon: ting", lambda r: ting(r, 2637, 0.45, 0.7), -13, 0.3)
    ev(W["teaspoon"] + 6, "pour", "the oil pours", lambda r: st(trickle(r, 0.75)), -18)
    ev(8, "quack", "a duck on the choppy water", lambda r: quack(r), -18, 0.2)
    # 2 London, the study
    for k in range(7):
        ev(S(2)[0] + 6 + k * 9, "step", "his steps on the cobbles", step, -22, 0.1, 0.0, "step")
    ev(W["everything"] - 3, "pop", "he tests everything: pop", pop, -15, 0.2)
    ev(W["scientist"] - 2, "spark", "sparks from the machine", lambda r: st(crackle(r, 0.55, 80)), -19, 0.2)
    # 3 the fleet
    ev(S(3)[0] + 8, "creak", "the ships creak", lambda r: G.creak(1.3, r, 60, 100), -21, 0.2)
    ev(W["strangely"] - 3, "glint", "strangely smooth wakes: a glassy shimmer", lambda r: swell(r, 1.6, 700, 1500), -17, 0.4)
    # 4 the deck
    ev(S(4)[0] + 10, "creak", "the deck creaks", lambda r: G.creak(0.9, r, 80, 130), -22, 0.2)
    ev(W["explanation"] - 3, "hm", "the captain explains", lambda r: G.babble(0.55, r, 115, 1.0, 4.5, 0.9), -22, 0.2)
    ev(W["tipped"] - 3, "bucket", "the bucket tips: a wooden knock", knock, -15, 0.15)
    ev(W["greasy"] - 2, "slop", "greasy dishwater pours", lambda r: st(trickle(r, 0.9)), -15, 0.15)
    ev(W["overboard"] - 2, "splash", "overboard: splash", lambda r: st(splash(r, 0.9)), -12, 0.25)
    ev(W["overboard"] + 5, "eww", "a sailor: eww", lambda r: G.oof(r, "oh"), -20, 0.2)
    # 5 the old writer
    ev(S(5)[0] + 10, "bubbles", "the diver's bubbles", lambda r: st(bubbles_diver(r, 2.2)), -19, 0.2)
    ev(W["poured"] - 3, "pour", "he pours oil under the waves", lambda r: st(trickle(r, 0.8)), -19)
    ev(W["so"] - 2, "calm", "the surface goes flat and clear", lambda r: swell(r, 1.2, 450, 1300), -16, 0.35)
    ev(W["bottom"] - 3, "chime", "the sea bed shows", chime, -17, 0.35)
    # 6 marching
    for k in range(9):
        ev(S(6)[0] + 6 + k * 8, "step", "Franklin marches", step, -20, 0.1, 0.0, "step")
    ev(W["marches"], "gust", "a gust across the common", lambda r: G.whoosh(1.2, r, 0.5, 200, 1200, 1.0, 0.4, 0.4), -17, 0.2, 0.5)
    ev(W["choppy"] - 3, "splash", "choppy water slaps the bank", lambda r: st(splash(r, 0.55, 2200)), -17, 0.2)
    ev(W["little"] - 2, "ting", "a little oil on the spoon", lambda r: ting(r, 2349, 0.35, 0.6), -17, 0.3)
    # 7 pouring at the near side
    ev(W["pours"] - 2, "pour", "he pours", lambda r: st(trickle(r, 0.9)), -17)
    ev(W["wind"] - 3, "gust", "the wind picks up", lambda r: G.whoosh(1.4, r, 0.7, 180, 1500, 1.1, 0.4, 0.5), -12, 0.2, 0.55)
    ev(W["back"] - 1, "splat", "it blows right back: splat", lambda r: squelch(r, 0.55), -10, 0.15)
    ev(W["back"] + 6, "oof", "Franklin: oof", lambda r: G.oof(r, "oof"), -15, 0.2)
    # 8 the walk round
    for k in range(14):
        ev(845 + k * 6, "step", "hurrying round the pond", step, -21, 0.1, 0.0, "step")
    ev(W["tries"] - 2, "ting", "he tries again", lambda r: ting(r, 2093, 0.4, 0.6), -18, 0.3)
    # 9 the slick
    ev(W["teaspoon2"] - 2, "ting", "one teaspoon", lambda r: ting(r, 2637, 0.5, 0.7), -13, 0.3)
    ev(W["teaspoon2"] + 6, "pour", "the pour", lambda r: st(trickle(r, 0.8)), -16)
    ev(W["it"] - 3, "calm", "it spreads and spreads", lambda r: swell(r, 2.6, 300, 1050), -12, 0.45)
    ev(W["half"] - 2, "chime", "half an acre", lambda r: chime(r, (1175.0, 1480.0, 1760.0), 0.1), -17, 0.35)
    ev(W["mirror"] - 3, "chime", "smooth as a mirror", chime, -13, 0.4)
    ev(W["mirror"] + 10, "quack", "a pleased duck", lambda r: quack(r, 360), -19, 0.25)
    # 10 luckily
    ev(W["luckily"] - 2, "ding", "luckily: ding", lambda r: ting(r, 1760, 0.7, 0.7), -14, 0.3)
    ev(W["every"] - 3, "ha", "he laughs", lambda r: G.hurrah(r, 125, 1.0), -22, 0.25)
    # 11 unluckily
    ev(W["unluckily"] - 2, "slide", "unluckily: a sinking whistle", lambda r: slide_down(r, 0.7, 700, 300) * 0.5, -17, 0.2)
    ev(W["nearby"] - 3, "gasp", "everyone nearby: uh-oh", lambda r: B._whoas(r), -18, 0.3)
    for k in range(5):
        ev(1141 + k * 14, "knock", "the walking stick taps", knock, -19, 0.15, 0.0, "stick")
    ev(W["oil4"] - 3, "pop", "the card pops up", pop, -16, 0.1)
    ev(W["hollow"] - 3, "cork", "the cap off the hollow stick: a hollow pop", lambda r: knock(r)[: ns(0.3)], -12, 0.3)
    ev(W["hollow"] + 6, "glug", "oil inside", lambda r: st(trickle(r, 0.6)), -20)
    ev(W["ready"] + 14, "quack", "the puddle's duck", lambda r: quack(r, 300, 3), -14, 0.2)
    ev(W["pond3"] - 6, "pour", "a drop for the puddle", lambda r: st(trickle(r, 0.55)), -18)
    ev(W["pond3"], "calm", "the puddle goes flat", lambda r: swell(r, 0.8, 600, 1400), -18, 0.3)
    # 12-14 science cards
    for i in (12, 13, 14):
        ev(S(i)[0] + 2, "pop", "a card pops up", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["wind2"] - 2, "gust", "wind", lambda r: G.whoosh(1.0, r, 0.4, 250, 1600, 1.0, 0.3, 0.4), -18, 0.2, 0.4)
    ev(W["grabbing"] - 3, "grab", "grabbing the water's skin", lambda r: squelch(r, 0.35), -17, 0.1)
    ev(W["dragging"] - 3, "drag", "dragging it into waves", lambda r: st(splash(r, 1.0, 1500)), -20, 0.2)
    ev(W["spreads3"] - 3, "calm", "the film spreads", lambda r: swell(r, 1.7, 350, 1000), -16, 0.35)
    ev(W["grip"] - 3, "slip", "the wind cannot get a grip", zip_up, -17, 0.2)
    ev(W["trying"] - 3, "rub", "reaching for the tablecloth", lambda r: st(rub(r, 0.9, 2.2)), -21, 0.1)
    ev(W["buttered"] - 3, "squelch", "buttered", lambda r: squelch(r, 0.5), -13, 0.1)
    ev(W["slide"] - 2, "zip", "the fingers slide", zip_up, -14, 0.2)
    ev(W["off"] - 2, "off", "right off: a whoosh", lambda r: G.whoosh(0.6, r, 0.2, 500, 3000, 0.8, 0.2, 0.3), -13, 0.2, 0.2)
    # 15 Rayleigh
    ev(W["measured"] - 2 + 9, "drip", "one drop into the trough", lambda r: drip(r, 800), -11, 0.35)
    ev(W["measured"] + 14, "calm", "the film opens out", lambda r: swell(r, 1.2, 500, 900), -19, 0.35)
    ev(W["really"] - 3, "pop", "what oil really does: pop", pop, -15, 0.2)
    # 16 one molecule
    for k in range(8):
        ev(W["about"] - 2 + k * 3, "mol", "a molecule stands up", lambda r, k=k: G.clink(r, 700 + 90 * k, 0.1, 0.4), -20, 0.15, 0.0, "mol")
    ev(W["thick"] - 3, "chime", "one molecule thick", chime, -15, 0.35)
    # 17 finale
    ev(W["calmed"] - 3, "quack", "the evening duck", lambda r: quack(r, 330), -18, 0.3)
    ev(W["with2"] - 2, "pour", "a last trickle", lambda r: st(trickle(r, 0.5)), -23)
    ev(W["layer"] - 3, "pop", "the magnifier pops up", pop, -14, 0.2)
    ev(W["one3"] - 3, "ting", "one", lambda r: ting(r, 2093, 0.4, 0.6), -17, 0.3)
    ev(W["deep"] - 2, "drip", "deep: one last drop", lambda r: drip(r, 520), -11, 0.4)
    ev(min(T.TOTAL - 14, W["deep"] + 14), "quack", "the duck has the last word", lambda r: quack(r, 350, 1), -17, 0.25)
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
    field = make_ir(1.0, 1773, pre=0.015, hf=1.4, early=[(0.07, 0.4, -0.5), (0.16, 0.3, 0.6), (0.29, 0.18, -0.2)])
    out += 0.4 * convolve_st(send, field)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
