# kingfisher: Fixed by a Bird (RESULT)

| Item | Value |
|---|---|
| Duration | 63.333 s, 1900 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 246 words in 61.62 s, 3.99 w/s (Kokoro am_michael at 1.36); 20/20 lines aligned, 0 fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 11 (1%) |
| QA pops | 10 flagged, all planned: 153/154 (a paddy ridge sweeps past the tracking camera), 536, 627/628/630, 730, 830 (explainer cards popping in), 1108 (the beak card on 'beak'), 1266 (the match card on 'shape'). One real glitch at 966 (the shot 11 camera move passed through the alder trunk) was fixed and that chunk re-rendered |
| Verifier round 1 | overall 4.4 (mean of areas): day 5, golden 4, lighting 3, ink 6, textures 4, characters 6, depth 4, composition 3. Fixed: orange-magenta golden sky and warmer golden light with a low backlit sun, the ending pushed into a close-up on Nakatsu with focus on him, the kingfisher and owl enlarged, a stronger warm pool under the office lamp, the train lowered onto its rails, the valley camera pulled back and raised, the office reframed, the day close-up pushed in, the tunnel's black arch enlarged so no green shows through, the village waving at the new train placed where the camera passes |
| Verifier round 2 | overall 4.75 (mean of areas): day 5, golden 5, lighting 3, ink 6, textures 4, characters 7, depth 4, composition 4 |
| Final | `out/kingfisher/final.mp4` |
| YouTube | https://youtube.com/shorts/50YyjrDfw_o (private) |
| Thumbnail | thumbnail set in Studio: frame 445 (Nakatsu's big shocked face, holding the job sheet as he is told to make the train quieter without slowing it), file `out/kingfisher/thumbnail.jpg`; saved, and after a reload Studio showed the single custom thumbnail slot still processing (the video itself was still processing) |

## Notes
- All music and SFX are original and synthesized (`audio/kingfisher/music.py`, `sfx.py`, `mix.py`): our own brisk D major tune at 112 bpm; valley, office, river, roof, card and golden beds; the tunnel boom, the passing train, the paper bag, the kingfisher's call and dive, barely a splash, the test bullets and the model noses dropped in the tank, the owl's hoot. Voice-over-bed margins 8.7-11.9 LU in all sections.
- Not landed from round 2 (AUTOMATE allows two rounds): lighting stays flat and high-key; the day grass is flat neon with no painterly texture; the valley wide has an empty lower third and an un-inked mountain; the golden mountains sit at the sky's value; the burst at the tunnel mouth is translucent; the office lamp disc has no bloom; the ending repeats the golden close-up framing.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/kingfisher/stem_*.wav`, `mix.wav` (mix by-products, ignored by git); `audio/pisa/`, `reports/`, `research_notes/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/gimli_tts.log` were untracked before this run and were left alone.
