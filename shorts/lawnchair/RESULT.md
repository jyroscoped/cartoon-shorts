# lawnchair: "He Flew a Lawn Chair to 16,000 Feet" (RESULT)

| Item | Value |
|---|---|
| Duration | 69.733 s, 2092 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 251 words in 68.7 s, 3.65 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.3 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 9.7 to 11.5 LU in every section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 2, both planned |
| POPS frames | 879: the balloons turn into beach balls on "forty-two"; 1523: the lights go out on "dark" |
| Verifier round 1 | mean 7.2: day 8, golden 8, lighting 7, ink 7, textures 6.5, characters 7, depth 7.5, composition 6.5 |
| Hook check (v3) | round 1 FAIL (he was small at 2 s), fixed, re-check PASS |
| Re-check | ink 7.5, characters 7.5, composition 7 (the other areas were not scored again) |
| Payoff | "There was only one way down. Fewer balloons." at 39.3 s (56 %) |
| Lead | Larry Walters: our own caricature, no likeness |
| Final | `out/lawnchair/final.mp4` |

## Verifier
Fixed after round 1: the pull-back waits until 2 s, the pellet gun is held up and away from his face, strings bend
around the balloons, shading seams on the balloons, brows on the cap, the shop framing. Fixed after the re-check, seen by eye
only and NOT scored again: Larry stays centred in the hook, kinked strings removed.

## Not done
The limp balloon in the shop is still hard to read; window ink is broken into dashes in the wide garden shot
(about frame 440); the jet is partly behind the balloons.

## How it is built
- Places: the sky over the coast, his garden with the Jeep and pool, an eye test, a surplus store, a cockpit, a street
  with power lines, a living room, an office, a museum. Only an eye chart has letters.
- Hero props: the garden chair with its forty-two balloons, the jet, the beach balls.
- Score: our own waltz. SFX synthesized.

## Notes
- His later life is left out on purpose (see SCRIPT.md).
- Left in place (outside `out/`, FULL AUTO rule): `audio/lawnchair/stem_*.wav`, `mix.wav`, `_cache` and `__pycache__`.

## Upload
- Uploaded PRIVATE on 2026-12-31: https://youtube.com/shorts/vYZJenhgsHI
- Thumbnail NOT set: frame 56, file `out/lawnchair/thumbnail.jpg`, set it in Studio after the upload: Content > Shorts > the short > Thumbnail > Upload file.
- PUBLISH_AT: 2026-12-27 18:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 56, file `out/lawnchair/thumbnail.jpg`; not sent on 2026-12-31, YouTube's thumbnail limit was reached. Later: `python scripts/youtube_upload.py thumbnail lawnchair`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); accepted by YouTube, picture not checked (the short is still private).
