# Original score for "The Bong Is Broken" (bigben, Westminster 1856-1859), composed and synthesized here: a proud
# Victorian brass-band march in C major (108 bpm, our own 8-bar theme) on cornet, tuba oom-pah, glock and snare. C major
# holds the great bell's E-G-B partials, so the bongs sit inside the harmony. Following the picture: silence for the
# hook bongs, sad brass fall on "broken" | pompous march for Parliament | stab + cymbal on the first crack | low brass
# and timpani in the foundry, glock sparkle on "shiny" | heave-ho tuba haul, crescendo into the clean BOOM | smug tuba
# walk for the designer's hammer, "dun-dun" on "twice" | fanfare on "magnificent" | dead stop for the crack | sneaky
# treasurer, silly plaster pizzicato | gentle vibes for the science, silence for the glass | music box for the three
# years of quarter bells, minor stab on "disgrace" | glock "ding" for the idea, march on "it works" | warm horns for
# today | the music stops for THE bong, grand reprise, and the last bong ends it alone.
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
M.Q = Q = 60 / 108          # quarter note (s); the shared oompah / snare helpers read M.Q at call time
M.CH.update({
    "C": dict(oom=(36, 43), pah=[52, 55, 60], hi=[55, 60, 64]),
    "G7": dict(oom=(43, 38), pah=[53, 55, 59], hi=[59, 62, 65]),
    "G": dict(oom=(43, 38), pah=[55, 59, 62], hi=[59, 62, 67]),
    "Am": dict(oom=(45, 40), pah=[52, 57, 60], hi=[57, 60, 64]),
    "Dm": dict(oom=(38, 45), pah=[53, 57, 62], hi=[57, 62, 65]),
    "F": dict(oom=(41, 36), pah=[53, 57, 60], hi=[57, 60, 65]),
    "E7": dict(oom=(40, 47), pah=[56, 59, 62], hi=[59, 62, 68]),
})
M.TARGET.update({"cornet": -1.0, "horns": -4.0})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, oompah, snare_bar, roll, melody, cut, render, TARGET = M.Band, M.oompah, M.snare_bar, M.roll, M.melody, M.cut, M.render, M.TARGET

# our theme: (bar, beat, length in quarters, midi), C major
THEME = [
    (1, 0, 1, 67), (1, 1, 1, 72), (1, 2, 1.5, 76), (1, 3.5, .5, 74),
    (2, 0, 1, 72), (2, 1, .5, 71), (2, 1.5, .5, 69), (2, 2, 2, 67),
    (3, 0, 1, 69), (3, 1, 1, 77), (3, 2, 1, 76), (3, 3, 1, 74),
    (4, 0, .5, 72), (4, .5, .5, 74), (4, 1, 1, 76), (4, 2, 2, 74),
    (5, 0, 1, 67), (5, 1, 1, 72), (5, 2, 1.5, 76), (5, 3.5, .5, 79),
    (6, 0, 1, 81), (6, 1, .5, 79), (6, 1.5, .5, 77), (6, 2, 1, 76), (6, 3, 1, 72),
    (7, 0, 1, 74), (7, 1, 1, 77), (7, 2, .5, 76), (7, 2.5, .5, 74), (7, 3, 1, 71),
    (8, 0, 2, 72), (8, 2, 1, 67), (8, 3, 1, 72),
]
CHB = {1: ["C"] * 4, 2: ["F", "G7", "C", "C"], 3: ["F", "F", "C", "G7"], 4: ["C", "C", "G", "G"], 5: ["C"] * 4,
       6: ["F", "F", "C", "C"], 7: ["Dm", "Dm", "G7", "G7"], 8: ["C", "C", "G7", "C"]}
CB = lambda bar: CHB[((bar - 1) % 8) + 1]

SECTIONS = [
    ("hook", 0.0, T.FLASH), ("mps", T.FLASH, fr(270)), ("test", fr(270), fr(368)), ("foundry", fr(368), fr(486)),
    ("haul", fr(486), fr(572)), ("booms", fr(572), fr(620)), ("denison", fr(620), fr(752)), ("applause", fr(752), fr(808)),
    ("crack", fr(808), fr(905)), ("treasurer", fr(905), fr(1052)), ("science", fr(1052), fr(1368)), ("quarters", fr(1368), fr(1516)),
    ("idea", fr(1516), fr(1756)), ("today", fr(1756), fr(1892)), ("finale", fr(1892), T.DUR),
]


