# Picture timeline mirrored (read-only) from src/videos/gimli/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 1995
DUR = TOTAL / FPS            # 66.50 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = {
    "in": 0, "y1983": 2, "a": 37, "brandnew": 39, "passenger": 50, "jet": 64, "ran": 70, "out": 78, "of": 80, "fuel": 82, "at": 95,
    "fortyone": 97, "thousand": 112, "feet": 122, "and": 141, "landed": 145, "in2": 156, "the": 158, "middle": 160, "of2": 166, "a2": 168, "car": 169,
    "race": 176, "canada": 192, "is": 201, "switching": 203, "from": 213, "pounds": 217, "to": 229, "kilograms": 230, "and2": 259, "air": 263, "canadas": 268,
    "newest": 281, "jet2": 292, "has": 301, "a3": 305, "broken": 307, "fuel2": 317, "gauge": 326, "so": 344, "the2": 347, "crew": 350, "measure": 357,
    "the3": 364, "fuel3": 366, "by": 374, "hand": 379, "with": 396, "a4": 401, "stick": 402, "dipped": 411, "into": 418, "the4": 423, "tanks": 425,
    "then": 444, "they": 447, "do": 450, "the5": 454, "maths": 456, "using": 477, "a5": 484, "number": 485, "in3": 493, "pounds2": 495, "as": 508,
    "if": 511, "it": 514, "were": 516, "kilograms2": 518, "everyone": 543, "agrees": 551, "theres": 562, "plenty": 566, "of3": 575, "fuel4": 577, "theres2": 592,
    "less": 596, "than": 604, "half": 608, "of4": 616, "what": 619, "they2": 621, "need": 624, "halfway": 639, "across": 647, "canada2": 655, "at2": 666,
    "fortyone2": 669, "thousand2": 682, "feet2": 691, "one": 700, "engine": 709, "stops": 718, "then2": 733, "the6": 747, "other": 750, "sixtynine": 763, "people": 776,
    "zero": 792, "engines": 802, "luckily": 823, "the7": 834, "captain": 836, "flies": 846, "gliders": 854, "for": 865, "fun": 868, "unluckily": 884, "the8": 898,
    "closest": 901, "runway": 912, "is2": 924, "an": 927, "old": 929, "air2": 938, "force": 942, "base": 951, "thats": 960, "now": 966, "a6": 971,
    "racetrack": 972, "with2": 996, "a7": 1000, "race2": 1001, "on": 1009, "you": 1021, "see": 1022, "a8": 1029, "plane": 1030, "with3": 1041, "no": 1044,
    "engines2": 1050, "doesnt": 1060, "drop": 1067, "like": 1075, "a9": 1079, "rock": 1080, "it2": 1100, "glides": 1103, "trading": 1125, "height": 1132, "for2": 1138,
    "distance": 1142, "its": 1160, "like2": 1163, "coasting": 1167, "on2": 1178, "a10": 1180, "bike": 1181, "without": 1189, "pedalling": 1196, "you2": 1220, "can": 1222,
    "go": 1226, "a11": 1229, "long": 1230, "way": 1240, "but": 1248, "only": 1253, "downhill": 1259, "and3": 1278, "only2": 1282, "once": 1289, "coming": 1306,
    "in4": 1312, "too": 1314, "high": 1318, "the9": 1334, "captain2": 1336, "tips": 1346, "the10": 1352, "jet3": 1354, "sideways": 1361, "a12": 1386, "glider": 1388,
    "trick": 1397, "to2": 1404, "drop2": 1406, "height2": 1412, "without2": 1419, "speeding": 1425, "up": 1435, "the11": 1443, "wheels": 1445, "hit": 1455, "the12": 1468,
    "nose": 1471, "wheel": 1480, "collapses": 1488, "and4": 1511, "the13": 1515, "jet4": 1517, "scrapes": 1524, "to3": 1532, "a13": 1534, "stop": 1535, "just": 1545,
    "short": 1551, "of5": 1557, "the14": 1558, "crowd": 1560, "nobody": 1578, "is3": 1588, "seriously": 1591, "hurt": 1604, "and5": 1618, "the15": 1621, "first": 1623,
    "officer": 1632, "he": 1656, "used": 1659, "to4": 1665, "be": 1667, "stationed": 1670, "at3": 1682, "that": 1684, "exact": 1688, "base2": 1698, "the16": 1714,
    "jet5": 1715, "is4": 1722, "repaired": 1726, "and6": 1748, "flies2": 1753, "passengers": 1762, "for3": 1778, "another": 1781, "twentyfive": 1787, "years": 1802, "its2": 1818,
    "nickname": 1822, "the17": 1834, "gimli": 1838, "glider2": 1847, "and7": 1863, "the18": 1866, "most": 1868, "famous": 1873, "finish": 1885, "that2": 1893, "racetrack2": 1896,
    "ever": 1910, "saw": 1915, "wasnt": 1923, "a14": 1930, "car2": 1931, "it3": 1952, "was": 1954, "a15": 1958, "jet6": 1959,
}

SHOTS = {1: (0, 188, "golden"), 2: (188, 304, "day"), 3: (304, 342, "day"), 4: (342, 442, "day"), 5: (442, 637, "day"), 6: (637, 761, "day"), 7: (761, 821, "day"), 8: (821, 882, "day"), 9: (882, 969, "golden"), 10: (969, 1019, "golden"), 11: (1019, 1158, "day"), 12: (1158, 1304, "day"), 13: (1304, 1441, "golden"), 14: (1441, 1576, "golden"), 15: (1576, 1616, "golden"), 16: (1616, 1712, "golden"), 17: (1712, 1816, "day"), 18: (1816, 1861, "golden"), 19: (1861, TOTAL, "golden")}
XFADE = {4: 8, 5: 8, 6: 8, 7: 8, 8: 8, 9: 10, 11: 8, 12: 8, 13: 8, 16: 8, 17: 10, 18: 10}
FLASH = fr(188)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["one"] - 3, W["tips"] - 4, W["and4"] - 2, W["it3"] - 3]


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
