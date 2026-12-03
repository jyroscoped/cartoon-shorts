# Every sound effect + ambience bed of the Gimli short ("The Jet That Finished the Race", 1983) as a cue list timed
# to the picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed
# SFX_DB = -6 dB under their naive level, beds not reduced). Jet engines, spool-downs, cockpit chimes, the dipstick,
# race cars (doppler), tyres, the scraping nose, the slides and the crowd are synthesized here.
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


# ================================================================ the jet
def jet_engine(dur, r, level=None, whine=1.0, roar=1.0):
    """a turbofan heard from outside/cabin: broadband roar + fan whine; `level` = per-sample 0..1 (spool)"""
    t = tt(dur)
    n = len(t)
    lv = np.ones(n) if level is None else np.asarray(level)[:n]
    rr = lp(colored(n, r, 1.0), 1400, 2) * (0.35 + 0.65 * lv)
    rr += bp(colored(n, r, 0.4), 600, 4000, 1) * 0.35 * lv ** 1.5
    f = 2300 + 1500 * lv            # the fan tone glides down as it spools
    ph = 2 * np.pi * np.cumsum(f) / SR
    wh = (np.sin(ph) + 0.4 * np.sin(1.5 * ph + 0.3)) * lv ** 2 * 0.12 * (1 + 0.1 * smooth_noise(n, r, 3))
    return rr * roar + wh * whine


def cruise_bed(dur, r, stops=None, other=None, t0=0.0):
    """cruising: wind on the fuselage + two engines; they spool down at `stops` and `other` (absolute s)"""
    t = tt(dur) + t0
    def spool(ts):
        if ts is None:
            return np.ones(len(t))
        return np.clip(1 - (t - ts) / 2.2, 0, 1) ** 1.6
    a, b = spool(stops), spool(other)
    wind = lp(colored(len(t), r, 1.2), 900, 1) * 0.5 + bp(colored(len(t), r, 0.3), 1200, 5000, 1) * 0.08
    eL = jet_engine(dur, r, a, 1.0, 0.7)
    eR = jet_engine(dur, rng(int(r.integers(1 << 30))), b, 1.0, 0.7)
    out = st(wind) + pan(eL, -0.35) * 0.8 + pan(eR, 0.35) * 0.8
    return out


def glide_bed(dur, r, rush=1.0):
    """engines out: only the air rushing past, a hollow whistle"""
    t = tt(dur)
    n = len(t)
    w = lp(colored(n, r, 1.1), 1100, 1) * (0.7 + 0.3 * smooth_noise(n, r, 0.6)) * rush
    whistle = bp(colored(n, r, 0.0), 1700, 2100, 2) * 0.12 * (0.5 + 0.5 * smooth_noise(n, r, 0.4))
    return mx(st(w), pan(whistle, 0.2))


def spool_down(r, dur=2.6):
    """one engine dying: the whine sinks and the roar fades"""
    lv = np.clip(1 - tt(dur) / dur, 0, 1) ** 1.3
    y = jet_engine(dur, r, lv, 1.6, 0.6)
    return fades(y, 0.01, 0.2)


def chime(r, hi=1.0):
    """the cockpit master-caution 'bong': two soft bell partials"""
    d = 1.6
    y = modal(d, [(587 * hi, 1.0, 0.7), (587 * 2.0 * hi, 0.25, 0.35), (440 * hi, 0.6, 0.9)], r)
    return fades(y / max(1e-9, np.abs(y).max()), 0.002, 0.3)


def apron_bed(dur, r):
    """the departure gate: APU hum, a distant jet, ground crew"""
    t = tt(dur)
    n = len(t)
    apu = (np.sin(2 * np.pi * 400 * t) * 0.05 + np.sin(2 * np.pi * 800 * t) * 0.02) * (1 + 0.05 * np.sin(2 * np.pi * 0.3 * t))
    hum = lp(colored(n, r, 1.3), 500, 2) * 0.5
    far = bp(colored(n, r, 0.5), 300, 2500, 1) * 0.12 * (0.5 + 0.5 * smooth_noise(n, r, 0.08))
    return mx(st(hum + far), pan(apu, 0.4), st(G.breeze(dur, r, 0.4, 0.1, 900)) * 0.6)


