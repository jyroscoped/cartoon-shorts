# Every sound effect + ambience bed of the dragons short ("The Dragon That Felt It First", Zhang Heng's seismoscope,
# year 132) as a cue list timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of
# audio/sfx.py (events placed SFX_DB = -6 dB under their naive level, beds not reduced). Bronze ball clangs, the
# ground rumble, the unveiling cloth, the snoring guard, the galloping messenger, the rope and the bus are synthesized here.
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

# ================================================================ dragons
def clang(r, big=1.0):
    """a bronze ball dropping into a bronze toad's mouth: a bright inharmonic bell strike + a rattle as it settles"""
    d = 2.6
    f0 = r.uniform(820, 880) / (0.85 + 0.15 * big)
    y = modal(d, [(f0, 1.0, 1.1 * big), (f0 * 2.76, 0.55, 0.6), (f0 * 5.4, 0.3, 0.3), (f0 * 8.93, 0.14, 0.15), (f0 * 0.5, 0.35 * big, 1.4)], r)
    t = tt(d)
    y += hp(r.standard_normal(len(t)), 3000, 2) * np.exp(-t / 0.004) * 0.6
    for k, tm in enumerate((0.16, 0.27, 0.34, 0.39)):
        c = G.clink(r, f0 * r.uniform(1.9, 2.3), 0.08, 1.2) * (0.35 / (k + 1))
        i = ns(tm)
        y[i:i + len(c)] += c[: len(y) - i]
    return fades(y / max(1e-9, np.abs(y).max()), 0.0003, 0.4)


def rumble(r, dur=2.0, shake=1.0):
    """the ground shaking: low roll + rattling roof tiles"""
    t = tt(dur)
    n = len(t)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    lo = lp(colored(n, r, 1.8), 90, 2) * 3.0 + lp(colored(n, r, 1.2), 260, 2) * 0.8
    lo *= 1 + 0.5 * smooth_noise(n, r, 7)
    rat = G.rattle(dur, r, 26 * max(shake, 0.1), env=env) * 0.25 * shake
    return fades(st(lo * env) + st(rat), 0.05, 0.3)


def cloth_whip(r):
    """the unveiling cloth pulled off"""
    t = tt(0.7)
    y = bp(colored(len(t), r, 0.4), 500, 5000, 1) * np.exp(-((t - 0.18) / 0.12) ** 2)
    y += bp(colored(len(t), r, 0.2), 1500, 7000, 1) * np.exp(-((t - 0.3) / 0.06) ** 2) * 0.6
    return fades(y, 0.005, 0.1)


def sparkle(r, base=2093):
    return mx(*[np.concatenate([np.zeros(ns(0.07 * k)), ting(r, base * 2 ** (s / 12), 0.35, 0.45)]) for k, s in enumerate([0, 4, 7, 12])])


def snore(r, n=2, gap=2.2):
    """the sleeping guard"""
    out = np.zeros(ns(gap * n + 0.5))
    for k in range(n):
        t = tt(1.6)
        sh = np.sin(np.pi * np.clip(t / 0.9, 0, 1))
        inh = lp(colored(len(t), r, 0.8), 700, 2) * sh ** 2
        buzz = np.sign(np.sin(2 * np.pi * np.cumsum(55 + 8 * np.sin(2 * np.pi * 0.7 * t)) / SR)) * 0.25
        inh = inh + lp(buzz, 400, 2) * sh ** 3
        exh = bp(colored(len(t), r, 0.3), 400, 2000, 1) * np.sin(np.pi * np.clip((t - 1.0) / 0.55, 0, 1)) ** 2 * 0.25
        y = inh + exh
        i = ns(k * gap)
        out[i:i + len(y)] += y[: len(out) - i]
    return fades(out, 0.02, 0.2)


def hooves(r, dur, rate=2.6, fade_in=0.8):
    """a galloping horse on paving: three-beat clops"""
    out = np.zeros(ns(dur))
    tm = 0.0
    while tm < dur - 0.3:
        for k, off in enumerate((0.0, 0.07, 0.15)):
            t = tt(0.12)
            c = lp(colored(len(t), r, 1.0), 900, 2) * np.exp(-t / 0.025) * 1.2
            k2 = G.clink(r, r.uniform(700, 1100), 0.06, 0.6)[:len(t)] * 0.35
            c[:len(k2)] += k2
            g = min(1.0, (tm + 0.01) / fade_in)
            i = ns(tm + off)
            out[i:i + len(c)] += c[: len(out) - i] * g * (1.0 if k else 0.8)
        tm += 1 / rate
    return fades(out, 0.01, 0.2)


