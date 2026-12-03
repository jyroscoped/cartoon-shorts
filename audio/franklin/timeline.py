# Picture timeline mirrored (read-only) from src/videos/microwave/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 1920
DUR = TOTAL / FPS            # 64.00 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = {
    "seven": 0, "hundred": 6, "and": 14, "fifty": 17, "pounds": 25, "thats": 51, "what": 56, "the": 59, "first": 61, "microwave": 71,
    "oven": 86, "weighed": 91, "and2": 106, "it": 111, "began": 113, "with": 123, "a": 126, "melted": 128, "candy": 138, "bar": 146,
    "its": 161, "n1945": 167, "in": 197, "massachusetts": 202, "percy": 226, "spencer": 238, "builds": 250, "radar": 256, "parts": 267, "for": 273,
    "the2": 279, "war": 285, "he": 295, "never": 296, "finished": 302, "school": 309, "he2": 326, "taught": 329, "himself": 334, "physics": 342,
    "from": 349, "books": 353, "his": 368, "speciality": 370, "magnetrons": 398, "the3": 424, "glowing": 427, "tubes": 437, "that": 448, "make": 451,
    "radars": 457, "invisible": 471, "waves": 482, "he3": 507, "got": 509, "his2": 514, "factory": 518, "from2": 528, "a2": 533, "hundred2": 534,
    "a3": 542, "day": 543, "to": 550, "two": 554, "thousand": 558, "six": 566, "hundred3": 571, "one": 584, "day2": 588, "standing": 594,
    "next": 603, "to2": 608, "a4": 610, "running": 611, "magnetron": 619, "he4": 644, "feels": 646, "something": 652, "warm": 660, "and3": 671,
    "sticky": 674, "in2": 684, "his3": 686, "pocket": 689, "his4": 704, "candy2": 706, "bar2": 715, "has": 723, "melted2": 727, "so": 742,
    "he5": 746, "does": 747, "what2": 753, "any": 756, "good": 760, "scientist": 765, "would": 781, "do": 784, "he6": 801, "gets": 803,
    "more": 808, "snacks": 813, "he7": 832, "holds": 834, "a5": 841, "bag": 842, "of": 850, "popcorn": 852, "kernels": 864, "up": 874,
    "to3": 876, "the4": 878, "tube": 880, "and4": 900, "they": 904, "pop": 907, "all": 915, "over": 924, "the5": 927, "lab": 929,
    "that2": 946, "same": 949, "year": 956, "his5": 968, "company": 971, "patents": 979, "a6": 989, "brandnew": 991, "way": 1002, "to4": 1007,
    "cook": 1009, "luckily": 1024, "it2": 1035, "could": 1037, "cook2": 1041, "food": 1045, "in3": 1052, "minutes": 1054, "unluckily": 1070, "it3": 1089,
    "weighed2": 1091, "as": 1098, "much": 1101, "as2": 1106, "five": 1109, "grown": 1119, "men": 1126, "and5": 1143, "needed": 1147, "its2": 1152,
    "own": 1156, "water": 1162, "pipes": 1170, "to5": 1177, "keep": 1179, "it4": 1184, "cool": 1186, "you": 1201, "see": 1203, "those": 1212,
    "invisible2": 1219, "waves2": 1230, "grab": 1239, "the6": 1248, "water2": 1250, "inside": 1258, "food2": 1268, "and6": 1278, "twist": 1282, "it5": 1289,
    "back": 1291, "and7": 1298, "forth": 1300, "billions": 1320, "of2": 1332, "times": 1334, "a7": 1343, "second": 1344, "all2": 1358, "that3": 1362,
    "twisting": 1366, "makes": 1378, "the7": 1383, "water3": 1385, "bump": 1393, "and8": 1400, "rub": 1403, "against": 1410, "everything": 1418, "around": 1426,
    "it6": 1436, "and9": 1447, "rubbing": 1451, "makes2": 1457, "heat": 1463, "its3": 1473, "like": 1476, "rubbing2": 1480, "your": 1486, "hands": 1490,
    "together": 1498, "on": 1506, "a8": 1509, "cold": 1510, "morning": 1517, "only": 1536, "very": 1541, "very2": 1555, "fast": 1561, "twenty": 1580,
    "years": 1586, "later": 1593, "a9": 1608, "microwave2": 1610, "finally": 1623, "fit": 1633, "on2": 1640, "a10": 1642, "kitchen": 1643, "counter": 1652,
    "and10": 1668, "it7": 1670, "still": 1672, "cooks": 1677, "exactly": 1687, "the8": 1700, "way2": 1702, "that4": 1708, "candy3": 1711, "bar3": 1720,
    "melted3": 1726, "and11": 1742, "percy2": 1744, "his6": 1766, "company2": 1769, "paid": 1777, "him": 1783, "the9": 1787, "usual": 1789, "reward": 1798,
    "for2": 1808, "a11": 1812, "patent": 1813, "two2": 1827, "dollars": 1831, "not": 1851, "even": 1856, "enough": 1862, "for3": 1867, "a12": 1870,
    "lifetime": 1871, "of3": 1884, "candy4": 1886, "bars": 1894,
}

SHOTS = {1: (0, 161, "day", "hook"), 2: (161, 295, "day", "factory"), 3: (295, 368, "lamp", "study"), 4: (368, 584, "day", "magnetron"), 5: (584, 704, "day", "pocket"), 6: (704, 742, "day", "melted"), 7: (742, 832, "day", "snacks"), 8: (832, 946, "day", "popcorn"), 9: (946, 1024, "day", "patent"), 10: (1024, 1070, "day", "luckily"), 11: (1070, 1201, "day", "unluckily"), 12: (1201, 1358, "day", "card1"), 13: (1358, 1473, "day", "card2"), 14: (1473, 1580, "day", "card3"), 15: (1580, 1668, "day", "kitchen"), 16: (1668, 1742, "day", "cooks"), 17: (1742, 1827, "day", "paid"), 18: (1827, TOTAL, "day", "dollars")}
XFADE = { 3: 8, 4: 8, 12: 8, 13: 8, 14: 8, 15: 10, 17: 10 }
FLASH = fr(161)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["melted"] - 2, W["percy"] - 2, W["he3"] - 2, W["water"] - 3]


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
