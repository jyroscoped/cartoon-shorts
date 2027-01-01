# condenser: "The Repairman Who Took a Walk" (RESULT)

| Item | Value |
|---|---|
| Duration | 64.167 s, 1925 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 253 words in 63.31 s, 4.00 w/s; 24/24 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 10.0, college 9.9, engine 10.9, walk 10.4, years 10.9, cards 11.9, mills 9.9, ending 8.6 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0; 22 pop frames, all planned (see "Pops") |
| Verifier round 1 | overall 4.7: composition 5, characters 5, set 4, lighting 5, beat clarity 4, reference match 5. Fixed: the professor brought into the hand-off two-shot (stool removed, coal darker), the hook and the ten-years shot moved to warm golden light (the workshop window shows day), drawn flames in the firebox instead of a flat glow, the college shot reframed on the whole tower and spire, a low camera and a shocked face for the idea, a much bigger lit bulb with a glow, a larger smiling portrait stamp and a low camera looking up. Left out: washing lines and a cow on the Green (time) |
| Verifier round 2 | overall 5.5: composition 6, characters 5, set 5, lighting 6, beat clarity 6, reference match 5. Not done (no round 3 in the process): the hook engine a little muddy in shade, the professor not physically holding the model out, the idea bulb placed off his head, the wide shock eyes reading like glasses |
| Payoff | "Cool the steam somewhere else" at 37.7 s (59 %); the number-fact ending ("Watts") at 62.8 s |
| Lead | James Watt: our own caricature (slate-blue coat, brown hair), no likeness; the professor and the Glasgow folk likewise our own |
| Final | `out/condenser/final.mp4` |

## Pops
- 530, 726, 1262, 1379, 1452, 1595: the explainer cards animating in (spray starts, the puff, the cake, the waiting cake, the cold box, the small coal pile).
- 1113-1116: the "two boxes" thought bubble popping in (planned).
- 1862-1868: the giant bulb popping in; 1901-1924: its rays turning while lit and Watt laughing (planned).

## How it is built
- Base: scaffolded with `new_short.sh condenser rubber`, then everything rewritten.
- Places: the old College of Glasgow (sandstone ranges round a cobbled court, a tower with a plain clock face and a spire over an arched gate, lamp posts); Watt's workshop (bench of instrument parts, tools on the wall, shelves of boxes, the model engine on its table by the window); his lodgings at night (desk with a candle, bed, bookcase); Glasgow Green (lawns, a gravel path, trees, benches, the river and the far bank with steeples); far off, an engine house with its beam through the wall, a pit head frame and a mill with two smoking stacks. No words anywhere.
- Hero: our own cartoon model engine: brick firebox with flickering flames, copper boiler and dome, the cylinder (brass, glowing red when hot, blue when chilled), a rocking wooden beam on a post with the piston rod and pump rod, the cistern, the cold-water pipe and spray, a coal scuttle. Posed per frame (stroke phase, spray, heat, fire, steam puffs).
- Cards (wordless): the cylinder filling with steam, the cold spray turning it to drops and the piston pushed down; the next puffs vanishing into the chilled cylinder as a coal lump burns away; a cake out of a warm oven then a snowball thrown in; the next cake waiting while a clock spins; the condenser (hot cylinder, pipe, cold box in a tub of water); a big coal pile and a small one.
- Score: our own lilting 8-bar tune in D major, 100 bpm (musicbox, plucks, vibes, pads, horn, the band), a chuffing pluck for the engine, ending on a lit-up two-note button. SFX: engine chuffs and beam creaks, the tap, the wheeze, the spray hiss, the college bell, steps, the idea chime, ticks, drips into the cold box, the far mill thud, the bulb lighting.
- Shared scripts: `scripts/tts_kokoro.py` and `scripts/align_words.py` gained "1816", "Laennec" (and "Rene", "stethoscope", "chest-looker") for the next short.

## Upload
See the upload line in BATCH.md: the YouTube token was expired at build time; `python scripts/youtube_upload.py pending` uploads it PRIVATE once the sign-in is approved. Thumbnail: frame 1900 (Watt laughing under the lit giant bulb with his portrait on its base).

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/condenser/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/CsZ6i9SiZPc; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-24 18:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail set (API) about 17:30 PST; the public channel page shows our picture.
