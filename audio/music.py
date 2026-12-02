# Original score for "The Warship That Stood Up" (Vasa), composed and synthesized here: a proud fife-and-brass
# navy march in Bb (120 bpm, our own 8-bar theme) that follows the picture: hook tutti cut by the white flash |
# the build-up (king, guns, admiral) | the stability test (drive + timpani, dead stop on "tips over") | comic plucks
# "probably fine" | launch tutti + cymbal on the salute | uneasy gusts | sinking "wah-wah" tuba, silence for the
# deadpan lines | king pizzicato | gentle vibes for the explanation and the canoe | sneaky inquiry, heavenly chord on
# "Only God knows", fanfare on "promoted" | grand reprise for the raising and the tourists, button on "sail".
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, lp, hp
import instruments as I
import timeline as T

N = ns(T.DUR)
Q = 0.5  # quarter note (s)
fr = T.fr
W = T.W

# our theme: (bar, beat, length in quarters, midi)
THEME = [
    (1, 0, 1, 70), (1, 1, .5, 74), (1, 1.5, .5, 77), (1, 2, 2, 82),
    (2, 0, .5, 81), (2, .5, .5, 79), (2, 1, 1, 77), (2, 2, 1, 74), (2, 3, 1, 77),
    (3, 0, 1, 75), (3, 1, .75, 79), (3, 1.75, .25, 77), (3, 2, 1, 75), (3, 3, 1, 72),
    (4, 0, 2, 74), (4, 2, 1, 77),
    (5, 0, 1, 70), (5, 1, .5, 74), (5, 1.5, .5, 77), (5, 2, 1, 82), (5, 3, 1, 84),
    (6, 0, .5, 86), (6, .5, .5, 84), (6, 1, .5, 82), (6, 1.5, .5, 81), (6, 2, 1, 79), (6, 3, 1, 75),
    (7, 0, .75, 77), (7, .75, .25, 79), (7, 1, .5, 77), (7, 1.5, .5, 75), (7, 2, 1, 74), (7, 3, 1, 72),
    (8, 0, 2, 70), (8, 2, 1, 65), (8, 3, 1, 70),
]
CHB = {1: ["Bb"] * 4, 2: ["F7", "F7", "Bb", "Bb"], 3: ["Eb", "Eb", "Cm", "Cm"], 4: ["F7"] * 4, 5: ["Bb"] * 4,
       6: ["Bb", "Bb", "Eb", "Eb"], 7: ["Cm", "Cm", "F7", "F7"], 8: ["Bb"] * 4}
CH = {
    "Bb": dict(oom=(34, 41), pah=[53, 58, 62], hi=[58, 62, 65]),
    "F": dict(oom=(41, 36), pah=[53, 57, 60], hi=[57, 60, 65]),
    "F7": dict(oom=(41, 36), pah=[51, 57, 60], hi=[57, 60, 63]),
    "Cm": dict(oom=(36, 43), pah=[55, 60, 63], hi=[60, 63, 67]),
    "Eb": dict(oom=(39, 46), pah=[55, 58, 63], hi=[58, 63, 67]),
    "Gm": dict(oom=(43, 38), pah=[55, 58, 62], hi=[58, 62, 67]),
    "F#o7": dict(oom=(42, 42), pah=[54, 57, 60, 63], hi=[57, 60, 63]),
    "G#o7": dict(oom=(44, 44), pah=[56, 59, 62, 65], hi=[59, 62, 65]),
}
F = I.m2f

# where each section of the music sits (used for the level automation and the cue sheet)
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("build", T.FLASH, fr(459)), ("test", fr(459), fr(W["tips"] + 4)), ("fine", fr(W["tips"] + 4), fr(647)),
    ("launch", fr(647), fr(756)), ("gusts", fr(756), fr(932)), ("sink", fr(932), fr(W["harbour"] + 20)), ("dropout", fr(W["harbour"] + 20), fr(1052)),
    ("king", fr(1052), fr(1166)), ("explain", fr(1166), fr(W["flips"] + 2)), ("dropout2", fr(W["flips"] + 2), fr(1403)), ("standing", fr(1403), fr(1440)),
    ("inquiry", fr(1440), fr(1680)), ("finale", fr(1680), T.DUR),
]

