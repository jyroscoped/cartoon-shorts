# Narration with Kokoro-82M (Apache-2.0, offline ONNX). Renders each script line separately, joins them with
# fixed gaps, writes <outdir>/voice.wav (48 kHz mono) and <outdir>/lines.json (exact start/end of every line).
# Usage: [HOOK_SPEED=1.45] python scripts/tts_kokoro.py shorts/<name>/SCRIPT.md voice/<name> [voice=bm_george] [speed=1.0] [gap=0.18] [only_line]
import json, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

script, outdir = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "bm_george"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
gap = float(sys.argv[5]) if len(sys.argv) > 5 else 0.18
only = int(sys.argv[6]) if len(sys.argv) > 6 else 0
import os
# model folder: KOKORO_DIR, else ~/models/kokoro (kokoro-v1.0.onnx + voices-v1.0.bin from the kokoro-onnx GitHub release "model-files-v1.0")
M = os.path.join(os.environ.get("KOKORO_DIR", os.path.join(os.path.expanduser("~"), "models", "kokoro")), "")
k = Kokoro(M + "kokoro-v1.0.onnx", M + "voices-v1.0.bin")
text = open(script, encoding="utf-8").read().split("## Script", 1)[1]
lines = [re.sub(r"^\d+\.\s*", "", l).strip() for l in text.splitlines() if re.match(r"^\d+\.", l.strip())]
SAY = {"1930s": "nineteen thirties", "1809": "eighteen oh nine", "2026": "twenty twenty-six", "Chladni": "Klahdnee", "Monsieur Le Blanc": "Muhsyur Luh Blahn", "Germain": "Zhair-man", "Peigneur": "Pain-yoor", "1980": "nineteen eighty", "Penzias": "Pen-zee-us", "1964": "nineteen sixty-four", "1883": "eighteen eighty-three", "1884": "eighteen eighty-four", "1982": "nineteen eighty-two", "Roebling": "Robling", "US Army": "U.S. Army", "Army Corps": "Army Core", "Vinoly": "Vin-yoli", "Vdara": "Vuh-dahra", "Fenchurch": "Fen-church", "Eratosthenes": "Erra-TOSS-thuh-neez", "Syene": "Sigh-EE-nee", "1628": "sixteen twenty-eight", "Vasa": "Vahsa", "1783": "seventeen eighty-three", "1856": "eighteen fifty-six", "1859": "eighteen fifty-nine", "1970": "nineteen seventy", "1173": "eleven seventy-three", "1990": "nineteen ninety", "1983": "nineteen eighty-three", "Zhang Heng": "Jahng Hung", "Zhang's": "Jahng's", "Zhang": "Jahng", "year 132": "year one thirty-two", "2005": "two thousand and five", "1847": "eighteen forty-seven", "Joule": "Jool", "joule": "jool", "1900 BC": "nineteen hundred B.C.", "2014": "twenty fourteen", "ploughs": "plows", "1860": "eighteen sixty", "1654": "sixteen fifty-four", "Guericke": "Gayrikka", "Regensburg": "Raygensboorg", "1834": "eighteen thirty-four", "1995": "nineteen ninety-five", "1831": "eighteen thirty-one", "Broughton": "Brawton", "1806": "eighteen oh six", "1815": "eighteen fifteen", "1833": "eighteen thirty-three", "Martinique": "Marteeneek", "1746": "seventeen forty-six", "Musschenbroek": "Moosenbrook", "Abbe Nollet": "Abbay Nollay", "Nollet": "Nollay", "Leiden": "Lyden", "Leyden": "Lyden", "1842": "eighteen forty-two", "1845": "eighteen forty-five", "Buys Ballot": "Bowss Bahlot", "Utrecht": "Yootrekt", "Maarssen": "Mahrsen", "1955": "nineteen fifty-five", "1958": "nineteen fifty-eight", "1959": "nineteen fifty-nine", "Cockerell": "Cockrell", "Bleriot": "Blairyo", "1927": "nineteen twenty-seven", "1938": "nineteen thirty-eight", "1947": "nineteen forty-seven", "1961": "nineteen sixty-one", "1979": "nineteen seventy-nine", "1988": "nineteen eighty-eight", "2000": "two thousand", "Ig Nobel": "Ig Nobell", "1952": "nineteen fifty-two", "number 78": "number seventy-eight", "kerb": "curb", "1924": "nineteen twenty-four", "2018": "twenty eighteen", "Buckau": "Bookow", "Baden-Baden": "Bahden Bahden", "Kiel": "Keel", "1911": "nineteen eleven", "HMS Hawke": "H M S Hawk", "Hawke": "Hawk", "1851": "eighteen fifty-one", "Foucault": "Foo-koh", "Leon": "Layon", "2010": "twenty ten", "Eratosthenes": "Erra-tosthuh-neez", "Syene": "Sy-eenee", "Eiji Nakatsu": "Ay-jee Nah-kaht-soo", "Nakatsu": "Nah-kaht-soo", "Michell": "Mitchell", "draught": "draft", "Scheveningen": "Skayvuh-ning-uh", "Stevin": "Stayvin", "Petten": "Pettun", "1857": "eighteen fifty-seven", "Isambard": "Izzum-bard", "1877": "eighteen seventy-seven", "1895": "eighteen ninety-five", "1968": "nineteen sixty-eight", "1761": "seventeen sixty-one", "1700s": "seventeen hundreds", "1960s": "nineteen sixties", "Wurzburg": "Vurtsburg", "Roentgen": "Rentgun", "Fosbury": "Fozbury", "Menlo": "Menlow", "Anna Bertha": "Anna Bairta", "1839": "eighteen thirty-nine", "1760s": "seventeen sixties", "1765": "seventeen sixty-five", "1816": "eighteen sixteen", "Laennec": "Lay-neck", "1920": "nineteen twenty", "1926": "nineteen twenty-six", "1969": "nineteen sixty-nine", "1756": "seventeen fifty-six", "1888": "eighteen eighty-eight", "Smeaton": "Smeeton", "Eddystone": "Eddy-stone", "Aunt Effie": "Ant Effie", "Blondin": "Blahndin", "de Mestral": "duh Mess-trahl", "Lyon": "Lee-ohn", "MacCready": "Muh-Creedy", "1940s": "nineteen forties", "1854": "eighteen fifty-four", "1852": "eighteen fifty-two"}
def trim(a, sr, db=-45):
    e = np.abs(a) > 10 ** (db / 20)
    i = np.flatnonzero(e)
    return a[max(0, i[0] - int(0.02 * sr)): i[-1] + int(0.05 * sr)] if len(i) else a
