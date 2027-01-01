# rubber: "Goodyear's Bad Years" (RESULT)

| Item | Value |
|---|---|
| Duration | 64.500 s, 1935 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 238 words in 63.55 s, 3.75 w/s; 23/23 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 9.9, craze 9.9, struggle 10.9, stove 10.4, years 10.9, science 11.9, today 9.9, ending 9.8 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0; 13 pop frames, all planned (see "Pops") |
| Verifier round 1 | overall 5.5: day 6, golden 5, lighting 5, ink 7, textures 6, characters 6, depth 4, composition 5. Fixed: the "!" moved off his face and the hook widened, the window view now low gabled 1830s houses and a steeple, a bigger lump and a tighter stove shot, snow and breath puffs in winter (no sweat drop), the bendy lump redrawn amber with a charred middle and flex marks, sacks lowered, goo puddle and drips on the bench, the cell in cool night light, facades recoloured away from the yellow coats, greyer road, darker car tyres and a wheel-height road camera. Left out: a shop sign (no words in the video) |
| Verifier round 2 | overall 5.9: day 6, golden 6, lighting 5, ink 7, textures 6, characters 7, depth 5, composition 5. Applied after it: a leftover golden sun key from the scaffold moved to the ending shot, a high sun for the road and shop, the kitchen window at night to match the lamp, a hotter stove plate, the selling shot reframed (no round 3 in the process). Not done: engine-wide shade lift by albedo (black iron turns blue-violet), square-on camera yaws, cell light shaft, snow on the ground, finer window insets, larger cobbles |
| Payoff | "It charred like leather, and stayed bendy" at 32.7 s (51 %); the absurd-fact ending ("named after him") at 61.5 s |
| Lead | Charles Goodyear: our own caricature (worn brown coat, dark hair), no likeness; his wife, the buyer, the Woburn townsfolk and the modern passers-by likewise our own |
| Final | `out/rubber/final.mp4` |

## Pops
- 1179, 1319-1322, 1410-1413, 1530: the four explainer cards popping in (planned).
- 1569-1574: the spring card snapping back (planned animation).
- 1078: the lightbulb and stove bubbles popping out at the end of "luckily" (planned).
- First render: a camera key 4 frames before the cut into shot 15 (frame 1083) and a crane that finished 30 frames early (held 1766-1778). Fixed (key on the cut at 1087, crane 100 frames); chunks 800 and 1600 re-rendered.

## How it is built
- Base: scaffolded with `new_short.sh rubber xray`, then everything rewritten.
- Places: a Woburn street of the 1830s (painted clapboard houses with shingle roofs, plank sidewalks, a dirt road, hitching posts, lantern posts, a white steeple far off); Goodyear's kitchen (bench of jars, bowl and pestle, sacks, a failed batch of goo, table with a cloth, the stove by the window); the debtors' cell (stone, a cot, a wall of bars, a barred window); today: an asphalt road with lane lines, town blocks, trees, and a tyre shop with a glass front and stacked tyres (no words anywhere).
- Hero: the iron stove (glowing plate and firebox, stovepipe), the rubber lump charring from tan to black, six cartoon cars rolling past with turning wheels, a giant display tyre. Posed per frame.
- Cast and effects: Goodyear, his wife, the buyer, townsfolk in rubber raincoats, modern passers-by; smoke off the hot plate, falling snow, breath puffs, a drip of goo, a crack, a coin, a lightbulb idea, thought bubbles (goo, mad spiral, stove, tyre, question).
- Cards (wordless): long tangled strings over a bowl of spaghetti; warm strings sliding apart and drooping; sulfur raining in and tiny yellow bridges tying the strings; the tied net stretched and springing back.
- Score: our own 8-bar tinkerer's tune in G major, 112 bpm (musicbox, plucks, vibes, pads, horn, the band), ending on a two-note button. SFX: the kitchen fire, the street, the winter wind, the cell, a modern road, sizzles on the hot plate, squelches and drips of goo, the crack, coins, the cell door, laughter, a boing for "bendy", ticks for each sulfur bridge, cars passing, a car horn.
- Shared scripts: `scripts/tts_kokoro.py` and `scripts/align_words.py` gained "1839" and "vulcanised" (and, for the next short, "1760s", "1765", "wheezed").

## Upload
See the upload line in BATCH.md: the YouTube token was expired at build time; `python scripts/youtube_upload.py pending` uploads it PRIVATE once the sign-in is approved. Thumbnail: frame 995 (Goodyear grinning with the bendy charred lump held up).

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/rubber/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/WSWz87niRII; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-23 18:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail set (API) about 17:30 PST; the public channel page shows our picture.
