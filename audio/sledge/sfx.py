# Every sound effect + ambience bed of "The Water Boy Was Right" (the Egyptian statue sledge and the water pourer) as a
# cue list timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py
# (events placed SFX_DB = -6 dB under their naive level, beds not reduced). Desert wind, the sledge scraping over sand,
# hauling grunts, the pour and splash, the shovel, the lab and the tomb are synthesized here.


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


# ================================================================ cues
def desert_bed(dur, r, level=1.0):
    """open desert: a dry gusting wind with sand hiss and, now and then, a far bird"""
    t = tt(dur)
    hiss = hp(colored(len(t), r, 0.5), 2500, 2) * 0.12 * (0.5 + 0.5 * smooth_noise(len(t), r, 0.5))
    return mx(st(G.breeze(dur, r, 0.8 * level, 0.35, 1100)), widen(hiss * level, r, 11, 0.6), st(G.bird_chirps(dur, r, 0.12, "sparrow")) * 0.15)


def scrape(r, dur=1.0, bright=1.0):
    """wood runners grinding through dry sand: gritty band noise with a slow shove"""
    t = tt(dur)
    y = bp(r.standard_normal(len(t)), 250, 2200 * bright, 1) * (0.55 + 0.45 * smooth_noise(len(t), r, 2.0))
    y += crackle(r, dur, 120, 3000)[: len(t)] * 0.25
    return fades(y, 0.08, 0.2)


def haul_bed(dur, r):
    """the haul: desert wind, the sledge scraping steadily, the crew murmuring and creaking ropes"""
    y = np.zeros(ns(dur))
    k = r.uniform(0.2, 0.8)
    while k < dur - 0.6:
        c = G.creak(0.5, r, 60, 90, scale=1.2) * 0.25; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(1.0, 2.0)
    return mx(desert_bed(dur, r, 0.8), st(scrape(r, dur, 0.8)) * 0.35, B._murmur(dur, r, 8) * 0.18, st(y))


def heave(r, n=4, gap=0.18):
    """a few men grunting on the pull"""
    out = np.zeros(ns(gap * n + 0.5))
    for k in range(n):
        c = G.oof(r, "ugh" if k % 2 else "oof") * r.uniform(0.6, 1.0)
        i = ns(gap * k + r.uniform(0, 0.05)); out[i:i + len(c)] += c[: len(out) - i]
    return out


def shovel(r):
    """a spade biting into sand and flinging it: scrape then a soft hiss of thrown grains"""
    a = scrape(r, 0.35, 1.3)
    b_ = hp(r.standard_normal(ns(0.5)), 2500, 2) * np.exp(-tt(0.5) / 0.15) * 0.5
    out = np.zeros(ns(0.9)); out[: len(a)] += a; out[ns(0.3): ns(0.3) + len(b_)] += b_
    return fades(out, 0.005, 0.1)


def pour(r, dur=1.6):
    """water poured from a jug onto sand: a steady glug-trickle with a wet patter"""
    t = tt(dur)
    y = G.bubbles(dur, r, 26, 400, 1800)[: len(t)]
    y = y + bp(r.standard_normal(len(t)), 900, 5000, 1) * 0.25 * (0.7 + 0.3 * smooth_noise(len(t), r, 3.0))
    return fades(y, 0.05, 0.3)