def scroll(r):
    """a scroll unrolled: paper rustle + the wooden roller tapping"""
    t = tt(0.9)
    y = bp(colored(len(t), r, 0.0), 1200, 7000, 1) * np.exp(-t / 0.3) * (1 + 0.6 * smooth_noise(len(t), r, 30))
    k = G.clink(r, 900, 0.05, 0.5)
    y[ns(0.6):ns(0.6) + len(k)] += k[: len(y) - ns(0.6)] * 0.8
    return fades(y, 0.01, 0.1)


def rope_creak(r, dur=1.4):
    return G.creak(dur, r, 70, 110, scale=0.9)


def bus(r, dur):
    """a city bus idling, then lurching forward"""
    t = tt(dur)
    f = 42 * (1 + 0.6 * np.clip((t - 0.4) / 1.0, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k for k in range(1, 8)) * 0.3
    y = lp(np.tanh(y * 2), 900, 2) + lp(colored(len(t), r, 1.0), 400, 2) * 0.3
    return fades(y, 0.1, 0.3)


def lurch(r):
    """the bus jerks: a thump + the passengers' 'whoa'"""
    return mx(st(G.hammer_hit(r, 0.8)), B._whoas(r) * 0.4)


def whistle_tune(r, dur=3.0):
    """the farmer whistling a little tune"""
    notes = [74, 76, 79, 76, 74, 71, 74]
    out = np.zeros(ns(dur))
    for k, m in enumerate(notes):
        d = 0.32
        t = tt(d)
        f = 440 * 2 ** ((m - 69) / 12) * (1 + 0.01 * np.sin(2 * np.pi * 5.5 * t))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.6 + bp(r.standard_normal(len(t)), 2000, 5000, 1) * 0.04
        i = ns(k * 0.36)
        out[i:i + len(y)] += y[: len(out) - i]
    return fades(out, 0.01, 0.1)


def plop(r):
    """the ball falls out of the buried dragon into the grass: a soft dull thud"""
    t = tt(0.4)
    y = lp(colored(len(t), r, 1.2), 300, 2) * np.exp(-t / 0.05) * 1.5
    k2 = G.clink(r, 700, 0.1, 0.3)[:len(t)] * 0.2
    y[:len(k2)] += k2
    y += bp(colored(len(t), r, 0.2), 2000, 6000, 1) * np.exp(-t / 0.04) * 0.3
    return fades(y, 0.001, 0.1)


def courtyard(dur, r, birds=0.3, wind=0.6):
    return mx(st(G.breeze(dur, r, wind, 0.12, 900)), st(G.bird_chirps(dur, r, birds, "sparrow")) * 0.35)


def evening(dur, r):
    return mx(B._golden(dur, r), st(G.crickets(dur, r, 3)) * 0.35)


def room(dur, r):
    return st(G.breeze(dur, r, 0.5, 0.06, 700))


def lab_bed(dur, r):
    t = tt(dur)
    hum = (np.sin(2 * np.pi * 120 * t) * 0.03 + np.sin(2 * np.pi * 240 * t) * 0.012)
    return st(lp(colored(len(t), r, 1.0), 800, 2) * 0.3 + hum)


# ================================================================ cues
def cues():
    C = []
    R = rng(132)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, 64, "amb_evening", "hook: the palace courtyard at dusk, crickets, breeze (shot 1)", lambda d, r: evening(d, r), -28),
        (60, 444, "amb_court", "the palace by day: breeze, sparrows (shots 2-6)", lambda d, r: courtyard(d, r), -29),
        (440, 626, "amb_crowd", "the court gathered round the jar: murmur (shots 7-8)", lambda d, r: mx(courtyard(d, r, 0.15), B._murmur(d, r, 12) * 0.5), -28),
        (622, 669, "amb_evening", "years pass: evening, crickets (shot 9)", lambda d, r: evening(d, r), -29),
        (665, 764, "amb_quiet", "one quiet day: a near-silent courtyard (shot 10)", lambda d, r: courtyard(d, r, 0.12, 0.4), -33),
        (760, 925, "amb_crowd", "the court, frozen, then whispering rivals (shots 11-12)", lambda d, r: mx(courtyard(d, r, 0.1), B._murmur(d, r, 10) * 0.3), -31),
        (921, 1010, "amb_gate", "the gate: wind through the tower (shot 13)", lambda d, r: courtyard(d, r, 0.2, 0.9), -29),
        (1006, 1141, "amb_crowd", "the court hears the news (shot 14)", lambda d, r: mx(courtyard(d, r, 0.15), B._murmur(d, r, 12) * 0.45), -28),
        (1137, 1569, "amb_card", "cards: soft room tone (shots 15-18)", lambda d, r: room(d, r), -35),
        (1565, 1679, "amb_evening", "the empty plinth at dusk (shot 19)", lambda d, r: evening(d, r), -30),
        (1675, 1807, "amb_lab", "the modern lab (shot 20)", lambda d, r: lab_bed(d, r), -33),
        (1803, T.TOTAL, "amb_hill", "the hillside at golden hour: crickets, breeze, birds (shot 21)", lambda d, r: mx(evening(d, r), st(G.bird_chirps(d, r, 0.2, "sparrow")) * 0.2), -28),
    ]
    for (a, b, name, desc, gen, lvl) in beds:
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.3, 0.4), lvl, "bed", send=0.0, group=name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -17, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        if i in (15, 16, 17, 18):
            continue
        add(Cue(fr(S(i)[0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -17, send=0.15, group="whoosh_xfade"))

    # ------------------------------------------------ the four clangs (ball into toad)
    lv = {56: -9, 524: -7, 745: -5, 1790: -9}
    big = {56: 0.9, 524: 1.0, 745: 1.2, 1790: 0.9}
    for f in T.CLANGS:
        add(Cue(fr(f), "clang", f"a bronze ball drops into a toad's mouth (frame {f})", (lambda r=rr(), b=big[f]: (clang(r, b), 0.0)), lv[f], send=0.35, group="clang"))
        add(Cue(fr(f) - 0.45, "ball_fall", "the ball whistles down", (lambda r=rr(): (G.whoosh(0.5, r, 0.4, 900, 3500, 0.7, 0.05, 0.1), 0.0)), -22, send=0.1, group="ball_fall"))

    # 1 hook
    add(Cue(fr(W["earthquake"]), "rumble", "a faint, far-off quake that nobody feels", lambda: (rumble(rng(21), 1.4, 0.2) * 0.5, 0.0), -20, send=0.1))
    # 3 Zhang: the cloth
    add(Cue(fr(W["new"] - 3), "cloth", "the cloth is pulled off the jar", lambda: (cloth_whip(rng(198)), 0.0), -12, send=0.2))
    # 4 reveal
    add(Cue(fr(W["jar"] - 2), "sparkle", "the bronze jar gleams", lambda: (sparkle(rng(232), 2093), 0.0), -15, send=0.3))
    # 5 ball
    add(Cue(fr(W["ball"]), "ting", "the little ball", lambda: (ting(rng(320), 2637, 0.4, 0.5), 0.0), -17, send=0.2))
    # 6 toad
    add(Cue(fr(W["toad"]), "pop", "a bronze toad", lambda: (pop(rng(386), 900), 0.0), -16, send=0.15))
    add(Cue(fr(W["wide"]), "pop", "mouth wide open", lambda: (pop(rng(421), 1300), 0.0), -16, send=0.15))
    # 7 demonstration
    add(Cue(fr(W["shakes"] - 2), "rumble", "the earth shakes", lambda: (rumble(rng(454), 1.6, 1.0), 0.0), -9, send=0.2))
    add(Cue(fr(W["points"] - 3), "arrow", "the arrow swoops to the quake", lambda: (G.whoosh(0.6, rng(551), 0.25, 600, 3000, 0.8, 0.15, 0.2), 0.0), -15, send=0.15))
    # 8 court
    add(Cue(fr(W["impressed"] - 4), "applause", "the court applauds", lambda: (st(G.applause(1.6, rng(606), 24)), 0.0), -15, send=0.3))
    # 9 years
    add(Cue(fr(632), "snore", "the guard snores on his stool", lambda: (snore(rng(632), 1, 2.0), 0.0), -18, send=0.15))
    # 11 stops
    add(Cue(fr(W["everybody"] + 2), "freeze", "everyone freezes: a hush", lambda: (slide_down(rng(764), 0.5, 900, 600) * 0.3, 0.0), -24, send=0.2))
    # 12 rivals
    add(Cue(fr(W["delighted"]), "snicker", "the rivals snicker", lambda: (B._whoas(rng(868)) * 0.6, 0.0), -18, send=0.2))
    add(Cue(fr(W["broken"]), "slide_down", "broken: a mocking slide whistle", lambda: (slide_down(rng(909), 0.8), 0.0), -16, send=0.15))
    # 13 gate
    add(Cue(fr(925), "hooves", "the messenger gallops through the gate",
            lambda: (hooves(rng(925), fr(1010) - fr(925), 2.8, 0.6), 0.0), -12, send=0.25))
    # 14 news
    add(Cue(fr(W["news"] - 2), "scroll", "the scroll unrolls", lambda: (scroll(rng(1072)), 0.0), -13, send=0.2))
    add(Cue(fr(W["earthquake2"] + 2), "rumble", "the map's quake rings", lambda: (rumble(rng(1086), 1.0, 0.3) * 0.6, 0.0), -19, send=0.1))
    add(Cue(fr(W["far"]), "gasp", "the court gasps", lambda: (B._whoas(rng(1104)), 0.0), -14, send=0.25))
    # cards
    for f in (1141, 1204, 1299, 1426):
        add(Cue(fr(f), "pop", "a card pops up", (lambda r=rr(): (pop(r), 0.0)), -17, send=0.1, group="card_pop"))
    add(Cue(fr(W["shake"] - 2), "wobble", "the waves ripple out", lambda: (rumble(rng(1162), 1.2, 0.4) * 0.5, 0.0), -19, send=0.1))
    add(Cue(fr(W["hung"] - 4), "rope", "the heavy weight on its rope", lambda: (rope_creak(rng(1265), 1.6), 0.0), -15, send=0.2))
    add(Cue(fr(W["bus"] - 4), "bus", "a bus idles then pulls off", lambda: (st(bus(rng(1318), fr(W["your"]) - fr(W["bus"]) + 1.0)), 0.0), -17, send=0.1))
    add(Cue(fr(W["jerks"] - 1), "lurch", "the bus jerks forward", lambda: (lurch(rng(1351)), 0.0), -13, send=0.2))
    add(Cue(fr(W["moves"] - 2), "rumble", "the jar moves with the ground", lambda: (rumble(rng(1435), 1.0, 0.5) * 0.6, 0.0), -18, send=0.1))
    add(Cue(fr(W["nudges"]), "tap", "the weight nudges the ball", lambda: (G.clink(rng(1537), 1200, 0.08, 0.8), 0.0), -15, send=0.15))
    add(Cue(fr(W["out"]), "clang_small", "the ball drops on the card", lambda: (clang(rng(1561), 0.7) * 0.7, 0.0), -14, send=0.25))
    # 19 lost
    add(Cue(fr(W["lost"]), "slide_down", "lost: a sad falling note", lambda: (slide_down(rng(1663), 1.0, 600, 300) * 0.5, 0.0), -20, send=0.25))
    # 20 lab
    add(Cue(fr(W["scientists"]), "tools", "the scientists build the replica", lambda: (mx(G.clink(rng(1722), 2400, 0.04, 1.3), np.concatenate([np.zeros(ns(0.15)), G.clink(rng(1723), 2600, 0.04, 1.3)])), 0.0), -18, send=0.1))
    add(Cue(fr(1770), "rumble", "a shake table rumbles", lambda: (rumble(rng(1770), 0.9, 0.6), 0.0), -14, send=0.15))
    add(Cue(fr(W["worked"] + 4), "cheer", "it worked: the scientists cheer", lambda: (B._cheer(1.0, rng(1792)) * 0.7, 0.0), -16, send=0.3))
    # 21 finale
    add(Cue(fr(1810), "whistle", "the farmer whistles past", lambda: (pan(whistle_tune(rng(1810), 2.8), -0.3), 0.0), -20, send=0.3))
    add(Cue(fr(1880), "rumble", "a far, faint quake", lambda: (rumble(rng(1880), 1.4, 0.15) * 0.5, 0.0), -22, send=0.1))
    add(Cue(fr(1922), "plop", "the buried dragon's ball drops into the grass", lambda: (plop(rng(1922)), 0.0), -14, send=0.2))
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
    # a walled palace courtyard: stone paving and halls throw short echoes
    field = make_ir(1.3, 132, pre=0.015, hf=1.4, early=[(0.07, 0.4, -0.5), (0.16, 0.3, 0.6), (0.29, 0.18, -0.2)])
    out += 0.4 * convolve_st(send, field)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
