# Every sound effect + ambience bed of the whale short ("Get a Whale of a Deal", Florence, Oregon 1970) as a cue list
# timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events
# placed SFX_DB = -6 dB under their naive level, beds not reduced). Surf, gulls, the blast, raining blubber, the
# ketchup stomp and the crushed car roof are synthesized here (noise, modal partials, voice formants), no samples.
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


# ================================================================ beach
def gull(r, f0=None, dur=None):
    """one herring-gull 'kee-ow': a harmonic-rich squeal that rises then falls, nasal formant"""
    f0 = f0 or r.uniform(1150, 1500)
    dur = dur or r.uniform(0.32, 0.5)
    t = tt(dur)
    u = t / dur
    f = f0 * (1 + 0.25 * np.sin(np.pi * np.clip(u * 1.4, 0, 1)) - 0.35 * np.clip(u - 0.5, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k ** 1.2 for k in range(1, 7))
    y = bp(y, 900, 5200, 1) * np.sin(np.pi * u) ** 0.6
    y += bp(r.standard_normal(len(t)), 1500, 4500, 1) * 0.08 * np.sin(np.pi * u)
    return fades(y / max(1e-9, np.abs(y).max()), 0.005, 0.04)


def gulls(dur, r, n=3):
    out = np.zeros((2, ns(dur)))
    for k in range(n):
        tm = r.uniform(0, max(0.05, dur - 0.6))
        for j in range(r.integers(1, 4)):
            place(out, pan(gull(r) * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), tm + j * r.uniform(0.25, 0.4))
    return out


def surf(dur, r, close=1.0):
    """waves breaking and washing up the sand: slow swells of filtered noise + fizz, wind"""
    n = ns(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for ch in range(2):
        sw = np.zeros(n)
        tm = r.uniform(0, 2)
        while tm < dur:
            p = r.uniform(5.5, 8.0)
            e = np.clip((t - tm) / 0.9, 0, 1) ** 2 * np.exp(-np.clip(t - tm - 0.9, 0, None) / 1.8)
            sw += e * r.uniform(0.6, 1.0)
            tm += p
        roar = lp(colored(n, r, 1.0), 700 + 500 * close, 1)
        fizz = bp(r.standard_normal(n), 2500, 9000, 1) * 0.12
        out[ch] = (roar * (0.25 + sw) + fizz * sw) * (0.6 + 0.4 * close)
    return out + st(G.breeze(dur, r, 0.8, 0.15, 900)) * 0.6


def beach_bed(dur, r, crowd=0.0, close=1.0, gull_n=2):
    x = surf(dur, r, close)
    x = mx(x, gulls(dur, r, gull_n) * 0.25)
    if crowd:
        x = mx(x, B._murmur(dur, r, 10) * crowd)
    return x


def golden_beach(dur, r, crowd=0.0):
    x = mx(B._golden(dur, r), surf(dur, r, 0.4) * 0.5)
    if crowd:
        x = mx(x, B._murmur(dur, r, 10) * crowd)
    return x


# ================================================================ boom, blubber, ketchup, car
def big_boom(r):
    """half a ton of dynamite: a split-second crack, a chest-deep boom, rolling thunder, sand hiss"""
    dur = 4.5
    n = ns(dur)
    t = tt(dur)
    crack = hp(r.standard_normal(n), 900, 1) * np.exp(-t / 0.015)
    boom = lp(r.standard_normal(n), 120, 2) * np.exp(-t / 0.6) * 7
    sub = np.sin(2 * np.pi * (42 - 12 * np.clip(t, 0, 1)) * t) * np.exp(-t / 0.5) * 1.2
    roll = lp(colored(n, r, 1.2), 380, 2) * np.exp(-t / 1.4) * 1.0
    hiss = bp(colored(n, r, 0.3), 1500, 7000, 1) * np.clip((t - 0.15) / 0.3, 0, 1) * np.exp(-t / 1.0) * 0.25
    return widen(crack * 0.9 + boom + sub + roll + hiss, r, 18, 0.9)


def splat(r, size=1.0):
    """a wet lump hitting sand / a roof: slap + squelch"""
    d = 0.5
    t = tt(d)
    slap = lp(r.standard_normal(len(t)), 900 + 900 / size, 2) * np.exp(-t / (0.02 * size))
    squelch = G.bubbles(d, r, 70, 200, 1300, (0.01, 0.04), np.exp(-t / 0.12)) * 0.5
    thud = np.sin(2 * np.pi * (90 / size) * t) * np.exp(-t / 0.06) * 0.8 * size
    return fades(slap + np.asarray(squelch) + thud, 0.0005, 0.08)


def blubber_rain(dur, r, rate=9.0):
    out = np.zeros((2, ns(dur)))
    tm = 0.0
    while tm < dur - 0.5:
        place(out, pan(splat(r, r.uniform(0.5, 1.4)) * r.uniform(0.25, 1.0), r.uniform(-0.9, 0.9)), tm)
        tm += r.exponential(1 / rate)
    return out


def fall_whistle(r, dur=0.9, f0=1800, f1=500):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(t / 0.2, 0, 1)
    return fades(y * 0.6, 0.02, 0.05)


def crunch(r):
    """the roof caves in: metal crumple + glass crack + a heavy thump"""
    d = 1.4
    t = tt(d)
    thump = lp(r.standard_normal(len(t)), 160, 2) * np.exp(-t / 0.08) * 3
    bend = modal(d, [(r.uniform(180, 260), 0.9, 0.35), (r.uniform(420, 560), 0.6, 0.25), (r.uniform(900, 1300), 0.4, 0.15), (2210, 0.2, 0.1)], r, glide=-0.08)
    crumple = bp(colored(len(t), r, 0.5), 600, 5000, 1) * np.exp(-t / 0.25) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t))) * 0.7
    y = mx(st(thump + bend + crumple), splat(r, 1.6) * 0.8)
    for k in range(10):
        c = G.clink(r, r.uniform(3000, 7000), r.uniform(0.01, 0.05), 1.5) * r.uniform(0.2, 0.7)
        place(y, pan(c, r.uniform(-0.6, 0.6)), 0.04 + 0.03 * k + r.uniform(0, 0.02))
    return fades(y, 0.0005, 0.2)


