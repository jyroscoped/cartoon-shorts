# stethoscope: "Why Do Doctors Wear a Tube?" (RESULT)

| Item | Value |
|---|---|
| Duration | 68.000 s, 2040 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 241 words in 67.09 s, 3.59 w/s; 22/22 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.7 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 10.0, paris 10.0, patient 10.9, trick 10.5, luckily 10.4, cards 12.0, named 10.5, ending 9.0 LU |
| QA | silences 0, black 0, unplanned white 0, held frames 28 (1 %); one frozen span 705-723 (the wide "stuck" shot, a deliberate still beat); 17 pop frames, all planned (see "Pops") |
| Verifier round 1 | overall 4.3: composition 5, characters 5, set 4, lighting 4, beat clarity 4, reference match 4. Fixed: the 1816 room warmed (golden light, fireplace with embers and candlesticks, red drapes, wainscot), the paper tube now runs from her chest to his ear, the Paris crane ends looking down the street, close two-shots for "hardly", "luckily" and "named", two children on the beam card (ear at one end, pin at the other), the "?" bubble dropped from the field card, a smaller turned-wood stethoscope |
| Verifier round 2 | overall 5.8: composition 6, characters 6, set 6, lighting 5, beat clarity 6, reference match 6. Not done (no round 3 in the process): the paper tube still reads long next to his cheek (a short rolled tube with an open end would read better), the chair's ink lines show through the seated patient, the wooden stethoscope reads mauve in shade, and the interiors carry a magenta haze with the fireplace out of shot |
| Payoff | "Luckily, he heard her heart louder" at 37.9 s (56 %); the number-fact ending at 66.6 s |
| Lead | Rene Laennec: our own caricature (green coat, dark hair), no likeness; the patient, today's doctor and the Paris folk likewise our own |
| Final | `out/stethoscope/final.mp4` |

## Pops
- 343, 803, 1355, 1448, 1613, 1870: the explainer cards animating in (ear card, beam card, ring card, field card, tube card, chest-looker card).
- 591-634: the close-up of Laennec reacting (mouth and brow swaps) and the "improper" bubble popping in.
- 1060-1063: the paper rolling up into the tube (planned).

## How it is built
- Base: scaffolded from condenser, then everything rewritten.
- Places: a doctor's office today (marble floor, blue couch, cabinets, sink, heart chart, plant); a Paris street in 1816 (cream stone terraces, lamp posts, cobbles, passers-by); the 1816 consulting room (patient chair, rug, daybed, bookcase, fireplace, drapes, a bench with wood shavings). No words anywhere.
- Hero: a sheet of paper that rolls into a tube and droops when floppy; the turned-wood stethoscope; four bench tubes while he carves.
- Cards (wordless): ear to chest; two children with a wooden beam and a pin; rings of sound; shouting across a field; sound running down a tube into the ear; the chest-and-eye "chest-looker".
- Score: our own tune in F major, 92 bpm, sections hook / paris / patient / trick / luckily / cards / named / ending. SFX beds: street, room, office, card.

## Upload
See the upload line in BATCH.md: the YouTube token was expired at build time; `python scripts/youtube_upload.py pending` uploads it PRIVATE once the sign-in is approved. Thumbnail: frame 1850 (Laennec laughing with the wooden stethoscope).

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/stethoscope/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/G7T_kdLCLfI; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-25 10:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail set (API) about 17:30 PST; the public channel page shows our picture.
