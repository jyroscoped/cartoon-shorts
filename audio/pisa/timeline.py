# Picture timeline mirrored (read-only) from src/videos/pisa/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 2070
DUR = TOTAL / FPS            # 69.0 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = {
    "italys": 0, "most": 9, "famous": 17, "tower": 29, "started": 39, "falling": 50, "over": 61, "before": 70, "was": 80, "finished": 85, "war": 111,
    "saved": 121, "y1173": 144, "city": 194, "pisa": 203, "starts": 212, "building": 222, "gleaming": 236, "marble": 249, "bell": 262,
    "tower2": 268, "few": 286, "floors": 292, "up": 304, "starts2": 312, "lean": 323, "ground": 340, "underneath": 351, "soft": 370, "clay": 382,
    "sand": 394, "foundation": 422, "only": 445, "three": 454, "metres": 462, "deep": 472, "then": 483, "pisa2": 487, "goes": 496, "war2": 507,
    "builders": 534, "down": 546, "tools": 554, "for": 567, "almost": 572, "hundred": 584, "years": 598, "while": 615, "theyre": 617, "gone": 622,
    "soft2": 642, "ground2": 652, "squeezes": 662, "down2": 676, "firms": 687, "up2": 698, "when": 706, "come": 712, "back": 720, "towers": 736,
    "still": 747, "standing": 753, "carry": 775, "fix": 799, "lean2": 809, "build": 832, "new": 842, "floors2": 847, "taller": 857, "short": 874,
    "side": 883, "now": 902, "not": 913, "just": 919, "leaning": 925, "curved": 948, "like": 962, "banana": 968, "luckily": 988, "never": 1004,
    "falls": 1010, "down3": 1021, "unluckily": 1036, "never2": 1058, "stops": 1064, "leaning2": 1076, "either": 1085, "y1990": 1110,
    "tipping": 1136, "far": 1151, "close": 1160, "see": 1180, "tower3": 1194, "stays": 1204, "up3": 1214, "long": 1222, "weight": 1234,
    "sits": 1243, "over2": 1251, "base": 1259, "ever": 1277, "stood": 1282, "one": 1295, "leg": 1301, "mattress": 1312, "your": 1337, "foot": 1340,
    "sinks": 1348, "tip": 1365, "more": 1385, "your2": 1393, "weight2": 1396, "lands": 1404, "side2": 1422, "more2": 1439, "leans": 1447,
    "more3": 1466, "sinks2": 1475, "more4": 1492, "leans2": 1501, "engineers": 1524, "drill": 1540, "under": 1549, "high": 1556, "side3": 1562,
    "pull": 1577, "soil": 1585, "out": 1596, "little": 1612, "time": 1624, "high2": 1640, "side4": 1648, "settles": 1659, "tower4": 1686,
    "comes": 1696, "back2": 1704, "about": 1717, "forty": 1723, "centimetres": 1732, "thats": 1757, "how": 1762, "leaned": 1769, "two": 1779,
    "hundred2": 1786, "years2": 1795, "earlier": 1803, "since": 1821, "then2": 1827, "been": 1837, "straightening": 1841, "itself": 1855,
    "very": 1874, "very2": 1884, "slowly": 1893, "speed": 1920, "leaning3": 1942, "tower5": 1952, "pisa3": 1964, "will": 1973, "stand": 1978,
    "up4": 1988, "straight": 1992, "about2": 2005, "four": 2011, "thousand": 2019, "years3": 2032}
# id: (first frame, end frame, light)
SHOTS = {1: (0, 138, "day"), 2: (138, 335, "day"), 3: (335, 480, "day"), 4: (480, 612, "golden"), 5: (612, 703, "golden"), 6: (703, 793, "day"), 7: (793, 895, "day"), 8: (895, 985, "day"), 9: (985, 1033, "golden"), 10: (1033, 1176, "day"), 11: (1176, 1274, "day"), 12: (1274, 1434, "golden"), 13: (1434, 1516, "golden"), 14: (1516, 1636, "day"), 15: (1636, 1754, "day"), 16: (1754, 1815, "day"), 17: (1815, 1910, "golden"), 18: (1910, TOTAL, "golden")}
XFADE = {3: 8, 4: 8, 5: 8, 6: 8, 8: 8, 9: 8, 10: 8, 11: 8, 12: 8, 13: 8, 14: 8, 16: 8, 17: 8, 18: 10}
FLASH = fr(138)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["few"] - 2, W["y1990"] - 2, W["four"] - 3]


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
