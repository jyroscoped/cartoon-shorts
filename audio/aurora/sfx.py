# Every sound effect + ambience bed of the aurora short ("Powered by the Sky", the Carrington Event,
# 1859) as a cue list timed to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of
# audio/sfx.py (events placed SFX_DB = -6 dB under their naive level, beds not reduced). Telegraph clicks, sparks, the
# zap, the burning tape, the campfire, the sizzle, the dynamo and the power-line hum are synthesized here.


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

# ================================================================ aurora
def click(r, f=1700.0, vel=1.0):
    """a telegraph sounder/key click: a hard metal-on-wood tick plus a little body thunk"""
    t = tt(0.09)
    y = G.clink(r, f * r.uniform(0.94, 1.06), 0.05, 0.9)[: len(t)]
    y = np.pad(y, (0, max(0, len(t) - len(y))))
    y += lp(r.standard_normal(len(t)), 900, 2) * np.exp(-t / 0.012) * 0.8
    return fades(y * vel / max(1e-9, np.abs(y).max()), 0.0002, 0.03)


def morse(r, dur, rate=0.1, density=0.5):
    """a run of key/sounder clicks: down and up clicks on a dot-dash on/off pattern"""
    out = np.zeros(ns(dur) + ns(0.2))
    on = False
    k = 0.0
    while k < dur:
        nxt = r.random() < density
        if nxt != on:
            c = click(r, 1900 if nxt else 1450, 1.0 if nxt else 0.6)
            i = ns(k); out[i:i + len(c)] += c[: len(out) - i]
            on = nxt
        k += rate * (1 if r.random() < 0.6 else 2)
    return out


def crackle(r, dur, density=60.0, bright=3500.0):
    """electric sparks: a spray of short bright snaps"""
    out = np.zeros(ns(dur) + ns(0.05))
    n = int(dur * density)
    for _ in range(n):
        t0 = r.uniform(0, dur) ** 1.4 / max(dur, 1e-9) ** 0.4
        L = ns(r.uniform(0.002, 0.012))
        c = hp(r.standard_normal(L), bright, 2) * np.exp(-np.arange(L) / (L / 3)) * r.uniform(0.3, 1.0)
        i = ns(t0); out[i:i + L] += c[: len(out) - i]
    return fades(out, 0.001, 0.05)


def zap(r, dur=0.7):
    """getting zapped: a buzzing electric arc with snaps, pitch sagging"""
    t = tt(dur)
    f = 120 * (1 - 0.3 * t / dur)
    saw = 2 * ((np.cumsum(f) / SR) % 1.0) - 1
    y = bp(saw, 200, 4000, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)) * np.exp(-t / (dur * 0.6))
    y = y + crackle(r, dur, 90)[: len(t)] * 0.8
    return fades(y, 0.002, 0.1)


