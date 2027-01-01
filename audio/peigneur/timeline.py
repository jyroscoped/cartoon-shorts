# Picture timeline, read straight from src/videos/<this folder's name>/story.ts by scripts/storyparse.py, so every
# sound lands on the frame and nothing is copied by hand. Never edit the numbers here: edit story.ts.
# Exports FPS, TOTAL, DUR, fr, W, SHOTS {id: (a, b, light, crowd)}, XFADE, FLASH (s), CUTS, KICKS, shot_t, shot_at, words.
# Short-specific extras (e.g. CLANGS = [...]) go below the update line.
import os
import sys
_HERE = os.path.dirname(os.path.abspath(__file__))
_ROOT = os.path.dirname(os.path.dirname(_HERE))
sys.path.insert(0, os.path.join(_ROOT, "scripts"))
from storyparse import timeline as _timeline  # noqa: E402
globals().update(_timeline(os.path.join(_ROOT, "src", "videos", os.path.basename(_HERE), "story.ts")))
import re as _re
_d = os.path.join(_ROOT, "src", "videos", os.path.basename(_HERE))
_st, _he = (open(os.path.join(_d, n), encoding="utf8").read() for n in ("story.ts", "hero.ts"))
C1, C3, C4, C6, C8, C9, C10, C10B, C12, C12B, C15, C16, C20, C22, C25 = (int(_re.search(rf"\bCUT{k} = (\d+)", _st).group(1)) for k in "1 3 4 6 8 9 10 10B 12 12B 15 16 20 22 25".split())
# the frame each barge breaks the surface (hero.ts POPS)
POPS = [int(x) for x in _re.findall(r"\[-?\d+, -?\d+, (\d+)\]", _re.search(r"POPS[^=]*= (\[\[.*?\]\]);", _he).group(1))]
