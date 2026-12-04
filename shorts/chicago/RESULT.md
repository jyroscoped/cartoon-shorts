# chicago: The Guests Never Noticed (RESULT)

| Item | Value |
|---|---|
| Duration | 68.500 s, 2055 frames at 30 fps |
| Size | 1080x1920, h264 + AAC, 140 MB |
| Words / speed | 250 words, 3.76 w/s (Kokoro am_michael, speed 1.32, 66.4 s of voice) |
| Loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 11 (1%) |
| QA pops | 2 flagged, both planned. 1224: the screw-jack explainer card settles to full size at the end of the crossfade into shot 11. 1296: the same settle for the ramp card in shot 12. |
| Verifier round 1 | colour day 6, colour golden 5, lighting 6, ink 7, textures 5, characters 5, depth 6, composition 5 (mean 5.6). Fixed: the jack bar lowered to chest height, and the jack men placed in the bar-end plane so their hands land on the bars; the hotel crew turned to face its jacks; darker mud with fewer hoof rings; the golden sun raised to 21 degrees, which lights the sleeping car and gives it amber windows; the platform lamp moved off centre; the conductor brought into the ending frame; the "dozen" inset now fills to 12 men |
| Verifier round 2 | colour day 6, colour golden 6, lighting 5, ink 7, textures 5, characters 6, depth 6, composition 5 (mean 5.75). Round 3 is not allowed, so no further fixes |
| Final | `out/chicago/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/chicago/music.py`, `sfx.py`, `mix.py`):
  - an F major town-band score at 116 bpm in 11 sections
  - 128 SFX cues: ratchets, crew turns, groans, a shop bell, coins, steam and a train whistle
  - The voice sits 8.5-11.5 LU over music+SFX in every section.
- Shared fixes:
  - `scripts/tts_kokoro.py` and `scripts/align_words.py` now handle "1860".
- Not landed from round 2:
  - Some bars still cross the torsos in the crowd shots, so the hands do not wrap the bar (the side push pose is the engine's).
  - Mud, timber and brick still share one warm orange, and the stretched crib textures read as paper stacks.
  - The golden ending is a thin car band between empty sky and ground, and it changes little from shot 17b.
  - The dining room (1545) and the Pullman close-up (1950) are flat, with no light pools.
  - The shop glass is dark navy, and the wide (590) still reads as benches.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/chicago/stem_*.wav` and `mix.wav`. These are mix by-products and are ignored by git.
