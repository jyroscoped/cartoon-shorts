# Picture timeline mirrored (read-only) from src/videos/vasa/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 1945
DUR = TOTAL / FPS            # 64.833 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = dict(sank=81, y1628=130, king=170, scares=198, sixtyFour=266, twoDecks=297, high=320, admiral=379, thirty=396, run=417,
         after=460, rolls=504, stops=532, tips=556, then=590, fine=631, launch=648, crowds=666, salute=715, fire=706, sails=732, fill=744,
         gust1=767, leans=789, stands=812, gust2=850, water=869, pours=876, hatches=914, thirteen=933, bottom=1021, harbour=1037,
         luckily=1053, unluckily=1102, approved=1136, see=1169, heaviest=1211, low=1238, ever=1253, canoe=1270, sitting=1294,
         stand=1327, wobble=1366, flips=1378, standing=1418, inquiry=1448, builders=1460, kingApproved=1478, only=1550, god=1558,
         nobody=1588, punished=1603, everyone=1629, promoted=1662, three=1681, pulled=1738, preserved=1794, today=1816, million=1837,
         people=1848, see2=1876, way=1893, sail=1926)
# id: (first frame, end frame, light)
SHOTS = {1: (0, 125, "day"), 2: (125, 243, "day"), 3: (243, 351, "day"), 4: (351, 459, "day"), 5: (459, 589, "day"),
         6: (589, 647, "day"), 7: (647, 756, "day"), 8: (756, 837, "day"), 9: (837, 932, "day"), 10: (932, 1052, "day"),
         11: (1052, 1101, "golden"), 12: (1101, 1166, "golden"), 13: (1166, 1252, "golden"), 14: (1252, 1403, "golden"),
         15: (1403, 1440, "day"), 16: (1440, 1587, "day"), 17: (1587, 1680, "day"), 18: (1680, 1815, "day"), 19: (1815, TOTAL, "day")}
XFADE = {11: 8, 13: 8, 14: 6, 15: 6, 16: 8, 18: 10, 19: 8}
FLASH = fr(125)
ROLL_T = 2.4                 # test roll period (s); sailors cross every 1.2 s from W.run to W.stops
CUTS = [W["sank"], W["king"] - 2, W["thirty"] - 2, W["water"] - 2, W["kingApproved"] - 8, W["only"] - 6, 1856]


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return 19


def words(path):
    """voice/words.json as [{"s", "e", "w"}] (our file stores start/end/word)"""
    out = []
    for w in json.load(open(path, encoding="utf-8")):
        out.append({"s": w.get("s", w.get("start")), "e": w.get("e", w.get("end")), "w": w.get("w", w.get("word"))})
    return out
