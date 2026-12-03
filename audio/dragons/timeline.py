# Picture timeline mirrored (read-only) from src/videos/dragons/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 1980
DUR = TOTAL / FPS            # 66.00 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = {
    "how": 0, "do": 3, "you": 5, "catch": 10, "an": 18, "earthquake": 21, "that": 33, "nobody": 36, "can": 46, "feel": 49,
    "its": 64, "the": 67, "year": 69, "n132": 74, "in": 96, "china": 99, "and": 119, "the2": 123, "emperors": 126, "chief": 135,
    "astronomer": 142, "zhang": 157, "heng": 164, "has": 181, "built": 184, "something": 189, "new": 198, "a": 209, "huge": 210, "bronze": 221,
    "jar": 232, "with": 249, "eight": 254, "dragons": 259, "around": 271, "the3": 277, "top": 279, "each": 297, "holding": 303, "a2": 310,
    "bronze2": 311, "ball": 320, "in2": 329, "its2": 331, "mouth": 334, "under": 350, "every": 356, "dragon": 360, "sits": 370, "a3": 376,
    "bronze3": 377, "toad": 386, "with2": 403, "its3": 408, "mouth2": 411, "wide": 421, "open": 430, "when": 444, "the4": 446, "earth": 450,
    "shakes": 454, "one": 475, "dragon2": 479, "drops": 489, "its4": 497, "ball2": 499, "into": 508, "a4": 513, "toad2": 514, "clang": 528,
    "and2": 547, "points": 551, "to": 558, "where": 560, "the5": 564, "quake": 566, "came": 573, "from": 577, "the6": 588, "court": 590,
    "is": 598, "very": 600, "impressed": 606, "then": 626, "for": 631, "years": 634, "nothing": 645, "happens": 652, "until": 669, "one2": 674,
    "quiet": 679, "day": 686, "a5": 695, "dragon3": 698, "on": 709, "the7": 711, "west": 712, "side": 719, "lets": 725, "go": 729,
    "clang2": 747, "everybody": 764, "stops": 774, "nobody2": 794, "in3": 805, "the8": 807, "whole": 809, "capital": 814, "felt": 824, "a6": 830,
    "thing": 831, "zhangs": 844, "rivals": 855, "are": 866, "delighted": 868, "the9": 883, "great": 891, "machine": 897, "is2": 907, "broken": 909,
    "luckily": 925, "for2": 933, "zhang2": 938, "a7": 958, "messenger": 960, "rides": 971, "in4": 982, "a8": 984, "few": 985, "days": 991,
    "later": 998, "unluckily": 1010, "for3": 1022, "his": 1026, "rivals2": 1029, "the10": 1051, "messenger2": 1053, "brings": 1064, "news": 1072, "of": 1082,
    "an2": 1084, "earthquake2": 1086, "far": 1104, "away": 1111, "in5": 1120, "the11": 1123, "west2": 1125, "you2": 1141, "see": 1142, "the12": 1148,
    "ground": 1150, "didnt": 1157, "shake": 1162, "hard": 1168, "it": 1182, "shook": 1185, "far2": 1189, "inside": 1204, "the13": 1214, "jar2": 1216,
    "most": 1228, "historians": 1235, "think": 1249, "hung": 1265, "a9": 1269, "heavy": 1270, "weight": 1276, "on2": 1284, "a10": 1286, "rope": 1287,
    "its5": 1299, "like": 1301, "standing": 1305, "on3": 1314, "a11": 1317, "bus": 1318, "when2": 1339, "the14": 1342, "bus2": 1344, "jerks": 1351,
    "forward": 1358, "your": 1372, "body": 1375, "wants": 1382, "to2": 1390, "stay": 1391, "put": 1396, "so": 1403, "you3": 1407, "sway": 1411,
    "the15": 1426, "jar3": 1427, "moves": 1435, "with3": 1444, "the16": 1446, "ground2": 1448, "the17": 1468, "heavy2": 1470, "weight2": 1476, "stays": 1482,
    "behind": 1488, "and3": 1510, "that2": 1514, "tiny": 1518, "sway2": 1527, "nudges": 1537, "one3": 1547, "ball3": 1553, "out": 1561, "nobody3": 1569,
    "knows": 1579, "exactly": 1588, "what": 1600, "was": 1604, "inside2": 1608, "because": 1631, "the18": 1638, "original": 1642, "jar4": 1651, "was2": 1659,
    "lost": 1663, "but": 1679, "in6": 1682, "n2005": 1684, "scientists": 1722, "built2": 1738, "a12": 1744, "new2": 1745, "one4": 1750, "from2": 1754,
    "the19": 1758, "old": 1760, "description": 1767, "and4": 1786, "it2": 1790, "worked": 1792, "so2": 1807, "somewhere": 1810, "out2": 1820, "there": 1822,
    "the20": 1837, "worlds": 1839, "first": 1849, "earthquake3": 1857, "detector": 1866, "is3": 1876, "still": 1879, "missing": 1885, "and5": 1904, "nobody4": 1909,
    "felt2": 1917, "that3": 1923, "either": 1927,
}

SHOTS = {1: (0, 64, "golden"), 2: (64, 155, "day"), 3: (155, 209, "day"), 4: (209, 297, "day"), 5: (297, 350, "day"), 6: (350, 444, "day"), 7: (444, 588, "day"), 8: (588, 626, "day"), 9: (626, 669, "golden"), 10: (669, 764, "day"), 11: (764, 844, "day"), 12: (844, 925, "day"), 13: (925, 1010, "day"), 14: (1010, 1141, "day"), 15: (1141, 1204, "day"), 16: (1204, 1299, "day"), 17: (1299, 1426, "day"), 18: (1426, 1569, "day"), 19: (1569, 1679, "golden"), 20: (1679, 1807, "day"), 21: (1807, TOTAL, "golden")}
XFADE = { 9: 8, 10: 8, 13: 8, 15: 8, 16: 8, 17: 8, 18: 8, 19: 10, 20: 10, 21: 10 }
FLASH = fr(64)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["drops"] - 8, W["points"] - 3, W["a5"] - 2, W["nobody2"] - 2, W["far"] - 4, 1762, W["the20"] - 2]
# a bronze ball drops into a toad (story.ts DROPS: release -> clang frame)
CLANGS = [56, 524, 745, 1790]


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