def cockpit_bed(dur, r, engines=True):
    t = tt(dur)
    n = len(t)
    air = lp(colored(n, r, 1.0), 1600, 1) * 0.4
    fans = (np.sin(2 * np.pi * 118 * t) * 0.03 + bp(colored(n, r, 0.2), 2000, 3500, 2) * 0.03) if engines else 0
    return st(air + fans)


# ================================================================ the race
def race_engine(dur, r, f0=95.0):
    """a sports-car engine: buzzy harmonic stack"""
    t = tt(dur)
    f = f0 * (1 + 0.04 * smooth_noise(len(t), r, 2))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + r.uniform(0, 6)) / k ** 0.8 for k in range(1, 14))
    y = np.tanh(y * 1.5) + bp(colored(len(t), r, 0.3), 800, 5000, 1) * 0.2
    return y


def car_pass(r, dur=2.2, f0=None, side=1.0):
    """a race car howling past: doppler drop, loudness swell, pan sweep"""
    f0 = f0 or r.uniform(85, 115)
    t = tt(dur)
    u = (t - dur * 0.45) / 0.35
    dop = 1 + 0.18 * (-np.tanh(u))
    f = f0 * dop
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + r.uniform(0, 6)) / k ** 0.8 for k in range(1, 14))
    y = np.tanh(y * 1.6) + bp(colored(len(t), r, 0.3), 800, 6000, 1) * 0.25
    amp = 1 / (1 + u ** 2)
    y = lp(y, 5000, 1) * amp
    p = np.tanh(u) * 0.9 * side
    L = y * np.sqrt((1 - p) / 2)
    R = y * np.sqrt((1 + p) / 2)
    return fades(np.vstack([L, R]), 0.05, 0.2)


def track_bed(dur, r, crowd=0.35, cars=0.5, n_pass=0):
    """the racetrack: far engines circling, crowd murmur, prairie wind"""
    t = tt(dur)
    far = race_engine(dur, r, 70) * 0.06 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 6.0) ** 2)
    far = lp(far, 1600, 2) * cars
    x = mx(st(far), st(G.breeze(dur, r, 0.7, 0.15, 900)), st(G.bird_chirps(dur, r, 0.2, "sparrow")) * 0.2)
    if crowd:
        x = mx(x, B._murmur(dur, r, 12) * crowd)
    for k in range(n_pass):
        place(x, car_pass(r, 2.4, side=(1 if k % 2 else -1)) * 0.25, r.uniform(0, max(0.1, dur - 2.4)))
    return x


# ================================================================ small effects
def ting(r, f=2637.0, tau=0.5, vel=0.6):
    t = tt(tau * 3)
    y = modal(tau * 3, [(f, 1.0, tau), (f * 2.32, 0.35, tau * 0.45), (f * 4.25, 0.15, tau * 0.25)], r)
    y += hp(r.standard_normal(len(t)), 4000, 2) * np.exp(-t / 0.002) * 0.3
    return fades(y * vel / max(1e-9, np.abs(y).max()), 0.0003, 0.2)


def beeps(r, k=5, gap=0.11):
    """calculator keys"""
    out = np.zeros(ns(gap * k + 0.2))
    for i in range(k):
        t = tt(0.06)
        c = np.sin(2 * np.pi * r.choice([1320, 1480, 1760, 1980]) * t) * np.exp(-t / 0.03)
        c += hp(r.standard_normal(len(t)), 3000, 2) * np.exp(-t / 0.003) * 0.4
        out[ns(gap * i):ns(gap * i) + len(c)] += c[: len(out) - ns(gap * i)]
    return fades(out, 0.001, 0.05)


def buzzer(r, dur=0.45):
    """wrong answer"""
    t = tt(dur)
    y = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.4 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.3
    return fades(lp(y, 2500, 2), 0.005, 0.05)


def slide_down(r, dur=0.9, f0=700, f1=160):
    """sad descending slide whistle (less than half)"""
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.3 * np.sin(2 * np.pi * 6 * t))
    y += bp(r.standard_normal(len(t)), 600, 3000, 1) * 0.05
    return fades(y, 0.02, 0.15)