def swingb(b):
    fl = np.floor(b)
    fr_ = b - fl
    return fl + (2 / 3 if fr_ in (0.5, 0.75) else (1 / 3 if fr_ == 0.25 else fr_))




def theme(t_bar1, bars=range(1, 9), transpose=0, swing=False, late=0.0):
    ev = []
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        bb = swingb(beat) if swing else beat
        ev.append((t_bar1 + (b - bars[0] if isinstance(bars, list) else b - 1) * 4 * Q + bb * Q + late, d * Q, m + transpose))
    return sorted(ev)


class Band:
    def __init__(self):
        self.tr = {}
        self.send = {}
        self.cues = []

    def track(self, name, send):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
            self.send[name] = send
        return self.tr[name]

    def add(self, name, x, t, p=0.0, g=1.0, send=0.15):
        buf = self.track(name, send)
        place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)


R = rng(1831)


def _r():
    return rng(int(R.integers(1 << 30)))


def oompah(b, t_bar, chords, vel=0.6, every=True, pah_vel=0.4, bounce=False, pah=True):
    """tuba on the beats (root/fifth alternating) + after-beat horns on the &s; bounce = octave eighths"""
    for beat in range(4):
        c = CH[chords[beat]]
        t = t_bar + beat * Q
        if bounce:
            lo = c["oom"][0] if c["oom"][0] >= 36 else c["oom"][0] + 12
            b.add("tuba", I.brass(F(lo), 0.2, vel, _r(), "tuba", scoop=-30), t, -0.1)
            b.add("tuba", I.brass(F(lo + 12), 0.16, vel * 0.85, _r(), "tuba", scoop=-45), t + Q / 2, -0.1)
        elif every or beat in (0, 2):
            m = c["oom"][beat % 2] if every else c["oom"][0 if beat == 0 else 1]
            b.add("tuba", I.brass(F(m), 0.3, vel * (1.0 if beat in (0, 2) else 0.88), _r(), "tuba"), t, -0.1)
        if pah:
            if every:
                for k, m in enumerate(c["pah"]):
                    b.add("pah", I.brass(F(m), 0.15, pah_vel, _r(), "horn", scoop=-12), t + Q / 2 + 0.004 * k, 0.32 - 0.12 * k)
            elif beat in (1, 3):
                for k, m in enumerate(c["pah"]):
                    b.add("pah", I.brass(F(m), 0.17, pah_vel, _r(), "horn", scoop=-12), t + 0.004 * k, 0.32 - 0.12 * k)


SN = {
    "light": [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 1, 1],
    "march": [3, 0, 1, 1, 2, 0, 1, 0, 3, 0, 1, 1, 2, 0, 1, 0],
    "drive": [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1],
}


def snare_bar(b, t_bar, pat, vel, steps=range(16), cres=0.0):
    for s in steps:
        v = SN[pat][s]
        if not v:
            continue
        t = t_bar + s * Q / 4
        vv = vel * (1 + cres * s / 16) * {1: 0.5, 2: 0.9, 3: 0.95}[v] * R.uniform(0.93, 1.05)
        if v == 3:
            b.add("snare", I.snare(vv * 0.4, _r()), t - 0.026, 0.05)
        b.add("snare", I.snare(vv, _r()), t + R.normal(0, 0.002), 0.05)


def roll(b, t0, t1, v0, v1, accent=None, at=None):
    for t, v in I.snare_roll(t0, t1, v0, v1, _r()):
        b.add("snare", I.snare(v, _r(), dur=0.14, buzz=True), t, 0.05)
    if accent:
        at = t1 if at is None else at
        b.add("snare", I.snare(accent * 0.4, _r()), at - 0.026, 0.05)
        b.add("snare", I.snare(accent, _r()), at, 0.05)


