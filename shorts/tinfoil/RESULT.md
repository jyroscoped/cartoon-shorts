# tinfoil: "Mary Had a Little Machine" (RESULT)

| Item | Value |
|---|---|
| Duration | 67.500 s, 2025 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 252 words in 66.06 s, 3.81 w/s (Kokoro am_michael 1.28); 23/23 lines aligned, 0 fallbacks |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 9.9, menlo 10.4, night 10.4, record 10.9, science 11.9, newyork 10.4, ending 10.0 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0; 8 pops, all planned (see "Pops") |
| Verifier round 1 | overall 5.0: day 6, golden 3, lighting 4, ink 7, textures 5, characters 5, depth 6, composition 4. Fixed: the horn and bubbles off-frame (cameras re-aimed, pulled back), golden no longer overridden by the day-room light, neutral day rooms, the machinist moved out from behind the horn, chimneys seated on the roofs, the fanlight the right way up, the hedge clear of the walkers, a brass rim and dark throat on the horn |
| Verifier round 2 | overall 5.5: day 6, golden 4, lighting 5, ink 7, textures 6, characters 6, depth 5, composition 5. Applied after it: an open horn bell (no caps), bubbles inside the safe area, a honey (not rose) golden shade, the hook and ending pulled back (no round 3 in the process) |
| Payoff | the needle runs back over the dents and the air shakes again at 48.4 s (72 %) |
| Lead | Edison: our own caricature (dark hair, dark suit), no likeness |
| Final | `out/tinfoil/final.mp4` |

## Pops
Pops (frame-diff spikes) in QA: 380 (the cylinder sparkle), 419 (the horn sparkle), 497 (the sparkle on 'built'), 835 (the lamb bubble popping out at the end of shot 10), 1040 (the cup card popping in), 1180 (the disc card), 1357 (the play card), 1870 (the ear bubble popping out at 'so'). All planned; 834-836 and 1869-1871 checked on `final.mp4`.

## How it is built
- Base: scaffolded from `short/weigh` (Georgian street, garden, rooms) rather than the last finished short (flop): the story is indoor 19th-century rooms; noted as a deviation from BATCH BUILD step 2.
- Menlo Park: the long two-storey lab with rows of windows, a porch, a picket fence and telegraph poles; the lab interior (bottle shelves, jars, a copper coil); a New York street of brick fronts; the magazine office (desk heaped with papers, a bookcase).
- Hero: the tinfoil phonograph on a small table (wooden base, iron posts, grooved brass cylinder on a threaded shaft, crank, the speaking arm with an open brass horn and needle; the foil whole or torn), posed per frame (parts appearing, crank turns, needle arm swung back).
- Cards: a shout shaking a paper cup's bottom, the disc pushing the needle into the foil (a trail of dents), the needle running back over the dents.
- Score: our own 8-bar tune in F major (musicbox, fife, plucks, vibes, horn); SFX: the crank, foil crinkle, hammering at night, the needle hiss, the tear, the gasp, the street, the office.

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/tinfoil/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.
- `out/tinfoil_draft/` (my own scratch copies) deleted after it was moved into the branch.

## Upload
- NOT uploaded: the YouTube token has expired (uploader: "Token has been expired or revoked"). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 60, file `out/tinfoil/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/i_GJPKI_77A; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-21 10:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 60, file `out/tinfoil/thumbnail.jpg`; YouTube refused it twice on 2026-12-31 (429 uploadRateLimitExceeded). Later: `python scripts/youtube_upload.py thumbnail tinfoil`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); public picture checked, it matches `out/tinfoil/thumbnail.jpg` (grey difference 0.8, limit 12).
