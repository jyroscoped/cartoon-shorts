# sledge: The Water Boy Was Right (RESULT)

| Item | Value |
|---|---|
| Duration | 66.500 s, 1995 frames at 30 fps |
| Size | 1080x1920, h264 + AAC, 99 MB |
| Words / speed | 251 words, 3.89 w/s (Kokoro am_michael, speed 1.34, 64.5 s of voice) |
| Loudness | -15.0 LUFS integrated, LRA 1.7 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 |
| QA pops | 3 flagged, all planned. 557: the strain beat on "harder", where the near haulers lean in and switch to pained faces. 1082: the half card settles to full size at the end of the crossfade into shot 9. 1315: the same settle for the water-bridge card in shot 12. |
| Verifier round 1 | colour day 6, colour golden 6, lighting 5, ink 6, textures 4, characters 5, depth 5, composition 5. Fixed: ropes at hand height, the stream anchored at the spout and falling past the deck edge, darker wet sand, lower crowd cameras, the tomb reframed toward the lamp, the golden sun moved front-side so the statue is lit, the closing crane tilted down onto the desert, foreground props in the shot-2 wide |
| Verifier round 2 | colour day 6, colour golden 5, lighting 5, ink 6.5, textures 5.5, characters 6, depth 6, composition 5.5. Fixed after: a half-cut cloud sprite at the top edge of the golden crane shot (clouds off in the finale) |
| Final | `out/sledge/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/sledge/music.py`, `sfx.py`, `mix.py`):
  - a D phrygian dominant desert tune at 100 bpm over a plodding haul pulse
  - silence for "a bit of a ceremony" and after "unluckily"
  - a two-note button on "years"
  - The voice sits 9.8-13.4 LU over music+SFX in all 12 sections.
- Shared fixes:
  - `scripts/tts_kokoro.py`: says "1900 BC", "2014" and "ploughs" correctly.
  - `scripts/align_words.py`: adds 1900, 2014, sledges and sandcastle.
- Not landed from round 2:
  - The haulers' arms do not grip the rope (the side push pose is the engine's).
  - The sand is still one flat yellow, and the golden wides are very orange.
  - The tomb lamp throws no visible pool of light.
  - The crowd are clones, and their eyebrows hide in the hair.
  - The horizons have no pyramids.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/sledge/stem_*.wav` and `mix.wav`. These are mix by-products and are ignored by git.
