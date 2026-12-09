# liberty: Why the Statue of Liberty Turned Green (RESULT)

| Item | Value |
|---|---|
| Duration | 65.833 s, 1975 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 253 words in 64.11 s, 3.95 w/s (Kokoro at 1.34); hook sentence 1.99 s; 24 lines aligned, 0 on the fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 (0%), pops 20, all planned: card hammer hits (279, 290), the patina stepping through its 21 levels in the time-lapse (561-621), card pops and swaps (730, 790, 905, 996, 1035, 1105-1114) |
| Verifier round 1 | overall 5.0 (mean of areas): day 6, golden 5, lighting 4, ink 6, textures 3, characters 6, depth 5, composition 5; hook OK. Fixed: smooth soft-drip verdigris instead of blocky noise, bluer green, greyer dull copper with polished streaks, closed eyes and mouth on her face, a left hand on the tablet, workshop without shelves and with a horned anvil, darker red committee room, coloured fireworks and a closer unveiling crane, a rope on the boat's bunting, angrier crowd with fists, a sharper hooded raincoat beside her face |
| Verifier round 2 | overall 5.75 (fresh Opus verifier): day 6, golden 6, lighting 4, ink 6, textures 5, characters 7, depth 6, composition 6; hook PASS. Then: browner dull copper, finer denser rain (no round 3 in the process) |
| Final | `out/liberty/final.mp4` |
| Upload | https://youtube.com/shorts/xPwFwy4xMPY (private) |
| Thumbnail | frame 708 (`out/liberty/thumbnail.jpg`), set in Studio, saved (Save button went inactive) |

## Notes
- All music and SFX are original and synthesized (`audio/liberty/music.py`, `sfx.py`, `mix.py`): our own stately F major tune at 120 bpm; plaza, harbour, workshop, weather, committee room, rain, card and golden beds; hammer on copper, fireworks, cheering, a steamer's horn, drips, the money bag, the crowd's shouts, the dropped bucket, thunder. Voice-over-bed margins 8.8-11.8 LU in all sections.
- Not landed (verifier round 2): lamp pools with bloom and dark corners in the interiors, a warm rim light on the green statue, a draped veil over her face in the unveiling, a 3D money bag, unbroken ink on distant edges, a copper-coloured giant hand in the workshop.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/liberty/stem_*.wav`, `mix.wav` (ignored by git); `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` folders were untracked before and were left alone.
