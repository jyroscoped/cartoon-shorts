# flop: "He Jumped Backwards and Won" (RESULT)

| Item | Value |
|---|---|
| Duration | 62.667 s, 1880 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 249 words in 61.17 s (Kokoro am_michael 1.34); 22/22 lines aligned, 0 fallbacks |
| Loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| True peak | -1.3 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: at least 9.3 LU in every section |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 38 (2 %, card holds); 10 pops, all planned (see "Pops") |
| Verifier round 1 | overall 5.5: day 7, golden 4, lighting 4, ink 7, textures 5, characters 6, depth 6, composition 5. Round 2 was run because golden and lighting were under 5 |
| Verifier round 2 | overall 4.25: day 5, golden 3, lighting 3, ink 5, textures 3, characters 6, depth 5, composition 4. Applied after the rounds: the gold medal on the chest, the ending camera, a crowd texture in the stadium bowl, the jump top raised 0.55 m (clear of the bar), the bar-up camera, lying jumpers moved to z +-1.9, a warmer golden grade (no round 3 in the process) |
| Payoff | the towel over a washing line at 41.3 s (66 %) |
| Lead | Fosbury: our own caricature (lanky teenager in a blue vest), no likeness |
| Final | `out/flop/final.mp4` |

## Pops
Pops (frame-diff spikes) in QA: 739, 740, 741, 742, 745 (the blue foam mats sliding in over the sand pit, shot 10), 930 (the face-down card popping in), 1116 (the arched-back card popping in), 1242, 1243, 1245 (the towel card popping in). All planned; checked on frames 738-1246 of `final.mp4`.

## How it is built
- Base: scaffolded from `short/leviathan` (the last finished short), sets and hero written new.
- A school track (sand pit, standards, bleachers) for the 1960s; the Mexico City stadium bowl with a crowd texture for 1968.
- Hero: high-jump rigs (standards, a red-and-white bar that rises, sand pit, blue foam mats), jumpers rolled as billboard cards around the body centre so the back arches over the bar.
- Cards: the newspaper calling him lazy, the gold medal, the balance point under the bar, face-down vs arched over the bar, the towel on a washing line.
- Score: our own; SFX: run-up steps, the bar knocks, the thud on the mats, the stadium crowd, the medal.

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/flop/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.

## Upload
- NOT uploaded: the YouTube token has expired (uploader: "Token has been expired or revoked"). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 30, file `out/flop/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- PUBLISH_AT: 2026-12-19 18:00 PT (planned)
