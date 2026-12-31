# blondin: "Breakfast on a Tightrope" (RESULT)

| Item | Value |
|---|---|
| Duration | 63.733 s, 1912 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 244 words in 62.9 s, 3.88 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.8 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP, before AAC) |
| Speech margin | voice over music+SFX: 9.5 to 11.2 LU in all 18 sections |
| QA | silences 0, black 0, unplanned white 0, flat colour 0, frozen spans 0, held frames 0, pops 9, all planned |
| POPS frames | 215, 304, 404, 449, 608, 640, 686, 944, 1368: each is a camera cut inside a shot (checked frame by frame) |
| Verifier round 1 | mean 5.5: day 7, golden 5, lighting 5, ink 6, textures 5, characters 5, depth 6, composition 5 |
| Verifier round 2 | mean 6.1: day 6.5, golden 5.5, lighting 5.5, ink 6.5, textures 6, characters 6, depth 7, composition 6 (pass) |
| Payoff | "The secret was the pole" at about 41.5 s (65 %) |
| Lead | Charles Blondin: our own caricature, no likeness |
| Final | `out/blondin/final.mp4` |

## Verifier
Fixed after round 1: the falls' arc, a thinner pole, a smaller stove with real flames, twisted ropes, warmer falls and teal water
at dusk, gulls, plates and forks, closer framing. Fixed after round 2, seen by eye only and NOT scored again: smoke moved off
his face, plates clear of the hands, thicker purple limbs, bluer falls, a boat under the hook, a wider gap at the trestle.

## Not done
The pole still reads a little like a railing in the close shots; the falls at dusk stay somewhat wall-like; window ink on
the boat's cabin breaks into dashes.

## How it is built
- Places: the gorge with its falls, both rims, the rope, the tour boat, a park for the pencil and the broom, Niagara House.
- Score: our own circus galop in F major. SFX synthesized.

## Notes
- "Never fell" at Niagara is implied by the sources, not stated by one in so many words. The Smithsonian and SI Vault pages could not be opened directly.
- Shared code changed: `src/engine/toon.ts` (`stance` option), new `scripts/stills2.sh` (two previews at once).
- Left in place (outside `out/`, FULL AUTO rule): `audio/blondin/stem_*.wav`, `mix.wav`, `__pycache__`, `voice/blondin/`.

## Upload
- NOT uploaded: the YouTube token is expired or revoked (`invalid_grant`). First `python scripts/youtube_upload.py auth --no-browser`, then `python scripts/youtube_upload.py upload blondin` sends it PRIVATE, after benz, jumbo, jumbocut and lawnchair.
- Thumbnail NOT set: frame 26, file `out/blondin/thumbnail.jpg`, set it in Studio after the upload: Content > Shorts > the short > Thumbnail > Upload file.
