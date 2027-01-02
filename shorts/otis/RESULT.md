# otis: "Going Down? Not This Time" (RESULT)

| Item | Value |
|---|---|
| Duration | 64.000 s |
| Size | 1920 frames at 30 fps, 1080x1920, h264 + AAC 48 kHz stereo |
| Words / speed | 245 words, 3.88 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.7 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 9.0 to 10.7 LU per section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 6, all planned |
| POPS frames | 300, 756, 872, 1047, 1242, 1417: camera cuts inside a shot |
| Verifier round 1 | overall 6.4: day 6, golden 7, lighting 6, ink 7, textures 6, characters 6, depth 7, composition 6 |
| Verifier round 2 | overall 6.4: day 7, golden 7, lighting 6, ink 7, textures 6, characters 6, depth 6, composition 6 |
| Payoff | "You see," (the spring and the teeth) at about 34 s |
| Lead | Elisha Otis: our own caricature, no likeness |
| Final | `out/otis/final.mp4` |

## Verifier
Round 1 called 465, 887 and 1890 broken (the spring looked like handlebars, the axe was hidden): fixed with a big spring held
overhead, an axe drawn in front, and a lighter warehouse wall. Round 2 called 50, 80, 465 and 1890 broken: afterwards the frayed
rope was lined up, the speed lines removed, the spring redrawn, the last shot reframed, the fair's drop filmed from below, and the
pulley became a wheel. Those last fixes were seen by eye only and NOT scored again.

## Not done
The front row at the fair cheers but faces the camera, not Otis; no steel doors in the modern lift; no rim light or long shadows at
the wagon; the helper stays upright while he swings; the sawmill shot (162-215) keeps its people small.

## How it is built
- Places: a warehouse, a sawmill, a workshop, the 1854 fair hall, a shop street with its lift, New York, Paris, a lift today, two diagrams.
- Score and SFX: our own, synthesized.

## Notes
- No shared code changed.
- Left in place (outside `out/`, FULL AUTO rule): `audio/otis/stem_*.wav`, `mix.wav`, `cues.md`, `voice/otis/`.

## Upload
- Uploaded PRIVATE on 2026-12-31: https://youtube.com/shorts/1ZxmbTighqY
- thumbnail NOT set: frame 884, file `out/otis/thumbnail.jpg`; after the upload run `python scripts/youtube_upload.py thumbnail otis`.
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 884, file `out/otis/thumbnail.jpg`; not sent on 2026-12-31, YouTube's thumbnail limit was reached. Later: `python scripts/youtube_upload.py thumbnail otis`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); accepted by YouTube, picture not checked (the short is still private).
