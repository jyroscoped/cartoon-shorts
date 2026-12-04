# Original score for "The Guests Never Noticed" (Chicago, 1860: Lake Street and a hotel lifted on screw jacks while they
# stayed open), composed and synthesized here: our own jaunty 8-bar town-band tune in F major (116 bpm) on cornet and
# fife over a tuba oom-pah, following the picture: a climbing pluck ostinato and oom-pah in the hook, roll into the
# flash | a lazy tuba waddle in the swamp and mud, a sagging chord on "mud" | the tune on fife over a light oom-pah for
# the sewers and the dirt, a rising brass step on "lifts the buildings" | a hushed snare and pad as the men crawl under,
# a sparkle on "ten jacks", silence for the signal (the whistle is SFX), then one rising horn step per turn | the tune
# broad on cornet as the block rises, glock on "selling" | bright plucks on "luckily", a grand chord on "giant hotel" |
# one sagging chord on "unluckily", then a heavy oom-pah for the hotel lift and a cymbal on "all" | vibes and musicbox
# under the explainer cards, glock on "pole" and "high", a brass hit on "dozen" | a dainty musicbox minuet for the
# guests at breakfast and the mornings on the steps (up a tone each morning), a stab on "head" | a proud horn call on
# "George Pullman" | the tune warm and slow as a lullaby in the golden evening, a two-note button on "in".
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
M.Q = Q = 60 / 116          # quarter note (s)
M.TARGET.update({"horn": -1.0, "fife": -1.5, "musicbox": -1.5, "stab": -3.0, "pah": -8.0, "tuba": -3.0})
M.CH.update({
    "C7": dict(oom=(36, 43), pah=[52, 58, 60], hi=[58, 60, 64]),
    "Dm": dict(oom=(38, 45), pah=[53, 57, 62], hi=[57, 62, 65]),
    "Gm7": dict(oom=(43, 38), pah=[53, 58, 62], hi=[58, 62, 65]),
    "Bb6": dict(oom=(34, 41), pah=[55, 58, 62], hi=[58, 62, 67]),
})
N = ns(T.DUR)
fr = T.fr
W = T.W
F = I.m2f
R = M.R
_r = M._r
Band, roll, cut, render, TARGET, oompah, snare_bar, melody = M.Band, M.roll, M.cut, M.render, M.TARGET, M.oompah, M.snare_bar, M.melody

# our theme: (bar, beat, length in quarters, midi), F major: a climbing, bouncing tune (the building going up a step at
# a time), a half cadence on C in bar 4, the high A in bar 5, home in bar 8
THEME = [
    (1, 0, .5, 65), (1, .5, .5, 69), (1, 1, .5, 72), (1, 1.5, .5, 69), (1, 2, 1, 74), (1, 3, 1, 72),
    (2, 0, .5, 70), (2, .5, .5, 69), (2, 1, .5, 67), (2, 1.5, .5, 64), (2, 2, 2, 65),
    (3, 0, .5, 67), (3, .5, .5, 70), (3, 1, .5, 74), (3, 1.5, .5, 70), (3, 2, 1, 76), (3, 3, 1, 74),
    (4, 0, .5, 72), (4, .5, .5, 70), (4, 1, .5, 69), (4, 1.5, .5, 67), (4, 2, 2, 72),
    (5, 0, .5, 65), (5, .5, .5, 69), (5, 1, .5, 72), (5, 1.5, .5, 77), (5, 2, 1, 81), (5, 3, 1, 79),
    (6, 0, .5, 77), (6, .5, .5, 76), (6, 1, .5, 74), (6, 1.5, .5, 72), (6, 2, 1, 70), (6, 3, 1, 74),
    (7, 0, .75, 72), (7, .75, .25, 74), (7, 1, .5, 72), (7, 1.5, .5, 70), (7, 2, 1, 69), (7, 3, 1, 67),
    (8, 0, 2, 65), (8, 2, 1, 60), (8, 3, 1, 65),
]
CHB = {1: ["F"] * 4, 2: ["C7", "C7", "F", "F"], 3: ["Gm7", "Gm7", "C7", "C7"], 4: ["F", "F", "C7", "C7"], 5: ["F"] * 4,
       6: ["Bb", "Bb", "Gm7", "Gm7"], 7: ["F", "F", "C7", "C7"], 8: ["F"] * 4}
S = T.shot_t
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("swamp", T.FLASH, S(3)[1]), ("sewer", S(4)[0], S(5)[1]), ("crew", S(6)[0], S(7)[1]),
    ("rises", *S(8)), ("hotel", *S(9)), ("hotellift", *S(10)), ("explain", S(11)[0], S(13)[1]),
    ("guests", S(14)[0], S(15)[1]), ("pullman", *S(16)), ("finale", S(17)[0], T.DUR),
]
ALL = [1, 2, 3, 4, 5, 6, 7, 8]
FC = {"F": [41, 53, 57, 60], "C7": [36, 52, 55, 58], "Gm7": [43, 53, 58, 62], "Bb": [34, 50, 53, 58], "Dm": [38, 50, 53, 57]}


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


