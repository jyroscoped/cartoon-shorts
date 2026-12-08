# rotor: Can a Chimney Sail a Ship? (RESULT)

| Item | Value |
|---|---|
| Duration | 69.333 s, 2080 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC |
| Words / speed | 248 words in 68.42 s, 3.62 w/s (Kokoro am_michael at 1.32); 22/22 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 |
| QA pops | 16 flagged, all planned or benign: 934, 1009-1012, 1067, 1186-1189, 1304, 1459 are the explainer cards popping in (cards 12, 13, 14, 15, 16, 18); 1813-1814 and 1825-1826 are the sea sparkle shimmering in the near-static tanker wide (a low local median, no visible jump); 1898-1899 are the tanker's towers spinning up |
| Verifier round 1 | overall 5.1 (mean of areas): colour day 6, colour golden 4, lighting 4, ink 7, textures 4, characters 6, depth 5, composition 5. Fixed: a low golden sun with the tanker on the horizon behind Flettner at the end, sails lit (they read grey from the back), standing rigging and lifebuoys on the schooner, the stray chimney smoke cloud over the house shot removed, the skyline hazed and lightened, tanker deck greener with rails and panel seams on its towers, reframed hook, close-up and house-vs-tower shot, the quay crowd looking up with one arm raised |
| Verifier round 2 | overall 5.5 (mean of areas): colour day 6, colour golden 4, lighting 5, ink 6, textures 5, characters 7, depth 6, composition 5. Fixed after: the sun moved beside the tanker's towers in the last shot, Flettner raised in the hook frame |
| Final | `out/rotor/final.mp4` |
| YouTube | https://youtube.com/shorts/DFldYRYXKz0 (private) |
| Thumbnail | thumbnail set in Studio: frame 2058 (Flettner laughing, with the tanker's two spinning towers behind him on a golden sky), file `out/rotor/thumbnail.jpg`; checked after a reload |

## Notes
- All music and SFX are original and synthesized (`audio/rotor/music.py`, `sfx.py`, `mix.py`): our own D major shanty tune at 116 bpm; harbour, sea, deck, beach and golden beds; canvas coming down, towers rising and humming round, the crowd's gasp and cheer, ships' horns, a kicked football, fuel drums. Voice-over-bed margins 9.9-11.3 LU in all sections.
- Not landed from round 2 (AUTOMATE allows two rounds): shadows lean blue-lilac (an engine-wide day/golden preset, left alone so the other shorts don't shift), the golden sky's upper stops read khaki, textures stay sparse (plain sails, hull and grass; no rivets or grain), hulls and the skyline are inked lighter than the characters, the cards float on a plain backdrop, the tanker deck is lightly dressed.
- The sets reuse the hovercraft short's river staithe (as Kiel harbour) and chalk-cliff sea (as the North Sea / Scottish coast); the New York skyline is our own generic blocks.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/rotor/stem_*.wav`, `mix.wav` (mix by-products, ignored by git) and `cues.md` (a cue listing, left uncommitted).
