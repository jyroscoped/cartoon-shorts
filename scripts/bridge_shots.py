# Writes out/<name>/shots.json (shot frame ranges, crossfade windows, flash, planned cuts and kicks) from a short's
# story.ts for scripts/short_qa.py.  usage: python scripts/bridge_shots.py src/videos/<name>/story.ts out/<name>/shots.json
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from storyparse import parse  # noqa: E402

p = parse(sys.argv[1] if len(sys.argv) > 1 else "src/videos/bridge/story.ts")
out = sys.argv[2] if len(sys.argv) > 2 else "out/bridge/shots.json"
shots = [{"id": s["id"], "a": s["a"], "b": s["b"]} for s in p["SHOTS"]]
xfade = [[s["a"] - p["XFADE"][s["id"]] // 2, s["a"] + p["XFADE"][s["id"]] // 2] for s in shots if s["id"] in p["XFADE"]]
planned = [[c, c] for c in p["CUTS"]] + [[k, k + 8] for k in p["KICKS"]]
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
json.dump({"shots": shots, "xfade": xfade, "flash": [p["FLASH_AT"], p["FLASH_AT"] + 4], "planned": planned}, open(out, "w"), indent=1)
print(len(shots), "shots", xfade, p["FLASH_AT"], "cuts", p["CUTS"], "kicks", p["KICKS"])