def melody(b, name, notes, vel, transpose=0, fn="glock", p=0.0, gate=0.9):
    for (t, d, m) in notes:
        m = m + transpose
        if fn == "glock":
            x = I.glock(F(m), vel * R.uniform(0.92, 1.05), _r())
        elif fn == "fife":
            x = I.fife(F(m), d * gate, vel * R.uniform(0.94, 1.04), _r())
        elif fn == "vibes":
            x = I.vibes(F(m), vel * R.uniform(0.92, 1.05), _r(), dur=max(1.2, d + 0.8), damp=d + 0.35)
        elif fn == "musicbox":
            x = I.musicbox(F(m), vel * R.uniform(0.92, 1.05), _r())
        b.add(name, x, t, p)



def bars_of(b, t0, bars, chords_fn, vel=0.62, pah=0.4, sn="march", snv=0.55, every=True):
    for k, bar in enumerate(bars):
        tb = t0 + k * 4 * Q
        oompah(b, tb, chords_fn(bar), vel, every, pah)
        if sn:
            snare_bar(b, tb, sn, snv)


def cut(b, a, z=None, fade=0.03):
    """silence every track from a (to z), short fade"""
    g = np.ones(N)
    i, j = ns(a - fade), ns(a)
    g[i:j] = np.linspace(1, 0, j - i)
    g[j:ns(z) if z else N] = 0
    if z:
        g[ns(z):ns(z + fade)] = np.linspace(0, 1, ns(z + fade) - ns(z))
    for k in b.tr:
        b.tr[k] *= g[None, :]