parts, meta, t, SR = [], [], 0.0, None
for n, line in enumerate(lines, 1):
    if only and n != only:
        continue
    say = line
    for a, b in SAY.items():
        say = say.replace(a, b)
    # HOOK_SPEED (env): a faster speed for line 1 only, to keep the hook sentence under 2.5 s
    a, SR = k.create(say, voice=voice, speed=float(os.environ.get("HOOK_SPEED", speed)) if n == 1 else speed, lang="en-gb" if voice.startswith("b") else "en-us")
    a = trim(a, SR)
    meta.append({"line": n, "text": line, "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
    parts += [a, np.zeros(int(gap * SR), np.float32)]
    t += len(a) / SR + gap
y = np.concatenate(parts[:-1]) if len(parts) > 1 else parts[0]
import os; os.makedirs(outdir, exist_ok=True)
sf.write(os.path.join(outdir, "voice_24k.wav"), y, SR)
import subprocess
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(outdir, "voice_24k.wav"), "-ar", "48000", "-ac", "1", os.path.join(outdir, "voice.wav")], check=True)
os.remove(os.path.join(outdir, "voice_24k.wav"))
json.dump(meta, open(os.path.join(outdir, "lines.json"), "w"), indent=1)
w = sum(len(re.findall(r"[A-Za-z0-9'-]+", m["text"])) for m in meta)
print(f"{voice} speed {speed}: {t - gap:.2f} s, {w} words, {w / (t - gap):.2f} words/s")
