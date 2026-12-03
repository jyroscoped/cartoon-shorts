# Every sound effect + ambience bed of the Pisa short ("Saved by a War", Pisa 1173-2001) as a cue list timed
# to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed
# SFX_DB = -6 dB under their naive level, beds not reduced). Piazza air, pigeons, masons' hammers, the marching army,
# stone creaks, the mattress, the drill and the tape measure are synthesized here (noise, modal partials, formants).
import os
import sys
import importlib.util
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)
from dsp import SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, widen, make_ir, convolve_st, momentary_max, integrated, colored, modal  # noqa: E402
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


def seq(clips, total):
    """place [(t, clip)] into one stereo clip of `total` seconds"""
    out = np.zeros((2, ns(total)))
    for tm, c in clips:
        place(out, c if np.ndim(c) == 2 else st(c), tm)
    return out


# ================================================================ piazza
def coo(r, f0=None):
    """one rock-dove 'croo-oo': a breathy low hoot that swells and dips"""
    f0 = f0 or r.uniform(280, 340)
    d = r.uniform(0.55, 0.8)
    t = tt(d)
    u = t / d
    f = f0 * (1 + 0.12 * np.sin(np.pi * np.clip(u * 1.6, 0, 1)) - 0.18 * np.clip(u - 0.55, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.25 * np.sin(2 * ph)
    am = np.sin(np.pi * np.clip(u / 0.45, 0, 1)) * (u < 0.45) + 0.8 * np.sin(np.pi * np.clip((u - 0.45) / 0.55, 0, 1)) * (u >= 0.45)
    y = y * am + bp(r.standard_normal(len(t)), 300, 1200, 1) * 0.1 * am
    return fades(lp(y, 1400, 1), 0.01, 0.05)


def flutter(r, dur=0.7):
    """a pigeon taking off: wing claps"""
    out = np.zeros(ns(dur))
    tm, gap = 0.0, 0.07
    while tm < dur - 0.05:
        t = tt(0.05)
        c = bp(r.standard_normal(len(t)), 500, 3500, 1) * np.exp(-t / 0.012)
        i = ns(tm)
        out[i:i + len(c)] += c[: len(out) - i]
        tm += gap
        gap *= 1.08
    return fades(out, 0.001, 0.05)


def pigeons(dur, r, n=3):
    out = np.zeros((2, ns(dur)))
    for k in range(n):
        tm = r.uniform(0, max(0.05, dur - 1.0))
        place(out, pan(coo(r) * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), tm)
    return out


def piazza_bed(dur, r, crowd=0.3, birds=2, bright=1000):
    x = mx(st(G.breeze(dur, r, 0.8, 0.12, bright)), pigeons(dur, r, birds) * 0.35,
           st(G.bird_chirps(dur, r, 0.35, "sparrow")) * 0.25)
    if crowd:
        x = mx(x, B._murmur(dur, r, 10) * crowd)
    return x


def golden_piazza(dur, r, crowd=0.0):
    x = mx(B._golden(dur, r), pigeons(dur, r, 1) * 0.3)
    if crowd:
        x = mx(x, B._murmur(dur, r, 10) * crowd)
    return x


# ================================================================ stone, tools, war
def bell(r, f=330.0, vel=1.0, tau=2.2):
    """a distant church bell (minor-third hum + strike)"""
    d = tau * 1.6
    y = modal(d, [(f * 0.5, 0.5, tau * 1.2), (f, 1.0, tau), (f * 1.19, 0.6, tau * 0.8), (f * 1.5, 0.35, tau * 0.6),
                  (f * 2.0, 0.4, tau * 0.5), (f * 2.51, 0.2, tau * 0.3)], r)
    return fades(lp(y / max(1e-9, np.abs(y).max()) * vel, 3500, 1), 0.001, 0.4)


def chisel(r, big=1.0):
    """a mason's hammer on a chisel into marble: bright tink + stone chip"""
    d = 0.35
    t = tt(d)
    f = r.uniform(2100, 2700)
    y = modal(d, [(f, 1.0, 0.05), (f * 1.73, 0.5, 0.03), (f * 2.9, 0.3, 0.02)], r)
    y += hp(r.standard_normal(len(t)), 2500, 2) * np.exp(-t / 0.006) * 0.7 * big
    y += bp(r.standard_normal(len(t)), 600, 2500, 1) * np.exp(-t / 0.03) * 0.3
    return fades(y, 0.0003, 0.05)


def taps(r, dur, rate=2.6, voices=2):
    out = np.zeros((2, ns(dur)))
    for v in range(voices):
        tm = r.uniform(0, 0.3)
        p = (v / max(1, voices - 1) - 0.5) * 1.2 if voices > 1 else 0.0
        while tm < dur - 0.2:
            place(out, pan(chisel(r) * r.uniform(0.5, 1.0), p), tm)
            tm += 1 / rate * r.uniform(0.85, 1.15)
    return out


def creak_stone(r, dur=1.4, low=1.0):
    """the tower groaning as it settles: a slow low stone-and-timber creak"""
    y = G.creak(dur, r, 55 * low, 85 * low, rough=0.2, noise=0.08, scale=0.7)
    t = tt(dur)
    rumble = lp(colored(len(t), r, 1.3), 160, 2) * np.sin(np.pi * t / dur) * 0.6
    return fades(np.asarray(y)[:len(t)] + rumble[:len(np.asarray(y)[:len(t)])], 0.05, 0.2)


def clatter(r):
    """tools dropped on the ground: two clanks + a bounce"""
    out = np.zeros(ns(0.7))
    for tm, f in [(0.0, 900), (0.06, 1300), (0.21, 1100), (0.33, 1500)]:
        c = G.clink(r, f * r.uniform(0.9, 1.1), 0.15, 0.9) * r.uniform(0.6, 1.0)
        i = ns(tm)
        out[i:i + len(c)] += c[: len(out) - i]
    return out


def march(r, dur, rate=2.0, n=6):
    """a column of soldiers on gravel"""
    out = np.zeros((2, ns(dur)))
    tm = 0.0
    while tm < dur - 0.2:
        for k in range(n):
            place(out, pan(G.stroll_step(r, 0.7) * 0.4, (k / (n - 1) - 0.5) * 1.2), tm + r.uniform(0, 0.03))
        tm += 1 / rate
    return out


def clash(r):
    """swords crossing: two bright scrapes"""
    d = 0.6
    t = tt(d)
    y = modal(d, [(1750, 1.0, 0.25), (2900, 0.6, 0.18), (4400, 0.35, 0.1)], r)
    y += bp(r.standard_normal(len(t)), 3000, 9000, 1) * np.exp(-t / 0.08) * 0.6
    return fades(y, 0.0005, 0.1)


def page_flips(r, dur, n):
    out = np.zeros(ns(dur))
    for k in range(n):
        tm = dur * (k / n) ** 0.8
        t = tt(0.08)
        c = bp(r.standard_normal(len(t)), 1500, 7000, 1) * np.exp(-t / 0.02) * r.uniform(0.5, 1.0)
        i = ns(tm)
        out[i:i + len(c)] += c[: len(out) - i]
    return fades(out, 0.002, 0.05)


# ================================================================ cards, mattress, drill
def ting(r, f=2637.0, tau=0.5, vel=0.6):
    t = tt(tau * 3)
    y = modal(tau * 3, [(f, 1.0, tau), (f * 2.32, 0.35, tau * 0.45), (f * 4.25, 0.15, tau * 0.25)], r)
    y += hp(r.standard_normal(len(t)), 4000, 2) * np.exp(-t / 0.002) * 0.3
    return fades(y * vel / max(1e-9, np.abs(y).max()), 0.0003, 0.2)


def boing(r, f0=180, f1=420, dur=0.5):
    """cartoon spring"""
    t = tt(dur)
    f = f0 + (f1 - f0) * (1 - np.exp(-t / 0.05)) + 30 * np.sin(2 * np.pi * 11 * t)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.4))
    return fades(y, 0.002, 0.08)