def build():
    b = Band()
    for name, send in [("fife", 0.16), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.18), ("snare", 0.13), ("cymbal", 0.16), ("stab", 0.16),
                       ("timpani", 0.18), ("pad", 0.25), ("vibes", 0.26), ("musicbox", 0.26), ("pluck", 0.18), ("brush", 0.12), ("triangle", 0.25)]:
        b.track(name, send)
    CB = lambda bar: CHB[bar]

    # ============ HOOK 0 - 4.17: theme bars 1-2 tutti, cut by the white flash, stab on it
    h = theme(0.0, bars=[1, 2])
    melody(b, "fife", h, 0.7, 0, "fife", 0.2)
    melody(b, "glock", h, 0.45, 12, "glock", -0.35)
    bars_of(b, 0.0, [1, 2], CB, 0.66, 0.42, "march", 0.6)
    b.add("cymbal", I.cymbal(0.4, _r()), 0.0)
    cut(b, T.FLASH, T.FLASH + 0.01)
    for m in [46, 53, 58, 62, 65]:
        b.add("stab", I.brass(F(m), 0.2, 0.8, _r(), "stab", scoop=-15), T.FLASH, 0.0)
    b.add("timpani", I.timpani(F(34), 0.8, _r()), T.FLASH)
    b.cues.append((0.0, "hook: theme bars 1-2 tutti (fife, glock, tuba, after-beats, snare), cut by the flash; stab + timpani on it"))

    # ============ BUILD 4.17 - 15.3: the theme in full (king, guns, admiral), light then fuller
    t0 = T.FLASH + 0.25
    melody(b, "glock", theme(t0, bars=[1, 2, 3, 4]), 0.45, 12, "glock", -0.3)
    bars_of(b, t0, [1, 2, 3, 4], CB, 0.55, 0.32, "light", 0.4)
    t1 = t0 + 16 * Q
    melody(b, "fife", theme(t1, bars=[5, 6, 7, 8]), 0.65, 0, "fife", 0.2)
    bars_of(b, t1, [5, 6, 7, 8], CB, 0.62, 0.4, "march", 0.5)
    for k in range(8):  # gun run-out: a glock run under "sixty-four cannons"
        b.add("glock", I.glock(F(70 + [0, 2, 4, 5, 7, 9, 11, 12][k]), 0.4, _r()), fr(W["sixtyFour"]) + k * 0.15, -0.3)
    b.cues.append((t0, "build: theme 1-4 glock + light band (king), theme 5-8 fife + march band (guns, admiral)"))

    # ============ TEST 15.3 - 18.7: drive + timpani crescendo with the rolls, dead stop on "tips over"
    t2 = fr(459)
    for k in range(2):
        tb = t2 + k * 4 * Q
        oompah(b, tb, ["Cm", "Cm", "G#o7", "G#o7"] if k else ["Bb", "Bb", "F#o7", "F#o7"], 0.7, True, 0.45)
        snare_bar(b, tb, "drive", 0.5 + 0.15 * k, cres=0.4)
    for k in range(int((fr(W["tips"]) - fr(W["run"])) / 1.2) + 1):
        tk = fr(W["run"]) + 0.6 + 1.2 * k
        if tk < fr(W["tips"]):
            b.add("timpani", I.timpani(F(34 + (k % 2) * 7), 0.4 + 0.07 * k, _r()), tk)
    roll(b, fr(W["stops"]), fr(W["tips"]), 0.3, 0.8, accent=0.9)
    for m in [46, 52, 58, 61]:
        b.add("stab", I.brass(F(m), 0.25, 0.85, _r(), "stab", scoop=-12), fr(W["tips"]), 0.0)
    b.add("cymbal", I.cymbal(0.55, _r()), fr(W["tips"]))
    cut(b, fr(W["tips"]) + 0.5, fr(W["then"]) - 0.05)
    b.cues.append((t2, "test: drive snare + diminished after-beats, timpani on each roll, roll into a stab on 'tips over', dead stop"))

    # ============ FINE 19.7 - 21.6: comic pizzicato shrug
    for k, (m, dt) in enumerate([(70, 0.0), (74, 0.25), (77, 0.5), (70, 1.0), (65, 1.25)]):
        b.add("pluck", I.pluck(F(m), 0.6, _r()), fr(W["then"]) + dt, 0.1)
    b.add("pluck", I.pluck(F(82), 0.7, _r()), fr(W["fine"]), 0.1)
    b.add("triangle", I.triangle(0.4, _r()), fr(W["fine"]))

    # ============ LAUNCH 21.6 - 25.2: tutti theme, cymbal crash on the salute
    t3 = fr(647) + 0.1
    melody(b, "fife", theme(t3, bars=[1, 2, 3, 4]), 0.75, 0, "fife", 0.2)
    melody(b, "glock", theme(t3, bars=[1, 2, 3, 4]), 0.5, 12, "glock", -0.3)
    bars_of(b, t3, [1, 2], CB, 0.72, 0.5, "march", 0.62)
    b.add("cymbal", I.cymbal(0.7, _r()), fr(W["fire"]))
    b.add("cymbal", I.cymbal(0.5, _r()), fr(W["fill"]))
    cut(b, fr(756) + 0.15)
    b.cues.append((t3, "launch: tutti theme 1-4 with fife + glock, cymbals on the salute and the sails"))

    # ============ GUSTS 25.2 - 31.1: uneasy tuba ostinato, vibes wobble, timpani rolls with the gusts
    t4 = fr(756)
    for k in range(int((fr(932) - t4) / Q)):
        m = [34, 41, 36, 41][k % 4]
        b.add("tuba", I.brass(F(m), 0.25, 0.5, _r(), "tuba"), t4 + k * Q, -0.1)
    for k, m in enumerate([62, 61, 62, 61, 62, 60]):
        b.add("vibes", I.vibes(F(m + 12), 0.45, _r(), dur=1.4), t4 + 0.5 + k * 0.9, 0.3)
    roll(b, fr(W["gust1"]) - 0.4, fr(W["gust1"]) + 0.6, 0.15, 0.5)
    roll(b, fr(W["gust2"]) - 0.6, fr(W["water"]), 0.2, 0.8, accent=0.8)
    b.add("timpani", I.timpani(F(29), 0.8, _r()), fr(W["water"]))
    b.cues.append((t4, "gusts: uneasy tuba ostinato, wobbling vibes, snare rolls swelling into each gust, timpani on the water"))

    # ============ SINK 31.1 - 35.2: sad tuba falls, then silence through "Luckily / Unluckily"
    t5 = fr(W["thirteen"])
    for k, m in enumerate([46, 45, 44, 43]):
        b.add("tuba", I.brass(F(m), 0.7 if k < 3 else 1.6, 0.7, _r(), "tuba", fall=(3 if k == 3 else 0)), t5 + k * 0.85, -0.1)
    b.add("vibes", I.vibes(F(70), 0.35, _r(), dur=2.5), fr(W["bottom"]), 0.2)
    cut(b, fr(W["harbour"]) + 0.8)
    b.cues.append((t5, "sink: four falling tuba notes, the last one sliding down; a single vibes note on 'bottom'; then silence"))

    # ============ KING 35.1 - 38.9: pizzicato theme, golden; stab on "approved", a worried low note
    t6 = fr(1052) + 0.1
    for (t, d, m) in theme(t6, bars=[1, 2, 3]):
        if t < fr(W["approved"]):
            b.add("pluck", I.pluck(F(m - 12), 0.55, _r()), t, 0.1)
    for k in range(int((fr(W["approved"]) - t6) / (2 * Q))):
        b.add("pluck", I.pluck(F(46), 0.45, _r()), t6 + k * 2 * Q, -0.2)
    for m in [47, 53, 56]:
        b.add("stab", I.brass(F(m), 0.3, 0.6, _r(), "soft"), fr(W["approved"]) + 0.15, 0.0)
    b.add("tuba", I.brass(F(34), 1.0, 0.5, _r(), "soft", fall=2), fr(W["approved"]) + 0.5, -0.1)
    cut(b, fr(1166) + 0.2)

    # ============ EXPLAIN 38.9 - 46.0: gentle vibes + pad (the theme slowed), music box for the canoe, cut at the flip
    t7 = fr(1166)
    b.add("pad", I.pad([F(58), F(62), F(65)], 2.8, 0.5, _r()), t7)
    b.add("pad", I.pad([F(55), F(58), F(63)], 2.6, 0.5, _r()), t7 + 2.8)
    for (t, d, m) in theme(t7 + 0.2, bars=[1, 2]):
        b.add("vibes", I.vibes(F(m), 0.45, _r(), dur=max(1.2, d * 1.6 + 0.8)), t7 + 0.2 + (t - t7 - 0.2) * 1.4, 0.2)
    t8 = fr(1252)
    for (t, d, m) in theme(t8 + 0.1, bars=[5, 6, 7]):
        if t < fr(W["flips"]):
            b.add("musicbox", I.musicbox(F(m), 0.5, _r()), t, 0.25)
    b.add("pad", I.pad([F(53), F(58), F(62)], 3.5, 0.4, _r()), t8)
    roll(b, fr(W["wobble"]), fr(W["flips"]), 0.15, 0.55)
    cut(b, fr(W["flips"]) + 0.05)

    # ============ STANDING 46.8 - 48.0: one comic "ta-da" on "standing up"
    for m in [58, 62, 65, 70]:
        b.add("stab", I.brass(F(m), 0.35, 0.65, _r(), "horn"), fr(W["standing"]), 0.0)
    b.add("triangle", I.triangle(0.4, _r()), fr(W["standing"]))

    # ============ INQUIRY 48.0 - 56.0: sneaky staccato walk; heavenly pad on "Only God knows"; fanfare on "promoted"
    t9 = fr(1440) + 0.1
    for k in range(int((fr(W["only"]) - 0.3 - t9) / Q)):
        m = [39, 46, 41, 46][k % 4]
        b.add("tuba", I.brass(F(m), 0.12, 0.45, _r(), "tuba"), t9 + k * Q, -0.1)
        if k % 2:
            b.add("pluck", I.pluck(F(m + 24), 0.4, _r()), t9 + k * Q + Q / 2, 0.2)
    b.add("pad", I.pad([F(70), F(74), F(77), F(82)], 1.6, 0.6, _r(), att=0.3, warm=2200), fr(W["only"]) - 0.1)
    b.add("glock", I.glock(F(94), 0.5, _r()), fr(W["god"]), -0.2)
    t10 = fr(W["nobody"])
    for k in range(int((fr(W["promoted"]) - t10) / Q)):
        b.add("pluck", I.pluck(F([58, 62, 65, 62][k % 4]), 0.45, _r()), t10 + k * Q, 0.1)
    roll(b, fr(W["promoted"]) - 1.0, fr(W["promoted"]), 0.2, 0.8, accent=0.9)
    for m in [46, 58, 62, 65, 70]:
        b.add("stab", I.brass(F(m), 0.5, 0.8, _r(), "stab"), fr(W["promoted"]), 0.0)
    b.add("cymbal", I.cymbal(0.65, _r()), fr(W["promoted"]))
    b.cues.append((t9, "inquiry: sneaky tuba + pizzicato walk; heavenly pad + glock on 'Only God knows'; roll + fanfare stab on 'promoted'"))

    # ============ FINALE 56.0 - end: grand reprise, slow build to the tourists, button on "sail"
    t11 = fr(1690)
    b.add("pad", I.pad([F(46), F(53), F(58)], fr(W["pulled"]) - t11 + 0.3, 0.45, _r(), att=1.2), t11)
    roll(b, fr(W["pulled"]) - 1.4, fr(W["pulled"]), 0.1, 0.7, accent=0.8)
    t12 = fr(W["pulled"])
    melody(b, "fife", theme(t12, bars=list(range(1, 9))), 0.75, 0, "fife", 0.2)
    melody(b, "glock", theme(t12, bars=list(range(1, 9))), 0.5, 12, "glock", -0.3)
    nb = int((fr(W["sail"]) - t12) / (4 * Q))
    bars_of(b, t12, list(range(1, 1 + nb)), CB, 0.7, 0.48, "march", 0.58)
    b.add("cymbal", I.cymbal(0.6, _r()), t12)
    b.add("cymbal", I.cymbal(0.55, _r()), fr(W["today"]))
    cut(b, fr(W["sail"]) - 0.25)
    for m in [34, 46, 53, 58, 62, 65, 70]:
        b.add("stab", I.brass(F(m), 0.25, 0.85, _r(), "stab", scoop=-12), fr(W["sail"]) + 0.12, 0.0)
    b.add("timpani", I.timpani(F(34), 0.8, _r()), fr(W["sail"]) + 0.12)
    b.add("glock", I.glock(F(94), 0.6, _r()), fr(W["sail"]) + 0.12, -0.3)
    b.cues.append((t12, "finale: theme 1-8 tutti from 'pulled it back up' to 'sail', button stab on 'sail'"))
    end = np.ones(N)
    a = ns(T.DUR - 0.2)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


