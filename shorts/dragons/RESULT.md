# dragons: The Dragon That Felt It First (RESULT)

| Item | Value |
|---|---|
| Duration | 66.000 s (1980 frames at 30 fps) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 98 MB |
| Words / speed | 253 words, 3.92 w/s (Kokoro am_michael, speed 1.36) |
| Loudness | -15.0 LUFS integrated, LRA 1.8 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 5 (0 %) |
| QA pops | 18 flagged, all planned: 445 / 589 / 765 / 847 / 1013 shot changes (hard cuts), 482 / 549 / 694 / 793 / 1103-1105 / 1767 / 1840 camera cuts (ball drop CU, arrow wide, west dragon CU, aerial on "nobody", "far away", lab replica CU, buried dragon CU), 1210 / 1212 / 1307 / 1434 explainer card stages (waves, rope, bus jerk, "moves") |
| Verifier round 1 | colour day 6, colour golden 4, lighting 5, ink 6, textures 5, characters 6, depth 6, composition 4. Fixed: jar recoloured bronze-gold with lighter gold dragons and bright gold balls, rope card made a pale cutaway with a dark rope and weight, messenger in a blue robe with a nervous face, foreground walker removed from the hook, finale close-up reframed as a side profile |
| Verifier round 2 | colour day 6, colour golden 5, lighting 5, ink 6, textures 5, characters 6, depth 6, composition 5. Fixed after: nudge card in the same pale palette, darker lever rods, the buried dragon's ball pale gold so it reads against the bronze |
| Final | `out/dragons/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/dragons/music.py`, `sfx.py`, `mix.py`). Voice-over-bed margins 8.0-13.6 LU in all 12 sections.
- Rendered in 400-frame chunks with `scripts/render_chunks.sh`.
- Not landed from round 2: the golden shots still lean pink-mauve, leaf-dapple light splits the jar into patches, the rider reads as sitting behind the horse, and a second dragon head overlaps in the finale close-up.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/dragons/_cache/` holds stale gimli stem caches copied with the template (gitignored, unused: the mix now caches in `out/dragons/audio_cache/`).
