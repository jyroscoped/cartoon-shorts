# Original score for "Out of Tune on Purpose" (1845: Buys Ballot's trumpet train tests Doppler's idea), composed and
# synthesized here: our own 8-bar galop in F major (132 bpm) that opens with a bugle-call arpeggio, on horn, fife,
# pluck and oom-pah, following the picture: a chugging pluck ostinato and brush snare in the hook, the horn's held
# note bending half a step on "note" | the tune on musicbox for Doppler at night, glock on "bold" | vibes for the star
# card, glock up on "bluer", tuba down on "redder" | stern pads and a tuba pair on "doesn't" | a light oom-pah race on
# fife, glock on "sound" | the tune on horn as the musicians load, cold pads | the band falls apart in the hail, a
# sagging stab on "frozen", a tuba pair on "cancelled" | the tune full and warm in June, a stab on "frown" | one held
# note bent a half step up on "high" and down on "low" | fife and glock on "agree", a sagging stab on "unluckily" |
# vibes under the cards, glock up on "higher", tuba down on "lower", a falling slide on "drops" | horn for the
# institute at golden hour | musicbox for the radar | the tune full again and a two-note button on "train".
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
M.Q = Q = 60 / 132          # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0, "pluck": -2.0, "bend": -1.0})
M.CH.update({
    "F": dict(oom=(41, 48), pah=[57, 60, 65], hi=[60, 65, 69]),
    "Bb": dict(oom=(34, 41), pah=[58, 62, 65], hi=[62, 65, 70]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "C7": dict(oom=(36, 43), pah=[55, 58, 64], hi=[58, 64, 67]),
    "Gm": dict(oom=(31, 38), pah=[55, 58, 62], hi=[58, 62, 67]),
    "Dm": dict(oom=(38, 45), pah=[57, 62, 65], hi=[62, 65, 69]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi): a bugle-call climb up the F chord, a stepping fall to G, the same
# climb on C7, home to F in bar 4; a lift to the high F in bar 5, a fall in 6, Gm-C7 in 7 and home in bar 8
THEME = [
    (1, 0, .5, 60), (1, .5, .5, 65), (1, 1, .5, 69), (1, 1.5, .5, 72), (1, 2, 1, 77), (1, 3, 1, 72),
    (2, 0, .5, 74), (2, .5, .5, 72), (2, 1, .5, 70), (2, 1.5, .5, 69), (2, 2, 2, 67),
    (3, 0, .5, 60), (3, .5, .5, 64), (3, 1, .5, 67), (3, 1.5, .5, 70), (3, 2, 1, 76), (3, 3, 1, 70),
    (4, 0, .5, 72), (4, .5, .5, 70), (4, 1, .5, 69), (4, 1.5, .5, 67), (4, 2, 2, 65),
    (5, 0, 1, 69), (5, 1, .5, 70), (5, 1.5, .5, 72), (5, 2, 1, 74), (5, 3, 1, 77),
    (6, 0, .75, 76), (6, .75, .25, 74), (6, 1, 1, 72), (6, 2, 2, 69),
    (7, 0, .5, 70), (7, .5, .5, 72), (7, 1, .5, 74), (7, 1.5, .5, 70), (7, 2, 1, 67), (7, 3, 1, 64),
    (8, 0, 2, 65), (8, 2, 1, 60), (8, 3, 1, 65),
]
CHB = {1: ["F"] * 4, 2: ["Bb", "Bb", "C", "C"], 3: ["C7"] * 4, 4: ["F"] * 4,
       5: ["F", "F", "Bb", "Bb"], 6: ["C", "C", "F", "F"], 7: ["Gm", "Gm", "C7", "C7"], 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("doppler", T.FLASH, S(2)[1]), ("star", *S(3)), ("buys", *S(4)), ("race", *S(5)),
    ("load", *S(6)), ("hail", *S(7)), ("june", S(8)[0], S(9)[1]), ("pitch", S(10)[0], S(11)[1]),
    ("luck", S(12)[0], S(13)[1]), ("explain", S(14)[0], S(17)[1]), ("institute", *S(18)), ("radar", *S(19)),
    ("finale", S(20)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 53, 57, 60], "Bb": [34, 53, 58, 62], "C": [36, 52, 55, 60], "C7": [36, 52, 58, 64], "Gm": [31, 55, 58, 62],
      "Dm": [38, 53, 57, 62], "Fm": [41, 53, 56, 60], "Db": [37, 53, 56, 61]}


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


def chug(b, t0, t1, vel=0.3, pat=(53, 60, 57, 60), sn=0.2):
    """the train: eighth-note plucks and a brush 'drive' snare"""
    k = 0
    while t0 + k * Q / 2 < t1 - 0.05:
        b.add("pluck", I.pluck(F(pat[k % len(pat)]), vel * (1.0 if k % 2 == 0 else 0.7), _r(), dur=0.25), t0 + k * Q / 2, 0.25 * np.sin(k * 0.9))
        k += 1
    k = 0
    while sn and t0 + (k + 1) * 4 * Q <= t1 + 0.02:
        snare_bar(b, t0 + k * 4 * Q, "drive", sn)
        k += 1


def pads(b, t0, chords, each, vel=0.3, att=0.6):
    for k, ch in enumerate(chords):
        b.add("pad", I.pad([F(m) for m in FC[ch]], each * 1.1, vel, _r(), att=att), t0 + k * each)


def drum(b, t, m=41, vel=0.6):
    b.add("timpani", I.timpani(F(m), vel, _r()), t)


def sparkle(b, t, notes=(77, 81, 84, 89), vel=0.4, p=0.2):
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


def bent(b, t, m, dur, cents, at=0.45, vel=0.45):
    """one held horn note whose pitch slides by `cents` after `at` of its length (the trumpets out of tune)"""
    x = I.brass(F(m), dur, vel, _r(), "horn", scoop=-10)
    n = len(x)
    k = np.ones(n)
    a = int(n * at)
    k[a:] = 2 ** ((cents / 1200) * np.minimum(1, np.arange(n - a) / max(1, int(0.12 * 48000))))
    pos = np.cumsum(k)
    pos = pos[pos < n - 1]
    y = np.interp(pos, np.arange(n), x)
    b.add("bend", y, t, 0.05)


def build():
    b = Band()
    for name, send in [("horn", 0.2), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3), ("bend", 0.22)]:
        b.track(name, send)
    w = lambda k: fr(W[k])

    # ============ HOOK: the train chugs; the horn's long note bends half a step on 'note'
    t0 = 0.05
    chug(b, t0, T.FLASH - 0.5, 0.28, sn=0.16)
    pads(b, t0, ["F"], T.FLASH - t0, 0.18, 0.3)
    horn(b, before(theme(t0, [1]), w("half") - 0.1), 0.42)
    bent(b, w("half") - 0.04, 72, w("idea") - w("half") + 0.1, 100, 0.55)
    roll(b, T.FLASH - 0.45, T.FLASH - 0.03, 0.1, 0.4, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a chugging pluck ostinato and brush snare, the bugle-call opening on horn, a long horn note that bends half a step up, a roll into the flash"))

    # ============ DOPPLER: the tune on musicbox at night, glock on 'bold'
    t1 = T.FLASH + 0.05
    e1 = S(2)[1] - 0.1
    melody(b, "musicbox", before(theme(t1, [1, 2, 3, 4], stretch=1.1), e1), 0.3, 12, "musicbox", 0.1)
    pads(b, t1, ["F", "Bb", "C7"], (e1 - t1) / 3, 0.2, 0.6)
    sparkle(b, w("bold") - 0.05, (89, 93, 96), 0.32)
    cut(b, e1 + 0.06)
    b.cues.append((t1, "doppler: the tune on musicbox over pads by lamplight, glock on 'bold'"))

    # ============ STAR: vibes; glock up on 'bluer', tuba down on 'redder'
    t2 = S(3)[0] + 0.1
    e2 = S(3)[1] - 0.08
    pads(b, t2, ["F", "Dm"], (e2 - t2) / 2, 0.2, 0.6)
    melody(b, "vibes", [(w("star") - 0.03, 0.8, 72), (w("toward") - 0.03, 0.8, 77)], 0.26, 0, "vibes")
    sparkle(b, w("bluer") - 0.05, (84, 88, 91, 96), 0.34)
    b.add("tuba", I.brass(F(41), 0.3, 0.38, _r(), "tuba", scoop=-10), w("redder") - 0.04, -0.1)
    b.add("tuba", I.brass(F(36), 0.5, 0.38, _r(), "tuba", scoop=-10), w("redder") + 0.28, -0.1)
    cut(b, e2 + 0.04)
    b.cues.append((t2, "star: soft pads and vibes, glock rising on 'bluer', a falling tuba pair on 'redder'"))

    # ============ BUYS: stern pads, a tuba pair on 'doesn't'
    t3 = S(4)[0] + 0.05
    pads(b, t3, ["Dm", "Gm", "C7"], (S(4)[1] - t3) / 3, 0.2, 0.6)
    melody(b, "vibes", [(w("named") - 0.04, 0.6, 69), (w("buys") - 0.04, 0.6, 72), (w("ballot") - 0.04, 1.0, 77)], 0.24, 0, "vibes")
    b.add("tuba", I.brass(F(38), 0.3, 0.42, _r(), "tuba", scoop=-10), w("doesnt") - 0.04, -0.1)
    b.add("tuba", I.brass(F(33), 0.45, 0.42, _r(), "tuba", scoop=-10), w("believe") - 0.02, -0.1)
    cut(b, S(4)[1] - 0.04)
    b.cues.append((t3, "buys: minor pads, a vibes call for his name, a stern tuba pair on 'doesn't believe'"))

    # ============ RACE: a light oom-pah race on fife, glock on 'sound'
    t4 = S(5)[0] + 0.05
    e4 = S(5)[1] - 0.08
    band(b, t4, e4, 0.36, 0.26, "drive", 0.24, [1, 2, 3, 4])
    melody(b, "fife", before(theme(t4, [1, 2, 3, 4]), e4), 0.34, 12, "fife", 0.1)
    sparkle(b, w("sound") - 0.05, (89, 93, 96, 101), 0.36)
    cut(b, e4 + 0.04)
    b.cues.append((t4, "race: a light driving oom-pah, the tune on fife, glock on 'sound'"))

    # ============ LOAD: cold pads while they climb on; the tune on horn from 'plan' with the chug
    t5 = S(6)[0] + 0.05
    e5 = S(6)[1] - 0.1
    tp = w("plan") - 0.05
    pads(b, t5, ["Dm", "Bb"], (tp - t5) / 2, 0.2, 0.8)
    plucks(b, [(t5 + k * Q, Q, [62, 65, 69, 65][k % 4]) for k in range(int((tp - t5) / Q))], 0.2)
    chug(b, tp, e5, 0.24, sn=0.18)
    horn(b, before(theme(tp, ALL), e5), 0.44)
    cut(b, e5 + 0.05)
    b.cues.append((t5, "load: cold pads and a soft pluck walk in February; from 'plan' the tune on horn over the train's chug"))

    # ============ HAIL: the band falls apart: a sagging stab on 'hail', bent notes, 'frozen' stab, tuba on 'cancelled'
    t6 = S(7)[0] + 0.05
    stab(b, w("hail") - 0.04, [41, 48, 53, 56], 0.4, fall=3.0)
    bent(b, w("have") - 0.04, 69, 0.9, -150, 0.3, 0.32)
    stab(b, w("frozen") - 0.04, [37, 44, 49, 53], 0.36, fall=4.0)
    b.add("tuba", I.brass(F(41), 0.3, 0.42, _r(), "tuba", scoop=-10), w("cancelled") - 0.04, -0.1)
    b.add("tuba", I.brass(F(34), 0.6, 0.42, _r(), "tuba", scoop=-10), w("cancelled") + 0.3, -0.1)
    cut(b, S(7)[1] - 0.04)
    b.cues.append((t6, "hail: a sagging stab on 'hail', a horn note sliding flat, a frozen stab, a tuba pair on 'cancelled'"))

    # ============ JUNE: the tune full and warm; a stab on 'frown'
    t7 = S(8)[0] + 0.1
    e7 = w("frown") - 0.08
    band(b, t7, e7, 0.42, 0.32, "drive", 0.3)
    th = before(theme(t7, ALL + [1, 2, 3, 4]), e7 - 0.1)
    horn(b, th, 0.46)
    melody(b, "fife", [e for e in th if e[0] > w("charges")], 0.26, 12, "fife", -0.1)
    cut(b, e7)
    stab(b, e7 + 0.02, [41, 48, 54, 59], 0.42)
    cut(b, S(9)[1] - 0.04)
    b.cues.append((t7, "june: the tune full on horn over a driving oom-pah as they ride, fife joins as the train charges, a sour stab on 'frown'"))

    # ============ PITCH: one held note bent a half step up for 'high', down for 'low'
    t8 = S(10)[0] + 0.05
    pads(b, t8, ["F"], S(11)[1] - t8, 0.16, 0.4)
    bent(b, w("note3") - 0.04, 72, w("too") - w("note3") + 0.6, 100, 0.55, 0.42)
    bent(b, w("going") - 0.04, 72, w("too2") - w("going") + 0.6, -100, 0.45, 0.42)
    cut(b, S(11)[1] - 0.04)
    b.cues.append((t8, "pitch: one long horn note that slides a half step up for 'too high', then one that slides a half step down for 'too low'"))

    # ============ LUCK: fife and glock on 'agree'; a sagging stab on 'unluckily'
    t9 = S(12)[0] + 0.05
    e9 = S(12)[1] - 0.08
    band(b, t9, e9, 0.36, 0.26, "light", 0.24, [5, 6, 7, 8])
    melody(b, "fife", before(theme(t9, [5, 6, 7, 8]), e9), 0.34, 0, "fife", 0.1)
    sparkle(b, w("agree") - 0.05, (89, 93, 96, 101), 0.36)
    cut(b, e9 + 0.04)
    stab(b, w("unluckily") - 0.04, [41, 48, 51, 56], 0.36, fall=3.0)
    melody(b, "vibes", [(w("doubted") - 0.04, 1.0, 64)], 0.24, 0, "vibes")
    cut(b, S(13)[1] - 0.04)
    b.cues.append((t9, "luck: bars 5-8 on fife over a light oom-pah, glock on 'agree'; a sagging stab on 'unluckily', a vibes note on 'doubted'"))

    # ============ EXPLAIN: the tune slow on vibes over pads and a quarter-note pluck; up on 'higher', down on 'lower', a fall on 'drops'
    t10 = S(14)[0] + 0.1
    e10 = S(17)[1] - 0.1
    melody(b, "vibes", before(theme(t10, ALL + ALL, stretch=1.25), e10), 0.24, 0, "vibes")
    pads(b, t10, ["F", "Bb", "F", "C7", "Dm", "Bb", "C7", "F", "Bb", "C"], (e10 - t10) / 10, 0.2, 0.8)
    k = 0
    while t10 + k * Q < e10:
        b.add("pluck", I.pluck(F([53, 60][k % 2]), 0.16, _r(), dur=0.3), t10 + k * Q, 0.2 * np.sin(k))
        k += 1
    sparkle(b, w("higher") - 0.05, (89, 93, 96, 101), 0.34)
    b.add("tuba", I.brass(F(41), 0.3, 0.36, _r(), "tuba", scoop=-10), w("lower") - 0.04, -0.1)
    b.add("tuba", I.brass(F(36), 0.5, 0.36, _r(), "tuba", scoop=-10), w("lower") + 0.26, -0.1)
    sparkle(b, w("together") - 0.05, (89, 93, 96), 0.28)
    cut(b, e10 + 0.06)
    b.cues.append((t10, "explain: the tune slow on vibes over soft pads and a quarter-note pluck under the cards, glock on 'together' and 'higher', a falling tuba pair on 'lower'"))

    # ============ INSTITUTE: horn bars 5-6 at golden hour
    t11 = S(18)[0] + 0.05
    e11 = S(18)[1] - 0.08
    pads(b, t11, ["F", "Bb"], (e11 - t11) / 2, 0.22, 0.6)
    horn(b, before(theme(t11, [5, 6, 7, 8]), e11), 0.42, 0, 0.0, "soft")
    sparkle(b, w("institute") - 0.05, (89, 93, 96, 101), 0.32)
    cut(b, e11 + 0.04)
    b.cues.append((t11, "institute: bars 5-8 soft on horn over pads at golden hour, glock on 'institute'"))

    # ============ RADAR: musicbox, a question, glock on 'radar'
    t12 = S(19)[0] + 0.05
    e12 = S(19)[1] - 0.1
    melody(b, "musicbox", before(theme(t12, [1, 2, 3, 4], stretch=0.9), w("radar") - 0.1), 0.28, 12, "musicbox", 0.1)
    pads(b, t12, ["Dm", "C7"], (e12 - t12) / 2, 0.2, 0.4)
    sparkle(b, w("radar") - 0.05, (89, 93, 96, 101), 0.36)
    cut(b, e12 + 0.06)
    b.cues.append((t12, "radar: the tune's opening on musicbox over pads, glock on 'radar'"))

    # ============ FINALE: the tune full again with the chug; a two-note button on 'train'
    t13 = S(20)[0] + 0.1
    stop = w("train5") - 0.06
    band(b, t13, stop, 0.4, 0.3, "drive", 0.28, [5, 6, 7, 8])
    th = before(theme(t13, [5, 6, 7, 8]), stop - 0.2)
    horn(b, th, 0.44); melody(b, "fife", th, 0.26, 12, "fife", -0.1)
    cut(b, stop)
    stab(b, stop + 0.02, [41, 48, 53, 57, 65], 0.5)
    b.add("cymbal", I.cymbal(0.28, _r()), stop + 0.02)
    d = min(T.DUR - 1.0, stop + 0.6)
    b.add("pluck", I.pluck(F(72), 0.42, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.15, 0.0)
    b.add("pad", I.pad([F(m) for m in FC["F"]], max(0.5, T.DUR - d - 0.3), 0.3, _r(), att=0.05), d + 0.15)
    drum(b, d + 0.15, 41, 0.4)
    b.cues.append((t13, "finale: bars 5-8 on horn and fife over a driving oom-pah, golden; a stab and cymbal on 'train', a two-note button"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
