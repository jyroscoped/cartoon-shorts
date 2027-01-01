# mach: "The Broom That Broke the Sound Barrier" (RESULT)

| Item | Value |
|---|---|
| Duration | 67.400 s, 2022 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 252 words in 66.41 s, 3.79 w/s (Kokoro am_michael, speed 1.30); 22/22 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 10.3, barrier 10.9, build 10.4, night 10.9, plan 10.9, flight 9.9, cards 11.4, boom 13.2, end 9.4 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 68 (3 %); 4 pops, all planned (see "Pops") |
| Verifier round 1 | overall 5.5: day 6, golden 7, lighting 5, ink 6, textures 4, characters 6, depth 5, composition 5. Fixed: the night ground (sandy scrub, a far ranch with lit windows, a darker moonlit grade), the hangar (stronger corrugation, windows, a round star emblem, red-white door posts), the broom handle levering through the door latch, the saw staged at the bench, Glennis in a red brimmed hat, the crowd shots staggered with more people, the shock-cone ring removed, the plane a stronger orange, front-lit sky shots |
| Verifier round 2 | overall 4.9: day 6, golden 6, lighting 4, ink 6, textures 3, characters 5, depth 4, composition 5. Applied after it: the hook plane larger in frame, the golden landing refocused on the two men, the sawdust puff smaller (no round 3 in the process). Not done: the saw held in a hand mid-stroke, a low golden sun and skid marks at the landing, curvature shading on the hull, ground detail (oil stains, tyre marks, mesas) on the lake bed, a tumble from the saddle, thicker set outlines (engine-wide) |
| Payoff | Ridley saws the handle off a broom: "Ridley grabbed a broom" at 33.3 s (49 %) |
| Lead | Yeager: our own caricature (brown leather flying jacket, dark hair), no likeness; Glennis, Ridley and the pilots likewise our own |
| Final | `out/mach/final.mp4` |

## Pops
- 971: the "shh" speech bubble closing on "Jack" (planned).
- 1095-1097: the door swinging shut as the handle levers it (planned, a 16-frame move).

## How it is built
- Base: scaffolded with `new_short.sh mach longitude`, then the sky, cloud deck, plane pose and card machinery taken from `short/concorde`.
- Places: the sky far above a scrolling cloud deck; a dry desert lake bed (cracked clay, scrub, spiky desert trees, far hills) with an arched hangar, a little control tower, fuel drums and a wind sock; the hangar inside (concrete floor, corrugated walls, trusses, hanging lamps with warm pools, the bright open doors, a workbench with tools); a moonlit patch of scrub with a far ranch for the night ride.
- Hero: our own orange rocket plane (bullet fuselage, thin straight wings, a high tailplane, four rocket nozzles, a riveted side door with a latch, short legs, the rocket flame and a faint shock cone); a big silver four-engined bomber that carries and drops it; the sawn-off broom handle. Posed per frame.
- Cast and effects: Yeager, Glennis, Ridley, pilots and engineers; a riding horse card (walk and rear) with the rider drawn on its saddle; thought bubbles (bullet, heart, shh, broom, zipped mouth); dizzy stars, pain lines, sweat, the broom and saw, the sonic boom.
- Cards (wordless): a plane rattling near the speed of sound with a dial swinging into the red; the doctor and the empty pilot's seat as the plane flies off with someone else; pushes of air racing out as rings ahead of a plane and piling up at its nose; a speedboat's bow wave under the plane's V.
- Score: our own 8-bar tune in Bb major, 132 bpm (musicbox, plucks, vibes, pads, horn, fife, the band). SFX: the rocket, the bomber's propellers, desert wind, the hangar room, crickets and hooves, a whinny and a thud, the saw and the snap, the door clunk, two sonic booms, a speedboat.
- Shared code: `scripts/align_words.py` gained the pronunciation `glennis`.

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/mach/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/hatch/` left alone.

## Upload
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/2kHGO8IciEs; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-22 18:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail set (API) about 17:30 PST; the public channel page shows our picture.
