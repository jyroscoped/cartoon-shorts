# hatch: "Saved by Letting the Sea In" (RESULT)

| Item | Value |
|---|---|
| Duration | 69.267 s, 2078 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 254 words in 68.33 s, 3.72 w/s; 24/24 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 10.4, harbour 10.4, sink 10.4, idea 10.9, cards 11.1, escape 9.8, end 10.4 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 27 (1 %); 4 pops, all planned (see "Pops") |
| Verifier round 1 | overall 5.4: day 7, golden 4, lighting 4, ink 7, textures 5, characters 6, depth 5, composition 5. Fixed: bubbles no longer cut by their sprite edge, the far pier piles removed underwater, curved kelp instead of spiky cones, rounder rocks, grey-brown silt puffs at the keel, the lantern moved into the interior frame with a stronger warm pool and darker iron walls, deeper interior water, the museum lit amber with warm window shafts and a proper arched window, the museum visitors brought forward, a real crowd round the three on the quay, a wider hook shot, a low push-in on Bauer |
| Verifier round 2 | overall 5.4: day 6, golden 5, lighting 4, ink 7, textures 5, characters 6, depth 5.5, composition 5. Applied after it: the drip decals removed, the crowd cheers with arms up on "recorded", the half-cropped old man dropped from the museum (no round 3 in the process). Not done: bloom/vignette and rim light on characters (engine-wide), a softer radial lantern pool, inked silt billows, depth gradient and reflections on the harbour water, warmer rusty iron underwater, riveted plate seams instead of dashes on the hulls |
| Payoff | the hatch swings open: "The hatch swung open" at 57.0 s (82 %); the counter-intuitive answer ("You let the sea in") is stated in the hook at 2.1 s |
| Lead | Wilhelm Bauer: our own caricature (sky-blue tunic, white cross belts, black shako, moustache), no likeness; Witt, Thomsen, the people of Kiel and the museum visitors likewise our own |
| Final | `out/hatch/final.mp4` |

## Pops
- 1155, 1314, 1409, 1574: the four explainer cards popping in their first elements (planned).
- 196 (first render): a focus change four frames before the cut into shot 4. Fixed by moving the focus keys of shots 2, 4, 6 and 7 onto their cuts; chunk 0 re-rendered.

## How it is built
- Base: scaffolded with `new_short.sh hatch rotor` (Kiel harbour), then everything rewritten.
- Places: Kiel harbour 1851 (timber quay with bollards, barrels and crates, warehouses, a far stone quay with gabled houses, a church spire, two moored ships); the harbour bottom (rolling mud with ripples, rocks, kelp, a lost anchor, a barrel, ship hulls dark against the bright surface, moving light shafts and caustics); a cutaway of the iron boat's inside (riveted shell and ribs, plank floor, sea-green portholes, the hatch tower with a ladder, a hanging lantern, valve wheels, the treadwheel); a museum hall (arched windows, warm light shafts, a cradle and a rope barrier); a floating crane barge for the raising.
- Hero: our own iron submarine (lathe hull, turret with brass portholes, walkway, keel and rudder, propeller, a hinged hatch lid, rust and museum finishes, chains for the raising) and the moving parts inside (rising water, valve wheels, treadwheel). Posed per frame.
- Cast and effects: Bauer, the carpenter, the blacksmith, townsfolk, museum visitors; thought bubbles (saw, hammer, valve, mad, even, clock), strain, sweat and shiver marks, jets of sea, bubble columns, an air burst, fish, silt puffs, splashes, down arrows.
- Cards (wordless): water pushing down on the hatch against a little push of air; a door with a crowd leaning on one side; the sea squeezing the air smaller until it pushes back; crowds on both sides and the door swinging open.
- Score: our own 8-bar shanty tune in E minor, 108 bpm (musicbox, plucks, vibes, pads, horn, fife, the band), ending on a major E. SFX: the harbour, the harbour bottom, the iron room, the hull clang, the treadwheel, the sinking groan and the thud in the mud, the hatch that won't move, the valves and the jets, the hatch bursting open, the rush of bubbles, the splashes, gasps, the crowd, chains, the museum.
- Shared code: `src/engine/toon.ts` gained the "lift" arm pose (both arms pushing up overhead).

## Upload
Not uploaded yet: the YouTube token was expired. The sign-in (`python scripts/youtube_upload.py auth --no-browser`) was started for the user; once it is approved, `python scripts/youtube_upload.py pending` uploads it PRIVATE. Thumbnail: frame 900 (Bauer laughing as the sea jets in).

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/hatch/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/Y2KTtvHa4jc; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-23 10:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail set (API) about 17:30 PST; the public channel page shows our picture.
