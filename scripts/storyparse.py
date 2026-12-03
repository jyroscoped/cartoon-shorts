"""Reads a short's src/videos/<name>/story.ts: the one source of picture timing for QA and audio.

parse(path) -> dict: TOTAL, W (word frames), SHOTS [{id, a, b, light, crowd}], XFADE {id: frames}, FLASH_AT,
                     CUTS (planned hard-cut frames), KICKS (7-frame camera kick start frames)
timeline(path) -> the names audio/<name>/timeline.py has always exported (FPS, TOTAL, DUR, fr, W, SHOTS, XFADE,
                   FLASH, CUTS, KICKS, shot_t, shot_at, words), so music.py / sfx.py / mix.py need no change.
Formats understood (the ones AUTOMATE.md asks for): W = { name: frame, ... }; SHOTS rows `{ id: 1, a: 0, b: 123,
light: "day", crowd: "hook" ... }` (b may be TOTAL); XFADE = { id: frames }; FLASH_AT = n; cut keys
`{ f: W.name - n, cut: true` or `{ f: 1762, cut: true`; KICKS entries `[T(W.name + n), gain]`.
"""
import json
import re

FPS = 30


def parse(path):
    src = open(path, encoding="utf-8").read()
    total = int(re.search(r"TOTAL = (\d+)", src).group(1))
    wm = re.search(r"export const W = \{(.*?)\};", src, re.S)
    W = {k: int(v) for k, v in re.findall(r"(\w+): (\d+)", wm.group(1))} if wm else {}

    def ev(name, op, n):
        return W[name] + ((int(n) if op == "+" else -int(n)) if op else 0)

    shots = []
    for m in re.finditer(r"\{ id: (\d+), a: (\w+), b: (\w+),([^}]*)\}", src):
        i, a, b, rest = m.groups()
        light = re.search(r'light: "(\w+)"', rest)
        crowd = re.search(r'crowd: "(\w+)"', rest)
        shots.append({"id": int(i), "a": total if a == "TOTAL" else int(a), "b": total if b == "TOTAL" else int(b),
                      "light": light.group(1) if light else None, "crowd": crowd.group(1) if crowd else None})
    xm = re.search(r"XFADE[^=]*= \{([^}]*)\}", src)
    xfade = {int(k): int(v) for k, v in re.findall(r"(\d+): (\d+)", xm.group(1))} if xm else {}
    flash = int(re.search(r"FLASH_AT = (\d+)", src).group(1))
    cuts = [int(f) for f in re.findall(r"\{ f: (\d+), (?:dur: \d+, )?cut: true", src)]
    cuts += [ev(*c) for c in re.findall(r"\{ f: W\.(\w+)(?: ([+-]) (\d+))?, (?:dur: \d+, )?cut: true", src)]
    kicks = []
    km = re.search(r"const KICKS[^=]*= \[(.*?)\];", src, re.S)
    if km:
        kicks = [ev(*k) for k in re.findall(r"T\(W\.(\w+)(?: ([+-]) (\d+))?\)", km.group(1))]
        kicks += [round(float(t) * FPS) for t in re.findall(r"\[([\d.]+), [\d.]+\]", km.group(1))]
    return {"TOTAL": total, "W": W, "SHOTS": shots, "XFADE": xfade, "FLASH_AT": flash,
            "CUTS": sorted(cuts), "KICKS": sorted(kicks)}


def timeline(path):
    p = parse(path)
    total = p["TOTAL"]
    shots = {s["id"]: (s["a"], s["b"], s["light"], s["crowd"]) for s in p["SHOTS"]}
    fr = lambda f: f / FPS  # noqa: E731

    def shot_t(i):
        a, b = shots[i][:2]
        return fr(a), fr(b)

    def shot_at(t):
        f = t * FPS
        for i, (a, b, *_r) in shots.items():
            if a <= f < b:
                return i
        return max(shots)

    def words(path):
        """voice/<name>/words.json as [{"s", "e", "w"}] (our file stores start/end/word)"""
        return [{"s": w.get("s", w.get("start")), "e": w.get("e", w.get("end")), "w": w.get("w", w.get("word"))}
                for w in json.load(open(path, encoding="utf-8"))]

    return {"FPS": FPS, "TOTAL": total, "DUR": total / FPS, "fr": fr, "W": p["W"], "SHOTS": shots,
            "XFADE": p["XFADE"], "FLASH": fr(p["FLASH_AT"]), "CUTS": p["CUTS"], "KICKS": p["KICKS"],
            "shot_t": shot_t, "shot_at": shot_at, "words": words}
