# whale: Get a Whale of a Deal (RESULT)

| Item | Value |
|---|---|
| Duration | 69.000 s (2070 frames at 30 fps) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 83 MB |
| Words / speed | 254 words, 3.68 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 6 (0 %) |
| QA pops | 20 flagged, all planned: 401 / 775 / 869 / 1042 / 1758 shot changes, 745 / 1155 / 1421 / 2012 camera cuts (2012 also the park sign on "Whale"), 1453-1457 end of the crossfade into the blast-aftermath shot, 437 the whale-as-boulder thought bubble popping on "deal", 1070-1072 a blubber chunk flying past the crowd on "way back", 1840 / 1844 the "GET A WHALE OF A DEAL" sale banner popping on "Get a" |
| Verifier round 1 | colour day 7, colour golden 8, lighting 6.5, ink 6.5, textures 7, characters 7.5, depth 6.5, composition 5.5, story 5.5, overall 6. Fixed: ketchup packet visible above the boardwalk, boom no longer cut by its card, crew in the pack shot, 14 m tag, park sign only in the last shot |
| Verifier round 2 | colour day 7, colour golden 7, lighting 6, ink 7, textures 6, characters 7, depth 7, composition 6, story 7, overall 6.5. Fixed after: park sign centred, 1970 truck and highway sign hidden in the 50-years-later shots, DYNAMITE stencil on the crates, bigger KETCHUP packet, 40 blubber chunks; QA fix: slow push on the static car shot (was a 34-frame freeze) |
| Final | `out/whale/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/whale/music.py`, `sfx.py`, `mix.py`); cue list in `audio/whale/cues.md`.
- Rendered in 400-frame chunks with `scripts/render_chunks.sh`; muxed without `-shortest` (that flag dropped the last frames on bigben, since re-muxed to the full 2040).
- Not landed from round 2: a focus pull before the car is hit, and a full-frame smoke wall at the climax.
