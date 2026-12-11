# walkie: "The London Skyscraper That Melted a Car" (RESULT)

| Item | Value |
|---|---|
| Duration | 64.333 s, 1930 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 250 words in 62.64 s, 3.99 w/s (Kokoro am_michael 1.38, hook line at HOOK_SPEED 1.45); hook sentence 2.00 s (7 words); 26/26 lines aligned, 0 fallbacks |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (limiter ceiling -1.5 dBTP) |
| Speech margin | voice over music+SFX: hook 10.8, tower 10.9, melt 10.9, science 11.4, ending 9.9 LU |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 47 (2%), pops 10, all planned: the thermometer card drawing in (737), the flat-window card (886), the concave-mirror card popping in (954-959), the magnifier card (1151) and its leaf-to-tower morph (1227), the bill card (1348) |
| Verifier round 1 | overall 5.1: day 6, golden 7, lighting 4, ink 6, textures 3, characters 5, depth 5, composition 5; frame 0 FAIL (no visible melt). Fixed: a heated, dripping wing mirror and a shocked driver from frame 0, a long low saloon with round lamps and a grille, 36-segment wheels, narrower brighter beams, a larger, less repetitive curtain-wall texture, a red bus and a black cab, closer worker and Londoner staging, focus on the Londoners |
| Verifier round 2 | overall 5.9 (fresh Opus verifier): day 6, golden 6, lighting 5, ink 7, textures 5, characters 7, depth 6, composition 5; frame 0 PASS. Applied after it: the hook camera 3 m from the melting mirror with the tower behind and the driver shocked over the roof, grey smoke, the worker clear of the cones (no round 3 in the process) |
| Payoff | every pane's light squeezed into one hot patch on the street at 37.1 s (58 %) |
| Lead | the Jaguar's driver: our own unnamed caricature (no likeness of real people; the architect is also a generic caricature) |
| Final | `out/walkie/final.mp4` |

## How it is built
- New world on niagara's engine scaffold: a curved glass slab tower (concave south face leaning out toward the top), Eastcheap with parking bays, shopfronts and a barber's pole, City blocks culled off every camera's sight line, a red bus and a black cab; Las Vegas: a curved hotel over a pool deck with loungers and palms.
- Posed props: the Jaguar parking, its wing mirrors sagging and dripping, the badge sagging, the side panels rippling, the barber's doormat scorching, additive beams from the face to a hot patch, the 2013 crane, the sunshade fins, cones and barriers, the Vegas beam on the deck.
- Cards: thermometer and frying egg, flat window, concave mirror, magnifying glass becoming a skyscraper, the repair bill.
- Score: our own 8-bar tune, re-arranged for the picture; SFX: London traffic, high wind, a pool deck, sizzles, melts, a buckling panel, cones, fins, laughs, splashes, a zap.

## Notes
- Not landed (verifier round 2): camera-facing beam planes, a rounded mirror housing with silver glass, an off-axis orbit of the Vegas hotel, tapered palm fronds, a pointing Londoner.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/walkie/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.

## Upload
- NOT uploaded: the YouTube token has expired (uploader exit 2). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 10, file `out/walkie/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- PUBLISH_AT: 2026-12-17 18:00 PT (planned)