def squish(r, dur=0.5):
    """foam squashed: soft compressing air"""
    t = tt(dur)
    y = lp(colored(len(t), r, 0.8), 900, 1) * np.clip(t / 0.08, 0, 1) * np.exp(-t / 0.2)
    y += np.sin(2 * np.pi * (90 - 40 * t / dur) * t) * np.exp(-t / 0.15) * 0.3
    return fades(y, 0.005, 0.08)


def plop(r):
    t = tt(0.5)
    y = lp(r.standard_normal(len(t)), 300, 2) * np.exp(-t / 0.05) * 1.2 + np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.08) * 0.6
    return fades(y, 0.001, 0.08)


def drill(dur, r):
    """an auger rig: diesel idle + grinding bit in clay"""
    t = tt(dur)
    eng = sum(np.sin(2 * np.pi * 34 * k * t + r.uniform(0, 6)) / k for k in range(1, 7)) * 0.4
    eng = lp(eng * (1 + 0.2 * np.sin(2 * np.pi * 8.5 * t)), 900, 1)
    grind = bp(colored(len(t), r, 0.7), 300, 2200, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t)) * 0.6
    return fades(eng + grind, 0.3, 0.4)


def scoop(r):
    """a lump of wet clay pulled out"""
    t = tt(0.6)
    y = bp(colored(len(t), r, 0.5), 300, 2500, 1) * np.clip(t / 0.05, 0, 1) * np.exp(-t / 0.18)
    y += np.asarray(G.bubbles(0.6, r, 25, 200, 900, (0.01, 0.04), np.exp(-t / 0.2)))[:len(t)] * 0.4
    return fades(y, 0.002, 0.08)


