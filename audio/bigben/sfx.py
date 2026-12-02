# Every sound effect + ambience bed of the Big Ben short ("The Bell That Broke Twice") as a cue list timed to the
# picture (timeline.py), rendered into one stereo SFX stem with the shared rules of audio/sfx.py (events placed
# SFX_DB = -6 dB under their naive level, beds not reduced). The great bell, the quarter bells, the cracked "bong",
# glass, bronze and the foundry are synthesized here (modal partials + noise), no samples.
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


# ================================================================ bells, bronze, glass
# church-bell partial series relative to the strike note: hum, prime, tierce (minor third), quint, nominal, ...
BELL = [(0.5, 0.55, 1.0), (1.0, 0.8, 0.7), (1.19, 0.5, 0.5), (1.5, 0.3, 0.38), (2.0, 0.75, 0.33), (2.52, 0.28, 0.2),
        (2.67, 0.22, 0.18), (3.01, 0.2, 0.14), (4.08, 0.12, 0.09), (5.43, 0.06, 0.06)]


def bell(r, f=165.0, dur=7.0, cracked=0.0, size=1.0, vel=1.0):
    """a bronze bell struck by a hammer. f = strike note, size scales the decay; cracked (0..1) adds a buzzing,
    beating, quickly choked 'clank' on top of the tone (Big Ben's famous flawed bong)"""
    modes = []
    for (k, a, tau) in BELL:
        tau = tau * dur * size * (1 - 0.55 * cracked * min(1.0, k / 2))
        modes.append((f * k * r.uniform(0.998, 1.002), a, tau))
        if cracked:  # split partials beat against each other
            modes.append((f * k * (1 + 0.012 * cracked * r.uniform(0.6, 1.4)), a * 0.6 * cracked, tau * 0.7))
    y = modal(dur, modes, r)
    t = tt(dur)
    # the hammer: a dull iron thunk + a short bright clang
    thunk = lp(r.standard_normal(len(t)), 900, 2) * np.exp(-t / 0.012) * 0.9
    clang = modal(dur, [(f * 6.8, 0.25, 0.05), (f * 9.3, 0.15, 0.03), (f * 12.1, 0.1, 0.02)], r)
    y = y + thunk + clang
    if cracked:
        buzz = bp(r.standard_normal(len(t)), 900, 3800, 1) * np.exp(-t / (0.35 + 0.4 * (1 - cracked)))
        buzz *= 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * f * 0.5 * t))  # rattles at the hum rate
        y = y + buzz * 0.35 * cracked
    y = y * vel / max(1e-9, np.abs(y).max())
    return fades(widen(y, r, 14, 0.5), 0.0005, 0.6)


def quarter(r, f):
    """one of the small quarter bells"""
    return bell(r, f, 3.2, 0.0, 0.75)


def crack_metal(r, big=1.0):
    """bronze cracking: a sharp snap, a gritty tear and a short high inharmonic ring"""
    d = 0.9
    t = tt(d)
    snap = hp(r.standard_normal(len(t)), 1500, 2) * np.exp(-t / 0.006)
    tear = bp(colored(len(t), r, 0.3), 1200, 6000, 1) * np.exp(-t / 0.09) * np.clip(np.sin(2 * np.pi * 37 * t), 0, 1) * 0.6
    ring = modal(d, [(2310, 0.35, 0.18), (3570, 0.25, 0.12), (5130, 0.18, 0.08), (1420, 0.2, 0.25)], r)
    low = lp(r.standard_normal(len(t)), 220, 2) * np.exp(-t / 0.05) * 0.8 * big
    return fades(mx(st(snap + tear + ring + low)), 0.0005, 0.1)


def glass_ting(r, f=1760.0, tau=0.9, vel=1.0):
    t = tt(tau * 3)
    y = modal(tau * 3, [(f, 1.0, tau), (f * 2.32, 0.35, tau * 0.45), (f * 4.25, 0.15, tau * 0.25), (f * 6.63, 0.06, tau * 0.12)], r)
    y += hp(r.standard_normal(len(t)), 4000, 2) * np.exp(-t / 0.002) * 0.3
    return fades(y * vel / max(1e-9, np.abs(y).max()), 0.0003, 0.2)


