# jumbo: "Why 21 Elephants Crossed the Brooklyn Bridge" (RESULT)

| Item | Value |
|---|---|
| Duration | 66.400 s, 1992 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 255 words in 65.4 s, 3.90 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: 7.9 to 12.9 LU in every section |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 0 |
| Verifier round 1 | mean 7.8: day 8, golden 8.5, lighting 8, ink 8, textures 7.5, characters 7.5, depth 8, composition 7 |
| Hook check (v3) | passed (called weak): elephant and Barnum walking at frame 0, strange action spoken by 1.2 s |
| Payoff | "each giant cable is really a bundle of more than five thousand steel wires" at 30.3 s (46 %) |
| Leads | Barnum and Roebling: our own caricatures, no likeness |
| Final | `out/jumbo/final.mp4` |

## Verifier
One round (no area under 5, hook passed, so no round 2). The fixes made after it were checked by eye on stills and in
the final video, but NOT scored again: hook framing and gait, camels spaced out, coins arcing, cable centred, ending
with Barnum in focus and a bigger rusty wire, toes on the hind feet.

## Not done
At about frame 1230 the bundle of wires can still read as a cage, and the shadow of its platform is hard-edged.

## How it is built
- Places: the bridge deck and stairs over the East River, a circus ground, two rooms, a wire yard. No words anywhere.
- Hero props: the cut cable with its bundle of wires, the rolls of wire, the model bridge; our own elephants and camels.
- Score: our own galop. SFX synthesized.

## Notes
- The run stopped for about a day after the render (2026-12-15 15:01 PT) and was resumed on 2026-12-16 17:45 PT.
- Left in place (outside `out/`, FULL AUTO rule): `audio/jumbo/stem_*.wav`, `mix.wav` and `__pycache__`, and a small
  `C:\tmp\remotion-tmp` from failed first tries; untracked `audio/eddystone/`, `audio/libertycut/`, `audio/pisa/`, older
  `voice/*` and `scripts/__pycache__/*.pyc` are not from this run.

## Upload
- Uploaded PRIVATE on 2026-12-31: https://youtube.com/shorts/IKDjR2qHIVk
- Thumbnail NOT set: frame 800, file `out/jumbo/thumbnail.jpg`, set it in Studio after the upload: Content > Shorts > the short > Thumbnail > Upload file.
- PUBLISH_AT: 2026-12-24 10:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 800, file `out/jumbo/thumbnail.jpg`; not sent on 2026-12-31, YouTube's thumbnail limit was reached. Later: `python scripts/youtube_upload.py thumbnail jumbo`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); accepted by YouTube, picture not checked (the short is still private).
