# eddystone: "The Lighthouse That Outlived Its Rock" (RESULT)

| Item | Value |
|---|---|
| Duration | 68.200 s, 2046 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 253 words in 67.1 s, 3.77 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 9.7, reef 10.3, towers 10.3, study 10.9, oak 10.3, yard 10.3, navy 10.4, storms 9.6, blocks 10.8, course 10.7, shake 10.1, new tower 10.4, ending 10.0 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0; 4 pop frames, all planned |
| Verifier round 1 | mean 6.3: day 7, golden/night 7, lighting 6, ink 6.5, textures 6, characters 5.5, depth 6.5, composition 6 (no round 2 needed: mean >= 6, no area under 5) |
| Payoff | "Unluckily, the rock didn't" at 38.9 s (57 %); the stump that stayed at 63.9 s |
| Lead | John Smeaton: our own caricature (tricorne, teal coat), no likeness |
| Final | `out/eddystone/final.mp4` |

## Pops
- 569: Smeaton's thought bubble closing at the end of its shot.
- 1364, 1366: the jigsaw card popping in.
- 1483: the whole ring of stones turns gold on "them all".

## Fixed after the first final render
- Frames 1287-1299 were a flat dark plum: the jigsaw shot's camera started outside the room. The QA script calls a frame black only under 4 % luma, so it listed 1299 as a pop and nothing more. The camera now starts inside, the chunk was re-rendered, and no unplanned frame is flat (luma spread under 0.09) any more. For the next shorts: look at the first and last frame of every shot, not only the middle.

## Not done (verifier round 1)
A bigger keeper or closer camera at 4 and 60, a visibly undercut rock at 1555, a repeated rock strip at 244, sea glitter at 2030.

## How it is built
- Places: the reef with its three towers (wood, wood, stone), Smeaton's study, the windy oak, the stone yard, the quay, Plymouth Hoe, a beach with toy blocks, a play room with a jigsaw. No words anywhere.
- Hero props: the striped tower, its dovetailed ring of stones, the great wave, the burning tower, the tower's top half on its sling.
- Score: our own sea song in D minor. SFX synthesized.

## Notes
- Removed `src/sandboxes/ed/` (outside `out/`): my own untracked preview entry, made in this run.
- Left in place (outside `out/`, FULL AUTO rule): `audio/eddystone/stem_*.wav`, `mix.wav` and `__pycache__`; untracked `audio/libertycut/`, `audio/pisa/`, `voice/*`, `scripts/__pycache__/*.pyc` are not from this run.

## Upload
NOT uploaded: YouTube answered `uploadLimitExceeded` on 2026-12-15 05:08 PT (nothing was sent). `python scripts/youtube_upload.py upload eddystone` sends it PRIVATE once the limit resets. Thumbnail NOT set: frame 1112, file `out/eddystone/thumbnail.jpg`, set it in Studio after the upload: Content > Shorts > the short > Thumbnail > Upload file.
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/C3UFwPt1bDI; thumbnail set in Studio.
- PUBLISH_AT: 2026-12-24 18:00 PT (planned)
