# velcro: "The Dog Behind Velcro" (RESULT)

| Item | Value |
|---|---|
| Duration | 66.533 s |
| Size | 1996 frames at 30 fps, 1080x1920, h264 + AAC 48 kHz stereo |
| Words / speed | 266 words, 4.05 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 9.6 to 10.8 LU in all 14 sections |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 9, all planned |
| POPS frames | 173, 262, 548, 1040, 1068, 1408, 1584: camera cuts inside a shot; 462: his face changes on the word; 560: the hooks jolt on "grabbed" |
| Verifier round 1 | overall 6.6: day 7.5, golden 6, lighting 5.5, ink 7, textures 6.5, characters 7, depth 7, composition 6 |
| Verifier round 2 | overall 6.9: day 8, golden 7, lighting 6, ink 7, textures 6, characters 6, depth 8, composition 7 |
| Payoff | "You see," (the tug of war) at about 44 s |
| Lead | George de Mestral: our own caricature, no likeness |
| Final | `out/velcro/final.mp4` |

## Verifier
Fixed after round 1: open hook tips, the moon behind the peaks, round stars, the flower and post behind the figures, wider framing
in the mountains. Fixed after round 2, seen by eye only and NOT scored again: hooks rooted in the burr, the scratching leg, the
astronaut's arms and card, a person hidden behind another, the dog's feet on the path.

## Not done
The night meadow is still rather bright; the tug-of-war pullers stand upright; dust puffs overlap as see-through circles.

## How it is built
- Places: alpine meadow, chalet, study, a street and a workshop in Lyon, the hook-and-loop close-ups, the moon.
- Score: our own waltz in G major. SFX synthesized.

## Notes
- Shared code changed: `src/engine/toon.ts` (`arm` option: sleeve ink for a pale jacket).
- Left in place (outside `out/`, FULL AUTO rule): `audio/velcro/stem_*.wav`, `mix.wav`, `__pycache__`, `voice/velcro/`.

## Upload
- Uploaded PRIVATE on 2026-12-31: https://youtube.com/shorts/ssUy4-XOkXE
- thumbnail NOT set: frame 60, file `out/velcro/thumbnail.jpg`; after the upload run `python scripts/youtube_upload.py thumbnail velcro`.
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 60, file `out/velcro/thumbnail.jpg`; not sent on 2026-12-31, YouTube's thumbnail limit was reached. Later: `python scripts/youtube_upload.py thumbnail velcro`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); accepted by YouTube, picture not checked (the short is still private).
