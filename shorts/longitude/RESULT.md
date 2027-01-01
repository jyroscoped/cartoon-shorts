# longitude: "A Carpenter Beat the Astronomers" (RESULT)

| Item | Value |
|---|---|
| Duration | 67.500 s, 2025 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 240 words in 66.17 s, 3.63 w/s (Kokoro speed 1.30); 23/23 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 9.9, sea 11.4, prize 10.4, workshop 10.4, voyage 10.5, science 11.9, ending 9.9 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0 (after the fix), held frames 0; 10 pops, all planned (see "Pops") |
| Verifier round 1 | overall 5.6: day 5, golden 6, lighting 5, ink 7, textures 6, characters 7, depth 5, composition 4. Fixed: the frame cuts (hook and five-seconds shots widened, judges and King shots pulled back and centred, the judges closer together), the cross and the purse moved clear of heads, the sparkle off the case-clock dial, the quill set in its inkpot |
| Verifier round 2 | overall 5.7: day 6, golden 5, lighting 5, ink 7, textures 6.5, characters 7, depth 4.5, composition 4.5. Applied after it: the wooden-clock, sea-clocks and five-seconds shots reframed inside the margins (no round 3 in the process). Not done: a night window and lamp light in the hook, a low golden sun shaft, street depth (yaw, roofs, foreground lamp post), William's legs, the purse marking |
| Payoff | old Harrison holds up the little watch: "It fit in his hand" at 30.3 s (45 %) |
| Lead | Harrison: our own caricature (brown work coat; brown hair, then white), no likeness |
| Final | `out/longitude/final.mp4` |

## Pops and the freeze
- The first final had a frozen span at 423-444: the street crane ended at 404 and the shot held still. The crane now runs
  to the end of the shot (118 frames); chunks 0-799 were re-rendered and QA re-run: no frozen spans.
- Pops (frame-diff spikes) in QA: 116-119 (the ship card popping in after the flash), 196 (the globe card), 933 (the
  voyage card), 1220 (the Earth card), 1313 and 1357 (the hour card and its night half), 1462 and 1583 (the gap card and
  its slice). All planned; 1356-1358 checked on `final.mp4`.

## How it is built
- Base: scaffolded from `short/xray` (the last finished short).
- Places: a London street of brick fronts (the prize), Harrison's village (a brick cottage, garden, fence), his workshop (bookshelves, a window), the Board's room.
- Hero: Harrison's workbench (vice, gear wheels, file); a tall wooden case clock with a swinging pendulum; three sea clocks (wooden cabinets on legs with white dials and two brass dumbbell balances that rock), growing in one by one; the Board's long table (green cloth, papers, inkpot and quill); an astronomer's telescope on a tripod. Posed per frame.
- Cards (wordless): a ship lost in fog with question marks; the sun fixing north-south lines on a globe while the east-west lines stay a question; the voyage track to Jamaica with the watch on deck; the Earth turning a full circle with a 24-hour dial; one hour as one slice of 24, a friend woken on the night side; the watch's home time against local noon, the gap cut from the globe.
- Score: our own 8-bar tune in G major, 104 bpm (musicbox, plucks, vibes, pads, horn, the band); SFX: watch and clock ticking, waves, coins, thumps as each sea clock appears, papers, chimes.

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/longitude/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.

## Upload
- NOT uploaded: the YouTube token has expired (uploader: "Token has been expired or revoked"). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 910, file `out/longitude/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/gZbNbSei8sI; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-22 10:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail set (API) about 17:30 PST; the public channel page shows our picture.
