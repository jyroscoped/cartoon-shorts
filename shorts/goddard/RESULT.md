# goddard: "The Apology That Took 49 Years" (RESULT)

| Item | Value |
|---|---|
| Duration | 69.933 s, 2098 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 254 words in 69.4 s, 3.66 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.3 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 9.9, boy 10.4, editor 10.5, tank 10.8, night 10.4, farm 10.4, flight 9.6, cards 11.8, skate 10.4, moon 9.5, sorry 10.9, ending 9.6 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 5 (0 %); 5 pop frames, all planned |
| Verifier round 1 | mean 6.0: day 7.5, golden 4.5, lighting 6.5, ink 6, textures 5.5, characters 5.5, depth 7, composition 5.5 |
| Verifier round 2 | mean 6.4: day 7.5, golden 5.5, lighting 6.5, ink 6.5, textures 6, characters 6, depth 7, composition 6.5 |
| Payoff | "Luckily, it flew" at 36.8 s (53 %); the apology at 63.8 s |
| Lead | Robert Goddard: our own caricature (brown coat, moustache), no likeness |
| Final | `out/goddard/final.mp4` |

## Pops
- 148, 392, 447, 1995: thought bubbles closing at the end of their shot (5-frame scale-down). Looked at frame by frame.
- 1248: the rocket card popping in.

## Not done (from verifier round 2, no round 3 in the process)
Golden rim light on the cherry-tree canopy, finer branches, thicker astronaut limbs, varied ink widths on props, more cabbage leaves, a bigger rocket in the bubble at 370.

## How it is built
- Places: a 1920 New York street, the newspaper office, the cherry tree, the Clark lab with its vacuum tank, the workshop at night, Aunt Effie's snowy farm, a park with a skateboarder, the Florida pad, the Moon. No words anywhere (the newspapers only carry grey lines and a picture).
- Hero props: the vacuum tank with the engine inside, the 1926 pipe-frame rocket, Saturn V and its tower.
- Score: our own tune. SFX synthesized.

## Notes
- Left in place (outside `out/`, FULL AUTO rule): `audio/goddard/stem_*.wav` and `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `voice/*`, `scripts/__pycache__/*.pyc` are not from this run.

## Upload
NOT uploaded: YouTube answered `uploadLimitExceeded` on 2026-12-15 04:40 PT (nothing was sent). `python scripts/youtube_upload.py upload goddard` sends it PRIVATE once the limit resets. Thumbnail NOT set: frame 145, file `out/goddard/thumbnail.jpg`, set it in Studio after the upload: Content > Shorts > the short > Thumbnail > Upload file.
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/SiVjnwo3080; thumbnail set in Studio.
- PUBLISH_AT: 2026-12-25 18:00 PT (planned)