def glass_crack(r):
    """thin glass cracking: crackle of tiny clicks + a tinkle"""
    y = np.zeros(ns(0.8))
    for k in range(18):
        c = G.clink(r, r.uniform(3000, 7000), r.uniform(0.01, 0.04), 1.6) * r.uniform(0.3, 1.0) * np.exp(-k / 8)
        i = int(ns(0.012 * k + r.uniform(0, 0.01)))
        y[i:i + len(c)] += c[: len(y) - i]
    return fades(mx(y, glass_ting(r, 2650, 0.3, 0.3)), 0.0005, 0.1)


def furnace(dur, r):
    """the furnace: a low roar with flicker"""
    n = ns(dur)
    x = lp(colored(n, r, 1.2), 300, 2) * 1.2 + bp(colored(n, r, 0.5), 500, 1800, 1) * 0.12
    flick = 1 + 0.25 * lp(r.standard_normal(n), 3, 1) / 0.05
    return widen(x * np.clip(flick, 0.5, 1.6), r, 10, 0.6)


def pour(r, dur=2.2):
    """molten bronze poured into the mould: a thick glug + hiss + spits"""
    hiss = hp(colored(ns(dur), r, 0.2), 2500, 1) * 0.25 * fades(np.ones(ns(dur)), 0.15, 0.6)
    glug = G.bubbles(dur, r, 12, 90, 380, (0.03, 0.08))
    spits = np.zeros(ns(dur))
    for _ in range(14):
        c = G.clink(r, r.uniform(2000, 5000), r.uniform(0.01, 0.03), 1.4) * r.uniform(0.2, 0.7)
        i = int(r.uniform(0, ns(dur) - len(c) - 1))
        spits[i:i + len(c)] += c
    return mx(st(hiss + spits), np.asarray(glug) * 0.9)


def coins(r, k=7):
    out = np.zeros(ns(0.8))
    for i in range(k):
        c = G.clink(r, r.uniform(2800, 4600), r.uniform(0.08, 0.2), 1.0) * r.uniform(0.4, 1.0)
        j = ns(0.05 * i + r.uniform(0, 0.03))
        out[j:j + len(c)] += c[: len(out) - j]
    return out


def splat(r):
    """wet plaster slapped on and smoothed"""
    d = 0.6
    t = tt(d)
    slap = lp(r.standard_normal(len(t)), 1400, 2) * np.exp(-t / 0.03)
    smear = bp(colored(len(t), r, 0.6), 700, 3000, 1) * np.clip((t - 0.08) / 0.05, 0, 1) * np.exp(-(t - 0.08).clip(0) / 0.18) * 0.4
    return fades(slap + smear, 0.001, 0.08)


def grind(r, dur=1.6):
    """the 13-tonne bell turned on its headstock: iron on stone, creaking"""
    x = G.creak(dur, r, 40, 70, G.TIMBER, None, 0.25, 0.08)
    g = lp(bp(colored(ns(dur), r, 0.8), 150, 1200, 1), 900, 1) * 0.5 * fades(np.ones(ns(dur)), 0.2, 0.3)
    return mx(x, st(g))


def shutter(r):
    y = np.zeros(ns(0.15))
    for tm in (0.0, 0.06):
        c = G.clink(r, r.uniform(1800, 2600), 0.03, 1.5)
        y[ns(tm):ns(tm) + len(c)] += c[: len(y) - ns(tm)]
    return y


def westminster_bed(dur, r, crowd=0.0, river=0.5):
    x = G.breeze(dur, r, 0.8, 0.15, 900)
    x += pan(G.bird_chirps(dur, r, 0.35, "sparrow") * 0.06, 0.5)
    x += pan(G.bird_chirps(dur, r, 0.25, "sparrow") * 0.04, -0.6)
    if river:
        x = mx(x, np.asarray(G.water_bed(dur, r, 0.4, 0.5)) * 0.3 * river)
    if crowd:
        x = mx(x, B._murmur(dur, r, 10) * crowd)
    return x


def high_wind(dur, r):
    return G.breeze(dur, r, 1.4, 0.4, 1200)