def build():
    b = Band()
    for name, send in [("horn", 0.2), ("fife", 0.22), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.14), ("timpani", 0.2), ("pad", 0.3),
                       ("vibes", 0.28), ("pluck", 0.2), ("cymbal", 0.16), ("snare", 0.12), ("stab", 0.16), ("musicbox", 0.3)]:
        b.track(name, send)

    # ============ HOOK: a climbing pluck ostinato over a light oom-pah (the shops going up), glock on 'open', roll into the flash
    t0 = 0.06
    end = band(b, t0, T.FLASH - 0.6, 0.42, 0.3, "light", 0.3, [1, 1, 2])
    ostinato(b, t0, T.FLASH - 0.1, [65, 69, 72, 77, 72, 69], 0.3, Q / 2)
    sparkle(b, fr(W["open"]) - 0.05, (84, 89, 93), 0.38)
    roll(b, max(end - 0.2, T.FLASH - 1.0), T.FLASH - 0.03, 0.12, 0.45, accent=0.5)
    cut(b, T.FLASH - 0.02)
    b.cues.append((t0, "hook: a climbing F major pluck ostinato over a light oom-pah, glock on 'open', a snare roll into the flash"))

    # ============ SWAMP + MUD: a lazy tuba waddle and pluck, a sagging chord on 'mud'
    t1 = T.FLASH + 0.05
    tm = fr(W["mud"]) - 0.04
    k = 0
    while t1 + k * Q < tm - 0.2:
        m = [41, 48, 43, 48, 41, 45, 36, 43][k % 8]
        b.add("tuba", I.brass(F(m), 0.38, 0.32, _r(), "tuba", scoop=-30), t1 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F([60, 65, 64, 62][(k // 2) % 4]), 0.24, _r(), dur=0.4), t1 + k * Q + Q / 2, 0.2)
        k += 1
    pads(b, t1, ["F", "Dm", "Gm7", "C7"], (tm - t1) / 4, 0.18)
    melody(b, "musicbox", before(theme(t1 + 4 * Q, [1, 2], stretch=1.4), fr(W["lake"]) - 0.1), 0.28, 0, "musicbox", 0.1)
    stab(b, tm, [41, 48, 51, 56], 0.36, fall=3.0)
    cut(b, S(3)[1] - 0.04)
    b.cues.append((t1, "swamp: a lazy tuba waddle with off-beat plucks, the tune's opening on musicbox; a sagging chord on 'mud'"))

    # ============ SEWER + DOORS: the tune on fife over a light oom-pah for the pipes and the dirt, cymbal on 'dirt';
    # 'higher than the front doors' a puzzled vibes pair; a rising brass step on 'lifts the buildings'
    t2 = S(4)[0] + 0.05
    td = fr(W["now"]) - 0.1
    band(b, t2, td, 0.4, 0.3, "light", 0.32)
    melody(b, "fife", before(theme(t2, ALL), td - 0.05), 0.42, 0, "fife", 0.1)
    b.add("cymbal", I.cymbal(0.24, _r()), fr(W["dirt"]) - 0.04)
    drum(b, fr(W["dirt"]) - 0.04, 41, 0.45)
    melody(b, "vibes", [(fr(W["higher"]) - 0.05, 1.0, 72), (fr(W["doors"]) - 0.05, 1.5, 66)], 0.26, 0, "vibes")
    tl = fr(W["lifts"]) - 0.06
    for k, ch in enumerate([[41, 53, 57], [43, 55, 58], [45, 57, 60]]):
        stab(b, tl + k * Q * 0.75, ch, 0.36 + 0.04 * k)
    pads(b, tl, ["F"], S(5)[1] - tl, 0.24)
    cut(b, S(5)[1] - 0.04)
    b.cues.append((t2, "sewer: the tune on fife over a light oom-pah, cymbal and drum on 'dirt', a puzzled vibes pair on 'doors', three rising brass steps on 'lifts the buildings'"))

    # ============ CREW: a hushed snare tick and low pad as the men crawl under, glock on 'ten jacks'; silence for the
    # signal; one rising horn chord on each turn (F, G, A), a drum under each
    t3 = S(6)[0] + 0.1
    ts = fr(W["signal"]) - 0.12
    pads(b, t3, ["F", "Dm", "Gm7"], (ts - t3) / 3, 0.2, 1.0)
    k = 0
    while t3 + k * Q < ts - 0.1:
        b.add("snare", I.snare(0.16 if k % 2 else 0.24, _r(), dur=0.12), t3 + k * Q, 0.05)
        if k % 4 == 0:
            b.add("tuba", I.brass(F(41 if (k // 4) % 2 == 0 else 38), 0.3, 0.26, _r(), "soft"), t3 + k * Q, -0.1)
        k += 1
    sparkle(b, fr(W["ten"]) - 0.05, (84, 88, 91, 96), 0.34)
    cut(b, ts)
    for k, (w, ch) in enumerate([("turn2", [53, 57, 60, 65]), ("another", [55, 59, 62, 67]), ("another2", [57, 61, 64, 69])]):
        tt0 = fr(W[w]) - 0.05
        for mm in ch:
            b.add("horn", I.brass(F(mm), 0.6, 0.36 + 0.05 * k, _r(), "horn", scoop=-18), tt0, 0.0)
        drum(b, tt0, 41 + 2 * k, 0.4 + 0.05 * k)
    cut(b, S(7)[1] - 0.04)
    b.cues.append((t3, "crew: a hushed snare tick, soft tuba and pad as the men crawl under, glock on 'ten jacks'; silence for the signal, then a rising horn chord and drum on each turn"))

    # ============ RISES: the tune broad on cornet over the full oom-pah as the block rises; glock on 'selling'
    t4 = S(8)[0] + 0.05
    t4e = S(8)[1] - 0.12
    band(b, t4, t4e, 0.5, 0.4, "march", 0.42)
    horn(b, before(theme(t4, ALL), t4e), 0.48)
    b.add("cymbal", I.cymbal(0.24, _r()), fr(W["rises"]) - 0.04)
    sparkle(b, fr(W["selling"]) - 0.05, (84, 89, 93), 0.36)
    cut(b, S(8)[1] - 0.04)
    b.cues.append((t4, "rises: the tune broad on cornet over the full oom-pah and march snare, cymbal on 'rises', glock on 'selling'"))

    # ============ HOTEL: bright plucks on 'luckily', a grand chord on 'giant hotel', sparkle on 'signs'
    t5 = S(9)[0] + 0.1
    th = before(theme(t5, [5, 6]), S(9)[1] - 0.1)
    plucks(b, th, 0.42); plucks(b, th, 0.26, -0.2, -12)
    pads(b, t5, ["F", "Bb"], (S(9)[1] - t5) / 2, 0.24)
    for mm in [41, 53, 57, 60, 65]:
        b.add("horn", I.brass(F(mm), 0.9, 0.42, _r(), "horn", scoop=-10), fr(W["hotel"]) - 0.05, 0.0)
    drum(b, fr(W["hotel"]) - 0.05, 41, 0.45)
    sparkle(b, fr(W["signs"]) - 0.05, (84, 89), 0.34)
    cut(b, S(9)[1] - 0.04)
    b.cues.append((t5, "hotel: bright plucks on 'luckily', a grand horn chord and drum on 'giant hotel', glock on 'signs'"))

    # ============ HOTEL LIFT: one sagging chord on 'unluckily', silence, then a heavy oom-pah from 'five hundred men'
    stab(b, fr(W["unluckily"]) - 0.04, [41, 48, 53, 56], 0.36, fall=3.0)
    cut(b, fr(W["crew"]) + 0.2, fr(W["so3"]) - 0.1)
    t6 = fr(W["so3"]) - 0.08
    t6e = S(10)[1] - 0.1
    band(b, t6, t6e, 0.55, 0.36, "march", 0.4, [1, 2, 3, 4])
    horn(b, before(theme(t6, [1, 2, 3, 4], -12), t6e), 0.42, 0, 0.0, "tuba")
    b.add("cymbal", I.cymbal(0.3, _r()), fr(W["all"]) - 0.04)
    drum(b, fr(W["all"]) - 0.04, 41, 0.55)
    cut(b, S(10)[1] - 0.04)
    b.cues.append((S(10)[0], "hotel lift: one sagging chord on 'unluckily' and silence; a heavy oom-pah with the tune low on tuba from 'so five hundred men', cymbal and drum on 'all'"))

    # ============ EXPLAIN: the tune on vibes over pads for the cards, glock on 'pole' and 'high', a brass hit on 'dozen'
    t7 = S(11)[0] + 0.1
    t7e = S(13)[1] - 0.15
    melody(b, "vibes", before(theme(t7, ALL, stretch=1.15), fr(W["dozen"]) - 0.2), 0.24, 0, "vibes")
    pads(b, t7, (["F", "C7", "Gm7", "C7", "F", "Bb", "F", "C7"] * 2)[: int((t7e - t7) / (4 * Q * 1.15)) + 1], 4 * Q * 1.15, 0.22)
    ostinato(b, t7, fr(W["dozen"]) - 0.2, [65, 72, 69, 72], 0.15, Q)
    sparkle(b, fr(W["pole"]) - 0.05, (84, 88, 91), 0.32)
    sparkle(b, fr(W["high"]) - 0.05, (84, 89, 93), 0.32)
    td = fr(W["dozen"]) - 0.05
    cut(b, td - 0.04)
    for mm in [53, 57, 60, 65, 69]:
        b.add("horn", I.brass(F(mm), 0.5, 0.48, _r(), "stab", scoop=-8), td, 0.0)
    b.add("cymbal", I.cymbal(0.22, _r()), td)
    cut(b, S(13)[1] - 0.04)
    b.cues.append((t7, "explain: the tune on vibes over pads and a soft pluck pulse under the cards, glock on 'pole' and 'high', a brass hit and cymbal on 'dozen'"))

    # ============ GUESTS: a dainty musicbox minuet at breakfast and on the steps, up a tone each morning; checkout:
    # a stab and drum on 'head'
    t8 = S(14)[0] + 0.05
    th = before(theme(t8, [1, 2], stretch=1.2), S(14)[1] - 0.05)
    melody(b, "musicbox", th, 0.32, 12, "musicbox", 0.1)
    pads(b, t8, ["F"], S(14)[1] - t8, 0.2)
    for k, (a, z) in enumerate([(S(15)[0], fr(W["getting"]) - 0.1), (fr(W["getting"]) - 0.1, fr(W["morning"]) - 0.1), (fr(W["morning"]) - 0.1, fr(W["checked"]) - 0.1)]):
        melody(b, "musicbox", before(theme(a + 0.05, [3, 4] if k else [1, 2], stretch=1.0), z), 0.3, 12 + 2 * k, "musicbox", 0.1)
        ostinato(b, a + 0.05, z - 0.05, [53 + 2 * k, 60 + 2 * k, 57 + 2 * k, 60 + 2 * k], 0.16, Q)
    tc = fr(W["checked"]) - 0.08
    melody(b, "vibes", [(tc, 1.0, 69), (fr(W["windows"]) - 0.05, 1.0, 72), (fr(W["above"]) - 0.05, 1.0, 76)], 0.24, 0, "vibes")
    th_ = fr(W["head"]) - 0.04
    cut(b, th_ - 0.03)
    stab(b, th_, [42, 54, 57, 60], 0.42)
    drum(b, th_, 42, 0.5)
    cut(b, S(15)[1] - 0.04)
    b.cues.append((t8, "guests: a dainty musicbox minuet at breakfast and on the steps, up a tone each morning; vibes rising at checkout, a diminished stab and drum on 'head'"))

    # ============ PULLMAN: a proud horn call on 'George Pullman'
    t9 = S(16)[0] + 0.1
    pads(b, t9, ["F", "C7"], (S(16)[1] - t9) / 2, 0.22)
    tg = fr(W["george"]) - 0.05
    horn(b, [(tg, 0.5, 60), (tg + Q * 0.5, 0.5, 65), (tg + Q, 0.5, 69), (fr(W["pullman"]) - 0.05, 2.0, 72)], 0.5)
    drum(b, fr(W["pullman"]) - 0.05, 41, 0.42)
    cut(b, S(16)[1] - 0.04)
    b.cues.append((t9, "pullman: a proud rising horn call on 'George Pullman' over pads"))

    # ============ FINALE: the tune slow and warm as a lullaby (horn + musicbox) in the golden evening; glock on 'rich';
    # a two-note button on 'in'
    t10 = S(17)[0] + 0.1
    stop = fr(W["in"]) - 0.35
    th = before(theme(t10, ALL, stretch=1.25), stop)
    horn(b, th, 0.36, 0, 0.0, "soft"); melody(b, "musicbox", th, 0.2, 12, "musicbox", -0.1)
    pads(b, t10, ["F", "Bb", "F", "C7", "F", "Gm7", "C7"], (stop - t10) / 7, 0.28, 1.0)
    sparkle(b, fr(W["rich"]) - 0.05, (84, 89, 93), 0.32)
    cut(b, stop)
    d = fr(W["in"])
    b.add("pluck", I.pluck(F(72), 0.42, _r(), dur=0.3), d - 0.2, 0.0)
    b.add("pluck", I.pluck(F(77), 0.55, _r(), dur=0.9), d + 0.25, 0.0)
    b.add("pad", I.pad([F(41), F(53), F(60), F(69)], max(0.5, T.DUR - d - 0.3), 0.32, _r(), att=0.05), d + 0.25)
    drum(b, d + 0.25, 41, 0.4)
    sparkle(b, d + 0.3, (84, 89, 93), 0.32)
    b.cues.append((t10, "finale: the tune slow and warm as a lullaby on soft horn and musicbox over wide pads, glock on 'rich', a two-note button on 'in'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


__all__ = ["build", "render", "SECTIONS", "TARGET"]