def fire(r, dur, roar=0.5, pops=8.0):
    """a crackling fire: a soft low roar and random wood pops"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 500, 2) * roar * (0.8 + 0.2 * smooth_noise(len(t), r, 3))
    n = int(dur * pops)
    for _ in range(n):
        c = G.clink(r, r.uniform(500, 1600), 0.03, 0.5) * r.uniform(0.2, 0.8)
        i = ns(r.uniform(0, dur)); y[i:i + len(c)] += c[: len(y) - i]
    return fades(y, 0.05, 0.2)


def sizzle(r, dur):
    """bacon and eggs in the pan"""
    t = tt(dur)
    y = hp(r.standard_normal(len(t)), 3000, 2) * (0.5 + 0.5 * np.abs(smooth_noise(len(t), r, 12)))
    y += crackle(r, dur, 25, 2500)[: len(t)] * 0.6
    return fades(y * 0.5, 0.15, 0.3)


def dynamo(r, dur, spin_up=0.6):
    """the bicycle dynamo whirring up to speed"""
    t = tt(dur)
    f = 90 + 170 * np.clip(t / spin_up, 0, 1)
    ph = np.cumsum(f) / SR
    y = (np.sin(2 * np.pi * ph) * 0.5 + np.sin(4 * np.pi * ph) * 0.25) * 0.5 + bp(r.standard_normal(len(t)), 800, 3000, 1) * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * ph / 3))
    return fades(y, 0.05, 0.25)


def hum(dur, r, f0=60.0, buzz=0.3):
    """mains / power-line hum with a little corona buzz"""
    t = tt(dur)
    y = np.sin(2 * np.pi * f0 * t) * 0.4 + np.sin(2 * np.pi * 2 * f0 * t) * 0.25 + np.sin(2 * np.pi * 3 * f0 * t) * 0.1
    y += bp(r.standard_normal(len(t)), 2000, 6000, 1) * buzz * 0.15 * (0.6 + 0.4 * smooth_noise(len(t), r, 2))
    return fades(y, 0.3, 0.3)


def zip_up(r, dur=0.9):
    """the glowing pulse zipping up the wire: a rising electric whistle"""
    t = tt(dur)
    f = 500 * (6 ** (t / dur))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.7 * 0.6 + crackle(r, dur, 20)[: len(t)] * 0.3
    return fades(y, 0.01, 0.1)


def chime(r, notes=(1568.0, 1976.0, 2349.0), gap=0.09):
    out = np.zeros(ns(gap * len(notes) + 1.6))
    for k, f in enumerate(notes):
        c = ting(r, f, 0.45, 0.6); i = ns(gap * k); out[i:i + len(c)] += c[: len(out) - i]
    return out


def night_bed(dur, r, crickets=3, wind=0.5):
    return mx(st(G.breeze(dur, r, wind, 0.1, 600)) * 0.8, st(G.crickets(dur, r, crickets)) * 0.4)


def office(dur, r):
    """inside the telegraph office at night: room tone, a slow wall-clock tick, the lamp's faint hiss"""
    t = tt(dur)
    y = lp(colored(len(t), r, 1.0), 600, 2) * 0.25 + hp(r.standard_normal(len(t)), 5000, 1) * 0.01
    k = 0.0
    while k < dur:
        c = G.clink(r, 2600 if int(k) % 2 else 2200, 0.03, 0.6) * 0.25
        i = ns(k); y[i:i + len(c)] += c[: len(y) - i]
        k += 1.0
    return st(y)


def garden(dur, r):
    return mx(st(G.breeze(dur, r, 0.5, 0.12, 900)), st(G.bird_chirps(dur, r, 0.4, "sparrow")) * 0.35)


def room(dur, r):
    return st(G.breeze(dur, r, 0.5, 0.06, 700))


def lab_bed(dur, r):
    t = tt(dur)
    h = (np.sin(2 * np.pi * 120 * t) * 0.03 + np.sin(2 * np.pi * 240 * t) * 0.012)
    return st(lp(colored(len(t), r, 1.0), 800, 2) * 0.3 + h)


