# catseye: "The Cat That Lit Up the Road" (RESULT)

| Item | Value |
|---|---|
| Duration | 68.4 s |
| Size | 2052 frames at 30 fps, 1080x1920, h264 + AAC 48 kHz stereo |
| Words / speed | 256 words, 3.83 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 8.2 to 10.3 LU per section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 9, all planned |
| POPS frames | 118, 184, 318, 515, 589, 842, 966, 1680: camera cuts inside a shot; 550: the dark shape turns into the cat |
| Verifier round 1 | overall 4.9: day 5, night/warm 6, lighting 5, ink 5, textures 5, characters 4, depth 5, composition 4 |
| Verifier round 2 | overall 5.8: day 6.5, night/warm 6.5, lighting 5, ink 6, textures 5.5, characters 5, depth 6, composition 5.5 |
| Payoff | "You see," (a mirror throws light away, a corner sends it back) at 38.4 s |
| Lead | Percy Shaw: our own caricature, no likeness |
| Final | `out/catseye/final.mp4` |

## Verifier
Round 1 called 16, 55, 215, 735, 905 and 1310 faulty (cut-off tail, glow over the cat's face, a stud cut by the frame, a drop that read as
paving, glass and mirrors that read as a robot face, a ball path running over the walls). All were reworked before the final render.

Round 2 (mean 5.75) still found faults. These were NOT fixed, because two rounds is the limit and no area was under 5:
- 735: the bead block is skin coloured and looks a little like a face; the mirror cups look cream, not silver.
- 1310: the yellow ball path is hard to see on the yellow paving; the corner walls look flat.
- 215: Percy's hands are not on the wheel, and the drop does not look very steep.
- 55, 215, 905: shadows on the road are lighter than the road. 1775: the blue inside of the bowl can look like water.

## Not done
The round 2 faults above.

## How it is built
- Places: a hill road over a mill town at night, tram rails, a fence, Percy's workshop, a road test, a playground corner, a wartime street, his house.
- Score and SFX: our own, synthesized (a cat walk in E minor that turns to G major, 116 bpm; purr and meow made in code).

## Notes
- "The story goes" is said in the script because accounts of the cat differ (see SCRIPT.md).
- Left in place (outside `out/`, FULL AUTO rule): `audio/catseye/stem_*.wav`, `mix.wav`, `voice/catseye/`.

## Upload
- Uploaded PRIVATE on 2027-01-01: https://youtube.com/shorts/YziKtS7H5_A
- thumbnail NOT set: frame 20, file `out/catseye/thumbnail.jpg`; not sent on 2027-01-01, YouTube had refused peigneur's minutes before (429 uploadRateLimitExceeded). Later: `python scripts/youtube_upload.py thumbnail catseye`.
