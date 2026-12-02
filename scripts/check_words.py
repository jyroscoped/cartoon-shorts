# Hand-check helper for voice/<name>/words.json: every word in script order and inside its line span, flags words
# shorter than 50 ms or longer than 3x a syllable estimate (0.2 s/syllable), and prints each word's start frame (30 fps)
# so story.ts W can be filled in. Usage: python scripts/check_words.py voice/<name>/words.json voice/<name>/lines.json
import json, re, sys
W = json.load(open(sys.argv[1], encoding="utf-8")); L = json.load(open(sys.argv[2], encoding="utf-8"))
syl = lambda w: max(1, len(re.findall(r"[aeiouy]+", w.lower().rstrip("e"))))
bad, prev = [], -1
for li in L:
    ws = [w for w in W if w["line"] == li["line"]]
    words = re.findall(r"[A-Za-z0-9'-]+", li["text"])
    assert [w["word"] for w in ws] == words, (li["line"], [w["word"] for w in ws], words)
    row = []
    for w in ws:
        d = w["end"] - w["start"]
        flag = "" if 0.05 <= d <= 3 * 0.2 * syl(w["word"]) + 0.1 else "!"
        if flag: bad.append((w["word"], round(d, 3)))
        assert w["start"] >= li["start"] - 0.16 and w["end"] <= li["end"] + 0.16 and w["start"] >= prev - 0.01, w
        prev = w["start"]
        row.append(f"{w['word']}{flag}:{round(w['start'] * 30)}")
    print(f"L{li['line']:2d} f{round(li['start'] * 30)}-{round(li['end'] * 30)}  " + " ".join(row))
print(f"{len(W)} words OK in order and inside their lines; flags: {bad}")
