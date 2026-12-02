# Every sound effect + ambience bed of the Vasa short as a cue list timed to the picture (timeline.py), rendered
# into one stereo SFX stem. Levels follow the user's standard mix: each EVENT has a "naive" level (LU relative to the
# voice stem, measured as the event's max momentary loudness) and is placed SFX_DB = -6 dB under it; ambience BEDS
# (integrated loudness) are not reduced. Distance to the camera adds gain, a low-pass and more valley reverb.
import math
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, peq, shelf, pan, st, place, fades, widen, make_ir, convolve_st,
                 momentary_max, integrated, colored, smooth_noise, modal)
import sfx_gen as G
import timeline as T

N = ns(T.DUR)
SFX_DB = -6.0


class Cue:
    def __init__(self, t, name, desc, gen, naive, kind="event", p=0.0, extra=0.0, lpf=None, send=0.12, group=None, cut=None):
        self.t, self.name, self.desc, self.gen, self.naive = t, name, desc, gen, naive
        self.kind, self.p, self.extra, self.lpf, self.send, self.cut = kind, p, extra, lpf, send, cut
        self.group = group or name
        self.applied = naive + (SFX_DB if kind == "event" else 0.0) + extra
        self.measured = None


def cues():
    C = []
    R = rng(1628)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W

    # ------------------------------------------------ ambience beds (not reduced by the -6 dB event rule)
    def amb_harbour(dur, water=0.6, flags=0.25, seed=1, birds=True):
        def g():
            r = rng(seed)
            n = ns(dur)
            x = G.breeze(dur, r, 1.0, 0.15, 850)
            x += G.water_bed(dur, r, 0.35, 0.6) * water
            if birds:
                x += pan(G.bird_chirps(dur, r, 0.4, "sparrow") * 0.07, 0.5)
                x += pan(G.bird_chirps(dur, r, 0.25, "sparrow") * 0.05, -0.6)
            x += pan(G.flag_flutter(dur, r) * flags, 0.3)
            return fades(x, 0.4, 0.6), 0.0
        return g
    d1 = fr(1052 + 4)
    add(Cue(0.0, "amb_harbour", "harbour day air: breeze, water lapping on the quay, sparrows, flags (shots 1-10)", _cut(amb_harbour(d1), d1, 0.3, 0.5), -29, "bed", send=0.0))
    d2 = fr(1403 + 3) - fr(1052 - 4)
    add(Cue(fr(1048), "amb_golden", "golden evening: soft breeze, blackbirds, faint crickets, calm water (shots 11-14)", _env(lambda: (_golden(d2, rng(43)), 0.0), d2, 0.4, 0.4), -29, "bed", send=0.0))
    add(Cue(fr(1252), "amb_lap", "water right around the canoe (shot 14)", _env(lambda: (G.water_bed(fr(151), rng(44), 0.9, 0.7), 0.0), fr(151), 0.3, 0.3), -24, "bed", send=0.0))
    d3 = T.DUR - fr(1400)
    add(Cue(fr(1400), "amb_harbour2", "harbour day air (shots 15-19)", _cut(amb_harbour(d3, 0.5, 0.2, seed=45), d3, 0.3, 0.1), -29, "bed", send=0.0))

    # ------------------------------------------------ camera cuts / crossfades / flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: _flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -14, send=0.1))
    for i, x in T.XFADE.items():
        add(Cue(fr(T.SHOTS[i][0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -14, send=0.15))

    hull = lambda dur, lo, hi, g=0.8: (lambda r=rr(): (G.creak(dur, r, lo, hi, G.TIMBER, [(0, 0), (0.35, 1), (0.8, 0.6), (1, 0)], 0.2, 0.04) * g, 0.1))
    # ------------------------------------------------ 1: hook — sailing, then going over
    add(Cue(fr(20), "hull_creak", "proud ship under sail: timbers creak", hull(0.9, 60, 110), -16, p=0.2, send=0.2))
    add(Cue(fr(W["sank"]), "timber_tear", "the ship goes over: timbers tear", lambda: (G.timber_tear(rng(81), 0.9), 0.0), -6, send=0.25))
    add(Cue(fr(W["sank"] + 6), "splash", "water crashes over the low side", lambda: (_splashes(rng(86)), 0.0), -6, send=0.2))
    add(Cue(fr(W["sank"] + 14), "bubbles", "water rushing in, glugging", lambda: (G.bubbles(1.3, rng(95), 60, 200, 1400, (0.01, 0.05)), 0.0), -12, send=0.1))
    # ------------------------------------------------ 2: the king; dock work
    for k, f in enumerate([140, 162, 185, 210, 228]):
        add(Cue(fr(f), "dock_hammer", "carpenters hammering on the ship, far", (lambda r=rr(): (G.hammer_hit(r, 0.5), 0.0)), -18, p=-0.4, lpf=3000, send=0.4, group="dock_hammer"))
    add(Cue(fr(W["scares"]), "king_hm", "the king's proud 'hm!'", lambda: (G.oof(rng(198), "oh", base=105, scale=0.95), 0.0), -12, p=0.1, send=0.1))
    # ------------------------------------------------ 3: lids and guns
    for k in range(6):
        add(Cue(fr(250 + 2 * k), "lid_knock", "gunport lids swing open", (lambda r=rr(): (G.modal(0.25, [(r.uniform(150, 260), 1.0, 0.05), (r.uniform(500, 800), 0.5, 0.02)], r), 0.0)), -12, p=-0.5 + 0.2 * k, send=0.15, group="lids"))
    for k in range(8):
        add(Cue(fr(W["sixtyFour"] + 5 * k), "gun_roll", "a bronze gun trundles out on its carriage", (lambda r=rr(): (G.rattle(0.45, r, 40, None, True), 0.0)), -11, p=-0.6 + 0.17 * k, send=0.2, group="guns"))
    add(Cue(fr(W["high"] - 2), "hull_creak", "tall hull creaks", hull(1.0, 50, 90), -14, send=0.25))
    # ------------------------------------------------ 4-6: the stability test
    add(Cue(fr(W["admiral"] + 20), "whistle", "admiral's whistle: run!", (lambda r=rr(): (_whistle(r), 0.0)), -9, send=0.1))
    t = fr(W["run"])
    while t < fr(W["stops"] + 4):
        add(Cue(t, "stampede", "thirty sailors thunder across the deck", lambda r=rr(): (_stampede(r), 0.0), -10, send=0.25, group="stampede"))
        t += 0.6
    for k in range(int((fr(W["then"]) - fr(W["run"])) / 1.2) + 1):
        tk = fr(W["run"]) + 0.6 + 1.2 * k
        g = min(1.0, 0.35 + 0.12 * k)
        add(Cue(tk, "roll_creak", "the hull groans at the end of each roll", hull(0.8, 45, 85, g), -12 + 4 * g, p=(-0.4 if k % 2 else 0.4), send=0.25, group="roll_creak"))
    add(Cue(fr(W["stops"]), "whistle", "STOP! three blasts", lambda: (_whistle(rng(532), 3), 0.0), -6, send=0.1))
    add(Cue(fr(W["tips"]), "whoa", "sailors 'whoa!' as she tips", lambda: (_whoas(rng(556)), 0.0), -8, send=0.15))
    add(Cue(fr(W["fine"]), "phew", "everyone's relieved 'heh'", lambda: (_groans(rng(631), [(0.0, "oh", 0.8), (0.08, "oh", 0.6)]), 0.0), -12, send=0.1))
    # ------------------------------------------------ 7: launch day
    add(Cue(fr(W["crowds"]), "cheer", "the crowd cheers the launch", lambda: (_cheer(3.6, rng(666)), 0.0), -6, send=0.3))
    add(Cue(fr(660), "murmur", "crowd chatter on the quay", lambda: (_murmur(3.2, rng(660), 12), 0.0), -14, lpf=3200, send=0.3))
    for k in range(6):
        add(Cue(fr(W["fire"] + 3 * k), "cannon", "salute: a cannon booms", (lambda r=rr(), k=k: (_cannon(r, 1.0 - 0.06 * k), 0.0)), -3 - k * 0.5, p=0.4 - 0.15 * k, send=0.35, group="salute"))
    add(Cue(fr(W["fill"]), "sail_fill", "sails crack full of wind", lambda: (G.whoosh(0.9, rng(744), 0.15, 200, 1400, 1.0, 0.3, 0.2) + st(G.flag_flutter(0.9, rng(745)) * 0.6), 0.15), -8, send=0.2))
    add(Cue(fr(W["fill"] + 6), "cheer", "second cheer", lambda: (_cheer(2.5, rng(750)), 0.0), -9, send=0.3))
    # ------------------------------------------------ 8-9: gusts
    add(Cue(fr(W["gust1"]), "gust", "a gust of wind", lambda: (G.breeze(2.2, rng(767), 2.4, 0.9, 1600), 0.6), -7, send=0.1))
    add(Cue(fr(W["leans"]), "lean_creak", "she leans: long creak", hull(1.2, 40, 80), -10, send=0.25))
    add(Cue(fr(W["stands"]), "sway_back", "she rights herself: soft whoosh + creak", hull(0.8, 70, 120, 0.7), -13, send=0.2))
    add(Cue(fr(W["gust2"]), "gust", "the second, bigger gust", lambda: (G.breeze(2.8, rng(850), 3.2, 1.0, 1900), 0.5), -5, send=0.1))
    add(Cue(fr(W["gust2"] + 8), "big_creak", "timbers strain", hull(1.5, 35, 70, 1.0), -7, send=0.3))
    add(Cue(fr(W["water"]), "pour", "water pours in through the open gunports", lambda: (G.water_bed(2.4, rng(869), 1.4, 2.4) + st(G.bubbles(2.4, rng(870), 90, 150, 1200, (0.01, 0.05))), 0.0), -6, send=0.15))
    # ------------------------------------------------ 10: down she goes
    add(Cue(fr(960), "whoa", "the crowd gasps", lambda: (_whoas(rng(960)), 0.0), -8, send=0.3))
    add(Cue(fr(975), "glug", "big glugs and bubbles as she settles", lambda: (G.bubbles(2.6, rng(975), 40, 90, 900, (0.02, 0.08)), 0.0), -9, send=0.2))
    add(Cue(fr(990), "splash", "air bursts up at the surface", lambda: (_splashes(rng(990)), 0.0), -9, send=0.3))
    add(Cue(fr(W["bottom"]), "plop", "one last little bubble", lambda: (G.bubbles(0.4, rng(1021), 6, 500, 1400, (0.01, 0.03)), 0.0), -12, send=0.1))
    # ------------------------------------------------ 11-12: the king at war
    add(Cue(fr(1104), "paper", "a sheet of paper unfolds", lambda: (st(bp(colored(ns(0.35), rng(1104), 0.0), 1500, 7000, 1) * np.exp(-tt(0.35) / 0.12)), 0.0), -14, send=0.05))
    add(Cue(fr(W["approved"] - 4), "quill", "quill ticks the plan", lambda: (G.creak(0.22, rng(1132), 400, 900, G.SMALLMETAL, None, 0.3, 0.2) * 0.5, 0.0), -13, send=0.05))
    add(Cue(fr(W["approved"] + 10), "gulp", "the king gulps", lambda: (G.oof(rng(1146), "ugh", base=110, scale=0.95), 0.0), -12, send=0.05))
    # ------------------------------------------------ 13: the explanation card
    add(Cue(fr(1170), "pop", "the diagram pops up", lambda: (G.clink(rng(1170), 1600, 0.15, 0.6), 0.0), -14, send=0.1))
    add(Cue(fr(W["heaviest"] - 6), "right_whoosh", "the boat swings upright", lambda: (G.whoosh(1.0, rng(1205), 0.5, 250, 1400, 0.9, 0.2, 0.1), 0.5), -12, send=0.15))
    # ------------------------------------------------ 14: the canoe
    add(Cue(fr(W["stand"]), "canoe_creak", "the canoe creaks as he stands", hull(0.5, 120, 240, 0.6), -12, send=0.1))
    add(Cue(fr(W["wobble"]), "whoa", "whoa-whoa-whoa", lambda: (G.whoa(rng(1366), dur=0.6), 0.0), -6, send=0.1))
    add(Cue(fr(W["flips"] + 9), "splash", "flip! into the water", lambda: (G.splash_big(rng(1387)), 0.0), -4, send=0.2))
    add(Cue(fr(W["flips"] + 20), "bubbles", "bubbles", lambda: (G.bubbles(0.8, rng(1398), 30, 300, 1800, (0.01, 0.04)), 0.0), -14, send=0.1))
    # ------------------------------------------------ 16-17: the inquiry
    add(Cue(fr(1440), "murmur", "officials muttering at the inquiry", lambda: (_murmur(4.5, rng(1440), 6), 0.0), -16, lpf=2800, send=0.3))
    add(Cue(fr(W["inquiry"]), "gavel", "gavel bang", lambda: (G.hammer_hit(rng(1448), 0.7), 0.0), -7, send=0.25))
    add(Cue(fr(W["kingApproved"] - 4), "pop", "thought bubble pops up", lambda: (G.clink(rng(1474), 1300, 0.18, 0.5), 0.0), -12, send=0.1))
    add(Cue(fr(W["only"] - 6), "heaven", "a soft heavenly shimmer", lambda: (_shimmer(rng(1544)), 0.0), -10, send=0.4))
    add(Cue(fr(W["nobody"]), "gavel", "gavel bang", lambda: (G.hammer_hit(rng(1588), 0.7), 0.0), -7, send=0.25))
    add(Cue(fr(W["promoted"]), "cheer", "promotions all round: cheers and applause", lambda: (_cheer(2.0, rng(1662)), 0.0), -8, send=0.3))
    for k in range(3):
        add(Cue(fr(W["promoted"] + 2 + 3 * k), "medal", "medals clink", (lambda r=rr(): (G.clink(r, r.uniform(2400, 3200), 0.2), 0.0)), -12, p=-0.4 + 0.4 * k, send=0.1, group="medal"))
    # ------------------------------------------------ 18: raised in 1961
    add(Cue(fr(1690), "murmur", "crowd waiting on the quay", lambda: (_murmur(2.0, rng(1690), 10), 0.0), -15, lpf=3200, send=0.3))
    add(Cue(fr(W["pulled"]), "rise", "the hull breaks the surface: water cascades off", lambda: (G.water_bed(2.6, rng(1738), 1.5, 2.6) + _splashes(rng(1739))[:, :ns(2.6)], 0.0), -5, send=0.25))
    add(Cue(fr(W["pulled"] + 30), "hull_creak", "old timbers creak", hull(1.2, 40, 80), -11, send=0.3))
    add(Cue(fr(1770), "cheer", "the crowd cheers", lambda: (_cheer(2.8, rng(1770)), 0.0), -9, send=0.3))
    # ------------------------------------------------ 19: tourists
    add(Cue(fr(1815), "murmur", "tourists chatting", lambda: (_murmur(4.2, rng(1815), 14), 0.0), -13, lpf=3400, send=0.3))
    for k in range(7):
        add(Cue(fr(1826 + 9 * k), "camera_click", "tourists' camera clicks", (lambda r=rr(): (G.clink(r, r.uniform(3500, 4500), 0.05, 1.2), 0.0)), -14, p=-0.6 + 0.2 * k, send=0.05, group="clicks"))
    add(Cue(fr(W["million"]), "cheer", "the crowd cheers", lambda: (_cheer(2.0, rng(1837)), 0.0), -10, send=0.3))
    add(Cue(fr(1856), "crane_whoosh", "camera cranes up and out", lambda: (G.whoosh(2.2, rng(1856), 1.2, 250, 1800, 1.0, 0.6, 0.15), 1.2), -12, send=0.2))
    return C


def _whistle(r, blasts=1):
    """boatswain-style whistle: bright pitched blasts"""
    out = np.zeros(ns(0.45 * blasts + 0.2))
    for k in range(blasts):
        n = ns(0.3)
        t = np.arange(n) / SR
        f = 2350 + 120 * np.sin(2 * np.pi * 28 * t)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.01) * np.minimum(1, (0.3 - t) / 0.04)
        y += 0.15 * bp(r.standard_normal(n), 2000, 5000, 1)
        i = ns(0.38 * k)
        out[i:i + n] += y
    return out


def _stampede(r):
    """a burst of ~30 boots on wooden planks, spread over 0.6 s"""
    out = np.zeros((2, ns(0.8)))
    for k in range(30):
        b = G.boot(r, r.uniform(0.6, 1.1)) * r.uniform(0.3, 1.0)
        place(out, pan(b, r.uniform(-0.8, 0.8)), r.uniform(0, 0.55))
    return out


def _cannon(r, g=1.0):
    """a black-powder salute: sharp crack + low boom + hollow tail"""
    dur = 2.2
    n = ns(dur)
    t = tt(dur)
    crack = hp(r.standard_normal(n), 800, 1) * np.exp(-t / 0.012)
    boom = lp(r.standard_normal(n), 140, 2) * np.exp(-t / 0.35) * 6
    sub = np.sin(2 * np.pi * (48 - 10 * t) * t) * np.exp(-t / 0.25) * 0.9
    tail = lp(colored(n, r, 1.0), 600, 1) * np.exp(-t / 0.7) * 0.4
    return widen((crack * 0.8 + boom + sub + tail) * g, r, 14, 0.8)


def _shimmer(r):
    dur = 1.6
    n = ns(dur)
    t = tt(dur)
    y = np.zeros(n)
    for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        y += np.sin(2 * np.pi * f * t + r.uniform(0, 6.28)) * np.exp(-((t - 0.25 - 0.12 * k) / 0.5) ** 2) * (1 + 0.3 * np.sin(2 * np.pi * 6 * t))
    return widen(y * 0.4, r, 12, 1.0)


# ================================================================ helpers for composite cues
def _cut(gen, dur, fin, fout):
    def g():
        x, a = gen()
        return fades(x, fin, fout), a
    return g


def _env(gen, dur, fin, fout):
    return _cut(gen, dur, fin, fout)


def _golden(dur, r):
    n = ns(dur)
    x = G.breeze(dur, r, 0.7, 0.1, 650)
    x += st(lp(bp(colored(n, r, 0.8), 150, 1400, 1), 1200) * 0.35)
    x += pan(G.bird_chirps(dur, r, 0.35, "blackbird") * 0.06, -0.5)
    x += pan(G.bird_chirps(dur, r, 0.25, "blackbird") * 0.04, 0.6)
    x += widen(G.crickets(dur, r, 3) * 0.008, r, 9, 1.0)
    return x


def _flash(r):
    dur = 0.75
    y = G.whoosh(dur, r, 0.33, 500, 4200, 0.9, 0.09, 0.4)
    t = tt(dur)
    boom = np.where(t > 0.33, np.exp(-(t - 0.33) / 0.12) * np.sin(2 * np.pi * 62 * (t - 0.33)), 0) * 0.8
    return widen(y + boom, r, 12, 0.9), 0.33


def _murmur(dur, r, voices, early=False):
    n = ns(dur)
    out = np.zeros((2, n))
    for v in range(voices):
        kind = r.uniform()
        base, scale = ((r.uniform(95, 140), r.uniform(0.95, 1.05)) if kind < 0.45 else
                       (r.uniform(175, 235), r.uniform(1.12, 1.2)) if kind < 0.85 else (r.uniform(260, 330), r.uniform(1.25, 1.35)))
        y = G.babble(dur, r, base, scale, r.uniform(3.6, 4.8), r.uniform(0.55, 0.8), fmax=3400)
        y = lp(y, r.uniform(2200, 3600), 1) * r.uniform(0.3, 1.0)
        out += pan(y, r.uniform(-0.85, 0.85))
    if early:
        for k in range(4):
            h = G.hurrah(r, r.uniform(110, 230), r.uniform(1.0, 1.18))
            place(out, pan(lp(h, 3000, 1) * 0.5, r.uniform(-0.8, 0.8)), r.uniform(0.2, 1.6))
    return fades(out, 0.25, 0.8)


def _cheer(dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for v in range(26):
        kid = v % 6 == 5
        base = r.uniform(270, 340) if kid else (r.uniform(105, 160) if v % 2 else r.uniform(180, 250))
        scale = 1.3 if kid else (1.0 if v % 2 else 1.15)
        for rep in range(1 + int(r.uniform() < 0.4)):
            h = G.hurrah(r, base * r.uniform(0.97, 1.05), scale, kid)
            tm = r.uniform(0.25, 1.1) + rep * r.uniform(0.75, 1.0)
            place(out, pan(lp(h, 4000, 1) * r.uniform(0.35, 1.0), r.uniform(-0.9, 0.9)), tm)
    env = np.interp(t, [0, 0.4, 1.0, 1.9, 3.4], [0.0, 0.5, 1.0, 0.75, 0.0])
    out += G.applause(dur, r, 40, env) * 0.9
    return fades(out, 0.05, 0.5)


def _bounces(r):
    y = np.zeros(ns(0.6))
    for k, (tm, a) in enumerate([(0.0, 1.0), (0.11, 0.45), (0.19, 0.25), (0.24, 0.12)]):
        c = G.clink(r, r.uniform(2600, 3400), 0.12) * a
        y[ns(tm): ns(tm) + len(c)] += c[: len(y) - ns(tm)]
    return y


def _scuffle(r):
    y = np.zeros((2, ns(0.6)))
    for k in range(18):
        s = G.stroll_step(r, r.uniform(0.6, 1.2)) * r.uniform(0.3, 1.0)
        place(y, pan(s, r.uniform(-0.6, 0.6)), r.uniform(0, 0.3))
    return y


def _whoas(r):
    out = np.zeros((2, ns(0.75)))
    for v in range(9):
        w = G.whoa(r, dur=r.uniform(0.35, 0.5))
        place(out, pan(w * r.uniform(0.4, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0.0, 0.18))
    return out


def _splashes(r):
    out = np.zeros((2, ns(2.8)))
    for k, (p, g, dt) in enumerate([(0.0, 1.0, 0.0), (-0.55, 0.75, 0.025), (0.5, 0.7, 0.04), (-0.3, 0.55, 0.06), (0.35, 0.5, 0.075), (0.75, 0.35, 0.09)]):
        s = G.splash_big(r)
        if k:
            s = lp(s, 9000, 1)
        place(out, pan(s * g, p), dt)
    return out


def _oofs(r):
    out = np.zeros((2, ns(0.9)))
    kinds = ["oof", "oof", "ugh", "oh", "oof", "ow", "ugh", "oof", "oh", "oof", "ugh", "ow"]
    for v, k in enumerate(kinds):
        o = G.oof(r, k)
        tm = abs(r.normal(0.06, 0.08)) + (0.0 if v < 5 else 0.1)
        place(out, pan(o * r.uniform(0.45, 1.0), r.uniform(-0.85, 0.85)), min(tm, 0.45))
    return out


def _groans(r, parts):
    out = np.zeros((2, ns(0.9)))
    for tm, kd, g in parts:
        o = G.oof(r, kd, base=r.uniform(90, 125), scale=r.uniform(0.95, 1.05))
        place(out, pan(o * g, r.uniform(-0.6, 0.6)), tm)
    return out


def _debris(r):
    out = np.zeros((2, ns(1.2)))
    for k in range(7):
        knock = modal(0.3, [(r.uniform(180, 320), 1.0, 0.04), (r.uniform(450, 900), 0.6, 0.02), (r.uniform(1200, 2400), 0.3, 0.01)], r)
        sp = G.bubbles(0.3, r, 120, 400, 2200, (0.005, 0.02), np.exp(-tt(0.3) / 0.08)) * 0.5
        place(out, pan((knock + sp) * r.uniform(0.3, 1.0), r.uniform(-0.8, 0.8)), r.uniform(0, 0.8))
    return out


# ================================================================ render
def render(v_ref, on_event=None):
    """v_ref = integrated loudness of the voice stem (stereo). Returns (stereo stem, cue list with measured levels).
    on_event(cue, x, t0) is called with every placed (dry) event, for analysis."""
    C = cues()
    out = np.zeros((2, N))
    send = np.zeros(N)
    for c in C:
        x, anchor = c.gen()
        x = np.asarray(x, float)
        x = pan(x, c.p) if x.ndim == 1 else x
        if c.cut is not None:
            k = ns(c.cut - (c.t - anchor))
            if 0 < k < x.shape[1]:
                x = fades(x[:, :k], 0.0, 0.02)
        tgt = v_ref + c.applied
        cur = momentary_max(x) if c.kind == "event" else integrated(x)
        if np.isfinite(cur):
            x = x * dbg(tgt - cur)
        if c.lpf:
            x = lp(x, c.lpf, 1)
        c.measured = momentary_max(x) - v_ref if c.kind == "event" else integrated(x) - v_ref
        t0 = c.t - anchor
        place(out, x, t0)
        if on_event:
            on_event(c, x, t0)
        if c.send > 0:
            G._place_mono(send, c.send * x.mean(0), t0)
    valley = make_ir(1.1, 77, pre=0.01, hf=1.6, early=[(0.09, 0.45, -0.5), (0.14, 0.3, 0.6), (0.23, 0.2, -0.2)])
    out += 0.55 * convolve_st(send, valley)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
