# gimli: The Jet That Finished the Race (RESULT)

| Item | Value |
|---|---|
| Duration | 66.500 s (1995 frames at 30 fps) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 67 MB |
| Words / speed | 251 words, 3.77 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 124 (6 %, the explainer cards' still moments) |
| QA pops | 22 flagged, all planned: 325-327 the "?" over the dead fuel gauge on "gauge", 542 the fuel card's next stage on "Everyone agrees", 698 / 1346 / 1513 / 1954 camera cuts (engine one, the slip on "tips", touchdown, "It was a jet"), 766 / 972 / 1165 / 1445 / 1580 / 1866 shot changes, 858 the glider bubble over the captain on "gliders", 1103 the glide card on "glides", 1675-1679 the old RCAF photo popping on "stationed", 1786 the calendar counter on "another" |
| Verifier round 1 | colour day 6, colour golden 6, lighting 5, ink 6, textures 4, characters 5, depth 5, composition 4, story 5, overall 5. Fixed: evacuation slides pointing down, race reframed on the flagman with a bunched pack of cars, both engines in frame with sputter puffs ahead of the intakes, flag in the flagman's hand, officer shot dollied in, head-on slip with deeper roll, wider touchdown with bigger puffs, dip card clear of the mechanic's face |
| Verifier round 2 | colour day 6, colour golden 6, lighting 6, ink 6, textures 5, characters 7, depth 6, composition 5, story 6, overall 6. Fixed after: race flag on camera-right in the hand, aerial base shot moved so the runway reads, finale camera lifted over the guardrail |
| Final | `out/gimli/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/gimli/music.py`, `sfx.py`, `mix.py`); cue list in `audio/gimli/cues.md`. Voice-over-bed margins 8.3-12.1 LU in all 14 sections.
- Rendered in 400-frame chunks with `scripts/render_chunks.sh`.
- Not landed from round 2: no race car in the opening hook, explainer cards still square (half the vertical frame empty), cockpit fuel display and glareshield framing, blurred spectators at the stop.