def slide_up(r, dur=0.5, f0=400, f1=1400):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.8, 0.01, 0.08)


def dipstick(r, dur=1.0):
    """a metal stick drawn out of a tank port: a scrape and a ring"""
    t = tt(dur)
    s = bp(colored(len(t), r, 0.2), 1800, 6000, 1) * np.sin(np.pi * np.clip(t / (dur * 0.8), 0, 1)) * 0.5
    ring = modal(dur, [(1650, 1.0, 0.3), (2870, 0.5, 0.2)], r) * 0.4
    return fades(s + ring, 0.01, 0.1)


def gauge_dead(r):
    """a dead gauge: tick-tick-clunk of a needle sinking"""
    out = np.zeros(ns(0.8))
    for tm in (0.0, 0.12, 0.24):
        c = G.clink(r, 3200, 0.03, 1.2) * 0.4
        out[ns(tm):ns(tm) + len(c)] += c[: len(out) - ns(tm)]
    c = G.hammer_hit(r, 0.5) * 0.6
    out[ns(0.4):ns(0.4) + len(c)] += c[: len(out) - ns(0.4)]
    return out


def rock_fall(r, dur=1.0):
    """falling whistle then a thud"""
    t = tt(dur)
    f = 1800 * (300 / 1800) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 * (t < dur * 0.85)
    th = np.zeros_like(y)
    i = ns(dur * 0.85)
    hit = G.hammer_hit(r, 1.2)
    th[i:i + len(hit)] += hit[: len(th) - i]
    return fades(y + th, 0.01, 0.05)


def freewheel(r, dur=2.0, rate0=18, rate1=8):
    """a bike freewheel ticking as it coasts"""
    out = np.zeros(ns(dur))
    tm = 0.0
    while tm < dur - 0.02:
        rate = rate0 + (rate1 - rate0) * tm / dur
        c = G.clink(r, r.uniform(4200, 5200), 0.012, 1.4) * 0.5
        out[ns(tm):ns(tm) + len(c)] += c[: len(out) - ns(tm)]
        tm += 1 / rate
    return fades(out, 0.01, 0.1)


def tyre_hit(r):
    """main wheels on the runway: a squeal-chirp and a heavy thump"""
    t = tt(0.9)
    sq = np.sin(2 * np.pi * np.cumsum(1250 + 120 * np.sin(2 * np.pi * 9 * t)) / SR) * np.exp(-t / 0.18) * 0.5
    sq += bp(colored(len(t), r, 0.2), 1500, 6000, 1) * np.exp(-t / 0.12) * 0.4
    th = lp(colored(len(t), r, 1.5), 180, 2) * np.exp(-t / 0.12) * 2.0 + np.sin(2 * np.pi * 48 * t) * np.exp(-t / 0.2)
    return fades(sq + th, 0.001, 0.1)


def crunch(r):
    """the nose leg folding: metal crunch"""
    t = tt(1.0)
    y = modal(1.0, [(410, 1.0, 0.25), (690, 0.7, 0.2), (1130, 0.5, 0.12), (2050, 0.3, 0.08)], r)
    y += bp(colored(len(t), r, 0.5), 300, 5000, 1) * np.exp(-t / 0.15) * 1.2
    y += lp(colored(len(t), r, 1.4), 150, 2) * np.exp(-t / 0.2) * 1.5
    return fades(y, 0.001, 0.2)


def scrape(r, dur=1.6):
    """the nose dragging on concrete: sparks, grinding, slowing"""
    t = tt(dur)
    slow = np.clip(1 - t / dur, 0, 1)
    g = bp(colored(len(t), r, 0.3), 900, 7000, 1) * (0.4 + 0.6 * slow)
    g *= 1 + 0.4 * smooth_noise(len(t), r, 25)
    sq = np.sin(2 * np.pi * np.cumsum(1900 + 300 * slow + 200 * smooth_noise(len(t), r, 6)) / SR) * 0.1 * slow
    rum = lp(colored(len(t), r, 1.3), 200, 2) * slow * 0.8
    return fades(g + sq + rum, 0.005, 0.3)