def packet_pop(r):
    """a ketchup packet bursting under a sneaker: foot thump + plastic pop + wet squirt"""
    d = 0.7
    t = tt(d)
    foot = lp(r.standard_normal(len(t)), 500, 2) * np.exp(-t / 0.03) * 1.2
    pop = hp(r.standard_normal(len(t)), 1800, 2) * np.exp(-((t - 0.035) / 0.004) ** 2) * 1.5
    squirt = bp(colored(len(t), r, 0.3), 900, 4500, 1) * np.clip((t - 0.04) / 0.02, 0, 1) * np.exp(-np.clip(t - 0.04, 0, None) / 0.15) * 0.6
    gl = np.asarray(G.bubbles(d, r, 60, 300, 1600, (0.008, 0.03), np.exp(-t / 0.15))) * 0.4
    return fades(foot + pop + squirt + gl, 0.0005, 0.1)


def thunk(r, f=None):
    """a wooden crate set down on sand"""
    d = 0.4
    t = tt(d)
    f = f or r.uniform(130, 190)
    y = modal(d, [(f, 1.0, 0.07), (f * 2.3, 0.5, 0.04), (f * 4.1, 0.25, 0.02)], r)
    y += lp(r.standard_normal(len(t)), 600, 2) * np.exp(-t / 0.02) * 0.6
    return fades(y, 0.0005, 0.05)


def cam_whirr(dur, r):
    """a 1970 16 mm news camera running: motor hum + film rattle"""
    t = tt(dur)
    hum = (np.sin(2 * np.pi * 120 * t) * 0.4 + np.sin(2 * np.pi * 240 * t) * 0.2)
    rat = bp(r.standard_normal(len(t)), 1500, 5000, 1) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))) * 0.3
    return fades(hum + rat, 0.08, 0.15)


def tape_zip(r, dur=0.9):
    """a long tape measure pulled out: ratchet clicks speeding up + a whirr"""
    out = np.zeros(ns(dur))
    tm, gap = 0.0, 0.05
    while tm < dur - 0.03:
        c = G.clink(r, r.uniform(2600, 3400), 0.02, 1.2) * 0.5
        i = ns(tm)
        out[i:i + len(c)] += c[: len(out) - i]
        tm += gap
        gap = max(0.012, gap * 0.9)
    return fades(out, 0.002, 0.05)


def stink_wobble(r, dur=1.4):
    """cartoon stink: a low wobbling 'wah' (no fart sounds)"""
    t = tt(dur)
    f = 140 * (1 + 0.15 * np.sin(2 * np.pi * 5 * t)) * (1 - 0.25 * t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR)
    y = bp(y + 0.5 * np.sign(y), 120, 1400, 1) * np.sin(np.pi * t / dur) ** 0.5
    return fades(y * 0.7, 0.02, 0.1)


