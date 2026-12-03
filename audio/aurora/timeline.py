# Picture timeline mirrored (read-only) from src/videos/aurora/story.ts so every sound lands on the frame.
import json

FPS = 30
TOTAL = 2040
DUR = TOTAL / FPS            # 68.00 s
fr = lambda f: f / FPS

# key word frames (story.ts W)
W = {
    "two": 0, "telegraph": 4, "operators": 15, "once": 27, "unplugged": 35, "their": 48, "batteries": 51, "kept": 74, "chatting": 82, "powered": 101,
    "northern": 119, "lights": 127, "its": 143, "september": 149, "n1859": 164, "england": 195, "astronomer": 211, "richard": 237, "carrington": 247, "sketching": 268,
    "dark": 278, "spots": 283, "sun": 299, "suddenly": 308, "blinding": 326, "white": 338, "patches": 343, "flare": 356, "them": 373, "five": 388,
    "minutes": 395, "gone": 413, "next": 430, "night": 435, "sky": 446, "goes": 454, "wild": 460, "northern2": 482, "lights2": 490, "glow": 496,
    "red": 503, "green": 514, "as": 522, "far": 525, "south": 530, "cuba": 541, "rocky": 558, "mountains": 567, "gold": 587, "miners": 596,
    "wake": 605, "start": 617, "cooking": 624, "breakfast": 632, "they": 653, "think": 656, "morning": 664, "then": 679, "telegraphs": 684, "crazy": 698,
    "sparks": 719, "fly": 728, "operators2": 742, "zapped": 759, "at": 774, "stations": 781, "paper": 801, "tape": 808, "catches": 812, "fire": 822,
    "boston": 838, "one": 854, "operator": 861, "idea": 881, "he": 904, "asks": 908, "portland": 917, "unplug": 928, "battery": 941, "portland2": 956,
    "unplugs": 963, "boston2": 986, "unplugs2": 997, "and5": 1017, "messages": 1022, "keep": 1035, "coming": 1040, "luckily": 1054, "line": 1067, "working": 1082,
    "better": 1089, "ever": 1097, "unluckily": 1109, "running": 1136, "sky2": 1148, "nobody": 1173, "switch": 1186, "off": 1204, "you": 1218, "sun2": 1232,
    "flung": 1240, "giant": 1249, "magnetic": 1261, "cloud": 1270, "earth": 1283, "shook": 1308, "planets": 1316, "field": 1339, "shake": 1355, "wire": 1397,
    "electricity": 1418, "starts": 1433, "flow": 1442, "its4": 1461, "dynamo": 1471, "bicycle": 1487, "spin": 1510, "magnet": 1517, "wire2": 1542, "lamp": 1562,
    "lights3": 1569, "up3": 1575, "n18592": 1586, "magnet2": 1624, "whole": 1640, "planet": 1645, "wires": 1668, "crossed": 1679, "countries": 1693, "today": 1712,
    "scientists": 1726, "watch": 1740, "sun3": 1749, "clock": 1762, "so": 1782, "power": 1786, "companies": 1794, "warned": 1806, "before": 1818, "storm": 1832,
    "and11": 1848, "those": 1850, "operators3": 1862, "boston3": 1876, "portland3": 1890, "they2": 1908, "sent": 1913, "messages2": 1918, "solar": 1938, "power2": 1948,
    "ninetyfive": 1958, "years": 1973, "before2": 1978, "first": 1994, "practical": 1999, "solar2": 2014, "cell": 2024,
}

SHOTS = {1: (0, 143, "lamp", "hook"), 2: (143, 308, "day", "england"), 3: (308, 428, "day", "flare"), 4: (428, 555, "night", "sky"), 5: (555, 679, "night", "miners"), 6: (679, 774, "lamp", "sparks"), 7: (774, 837, "lamp", "fire"), 8: (837, 956, "lamp", "idea"), 9: (956, 1054, "lamp", "unplug"), 10: (1054, 1109, "lamp", "luckily"), 11: (1109, 1218, "night", "unluckily"), 12: (1218, 1355, "day", "card1"), 13: (1355, 1461, "day", "card2"), 14: (1461, 1583, "day", "card3"), 15: (1583, 1712, "day", "card4"), 16: (1712, 1848, "day", "today"), 17: (1848, 1958, "lamp", "finale"), 18: (1958, TOTAL, "day", "solar")}
XFADE = {4: 10, 5: 8, 6: 8, 12: 8, 13: 8, 14: 8, 15: 8, 16: 10, 17: 10, 18: 8}
FLASH = fr(143)
# hard cuts inside shots (story.ts CAMS cut: true)
CUTS = [W["flare"] - 3, W["five"] - 3, W["as"] - 2, W["portland"] - 2, W["boston2"] - 2, W["messages"] - 3, W["nobody"] - 2, W["so"] - 2, W["portland3"] - 2, W["they2"] - 3]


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
