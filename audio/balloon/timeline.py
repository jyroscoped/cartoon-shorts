# Picture timeline mirrored (read-only) from src/videos/balloon/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 2040
DUR = TOTAL / FPS            # 68.0 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = dict(sheep=81, y1783=102, brothers=164, paper=184, balloon=247, smoke=273, smokiest=320, straw=383, wool=402, shoes=423,
         king=446, palace=478, suggestion=512, criminals=574, politely=609, sheep2=630, duck=652, rooster=665, launch=698, crowd=733,
         king2=748, queen=760, balloon2=778, smoke2=804, ropes=823, go=838, animals=866, float=879, palace2=898, eight=917, drift=941,
         down=957, alive=976, well=1006, rooster2=1036, hurt=1053, wing=1060, luckily=1074, flight=1100, unluckily=1132, sheep3=1156,
         witnesses=1177, kick=1198, takeoff=1214, see=1237, smoke3=1246, heat=1304, hot=1328, spreads=1338, lighter=1400, cool=1418,
         pushes=1438, beach=1475, pool=1499, push=1521, under=1530, water=1549, shoves=1557, up=1587, so=1597, shoes2=1618, fire=1653,
         animals2=1674, heroes=1706, live=1740, zoo=1777, two=1789, humans=1826, fly=1836, none=1861, criminals2=1877, so2=1899,
         king3=1905, criminal=1925, flight2=1955, retire=1987, palace3=2006)
# id: (first frame, end frame, light)
SHOTS = {1: (0, 96, "day"), 2: (96, 264, "day"), 3: (264, 443, "day"), 4: (443, 594, "day"), 5: (594, 696, "day"),
         6: (696, 820, "day"), 7: (820, 915, "day"), 8: (915, 1004, "day"), 9: (1004, 1072, "day"), 10: (1072, 1130, "day"),
         11: (1130, 1233, "day"), 12: (1233, 1464, "golden"), 13: (1464, 1595, "golden"), 14: (1595, 1668, "day"),
         15: (1668, 1787, "day"), 16: (1787, 1897, "day"), 17: (1897, TOTAL, "golden")}
XFADE = {8: 8, 11: 10, 12: 8, 13: 6, 14: 6, 15: 8, 16: 10, 17: 8}
FLASH = fr(96)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["sheep"] - 2, W["brothers"] - 2, W["smokiest"] - 2, W["criminals"] - 2, W["sheep2"] - 2, W["king2"] - 2, W["balloon2"] - 2,
        W["kick"] - 4, W["humans"] - 2, W["retire"] - 2]


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return max(SHOTS)


def words(path):
    """voice/<name>/words.json as [{"s", "e", "w"}] (our file stores start/end/word)"""
    out = []
    for w in json.load(open(path, encoding="utf-8")):
        out.append({"s": w.get("s", w.get("start")), "e": w.get("e", w.get("end")), "w": w.get("w", w.get("word"))})
    return out
