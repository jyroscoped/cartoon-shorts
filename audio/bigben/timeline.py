# Picture timeline mirrored (read-only) from src/videos/bigben/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 2040
DUR = TOTAL / FPS            # 68.0 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = dict(
    sound=32, bell=60, broken=82, y1859=102, y1856=136, parliament=180, wants=195, giant=202, brandnew=230, tower=256,
    first=274, cracks=288, testing=309, before=333, goes=351, melt=375, down=386, cast=398, another=407, thirteen=427,
    tonnes=440, shiny=453, bronze=464, haul=488, july=531, booms=576, across=591, city=604, then=620, designer=635,
    fits=646, hammer=655, twice=674, weight=696, makers=722, allowed=734, everyone=752, agrees=763, magnificent=786,
    two=809, later=820, bong=830, crack=841, second=859, broken2=880, luckily=906, nobody=920, pay=940, third=952,
    unluckily=976, because=1005, keep=1023, broken3=1030, see=1056, bronze2=1063, hard=1078, hard2=1101, brittle=1120,
    ever=1136, glass=1151, spoon=1166, tap=1192, gently=1199, sings=1218, whack=1233, cracks2=1251, heavier=1272,
    hammer2=1282, bigger=1307, bong2=1315, makes=1338, bigger2=1345, crack2=1352, years=1376, hours=1404, rung=1416,
    smaller=1428, bell4=1440, big=1466, hangs=1476, disgrace=1495, someone=1521, bright=1535, idea=1544, turn=1568,
    hammer3=1597, hits=1606, different=1614, spot=1624, swap=1640, lighter=1654, hammer4=1665, works=1682, crack3=1705,
    never=1718, fixed=1724, still=1743, today=1758, ever2=1776, bell6=1801, rung2=1812, slightly=1826, tone=1849,
    made=1874, so=1894, bong3=1899, whole=1912, world=1919, london=1943, sound2=1969, broken4=1984, bell7=1998)
# id: (first frame, end frame, light)
SHOTS = {1: (0, 130, "day"), 2: (130, 270, "day"), 3: (270, 368, "day"), 4: (368, 486, "golden"), 5: (486, 572, "day"),
         6: (572, 620, "day"), 7: (620, 752, "day"), 8: (752, 808, "day"), 9: (808, 905, "day"), 10: (905, 975, "day"),
         11: (975, 1052, "day"), 12: (1052, 1135, "golden"), 13: (1135, 1270, "golden"), 14: (1270, 1368, "golden"),
         15: (1368, 1516, "day"), 16: (1516, 1680, "day"), 17: (1680, 1756, "day"), 18: (1756, 1892, "golden"),
         19: (1892, TOTAL, "golden")}
XFADE = {4: 8, 5: 8, 7: 6, 9: 8, 10: 6, 11: 6, 12: 8, 13: 6, 14: 6, 15: 8, 18: 10, 19: 8}
FLASH = fr(130)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["bell"] - 3, W["parliament"] - 2, W["before"] - 2, W["shiny"] - 2, W["twice"] - 2, W["broken2"] - 4,
        W["hammer3"] - 4, W["crack3"] - 2, W["slightly"] - 2, W["broken4"] - 6]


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