def tomb_bed(dur, r):
    """a stone chamber: low air, a lantern's faint hiss, a slow drip"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 300, 2) * 0.25 + hp(r.standard_normal(len(t)), 4000, 2) * 0.02
    k = 0.7
    while k < dur - 0.3:
        c = drip(r, 700) * 0.12; i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += r.uniform(1.6, 2.6)
    return st(y)


def lab_bed(dur, r):
    """the lab: room tone, a fan hum, street murmur through the window"""
    t = tt(dur)
    hum = (np.sin(2 * np.pi * 100 * t) * 0.03 + lp(colored(len(t), r, 1.0), 400, 2) * 0.12)
    return mx(st(hum), room(dur, r) * 0.7, B._murmur(dur, r, 3) * 0.08)


def thunk(r):
    """something heavy stopping dead"""
    return G.clink(r, 180, 0.25, 0.3) * 1.2


def cues():
    C = []
    R = rng(1900)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, S(2)[0] + 4, "amb_haul", "the haul across the desert (hook)", haul_bed, -29),
        (S(2)[0] - 4, S(6)[0] + 4, "amb_haul", "the haul: wind, scraping runners, crew (shots 2-5)", haul_bed, -29),
        (S(6)[0] - 4, S(7)[0] + 4, "amb_tomb", "the tomb chamber (shot 6)", tomb_bed, -33),
        (S(7)[0] - 4, S(9)[0] + 4, "amb_lab", "the physics lab (shots 7-8)", lab_bed, -33),
        (S(9)[0] - 4, S(10)[0] + 4, "amb_card", "the half card (shot 9)", room, -36),
        (S(10)[0] - 4, S(11)[0] + 4, "amb_lab", "the lab, soaked tray (shot 10)", lab_bed, -33),
        (S(11)[0] - 4, S(12)[0] + 4, "amb_desert", "the water man on the sledge (shot 11)", desert_bed, -30),
        (S(12)[0] - 4, S(14)[0] + 4, "amb_lab", "bridge card and sandcastles (shots 12-13)", lab_bed, -34),
        (S(14)[0] - 4, S(16)[0] + 4, "amb_haul", "the sledge slides on damp sand (shots 14-15)", haul_bed, -29),
        (S(16)[0] - 4, T.TOTAL, "amb_golden", "golden evening in the desert (shot 16)", lambda d, r: mx(desert_bed(d, r, 0.5), golden_bed(d, r)), -30),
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
    ev(10, "pour", "the water man pours", lambda r: st(pour(r, 1.4)), -20, 0.15)
    ev(W["smartest"] - 2, "chime", "the halo appears: chime", chime, -14, 0.35)
    ev(W["priest"] - 2, "slide", "mistaken for a priest: a deflating whistle", lambda r: slide_down(r, 0.6, 800, 400) * 0.5, -18, 0.2)
    # 2-3 establishing, the haul
    ev(W["rides"] - 3, "creak", "the sledge creaks under the statue", lambda r: st(G.creak(1.2, r, 55, 80, scale=1.4)), -18, 0.15)
    ev(W["hauling"] - 3, "heave", "the crew heaves", lambda r: heave(r, 5), -19, 0.2)
    # 4 plough
    ev(W["drag"] - 2, "scrape", "the runners grind into dry sand", lambda r: st(scrape(r, 1.6, 1.1)), -15, 0.1)
    ev(W["heaps"] - 3, "pile", "sand piles up at the tips", lambda r: st(crackle(r, 1.0, 70, 2500)), -19, 0.1)
    ev(W["shovel"] - 3, "shovel", "the shovel inset", shovel, -15, 0.15)
    ev(W["pull"] - 3, "heave", "they pull harder", lambda r: heave(r, 6, 0.14), -16, 0.2)
    ev(W["heap"] - 3, "pile", "the heap grows", lambda r: st(scrape(r, 0.9, 0.7)), -17, 0.1)
    # 5 the water man
    ev(W["stands"] - 2, "pop", "he steps up", pop, -18, 0.2)
    ev(W["pouring"] - 6, "pour", "the jug pours", lambda r: st(pour(r, 2.2)), -14, 0.2)
    ev(W["water"] - 2, "splash", "water hits the sand", lambda r: st(splash(r, 0.6, 2500)), -17, 0.2)
    # 6 tomb
    ev(W["experts"] - 2, "babble", "the experts murmur", lambda r: G.babble(1.0, r, 115, 1.0, 4.0, 0.8), -23, 0.25)
    ev(W["blessing"] - 3, "chime", "ritual blessing: a solemn chime", lambda r: chime(r, (784.0, 988.0, 1175.0), 0.12), -17, 0.4)
    # 7-8 lab
    ev(W["built"] - 2, "click", "the tiny sledges are set down", lambda r: G.clink(r, 1400, 0.08, 0.6), -18, 0.1)
    ev(W["dragged"] - 3, "string", "the string pulls the mini sledge", lambda r: st(scrape(r, 1.2, 1.4)) * 0.6, -18, 0.1)
    ev(W["ploughs"] - 3, "pile", "dry sand ploughs up", lambda r: st(crackle(r, 1.0, 80, 3000)), -18, 0.1)
    ev(W["sticks"] - 2, "thud", "it sticks", thunk, -15, 0.15)
    ev(W["damp"] - 3, "drip", "the damp tray", lambda r: drip(r, 900), -18, 0.2)
    ev(W["glides"] - 2, "zip", "it glides", zip_up, -16, 0.2)
    # 9 luckily
    ev(S(9)[0] + 2, "pop", "the half card pops up", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["luckily"] - 2, "ding", "luckily: ding", lambda r: ting(r, 1760, 0.7, 0.7), -14, 0.3)
    ev(W["half"] - 2, "shrink", "the force halves", lambda r: slide_down(r, 0.5, 900, 600) * 0.4, -18, 0.2)
    # 10 unluckily (deadpan)
    ev(W["unluckily"] - 2, "squelch", "unluckily: a soggy squelch", squelch, -16, 0.15)
    ev(W["worse"] - 3, "sink", "the sledge sinks into mud", lambda r: squelch(r, 0.7), -17, 0.15)
    # 11 tricky
    ev(W["trickiest"] - 3, "pour", "a careful dribble", lambda r: st(trickle(r, 1.2)), -19, 0.15)
    ev(W["job"] - 2, "gulp", "nervous gulp", lambda r: drip(r, 500), -19, 0.15)
    # 12-13 bridges and sandcastles
    ev(S(12)[0] + 2, "pop", "the bridge card", pop, -17, 0.1, 0.0, "card_pop")
    ev(W["bridges"] - 2, "swell", "water bridges form", lambda r: swell(r, 1.2, 400, 1000), -17, 0.3)
    ev(W["cling"] - 2, "squelch", "grains cling", lambda r: squelch(r, 0.35), -19, 0.15)
    ev(W["pours"] - 2, "crumble", "the dry castle pours away", lambda r: st(crackle(r, 1.4, 90, 2500)), -16, 0.15)
    ev(W["holds"] - 2, "ting", "the damp castle holds", lambda r: ting(r, 2349, 0.4, 0.6), -17, 0.3)
    ev(W["slumps"] - 3, "slump", "the soaked castle slumps", lambda r: squelch(r, 0.8), -15, 0.15)
    # 14-15 slide, half the crew
    ev(W["slides"] - 3, "glide", "the sledge slides over damp sand", lambda r: G.whoosh(1.2, r, 0.5, 300, 1800, 0.9, 0.3, 0.3), -17, 0.15, 0.5)
    ev(W["half2"] - 2, "sit", "half the crew sit down", lambda r: st(G.clink(r, 160, 0.3, 0.3)) * 1.2, -15, 0.2)
    ev(W["half2"] + 4, "sigh", "relieved sighs", lambda r: G.whoosh(0.9, r, 0.4, 300, 1200, 0.9, 0.3, 0.6), -20, 0.2, 0.4)
    # 16 finale
    ev(W["jug"] - 3, "pour", "the jug again", lambda r: st(pour(r, 1.6)), -18, 0.2)
    ev(W["work"] - 2, "chime", "doing the work: chime", chime, -15, 0.35)
    ev(W["nobody"] - 3, "whoosh", "the crane up", lambda r: G.whoosh(1.4, r, 0.6, 300, 1500, 0.9, 0.4, 0.3), -19, 0.15, 0.6)
    ev(W["years"] - 2, "sparkle", "four thousand years: sparkle", lambda r: chime(r, (1568.0, 1976.0, 2349.0, 3136.0), 0.07), -14, 0.4)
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