# ================================================================ cues
def cues():
    C = []
    R = rng(1859)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, 143, "amb_office", "hook: the Boston telegraph office at night (shot 1)", lambda d, r: office(d, r), -31),
        (139, 428, "amb_garden", "Carrington's garden by day: breeze, sparrows (shots 2-3)", lambda d, r: garden(d, r), -29),
        (424, 555, "amb_night", "the street at night under the aurora: crickets, townsfolk murmur (shot 4)", lambda d, r: mx(night_bed(d, r), B._murmur(d, r, 10) * 0.4), -29),
        (551, 679, "amb_camp", "the miners' camp: wind in the pines, the campfire (shot 5)", lambda d, r: mx(night_bed(d, r, 2, 0.8), st(fire(r, d, 0.6, 6)) * 0.6), -28),
        (675, 1109, "amb_office", "the office again (shots 6-10)", lambda d, r: office(d, r), -31),
        (1105, 1218, "amb_night", "the street, very late (shot 11)", lambda d, r: night_bed(d, r, 3, 0.4), -30),
        (1214, 1712, "amb_card", "cards: soft room tone (shots 12-15)", lambda d, r: room(d, r), -35),
        (1708, 1782, "amb_lab", "a space-weather room today (shot 16)", lambda d, r: lab_bed(d, r), -32),
        (1778, 1848, "amb_pylons", "the power lines: hum and breeze (shot 16)", lambda d, r: mx(st(hum(d, r)) * 0.5, st(G.breeze(d, r, 0.6, 0.12, 900))), -29),
        (1844, 1958, "amb_office", "the two offices chatting (shot 17)", lambda d, r: office(d, r), -31),
        (1954, T.TOTAL, "amb_card", "the solar cell card (shot 18)", lambda d, r: room(d, r), -35),
    ]
    for (a, b, name, desc, gen, lvl) in beds:
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.3, 0.4), lvl, "bed", send=0.0, group=name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -17, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        if i in (13, 14, 15):
            continue
        add(Cue(fr(S(i)[0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -17, send=0.15, group="whoosh_xfade"))

    # ------------------------------------------------ the telegraph clicking (key + sounder), by shot
    clicking = [(W["kept"] - 4, 140, "hook: he keeps tapping on sky power"), (W["crazy"] - 4, W["sparks"], "the sounder chatters on its own"),
                (W["asks"] - 2, 915, "he taps the question to Portland"), (W["messages"] - 4, 1052, "the key and sounder click on their own"),
                (1054, 1107, "the line works better than ever"), (1848, 1956, "the two offices chat")]
    for (a, b, desc) in clicking:
        add(Cue(fr(a), "morse", desc, (lambda r=rr(), d=fr(b) - fr(a): (morse(r, d), 0.0)), -17, send=0.15, group="morse"))

    # 1 hook
    add(Cue(fr(W["unplugged"] - 2), "unplug", "the battery wire pulled off: a little spark", lambda: (mx(crackle(rng(35), 0.15, 120), click(rng(36), 900, 0.8)), 0.0), -14, send=0.15))
    add(Cue(fr(W["northern"] - 4), "shimmer", "the northern lights shimmer", lambda: (B._shimmer(rng(119)), 0.0), -16, send=0.35))
    # 2-3 Carrington
    add(Cue(fr(W["sketching"]), "pencil", "pencil sketching", lambda: (page_flips(rng(268), 1.4, 9) * 0.6, 0.0), -22, send=0.1))
    add(Cue(fr(W["blinding"] - 3), "flare", "two blinding white patches flare up", lambda: (chime(rng(326), (2093.0, 2637.0, 3136.0, 4186.0)), 0.0), -13, send=0.4))
    add(Cue(fr(W["flare"] - 2), "gasp", "Carrington gasps", lambda: (G.whoa(rng(356)), 0.0), -15, send=0.2))
    add(Cue(fr(W["gone"] - 4), "fade", "the patches fade", lambda: (slide_down(rng(413), 0.6, 900, 500) * 0.3, 0.0), -22, send=0.2))
    # 4 the sky
    add(Cue(fr(W["wild"] - 3), "shimmer", "the sky goes wild", lambda: (B._shimmer(rng(460)), 0.0), -12, send=0.4))
    add(Cue(fr(W["wild"]), "ooh", "the townsfolk: ooh", lambda: (B._whoas(rng(461)), 0.0), -14, send=0.3))
    add(Cue(fr(W["as"] - 2), "pop", "the globe card pops up", lambda: (pop(rng(522)), 0.0), -17, send=0.1))
    add(Cue(fr(W["cuba"] - 2), "ting", "the glow reaches Cuba", lambda: (ting(rng(541), 2637, 0.5, 0.6), 0.0), -15, send=0.25))
    # 5 miners
    add(Cue(fr(W["wake"] - 2), "yawn", "the miners wake and stretch", lambda: (G.oof(rng(605), "oof"), 0.0), -16, send=0.2))
    add(Cue(fr(W["cooking"] - 2), "sizzle", "breakfast sizzles in the pan", lambda: (st(sizzle(rng(624), fr(679) - fr(W["cooking"]))), 0.0), -18, send=0.1))
    # 6 sparks, zap
    add(Cue(fr(W["sparks"] - 1), "sparks", "the sounder spits sparks", lambda: (crackle(rng(719), 0.9, 90), 0.0), -9, send=0.25))
    add(Cue(fr(W["zapped"] - 1), "zap", "an operator gets zapped", lambda: (zap(rng(759), 0.8), 0.0), -8, send=0.25))
    add(Cue(fr(W["zapped"] + 6), "oof", "ow!", lambda: (G.oof(rng(760), "oof"), 0.0), -15, send=0.2))
    # 7 the tape catches fire
    add(Cue(fr(W["catches"] - 6), "smoke", "the paper tape smoulders", lambda: (st(fire(rng(806), 0.9, 0.3, 4)), 0.0), -20, send=0.1))
    add(Cue(fr(W["fire"] - 3), "fire", "whoomp: the tape bursts into flame", lambda: (mx(G.whoosh(0.5, rng(822), 0.05, 200, 1500, 0.9, 0.3, 0.3), fire(rng(823), 0.9, 0.8, 12)), 0.0), -10, send=0.2))
    # 8 the idea, the pulse to Portland
    add(Cue(fr(W["idea"] - 3), "ding", "the idea!", lambda: (chime(rng(881)), 0.0), -14, send=0.3))
    add(Cue(fr(W["portland"] - 2), "zip", "the question zips up the wire", lambda: (zip_up(rng(917), 1.2), 0.0), -15, send=0.2))
    add(Cue(fr(W["portland"]), "hum", "the wire hums", lambda: (st(hum(fr(956) - fr(W["portland"]), rng(918), 60, 0.6)), 0.0), -24, send=0.0))
    # 9 unplugging
    add(Cue(fr(W["unplugs"] - 2), "unplug", "Portland unplugs", lambda: (mx(crackle(rng(963), 0.15, 120), click(rng(964), 900, 0.8)), 0.0), -14, send=0.15))
    add(Cue(fr(W["unplugs2"] - 2), "unplug", "Boston unplugs", lambda: (mx(crackle(rng(997), 0.15, 120), click(rng(998), 900, 0.8)), 0.0), -14, send=0.15))
    add(Cue(fr(W["messages"] - 3), "shimmer", "the sky keeps the line alive", lambda: (B._shimmer(rng(1022)) * 0.6, 0.0), -20, send=0.35))
    # 10-11
    add(Cue(fr(W["better"] - 2), "chime", "better than ever", lambda: (chime(rng(1089), (1568.0, 2093.0)), 0.0), -18, send=0.3))
    add(Cue(fr(W["unluckily"]), "shimmer", "a huge aurora overhead", lambda: (B._shimmer(rng(1109)), 0.0), -15, send=0.4))
    add(Cue(fr(W["off"] - 2), "slide_down", "nobody could switch it off", lambda: (slide_down(rng(1204), 0.7, 650, 300) * 0.5, 0.0), -19, send=0.2))
    # cards
    for f in (1218, 1355, 1461, 1583, 1958):
        add(Cue(fr(f), "pop", "a card pops up", (lambda r=rr(): (pop(r), 0.0)), -17, send=0.1, group="card_pop"))
    add(Cue(fr(W["flung"] - 2), "whoosh", "the Sun flings its cloud", lambda: (G.whoosh(1.4, rng(1240), 0.6, 200, 1800, 0.9, 0.4, 0.2), 0.0), -13, send=0.2))
    add(Cue(fr(W["shook"] - 2), "wobble", "Earth's field shakes", lambda: (mx(zap(rng(1308), 0.5) * 0.4, crackle(rng(1309), 0.6, 30)), 0.0), -15, send=0.2))
    add(Cue(fr(W["flow"] - 3), "flow", "current starts to flow", lambda: (zip_up(rng(1442), 0.7), 0.0), -17, send=0.2))
    add(Cue(fr(W["spin"] - 4), "dynamo", "the wheel spins the dynamo", lambda: (st(dynamo(rng(1510), fr(W["lights3"] + 20) - fr(W["spin"] - 4))), 0.0), -17, send=0.1))
    add(Cue(fr(W["lights3"] - 2), "ting", "the lamp lights up", lambda: (ting(rng(1569), 2093, 0.6, 0.6), 0.0), -15, send=0.25))
    add(Cue(fr(W["wires"] - 3), "crackle", "current in the wires across countries", lambda: (crackle(rng(1668), 1.0, 50), 0.0), -15, send=0.2))
    # 16 today
    add(Cue(fr(W["warned"] - 3), "beep", "the warning reaches the lineman", lambda: (chime(rng(1806), (1760.0, 1760.0)), 0.0), -15, send=0.15))
    # 18 solar
    add(Cue(fr(W["first"] - 3), "ting", "the solar cell lights the bulb", lambda: (chime(rng(1994), (1568.0, 1976.0, 2349.0, 3136.0)), 0.0), -14, send=0.3))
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
    # small wooden rooms and a town street: short early echoes
    field = make_ir(1.0, 1859, pre=0.015, hf=1.4, early=[(0.07, 0.4, -0.5), (0.16, 0.3, 0.6), (0.29, 0.18, -0.2)])
    out += 0.4 * convolve_st(send, field)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
