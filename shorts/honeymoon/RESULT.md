# honeymoon: A Thermometer for Two (RESULT)

| Item | Value |
|---|---|
| Duration | 65.000 s, 1950 frames at 30 fps |
| Size | 1080x1920, h264 + AAC, 91 MB |
| Words / speed | 245 words, 3.88 w/s (Kokoro am_michael, speed 1.38, 63.2 s of voice) |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 |
| QA pops | 6 flagged, all planned card pop-ins: 461 the falling-water card, 705 the Niagara card, 1263 the jiggling-molecules card, 1415 the heat card, 1474 the paperclip card, 1682 the medal card |
| Verifier round 1 | overall 5.0: colour day 5, colour golden 3, lighting 4, ink 7, textures 5, characters 7, depth 4, composition 5. Fixed: golden finale lit from behind the camera with a warm pool, warmer rock, sunlit church with more guests and petals, CUs pulled back so nobody is clipped, softer blue spray and a plain ledge rock (no black cracks), workshop strings off the ink pass, thermometer lowered into Joule's hand, a distinct closing crane shot, stronger depth of field |
| Verifier round 2 | overall 5.9: colour day 6.5, colour golden 5.5, lighting 5, ink 7, textures 5, characters 7, depth 5.5, composition 5.5. Fixed after: amber evening pool shading, the day wide recentred on the couple, the closing crane ends higher, Amelia's towel moved inside the frame |
| Final | `out/honeymoon/final.mp4` |
| Video (private) | https://youtube.com/shorts/TQygnyUDNxA |

## Notes
- All music and SFX are original and synthesized (`audio/honeymoon/music.py`, `sfx.py`, `mix.py`): an F-major tune that goes silent for "very, very slightly" and after "unluckily", with a two-note button on "honeymoon". Voice-over-bed margins are 8.0-14.4 LU in all 12 sections.
- Shared fixes: `scripts/tts_kokoro.py` (says 1847 and Joule correctly) and `scripts/align_words.py` (pronunciations for 1847, Joule's, honouring, newlyweds, jiggles, kilojoules, paperclip).
- Not landed from round 2:
  - The cliff strata still tile in vertical bands.
  - The church is a simple block facade with no steeple or rose window in frame.
  - The evening pool still reads pale.
  - The spray shot has no droplet arcs.
  - The workshop has no shelves.
  - Amelia's bonnet has no ribbon.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/honeymoon/stem_*.wav` and `mix.wav` (mix by-products, ignored by git).