TARGET = {  # relative balance inside the band (LU, measured on each track's own active span)
    "whistle": 0.0, "fife": -3.0, "glock": -6.0, "tuba": -2.5, "pah": -7.5, "snare": -5.5, "cymbal": -11.0,
    "stab": -3.0, "timpani": -5.0, "pad": -3.5, "vibes": -2.0, "musicbox": -1.5, "pluck": -4.0, "brush": -13.0, "triangle": -15.0,
}


def render(b, ref=-20.0):
    hall = make_ir(1.5, 7, pre=0.018, hf=1.4)
    yard = make_ir(0.9, 8, pre=0.008, hf=1.8, early=[(0.11, 0.5, -0.4), (0.19, 0.35, 0.5)])
    dry = np.zeros((2, N))
    wet_hall = np.zeros((2, N))
    wet_yard = np.zeros((2, N))
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        levels[k] = (round(L, 1), round(ref + TARGET.get(k, -6), 1))
        x = x * g
        b.tr[k] = x
        dry += x
        if k == "whistle":
            wet_yard += 0.16 * x
        else:
            wet_hall += b.send[k] * x
    out = dry + 0.7 * convolve_st(wet_hall.mean(0), hall) + 0.8 * convolve_st(wet_yard.mean(0), yard)
    out = hp(out, 30, 2)
    return out, levels
