# Picture timeline mirrored (read-only) from src/videos/franklin/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 2040
DUR = TOTAL / FPS            # 68.00 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = {
    "benjamin": 0, "franklin": 10, "once": 30, "flattened": 36, "waves": 49, "whole": 62, "pond": 70, "with": 83, "teaspoon": 96, "oil": 112,
    "hes": 126, "london": 133, "famous": 154, "scientist": 166, "tests": 185, "everything": 195, "years": 214, "sailing": 235, "fleet": 250, "noticed": 273,
    "water": 284, "behind": 292, "two": 302, "ships": 310, "strangely": 323, "smooth": 338, "captains": 359, "explanation": 373, "cooks": 406, "tipped": 424,
    "greasy": 434, "dishwater": 446, "overboard": 461, "and": 481, "roman": 493, "writer": 504, "divers": 519, "poured": 529, "oil2": 539, "sea": 553,
    "so": 572, "see": 582, "bottom": 589, "so2": 605, "windy": 616, "clapham": 633, "common": 647, "franklin2": 668, "marches": 680, "choppy": 700,
    "pond2": 711, "little": 724, "oil3": 736, "he": 746, "pours": 748, "near": 769, "side": 775, "wind": 798, "blows": 806, "straight": 817,
    "back": 826, "him": 836, "he2": 845, "walks": 847, "way": 865, "round": 871, "to": 880, "comes": 895, "from": 904, "tries": 921,
    "again": 930, "one": 944, "teaspoon2": 949, "it": 973, "spreads": 975, "spreads2": 990, "until": 1004, "perhaps": 1013, "half": 1023, "acre": 1031,
    "lies": 1038, "as": 1048, "smooth2": 1051, "mirror": 1068, "luckily": 1082, "worked": 1096, "every": 1106, "time": 1124, "unluckily": 1140, "everyone": 1159,
    "nearby": 1170, "started": 1195, "carrying": 1205, "oil4": 1220, "inside": 1227, "hollow": 1243, "walking": 1254, "stick": 1265, "ready": 1283, "pond3": 1300,
    "you": 1318, "wind2": 1332, "makes": 1338, "waves2": 1346, "grabbing": 1359, "skin": 1381, "dragging": 1398, "along": 1411, "but": 1425, "oil5": 1430,
    "spreads3": 1438, "impossibly": 1458, "thin": 1477, "film": 1485, "wind3": 1511, "cant": 1519, "grip": 1531, "on": 1538, "its": 1550, "trying": 1557,
    "crumple": 1565, "tablecloth": 1578, "buttered": 1599, "hand": 1609, "you2": 1630, "slide": 1639, "straight2": 1649, "off": 1658, "more": 1671, "hundred": 1679,
    "later": 1698, "lord": 1715, "rayleigh": 1722, "measured": 1730, "thin2": 1746, "film2": 1755, "really": 1773, "about": 1797, "one2": 1803, "molecule": 1809,
    "thick": 1825, "less": 1845, "millionths": 1859, "millimetre": 1874, "so3": 1897, "franklin3": 1900, "calmed": 1913, "half2": 1923, "acre2": 1933, "pond4": 1942,
    "with2": 1961, "layer": 1967, "one3": 1976, "molecule2": 1985, "deep": 2001,
}

SHOTS = {1: (0, 123, 'day', 'hook'), 2: (123, 214, 'day', 'london'), 3: (214, 357, 'day', 'fleet'), 4: (357, 481, 'day', 'deck'), 5: (481, 604, 'day', 'roman'), 6: (604, 746, 'day', 'march'), 7: (746, 845, 'day', 'pourNear'), 8: (845, 943, 'day', 'walk'), 9: (943, 1081, 'day', 'spread'), 10: (1081, 1139, 'day', 'luckily'), 11: (1139, 1317, 'day', 'unluckily'), 12: (1317, 1424, 'day', 'windcard'), 13: (1424, 1549, 'day', 'filmcard'), 14: (1549, 1670, 'day', 'clothcard'), 15: (1670, 1796, 'lamp', 'rayleigh'), 16: (1796, 1896, 'day', 'molecard'), 17: (1896, 2040, 'golden', 'finale')}
XFADE = { 3: 10, 5: 8, 6: 8, 12: 8, 13: 8, 14: 8, 15: 10, 16: 8, 17: 10 }
FLASH = fr(123)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W[k] - 3 for k in ['with', 'famous', 'cooks', 'choppy', 'to', 'it', 'as', 'oil4', 'ready', 'measured', 'with2']]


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