def theme(t0, bars, transpose=0, stretch=1.0):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        ev.append((t0 + ((bars.index(b)) * 4 + beat) * Q * stretch, d * Q * stretch, m + transpose))
    return sorted(ev)


def before(ev, t):
    return [e for e in ev if e[0] < t - 0.05]


def cornet(b, notes, vel=0.7, tr=0, p=0.15):
    for (t, d, m) in notes:
        b.add("cornet", I.brass(F(m + tr), d * 0.92, vel * R.uniform(0.94, 1.04), _r(), "horn", scoop=-12), t, p)


def bars_of(b, t0, n, first=1, vel=0.6, pah=0.38, sn="march", snv=0.5):
    for k in range(n):
        tb = t0 + k * 4 * Q
        oompah(b, tb, CB(first + k), vel, True, pah)
        if sn:
            snare_bar(b, tb, sn, snv)


def chord(b, ms, t, dur=0.5, vel=0.75, kind="stab", track="stab", scoop=-10, fall=0.0):
    for m in ms:
        b.add(track, I.brass(F(m), dur, vel, _r(), kind, scoop=scoop, fall=fall), t, 0.0)


def build():
    b = Band()
    for name, send in [("cornet", 0.16), ("horns", 0.2), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.18), ("snare", 0.13),
                       ("cymbal", 0.16), ("stab", 0.16), ("timpani", 0.18), ("pad", 0.25), ("vibes", 0.26), ("musicbox", 0.26),
                       ("pluck", 0.18), ("triangle", 0.25)]:
        b.track(name, send)

    # ============ HOOK: the bongs alone; a sad brass fall on "broken", timpani roll into the flash
    for k, m in enumerate([67, 66, 65, 64]):
        b.add("horns", I.brass(F(m), 0.28 if k < 3 else 0.5, 0.6, _r(), "soft", scoop=-6, fall=(2.0 if k == 3 else 0.0)), fr(W["broken"]) + 0.15 + 0.3 * k, 0.1)
        b.add("tuba", I.brass(F(m - 24), 0.28 if k < 3 else 0.5, 0.5, _r(), "tuba", fall=(2.0 if k == 3 else 0.0)), fr(W["broken"]) + 0.15 + 0.3 * k, -0.1)
    for (t, v) in [(T.FLASH - 1.0 + 0.06 * i, 0.15 + 0.5 * i / 16) for i in range(17)]:
        b.add("timpani", I.timpani(F(36), v, _r(), dur=0.5), t)
    cut(b, T.FLASH, T.FLASH + 0.01)
    chord(b, [36, 48, 55, 60, 64], T.FLASH, 0.3, 0.8)
    b.add("cymbal", I.cymbal(0.6, _r()), T.FLASH)
    b.cues.append((fr(W["broken"]), "hook: silence for the cracked bongs, sad four-note brass fall on 'broken', timpani roll into the flash"))

    # ============ MPS: pompous march, theme 1-4, cornet + oom-pah + snare
    t1 = T.FLASH + 0.25
    th = before(theme(t1, [1, 2, 3, 4, 5, 6, 7, 8]), fr(270))
    cornet(b, th, 0.68)
    melody(b, "glock", [e for e in th if e[0] > fr(W["giant"])], 0.35, 12, "glock", -0.3)
    bars_of(b, t1, int((fr(270) - t1) / (4 * Q)) + 1, 1, 0.6, 0.38, "march", 0.45)
    b.add("cymbal", I.cymbal(0.45, _r()), fr(W["giant"]))
    cut(b, fr(W["first"]) - 0.1)
    b.cues.append((t1, "mps: pompous brass march (cornet theme, oom-pah, snare), cymbal on 'giant'"))

    # ============ TEST: a held hopeful horn chord under the first ring, dissonant stab + cymbal on "cracks", sad tuba
    chord(b, [48, 55, 60, 64], fr(W["first"]) + 0.1, 0.5, 0.45, "soft", "horns")
    for m in [37, 49, 55, 61]:
        b.add("stab", I.brass(F(m), 0.35, 0.85, _r(), "stab", scoop=-8), fr(W["cracks"]), 0.0)
    b.add("timpani", I.timpani(F(37), 0.7, _r()), fr(W["cracks"]))
    for k, m in enumerate([43, 41, 40, 38, 36]):
        b.add("tuba", I.brass(F(m), 0.5, 0.45, _r(), "soft"), fr(W["testing"]) + 0.55 * k, -0.1)
    cut(b, fr(368) - 0.05)

    # ============ FOUNDRY: low brass + timpani pulse; glock sparkle on "shiny", horn swell on "bronze"
    t3 = fr(368) + 0.1
    for k in range(int((fr(W["shiny"]) - t3) / (2 * Q))):
        b.add("timpani", I.timpani(F([36, 43][k % 2]), 0.45, _r()), t3 + k * 2 * Q)
        b.add("tuba", I.brass(F([36, 36, 41, 43][k % 4]), 0.8, 0.45, _r(), "tuba"), t3 + k * 2 * Q, -0.1)
    b.add("pad", I.pad([F(48), F(55), F(60)], fr(W["shiny"]) - t3, 0.4, _r(), att=0.8), t3)
    for k, m in enumerate([72, 76, 79, 84, 88, 91]):
        b.add("glock", I.glock(F(m), 0.5, _r()), fr(W["shiny"]) + 0.05 * k, -0.3)
    chord(b, [48, 55, 60, 64, 67], fr(W["bronze"]), 0.7, 0.55, "horn", "horns", -14)
    b.add("triangle", I.triangle(0.35, _r()), fr(W["shiny"]))
    cut(b, fr(486) - 0.05)
    b.cues.append((t3, "foundry: low brass + timpani pulse, glock sparkle on 'shiny', horn swell on 'bronze'"))

    # ============ HAUL: heave-ho tuba steps rising, snare building into the BOOM
    t4 = fr(486) + 0.1
    steps = int((fr(W["booms"]) - 0.4 - t4) / Q)
    for k in range(steps):
        m = 36 + [0, 2, 4, 5, 7, 9, 11][min(6, k * 7 // max(1, steps))]
        b.add("tuba", I.brass(F(m), Q * 0.6, 0.45 + 0.3 * k / steps, _r(), "tuba"), t4 + k * Q, -0.1)
        if k % 2 == 1:
            chord(b, [m + 12, m + 16, m + 19], t4 + k * Q, Q * 0.5, 0.3 + 0.2 * k / steps, "horn", "pah", -12)
    roll(b, fr(W["booms"]) - 1.6, fr(W["booms"]) - 0.05, 0.15, 0.8)
    b.cues.append((t4, "haul: heave-ho tuba steps rising with the bell, snare roll into the boom"))

    # ============ BOOMS: a big C major tutti on the clean BOOM, theme 1-2 broad
    t5 = fr(W["booms"])
    chord(b, [36, 48, 55, 60, 64, 67], t5, 1.4, 0.7, "horn", "horns", -12)
    b.add("cymbal", I.cymbal(0.7, _r()), t5)
    b.add("timpani", I.timpani(F(36), 0.8, _r()), t5)
    cornet(b, before(theme(t5 + 1.0, [1, 2], stretch=1.2), fr(620)), 0.7)
    cut(b, fr(620) - 0.05)

    # ============ DENISON: smug tuba walk; "dun-dun" on "hammer" and "twice"; questioning plucks for the makers
    t6 = fr(620) + 0.05
    for k in range(int((fr(W["hammer"]) - 0.1 - t6) / Q)):
        b.add("tuba", I.brass(F([36, 40, 43, 40][k % 4]), 0.16, 0.45, _r(), "tuba"), t6 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([64, 67][k // 2 % 2]), 0.4, _r()), t6 + k * Q + Q / 2, 0.2)
    for w in ["hammer", "twice"]:
        for j, (m, dt) in enumerate([(31, 0.0), (36, 0.32)]):
            chord(b, [m, m + 12, m + 19], fr(W[w]) + 0.08 + dt, 0.3, 0.8)
            b.add("timpani", I.timpani(F(m + 12 if m < 36 else m), 0.6, _r()), fr(W[w]) + 0.08 + dt)
    t6b = fr(W["weight"])
    for k in range(int((fr(752) - 0.2 - t6b) / Q)):
        b.add("tuba", I.brass(F([36, 43][k % 2]), 0.16, 0.42, _r(), "tuba"), t6b + k * Q, -0.1)
    for w in ["makers", "allowed"]:
        b.add("pluck", I.pluck(F(71), 0.5, _r()), fr(W[w]) + 0.1, 0.2)
        b.add("pluck", I.pluck(F(74), 0.5, _r()), fr(W[w]) + 0.3, 0.2)
    cut(b, fr(752) - 0.05)
    b.cues.append((t6, "denison: smug tuba walk, 'dun-dun' brass + timpani on 'hammer' and 'twice', questioning plucks"))

    # ============ APPLAUSE: fanfare, theme 5-8, cymbal on "magnificent"
    t7 = fr(752) + 0.05
    th = before(theme(t7, [5, 6, 7, 8]), fr(808))
    cornet(b, th, 0.72)
    melody(b, "glock", th, 0.4, 12, "glock", -0.3)
    bars_of(b, t7, 2, 5, 0.65, 0.42, "march", 0.55)
    b.add("cymbal", I.cymbal(0.6, _r()), fr(W["magnificent"]))
    cut(b, fr(W["two"]) - 0.05)
    b.cues.append((t7, "applause: fanfare theme 5-8 with snare, cymbal on 'magnificent'; dead stop on 'two months later'"))

    # ============ CRACK: silence, then dissonant stab + timpani on "crack", sad tuba fall on "broken"
    for m in [37, 49, 55, 61]:
        b.add("stab", I.brass(F(m), 0.4, 0.9, _r(), "stab", scoop=-8), fr(W["crack"]) + 0.05, 0.0)
    b.add("timpani", I.timpani(F(37), 0.8, _r()), fr(W["crack"]) + 0.05)
    b.add("tuba", I.brass(F(43), 1.3, 0.55, _r(), "soft", fall=4), fr(W["broken2"]), -0.1)

    # ============ TREASURER: hopeful pluck on "luckily", sneaky tuba for "nobody wants to pay"; silly plaster pizzicato
    b.add("pluck", I.pluck(F(72), 0.5, _r()), fr(W["luckily"]), 0.1)
    b.add("pluck", I.pluck(F(79), 0.5, _r()), fr(W["luckily"]) + 0.2, 0.1)
    t8 = fr(W["nobody"])
    for k in range(int((fr(W["unluckily"]) - 0.2 - t8) / Q)):
        b.add("tuba", I.brass(F([38, 45, 41, 45][k % 4]), 0.14, 0.42, _r(), "tuba"), t8 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([62, 65][k // 2 % 2]), 0.38, _r()), t8 + k * Q + Q / 2, 0.2)
    b.add("tuba", I.brass(F(40), 0.9, 0.5, _r(), "soft", fall=2), fr(W["unluckily"]), -0.1)
    t9 = fr(W["keep"]) - 0.2
    for (t, d, m) in before(theme(t9, [1, 2], stretch=0.75), fr(1052)):
        b.add("pluck", I.pluck(F(m), 0.45, _r()), t, 0.1)
    b.add("glock", I.glock(F(84), 0.4, _r()), fr(W["keep"]), -0.2)
    cut(b, fr(1052) - 0.05)

    # ============ SCIENCE: gentle vibes over a pad; silence for the glass; pulses for "heavier hammer, bigger bong"
    t10 = fr(1052) + 0.2
    for k, ch in enumerate([[48, 55, 64], [53, 57, 65], [50, 57, 65], [55, 59, 65]]):
        b.add("pad", I.pad([F(m) for m in ch], 2.2, 0.42, _r()), t10 + k * 2.0)
    for (t, d, m) in theme(t10, [1, 2, 3, 4], stretch=1.3):
        if t < fr(W["tap"]) - 0.4:
            b.add("vibes", I.vibes(F(m), 0.4, _r(), dur=max(1.2, d + 0.8)), t, 0.2)
    cut(b, fr(W["tap"]) - 0.2, fr(1270) - 0.1)
    t11 = fr(1270)
    for k in range(int((fr(W["crack2"]) - 0.1 - t11) / Q)):
        b.add("timpani", I.timpani(F(36 + (2 if k >= 4 else 0) + (2 if k >= 8 else 0)), 0.3 + 0.03 * k, _r(), dur=0.8), t11 + k * Q)
    b.add("pad", I.pad([F(48), F(55), F(60)], fr(W["crack2"]) - t11, 0.35, _r(), att=0.5), t11)
    for m in [37, 49, 55, 61]:
        b.add("stab", I.brass(F(m), 0.35, 0.8, _r(), "stab", scoop=-8), fr(W["crack2"]), 0.0)
    cut(b, fr(1368) - 0.05)
    b.cues.append((t10, "science: soft vibes over a pad; the music stops for the glass; timpani pulses, stab on the bigger crack"))

    # ============ QUARTERS: music box theme (the small bells keep time), minor stab on "disgrace"
    t12 = fr(1368) + 0.1
    melody(b, "musicbox", before(theme(t12, [1, 2, 3, 4, 5]), fr(W["big"])), 0.42, 12, "musicbox", 0.25)
    b.add("tuba", I.brass(F(41), 0.9, 0.5, _r(), "soft", fall=2), fr(W["hangs"]), -0.1)
    for m in [32, 44, 51, 56, 60]:
        b.add("stab", I.brass(F(m), 0.6, 0.65, _r(), "horn", scoop=-10), fr(W["disgrace"]), 0.0)
    cut(b, fr(1516) - 0.05)

    # ============ IDEA: glock "ding" on the idea, rising tuba for the turn, cheeky plucks for the swap, march on "works"
    for k, m in enumerate([72, 76, 79, 84]):
        b.add("glock", I.glock(F(m), 0.55, _r()), fr(W["idea"]) + 0.06 * k, -0.2)
    b.add("triangle", I.triangle(0.4, _r()), fr(W["idea"]))
    for k, m in enumerate([36, 38, 40, 41, 43]):
        b.add("tuba", I.brass(F(m), 0.4, 0.45 + 0.05 * k, _r(), "tuba"), fr(W["turn"]) + 0.35 * k, -0.1)
    for w in ["swap", "lighter"]:
        b.add("pluck", I.pluck(F(76), 0.5, _r()), fr(W[w]), 0.2)
        b.add("pluck", I.pluck(F(79), 0.5, _r()), fr(W[w]) + 0.18, 0.2)
    roll(b, fr(W["works"]) - 0.8, fr(W["works"]) - 0.02, 0.15, 0.7, accent=0.75, at=fr(W["works"]))
    t13 = fr(W["works"]) + 0.05
    th = before(theme(t13, [1, 2]), fr(W["crack3"]))
    cornet(b, th, 0.7)
    bars_of(b, t13, 1, 1, 0.6, 0.4, "march", 0.5)
    chord(b, [36, 48, 55, 60, 64], t13, 0.6, 0.6, "horn", "horns", -12)
    b.add("cymbal", I.cymbal(0.55, _r()), t13)
    cut(b, fr(W["crack3"]) - 0.05)
    b.add("pad", I.pad([F(45), F(52), F(57), F(60)], fr(1756) - fr(W["crack3"]), 0.35, _r(), att=0.6), fr(W["crack3"]))
    cut(b, fr(1756) - 0.05)
    b.cues.append((fr(W["idea"]), "idea: glock ding, tuba rising for the turn, plucks for the lighter hammer, march + cymbal on 'it works', hush for 'never fixed'"))

    # ============ TODAY: warm horns, slow theme, vibes
    t14 = fr(1756) + 0.1
    th = before(theme(t14, [5, 6, 7, 8], stretch=1.35), fr(1892))
    for (t, d, m) in th:
        b.add("horns", I.brass(F(m - 12), d * 0.95, 0.5, _r(), "soft", scoop=-8), t, 0.1)
        b.add("vibes", I.vibes(F(m), 0.35, _r(), dur=max(1.2, d + 0.8)), t, -0.25)
    for k, ch in enumerate([[48, 55, 64], [53, 57, 60], [50, 57, 65], [55, 59, 62]]):
        b.add("pad", I.pad([F(m) for m in ch], 1.25 * 4 * Q * 1.35 / 1.25, 0.35, _r()), t14 + k * 4 * Q * 1.35)
    cut(b, fr(W["so"]) - 0.05)
    b.cues.append((t14, "today: warm slow horns + vibes on theme 5-8 under the tourists; stop on 'so'"))

    # ============ FINALE: THE bong alone; grand reprise from "whole world"; final chord, then the last bong alone
    t15 = fr(W["whole"])
    th = before(theme(t15, [5, 6, 7, 8]), fr(W["broken4"]))
    cornet(b, th, 0.72)
    melody(b, "glock", th, 0.4, 12, "glock", -0.3)
    bars_of(b, t15, 3, 5, 0.62, 0.42, "march", 0.45)
    b.add("cymbal", I.cymbal(0.55, _r()), t15)
    cut(b, fr(W["broken4"]) - 0.1)
    chord(b, [36, 48, 55, 60, 64, 67], fr(W["broken4"]) - 0.05, 1.2, 0.6, "horn", "horns", -10)
    b.add("timpani", I.timpani(F(36), 0.6, _r()), fr(W["broken4"]) - 0.05)
    b.cues.append((t15, "finale: grand reprise theme 5-8 from 'whole world', held C major chord on 'broken', the final bong rings alone"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
