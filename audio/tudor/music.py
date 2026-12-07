# Original score for "The Man Who Sold Winter" (Frederic Tudor and the ice trade, 1806-1833), composed and synthesized
# here: our own 8-bar shanty-like tune in G major at 112 bpm for horn, fife, pluck, tuba and snare. Following the
# picture: a sly pluck question over the hook | the tune on soft horn for Boston and the plan | a musicbox winter at the
# pond | a lazy hot pad in the tropics | the band loading the Favorite, swelling as she sails | a stab and a laugh for
# "no joke" | the tune drooping at sea, coins falling, a low chord for prison | a quick march for the chase | a sour
# squelch for the fruit | a bright fist and a deflating slide for luckily/unluckily | vibes and pluck under the cards, a
# working ostinato in the hold | the full tune at sea for the Tuscany, the band in Calcutta, a crown on "Ice King" | a
# hush for the newspaper and a two-note button on "no joke".
import os
import sys
import importlib.util
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)
from dsp import ns  # noqa: E402
import instruments as I  # noqa: E402
import timeline as T  # noqa: E402

_spec = importlib.util.spec_from_file_location("music_base", os.path.join(os.path.dirname(HERE), "music.py"))
M = importlib.util.module_from_spec(_spec)
# the shared score module builds the Vasa section map at import; let it read any word key (unused here)
import types, collections  # noqa: E401,E402
sys.modules["timeline"] = types.SimpleNamespace(**{k: v for k, v in vars(T).items() if not k.startswith("__")}, )
sys.modules["timeline"].W = collections.defaultdict(int, T.W)
try:
    _spec.loader.exec_module(M)
finally:
    sys.modules["timeline"] = T
