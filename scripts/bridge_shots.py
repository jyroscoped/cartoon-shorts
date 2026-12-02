# Writes out/bridge/shots.json (or argv[2]) (shot frame ranges, crossfade windows, flash) from story.ts for scripts/short_qa.py.
import json, re, sys
src = open(sys.argv[1] if len(sys.argv) > 1 else "src/videos/bridge/story.ts", encoding="utf-8").read()
shots = [{"id": int(i), "a": int(a), "b": int(b) if b != "TOTAL" else int(re.search(r"TOTAL = (\d+)", src).group(1))}
         for i, a, b in re.findall(r"\{ id: (\d+), a: (\d+), b: (\w+),", src)]
xf = {int(k): int(v) for k, v in re.findall(r"(\d+): (\d+)", re.search(r"XFADE[^=]*= \{([^}]*)\}", src).group(1))}
flash = int(re.search(r"FLASH_AT = (\d+)", src).group(1))
xfade = [[s["a"] - xf[s["id"]] // 2, s["a"] + xf[s["id"]] // 2] for s in shots if s["id"] in xf]
# planned hard cuts inside shots, and 7-frame flip kicks (SNAP / DROP1 / hammer blows)
cuts = [[int(f), int(f)] for f in re.findall(r"\{ f: (\d+), cut: true", src)]
consts = {k: float(v) for k, v in re.findall(r"(SNAP|DROP0|DROP1) = ([\d.]+)", src)}
kicks = []
m = re.search(r"const KICKS[^=]*= \[(.*?)\];", src)
if m:
    for t0, _ in re.findall(r"\[([\w.]+), ([\d.]+)\]", m.group(1)):
        f0 = round((consts[t0] if t0 in consts else float(t0)) * 30)
        kicks.append([f0, f0 + 8])
# Vasa-style story.ts: word frames in W = { name: frame, ... }, kicks as [T(W.name [+ n]), gain], cuts as { f: W.name [- n], cut: true
wm = re.search(r"export const W = \{(.*?)\};", src, re.S)
if wm:
    Wf = {k: int(v) for k, v in re.findall(r"(\w+): (\d+)", wm.group(1))}
    ev = lambda name, op, n: Wf[name] + (int(n) if op == "+" else -int(n)) if op else Wf[name]
    for name, op, n in re.findall(r"\{ f: W\.(\w+)(?: ([+-]) (\d+))?, (?:dur: \d+, )?cut: true", src):
        f0 = ev(name, op, n); cuts.append([f0, f0])
    km = re.search(r"const KICKS[^=]*= \[(.*?)\];", src, re.S)
    if km:
        for name, op, n in re.findall(r"T\(W\.(\w+)(?: ([+-]) (\d+))?\)", km.group(1)):
            f0 = ev(name, op, n); kicks.append([f0, f0 + 8])
import os
out = sys.argv[2] if len(sys.argv) > 2 else "out/bridge/shots.json"
os.makedirs(os.path.dirname(out), exist_ok=True)
json.dump({"shots": shots, "xfade": xfade, "flash": [flash, flash + 4], "planned": cuts + kicks}, open(out, "w"), indent=1)
print(len(shots), "shots", xfade, flash, "cuts", [c[0] for c in cuts], "kicks", kicks)