def slide_inflate(r, dur=1.2):
    """an evacuation slide: a hiss that swells, then a fabric pop"""
    t = tt(dur)
    hiss = hp(colored(len(t), r, -0.2), 2500, 2) * np.clip(t / 0.15, 0, 1) * np.exp(-t / 0.7) * 0.6
    pop = lp(colored(len(t), r, 0.8), 600, 2) * np.exp(-np.clip(t - 0.9, 0, None) / 0.05) * (t > 0.9) * 1.2
    return fades(hiss + pop, 0.002, 0.08)


def whee(r, dur=0.7):
    """swish down a slide"""
    return G.whoosh(dur, r, 0.3, 500, 2500, 0.9, 0.25, 0.2)


def ratchet(r, n=6):
    """a wrench ratchet"""
    out = np.zeros(ns(0.07 * n + 0.2))
    for i in range(n):
        c = G.clink(r, r.uniform(2400, 2800), 0.03, 1.3) * 0.6
        out[ns(0.07 * i):ns(0.07 * i) + len(c)] += c[: len(out) - ns(0.07 * i)]
    return out


def shutter(r):
    out = np.zeros(ns(0.2))
    for tm, f in [(0.0, 3200), (0.07, 2400)]:
        t = tt(0.03)
        c = hp(r.standard_normal(len(t)), 2000, 2) * np.exp(-t / 0.004) + G.clink(r, f, 0.03, 1.2)[:len(t)] * 0.5
        out[ns(tm):ns(tm) + len(c)] += c[: len(out) - ns(tm)]
    return out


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


