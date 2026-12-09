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
# ---- update line ----
# libertycut plays chosen spans of the full film (story.ts WARP: [cut frame, full-film frame] anchors). Everything above
# is in the full film's frames (story.ts keeps them); here W, SHOTS, CUTS, KICKS are carried into the cut's frames.
# Words that fall in a dropped span get None-like -10**6 (sfx.py skips cues before frame 0); shots that are not in the
# cut get a zero-length range where they would have been.
import re as _re  # noqa: E402
_src = open(os.path.join(_ROOT, "src", "videos", os.path.basename(_HERE), "story.ts"), encoding="utf-8").read()
_wsrc = _re.search(r"export const WARP[^=]*= \[(.*?)\n\];", _src, _re.S).group(1)
WARP = [[tuple(int(x) for x in a) for a in _re.findall(r"\[(\d+), (\d+)\]", line)] for line in _wsrc.splitlines() if "[[" in line]


def _inv(L, keep_dropped=False):
    """full-film frame -> cut frame (None if that moment is not in the cut, unless keep_dropped: then where it would be)"""
    for seg in WARP:
        if seg[0][1] <= L <= seg[-1][1]:
            for (c0, l0), (c1, l1) in zip(seg, seg[1:]):
                if l0 <= L <= l1:
                    return c0 + (L - l0) * (c1 - c0) / max(1, l1 - l0)
    if not keep_dropped:
        return None
    for seg in WARP:
        if seg[0][1] > L:
            return seg[0][0]
    return TOTAL


W = {k: (round(_inv(v)) if _inv(v) is not None else -10 ** 6) for k, v in W.items()}
SHOTS = {i: (round(_inv(a, True)), round(_inv(b, True)), light, crowd) for i, (a, b, light, crowd) in SHOTS.items()}
CUTS = [seg[0][0] for seg in WARP[2:]]
KICKS = sorted(round(_inv(k)) for k in KICKS if _inv(k) is not None)
XFADE = {}


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def shot_at(t):
    f = t * FPS
    for i, (a, b, *_r) in SHOTS.items():
        if a <= f < b:
            return i
    return max(SHOTS)


# for the score: every word key placed where its moment sits in the cut (dropped spans collapse onto the next cut)
WK = {k: round(_inv(v, True)) for k, v in _timeline(os.path.join(_ROOT, "src", "videos", os.path.basename(_HERE), "story.ts"))["W"].items()}
