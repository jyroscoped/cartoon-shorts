# Two Hundred Monks Jumped at Once - result (monks)

The Leyden jar, 1746: Musschenbroek stores electricity in a jar of water and gets the shock of his life; in Paris the Abbe Nollet zaps 180 royal guards for Louis XV, then a mile-long ring of about 200 monks, and learns that electricity travels incredibly fast. Lead: Nollet. Branch `short/monks`.

| item | value |
|---|---|
| duration | 65.50 s (1965 frames, 1080x1920, 30 fps) |
| words / words per second | 253 words, 3.93 w/s (voice 64.41 s, am_michael x1.34); 3.86 w/s over the full video |
| loudness | -15.0 LUFS integrated, LRA 1.1 LU |
| true peak | -1.5 dBTP (mix, own meter); -1.4 dBFS sample peak in final.mp4 |
| speech margin | voice 9.5-11.8 LU over music+SFX per section (target >= 6) |
| QA (short_qa) | black 0, unplanned white 0, frozen 0, silences none, held frames 3 (0%) |
| POPS | all planned: 943 the zap into the first monk; 1171, 1270, 1350, 1682 card pop-ins (bucket, wire, hose, gadgets); 1821 Musschenbroek's head shake on "not". Two glitches fixed and re-rendered: 761/769 guards culled as the lens crept in |
| verifier round 1 | colour day 7, colour golden 4, lighting 4, ink 7, textures 6, characters 6, depth 6, composition 5; mean 5.6 (below 6, so round 2) |
| fixes round 1 | monastery shots 10-11 golden for one golden run, hops 0.85 m and a lower closer camera, softer wire glow, warmer golden grade and sky, warm lab shade, lab close-up reframed, ending pushed toward the king's stand, frizz raised and its grey smoke balls replaced with faint wisps |
| verifier round 2 | colour day 6, colour golden 4, lighting 4, ink 7, textures 6, characters 6, depth 5, composition 5; mean 5.4 |
| fixes round 2 | no frizz over the guards' tricorns, thinner golden fog. Not done (engine-wide work, out of scope for one build): stronger key/rim light, violet golden shadows, painted grass tufts |
| final video | `out/monks/final.mp4` (not committed) |
| YouTube | https://youtube.com/shorts/GaxxDBau6Hc (private) |
| thumbnail | thumbnail NOT set: frame 1655, file `out/monks/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (the Chrome extension disconnected) |

Notes: Kept "about 200 monks" and "about a mile" as in the sources. Shared changes for `claude/cartoon-short`: `hat: "hood"` in `src/engine/toon.ts`, new SAY entries in `scripts/tts_kokoro.py` and EXTRA entries in `scripts/align_words.py`. Leftover build files outside `out/` (audio/pisa, voice/gimli_tts.log, scripts/__pycache__) were left alone and not committed.
