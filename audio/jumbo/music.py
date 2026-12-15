# Original score for "Why 21 Elephants Crossed the Brooklyn Bridge" (jumbo), composed and synthesized here: our own 8-bar
# circus galop in F major for fife, horn, pluck, tuba and snare at 116 bpm. It runs at full tilt over the hook and the
# parade, goes silent for the held breath, sneaks in minor for the dealer, and stops for the last line.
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
M.Q = Q = 60 / 116          # quarter note (s): a circus galop
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0})
M.CH.update({
    "F": dict(oom=(41, 36), pah=[53, 57, 60], hi=[57, 60, 65]),
    "Bb": dict(oom=(46, 41), pah=[53, 58, 62], hi=[58, 62, 65]),
    "C7": dict(oom=(36, 43), pah=[55, 58, 64], hi=[58, 60, 64]),
    "Gm": dict(oom=(43, 38), pah=[55, 58, 62], hi=[58, 62, 67]),
    "Dm": dict(oom=(38, 45), pah=[53, 57, 62], hi=[57, 62, 65]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi), F major: a cheeky galop with a half-step wobble at the front of each
# idea, a half cadence on C in bar 4, up to the high B flat in bar 6, home in bar 8
THEME = [
    (1, 0, .5, 72), (1, .5, .5, 71), (1, 1, .5, 72), (1, 1.5, .5, 74), (1, 2, 1, 77), (1, 3, 1, 72),
    (2, 0, .5, 74), (2, .5, .5, 73), (2, 1, .5, 74), (2, 1.5, .5, 77), (2, 2, 2, 81),
    (3, 0, .5, 79), (3, .5, .5, 78), (3, 1, .5, 79), (3, 1.5, .5, 76), (3, 2, 1, 72), (3, 3, 1, 70),
    (4, 0, .5, 69), (4, .5, .5, 72), (4, 1, 1, 77), (4, 2, 1, 79), (4, 3, 1, 76),
    (5, 0, .5, 72), (5, .5, .5, 71), (5, 1, .5, 72), (5, 1.5, .5, 74), (5, 2, 1, 77), (5, 3, 1, 81),
    (6, 0, .5, 74), (6, .5, .5, 77), (6, 1, 1, 82), (6, 2, .5, 81), (6, 2.5, .5, 79), (6, 3, 1, 74),
    (7, 0, .5, 77), (7, .5, .5, 76), (7, 1, .5, 77), (7, 1.5, .5, 81), (7, 2, .5, 79), (7, 2.5, .5, 76), (7, 3, 1, 72),
    (8, 0, 2, 77), (8, 2, 1, 72), (8, 3, 1, 77),
]
CHB = {1: ["F"] * 4, 2: ["Bb", "Bb", "F", "F"], 3: ["C7"] * 4, 4: ["F", "F", "C7", "C7"],
       5: ["F"] * 4, 6: ["Bb", "Bb", "Gm", "Gm"], 7: ["F", "F", "C7", "C7"], 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("setting", T.FLASH, S(2)[1]), ("panic", S(3)[0], S(4)[1]), ("barnum", S(5)[0], S(6)[1]),
    ("office", *S(7)), ("parade", S(8)[0], S(9)[1]), ("breath", S(10)[0], S(11)[1]), ("cable", S(12)[0], S(12)[1]),
    ("hair", S(13)[0], S(14)[1]), ("hiding", *S(15)), ("dealer", S(16)[0], S(17)[1]), ("roebling", *S(18)),
    ("adding", *S(19)), ("today", *S(20)), ("ending", S(21)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 53, 57, 60], "Bb": [46, 53, 58, 62], "C7": [48, 55, 58, 64], "Gm": [43, 55, 58, 62], "Dm": [38, 53, 57, 62]}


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

    # ============ HOOK: the galop is already running
    e0 = T.FLASH - 0.05
    band(b, 0.0, e0 + 4 * Q, 0.44, 0.32, "march", 0.34, [1, 2])
    melody(b, "fife", before(theme(0.0, [1, 2]), e0 - 0.2), 0.36, 0, "fife", 0.1)
    horn(b, before(theme(0.0, [1, 2]), e0 - 0.2), 0.34, -12)
    b.add("cymbal", I.cymbal(0.2, _r()), w("marched") - 0.04)
    stab(b, w("fall") - 0.04, [41, 53, 56, 59, 62], 0.4)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.36, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((0.0, "hook: the galop at full tilt on fife and horn over oom-pah, cymbal on 'marched', a diminished stab on 'fall', a roll into the flash"))

    # ============ SETTING: the tune broad and proud on horn
    t1, e1 = T.FLASH + 0.05, S(2)[1] - 0.08
    pads(b, t1, ["F", "Bb", "F", "C7"], (e1 - t1) / 4, 0.24, 0.5)
    horn(b, before(theme(t1, [1, 2], stretch=1.15), e1), 0.38, -12, 0.05, "soft")
    sparkle(b, w("longest") - 0.05, (84, 89, 93), 0.28)
    cut(b, e1 + 0.04)
    b.cues.append((t1, "setting: the tune slow on soft horn over pads, glock on 'longest'"))

    # ============ PANIC: plain and low; nothing playful, then almost silence
    t2 = S(3)[0] + 0.1
    tp = w("crowd") - 0.1
    e2 = S(4)[1] - 0.05
    pads(b, t2, ["Dm"], tp - t2, 0.2, 0.5)
    pads(b, tp, ["Gm", "Dm"], (e2 - tp) / 2, 0.2, 0.6)
    horn(b, before([(w("itwasnt") + 0.1, 2 * Q, 57), (w("itwasnt") + 0.1 + 2.1 * Q, 2 * Q, 55)], e2), 0.22, 0, 0.0, "soft")
    cut(b, e2)
    b.cues.append((t2, "panic: low minor pads only, two soft horn notes over the empty stairs"))

    # ============ BARNUM: brushed-off doubt, then the showman's tune on pluck and fife
    t3 = S(5)[0] + 0.05
    t3b = S(6)[0] + 0.05
    pads(b, t3, ["C7"], t3b - t3, 0.2, 0.3)
    e3 = S(6)[1] - 0.06
    tm = w("five") - 0.1
    band(b, t3b, tm, 0.36, 0.26, "light", 0.26, [1, 2])
    plucks(b, before(theme(t3b, [1, 2]), tm - 0.05), 0.36)
    band(b, tm, e3 + 4 * Q, 0.4, 0.28, "march", 0.28, [5, 6])
    melody(b, "fife", before(theme(tm, [5, 6]), e3), 0.34, 0, "fife", 0.1)
    sparkle(b, w("star") - 0.04, (81, 84, 89), 0.3)
    cut(b, e3 + 0.02)
    b.cues.append((t3b, "Barnum: the tune on pluck, then fife and a march from 'five thousand', glock on 'star'"))

    # ============ OFFICE: a stiff tuba, dead stop on "no"; a little fanfare on "yes"
    t4 = S(7)[0] + 0.05
    tn = w("no") - 0.06
    k = 0
    while t4 + k * Q / 2 < tn - 0.1:
        b.add("tuba", I.brass(F(41 if k % 2 == 0 else 36), 0.2, 0.28, _r(), "tuba", scoop=-16), t4 + k * Q / 2, -0.1)
        k += 1
    cut(b, tn)
    stab(b, tn, [36, 48, 51, 54], 0.36, fall=2.0)
    cut(b, w("suddenly") - 0.1)
    roll(b, w("suddenly"), w("yes") - 0.05, 0.06, 0.3)
    stab(b, w("yes") - 0.04, [41, 53, 57, 60, 65], 0.42)
    b.add("cymbal", I.cymbal(0.16, _r()), w("yes") - 0.04)
    cut(b, S(7)[1] - 0.02)
    b.cues.append((t4, "office: a stiff tuba, a falling stab on 'no', silence, a roll and a bright chord on 'yes'"))

    # ============ PARADE: the full band; Jumbo gets the tune in the tuba
    t5 = S(8)[0] + 0.02
    tj = w("andat") - 0.06
    ej = S(9)[1] - 0.05
    band(b, t5, tj + 4 * Q, 0.46, 0.34, "march", 0.36, [1, 2])
    melody(b, "fife", before(theme(t5, [1, 2]), tj - 0.05), 0.4, 0, "fife", 0.1)
    horn(b, before(theme(t5, [1, 2]), tj - 0.05), 0.4, -12)
    b.add("cymbal", I.cymbal(0.18, _r()), t5)
    cut(b, tj)
    for (t, d, m) in before(theme(tj + 0.05, [1], stretch=1.35), w("sixt") - 0.05):
        b.add("tuba", I.brass(F(m - 36), d * 0.85, 0.5, _r(), "tuba", scoop=-26), t, -0.05)
    for key, notes in (("sixt", [41, 48]), ("tons", [39, 46]), ("jumbo", [41, 53, 57, 60, 65])):
        stab(b, w(key) - 0.04, notes, 0.46)
        drum(b, w(key) - 0.02, 41, 0.6)
    cut(b, ej)
    b.cues.append((t5, "parade: the full band, then the tune deep in the tuba for Jumbo, timpani on 'six', 'tons', 'Jumbo'"))

    # ============ BREATH: one held tremble, silence; the tune strolls on as if nothing happened
    t6 = S(10)[0] + 0.1
    tb = w("breath") + 0.15
    roll(b, t6, tb, 0.05, 0.16)
    pads(b, t6, ["Dm"], tb - t6, 0.18, 0.3)
    cut(b, tb)
    t6b = w("thebridge") - 0.05
    e6 = S(11)[1] - 0.05
    plucks(b, before(theme(t6b, [8, 1]), e6), 0.4)
    stab(b, w("flinch") + 0.1, [41, 53, 57, 60], 0.34)
    sparkle(b, w("flinch") + 0.12, (81, 84, 89, 93), 0.34)
    cut(b, e6 + 0.02)
    b.cues.append((t6, "breath: a quiet drum tremble, full silence, then the tune strolling on pluck; a warm chord after 'flinch'"))

    # ============ CABLE: wonder; vibes and a climbing run as the wires appear
    t7, e7 = S(12)[0] + 0.1, S(12)[1] - 0.06
    tb7 = w("bundle") - 0.1
    pads(b, t7, ["F"], tb7 - t7, 0.2, 0.5)
    melody(b, "vibes", before(theme(t7, [1], stretch=1.2), tb7), 0.26, 0, "vibes")
    pads(b, tb7, ["Bb", "C7", "F"], (e7 - tb7) / 3, 0.24, 0.4)
    scale = [60, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84, 86, 88, 89]
    k = 0
    while tb7 + k * Q / 2 < e7 - 0.2:
        b.add("pluck", I.pluck(F(scale[min(k, 17)]), 0.26, _r(), dur=0.35), tb7 + k * Q / 2, 0.3 * np.sin(k))
        k += 1
    sparkle(b, w("steel") - 0.04, (84, 89, 93), 0.3)
    cut(b, e7 + 0.02)
    b.cues.append((t7, "cable: vibes, then a climbing pluck run while the wires appear"))

    # ============ HAIR: tiptoe pluck, dead stop on "snaps"; louder for the ponytail; the tune shared out for the wires
    t8 = S(13)[0] + 0.05
    ts = w("snaps") - 0.06
    ostinato(b, t8, ts - 0.05, [65, 72, 69, 72], 0.28, Q / 2)
    cut(b, ts)
    t8b, te = w("pull2") - 0.05, w("entire") - 0.06
    ostinato(b, t8b, te - 0.05, [53, 60, 57, 60], 0.36, Q / 2)
    roll(b, t8b + 0.4, te - 0.03, 0.06, 0.3)
    cut(b, te)
    stab(b, te, [41, 53, 57, 60, 65], 0.38)
    cut(b, S(13)[1] - 0.04)
    t9, tz = S(14)[0] + 0.1, w("thin") - 0.06
    pads(b, t9, ["F", "Bb", "C7"], (tz - t9) / 3, 0.22, 0.5)
    melody(b, "musicbox", before(theme(t9, [5, 6], stretch=1.1), tz), 0.28, 0, "musicbox", 0.1)
    b.add("tuba", I.brass(F(41), 0.6, 0.36, _r(), "tuba", scoop=-30, fall=3.0), tz, -0.1)
    cut(b, S(14)[1] - 0.04)
    b.cues.append((t8, "hair: tiptoe pluck cut dead on 'snaps', lower and fuller for the ponytail with a hit on 'entire'; musicbox for the shared load, a sagging tuba on 'thin'"))

    # ============ HIDING: night, a low see-saw
    t10, e10 = S(15)[0] + 0.05, S(15)[1] - 0.05
    pads(b, t10, ["Dm"], e10 - t10, 0.22, 0.3)
    stab(b, w("hiding") - 0.04, [38, 50, 53, 56], 0.3, fall=1.5)
    cut(b, e10 + 0.02)
    b.cues.append((t10, "hiding: a night pad and one sour low chord"))

    # ============ DEALER + TEST: the tune sneaking in minor, then a see-saw tuba; stop on "good"
    t11 = S(16)[0] + 0.05
    tr = w("rotten") - 0.06
    sneak = [(t, d, {77: 77, 81: 80, 76: 75, 74: 74, 71: 71, 72: 72}.get(m, m)) for (t, d, m) in theme(t11, [1, 2], stretch=1.1)]
    plucks(b, before([(t, d, m - 12) for (t, d, m) in sneak], tr), 0.36)
    k = 0
    while t11 + k * Q < tr - 0.1:
        b.add("tuba", I.brass(F(38 if k % 2 == 0 else 37), 0.22, 0.26, _r(), "tuba", scoop=-16), t11 + k * Q, -0.1)
        k += 1
    cut(b, tr)
    stab(b, tr, [38, 50, 53, 56], 0.34, fall=2.0)
    cut(b, S(16)[1] - 0.04)
    t12, tg = S(17)[0] + 0.05, w("fiveg") - 0.08
    band(b, t12, tg, 0.34, 0.22, "light", 0.24, [5])
    ostinato(b, t12, tg - 0.05, [62, 65, 69, 65], 0.28, Q / 2)
    cut(b, tg)
    pads(b, w("andit") - 0.05, ["Gm", "Dm"], (S(17)[1] - w("andit")) / 2, 0.24, 0.3)
    b.add("tuba", I.brass(F(38), 0.7, 0.32, _r(), "tuba", scoop=-30, fall=2.0), w("woven") - 0.03, -0.1)
    cut(b, S(17)[1] - 0.04)
    b.cues.append((t11, "dealer and test: the tune sneaking in minor on pluck, a sour stab on 'rotten', a light beat for the test, silence on 'five were good', low minor pads for 'woven in'"))

    # ============ ROEBLING: dignified soft horn, growing to "stronger"
    t13, tq = S(18)[0] + 0.1, w("withthe") - 0.1
    e13 = S(18)[1] - 0.06
    horn(b, before(theme(t13, [5, 6], stretch=1.15), tq), 0.36, -12, 0.0, "soft")
    pads(b, t13, ["F", "Bb", "C7", "F"], (tq - t13) / 4, 0.24, 0.5)
    sparkle(b, w("stronger") - 0.04, (84, 89, 93), 0.3)
    cut(b, tq)
    pads(b, tq + 0.05, ["Dm", "F"], (e13 - tq) / 2, 0.22, 0.3)
    stab(b, w("four") - 0.04, [41, 53, 57, 60], 0.34)
    sparkle(b, w("stronger2") - 0.04, (81, 84, 89), 0.3)
    cut(b, e13 + 0.02)
    b.cues.append((t13, "Roebling: bars 5-6 noble on soft horn, glock on 'stronger', a minor shade for the bad wire, warm again on 'four'"))

    # ============ ADDING: the work goes on, light march; coins at the end
    t14, e14 = S(19)[0] + 0.03, S(19)[1] - 0.06
    tmade = w("made") - 0.06
    band(b, t14, tmade, 0.4, 0.28, "light", 0.3, [7, 8])
    plucks(b, before(theme(t14, [7, 8]), tmade), 0.36)
    cut(b, tmade)
    stab(b, w("pay") - 0.04, [41, 53, 57, 60, 65], 0.38)
    cut(b, e14)
    b.cues.append((t14, "adding: bars 7-8 on pluck over a light march, a pause for the crook, a chord on 'pay'"))

    # ============ TODAY: musicbox, then a question in the pads
    t15, e15 = S(20)[0] + 0.1, S(20)[1] - 0.06
    tst = w("still") - 0.1
    melody(b, "musicbox", before(theme(t15, [1, 2], stretch=1.1), tst), 0.28, 0, "musicbox", 0.1)
    pads(b, t15, ["F", "Bb"], (tst - t15) / 2, 0.22, 0.5)
    pads(b, tst, ["C7"], e15 - tst, 0.22, 0.2)
    cut(b, e15 + 0.02)
    b.cues.append((t15, "today: the tune on musicbox, an open C7 under 'still up there'"))

    # ============ ENDING: the galop home; stops for "rotten wire and all", a two-note button
    t16, tx, d = S(21)[0] + 0.03, w("rotten2") - 0.08, w("all") + 0.28
    band(b, t16, tx + 4 * Q, 0.44, 0.32, "march", 0.32, [7, 8])
    melody(b, "fife", before(theme(t16, [7, 8]), tx - 0.05), 0.38, 0, "fife", 0.1)
    horn(b, before(theme(t16, [7, 8]), tx - 0.05), 0.36, -12)
    cut(b, tx)
    b.add("pluck", I.pluck(F(72), 0.46, _r(), dur=0.3), d + 0.36, 0.0)
    b.add("pluck", I.pluck(F(77), 0.6, _r(), dur=0.8), d + 0.62, 0.0)
    b.add("tuba", I.brass(F(41), 0.35, 0.42, _r(), "tuba", scoop=-16), d + 0.62, -0.1)
    drum(b, d + 0.62, 41, 0.42)
    sparkle(b, d + 0.64, (84, 89, 93), 0.3)
    b.cues.append((t16, "ending: bars 7-8 with the full band, silence for 'Rotten wire', a two-note button after 'all'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
