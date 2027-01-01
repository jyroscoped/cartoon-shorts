# pigeons: "They Blamed the Pigeons" (RESULT)

| Item | Value |
|---|---|
| Duration | 68.0 s |
| Size | 2040 frames at 30 fps, 1080x1920, h264 + AAC 48 kHz stereo |
| Words / speed | 265 words, 3.90 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 8.6 to 10.6 LU per section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 17, all planned |
| POPS frames | 54, 118, 166, 272, 390, 594, 648, 729, 803, 926, 1370, 1657, 1860, 1924: camera cuts inside a shot; 660: the torch reveals the pigeons; 1862, 1906: television snow and hiss lines |
| Verifier round 1 | overall 7.1: day 7.5, night/warm 7.5, lighting 7, ink 7, textures 7.5, characters 6.5, depth 7.5, composition 6 |
| Verifier round 2 | overall 7.4: day 8, night/warm 7.5, lighting 7, ink 7, textures 7.5, characters 7.5, depth 7.5, composition 6.5 |
| Payoff | "You see," (the universe as a cooling oven) at 38.2 s |
| Lead | Arno Penzias: our own caricature, no likeness |
| Final | `out/pigeons/final.mp4` |

## Verifier
Round 1 called 135, 750, 790, 880, 945, 1060, 1385 and 1745 broken (hidden feet, floating birds and droppings, a man who seemed to stand
inside the oven, a ribbon over a chin): all fixed, and the horn, line-up and television shots reframed. Round 2 called 405, 750, 945, 1390, 1455,
1674, 1745, 1940 and 1988 broken: afterwards the droppings became round blobs on the walls, the arrows pour into the horn, the cooling
oven shot got a moon to stand on, the television a rug, the phone was made smaller, the city windows and the last shot were redrawn.
Those last fixes were seen by eye only and NOT scored again.

## Not done
The thermometer is not attached to the receiver (560); the men are small in the "from everywhere" shot (1455).

## How it is built
- Places: a police line-up, the horn antenna on its hill, the inside of the horn, the receiver cabin, a farm road, a kitchen oven, deep space, the Princeton office, a stage, a museum.
- Score and SFX: our own, synthesized (a detective swing in D minor that turns to D major).

## Notes
- How the pigeons finally went is left out on purpose (see SCRIPT.md).
- Left in place (outside `out/`, FULL AUTO rule): `audio/pigeons/stem_*.wav`, `mix.wav`, `cues.md`, `voice/pigeons/`, and the scratch entry `src/videos/pigeons/preview.tsx` (not committed).

## Upload
- Uploaded PRIVATE on 2027-01-01: https://youtube.com/shorts/PRlEaLtYj-Q
- thumbnail NOT set: frame 882, file `out/pigeons/thumbnail.jpg`; not sent on 2027-01-01, YouTube refused thumbnails (429) on the evening of 2026-12-31 and the ten older ones go first at 19:07 PST. Later: `python scripts/youtube_upload.py thumbnail pigeons`.
