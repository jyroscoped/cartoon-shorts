# leviathan: "The Ship That Refused to Launch" (RESULT)

| Item | Value |
|---|---|
| Duration | 63.000 s, 1890 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 249 words in 61.51 s, 4.05 w/s (Kokoro am_michael 1.34, hook line at HOOK_SPEED 1.42); 23/23 lines aligned, 0 fallbacks; only "a" under 50 ms |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.3 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 10.3, yard 9.9, stuck 10.8, cards+night 11.8, float 9.6, sea 10.4, ending 9.6 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0; 8 pops after the fix, all planned (see "Pops") |
| Verifier round 1 | overall 4.4: day 5, golden 4, lighting 3, ink 6, textures 4, characters 6, depth 4, composition 3. Fixed: the night ram shot (reframed side-on, lantern glows), the crowd (30 jittered billboards in three rows, focus on them), the burst (ram unblocked, worker moved), the hook camera pulled back and up, a mud (not plank) yard floor, the red band only at the waterline, the aerial with the yard in frame, golden sun lower |
| Verifier round 2 | overall 5.1: day 5, golden 4, lighting 4, ink 6, textures 5, characters 7, depth 5, composition 5. Applied after it: the ending sailor in the left third and in focus, a lighter navy hull, the aerial cross sharp (no round 3 in the process) |
| Payoff | the fridge's first push is the hardest at 42.0 s (67 %) |
| Lead | Brunel: our own caricature (tall stovepipe hat), no likeness |
| Final | `out/leviathan/final.mp4` |

## Pops
Pops (frame-diff spikes) in the first QA run: 252, 266 (the football pitches popping onto the card), 438 (the side card's red cross), 1104 (the grip card popping in), 1140 (the moving block appearing on the grip card), 1163 (GLITCH: the grip card's block slid on `t % 1` and jumped back; fixed to a single slide and that chunk re-rendered), 1190 (the fridge card popping in), 1519 (the cut to Brunel on the bank), 1704 (the map card popping in). All others planned.

## How it is built
- Base: scaffolded from `short/olympic` (ships, river and quay) instead of the last finished short (walkie), because the story is a ship on a river; noted as a deviation from BATCH BUILD step 2.
- The Thames at Millwall: the yard on the far bank (mud, timber stacks, sheds, sheerlegs, stands, flags, lanterns), the public quay on the near bank; the open Atlantic for the cable.
- Hero: the Great Eastern (long black hull, red waterline band, gold line, portholes, five funnels, six masts, paddle boxes, cradle), launch ways, iron rams and the red-and-gold Birmingham rams (one splits open), the chain checking drum, a capstan barge, cable tanks and the stern sheave with the cable.
- Cards: two football pitches with the ship over them, the sideways slide, rough surfaces gripping at rest vs gliding, the fridge on a kitchen floor, the Atlantic with the cable line.
- Score: our own 8-bar march in F; SFX: the yard, the crowd, the hammer on the drum, the capstan, the ram pumping and bursting, the night yard, the big splash, paddles at sea, the cable running out.

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/leviathan/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.

## Upload
- NOT uploaded: the YouTube token has expired (uploader exit 2). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 700, file `out/leviathan/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- PUBLISH_AT: 2026-12-18 08:00 PT (planned)
