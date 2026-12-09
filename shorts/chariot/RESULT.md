# chariot: A Wagon Gone With the Wind (RESULT)

| Item | Value |
|---|---|
| Duration | 64.833 s, 1945 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 250 words in 63.33 s, 3.95 w/s (Kokoro at 1.34); 22 lines aligned, 0 on the fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.2 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 4 (0%), pops 0 |
| Verifier round 1 | overall 4.6 (mean of areas): day 6, golden 5, lighting 4, ink 6, textures 3, characters 5, depth 4, composition 4. Fixed: horses redrawn as inked silhouettes with riders astride and dust, golden sun moved over the sea (dune shadows had turned the beach mauve), study pair brought inward, coast wide closer with a beached boat, tighter ending crane, deck guests moved off the mast lines with varied faces, stronger sand ripples |
| Verifier round 2 | overall 5.4 (fresh Opus verifier): day 5, golden 6.5, lighting 5, ink 7, textures 4, characters 6, depth 5, composition 5. Then: deeper day sky, richer sand, darker narrower wheel ruts, a clean beach bubble, gull chevrons removed, golden close-up pushed in (no round 3 in the process) |
| Final | `out/chariot/final.mp4` |
| Upload | https://youtube.com/shorts/ZeNBBp2Naeg (private) |
| Thumbnail | frame 912 (`out/chariot/thumbnail.jpg`), set in Studio, "Changes saved" |

## Notes
- All music and SFX are original and synthesized (`audio/chariot/music.py`, `sfx.py`, `mix.py`): our own bright D major sailing tune at 120 bpm; rolling-wagon, beach, windy coast, study, card and golden beds; galloping hooves, whinnies, sails filling, creaking wheels, guests whooping, gusts, the umbrella and card accents. Voice-over-bed margins 9.6-11.9 LU in all sections.
- Not landed (verifier round 2): motivated light pools (the study lamp), a visible sun disc with rim light in the golden shots, foreground blur layers, more sand detail (shells, footprints), smoother horse anatomy.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/chariot/stem_*.wav`, `mix.wav` (ignored by git); `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` were untracked before and were left alone.