# ================================================================ cues
def cues():
    C = []
    R = rng(1983)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W
    S = lambda i: T.SHOTS[i]

    # ------------------------------------------------ beds (not reduced)
    beds = [
        (0, 188, "amb_track", "hook: the racetrack at dusk, cars circling, crowd, wind (shot 1)", lambda d, r: track_bed(d, r, 0.35, 0.8, 2), -27),
        (184, 304, "amb_apron", "the departure gate: APU hum, distant jet (shot 2)", lambda d, r: apron_bed(d, r), -29),
        (300, 342, "amb_cockpit", "the cockpit on the ground (shot 3)", lambda d, r: cockpit_bed(d, r, False), -33),
        (338, 442, "amb_apron", "under the wing (shot 4)", lambda d, r: apron_bed(d, r), -30),
        (438, 637, "amb_card", "card: soft room tone (shot 5)", lambda d, r: st(G.breeze(d, r, 0.5, 0.06, 700)), -34),
        (633, 761, "amb_cruise", "cruise at 41,000 ft: two engines, then one, then none (shot 6)",
         lambda d, r: cruise_bed(d, r, fr(W["stops"] - 3), fr(W["other"] - 2), fr(633)), -26),
        (757, 821, "amb_glide", "card over the silent glide (shot 7)", lambda d, r: glide_bed(d, r, 0.6), -32),
        (817, 882, "amb_cockpit", "the quiet cockpit, air hiss (shot 8)", lambda d, r: cockpit_bed(d, r, False), -31),
        (878, 969, "amb_glide", "high over the base: wind (shot 9)", lambda d, r: glide_bed(d, r), -29),
        (965, 1019, "amb_track", "the race (shot 10)", lambda d, r: track_bed(d, r, 0.4, 1.0, 0), -26),
        (1015, 1304, "amb_card", "cards (shots 11-12)", lambda d, r: st(G.breeze(d, r, 0.5, 0.06, 700)), -34),
        (1300, 1441, "amb_glide", "the approach: air rushing (shot 13)", lambda d, r: mx(glide_bed(d, r, 1.2), track_bed(d, r, 0.2, 0.5, 0) * 0.5), -27),
        (1437, 1576, "amb_track", "the runway: race and crowd (shot 14)", lambda d, r: track_bed(d, r, 0.45, 0.6, 0), -27),
        (1572, 1712, "amb_after", "after the stop: crowd, wind (shots 15-16)", lambda d, r: mx(st(G.breeze(d, r, 0.7, 0.15, 900)), B._murmur(d, r, 12) * 0.4), -28),
        (1708, 1816, "amb_cruise", "flying again: two healthy engines (shot 17)", lambda d, r: cruise_bed(d, r), -28),
        (1812, T.TOTAL, "amb_after", "golden evening at the track (shots 18-19)", lambda d, r: mx(B._golden(d, r), B._murmur(d, r, 12) * 0.35), -28),
    ]
    for (a, b, name, desc, gen, lvl) in beds:
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.3, 0.4), lvl, "bed", send=0.0, group=name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -16, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        add(Cue(fr(S(i)[0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -16, send=0.15, group="whoosh_xfade"))

    # 1 hook: the silent jet slides down over the race
    add(Cue(fr(8), "car_pass", "a race car howls past the grandstand", lambda: (car_pass(rng(8), 2.4, side=1), 0.0), -12, send=0.15, group="car_pass"))
    add(Cue(fr(W["jet"] - 10), "glide_whoosh", "the engineless jet sighs overhead", lambda: (G.whoosh(2.4, rng(64), 1.2, 200, 1400, 1.0, 0.6, 0.3), 0.0), -13, send=0.3))
    add(Cue(fr(W["fuel"]), "spool", "a dying engine whine (ran out of fuel)", lambda: (spool_down(rng(82), 1.8), 0.0), -18, send=0.2))
    add(Cue(fr(W["landed"] - 2), "gasp", "the crowd: 'whoa!'", lambda: (B._whoas(rng(145)), 0.0), -12, send=0.25))
    add(Cue(fr(W["race"]), "car_pass", "another car swerves past", lambda: (car_pass(rng(176), 2.0, side=-1), 0.0), -13, send=0.15, group="car_pass"))
    add(Cue(fr(184), "tyre", "the wheels squeal onto the track", lambda: (tyre_hit(rng(184)), 0.0), -10, send=0.2))
    # 2 apron
    add(Cue(fr(W["kilograms"] + 2), "ting", "the kilo sign pops up", lambda: (mx(pop(rng(230)), ting(rng(231), 2637, 0.4, 0.4)), 0.0), -14, send=0.2))
    add(Cue(fr(W["newest"]), "sparkle", "the brand-new jet gleams", lambda: (mx(ting(rng(281), 3136, 0.5, 0.5), ting(rng(282), 3951, 0.4, 0.4)), 0.0), -15, send=0.3))
    # 3 gauge
    add(Cue(fr(W["broken"] - 1), "gauge", "the fuel gauge: tick-tick-clunk, dead", lambda: (gauge_dead(rng(307)), 0.0), -11, send=0.1))
    add(Cue(fr(W["gauge"] + 2), "chime", "a sad caution chime", lambda: (chime(rng(326), 0.9) * 0.7, 0.0), -16, send=0.2))
    # 4 dipstick
    add(Cue(fr(W["stick"] - 2), "dipstick", "the mechanic draws the dipstick down", lambda: (dipstick(rng(402), 1.1), 0.0), -12, send=0.2))
    add(Cue(fr(W["tanks"]), "ting", "reading the stick: tink", lambda: (ting(rng(425), 2093, 0.3, 0.5), 0.0), -16, send=0.2))
    # 5 card: the maths
    add(Cue(fr(438), "pop", "the card pops up", lambda: (pop(rng(438)), 0.0), -15, send=0.1))
    add(Cue(fr(W["maths"] - 2), "beeps", "calculator keys", lambda: (beeps(rng(456), 6, 0.1), 0.0), -14, send=0.1))
    add(Cue(fr(W["kilograms2"]), "buzzer", "pounds as kilograms: wrong-answer buzz", lambda: (buzzer(rng(518), 0.4), 0.0), -15, send=0.1))
    add(Cue(fr(W["agrees"]), "pops", "everyone nods: plink plink plink", lambda: (pops(rng(551), 3, 0.11), 0.0), -15, send=0.1))
    add(Cue(fr(W["plenty"]), "ting", "plenty!: bright ding", lambda: (ting(rng(566), 2637, 0.5, 0.6), 0.0), -14, send=0.2))
    add(Cue(fr(W["less"] - 3), "slide_down", "the gauge drains: sad slide whistle", lambda: (slide_down(rng(596), 1.0), 0.0), -13, send=0.15))
    # 6 cruise
    add(Cue(fr(W["stops"] - 3), "spool", "one engine spools down", lambda: (pan(spool_down(rng(718), 2.6), -0.4), 0.0), -10, send=0.2))
    add(Cue(fr(W["stops"] + 3), "chime", "master caution", lambda: (chime(rng(719)), 0.0), -14, send=0.2))
    add(Cue(fr(W["other"] - 2), "spool", "then the other", lambda: (pan(spool_down(rng(750), 2.6), 0.4), 0.0), -9, send=0.2))
    add(Cue(fr(W["other"] + 4), "chime", "master caution again", lambda: (mx(chime(rng(751)), chime(rng(752), 1.19) * 0.6), 0.0), -13, send=0.2))
    # 7 card: 69 people, zero engines
    add(Cue(fr(757), "pop", "the card pops up", lambda: (pop(rng(757)), 0.0), -15, send=0.1))
    add(Cue(fr(W["zero"] - 1), "thunk", "zero engines: a hollow thunk", lambda: (G.hammer_hit(rng(792), 0.9), 0.0), -12, send=0.25))
    # 8 cockpit
    add(Cue(fr(W["gliders"] - 2), "glider", "the glider daydream bubble: a soft swoop", lambda: (mx(slide_up(rng(854), 0.5, 500, 1100) * 0.4, G.whoosh(1.0, rng(855), 0.4, 300, 1800, 0.9, 0.3, 0.2)), 0.0), -14, send=0.3))
    add(Cue(fr(W["fun"]), "ting", "for fun", lambda: (ting(rng(868), 3136, 0.4, 0.5), 0.0), -16, send=0.2))
    # 9 base
    add(Cue(fr(W["racetrack"] - 4), "far_cars", "far below: race engines", lambda: (car_pass(rng(972), 2.6, 75) * 0.4, 0.0), -18, send=0.3))
    # 10 race
    add(Cue(fr(966), "car_pass", "a car howls past the camera", lambda: (car_pass(rng(966), 1.8, side=1), 0.0), -10, send=0.15, group="car_pass"))
    add(Cue(fr(W["race2"] - 6), "car_pass", "and another", lambda: (car_pass(rng(1001), 1.8, side=-1), 0.0), -11, send=0.15, group="car_pass"))
    # 11 card: glide
    add(Cue(fr(1015), "pop", "the card pops up", lambda: (pop(rng(1015)), 0.0), -15, send=0.1))
    add(Cue(fr(W["drop"] - 2), "rock", "the rock falls: whistle + thud", lambda: (rock_fall(rng(1067), 0.9), 0.0), -12, send=0.15))
    add(Cue(fr(W["glides"] - 3), "glide", "the plane glides: long smooth whoosh", lambda: (G.whoosh(1.6, rng(1103), 0.7, 250, 1500, 1.0, 0.5, 0.2), 0.0), -13, send=0.3))
    add(Cue(fr(W["distance"]), "ting", "height traded for distance", lambda: (ting(rng(1142), 2093, 0.4, 0.5), 0.0), -16, send=0.2))
    # 12 card: the bike
    add(Cue(fr(1154), "pop", "the card pops up", lambda: (pop(rng(1154)), 0.0), -15, send=0.1))
    add(Cue(fr(W["coasting"] - 2), "freewheel", "the bike freewheels downhill", lambda: (freewheel(rng(1167), fr(W["way"]) - fr(W["coasting"]) + 0.6, 20, 8), 0.0), -13, send=0.1))
    add(Cue(fr(W["downhill"]), "whoosh", "downhill", lambda: (G.whoosh(0.8, rng(1259), 0.3, 400, 2000, 0.9, 0.2, 0.2), 0.0), -15, send=0.2))
    add(Cue(fr(W["once"]), "ting", "only once", lambda: (ting(rng(1289), 1568, 0.5, 0.5), 0.0), -15, send=0.2))
    # 13 slip
    add(Cue(fr(W["tips"] - 3), "slip", "the jet tips sideways: the wind roars across the fuselage", lambda: (G.whoosh(2.2, rng(1346), 0.9, 200, 1600, 1.0, 0.8, 0.4), 0.0), -10, send=0.25))
    add(Cue(fr(W["trick"]), "ting", "a glider trick", lambda: (ting(rng(1397), 2637, 0.4, 0.4), 0.0), -17, send=0.2))
    # 14 landing
    add(Cue(fr(W["hit"] - 1), "tyre", "the wheels hit: squeal + thump", lambda: (tyre_hit(rng(1455)), 0.0), -6, send=0.25))
    add(Cue(fr(W["collapses"] - 4), "crunch", "the nose wheel folds", lambda: (crunch(rng(1488)), 0.0), -6, send=0.3))
    add(Cue(fr(W["collapses"] - 2), "scrape", "the nose scrapes along the runway",
            lambda: (scrape(rng(1490), fr(W["stop"] + 6) - fr(W["collapses"] - 2)), 0.0), -9, send=0.2))
    add(Cue(fr(W["and4"]), "gasp", "the crowd gasps", lambda: (B._whoas(rng(1511)), 0.0), -14, send=0.25))
    add(Cue(fr(W["stop"]), "thud", "it stops", lambda: (G.hammer_hit(rng(1535), 1.0), 0.0), -12, send=0.25))
    # 15 safe
    add(Cue(fr(1574), "slide_inflate", "the slides inflate", lambda: (slide_inflate(rng(1574)), 0.0), -12, send=0.15))
    add(Cue(fr(1590), "whee", "down the slides", lambda: (mx(whee(rng(1590)), whee(rng(1591)) * 0.7), 0.0), -15, send=0.15))
    add(Cue(fr(W["hurt"] - 2), "cheer", "everyone's fine: the crowd cheers", lambda: (B._cheer(1.2, rng(1604)), 0.0), -13, send=0.3))
    # 16 officer
    add(Cue(fr(W["stationed"] - 4), "shutter", "his old photo pops up", lambda: (mx(shutter(rng(1670)), pop(rng(1671), 1300) * 0.6), 0.0), -13, send=0.1))
    add(Cue(fr(W["base2"]), "ting", "that exact base", lambda: (ting(rng(1698), 2637, 0.5, 0.5), 0.0), -14, send=0.2))
    # 17 repaired
    add(Cue(fr(W["repaired"] - 4), "ratchet", "a wrench fixes the jet", lambda: (ratchet(rng(1726), 6), 0.0), -13, send=0.15))
    add(Cue(fr(W["flies2"] - 4), "flyby", "the jet sweeps past", lambda: (G.whoosh(2.0, rng(1753), 0.9, 200, 1800, 1.0, 0.6, 0.3), 0.0), -12, send=0.3))
    add(Cue(fr(W["twentyfive"] - 2), "pages", "twenty-five years of calendar pages", lambda: (page_flips(rng(1787), 1.2, 14), 0.0), -14, send=0.1))
    # 18 nickname
    add(Cue(fr(W["gimli"] - 3), "pop", "the nickname banner", lambda: (mx(pops(rng(1838), 2, 0.1), ting(rng(1839), 2637, 0.5, 0.4)), 0.0), -12, send=0.2))
    # 19 finale
    add(Cue(fr(1866), "flag", "the chequered flag waves", lambda: (st(G.flag_flutter(2.5, rng(1866))), 0.0), -15, send=0.1))
    add(Cue(fr(W["car2"] - 2), "car_pass", "a car crosses the line", lambda: (car_pass(rng(1931), 1.8, side=1) * 0.6, 0.0), -15, send=0.15, group="car_pass"))
    add(Cue(fr(W["jet6"] - 1), "pop", "it was a jet: ding", lambda: (mx(pop(rng(1959)), ting(rng(1960), 3136, 0.6, 0.5)), 0.0), -12, send=0.25))
    add(Cue(fr(W["jet6"] + 4), "cheer", "the crowd cheers the winner", lambda: (B._cheer(1.1, rng(1963)), 0.0), -14, send=0.3))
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
    # open prairie airfield: a wide, sparse outdoor space (grandstand + hangars throw a couple of echoes)
    field = make_ir(1.1, 83, pre=0.02, hf=1.6, early=[(0.11, 0.35, -0.5), (0.27, 0.22, 0.6)])
    out += 0.4 * convolve_st(send, field)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