def tape_zip(r, dur=0.9):
    out = np.zeros(ns(dur))
    tm, gap = 0.0, 0.05
    while tm < dur - 0.03:
        c = G.clink(r, r.uniform(2600, 3400), 0.02, 1.2) * 0.5
        i = ns(tm)
        out[i:i + len(c)] += c[: len(out) - i]
        tm += gap
        gap = max(0.012, gap * 0.9)
    return fades(out, 0.002, 0.05)


def shutter(r):
    """a camera shutter: click-clack"""
    out = np.zeros(ns(0.2))
    for tm, f in [(0.0, 3200), (0.07, 2400)]:
        t = tt(0.03)
        c = hp(r.standard_normal(len(t)), 2000, 2) * np.exp(-t / 0.004) + G.clink(r, f, 0.03, 1.2)[:len(t)] * 0.5
        i = ns(tm)
        out[i:i + len(c)] += c[: len(out) - i]
    return out


def pops(r, k=3, gap=0.12):
    out = np.zeros(ns(gap * k + 0.3))
    for i in range(k):
        c = G.clink(r, r.uniform(1100, 1700), 0.12, 0.6)
        out[ns(gap * i):ns(gap * i) + len(c)] += c[: len(out) - ns(gap * i)]
    return out


def rewind(r, dur=0.8):
    """a tape-rewind zip downwards (the tower 'goes back in time')"""
    t = tt(dur)
    f = 1800 * np.exp(-t / dur * 1.6) + 200
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3
    return fades(bp(y, 300, 4000, 1) * np.sin(np.pi * t / dur), 0.01, 0.05)


def slime(r, dur=1.4):
    """a snail going nowhere fast: tiny wet squelches"""
    out = np.zeros(ns(dur))
    for k in range(4):
        t = tt(0.15)
        c = np.asarray(G.bubbles(0.15, r, 30, 900, 2600, (0.004, 0.01), np.exp(-t / 0.05)))[:len(t)]
        i = ns(0.2 + k * 0.32)
        out[i:i + len(c)] += c[: len(out) - i]
    return out


