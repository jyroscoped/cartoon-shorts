"""Write shorts/<name>/features.json: what a short IS, so YouTube results can be compared feature by feature.

  python scripts/short_features.py gimli            # one short
  python scripts/short_features.py                  # every shorts/<name>/ that has a SCRIPT.md

Automatic fields come from SCRIPT.md, RESULT.md and UPLOAD.json and are refreshed on every run. The "labels" block is
judged by Claude (vocabulary in analytics/PATTERNS.md) and is never overwritten here: a new short gets empty labels
that must be filled in before its upload.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LABELS = {"hook_type": None, "title_style": None, "ending_type": None, "year": None, "place": None,
          "mechanism": None, "danger_or_death": None, "animal_character": None,
          "thumb_source": None, "thumb_subject": None, "thumb_face_emotion": None, "thumb_text": None,
          "thumb_palette": None}


def num(pattern, text, cast=float):
    m = re.search(pattern, text)
    return cast(m.group(1)) if m else None


def features(name):
    d = ROOT / "shorts" / name
    script = (d / "SCRIPT.md").read_text(encoding="utf-8")
    title = num(r'^#\s*"([^"]+)"', script, str) if re.search(r'^#\s*"', script, re.M) else name
    lines = re.findall(r"^\d+\.\s+(.+)$", script.split("## Script", 1)[-1], re.M)
    words = sum(len(l.split()) for l in lines)
    f = {"name": name, "title": title, "title_words": len(title.split()) if title else None,
         "hook": lines[0] if lines else None, "hook_words": len(lines[0].split()) if lines else None,
         "ending": lines[-1] if lines else None, "lines": len(lines), "script_words": words}
    res = d / "RESULT.md"
    if res.exists():
        r = res.read_text(encoding="utf-8")
        n = r"(\d+(?:\.\d+)?)"
        f["duration_s"] = num(r"\| Duration \| " + n + " s", r)
        f["wps"] = num(r"\| Words / speed \| \d+ words, " + n + " w/s", r)
        f["verifier_r1"] = num(r"\| Verifier round 1 \|[^\n]*?overall " + n, r)
        f["verifier_r2"] = num(r"\| Verifier round 2 \|[^\n]*?overall " + n, r)
        if f.get("wps") and f.get("hook_words"):
            f["hook_seconds"] = round(f["hook_words"] / f["wps"], 1)
    up = d / "UPLOAD.json"
    if up.exists():
        u = json.loads(up.read_text())
        f["video_id"], f["uploaded_at"] = u.get("videoId"), u.get("uploadedAt")
    out = d / "features.json"
    old = json.loads(out.read_text(encoding="utf-8")) if out.exists() else {}
    f["labels"] = {**LABELS, **old.get("labels", {})}
    out.write_text(json.dumps(f, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    missing = [k for k, v in f["labels"].items() if v is None]
    print(f"{out.relative_to(ROOT)}" + (f"  (labels to fill: {', '.join(missing)})" if missing else ""))


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.parent.name for p in (ROOT / "shorts").glob("*/SCRIPT.md"))
    for n in names:
        features(n)
