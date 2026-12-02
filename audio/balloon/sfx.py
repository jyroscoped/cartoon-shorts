# Every sound effect + ambience bed of the balloon short ("The Sheep Who Flew First") as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed
# SFX_DB = -6 dB under their naive level, beds not reduced). The animal calls (baa, quack, crow) are synthesized
# here with the shared source-filter voice (sfx_gen.vox).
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


# ================================================================ animal calls and other new sounds
def baa(r, base=None, dur=None):
    """a sheep's bleat: nasal 'meh-eh-eh' with the fast tremble"""
    base = base or r.uniform(280, 340)
    d = dur or r.uniform(0.7, 0.9)
    n = ns(d)
    t = np.arange(n) / SR
    trem = 1 + 0.08 * np.sin(2 * np.pi * 9 * t) * np.clip((t - 0.12) / 0.1, 0, 1)
    f0 = base * np.interp(t, [0, 0.08, d * 0.6, d], [0.92, 1.05, 1.0, 0.86]) * trem
    forms = G.vowel_track(n, [(0, "er"), (0.08, "a"), (d * 0.7, "A"), (d, "A")])
    amp = np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.12, 0, 1) * (1 + 0.35 * np.sin(2 * np.pi * 9 * t))
    y = G.vox(f0, forms, amp, r, 1.35, tilt=0.9, breath=0.2)
    return fades(bp(y, 300, 5000, 1), 0.005, 0.05)


def quack(r, k=2, base=None):
    """k nasal duck quacks"""
    out = np.zeros((2, ns(0.25 * k + 0.2)))
    for i in range(k):
        b = (base or r.uniform(230, 280)) * r.uniform(0.95, 1.05)
        d = r.uniform(0.12, 0.17)
        n = ns(d)
        t = np.arange(n) / SR
        f0 = b * np.interp(t, [0, d * 0.3, d], [1.15, 1.0, 0.8])
        forms = G.vowel_track(n, [(0, "a"), (d, "A")])
        amp = np.clip(t / 0.008, 0, 1) * np.clip((d - t) / 0.03, 0, 1)
        y = G.vox(f0, forms, amp, r, 1.5, tilt=0.6, breath=0.15)
        y = bp(y, 600, 3500, 2)
        place(out, st(y), 0.22 * i)
    return fades(out, 0.002, 0.03)


def crow(r, short=False):
    """the rooster: 'cock-a-doodle-doo' (or a short startled 'bawk')"""
    if short:
        d = 0.28
        n = ns(d)
        t = np.arange(n) / SR
        f0 = 620 * np.interp(t, [0, 0.05, d], [0.9, 1.25, 0.8])
        forms = G.vowel_track(n, [(0, "a"), (d, "o")])
        amp = np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.05, 0, 1)
        return fades(bp(G.vox(f0, forms, amp, r, 1.6, tilt=0.8, breath=0.3), 400, 5000, 1), 0.002, 0.03)
    segs = [(0.0, 0.16, 560, 620, "a"), (0.2, 0.12, 600, 640, "A"), (0.36, 0.2, 700, 760, "U"), (0.62, 0.75, 820, 600, "u")]
    out = np.zeros(ns(1.5))
    for (t0, d, fa, fb, v) in segs:
        n = ns(d)
        t = np.arange(n) / SR
        f0 = np.interp(t, [0, d * 0.25, d], [fa * 0.9, fa, fb]) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))
        forms = G.vowel_track(n, [(0, v), (d, v)])
        amp = np.clip(t / 0.015, 0, 1) * np.clip((d - t) / 0.06, 0, 1)
        place(out, G.vox(f0, forms, amp, r, 1.6, tilt=0.75, breath=0.25), t0)
    return fades(bp(out, 400, 6000, 1), 0.002, 0.05)


