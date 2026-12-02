# Picture timeline mirrored (read-only) from src/videos/whale/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 2070
DUR = TOTAL / FPS            # 69.0 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = dict(
    y1970=2, oregon=37, dead=54, whale=62, beach=80, plan=104, half=129, ton=138, dynamite=148, whale2=170,
    fourteen=182, long=201, weighs=219, eight=227, tons=233, starting=253, smell=265, oregon2=284, beaches=306,
    highway=334, department=344, problem=382, engineer=406, decides=421, deal=437, boulder=456, road=476, blow=499,
    up=508, idea=523, blast=543, pieces=563, small=574, scavengers=596, clean=616, man=638, watching=646, army=671,
    veteran=681, explosives=703, warns=730, far=747, much=760, thank=778, pack=803, twenty=813, cases=820,
    dynamite2=835, anyway=851, tv=869, crew=882, rolls=892, camera=904, crowd=929, backs=941, away=950, beach2=965,
    boom=981, then=991, blubber=998, raining=1013, blubber2=1024, luckily=1041, crowd2=1055, standing=1067, way=1078,
    back=1084, unluckily=1099, brand=1122, car=1137, quarter=1156, mile=1169, away2=1178, see=1194, explosion=1204,
    disappear=1243, throws=1270, fast=1285, ever=1304, stomped=1309, ketchup=1323, packet=1335, ketchup2=1357,
    vanish=1376, goes=1399, everywhere=1406, mostly=1420, you=1441, half2=1451, dynamite3=1468, eight2=1490,
    whale3=1505, very=1526, big=1534, stomp=1541, smoke=1560, clears=1569, most=1582, still=1604, beach3=1618,
    bury=1640, car2=1664, roof=1689, flattened=1700, giant=1716, chunk=1728, blubber3=1738, warning=1760, mans=1770,
    car3=1780, bought=1805, sale=1818, get=1838, whale4=1845, deal2=1857, fifty=1873, years=1881, later=1889,
    town=1908, vote=1925, name=1936, park=1948, officially=1969, called=1978, exploding=1993, whale5=2009,
    memorial=2016, park2=2030)
# id: (first frame, end frame, light)
SHOTS = {1: (0, 165, "day"), 2: (165, 280, "day"), 3: (280, 400, "day"), 4: (400, 518, "day"), 5: (518, 630, "day"), 6: (630, 774, "day"), 7: (774, 866, "day"), 8: (866, 979, "day"), 9: (979, 1039, "day"), 10: (1039, 1097, "day"), 11: (1097, 1190, "day"), 12: (1190, 1300, "golden"), 13: (1300, 1449, "golden"), 14: (1449, 1553, "golden"), 15: (1553, 1655, "day"), 16: (1655, 1753, "day"), 17: (1753, 1871, "day"), 18: (1871, 1964, "golden"), 19: (1964, TOTAL, "golden")}
XFADE = {3: 8, 5: 8, 6: 8, 11: 8, 12: 8, 13: 6, 14: 6, 15: 8, 16: 8, 18: 10, 19: 8}
FLASH = fr(165)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["plan"] - 2, W["starting"] - 4, W["far"] - 3, W["quarter"] - 4, W["mostly"] - 3, W["get"] - 3, W["whale5"] - 3]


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
