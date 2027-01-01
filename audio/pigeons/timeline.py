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
_st = open(os.path.join(_ROOT, "src", "videos", os.path.basename(_HERE), "story.ts"), encoding="utf8").read()
C1, C2, C2B, C3, C5, C8, C9, C10, C11, C13, C19, C22, C25, C26 = (int(_re.search(rf"\bCUT{k} = (\d+)", _st).group(1)) for k in "1 2 2B 3 5 8 9 10 11 13 19 22 25 26".split())