# ================================================================ cues
def cues():
    C = []
    R = rng(1859)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    fr = T.fr
    W = T.W

    # ------------------------------------------------ beds (not reduced)
    beds = [(0, 130, "amb_tower", "high in the clock tower: wind around the belfry (shot 1)", lambda d, r: high_wind(d, r), -27),
            (126, 368, "amb_westminster", "Westminster by day: breeze, sparrows, the river (shots 2-3)", lambda d, r: westminster_bed(d, r), -29),
            (364, 486, "amb_foundry", "the foundry: furnace roar (shot 4)", lambda d, r: furnace(d, r), -24),
            (482, 1052, "amb_westminster", "Westminster by day (shots 5-11)", lambda d, r: westminster_bed(d, r, 0.0, 0.4), -29),
            (1048, 1368, "amb_golden", "golden evening in the workshop yard (shots 12-14)", lambda d, r: B._golden(d, r), -29),
            (1364, 1756, "amb_belfry", "the belfry by day: wind, a few sparrows (shots 15-17)", lambda d, r: westminster_bed(d, r, 0.0, 0.0), -29),
            (1752, 1892, "amb_tourists", "golden evening, tourists chatting below (shot 18)", lambda d, r: westminster_bed(d, r, 0.6, 0.4), -27),
            (1888, T.TOTAL, "amb_end", "golden evening over London (shot 19)", lambda d, r: B._golden(d, r), -29)]
    for (a, b, name, desc, gen, lvl) in beds:
        d = fr(b) - fr(a)
        add(Cue(fr(a), name, desc, B._cut((lambda d=d, g=gen, r=rr(): (g(d, r), 0.0)), d, 0.3, 0.4), lvl, "bed", send=0.0, group=name))

    # ------------------------------------------------ cuts, crossfades, flash
    add(Cue(T.FLASH, "flash", "white flash out of the hook: whoosh + low boom", lambda: B._flash(rng(5)), -8, send=0.2))
    for f in T.CUTS:
        add(Cue(fr(f), "whoosh_cut", "camera cut accent", (lambda r=rr(): (G.whoosh(0.45, r, 0.07, 400, 2400, 0.8, 0.13, 0.2), 0.07)), -16, send=0.1, group="whoosh_cut"))
    for i in T.XFADE:
        add(Cue(fr(T.SHOTS[i][0]), "whoosh_xfade", f"crossfade into shot {i}", (lambda r=rr(): (G.whoosh(0.8, r, 0.32, 300, 1600, 0.9, 0.22, 0.1), 0.32)), -16, send=0.15, group="whoosh_xfade"))

    BIG = 165.0    # the great bell's strike note (E)
    # ------------------------------------------------ 1: hook, the cracked bong today
    add(Cue(fr(W["sound"]), "bong_cracked", "the great bell today: a cracked BONG", lambda: (bell(rng(32), BIG, 7.0, 0.8), 0.0), -4.5, send=0.35))
    add(Cue(fr(W["bell"]), "bong_cracked", "a second cracked BONG", lambda: (bell(rng(60), BIG, 6.0, 0.8), 0.0), -5.5, send=0.35))
    add(Cue(fr(W["broken"]), "pigeons", "pigeons burst off the belfry ledge", lambda: (st(G.flag_flutter(1.0, rng(82))) * 0.8, 0.0), -15, send=0.1))
    # ------------------------------------------------ 2: parliament
    add(Cue(fr(W["parliament"]), "murmur", "members of parliament murmur", lambda: (B._murmur(2.6, rng(180), 8), 0.0), -15, lpf=3000, send=0.25))
    add(Cue(fr(W["giant"] + 4), "hear_hear", "'hear, hear!'", lambda: (mx(G.hurrah(rng(206), 120, 1.0) * 0.8, pan(G.hurrah(rng(207), 140, 1.05), 0.4) * 0.6), 0.0), -11, send=0.2))
    # ------------------------------------------------ 3: the first bell cracks in testing
    add(Cue(fr(W["first"]), "bong", "the first bell rings in testing", lambda: (bell(rng(274), BIG * 1.06, 5.0), 0.0), -5, send=0.3))
    add(Cue(fr(W["cracks"]), "crack", "it cracks", lambda: (crack_metal(rng(288)), 0.0), -4, send=0.25))
    add(Cue(fr(W["cracks"]) + 0.2, "bong_choke", "the ring chokes into a buzz", lambda: (bell(rng(289), BIG * 1.06, 2.0, 1.0, 0.4, 0.6), 0.0), -9, send=0.2))
    add(Cue(fr(W["cracks"] + 8), "gasp", "the testers gasp", lambda: (B._whoas(rng(296)), 0.0), -11, send=0.2))
    # ------------------------------------------------ 4: melt it down, cast another
    add(Cue(fr(W["melt"]), "fwoomp", "the furnace flares", lambda: (mx(G.whoosh(0.9, rng(375), 0.12, 150, 1100, 0.9, 0.35, 0.3)), 0.12), -10, send=0.15))
    add(Cue(fr(W["cast"] - 4), "pour", "molten bronze poured into the mould", lambda: (pour(rng(398)), 0.0), -9, send=0.15))
    add(Cue(fr(W["shiny"]), "ting", "the new bell gleams: a bright ting", lambda: (glass_ting(rng(453), 2637, 0.6, 0.6), 0.0), -14, send=0.25))
    # ------------------------------------------------ 5: hauled up the tower
    add(Cue(fr(492), "chain", "chains and winches haul it up", lambda: (G.chain_groan(2.6, rng(492), 0.3, 0.9), 0.0), -13, send=0.15))
    add(Cue(fr(500), "rope_creak", "ropes strain", lambda: (G.creak(1.6, rng(500), 80, 150, G.TIMBER, None, 0.2, 0.04), 0.0), -15, send=0.15))
    add(Cue(fr(W["haul"] + 14), "heave", "the workmen heave", lambda: (B._groans(rng(502), [(0.0, "oof", 0.9), (0.6, "oof", 0.8), (1.2, "oof", 0.9)]), 0.0), -13, send=0.15))
    # ------------------------------------------------ 6: July 1859, it booms
    add(Cue(fr(W["booms"]), "bong", "the new bell BOOMS out, clean and huge", lambda: (bell(rng(576), BIG, 8.0, 0.0, 1.2), 0.0), -1, send=0.5))
    add(Cue(fr(W["across"]), "pigeons", "pigeons scatter over the city", lambda: (st(G.flag_flutter(1.2, rng(591))) * 0.7, 0.0), -16, send=0.1))
    # ------------------------------------------------ 7: the designer's hammer
    add(Cue(fr(W["designer"] + 6), "hm", "the designer: 'hm!'", lambda: (G.oof(rng(641), "oh", base=115, scale=0.95), 0.0), -13, send=0.1))
    add(Cue(fr(W["hammer"] + 4), "clank", "a huge hammer thunks down", lambda: (G.hammer_hit(rng(659), 1.4), 0.0), -6, send=0.2))
    add(Cue(fr(W["twice"] + 2), "clank", "...twice as heavy", lambda: (G.hammer_hit(rng(676), 1.8), 0.0), -5, send=0.2))
    add(Cue(fr(W["allowed"]), "murmur", "the bell makers object", lambda: (B._murmur(1.4, rng(734), 4), 0.0), -15, lpf=3000, send=0.2))
    # ------------------------------------------------ 8: everyone agrees, magnificent
    add(Cue(fr(W["everyone"]), "applause", "applause", lambda: (B._cheer(2.0, rng(752)), 0.0), -10, send=0.3))
    # ------------------------------------------------ 9: two months later... crack
    add(Cue(fr(W["bong"]), "bong", "BONG", lambda: (bell(rng(830), BIG, 3.0, 0.0, 1.0), 0.0), -2, send=0.4))
    add(Cue(fr(W["crack"]), "crack", "CRACK", lambda: (crack_metal(rng(841), 1.4), 0.0), -2, send=0.3))
    add(Cue(fr(W["crack"]) + 0.15, "bong_choke", "the ring turns into a buzz", lambda: (bell(rng(842), BIG, 2.5, 1.0, 0.5, 0.7), 0.0), -8, send=0.3))
    add(Cue(fr(W["broken2"]), "gasp", "the crowd gasps", lambda: (B._whoas(rng(880)), 0.0), -10, send=0.3))
    # ------------------------------------------------ 10: nobody wants to pay
    add(Cue(fr(W["pay"] - 4), "coins", "coins clatter on the desk", lambda: (coins(rng(936)), 0.0), -12, send=0.1))
    add(Cue(fr(W["third"]), "hmph", "the treasurer: 'hmph'", lambda: (G.oof(rng(952), "oof", base=105, scale=0.95), 0.0), -12, send=0.1))
    # ------------------------------------------------ 11: plaster it up
    add(Cue(fr(W["keep"]), "splat", "plaster slapped over the crack", lambda: (splat(rng(1023)), 0.0), -10, send=0.15))
    add(Cue(fr(W["keep"] + 12), "splat", "smoothed down", lambda: (splat(rng(1035)) * 0.7, 0.0), -14, send=0.15))
    # ------------------------------------------------ 12: why bronze cracks
    add(Cue(fr(1060), "pop", "the card pops up", lambda: (G.clink(rng(1060), 1500, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["brittle"]), "tick", "a brittle tick", lambda: (glass_ting(rng(1120), 3300, 0.12, 0.6), 0.0), -15, send=0.1))
    # ------------------------------------------------ 13: the glass
    add(Cue(fr(W["tap"] + 3), "glass_tap", "a gentle tap: the glass rings", lambda: (glass_ting(rng(1195), 1760, 0.5, 0.7), 0.0), -10, send=0.2))
    add(Cue(fr(W["sings"]), "glass_sing", "the glass sings", lambda: (glass_ting(rng(1218), 1760, 1.4, 0.9), 0.0), -10, send=0.25))
    add(Cue(fr(W["whack"] + 2), "glass_whack", "a whack", lambda: (mx(G.clink(rng(1235), 1900, 0.2, 1.5), glass_ting(rng(1236), 1760, 0.3, 0.8)), 0.0), -7, send=0.2))
    add(Cue(fr(W["cracks2"]), "glass_crack", "the glass cracks", lambda: (glass_crack(rng(1251)), 0.0), -7, send=0.2))
    # ------------------------------------------------ 14: heavier hammer, bigger bong, bigger crack
    add(Cue(fr(W["hammer2"]), "pop", "the hammer card", lambda: (G.clink(rng(1282), 1300, 0.15, 0.6), 0.0), -15, send=0.1))
    add(Cue(fr(W["bong2"]), "bong", "a bigger bong", lambda: (bell(rng(1315), BIG, 4.0, 0.0, 1.0), 0.0), -6, send=0.35))
    add(Cue(fr(W["crack2"]), "crack", "a bigger crack", lambda: (crack_metal(rng(1352), 1.2), 0.0), -6, send=0.25))
    # ------------------------------------------------ 15: three years of quarter bells only
    for w, f in [("hours", 392.0), ("rung", 329.6), ("bell4", 261.6)]:
        add(Cue(fr(W[w]), "quarter", "a quarter bell rings", (lambda r=rr(), f=f: (quarter(r, f), 0.0)), -9, send=0.35, group="quarter"))
    add(Cue(fr(W["disgrace"]), "tut", "the public tut-tuts", lambda: (B._murmur(1.6, rng(1495), 5), 0.0), -15, lpf=3000, send=0.2))
    # ------------------------------------------------ 16: turn it, swap the hammer
    add(Cue(fr(W["turn"]), "grind", "the 13-tonne bell is turned on its mount", lambda: (grind(rng(1568)), 0.0), -9, send=0.2))
    add(Cue(fr(W["hits"]), "bong_cracked", "the hammer hits a fresh spot: a cracked but steady bong", lambda: (bell(rng(1606), BIG, 4.0, 0.6), 0.0), -6, send=0.35))
    add(Cue(fr(W["swap"]), "clank", "the old hammer swapped out", lambda: (G.hammer_hit(rng(1640), 1.0), 0.0), -11, send=0.15))
    add(Cue(fr(W["hammer4"] + 4), "bong_cracked", "the lighter hammer: bong", lambda: (bell(rng(1669), BIG, 4.0, 0.6, 1.0, 0.85), 0.0), -6, send=0.35))
    # ------------------------------------------------ 17: it works
    add(Cue(fr(W["works"]), "bong_cracked", "it works: BONG", lambda: (bell(rng(1682), BIG, 6.0, 0.6), 0.0), -4, send=0.4))
    # ------------------------------------------------ 18: today
    add(Cue(fr(1770), "shutter", "a tourist's camera", lambda: (shutter(rng(1770)), 0.0), -15, p=0.4, send=0.05))
    add(Cue(fr(1795), "shutter", "another camera", lambda: (shutter(rng(1795)), 0.0), -16, p=-0.4, send=0.05))
    add(Cue(fr(W["bell6"]), "bong_cracked", "the bell rings over the tourists", lambda: (bell(rng(1801), BIG, 6.0, 0.6, 1.1, 0.7), 0.0), -9, send=0.45))
    # ------------------------------------------------ 19: so that bong is the sound of a broken bell
    add(Cue(fr(W["bong3"]), "bong_cracked", "THE bong", lambda: (bell(rng(1899), BIG, 7.0, 0.7, 1.2), 0.0), -5, send=0.45))
    add(Cue(fr(W["bell7"] - 2), "bong_cracked", "the final bong", lambda: (bell(rng(1996), BIG, 7.0, 0.7, 1.2), 0.0), -3, send=0.45))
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
    # the bell's long outdoor bloom over the rooftops
    city = make_ir(2.4, 77, pre=0.02, hf=1.4, early=[(0.09, 0.45, -0.5), (0.17, 0.3, 0.6), (0.31, 0.25, -0.2)])
    out += 0.5 * convolve_st(send, city)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
