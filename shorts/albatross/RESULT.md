# albatross: "He Pedalled a Plane to France" (RESULT)

| Item | Value |
|---|---|
| Duration | 66.533 s |
| Size | 1996 frames at 30 fps, 1080x1920, h264 + AAC 48 kHz stereo |
| Words / speed | 256 words, 3.90 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 9.4 to 10.7 LU per section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 5, all planned |
| POPS frames | 226, 244, 1868, 1892: camera cuts inside a shot; 1251: his face changes just before "keep pedalling" |
| Verifier round 1 | overall 6.0: day 7, golden 7, lighting 5, ink 6, textures 6, characters 6, depth 6, composition 5 |
| Verifier round 2 | overall 6.6: day 7, golden 8, lighting 6, ink 7, textures 6, characters 6, depth 7, composition 6 |
| Payoff | "You see," (how a wing works) at about 43 s |
| Lead | Bryan Allen: our own caricature, no likeness |
| Final | `out/albatross/final.mp4` |

## Verifier
Round 1 called 7 frames broken: fixed the pilot behind the mast, the wingspan comparison, the tow rope, the bottle, the gull and the
desk. Round 2 called 165 and 1420 broken: both reworked afterwards (whole planes seen from above; the jet with its wings and blue
sky), with the map's coasts, the last shot's gull and the wing's arrows. Those last fixes were seen by eye only and NOT scored again.

## Not done
No rim light in the close-ups; he wears a buttoned shirt on the beach and a jersey in the air; the propeller sometimes crosses him in
the shot from behind (1477-1539).

## How it is built
- Places: the Channel, the English and French beaches, an airfield, workshop, office, snowfield, two diagram skies.
- Score and SFX: our own, synthesized.

## Notes
- No shared code changed.
- Facts not opened directly: the Time and Boeing 737 pages (see SCRIPT.md).
- Left in place (outside `out/`, FULL AUTO rule): `audio/albatross/stem_*.wav`, `mix.wav`, `__pycache__`, `voice/albatross/`.

## Upload
- Uploaded PRIVATE on 2026-12-31: https://youtube.com/shorts/t2pz_h3Nqt0
- thumbnail NOT set: frame 1648, file `out/albatross/thumbnail.jpg`; after the upload run `python scripts/youtube_upload.py thumbnail albatross`.
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 1648, file `out/albatross/thumbnail.jpg`; not sent on 2026-12-31, YouTube's thumbnail limit was reached. Later: `python scripts/youtube_upload.py thumbnail albatross`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); accepted by YouTube, picture not checked (the short is still private).
