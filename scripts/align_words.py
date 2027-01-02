# Word timings for a narration whose text is known (offline; pocketsphinx's English model ships in the pip wheel).
# 1. Find pauses in the audio, 2. pick the line boundaries with a DP (long pauses, line lengths that match their
# syllable counts), 3. force-align each line with pocketsphinx, 4. if a line fails, spread its words over the line's
# voiced span by syllable count (flagged "fallback": true, hand-check those).
# Writes [{"word", "start", "end", "line"}] in seconds, one entry per script word, in script order.
# Usage: python scripts/align_words.py voice/<name>/voice.wav shorts/<name>/SCRIPT.md voice/<name>/words.json [voice/<name>/lines.json]
#   lines.json (from tts_kokoro.py) gives exact line spans and skips the pause DP.
import json, re, subprocess, sys
import numpy as np
from pocketsphinx import Decoder

wav, script, out = sys.argv[1:4]
SR, HOP = 16000, 160  # 10 ms frames
NUM = {"1847": "eighteen forty seven", "1628": "sixteen twenty eight", "1783": "seventeen eighty three", "1856": "eighteen fifty six", "1859": "eighteen fifty nine", "1970": "nineteen seventy", "1173": "eleven seventy three", "1990": "nineteen ninety", "1983": "nineteen eighty three", "132": "one thirty two", "2005": "two thousand and five", "1900": "nineteen hundred", "2014": "twenty fourteen"}
VOWELS = {"AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"}
EXTRA = {"sharpener": "SH AA R P AH N ER", "1930s": "N AY N T IY N TH ER T IY Z", "1809": "EY T IY N OW N AY N", "1816": "EY T IY N S IH K S T IY N", "2026": "T W EH N T IY T W EH N T IY S IH K S", "germain": "ZH EH R M AE N", "chladni": "K L AA D N IY", "monsieur": "M AH S Y ER", "blanc": "B L AA N", "le": "L AH", "napoleon": "N AH P OW L IY AH N", "sophie": "S OW F IY", "ernst": "ER N S T", "eiffel": "AY F AH L", "dodd": "D AA D", "tyre": "T AY ER", "blackout": "B L AE K AW T", "maths": "M AE TH S", "1980": "N AY N T IY N EY T IY", "1964": "N AY N T IY N S IH K S T IY F AO R", "peigneur": "P EY N Y UH R", "gaddison": "G AE D IH S AH N", "penzias": "P EH N Z IY AH S", "1883": "EY T IY N EY T IY TH R IY", "1884": "EY T IY N EY T IY F AO R", "1982": "N AY N T IY N EY T IY T UW", "roebling": "R OW B L IH NG", "barnum": "B AA R N AH M", "jumbo": "JH AH M B OW", "ponytail": "P OW N IY T EY L", "goddard's": "G AA D ER D Z", "1920": "N AY N T IY N T W EH N T IY", "1926": "N AY N T IY N T W EH N T IY S IH K S", "1969": "N AY N T IY N S IH K S T IY N AY N", "1756": "S EH V AH N T IY N F IH F T IY S IH K S", "1888": "EY T IY N EY T IY EY T", "smeaton": "S M IY T AH N", "eddystone": "EH D IY S T OW N", "goddard": "G AA D ER D", "effie's": "EH F IY Z", "hatpin": "HH AE T P IH N", "rockfalls": "R AA K F AO L Z", "vinoly": "V IH N Y OW L IY", "vdara": "V AH D AA R AH", "fenchurch": "F EH N CH ER CH", "walkie-scorchie": "W AO K IY S K AO R CH IY", "walkie-talkie": "W AO K IY T AO K IY", "eastcheap": "IY S T CH IY P", "trumpeters": "T R AH M P AH T ER Z", "hovercraft": "HH AH V ER K R AE F T", "hovercrafts": "HH AH V ER K R AE F T S", "kettles": "K EH T AH L Z", "kitchen": "K IH CH AH N", "leiden": "L AY D AH N", "leyden": "L AY D AH N", "musschenbroek": "M UW S AH N B R UH K", "nollet": "N AA L EY", "abbe": "AE B EY", "buys": "B AW S", "ballot": "B AA L AH T", "utrecht": "Y UW T R EH K T", "maarssen": "M AA R S AH N", "cockerell": "K AA K R AH L", "bleriot": "B L EH R IY OW", "1746": "S EH V AH N T IY N F AO R T IY S IH K S", "1842": "EY T IY N F AO R T IY T UW", "1845": "EY T IY N F AO R T IY F AY V", "1955": "N AY N T IY N F IH F T IY F AY V", "1958": "N AY N T IY N F IH F T IY EY T", "1959": "N AY N T IY N F IH F T IY N AY N", "vasa": "V AA S AH", "unluckily": "AH N L AH K AH L IY", "smokiest": "S M OW K IY AH S T", "maths": "M AE TH S", "pedalling": "P EH D AH L IH NG", "zhang": "JH AA NG", "zhang's": "JH AA NG Z", "heng": "HH AH NG", "telegraphs": "T EH L AH G R AE F S", "unplugs": "AH N P L AH G Z", "ninety-five": "N AY N T IY F AY V", "1945": "N AY N T IY N F AO R T IY F AY V", "magnetrons": "M AE G N AH T R AA N Z", "magnetron": "M AE G N AH T R AA N", "radar's": "R EY D AA R Z", "dishwater": "D IH SH W AO T ER", "clapham": "K L AE P AH M", "rayleigh": "R EY L IY", "joule's": "JH UW L Z", "joule": "JH UW L", "honouring": "AA N ER IH NG", "newlyweds": "N UW L IY W EH D Z", "jiggles": "JH IH G AH L Z", "kilojoules": "K IH L OW JH UW L Z", "paperclip": "P EY P ER K L IH P", "sledges": "S L EH JH AH Z", "sandcastle": "S AE N D K AE S AH L", "1860": "EY T IY N S IH K S T IY", "1654": "S IH K S T IY N F IH F T IY F AO R", "guericke": "G EY R IH K AH", "regensburg": "R EY G AH N Z B ER G", "1834": "EY T IY N TH ER D IY F AO R", "1995": "N AY N T IY N N AY N T IY F AY V", "1831": "EY T IY N TH ER D IY W AH N", "broughton": "B R AO T AH N", "riflemen": "R AY F AH L M AH N", "1806": "EY T IY N OW S IH K S", "1815": "EY T IY N F IH F T IY N", "1833": "EY T IY N TH ER D IY TH R IY", "martinique": "M AA R T IY N IY K", "tuscany": "T AH S K AH N IY", "sawmills": "S AO M IH L Z", "1927": "N AY N T IY N T W EH N T IY S EH V AH N", "1938": "N AY N T IY N TH ER D IY EY T", "1947": "N AY N T IY N F AO R T IY S EH V AH N", "1961": "N AY N T IY N S IH K S T IY W AH N", "1979": "N AY N T IY N S EH V AH N T IY N AY N", "1988": "N AY N T IY N EY T IY EY T", "2000": "T UW TH AW Z AH N D", "1952": "N AY N T IY N F IH F T IY T UW", "78": "S EH V AH N T IY EY T", "mainstone": "M EY N S T OW N", "ig": "IH G", "gunter": "G AH N T ER", "kerb": "K ER B", "squashes": "S K W AA SH AH Z", "flettner": "F L EH T N ER", "flettner's": "F L EH T N ER Z", "buckau": "B UH K AW", "baden-baden": "B AA D AH N B AA D AH N", "baden": "B AA D AH N", "kiel": "K IY L", "1924": "N AY N T IY N T W EH N T IY F AO R", "2018": "T UW TH AW Z AH N D EY T IY N", "1911": "N AY N T IY N IH L EH V AH N", "1851": "EY T IY N F IH F T IY W AH N", "2010": "T W EH N T IY T EH N", "foucault": "F UW K OW", "eratosthenes": "EH R AH T AA S TH AH N IY Z", "syene": "S AY IY N IY", "stadia": "S T EY D IY AH", "yo-yo": "Y OW Y OW", "pantheon": "P AE N TH IY AA N", "solent": "S OW L AH N T", "titanic's": "T AY T AE N IH K S", "olympic's": "OW L IH M P IH K S", "hms": "EY CH EH M EH S", "hawke": "HH AO K", "hawke's": "HH AO K S", "pendulums": "P EH N JH AH L AH M Z", "nakatsu": "N AA K AA T S UW", "galvani": "G AE L V AA N IY", "galvani's": "G AE L V AA N IY Z", "eiji": "EY JH IY", "kingfisher's": "K IH NG F IH SH ER Z", "owl's": "AW L Z", "volta's": "V OW L T AH Z", "galvanism": "G AE L V AH N IH Z AH M", "bologna": "B AH L OW N Y AH", "1800": "EY T IY N HH AH N D R AH D", "shyest": "SH AY AH S T", "stevin": "S T EY V IH N", "scheveningen": "S K EY V AH N IH NG AH", "petten": "P EH T AH N", "bartholdi": "B AA R T AA L D IY", "smylie": "S M AY L IY", "libertycut": "L IH B ER T IY K AH T", "13's": "TH ER T IY N Z", "smylie's": "S M AY L IY Z", "lander's": "L AE N D ER Z", "sunshade": "S AH N SH EY D", "scorchie": "S K AO R CH IY", "sunbathers": "S AH N B EY DH ER Z", "trembles": "T R EH M B AH L Z", "trembled": "T R EH M B AH L D", "astronomers": "AH S T R AA N AH M ER Z", "roentgen": "R EH N T G AH N", "1857": "EY T IY N F IH F T IY S EH V AH N", "1877": "EY T IY N S EH V AH N T IY S EH V AH N", "1895": "EY T IY N N AY N T IY F AY V", "1968": "N AY N T IY N S IH K S T IY EY T", "1761": "S EH V AH N T IY N S IH K S T IY W AH N", "1700s": "S EH V AH N T IY N HH AH N D R AH D Z", "1960s": "N AY N T IY N S IH K S T IY Z", "isambard": "IH Z AH M B AA R D", "brunel": "B R UW N EH L", "fosbury": "F AA Z B ER IY", "menlo": "M EH N L OW", "wurzburg": "V ER T S B ER G", "roentgen": "R EH N T G AH N", "bertha": "B EH R T AH", "x-ray": "EH K S R EY", "x-rays": "EH K S R EY Z", "kruesi": "K R UW Z IY", "tinfoil": "T IH N F OY L", "winches": "W IH N CH AH Z", "flops": "F L AA P S", "flopped": "F L AA P T", "lamb": "L AE M", "glennis": "G L EH N IH S", "1839": "EY T IY N TH ER D IY N AY N", "vulcanised": "V AH L K AH N AY Z D", "1760s": "S EH V AH N T IY N S IH K S T IY Z", "1765": "S EH V AH N T IY N S IH K S T IY F AY V", "wheezed": "W IY Z D", "1816": "EY T IY N S IH K S T IY N", "laennec": "L EY N EH K", "rene": "R AH N EY", "stethoscope": "S T EH TH AH S K OW P", "chest-looker": "CH EH S T L UH K ER", "blondin": "B L AA N D IH N", "colcord": "K AA L K ER D", "omelette": "AA M L AH T", "blindfolded": "B L AY N D F OW L D IH D", "wheelbarrow": "W IY L B EH R OW", "mestral": "M EH S T R AA L", "lyon": "L IY OW N", "velcro": "V EH L K R OW", "burrs": "B ER Z", "maccready": "M AH K R IY D IY", "pedalled": "P EH D AH L D", "snowshoe": "S N OW SH UW", "1940s": "N AY N T IY N F AO R T IY Z", "1854": "EY T IY N F IH F T IY F AO R", "1852": "EY T IY N F IH F T IY T UW", "otis": "OW T IH S", "partway": "P AA R T W EY", "ten-year-old": "T EH N Y IH R OW L D"}  # pronunciations missing from cmudict

