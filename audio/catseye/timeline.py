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
# the extra camera cuts inside shots: C1, C2, C2B, C3 ... from story.ts
import re as _re  # noqa: E402
_src = open(os.path.join(_ROOT, "src", "videos", os.path.basename(_HERE), "story.ts"), encoding="utf-8").read()
for _n, _v in _re.findall(r"\bCUT(\d+B?) = (\d+)", _src):
    globals()["C" + _n] = int(_v)
