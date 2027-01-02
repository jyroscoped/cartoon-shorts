# jumbocut: "21 Elephants vs the Brooklyn Bridge" (RESULT)

The short cut of `jumbo` (test of length: 41.7 s against 66.4 s, same picture world, its own script, voice and mix).

| Item | Value |
|---|---|
| Duration | 41.733 s, 1252 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 148 words in 40.8 s, 3.63 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: 8.0 to 11.3 LU in every section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 1 (planned) |
| Verifier round 1 | mean 7.8: day 8, golden 8.5, lighting 8, ink 8, textures 7.5, characters 7, depth 8, composition 7.5 |
| Hook check (v3) | passed: elephant mid-step and growing at frame 0, "elephants marched" spoken by 1.2 s |
| Payoff | "each giant cable is really a bundle of more than five thousand steel wires" at 16.4 s (39 %) |
| Leads | Barnum: our own caricature, no likeness |
| Final | `out/jumbocut/final.mp4` |

POPS frame 730 is the planned change of picture 3 frames before "entire" (the ringmaster pulls the girl off her feet).

## Verifier
One round (no area under 5, hook passed, so no round 2). Fixed after it and checked by eye, NOT scored again: both hands
now hold the braid (it ended at the ringmaster's face), and the elephant's curled trunk no longer crosses its mouth and tusk.

## Not done
From the verifier's list: the herd behind the lead elephant is mostly hidden in the hook, the wire bundle (about frame
600) is cropped on an empty sky, and the rusty wire overlaps the ear near the end. `jumbo` has the braid and trunk as
they were before the fix.

## Publishing
- Uploaded PRIVATE on 2026-12-31: https://youtube.com/shorts/C5WVlsE0_xA
- Thumbnail NOT set (the video is not uploaded): use frame 1190, `out/jumbocut/thumbnail.jpg`.
- PUBLISH_AT: 2026-12-27 10:00 PT (planned; at least 24 h after jumbo)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 1190, file `out/jumbocut/thumbnail.jpg`; not sent on 2026-12-31, YouTube's thumbnail limit was reached. Later: `python scripts/youtube_upload.py thumbnail jumbocut`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); accepted by YouTube, picture not checked (the short is still private).