text = open(script, encoding="utf-8").read().split("## Script", 1)[1]
lines = [re.sub(r"^\d+\.\s*", "", l).strip() for l in text.splitlines() if re.match(r"^\d+\.", l.strip())]
USED = {q for l in lines for w in re.findall(r"[A-Za-z0-9'-]+", l.replace("’", "'")) for q in (w.lower(), *NUM.get(w, w).lower().replace("-", " ").split())}
EXTRA = {w: p for w, p in EXTRA.items() if w in USED}  # each add_word(update=True) is slow, so skip words not in this script
dec = Decoder(samprate=SR, bestpath=False)
for w, p in EXTRA.items():
    if dec.lookup_word(w) is None:
        dec.add_word(w, p, True)
L = []  # per line: list of (display word, [tokens], syllables)
for line in lines:
    ws = []
    for w in re.findall(r"[A-Za-z0-9'-]+", line.replace("’", "'")):
        toks = NUM.get(w, w).lower().replace("-", " ").split()
        miss = [t for t in toks if dec.lookup_word(t) is None]
        if miss:
            sys.exit(f"missing pronunciations, add to EXTRA: {miss}")
        syl = sum(sum(ph.rstrip("012") in VOWELS for ph in dec.lookup_word(t).split()) or 1 for t in toks)
        ws.append((w, toks, syl))
    L.append(ws)

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
n = len(x) // HOP
db = 20 * np.log10(np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-9)
voiced = db > max(db.max() - 40, np.percentile(db, 20) + 6)
idx = np.flatnonzero(voiced)
v0, v1 = idx[0], idx[-1] + 1
# pauses: unvoiced runs inside the speech, as (start, end) frames
gaps, i = [], v0
while i < v1:
    if not voiced[i]:
        j = i
        while j < v1 and not voiced[j]:
            j += 1
        if j - i >= 4:
            gaps.append((i, j))
        i = j
    else:
        i += 1

