# germain: "She Solved Napoleon's Dancing Sand" (RESULT)

| Item | Value |
|---|---|
| Duration | 68.0 s |
| Size | 2040 frames at 30 fps, 1080x1920, h264 + AAC 48 kHz stereo |
| Words / speed | 260 words, 3.92 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.3 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 8.3 to 10.5 LU per section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 13, all planned |
| POPS frames | 58, 201, 384, 941, 1350, 1496, 1755, 1866: camera cuts inside a shot; 813, 814: the candle lights the room; 1036: the professor meets her; 1641: she wins; 1979: the camera kick on "years" |
| Verifier round 1 | overall 5.7: day 6.5, night/warm 6, lighting 5, ink 6, textures 6, characters 5, depth 6, composition 5 |
| Verifier round 2 | overall 6.0: day 6.5, night/warm 6, lighting 5.5, ink 7, textures 6, characters 5.5, depth 6, composition 5.5 |
| Payoff | "You see," (the skipping rope's still spot) at 42.3 s |
| Lead | Sophie Germain: our own caricature, no likeness |
| Final | `out/germain/final.mp4` |

## Verifier
Round 1 called 86, 480, 655, 1145, 1250, 1290, 1515, 1690, 1772, 1850 and 2030 faulty. Before the final render: Napoleon's face came into the
star shot, the quill was redrawn and an open book added, the candle glow moved behind the heads, the red cross fits its page, the tower's arch
was widened, the name plates beside the gap are in frame, finer sand and two onlookers were put at the giant plate, and the beard was redrawn.

Round 2 called 86, 480, 655, 1250, 1515, 1872 and 2030 faulty. Before the final render: her portrait on the list now matches her (brown bun, gold pin, red dress),
the beard fits the frame and the official smiles, the book's page was lifted, and the unseen lamp whose shadow looked like a stain was taken out.
These last fixes were seen by eye only and NOT scored again.

## Not done
The sand at the giant plate (1515) is still coarse; the men cast no shadow in the palace shots (86, 480); the plates beside the gap are partly cut (1772).

## How it is built
- Places: a palace room, Sophie's study at night, a professor's office, the university's front, an exam room, a yard with a skipping rope, a garden with a giant plate, Paris, the tower's row of names.
- The sand is 2600 grains that really run to the still lines of the figure. New shared code: the "bicorne" hat in `src/engine/toon.ts`.
- Score and SFX: our own, synthesized (a gavotte in A minor that turns to C major, 120 bpm; the singing plate and the sand are made in code).

## Notes
- The script says the city "drew up a list": on 2027-01-01 it was not confirmed that the women's names are already on the tower (see SCRIPT.md).
- She did not go to the prize ceremony, so the medal is shown at home.
- Left in place (outside `out/`, FULL AUTO rule): `audio/germain/stem_*.wav`, `mix.wav`, `voice/germain/`.

## Upload
- Uploaded PRIVATE on 2027-01-01: https://youtube.com/shorts/1VgZfALqDlw
- thumbnail NOT set: frame 86, file `out/germain/thumbnail.jpg`; not sent on 2027-01-01, YouTube had refused peigneur's minutes before (429 uploadRateLimitExceeded). Later: `python scripts/youtube_upload.py thumbnail germain`.