# ================================================================ cues
def cues():
    C = []
    R = rng(1173)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W

    # ------------------------------------------------ beds (not reduced)
    beds = [(0, 138, "amb_piazza", "the Field of Miracles today: breeze, pigeons, sparrows, tourists (shot 1)", lambda d, r: piazza_bed(d, r, 0.35, 3), -27),
            (134, 335, "amb_building", "1173: open meadow, breeze, birds (shot 2)", lambda d, r: piazza_bed(d, r, 0.0, 2, 1200), -29),
            (331, 480, "amb_card", "card: soft breeze under the diagram (shot 3)", lambda d, r: st(G.breeze(d, r, 0.6, 0.08, 800)), -33),
            (476, 612, "amb_war", "golden: war years, wind (shot 4)", lambda d, r: golden_piazza(d, r), -30),
            (608, 703, "amb_card", "card: soft breeze (shot 5)", lambda d, r: st(G.breeze(d, r, 0.6, 0.08, 800)), -33),
            (699, 985, "amb_building", "the masons return: meadow and birds (shots 6-8)", lambda d, r: piazza_bed(d, r, 0.0, 2, 1200), -29),
            (981, 1033, "amb_golden", "golden: townsfolk (shot 9)", lambda d, r: golden_piazza(d, r, 0.35), -30),
            (1029, 1176, "amb_piazza", "1990: tourists in the piazza (shot 10)", lambda d, r: piazza_bed(d, r, 0.4, 2), -27),
            (1172, 1274, "amb_card", "card (shot 11)", lambda d, r: st(G.breeze(d, r, 0.6, 0.08, 800)), -33),
            (1270, 1516, "amb_golden", "golden: the mattress on the lawn, loop card (shots 12-13)", lambda d, r: golden_piazza(d, r), -30),
            (1512, 1754, "amb_piazza", "the works: piazza air (shots 14-15)", lambda d, r: piazza_bed(d, r, 0.15, 2), -28),
            (1750, 1815, "amb_card", "card (shot 16)", lambda d, r: st(G.breeze(d, r, 0.6, 0.08, 800)), -33),
            (1811, T.TOTAL, "amb_golden", "golden evening with tourists (shots 17-18)", lambda d, r: golden_piazza(d, r, 0.3), -29)]
    for (a, b, name, desc, gen, lvl) in beds:
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.3, 0.4), lvl, "bed", send=0.0, group=name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -16, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        add(Cue(fr(T.SHOTS[i][0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -16, send=0.15, group="whoosh_xfade"))

    # 1 hook
    add(Cue(fr(W["tower"]), "bell", "a far church bell over the piazza", lambda: (pan(bell(rng(29), 294, 0.8), -0.2), 0.0), -18, send=0.4))
    add(Cue(fr(W["falling"] - 2), "shutter", "the friend snaps the 'holding it up' photo", lambda: (shutter(rng(48)), 0.0), -14, p=-0.3, send=0.1))
    add(Cue(fr(W["war"] - 3), "clash", "crossed swords pop up: clang", lambda: (clash(rng(108)), 0.0), -11, send=0.25))
    # 2 building
    add(Cue(fr(W["building"] - 4), "taps", "masons chiselling marble", lambda: (taps(rng(222), fr(W["lean"]) - fr(W["building"]) + 0.1, 2.4, 3), 0.0), -15, send=0.2))
    add(Cue(fr(W["gleaming"] - 2), "sparkle", "the white marble gleams", lambda: (mx(ting(rng(236), 2637, 0.5, 0.5), ting(rng(237), 3520, 0.4, 0.4)), 0.0), -13, send=0.3))
    add(Cue(fr(W["lean"] - 6), "creak", "the tower creaks over", lambda: (creak_stone(rng(323), 1.4), 0.0), -9, send=0.3))
    add(Cue(fr(W["lean"] + 4), "uh_oh", "the masons: 'uh-oh'", lambda: (B._groans(rng(327), [(0.0, "oh", 0.9), (0.2, "oof", 0.7)]), 0.0), -12, send=0.15))
    # 3 card: soil
    add(Cue(fr(331), "pop", "the card pops up", lambda: (G.clink(rng(331), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["clay"]), "squish", "soft clay", lambda: (squish(rng(382), 0.5), 0.0), -13, send=0.1))
    add(Cue(fr(W["sand"]), "pour", "sand trickles", lambda: (bp(colored(ns(0.6), rng(394), 0.3), 2000, 8000, 1) * np.sin(np.pi * tt(0.6) / 0.6) * 0.6, 0.0), -16, send=0.1))
    add(Cue(fr(W["only"] - 2), "pops", "the 3 m foundation pops in", lambda: (pops(rng(445), 3, 0.09), 0.0), -14, send=0.1))
    # 4 war
    add(Cue(fr(W["war2"] - 3), "clash", "war: clang", lambda: (clash(rng(507)), 0.0), -12, send=0.25))
    add(Cue(fr(492), "march", "soldiers marching past", lambda: (march(rng(492), fr(612) - fr(492), 2.0, 6), 0.0), -17, send=0.15))
    add(Cue(fr(W["down"] + 1), "clatter", "the builders drop their tools", lambda: (clatter(rng(546)), 0.0), -10, send=0.2))
    add(Cue(fr(W["almost"] - 2), "pages", "the calendar flips through a hundred years", lambda: (page_flips(rng(572), 1.2, 14), 0.0), -14, send=0.1))
    # 5 card: squeeze
    add(Cue(fr(608), "pop", "the card pops up", lambda: (G.clink(rng(608), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["squeezes"] - 2), "squeeze", "the weight squeezes the soil", lambda: (squish(rng(662), 0.9), 0.0), -11, send=0.1))
    add(Cue(fr(W["firms"] - 2), "firm", "the soil firms up: a solid knock", lambda: (G.hammer_hit(rng(687), 0.8), 0.0), -13, send=0.15))
    # 6 return
    add(Cue(fr(W["still"] - 1), "laugh", "the old masons laugh: it's still standing", lambda: (B._cheer(1.0, rng(747)) * 0.6, 0.0), -15, send=0.25))
    add(Cue(fr(W["carry"]), "taps", "back to work", lambda: (taps(rng(775), fr(793) - fr(W["carry"]) + 0.2, 2.6, 2), 0.0), -16, send=0.2))
    # 7 taller
    add(Cue(fr(W["build"]), "taps", "building the new floors", lambda: (taps(rng(832), fr(W["taller"]) - fr(W["build"]), 2.8, 2), 0.0), -16, send=0.2))
    add(Cue(fr(W["taller"] - 3), "sparkle", "the new floors appear", lambda: (ting(rng(857), 3136, 0.5, 0.5), 0.0), -14, send=0.25))
    add(Cue(fr(W["short"] - 2), "creak", "a small creak on the short side", lambda: (creak_stone(rng(874), 0.9, 1.3), 0.0), -13, send=0.25))
    # 8 banana
    add(Cue(fr(W["curved"] - 2), "creak", "the curve shows", lambda: (creak_stone(rng(948), 0.8, 1.2), 0.0), -14, send=0.25))
    add(Cue(fr(W["banana"] - 3), "boing", "a banana pops up: boing", lambda: (boing(rng(968), 160, 380, 0.55), 0.0), -11, send=0.2))
    # 9 luckily
    add(Cue(fr(W["never"] - 2), "cheer", "the townsfolk cheer", lambda: (B._cheer(1.1, rng(1004)), 0.0), -13, send=0.3))
    # 10 1990
    add(Cue(fr(W["tipping"] - 3), "creak", "tipping further: a long groan", lambda: (creak_stone(rng(1136), 1.2, 0.85), 0.0), -10, send=0.3))
    add(Cue(fr(W["close"] - 2), "slam", "the barrier slams shut: CLOSED", lambda: (mx(G.hammer_hit(rng(1160), 1.2), G.clink(rng(1161), 800, 0.2, 0.8) * 0.5), 0.0), -8, send=0.25))
    add(Cue(fr(W["close"] + 6), "aww", "the tourists: 'awww'", lambda: (B._groans(rng(1166), [(0.0, "oh", 0.9), (0.1, "oh", 0.7), (0.25, "oof", 0.6)]), 0.0), -12, send=0.2))
    # 11 card: weight
    add(Cue(fr(1172), "pop", "the card pops up", lambda: (G.clink(rng(1172), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["base"] + 6), "ting", "the weight line stays over the base: ding", lambda: (ting(rng(1265), 2093, 0.5, 0.6), 0.0), -14, send=0.2))
    # 12 mattress
    add(Cue(fr(W["leg"] - 1), "boing", "the kid hops onto one leg", lambda: (boing(rng(1301), 220, 480, 0.4), 0.0), -14, send=0.15))
    add(Cue(fr(W["sinks"] - 2), "squish", "the foot sinks into the foam", lambda: (squish(rng(1348), 0.7), 0.0), -10, send=0.1))
    add(Cue(fr(W["tip"] - 1), "whoa", "the kid: 'whoa'", lambda: (G.whoa(rng(1365), base=260, dur=0.55), 0.0), -12, send=0.15))
    add(Cue(fr(W["lands"] - 2), "plop", "plop onto the mattress", lambda: (plop(rng(1404)), 0.0), -9, send=0.15))
    # 13 card: loop
    add(Cue(fr(1430), "pop", "the card pops up", lambda: (G.clink(rng(1430), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    for k, w in enumerate(["sinks2", "leans", "more4", "leans2"]):
        add(Cue(fr(W[w] - 1), "loop_tick", "the loop arrow goes round", (lambda r=rr(), k=k: (ting(r, [1568, 1760, 1976, 2093][k], 0.25, 0.5), 0.0)), -17, send=0.1, group="loop_tick"))
    # 14 drill
    add(Cue(fr(W["drill"] - 4), "drill", "the drilling rig grinds into clay", lambda: (drill(fr(1640) - fr(W["drill"]) + 0.1, rng(1540)), 0.0), -18, p=-0.3, send=0.1))
    add(Cue(fr(W["pull"]), "scoop", "a lump of soil pulled out", lambda: (scoop(rng(1577)), 0.0), -12, p=-0.3, send=0.1))
    add(Cue(fr(W["out"]), "scoop", "and another", lambda: (scoop(rng(1596)), 0.0), -13, p=-0.3, send=0.1))
    # 15 settle
    add(Cue(fr(W["settles"] - 3), "creak", "the tower eases back: a gentle settling creak", lambda: (creak_stone(rng(1659), 1.3, 1.1), 0.0), -12, send=0.3))
    add(Cue(fr(W["comes"] + 2), "cheer", "the engineers cheer", lambda: (B._cheer(1.0, rng(1698)) * 0.8, 0.0), -14, send=0.3))
    add(Cue(fr(W["forty"] - 4), "tape", "the tape measure: 40 cm", lambda: (tape_zip(rng(1723), 0.9), 0.0), -13, send=0.1))
    # 16 card: then
    add(Cue(fr(1750), "pop", "the card pops up", lambda: (G.clink(rng(1750), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["leaned"] - 2), "rewind", "back to 200 years earlier: rewind zip", lambda: (rewind(rng(1769), 0.7), 0.0), -14, send=0.1))
    # 17 slowly
    add(Cue(fr(1830), "slime", "a snail sets off", lambda: (slime(rng(1830), 1.5), 0.0), -18, send=0.1))
    # 18 finale
    add(Cue(fr(W["stand"] - 2), "shutter", "the photo again", lambda: (shutter(rng(1978)), 0.0), -14, p=-0.3, send=0.1))
    add(Cue(fr(W["four"] - 3), "pop", "4000 years pops up", lambda: (mx(pops(rng(2011), 2, 0.1), ting(rng(2012), 2637, 0.5, 0.4)), 0.0), -12, send=0.2))
    add(Cue(fr(W["thousand"] + 4), "laugh", "the tourists laugh", lambda: (B._cheer(1.3, rng(2023)) * 0.7, 0.0), -14, send=0.3))
    add(Cue(fr(W["years3"] + 6), "bell", "the bell has the last word", lambda: (pan(bell(rng(2038), 294, 0.8), 0.2), 0.0), -18, send=0.4))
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
    # stone piazza: the cathedral front and the city wall throw short echoes back
    piazza = make_ir(1.4, 65, pre=0.02, hf=1.4, early=[(0.08, 0.45, -0.6), (0.19, 0.3, 0.5)])
    out += 0.45 * convolve_st(send, piazza)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