N = len(L)
if len(sys.argv) <= 4:  # lines.json gives exact spans, no pause DP needed
    # DP: choose len(L)-1 gaps as line boundaries
    syl = np.array([sum(s for *_, s in ws) for ws in L], float)
    rate = (v1 - v0) / syl.sum()  # frames per syllable
    G, N = len(gaps), len(L)
    if G < N - 1:
        sys.exit(f"only {G} pauses found for {N} lines")
    cuts = [v0] + [(a + b) / 2 for a, b in gaps] + [v1]
    INF = 1e18
    cost = np.full((N, G + 2), INF); back = np.zeros((N, G + 2), int)
    def lc(k, a, b):  # line k spans cut a..b
        d, e = cuts[b] - cuts[a], syl[k] * rate
        return ((d - e) / e) ** 2 - (0 if b == G + 1 else 0.02 * (gaps[b - 1][1] - gaps[b - 1][0]))
    for b in range(1, G + 2):
        cost[0, b] = lc(0, 0, b)
    for k in range(1, N):
        for b in range(k + 1, G + 2):
            for a in range(k, b):
                c = cost[k - 1, a] + lc(k, a, b)
                if c < cost[k, b]:
                    cost[k, b], back[k, b] = c, a
    bounds, b = [G + 1], G + 1
    for k in range(N - 1, 0, -1):
        b = back[k, b]; bounds.append(b)
    bounds = [0] + bounds[::-1]