M.Q = Q = 60 / 112          # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0})
M.CH.update({
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "D": dict(oom=(38, 45), pah=[54, 57, 62], hi=[62, 66, 69]),
    "Em": dict(oom=(40, 47), pah=[55, 59, 64], hi=[59, 64, 67]),
    "Am": dict(oom=(45, 40), pah=[57, 60, 64], hi=[60, 64, 69]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi), G major: a rolling shanty with a lift to the high E in bar 2,
# a half cadence on D in bar 4, up to the high G in bar 6, home in bar 8
THEME = [
    (1, 0, 1, 67), (1, 1, .5, 71), (1, 1.5, .5, 74), (1, 2, 1.5, 74), (1, 3.5, .5, 72),
    (2, 0, 1, 71), (2, 1, 1, 76), (2, 2, 1, 74), (2, 3, 1, 71),
    (3, 0, 1, 72), (3, 1, .5, 76), (3, 1.5, .5, 74), (3, 2, 1, 72), (3, 3, 1, 69),
    (4, 0, 1, 71), (4, 1, 1, 69), (4, 2, 2, 66),
    (5, 0, 1, 67), (5, 1, .5, 71), (5, 1.5, .5, 74), (5, 2, 1.5, 79), (5, 3.5, .5, 78),
    (6, 0, 1, 76), (6, 1, 1, 79), (6, 2, 1, 78), (6, 3, 1, 74),
    (7, 0, 1, 72), (7, 1, .5, 71), (7, 1.5, .5, 69), (7, 2, 1, 71), (7, 3, 1, 66),
    (8, 0, 2, 67), (8, 2, 1, 62), (8, 3, 1, 67),
]
CHB = {1: ["G"] * 4, 2: ["Em", "Em", "G", "G"], 3: ["C", "C", "D", "D"], 4: ["G", "G", "D", "D"],
       5: ["G"] * 4, 6: ["C", "C", "G", "G"], 7: ["Am", "Am", "D", "D"], 8: ["G"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("boston", T.FLASH, S(2)[1]), ("pond", *S(3)), ("tropic", *S(4)), ("loading", *S(5)),
    ("joke", S(6)[0], S(7)[1]), ("sea", S(8)[0], S(10)[1]), ("chase", S(11)[0], S(12)[1]), ("luck", S(13)[0], S(14)[1]),
    ("explain", S(15)[0], S(18)[1]), ("voyage", S(19)[0], S(21)[1]), ("calcutta", *S(22)), ("ending", S(23)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"G": [43, 55, 59, 62], "C": [48, 55, 60, 64], "D": [50, 54, 57, 62], "Em": [40, 52, 55, 59], "Am": [45, 57, 60, 64], "D7": [50, 54, 57, 60]}


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        ev.append((t0 + ((bars.index(b)) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose))
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def horn(b, notes, vel=0.5, tr=0, p=0.05, kind="horn"):
    for (t, d, m) in notes:
        b.add("horn", I.brass(F(m + tr), d * 0.85, vel * R.uniform(0.94, 1.04), _r(), kind, scoop=-14), t, p)


def plucks(b, notes, vel=0.42, p=0.15, tr=0):
    for (t, d, m) in notes:
        b.add("pluck", I.pluck(F(m + tr), vel, _r(), dur=max(0.5, d + 0.3)), t, p)


def ostinato(b, t0, t1, pat, vel=0.3, step=None, p=0.25):
    step = step or Q / 2
    for k in range(int((t1 - t0) / step)):
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel, _r(), dur=0.3), t0 + k * step, p * np.sin(k * 0.9))


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in FC[ch]], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=41, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(79, 83, 86, 91), vel=0.4, p=0.2):
    for k, m in enumerate(notes):
        b.add("glock", I.glock(F(m), vel, _r()), t + 0.07 * k, p)


def band(b, t0, t1, vel=0.5, pah=0.36, sn="light", snv=0.4, bars=ALL, every=True):
    """oom-pah (tuba + after-beat horns) and snare under the theme's chords from t0 until t1"""
    k = 0
    while t0 + (k + 1) * 4 * Q <= t1 + 0.02:
        bar = bars[k % len(bars)]
        oompah(b, t0 + k * 4 * Q, CHB[bar], vel, every, pah)
        if sn:
            snare_bar(b, t0 + k * 4 * Q, sn, snv)
        k += 1
    return t0 + k * 4 * Q


def stab(b, t, notes, vel=0.4, fall=0.0, scoop=-6):
    for mm in notes:
        b.add("stab", I.brass(F(mm), 0.45 if not fall else 0.6, vel, _r(), "stab", scoop=scoop, fall=fall), t, 0.0)


def build():
    b = Band()
    for name, send in [("horn", 0.2), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3)]:
        b.track(name, send)
    w = lambda k: fr(W[k])
    beat = lambda t: np.ceil((t - 1e-6) / Q) * Q

    # ============ HOOK: a sly pluck question, the tune's first bar, a roll into the flash
    e0 = T.FLASH - 0.05
    pads(b, 0.05, ["G", "Em"], e0 / 2, 0.2, 0.5)
    plucks(b, before(theme(0.1, [1, 2]), e0 - 0.3), 0.34)
    sparkle(b, w("frozen") - 0.05, (86, 90, 93), 0.24)
    stab(b, w("tropics") - 0.04, [43, 55, 62, 69], 0.3)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.32, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((0.0, "hook: the tune's first bars on pluck over soft pads, glock on 'frozen', a stab on 'tropics', a roll into the flash"))

    # ============ BOSTON: the tune on soft horn, glock for the plan
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.08
    pads(b, t1, ["G", "C", "G", "D"], (e1 - t1) / 4, 0.24, 0.6)
    horn(b, before(theme(t1, [1, 2], stretch=1.1), e1), 0.38, -12, 0.05, "soft")
    sparkle(b, w("plan") - 0.05, (79, 83, 86, 91), 0.32)
    cut(b, e1 + 0.04)
    b.cues.append((t1, "boston: the tune on soft horn over pads, glock on 'plan'"))

    # ============ POND: musicbox winter
    t2 = S(3)[0] + 0.05
    melody(b, "musicbox", before(theme(t2, [5]), S(3)[1] - 0.1), 0.26, 12, "musicbox", 0.1)
    pads(b, t2, ["Em", "C"], (S(3)[1] - t2) / 2, 0.2, 0.4)
    cut(b, S(3)[1] - 0.04)
    b.cues.append((t2, "pond: bar 5 on musicbox, an octave up, over cool pads"))

    # ============ TROPIC: a lazy hot pad and a slow tuba
    t3 = S(4)[0] + 0.05
    pads(b, t3, ["C", "D"], (S(4)[1] - t3) / 2, 0.24, 0.3)
    for k in range(int((S(4)[1] - t3) / (2 * Q))):
        b.add("tuba", I.brass(F([43, 45][k % 2]), 0.6, 0.24, _r(), "tuba", scoop=-30), t3 + k * 2 * Q, -0.1)
    cut(b, S(4)[1] - 0.04)
    b.cues.append((t3, "tropic: a lazy pad and a slow sagging tuba"))

    # ============ LOADING: the band, swelling as she sails
    t4 = beat(S(5)[0])
    e4 = S(5)[1] - 0.08
    band(b, t4, e4, 0.4, 0.3, "light", 0.3, [1, 2, 3, 4])
    melody(b, "fife", before(theme(t4, [1, 2, 3, 4]), e4), 0.34, 0, "fife", 0.1)
    horn(b, before(theme(beat(w("sends")), [5]), e4), 0.42, -12)
    sparkle(b, w("favorite") - 0.04, (83, 86, 91), 0.3)
    roll(b, e4 - 0.6, e4, 0.1, 0.36)
    cut(b, e4 + 0.04)
    b.cues.append((t4, "loading: the band with fife, horn joining on 'sends', glock on 'Favorite', a roll out"))

    # ============ JOKE: a hush under the paper, a stab on "no joke", the band laughing
    t5 = S(6)[0] + 0.05
    tn = w("no") - 0.06
    pads(b, t5, ["G"], tn - t5, 0.18, 0.4)
    cut(b, tn)
    stab(b, tn + 0.02, [43, 55, 59, 62, 67], 0.42)
    b.add("cymbal", I.cymbal(0.18, _r()), tn + 0.02)
    k = 0
    while w("joke") + 0.3 + k * Q / 2 < S(7)[1] - 0.1:
        b.add("horn", I.brass(F([74, 71][k % 2]), Q * 0.4, 0.3, _r(), "stab", scoop=-10), w("joke") + 0.3 + k * Q / 2, 0.1)
        k += 1
    cut(b, S(7)[1] - 0.04)
    b.cues.append((t5, "joke: a held pad under the paper, a stab and cymbal on 'no', laughing horn hiccups"))

    # ============ SEA / LOSS / PRISON: the tune drooping, coins, a low chord
    t6 = S(8)[0] + 0.1
    tm = w("much") - 0.1
    melody(b, "vibes", before(theme(t6, [1, 2], stretch=1.2), tm), 0.26, 0, "vibes")
    pads(b, t6, ["G", "Em"], (tm - t6) / 2, 0.22, 0.6)
    pads(b, tm, ["Am", "Em", "C", "D"], (S(9)[1] - tm) / 4, 0.22, 0.5)
    k = 0
    for m in [71, 69, 67, 66, 64, 62]:
        b.add("pluck", I.pluck(F(m), 0.3, _r(), dur=0.5), tm + 0.1 + k * Q * 0.75, 0.0); k += 1
    sparkle(b, w("four") - 0.05, (91, 86, 83, 79), 0.3)
    tp = w("prison") - 0.08
    cut(b, tp)
    stab(b, tp, [28, 40, 47, 52], 0.42, fall=1.0)
    drum(b, tp + 0.02, 40, 0.55)
    cut(b, S(10)[1] - 0.04)
    b.cues.append((t6, "sea: the tune slow on vibes, drooping into a falling pluck line, glock falling on 'four', a low chord and drum on 'prison'"))

    # ============ CHASE + FRUIT: a quick march, then a sour stop
    t7 = beat(S(11)[0])
    trt = w("nearly") - 0.08
    band(b, t7, S(11)[1], 0.42, 0.32, "march", 0.36, [5, 6, 7, 8])
    melody(b, "fife", before(theme(t7, [5, 6, 7, 8]), S(11)[1] - 0.1), 0.36, 0, "fife", 0.1)
    pads(b, S(12)[0], ["G", "C"], trt - S(12)[0], 0.2, 0.4)
    plucks(b, before(theme(S(12)[0] + 0.1, [1]), trt), 0.3)
    cut(b, trt)
    stab(b, trt + 0.02, [43, 49, 55, 61], 0.36, fall=2.5)
    cut(b, S(12)[1] - 0.04)
    b.cues.append((t7, "chase: a quick march with fife for the sheriffs, a pluck for the fruit, a sour falling stab on 'nearly'"))

    # ============ LUCK: a bright fist, then a deflating slide
    t8 = S(13)[0] + 0.05
    tu = w("unluckily") - 0.1
    horn(b, before([(w("never") - 0.05, Q, 67), (w("never") - 0.05 + Q, Q, 71), (w("give") - 0.05, 2 * Q, 74)], tu), 0.42)
    sparkle(b, w("up") - 0.03, (86, 91, 95), 0.3)
    pads(b, t8, ["G", "D"], (tu - t8) / 2, 0.22, 0.4)
    cut(b, tu)
    for k, m in enumerate([74, 72, 71, 69, 67, 66]):
        b.add("pluck", I.pluck(F(m), 0.28, _r(), dur=0.4), tu + 0.1 + k * Q / 2, 0.0)
    pads(b, tu + 0.1, ["Em", "Am"], (S(14)[1] - tu) / 2, 0.2, 0.5)
    cut(b, S(14)[1] - 0.04)
    b.cues.append((t8, "luck: a proud horn call on 'never learns to give up', glock on 'up', then a deflating pluck run for 'unluckily'"))

    # ============ EXPLAIN: vibes and pluck under the cards, a working ostinato in the hold
    t9 = S(15)[0] + 0.1
    th = S(17)[0]
    melody(b, "vibes", before(theme(t9, [1, 2, 3, 4], stretch=1.15), th - 0.1), 0.24, 0, "vibes")
    pads(b, t9, ["G", "C", "Em", "D"], (th - t9) / 4, 0.2, 0.7)
    sparkle(b, w("sweater") - 0.05, (83, 86, 91), 0.28)
    t10 = beat(th)
    ostinato(b, t10, S(17)[1] - 0.1, [55, 62, 59, 62], 0.22, Q / 2)
    band(b, t10, S(17)[1], 0.3, 0.2, "light", 0.2, [1])
    pads(b, S(18)[0] + 0.05, ["G", "C"], (S(18)[1] - S(18)[0]) / 2, 0.2, 0.6)
    melody(b, "musicbox", before(theme(S(18)[0] + 0.1, [5]), S(18)[1] - 0.1), 0.24, 12, "musicbox", 0.1)
    sparkle(b, w("sweater2") - 0.04, (86, 90, 93, 98), 0.32)
    cut(b, S(18)[1] - 0.04)
    b.cues.append((t9, "explain: the tune slow on vibes under the cards, a working pluck ostinato in the hold, musicbox and glock for 'a sweater for ice'"))

    # ============ VOYAGE: the full tune at sea for the Tuscany, the map, the tons
    t11 = beat(S(19)[0])
    e11 = S(21)[1] - 0.08
    horn(b, before(theme(t11, [5, 6, 7, 8], stretch=1.0), e11), 0.44, -12)
    pads(b, t11, ["G", "C", "Am", "D", "G", "C", "G", "D"], (e11 - t11) / 8, 0.24, 0.4)
    band(b, beat(S(21)[0]), e11, 0.36, 0.26, "light", 0.26, [1, 2])
    sparkle(b, w("tuscany") - 0.05, (79, 83, 86, 91), 0.3)
    sparkle(b, w("miles") - 0.05, (86, 91), 0.26)
    cut(b, e11 + 0.04)
    b.cues.append((t11, "voyage: bars 5-8 on horn over pads, glock on 'Tuscany' and 'miles', a light band under the tons"))

    # ============ CALCUTTA: the band, a crown on "Ice King"
    t12 = beat(S(22)[0])
    e12 = S(22)[1] - 0.08
    tk = w("iceking") - 0.06
    band(b, t12, tk, 0.44, 0.32, "march", 0.36, [1, 2, 3, 4, 5, 6, 7, 8])
    melody(b, "fife", before(theme(t12, [1, 2, 3, 4, 5, 6, 7, 8]), tk - 0.1), 0.38, 0, "fife", 0.1)
    roll(b, tk - 0.6, tk - 0.02, 0.1, 0.42, accent=0.6)
    stab(b, tk, [43, 55, 59, 62, 67], 0.46)
    b.add("cymbal", I.cymbal(0.24, _r()), tk)
    drum(b, tk + 0.01, 43, 0.6)
    sparkle(b, tk + 0.05, (79, 83, 86, 91, 95), 0.36)
    pads(b, tk + 0.1, ["G"], e12 - tk - 0.1, 0.26, 0.1)
    cut(b, e12 + 0.04)
    b.cues.append((t12, "calcutta: the whole tune with the band and fife, a roll into 'Ice King', stab, cymbal, timpani and glock"))

    # ============ ENDING: a hush for the newspaper, the tune's last bar, a two-note button on "joke"
    t13 = S(23)[0] + 0.05
    d = w("joke2")
    pads(b, t13, ["Em"], S(23)[1] - t13, 0.18, 0.3)
    melody(b, "musicbox", before(theme(S(24)[0] + 0.05, [8], stretch=1.2), d - 0.1), 0.26, 12, "musicbox", 0.1)
    pads(b, S(24)[0], ["C", "D"], (d - S(24)[0]) / 2, 0.22, 0.4)
    cut(b, d - 0.05)
    b.add("pluck", I.pluck(F(62), 0.46, _r(), dur=0.3), d + 0.3, 0.0)
    b.add("pluck", I.pluck(F(67), 0.6, _r(), dur=0.9), d + 0.6, 0.0)
    b.add("tuba", I.brass(F(43), 0.35, 0.4, _r(), "tuba", scoop=-16), d + 0.6, -0.1)
    b.add("pad", I.pad([F(43), F(55), F(62), F(71)], max(0.4, T.DUR - d - 0.65), 0.32, _r(), att=0.05), d + 0.6)
    drum(b, d + 0.6, 43, 0.42)
    b.add("cymbal", I.cymbal(0.18, _r()), d + 0.6)
    sparkle(b, d + 0.64, (86, 91, 95), 0.3)
    b.cues.append((t13, "ending: a hush under the paper, bar 8 on musicbox, a two-note button with cymbal after 'no joke'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