def crackle(dur, r, roar=1.0, pops=14.0):
    """a wood-and-straw fire: low roar + random crackles and pops"""
    n = ns(dur)
    x = lp(colored(n, r, 1.0), 400, 1) * 0.5 * roar + bp(r.standard_normal(n), 900, 3000, 1) * 0.04
    y = np.zeros(n)
    for _ in range(int(dur * pops)):
        c = G.clink(r, r.uniform(1500, 5000), r.uniform(0.01, 0.04), 1.4) * r.uniform(0.2, 1.0)
        i = int(r.uniform(0, n - len(c) - 1))
        y[i:i + len(c)] += c
    return widen(mx(x, pan(y, r.uniform(-0.3, 0.3))), r, 10, 0.6)


def fwoomp(r):
    """fuel catches: a soft burst of flame"""
    d = 0.9
    t = tt(d)
    y = G.whoosh(d, r, 0.12, 150, 1100, 0.9, 0.35, 0.3)
    boom = lp(r.standard_normal(ns(d)), 180, 2) * np.exp(-t / 0.18) * 1.5
    return mx(y, boom)


def bonk(r):
    """a beach ball on a head: hollow rubbery 'bonk'"""
    d = 0.35
    t = tt(d)
    f = 210 * (1 + 0.6 * np.exp(-t / 0.02))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.08) + 0.3 * modal(d, [(620, 0.5, 0.03), (1400, 0.2, 0.015)], r)
    return fades(y, 0.001, 0.05)


def bloop(r, up=False):
    """something pushed under water (down) or bursting up out of it"""
    y = G.bubbles(0.6, r, 25, 250, 1600, (0.01, 0.04))
    if up:
        return mx(y, np.asarray(G.splash_big(r)) * 0.6)
    t = tt(0.5)
    plunge = np.sin(2 * np.pi * np.cumsum(500 - 300 * t / 0.5) / SR) * np.exp(-t / 0.12) * 0.6
    return mx(y[:ns(0.5)], plunge)


def court_bed(dur, r, crowd=0.0):
    x = G.breeze(dur, r, 0.9, 0.15, 900)
    x += pan(G.bird_chirps(dur, r, 0.45, "sparrow") * 0.07, 0.5)
    x += pan(G.bird_chirps(dur, r, 0.3, "sparrow") * 0.05, -0.6)
    x += pan(G.flag_flutter(dur, r) * 0.15, 0.3)
    if crowd:
        x = mx(x, B._murmur(dur, r, 10) * crowd)
    return x


