# Left, Right, Splash - result (broughton)

Broughton Suspension Bridge, 1831: riflemen marching in step bounce a chain bridge until a bolt snaps (mechanical resonance). Lead: Fitzgerald. Branch `short/broughton`.

| item | value |
|---|---|
| duration | 66.33 s (1990 frames, 1080x1920, 30 fps) |
| words / words per second | 251 words, 3.90 w/s (voice 64.34 s, am_michael x1.35); 3.78 w/s over the full video |
| loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| true peak | -1.5 dBTP (mix, own meter); -1.4 dBFS sample peak in final.mp4 |
| speech margin | voice 9.8-11.6 LU over music+SFX per section (target >= 6) |
| QA (short_qa) | black 0, unplanned white 0, frozen 0, silences none, held frames 0 |
| POPS | frame 1225 only: the planned 8-frame crossfade from the golden bank into the bright explainer card (shot 13 to 14). The earlier spike at 1240 was a glitch (water streaks on the card wrapped every 30 f); fixed and re-rendered |
| verifier round 1 | colour day 6, colour golden 7, lighting 5, ink 7, textures 6, characters 7, depth 5, composition 5; mean 6.0 (no area below 5, so no round 2) |
| fixes applied | day sun lowered to 32-36 deg and shade darkened, study got a warm key against a darker room, action shot at water level, closer golden close-up, 3/4 view down the column on the stone bridge, ending tilted up |
| final video | `out/broughton/final.mp4` (not committed) |
| upload | private: https://youtube.com/shorts/U8OkBH0jJqI (user publishes by hand) |
| thumbnail | frame 436 (lieutenant laughing, column behind): chosen in `youtube.json`. NOT yet set in Studio (Claude in Chrome was not connected on 2026-12-05): file `out/broughton/thumbnail.jpg`, Studio > Content > Shorts > the short > Thumbnail > Upload file |

Notes: nobody died in the 1831 incident (about twenty hurt, water about two feet deep); the script keeps jokes off the injured. Leftover build files outside `out/` (audio/pisa, voice/gimli_tts.log, scripts/__pycache__) were left alone and not committed.
