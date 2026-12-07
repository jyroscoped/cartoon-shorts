# pitch: Slower Than Watching Paint Dry (RESULT)

| Item | Value |
|---|---|
| Duration | 64.000 s, 1920 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC, 80 MB |
| Words / speed | 247 words in 62.22 s, 3.97 w/s (Kokoro am_michael); 21/22 lines aligned, 1 fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.2 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 |
| QA pops | 9 flagged, all planned: 899 the cup thought bubble on "drink", 1006 the camera sparkle, 1182 the solid card popping in, 1280 the liquid card, 1321 the glacier appearing, 1395-1400 the decade card popping in |
| Verifier round 1 | overall 5.5 (mean of areas): colour day 6, colour golden 3, lighting 4, ink 7, textures 6, characters 7, depth 6, composition 5. Fixed: day lamps off, golden light patches in the office, clear glass, near-black pitch, the drop shots reframed so faces and drops are not cut, old Mainstone bald with white hair, several reframes |
| Verifier round 2 | overall 4.9 (mean of areas): colour day 6, colour golden 3, lighting 4, ink 6, textures 4, characters 6, depth 5, composition 5. Fixed after: the amber lens tint at golden hour removed, cyan glass and rim |
| Final | `out/pitch/final.mp4` |
| YouTube | https://youtube.com/shorts/LJ9tK_eZabg (private) |
| Thumbnail | thumbnail NOT set: frame 1560, file `out/pitch/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (Studio said "Changes saved" but kept the auto frame, as with hovercraft) |

## Notes
- All music and SFX are original and synthesized (`audio/pitch/music.py`, `sfx.py`, `mix.py`): our own G major tune at 96 bpm. Voice-over-bed margins 9.1-11.5 LU in all 10 sections.
- The first final render showed an every-other-frame wall flicker in the closing close-up (frames 1841-1915): z-fighting between the office wallpaper and the room's outer shell. The shell now sits 1 cm behind the walls (all rooms) and the re-render is clean.
- Not landed from round 2 (AUTOMATE allows two rounds): golden hour still reads as a warm room rather than low sun, the rooms are lit fairly flat, textures in the rooms are plain.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/pitch/stem_*.wav` (mix by-products, ignored by git).