# ================================================================ cues
def cues():
    C = []
    R = rng(1783)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W

    # ------------------------------------------------ beds (not reduced)
    d = fr(1233 + 5)
    add(Cue(0.0, "amb_court", "palace court by day: breeze, sparrows, flags; crowd murmur on launch day (shots 1-11)",
            B._cut(lambda: (court_bed(d, rng(11)), 0.0), d, 0.3, 0.4), -29, "bed", send=0.0))
    d = fr(820) - fr(690)
    add(Cue(fr(690), "amb_crowd", "launch-day crowd chatter in the court (shots 6-7)", B._cut(lambda: (B._murmur(d, rng(12), 14), 0.0), d, 0.4, 0.8), -24, "bed", lpf=3400, send=0.0))
    d = fr(1599) - fr(1229)
    add(Cue(fr(1229), "amb_golden", "golden evening by the canal and the fountain (shots 12-13)", B._cut(lambda: (B._golden(d, rng(13)), 0.0), d, 0.4, 0.4), -29, "bed", send=0.0))
    d = fr(1595) - fr(1464)
    add(Cue(fr(1464), "amb_fountain", "the fountain trickling (shot 13)", B._cut(lambda: (G.water_bed(d, rng(14), 0.7, 0.9), 0.0), d, 0.3, 0.3), -26, "bed", send=0.0))
    d = fr(1901) - fr(1591)
    add(Cue(fr(1591), "amb_court2", "palace court by day (shots 14-16)", B._cut(lambda: (court_bed(d, rng(15)), 0.0), d, 0.3, 0.4), -29, "bed", send=0.0))
    d = T.DUR - fr(1893)
    add(Cue(fr(1893), "amb_golden2", "golden evening (shot 17)", B._cut(lambda: (B._golden(d, rng(16)), 0.0), d, 0.4, 0.3), -29, "bed", send=0.0))
    for a, b, lvl, desc in [(264, 443, -21, "the fire pit crackling under the stage (shot 3)"), (443, 820, -30, "the fire, far (shots 4-6)"),
                            (1595, 1668, -19, "the shoe burning in the pit (shot 14)")]:
        dd = fr(b) - fr(a)
        add(Cue(fr(a), "fire_bed", desc, B._cut((lambda dd=dd, r=rr(): (crackle(dd, r), 0.0)), dd, 0.2, 0.3), lvl, "bed", send=0.0, group="fire_bed"))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -15, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        add(Cue(fr(T.SHOTS[i][0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -15, send=0.15, group="whoosh_xfade"))

    # ------------------------------------------------ 1: hook
    add(Cue(fr(6), "wind_high", "wind around the balloon high up", lambda: (G.breeze(2.6, rng(6), 1.6, 0.5, 1300), 0.0), -16, send=0.05))
    add(Cue(fr(W["sheep"]), "baa", "the sheep in the basket: 'baa'", lambda: (baa(rng(81)), 0.0), -7, p=0.1, send=0.1))
    # ------------------------------------------------ 2-3: the brothers, paper, the fire
    add(Cue(fr(W["paper"]), "paper", "paper rustles", lambda: (st(bp(colored(ns(0.4), rng(184), 0.0), 1500, 7000, 1) * np.exp(-tt(0.4) / 0.14)), 0.0), -14, send=0.05))
    add(Cue(fr(W["balloon"] - 6), "cloth", "the empty balloon cloth flaps", lambda: (st(G.flag_flutter(1.0, rng(247))), 0.0), -13, send=0.15))
    for w, k in [("straw", 0), ("wool", 1), ("shoes", 2)]:
        add(Cue(fr(W[w] - 8), "toss", "fuel tossed into the pit", (lambda r=rr(): (G.whoosh(0.4, r, 0.12, 500, 2600, 0.7, 0.1, 0.3), 0.12)), -15, send=0.05, group="toss"))
        add(Cue(fr(W[w] + 6), "fwoomp", f"the {w} catches: whoomp", (lambda r=rr(): (fwoomp(r), 0.12)), -9 + k, send=0.15, group="fwoomp"))
    # ------------------------------------------------ 4: the king
    add(Cue(fr(W["suggestion"]), "king_hm", "the king's 'hm!' idea", lambda: (G.oof(rng(512), "oh", base=110, scale=0.95), 0.0), -12, send=0.1))
    add(Cue(fr(W["criminals"] - 6), "pop", "thought bubble pops up", lambda: (G.clink(rng(568), 1300, 0.18, 0.5), 0.0), -12, send=0.1))
    add(Cue(fr(W["criminals"] + 4), "chains", "ball and chain clank", lambda: (G.rattle(0.5, rng(578), 30, None, True), 0.0), -12, send=0.15))
    # ------------------------------------------------ 5: the passengers pop in
    for w, gen, desc in [("sheep2", lambda r: baa(r, dur=0.6), "baa"), ("duck", lambda r: quack(r, 2), "quack quack"), ("rooster", lambda r: crow(r, True), "bawk")]:
        add(Cue(fr(W[w] - 3), "pop", "a passenger pops in", (lambda r=rr(): (G.clink(r, 1500, 0.15, 0.6), 0.0)), -13, send=0.1, group="pop"))
        add(Cue(fr(W[w] + 1), "animal", f"{desc}", (lambda r=rr(), g=gen: (g(r), 0.0)), -9, send=0.1, group="animal"))
    # ------------------------------------------------ 6-7: launch
    add(Cue(fr(W["crowd"]), "cheer", "the crowd cheers", lambda: (B._cheer(3.0, rng(733)), 0.0), -9, send=0.3))
    add(Cue(fr(W["smoke2"]), "ugh", "the royals: 'ugh' at the smell", lambda: (B._groans(rng(804), [(0.0, "ugh", 0.9), (0.12, "ugh", 0.7)]), 0.0), -11, send=0.1))
    add(Cue(fr(W["ropes"]), "rope_creak", "ropes strain", lambda: (G.creak(0.7, rng(823), 90, 160, G.TIMBER, None, 0.2, 0.04), 0.05), -14, send=0.15))
    add(Cue(fr(W["go"]), "release", "the ropes let go: whoosh up", lambda: (G.whoosh(1.6, rng(838), 0.25, 200, 1500, 1.0, 0.7, 0.2), 0.25), -8, send=0.2))
    add(Cue(fr(W["go"] + 4), "cheer", "the crowd roars", lambda: (B._cheer(3.2, rng(842)), 0.0), -7, send=0.3))
    add(Cue(fr(W["go"] + 8), "quack", "the duck panics", lambda: (quack(rng(846), 3, 300), 0.0), -12, p=-0.2, send=0.15))
    # ------------------------------------------------ 8-10: the landing
    add(Cue(fr(925), "wind", "wind as it drifts down", lambda: (G.breeze(2.0, rng(925), 1.3, 0.4, 1100), 0.0), -16, send=0.05))
    add(Cue(fr(W["down"]), "thud", "the basket bumps down in the meadow", lambda: (mx(B._debris(rng(957)), G.hammer_hit(rng(958), 1.0)), 0.0), -8, send=0.2))
    add(Cue(fr(W["down"] + 4), "basket_creak", "wicker creaks", lambda: (G.creak(0.5, rng(961), 160, 260, G.TIMBER, None, 0.25, 0.06), 0.0), -14, send=0.1))
    add(Cue(fr(W["alive"] + 6), "baa", "baa", lambda: (baa(rng(982), 300, 0.55), 0.0), -13, send=0.1))
    add(Cue(fr(W["hurt"]), "bawk", "a weak little bawk", lambda: (crow(rng(1053), True) * 0.7, 0.0), -13, send=0.1))
    # ------------------------------------------------ 11: the kick (flashback)
    add(Cue(fr(W["witnesses"]), "murmur", "the witnesses mutter", lambda: (B._murmur(1.0, rng(1177), 5), 0.0), -16, lpf=3000, send=0.2))
    add(Cue(fr(W["kick"] - 1), "kick", "the sheep's kick: thwack", lambda: (mx(G.push_thump(rng(1197)), bonk(rng(1198)) * 0.5), 0.0), -5, send=0.15))
    add(Cue(fr(W["kick"] + 1), "squawk", "the rooster squawks as it flies", lambda: (crow(rng(1199), True), 0.0), -7, p=-0.3, send=0.15))
    add(Cue(fr(W["kick"] + 3), "gasp", "the witnesses gasp", lambda: (B._whoas(rng(1201)), 0.0), -10, send=0.2))
    add(Cue(fr(W["kick"] + 13), "thump", "the rooster lands", lambda: (G.boot(rng(1211), 0.7), 0.0), -13, p=-0.4, send=0.1))
    # ------------------------------------------------ 12: the diagram
    add(Cue(fr(1235), "pop", "the diagram pops up", lambda: (G.clink(rng(1235), 1600, 0.15, 0.6), 0.0), -14, send=0.1))
    add(Cue(fr(W["smoke3"] + 20), "buzz", "wrong-answer cross", lambda: (st(lp(np.sign(np.sin(2 * np.pi * 110 * tt(0.3))), 1800, 1) * 0.5 * np.exp(-tt(0.3) / 0.2)), 0.0), -15, send=0.05))
    add(Cue(fr(W["heat"]), "fwoomp", "the flame and its heat", lambda: (fwoomp(rng(1304)), 0.12), -14, send=0.15))
    add(Cue(fr(W["pushes"]), "lift", "the lift arrow shoots up", lambda: (G.whoosh(0.8, rng(1438), 0.3, 300, 2400, 0.9, 0.2, 0.2), 0.3), -12, send=0.15))
    # ------------------------------------------------ 13: the fountain
    add(Cue(fr(W["push"] + 2), "bloop", "the ball pushed under", lambda: (bloop(rng(1523)), 0.0), -11, send=0.15))
    add(Cue(fr(W["shoves"]), "splash", "the ball bursts out of the water", lambda: (bloop(rng(1557), True), 0.0), -7, send=0.2))
    add(Cue(fr(W["shoves"] + 2), "whoosh", "the ball flies up", lambda: (G.whoosh(0.9, rng(1559), 0.4, 400, 2400, 0.8, 0.2, 0.2), 0.0), -14, send=0.1))
    add(Cue(fr(W["up"] + 1), "bonk", "bonk on the head", lambda: (bonk(rng(1588)), 0.0), -6, send=0.15))
    add(Cue(fr(W["up"] + 8), "laugh", "Joseph laughs", lambda: (B._groans(rng(1595), [(0.0, "oh", 0.8), (0.12, "oh", 0.7), (0.24, "oh", 0.6)]), 0.0), -14, p=0.3, send=0.1))
    # ------------------------------------------------ 14-15: the shoe, the zoo
    add(Cue(fr(1600), "sizzle", "the shoe sizzles", lambda: (st(hp(colored(ns(1.6), rng(1600), 0.5), 2500, 1) * 0.3 * fades(np.ones(ns(1.6)), 0.2, 0.5)), 0.0), -18, send=0.05))
    add(Cue(fr(W["heroes"]), "cheer", "visitors cheer the heroes", lambda: (B._cheer(2.0, rng(1706)), 0.0), -12, send=0.3))
    for k in range(3):
        add(Cue(fr(W["heroes"] + 2 + 3 * k), "medal", "medals clink", (lambda r=rr(): (G.clink(r, r.uniform(2400, 3200), 0.2), 0.0)), -12, p=-0.4 + 0.4 * k, send=0.1, group="medal"))
    add(Cue(fr(W["zoo"] - 10), "baa", "a contented baa", lambda: (baa(rng(1767), 290, 0.7), 0.0), -13, send=0.15))
    # ------------------------------------------------ 16: two months later
    add(Cue(fr(1792), "wind_high", "wind high over the palace", lambda: (G.breeze(3.4, rng(1792), 1.5, 0.5, 1300), 0.0), -16, send=0.05))
    add(Cue(fr(W["humans"] + 2), "hurrah", "the aeronauts whoop", lambda: (mx(G.hurrah(rng(1828), 150, 1.0) * 0.8, pan(G.hurrah(rng(1829), 120, 1.0), 0.3) * 0.6), 0.0), -10, send=0.2))
    # ------------------------------------------------ 17: the ending
    add(Cue(fr(W["criminal"]), "gasp", "the king gasps", lambda: (G.oof(rng(1925), "oh", base=105, scale=0.95), 0.0), -10, send=0.1))
    add(Cue(fr(W["retire"] + 4), "baa", "the retired sheep: smug 'baa'", lambda: (baa(rng(1991), 270, 0.8), 0.0), -9, send=0.15))
    add(Cue(fr(W["palace3"] - 4), "crane_whoosh", "camera pulls back and up", lambda: (G.whoosh(1.0, rng(2002), 0.6, 250, 1800, 1.0, 0.3, 0.15), 0.6), -14, send=0.2))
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
    court = make_ir(0.9, 77, pre=0.01, hf=1.6, early=[(0.07, 0.45, -0.5), (0.12, 0.3, 0.6), (0.2, 0.2, -0.2)])
    out += 0.5 * convolve_st(send, court)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
