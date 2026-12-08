# pendulum: The Pendulum That Never Turned (RESULT)

| Item | Value |
|---|---|
| Duration | 68.000 s, 2040 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 251 words in 66.53 s, 3.77 w/s (Kokoro am_michael at 1.33); 22/22 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 4 (0%) |
| QA pops | 6 flagged, all planned card pops: 1128 (the keep-swinging card draws in), 1308 (the chair card), 1408 (the Paris card's Pantheon), 1429 (the Paris card turns to the Earth), 1482 and 1485 (the 32-hours card and its first line). Two earlier pops at 1730 and 1753 were a real flicker (the room's outer shell z-fought the museum's side wall); fixed and those chunks re-rendered |
| Verifier round 1 | overall 4.4 (mean of areas): colour day 4, colour golden 2, lighting 4, ink 6, textures 4, characters 6, depth 4, composition 5. Fixed: the museum dressed as a museum (framed pictures, plinths with brass instruments, a red rope) instead of the lab shelves, the foreground stump removed, deeper cool day shade and a warmer golden, the milky haze cleared from the Pantheon hall, bigger crowds round the rail (12, 11, 18), the hook camera at chest height |
| Verifier round 2 | overall 4.9 (mean of areas): colour day 5, colour golden 4, lighting 4, ink 6, textures 5, characters 5, depth 5, composition 5. Fixed after: Foucault put back in the hook frame beside the swinging ball (the round-1 reframe had left him out) |
| Final | `out/pendulum/final.mp4` |
| YouTube | https://youtube.com/shorts/p70sveXUeMw (private) |
| Thumbnail | thumbnail set in Studio: frame 50 (Foucault dizzy with spiral eyes and stars beside the swinging ball in the Pantheon), file `out/pendulum/thumbnail.jpg`; checked after a reload |

## Notes
- All music and SFX are original and synthesized (`audio/pendulum/music.py`, `sfx.py`, `mix.py`): our own swinging G major tune at 96 bpm; hall, cellar, Observatory, square, office, museum and card beds; swing ticks, the pin scratching the sand, the invitations, the office chair, the wire snapping and the crash on the marble. Silence under "Nobody touched it."; a button on "won". Voice-over-bed margins 8.6-11.6 LU in all sections.
- Not landed from round 2 (AUTOMATE allows two rounds): no sun shafts onto the sand ring, the golden ending still reads pale cream rather than amber, the dent faces away, the crowd is one ring of small figures, the Pantheon exterior's empty foreground and the smudges on its pediment, and the office chair's seat box sits across the boy's chest.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/pendulum/stem_*.wav`, `mix.wav` (mix by-products, ignored by git).