def scrape(r, dur=0.6):
    """a shovel into wet sand"""
    t = tt(dur)
    y = bp(colored(len(t), r, 0.6), 400, 3500, 1) * np.clip(t / 0.05, 0, 1) * np.exp(-t / 0.25)
    return fades(y + lp(r.standard_normal(len(t)), 300, 2) * np.exp(-t / 0.04) * 0.6, 0.002, 0.08)


def ting(r, f=2637.0, tau=0.5, vel=0.6):
    t = tt(tau * 3)
    y = modal(tau * 3, [(f, 1.0, tau), (f * 2.32, 0.35, tau * 0.45), (f * 4.25, 0.15, tau * 0.25)], r)
    y += hp(r.standard_normal(len(t)), 4000, 2) * np.exp(-t / 0.002) * 0.3
    return fades(y * vel / max(1e-9, np.abs(y).max()), 0.0003, 0.2)


def pops(r, k=3, gap=0.12):
    out = np.zeros(ns(gap * k + 0.3))
    for i in range(k):
        c = G.clink(r, r.uniform(1100, 1700), 0.12, 0.6)
        out[ns(gap * i):ns(gap * i) + len(c)] += c[: len(out) - ns(gap * i)]
    return out


# ================================================================ cues
def cues():
    C = []
    R = rng(1970)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W

    # ------------------------------------------------ beds (not reduced)
    beds = [(0, 165, "amb_beach", "the beach: surf, wind, gulls, a few onlookers (shot 1)", lambda d, r: beach_bed(d, r, 0.25, 1.0, 3), -27),
            (161, 520, "amb_beach", "the beach (shots 2-4)", lambda d, r: beach_bed(d, r, 0.2, 0.9, 3), -28),
            (514, 630, "amb_card", "card: soft surf under the diagram (shot 5)", lambda d, r: surf(d, r, 0.3), -33),
            (626, 1097, "amb_beach_crowd", "the beach with the crowd (shots 6-10)", lambda d, r: beach_bed(d, r, 0.3, 0.9, 2), -28),
            (1093, 1190, "amb_dunes", "up on the dunes a quarter mile off: wind, distant surf (shot 11)", lambda d, r: mx(G.breeze(d, r, 1.0, 0.25, 1100), surf(d, r, 0.2) * 0.5), -29),
            (1186, 1553, "amb_golden", "golden evening: soft surf, gulls (shots 12-14)", lambda d, r: golden_beach(d, r), -30),
            (1549, 1871, "amb_beach_after", "after the blast: surf, wind (shots 15-17)", lambda d, r: beach_bed(d, r, 0.15, 0.8, 2), -28),
            (1867, T.TOTAL, "amb_park", "golden evening at the park, townsfolk (shots 18-19)", lambda d, r: golden_beach(d, r, 0.35), -28)]
    for (a, b, name, desc, gen, lvl) in beds:
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.3, 0.4), lvl, "bed", send=0.0, group=name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -16, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        add(Cue(fr(T.SHOTS[i][0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -16, send=0.15, group="whoosh_xfade"))

    # ------------------------------------------------ 1: hook
    add(Cue(fr(W["whale"]), "gull", "a gull cries over the whale", lambda: (pan(gull(rng(62)), 0.3), 0.0), -14, send=0.2))
    for k in range(3):
        add(Cue(fr(W["plan"] + 4 + 9 * k), "crate", "dynamite crates set down", (lambda r=rr(): (thunk(r), 0.0)), -11, p=-0.2, send=0.1, group="crate"))
    add(Cue(fr(W["dynamite"]), "ting", "the dynamite gleams", lambda: (ting(rng(148), 2093, 0.4, 0.6), 0.0), -15, send=0.2))
    # ------------------------------------------------ 2: size and smell
    add(Cue(fr(W["fourteen"] - 4), "tape", "a tape measure zips along the whale", lambda: (tape_zip(rng(182), 1.3), 0.0), -13, p=-0.1, send=0.1))
    add(Cue(fr(W["eight"] - 2), "weight", "the 8-ton weight drops: clunk", lambda: (G.hammer_hit(rng(227), 1.3), 0.0), -9, send=0.15))
    add(Cue(fr(W["smell"] - 4), "stink", "the stink wobbles up", lambda: (stink_wobble(rng(265)), 0.0), -12, send=0.15))
    add(Cue(fr(W["smell"] + 6), "eww", "the onlookers: 'eww'", lambda: (B._groans(rng(271), [(0.0, "oh", 0.8), (0.25, "oof", 0.7)]), 0.0), -12, send=0.15))
    # ------------------------------------------------ 3: highway department
    add(Cue(fr(W["highway"] - 4), "sign_ding", "the highway sign: ding", lambda: (ting(rng(334), 1568, 0.4, 0.6), 0.0), -14, send=0.2))
    add(Cue(fr(W["problem"] + 2), "sigh", "the crew sighs", lambda: (G.oof(rng(384), "oh", base=110, scale=0.98), 0.0), -14, send=0.1))
    # ------------------------------------------------ 4: the engineer's idea
    add(Cue(fr(W["deal"] - 2), "idea", "the idea bubble pops up", lambda: (pops(rng(437), 2, 0.1), 0.0), -14, send=0.1))
    add(Cue(fr(W["blow"]), "kaboom_toy", "inside the bubble: a tiny cartoon 'pff'", lambda: (G.whoosh(0.5, rng(499), 0.08, 300, 3000, 0.8, 0.2, 0.3), 0.08), -12, send=0.15))
    # ------------------------------------------------ 5: card: pieces for scavengers
    add(Cue(fr(518), "pop", "the card pops up", lambda: (G.clink(rng(518), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["pieces"] - 2), "pops", "the whale breaks into neat pieces", lambda: (pops(rng(563), 4, 0.07), 0.0), -13, send=0.1))
    add(Cue(fr(W["scavengers"]), "gulls", "gulls arrive for the pieces", lambda: (gulls(1.6, rng(596), 3), 0.0), -13, send=0.2))
    # ------------------------------------------------ 6: the veteran warns
    add(Cue(fr(W["warns"]), "ahem", "the veteran: 'ahem'", lambda: (G.oof(rng(730), "oof", base=100, scale=0.95), 0.0), -13, send=0.1))
    add(Cue(fr(W["far"] - 3), "warn_pop", "the warning sign pops", lambda: (G.clink(rng(745), 1200, 0.15, 0.7), 0.0), -13, send=0.1))
    # ------------------------------------------------ 7: twenty cases anyway
    for k in range(8):
        f = W["pack"] - 2 + k * (W["anyway"] - W["pack"]) / 8
        add(Cue(fr(f), "crate", "crate after crate stacked up", (lambda r=rr(), k=k: (thunk(r, 140 + 6 * k), 0.0)), -12, p=-0.25, send=0.1, group="crate"))
    # ------------------------------------------------ 8: TV crew, the crowd backs away
    add(Cue(fr(W["rolls"]), "camera", "the news camera whirrs", lambda: (cam_whirr(fr(975) - fr(W["rolls"]), rng(892)), 0.0), -18, p=-0.4, send=0.05))
    add(Cue(fr(W["backs"]), "shuffle", "the crowd shuffles back over the sand", lambda: (mx(*[pan(G.stroll_step(rng(941 + k), 0.8) * 0.5, (k % 5 - 2) / 3) for k in range(1)]), 0.0), -16, send=0.1))
    add(Cue(fr(W["backs"]) + 0.3, "murmur", "nervous murmur", lambda: (B._murmur(1.4, rng(945), 6), 0.0), -16, lpf=3000, send=0.2))
    # ------------------------------------------------ 9: BOOM, raining blubber
    add(Cue(fr(W["boom"]), "boom", "BOOM: half a ton of dynamite", lambda: (big_boom(rng(981)), 0.0), 0, send=0.5))
    add(Cue(fr(W["blubber"]), "blubber_rain", "blubber rains down: splat, splat, splat", lambda: (blubber_rain(fr(1039) - fr(W["blubber"]) + 0.2, rng(998), 7.0), 0.0), -9, send=0.25))
    add(Cue(fr(W["boom"] + 8), "screams", "the crowd: 'whoa!'", lambda: (B._whoas(rng(989)), 0.0), -12, send=0.3))
    # ------------------------------------------------ 10: luckily, the crowd is way back
    for k in range(4):
        add(Cue(fr(1036 + k * 11 + 20), "chunk_land", "a chunk thuds into the sand short of the crowd", (lambda r=rr(): (splat(r, 1.3), 0.0)), -10, p=0.3 - 0.2 * k, send=0.2, group="chunk_land"))
    add(Cue(fr(W["back"]), "relief", "the crowd: relieved laugh", lambda: (B._cheer(1.2, rng(1084)) * 0.6, 0.0), -15, send=0.25))
    # ------------------------------------------------ 11: unluckily, a brand new car
    add(Cue(fr(W["brand"] - 2), "sparkle", "the new car sparkles", lambda: (mx(ting(rng(1120), 2637, 0.5, 0.5), ting(rng(1121), 3520, 0.4, 0.4)), 0.0), -13, send=0.25))
    add(Cue(fr(W["car"] - 2), "sparkle", "another sparkle", lambda: (ting(rng(1135), 3136, 0.5, 0.5), 0.0), -14, send=0.25))
    # ------------------------------------------------ 12: card: explosions throw things
    add(Cue(fr(1190), "pop", "the card pops up", lambda: (G.clink(rng(1190), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["throws"] - 2), "throw", "pieces thrown outward: whoosh", lambda: (G.whoosh(0.6, rng(1270), 0.1, 500, 4000, 0.9, 0.25, 0.2), 0.1), -11, send=0.15))
    # ------------------------------------------------ 13: the ketchup packet
    add(Cue(fr(W["stomped"]), "packet", "STOMP: the ketchup packet bursts", lambda: (packet_pop(rng(1309)), 0.0), -6, send=0.15))
    add(Cue(fr(W["goes"]), "squirt", "ketchup goes everywhere", lambda: (blubber_rain(0.8, rng(1399), 9.0) * 0.4, 0.0), -14, send=0.1))
    add(Cue(fr(W["mostly"] - 3), "splot", "splot: mostly on you", lambda: (splat(rng(1417), 0.6), 0.0), -9, send=0.1))
    add(Cue(fr(W["you"]), "groan", "the kid: 'ugh'", lambda: (G.oof(rng(1441), "oh", base=240, scale=1.25), 0.0), -13, send=0.1))
    # ------------------------------------------------ 14: card: a very big stomp
    add(Cue(fr(1449), "pop", "the card pops up", lambda: (G.clink(rng(1449), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["stomp"]), "stomp", "a giant boot STOMPS", lambda: (mx(G.boot(rng(1541), 1.4), splat(rng(1542), 1.4)), 0.0), -7, send=0.2))
    # ------------------------------------------------ 15: smoke clears, they bury it
    add(Cue(fr(W["still"]), "flies", "the whale is still there: a sad wobble", lambda: (stink_wobble(rng(1604), 1.0), 0.0), -15, send=0.15))
    for k in range(3):
        add(Cue(fr(W["bury"] + 4 + 9 * k), "shovel", "shovels into the sand", (lambda r=rr(): (scrape(r), 0.0)), -14, p=(-0.3 if k % 2 else 0.3), send=0.1, group="shovel"))
    # ------------------------------------------------ 16: the roof is flattened
    add(Cue(fr(W["flattened"] - 22), "fall", "a chunk whistles down", lambda: (fall_whistle(rng(1678)), 0.0), -14, send=0.2))
    add(Cue(fr(W["flattened"]), "crunch", "CRUNCH: the roof caves in", lambda: (crunch(rng(1700)), 0.0), -3, send=0.3))
    # ------------------------------------------------ 17: the warning man's car
    add(Cue(fr(W["bought"] + 2), "sigh", "the veteran sighs", lambda: (G.oof(rng(1807), "oh", base=95, scale=0.95), 0.0), -13, send=0.1))
    add(Cue(fr(W["get"] - 3), "banner", "the old banner unrolls", lambda: (G.flag_flutter(0.6, rng(1835)) * 0.8, 0.0), -15, send=0.1))
    # ------------------------------------------------ 18: fifty years later, a vote
    add(Cue(fr(W["vote"] + 2), "ballot", "ballots drop in the box", lambda: (mx(G.clink(rng(1927), 700, 0.1, 0.4), G.clink(rng(1928), 650, 0.1, 0.4)), 0.0), -15, send=0.1))
    add(Cue(fr(W["vote"] + 6), "cheer", "the town cheers", lambda: (B._cheer(1.5, rng(1931)), 0.0), -12, send=0.3))
    # ------------------------------------------------ 19: Exploding Whale Memorial Park
    add(Cue(fr(W["exploding"]), "laugh", "the townsfolk laugh", lambda: (B._cheer(1.3, rng(1993)) * 0.7, 0.0), -14, send=0.3))
    add(Cue(fr(W["park2"] + 8), "gull", "a gull has the last word", lambda: (pan(gull(rng(2030), 1350, 0.55), -0.3), 0.0), -14, send=0.25))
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
    # outdoor slap-back off the dunes
    dunes = make_ir(1.6, 70, pre=0.03, hf=1.6, early=[(0.11, 0.4, -0.5), (0.23, 0.25, 0.6)])
    out += 0.45 * convolve_st(send, dunes)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
