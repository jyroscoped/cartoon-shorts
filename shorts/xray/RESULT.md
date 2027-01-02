# xray: "X Still Means Unknown" (RESULT)

| Item | Value |
|---|---|
| Duration | 67.000 s, 2010 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 245 words in 66.01 s, 3.71 w/s (Kokoro speed 1.31); 22/22 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.8 LU (mix) |
| True peak | -1.4 dBFS in the QA probe (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 9.9, discovery 10.4, mystery 11.0, anna 10.9, science 11.9, fame 10.4, ending 9.3 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0; 11 pops, all planned (see "Pops") |
| Verifier round 1 | overall 5.4: day 6, golden 4, lighting 4, ink 7, textures 6, characters 6, depth 5, composition 5. Fixed: golden and lamp shade warmed (golden read lavender), the glass tube shown glowing (unwrapped) in the hook, Anna and ending shots (the black sleeve read as a monitor), the bones drawn inside the screen (no overhanging square), the hook and Anna shots pulled back (faces cut), the skull bubble inside the frame |
| Verifier round 2 | overall 5.3: day 6, golden 3.5, lighting 4, ink 7, textures 6, characters 5.5, depth 5.5, composition 5. Applied after it: the hook plate moved off Anna's face, a stronger orange golden light (no round 3 in the process). Not done: bloom on the glows, a night window and oil-lamp light, Anna's bun, the hospital light box, lawn stripes and clouds |
| Payoff | his own hand bones appear on the glowing screen at 27.2 s (41 %) |
| Lead | Roentgen: our own caricature (dark hair, moustache, dark coat), no likeness |
| Final | `out/xray/final.mp4` |

## Pops
Pops (frame-diff spikes) in QA: 98-101 (the plate card popping in after the flash), 568 (the invisible card), 607 (the card's screen lighting green), 1135 (the plate popping out at 'reportedly'), 1221 (the rays card), 1384-1397 (the torch card, the torch switching on), 1640 (the Nobel card). All planned; 606-608, 1134-1136 and 1396-1398 checked on `final.mp4`.

## How it is built
- Base: scaffolded from `short/tinfoil` (the last finished short).
- Wurzburg: the Physics Institute as a long stone building with green shutters, a garden and fence; Roentgen's lab (bookshelves, a window); a hospital room (a bed with white sheets); a Wurzburg street of brick fronts.
- Hero: the apparatus on a small table (a pear-shaped glass tube on a clamp stand that glows green, a black cardboard sleeve that slides over it, an induction coil with brass terminals and wires, a photographic plate), the painted screen on its stand across the room (dark, then shining green), a book on a stand between them; posed per frame.
- Cards: the plate of Anna's hand with her ring; something invisible escaping the cardboard; rays through skin but stopped by bone and gold; a torch through fingers; the Nobel medal and a patent struck out.
- Score: our own 8-bar tune in D minor, 96 bpm (musicbox, vibes, plucks, pads, horn); SFX: the coil buzz, sparks, the switch, the screen chime, gasps, the street.

## Notes
- Not deleted (outside `out/`, FULL AUTO rule): `audio/xray/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.

## Upload
- NOT uploaded: the YouTube token has expired (uploader: "Token has been expired or revoked"). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 820, file `out/xray/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- Update 2026-12-16 (replaces any "NOT uploaded" note above): uploaded PRIVATE, https://youtube.com/shorts/97w9Z9csbWo; custom thumbnail not set yet.
- PUBLISH_AT: 2026-12-21 18:00 PT (planned)
- Update 2026-12-31 (replaces any thumbnail note above): thumbnail NOT set: frame 820, file `out/xray/thumbnail.jpg`; YouTube refused it on 2026-12-31 (429 uploadRateLimitExceeded). Later: `python scripts/youtube_upload.py thumbnail xray`.
- Update 2027-01-01 (replaces any thumbnail note above): thumbnail set (API); public picture checked, it matches `out/xray/thumbnail.jpg` (grey difference 0.7, limit 12).
