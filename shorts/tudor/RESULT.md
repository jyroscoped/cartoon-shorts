# The Man Who Sold Winter - result (tudor)

Frederic Tudor and the ice trade, 1806-1833: frozen pond water shipped to the tropics melts away until sawdust insulation (trapped still air) makes it last; Calcutta makes him the Ice King. Lead: Tudor. Branch `short/tudor`.

| item | value |
|---|---|
| duration | 65.83 s (1975 frames, 1080x1920, 30 fps) |
| words / words per second | 254 words, 3.94 w/s (voice 64.43 s, am_michael x1.34); 3.86 w/s over the full video |
| loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| true peak | -1.5 dBTP (mix, own meter); -1.4 dBFS sample peak in final.mp4 |
| speech margin | voice 9.4-11.4 LU over music+SFX per section (target >= 6) |
| QA (short_qa) | black 0, unplanned white 0, frozen 0, silences none, held frames 0 |
| POPS | all planned: card pop-ins at 404/406 (paper), 1037 (heat), 1127-1130 (sweater), 1398 (crumbs), 1576 (map), 1845-1850 (paper again); 1460-1465 the ice cube's sweater appearing ("a sweater for ice"); 1822 the crown swap on "Ice King". No glitches |
| verifier round 1 | colour day 7, colour golden 6.5, lighting 5.5, ink 7, textures 6, characters 7.5, depth 7, composition 6; mean 6.6 (no area below 5, so no round 2) |
| fixes applied | ending wide re-aimed away from a ship floating in the haze, thinner golden haze in Calcutta, hold reframed with Tudor whole, stronger dutch angle on the chase |
| final video | `out/tudor/final.mp4` (not committed) |
| upload | private: https://youtube.com/shorts/_zV8hL_1e28 (user publishes by hand) |
| thumbnail | thumbnail NOT set: frame 70, file `out/tudor/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (Claude in Chrome was disconnected on 2026-12-07) |

Notes: Kept the money figure as in the sources ($4,500 loss on the first voyage). Leftover build files outside `out/` (audio/pisa, voice/gimli_tts.log, scripts/__pycache__) were left alone and not committed. Preview stills needed `REMOTION_TMP=C:/Users/danie/remotion-tmp` (the default `/tmp/remotion-tmp` is not an absolute path for webpack on Windows).
