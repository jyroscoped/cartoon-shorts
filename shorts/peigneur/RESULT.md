# peigneur: "They Pulled the Plug on a Lake" (RESULT)

| Item | Value |
|---|---|
| Duration | 63.8 s |
| Size | 1914 frames at 30 fps, 1080x1920, h264 + AAC 48 kHz stereo |
| Words / speed | 253 words, 4.06 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 8.7 to 10.3 LU per section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 13, all planned |
| POPS frames | 142, 271, 366, 552, 642, 709, 740, 871, 894, 1053, 1463, 1622, 1848: camera cuts inside a shot |
| Verifier round 1 | overall 5.4: day 6, golden 6, lighting 6, ink 5, textures 5, characters 5, depth 6, composition 4 |
| Verifier round 2 | overall 5.9: day 6.5, golden 6.5, lighting 6, ink 5.5, textures 5.5, characters 6, depth 6, composition 5 |
| Payoff | "You see," (the bathtub with a salt plug) at about 34 s |
| Lead | Junius Gaddison and the driller: our own caricatures, no likeness |
| Final | `out/peigneur/final.mp4` |

## Verifier
Round 1 called 20, 405, 1000, 1335, 1575 and 1725 broken (the plug had no drain, the tower left the frame, smoke looked like cotton,
the waterfall had no pool): all redrawn. Round 2 called 875, 912, 1040 and 1482 broken: afterwards the barges were spaced out and the
splash over the hole removed, the car park reframed, the duck moved off the chain and the bath water tinted, and the wave given a thin
curling lip. Those last fixes were seen by eye only and NOT scored again.

## Not done
The miners still run stiffly and face the camera; no spray as the plug comes out; the birds over the waterfall stay small.

## How it is built
- Places: a drilling deck, the lake with its whirlpool, a salt mine, a car park, the empty lake bed, a bathtub, a cut through the salt, a canal, a waterfall.
- Score and SFX: our own, synthesized (a turning waltz in F major).

## Notes
- Shared code changed: `src/engine/toon.ts` (brows stay visible under a hat brim, smaller shock arcs), `scripts/tts_kokoro.py` and `scripts/align_words.py` (names).
- Left in place (outside `out/`, FULL AUTO rule): `audio/peigneur/stem_*.wav`, `mix.wav`, `cues.md`, `voice/peigneur/`.

## Upload
- Uploaded PRIVATE on 2027-01-01: https://youtube.com/shorts/QntINY4smsg
- thumbnail NOT set: frame 22, file `out/peigneur/thumbnail.jpg`; not sent on 2027-01-01, YouTube refused thumbnails (429) on the evening of 2026-12-31 and the ten older ones go first at 19:07 PST. Later: `python scripts/youtube_upload.py thumbnail peigneur`.
