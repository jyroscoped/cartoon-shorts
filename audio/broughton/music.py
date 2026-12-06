# Original score for "Left, Right, Splash" (Broughton Suspension Bridge, 1831), composed and synthesized here: our own
# 8-bar quick march in D major for fife, horn, snare and tuba at 100 bpm, so one beat is exactly one footfall of the
# column (18 frames). Following the picture: the march over the hook | gently on horn over Manchester | the march on the
# road, a proud horn call for the lieutenant | growing onto the bridge, doubled and louder as they whistle and stamp,
# cut dead on "bang" | falling chords for the collapse | soft vibes for the shallow water | vibes and pluck under the
# cards and the swing, climbing with it | a tuba pulse at the bolt, cut on "snapped" | the tune loose and out of step on
# pluck for "break step" | musicbox in the study, silence for the name | a rueful horn and a two-note button on "river".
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
M.Q = Q = 60 / 100          # quarter note (s) = one footfall (18 frames)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0})
M.CH.update({
    "D": dict(oom=(38, 45), pah=[54, 57, 62], hi=[62, 66, 69]),
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "A7": dict(oom=(45, 40), pah=[55, 57, 61], hi=[61, 64, 67]),
    "Bm": dict(oom=(47, 42), pah=[54, 59, 62], hi=[59, 62, 66]),
    "Em": dict(oom=(40, 47), pah=[55, 59, 64], hi=[59, 64, 67]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi), D major: a jaunty dotted quick march, a half cadence on A in bar 4,
# up to the high B in bar 6, home in bar 8
THEME = [
    (1, 0, .75, 69), (1, .75, .25, 74), (1, 1, 1, 78), (1, 2, .75, 78), (1, 2.75, .25, 76), (1, 3, 1, 74),
    (2, 0, .75, 71), (2, .75, .25, 74), (2, 1, 1, 79), (2, 2, 2, 78),
    (3, 0, .75, 76), (3, .75, .25, 78), (3, 1, 1, 79), (3, 2, .5, 76), (3, 2.5, .5, 73), (3, 3, 1, 69),
    (4, 0, .5, 74), (4, .5, .5, 76), (4, 1, 1, 78), (4, 2, 2, 76),
    (5, 0, .75, 69), (5, .75, .25, 74), (5, 1, 1, 78), (5, 2, .75, 81), (5, 2.75, .25, 78), (5, 3, 1, 74),
    (6, 0, .75, 79), (6, .75, .25, 81), (6, 1, 1, 83), (6, 2, 1, 81), (6, 3, 1, 79),
    (7, 0, .5, 78), (7, .5, .5, 74), (7, 1, .5, 76), (7, 1.5, .5, 78), (7, 2, 1, 76), (7, 3, 1, 73),
    (8, 0, 2, 74), (8, 2, 1, 69), (8, 3, 1, 74),
]
CHB = {1: ["D"] * 4, 2: ["G", "G", "D", "D"], 3: ["Em", "Em", "A7", "A7"], 4: ["D", "D", "A7", "A7"],
       5: ["D"] * 4, 6: ["G"] * 4, 7: ["D", "D", "A7", "A7"], 8: ["D"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("town", T.FLASH, S(2)[1]), ("road", S(3)[0], S(4)[1]), ("march", S(5)[0], S(10)[1]),
    ("collapse", S(11)[0], S(11)[1]), ("calm", S(12)[0], S(13)[1]), ("explain", S(14)[0], S(16)[1]), ("bolt", *S(17)),
    ("order", *S(18)), ("owner", *S(19)), ("ending", S(20)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"D": [38, 54, 57, 62], "G": [43, 55, 59, 62], "A7": [45, 55, 57, 61], "Bm": [47, 54, 59, 62], "Em": [40, 52, 55, 59]}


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
    beat = lambda t: np.ceil((t - 1e-6) / Q) * Q                # the next footfall at or after t

    # ============ HOOK: the march already going, a stab on "wreck"
    t0 = 0.0
    e0 = T.FLASH - 0.05
    band(b, t0, e0 + 4 * Q, 0.42, 0.3, "march", 0.34, [1, 2])
    melody(b, "fife", before(theme(t0, [1, 2]), e0 - 0.3), 0.36, 0, "fife", 0.1)
    tw = w("wreck") - 0.04
    stab(b, tw, [38, 50, 54, 57, 62], 0.4)
    b.add("cymbal", I.cymbal(0.2, _r()), tw)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.36, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: the quick march in step with the boots (fife, tuba oom-pah, snare), a stab and cymbal on 'wreck', a roll into the flash"))

    # ============ TOWN: the tune gently on soft horn
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.08
    pads(b, t1, ["D", "G", "D", "A7"], (e1 - t1) / 4, 0.24, 0.6)
    horn(b, before(theme(t1, [1, 2], stretch=1.15), e1), 0.38, -12, 0.05, "soft")
    sparkle(b, w("broughton") - 0.05, (86, 90, 93), 0.28)
    sparkle(b, w("chains") - 0.05, (81, 85, 90), 0.24)
    cut(b, e1 + 0.04)
    b.cues.append((t1, "town: the tune slow on soft horn over pads, glock on 'Broughton' and 'chains'"))

    # ============ ROAD: the march home; a proud horn call for the lieutenant, held on "remember"
    t2 = beat(S(3)[0])
    tl = w("fitzgerald") - 0.7
    band(b, t2, tl + 0.1, 0.4, 0.28, "march", 0.3, [5, 6])
    melody(b, "fife", before(theme(t2, [5, 6]), tl), 0.34, 0, "fife", 0.1)
    cut(b, tl)
    tr = w("remember") - 0.1
    horn(b, before([(tl + 0.05, Q * 0.7, 69), (tl + 0.05 + Q * 0.75, Q * 0.25, 69), (tl + 0.05 + Q, 1.8 * Q, 74)], tr), 0.4)
    pads(b, tr, ["Bm"], S(4)[1] - tr, 0.22, 0.3)
    drum(b, w("name") - 0.05, 38, 0.4)
    sparkle(b, w("name") - 0.03, (78, 81, 86), 0.3)
    cut(b, S(4)[1] - 0.04)
    b.cues.append((t2, "road: bars 5-6 on fife over the march, a horn call for the lieutenant, a held minor pad, timpani and glock on 'name'"))

    # ============ ONTO THE BRIDGE: starts spare, grows, doubled while they stamp; cut dead on "bang"
    t3 = beat(S(5)[0])
    tb = w("bang") - 0.1
    ws = beat(w("whistle") - 0.5)
    band(b, t3, ws + 0.02, 0.36, 0.26, "light", 0.26, [1, 2, 3, 4])
    plucks(b, before(theme(t3, [1, 2, 3, 4]), ws - 0.05), 0.34)
    band(b, ws, tb + 4 * Q, 0.46, 0.34, "march", 0.38, [5, 6, 7, 8])
    melody(b, "fife", before(theme(ws, [5, 6, 7, 8]), tb), 0.4, 0, "fife", 0.1)
    horn(b, before(theme(w("higher") - 0.1, [6]), tb), 0.46, -12)
    roll(b, w("higher") - 0.1, tb - 0.02, 0.1, 0.46)
    b.add("cymbal", I.cymbal(0.2, _r()), w("wonderful") - 0.05)
    cut(b, tb)
    b.cues.append((t3, "bridge: the tune on pluck over a light march, then fife and a full march from 'whistle', horn and a roll on 'higher', cut dead on 'bang'"))

    # ============ COLLAPSE: falling chords after the volley
    t4 = w("one") - 0.15
    stab(b, w("corner") - 0.04, [38, 50, 53, 56, 62], 0.44, fall=2.0)
    drum(b, w("corner") - 0.02, 38, 0.6)
    k = 0
    while t4 + k * Q < S(11)[1] - 0.3:
        b.add("tuba", I.brass(F(50 - k % 6), 0.4, 0.26, _r(), "tuba", scoop=-30), t4 + k * Q, -0.1)
        k += 1
    pads(b, t4, ["Bm", "Em"], (S(11)[1] - t4) / 2, 0.24, 0.4)
    stab(b, w("against") - 0.04, [37, 49, 52, 55], 0.34, fall=3.0)
    cut(b, S(11)[1] - 0.04)
    b.cues.append((t4, "collapse: a sagging stab and timpani on 'corner', a stepping-down tuba under minor pads, another on 'against'"))

    # ============ CALM: shallow water; the hurt
    t5 = S(12)[0] + 0.1
    tu = w("unluckily") - 0.1
    melody(b, "vibes", before(theme(t5, [1, 2], stretch=1.2), tu), 0.28, 0, "vibes")
    pads(b, t5, ["D", "G"], (tu - t5) / 2, 0.22, 0.6)
    sparkle(b, w("nobody") - 0.05, (86, 90, 93, 98), 0.3)
    cut(b, tu)
    pads(b, tu + 0.05, ["Bm", "Em", "A7"], (S(13)[1] - tu) / 3, 0.22, 0.5)
    horn(b, before([(tu + 0.2, 1.5 * Q, 62), (tu + 0.2 + 1.6 * Q, Q, 61), (tu + 0.2 + 2.7 * Q, 2 * Q, 59)], S(13)[1]), 0.26, 0, 0.0, "soft")
    cut(b, S(13)[1] - 0.04)
    b.cues.append((t5, "calm: the tune slow on vibes, glock on 'nobody', then a low soft horn line for the injured"))

    # ============ EXPLAIN: vibes and pluck, climbing with the swing, then the beat back for the boots
    t6 = S(14)[0] + 0.1
    ts = S(15)[0]
    tc = w("timeit") - 0.1
    tk = S(16)[0]
    melody(b, "vibes", before(theme(t6, [1, 2], stretch=1.15), ts - 0.1), 0.24, 0, "vibes")
    pads(b, t6, ["D", "G"], (ts - t6) / 2, 0.2, 0.7)
    pads(b, ts, ["D", "A7"], (tc - ts) / 2, 0.2, 0.6)
    melody(b, "musicbox", before(theme(ts + 0.1, [3], stretch=1.3), tc), 0.24, 12, "musicbox", 0.1)
    k = 0
    scale = [62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85, 86]
    while tc + k * Q / 2 < tk - 0.1:
        b.add("pluck", I.pluck(F(scale[min(k, 14)] - (0 if k % 2 == 0 else 12)), 0.22 + 0.008 * k, _r(), dur=0.3), tc + k * Q / 2, 0.25 * np.sin(k))
        k += 1
    pads(b, tc, ["D", "G", "A7", "D"], (tk - tc) / 4, 0.24, 0.4)
    sparkle(b, w("climbs") - 0.05, (86, 90, 93), 0.3)
    tk2 = beat(tk)
    band(b, tk2, S(16)[1], 0.3, 0.2, "light", 0.2, [1])
    ostinato(b, tk2, S(16)[1] - 0.1, [62, 66, 69, 66], 0.2, Q / 2)
    cut(b, S(16)[1] - 0.04)
    b.cues.append((t6, "explain: the tune slow on vibes, musicbox for the swing, a climbing pluck scale from 'time it', glock on 'climbs', a light beat under the boots card"))

    # ============ BOLT: a tuba pulse, cut on "snapped"; the march swells back to finish it
    t7 = S(17)[0] + 0.05
    tn = w("snapped") - 0.08
    pads(b, t7, ["Bm"], tn - t7, 0.2, 0.2)
    k = 0
    while t7 + k * Q / 2 < tn - 0.05:
        b.add("tuba", I.brass(F(47 if k % 2 == 0 else 46), 0.2, 0.24, _r(), "tuba", scoop=-16), t7 + k * Q / 2, -0.1)
        k += 1
    cut(b, tn)
    ta = beat(w("andthe") - 0.1)
    pads(b, w("weak") - 0.1, ["Em"], max(0.4, ta - w("weak")), 0.2, 0.3)
    band(b, ta, S(17)[1] + 4 * Q, 0.42, 0.3, "march", 0.34, [7])
    roll(b, ta, S(17)[1] - 0.05, 0.1, 0.42)
    stab(b, w("finished") - 0.04, [38, 50, 54, 57, 62], 0.38)
    cut(b, S(17)[1] - 0.04)
    b.cues.append((t7, "bolt: a see-saw tuba pulse over a minor pad, silent on 'snapped', the march and a roll back for 'marching finished it off'"))

    # ============ ORDER: a horn call, then the tune loose and out of step on pluck
    t8 = S(18)[0] + 0.1
    tbk = w("brk") - 0.1
    e8 = S(18)[1] - 0.08
    pads(b, t8, ["D"], tbk - t8, 0.2, 0.3)
    horn(b, before([(t8 + 0.1, Q * 0.75, 69), (t8 + 0.1 + Q * 0.75, Q * 0.25, 69), (t8 + 0.1 + Q, Q, 74)], tbk), 0.34)
    cut(b, tbk)
    drum(b, tbk + 0.05, 38, 0.4)
    loose = [(tbk + 0.3 + Q * (0.62 * k + 0.14 * np.sin(k * 2.7)), 0.3, m) for k, m in enumerate([69, 74, 78, 78, 76, 74, 71, 74])]
    plucks(b, before(loose, e8), 0.36)
    pads(b, tbk + 0.1, ["D", "G"], (e8 - tbk) / 2, 0.2, 0.4)
    cut(b, e8 + 0.04)
    b.cues.append((t8, "order: a horn call, a drum on 'Break step', then the tune wandering out of time on pluck"))

    # ============ OWNER: musicbox pride; silence for the name
    t9 = S(19)[0] + 0.1
    th = w("his") - 0.1
    melody(b, "musicbox", before(theme(t9, [5, 6]), th), 0.28, 12, "musicbox", 0.1)
    pads(b, t9, ["D", "G"], (th - t9) / 2, 0.2, 0.5)
    cut(b, th)
    stab(b, w("too") + 0.12, [35, 47, 50, 54], 0.3, fall=1.5)
    cut(b, S(19)[1] - 0.04)
    b.cues.append((t9, "owner: bars 5-6 on musicbox, silence under 'His name was Fitzgerald', one low chord after 'too'"))

    # ============ ENDING: rueful soft horn, a two-note button on "river"
    ta9 = S(20)[0] + 0.1
    d = w("river2")
    stop = w("stomped") - 0.12
    horn(b, before(theme(ta9, [3, 4], stretch=1.05), stop), 0.3, -12, 0.0, "soft")
    pads(b, ta9, ["Em", "A7"], (stop - ta9) / 2, 0.26, 0.5)
    cut(b, stop)
    roll(b, w("dads") - 0.1, d - 0.05, 0.06, 0.3)
    b.add("pluck", I.pluck(F(69), 0.46, _r(), dur=0.3), d + 0.42, 0.0)
    b.add("pluck", I.pluck(F(74), 0.6, _r(), dur=0.9), d + 0.72, 0.0)
    b.add("tuba", I.brass(F(38), 0.35, 0.4, _r(), "tuba", scoop=-16), d + 0.72, -0.1)
    b.add("pad", I.pad([F(38), F(54), F(62), F(69)], max(0.4, T.DUR - d - 0.75), 0.32, _r(), att=0.05), d + 0.72)
    drum(b, d + 0.72, 38, 0.42)
    b.add("cymbal", I.cymbal(0.18, _r()), d + 0.72)
    sparkle(b, d + 0.76, (86, 90, 93), 0.3)
    b.cues.append((ta9, "ending: bars 3-4 low on soft horn, a drum roll under 'dad's', a two-note button with cymbal after 'river'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
