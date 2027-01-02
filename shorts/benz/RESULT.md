# benz: "Mom Took the Car" (RESULT)

| Item | Value |
|---|---|
| Duration | 66.667 s, 2000 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 255 words in 65.6 s, 3.89 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: 9.9 to 10.9 LU in every section (hook 9.9, water 10.9, ending 9.9) |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 0 |
| Verifier round 1 | mean 5.9: day 6.5, golden 6, lighting 5.5, ink 5, textures 6, characters 6.5, depth 6, composition 5.5 |
| Verifier round 2 | mean 5.75: day 6.5, golden 5.5, lighting 5.5, ink 5, textures 6, characters 6.5, depth 5.5, composition 5.5 |
| Payoff | "Unluckily, it kept boiling all that water away" at 39.3 s (59 %); the gas station at 64.4 s |
| Leads | Bertha, Karl, Eugen and Richard Benz: our own caricatures, no likeness |
| Final | `out/benz/final.mp4` |

## Verifier
Two rounds, the maximum. Round 2 did not score higher than round 1, although the fixes from round 1 were in. The fixes made after round 2 were checked by eye on stills and in the final video, but NOT scored again.

- Fixed after round 1: lines through bodies, Karl read as a baker, shop boots that looked like a row of L's, cards that did not fill the frame, sunlit walls at night, floating lantern, sunken tyres, the blurred list, the pour.
- Fixed after round 2: Karl's loose third arm, hatpin / bucket / bottle now in a hand, church clock at ten past ten (it looked like an L), the whole modern car with its driver, shoes on the road, calmer greens in the meadows, fuller wide and ending shots, squint direction, dotted seam on the wall.

## Not done (verifier round 2)
Dashed ink on window frames, shutters and the pharmacy counter (the weakest area, ink 5), three-quarter cameras instead of side views at 900 and 1568, warm light pools at 1690, an onlooker's face behind the tank at 200, the grey rock at 815.

## How it is built
- Places: the Benz yard with Karl's window, the country road with its hills, the village (shoemaker, pump, pharmacy front), the parlour, the pharmacy. No words anywhere.
- Hero props: the three-wheeled car with its open engine, brass water tank, blocked pipe, garter and brake blocks; its smoke and steam.
- Score: our own road song in G major, 116 bpm. SFX synthesized.

## Notes
- Left in place (outside `out/`, FULL AUTO rule): `audio/benz/stem_*.wav`, `mix.wav` and `__pycache__`; untracked `audio/libertycut/`, `audio/pisa/`, older `voice/*` and `scripts/__pycache__/*.pyc` are not from this run.

## Upload
- Uploaded PRIVATE on 2026-12-31: https://youtube.com/shorts/l1V-IAZ06G0
- Thumbnail NOT set: frame 890, file `out/benz/thumbnail.jpg`, set it in Studio after the upload: Content > Shorts > the short > Thumbnail > Upload file.
- PUBLISH_AT: 2026-12-26 18:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 890, file `out/benz/thumbnail.jpg`; not sent on 2026-12-31, YouTube's thumbnail limit was reached. Later: `python scripts/youtube_upload.py thumbnail benz`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); public picture checked, it matches `out/benz/thumbnail.jpg` (grey difference 1.1, limit 12).
