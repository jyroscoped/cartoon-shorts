# usage: python scripts/wf.py <name>   the words with their frames (s x 30), a line per script line (for story.ts W)
import json, sys
W = json.load(open(f"voice/{sys.argv[1]}/words.json")); l = None; out = []
for w in W:
    s = w.get("start", w.get("s"))
    if w.get("line") != l: l = w.get("line"); out.append(f"\n{l}:")
    out.append(f"{w['word']}={round(s * 30)}" + ("*" if w.get("fallback") else ""))
print(" ".join(out), "\nend", round(W[-1].get("end", W[-1].get("e")) * 30))