spans = []
if len(sys.argv) > 4:
    spans = [(round(m["start"] * 100), round(m["end"] * 100)) for m in json.load(open(sys.argv[4]))]
for k in range(N if not spans else 0):
    a, b = bounds[k], bounds[k + 1]
    s = v0 if a == 0 else gaps[a - 1][1]
    e = v1 if b == G + 1 else gaps[b - 1][0]
    spans.append((s, e))

def align(ws, s, e):
    pad = 15
    lo, hi = max(0, s - pad), min(n, e + pad)
    d = Decoder(samprate=SR, bestpath=False)
    for w, p in EXTRA.items():
        if d.lookup_word(w) is None:
            d.add_word(w, p, True)
    flat = [t for _, ts, _ in ws for t in ts]
    d.set_align_text(" ".join(flat))
    d.start_utt(); d.process_raw(pcm[lo * HOP * 2: hi * HOP * 2], full_utt=True); d.end_utt()
    seg = d.seg()
    if seg is None:
        return None
    segs = [q for q in seg if q.word not in ("<s>", "</s>", "<sil>", "[NOISE]") and not q.word.startswith("+")]
    if len(segs) != len(flat):
        return None
    res, k = [], 0
    for w, ts, _ in ws:
        res.append((w, (lo + segs[k].start_frame) / 100, (lo + segs[k + len(ts) - 1].end_frame + 1) / 100))
        k += len(ts)
    return res

out_words, fb = [], 0
for li, (ws, (s, e)) in enumerate(zip(L, spans), 1):
    r = align(ws, s, e)
    used_fb = r is None
    if used_fb:
        fb += 1
        tot, t = sum(q for *_, q in ws), s / 100
        r = []
        for w, _, q in ws:
            d = (e - s) / 100 * q / tot
            r.append((w, t, t + d)); t += d
    for w, a, b in r:
        o = {"word": w, "start": round(a, 3), "end": round(b, 3), "line": li}
        if used_fb:
            o["fallback"] = True
        out_words.append(o)
json.dump(out_words, open(out, "w", encoding="utf-8"), indent=1)
print(f"{len(out_words)} words in {N} lines, {out_words[0]['start']:.2f}-{out_words[-1]['end']:.2f} s, "
      f"{N - fb} lines aligned, {fb} fallback -> {out}")
for li, (s, e) in enumerate(spans, 1):
    print(f"  line {li:2d} {s / 100:6.2f}-{e / 100:6.2f}")
