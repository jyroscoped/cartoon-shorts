# apollo: How Duct Tape Saved Apollo 13 (RESULT)

| Item | Value |
|---|---|
| Duration | 64.500 s, 1935 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 251 words in 62.84 s, 4.0 w/s (Kokoro at 1.34, hook line at HOOK_SPEED 1.5); hook sentence 2.38 s (9 words); 20 lines aligned, 1 on the fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.9 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 41 (2%), pops 8, all planned: breath puffs restarting (440, 450), the "full" card popping in (597, 599), the count icons popping on "three" and "four" (1852-1860) |
| Verifier round 1 | overall 4.9: day 6, golden 4, lighting 4, ink 6, textures 4, characters 6, depth 5, composition 4. Fixed: one readable adapter model (canister, cardboard frame, bag, hose, crossed tape) on the table and on the wall, a cooler, lower cabin with a red alarm glow and cables, a high-angle cluttered Houston table with a desk lamp, the stack running diagonally on a navy sky with crinkled foil and a dimmer Earth, parachute risers, a detailed recovery ship, a raft floor, reframed raft and ending |
| Verifier round 2 | overall 5.5 (fresh Opus verifier): day 6, golden 5, lighting 5, ink 7, textures 4, characters 6, depth 5, composition 6. Then: silver tape, a fainter bag, no wall halo, breath puffs moved off the hair, foam rings at the waterline, a scorched capsule (no round 3 in the process) |
| Payoff | the adapter taped together from 38.7 s ("They taped together", 60 %) |
| Final | `out/apollo/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/apollo/music.py`, `sfx.py`, `mix.py`): our own F major tune at 120 bpm, a heartbeat hook, stabs on 'exploded', 'fast', 'hole', 'worked', 'splashed'; cabin, space, Mission Control, sea and card beds; the master alarm, a muffled blast, venting, console beeps, duct tape rips, a radio squelch, the fan whir, cheering, the splash. Voice-over-bed margins 8.5-10.9 LU in all sections.
- All spacecraft, the cabin and Mission Control are our own stylised models, not scale replicas; characters are our own caricatures, not likenesses.
- Not landed (verifier round 2): a dimmer cabin with a red point light on faces, headsets and ties on the engineers, CRT glow on faces, softer shadow discs on the water, an inked Earth rim, wear textures.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/apollo/stem_*.wav`, `mix.wav` (ignored by git); `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` were untracked and were left alone.
