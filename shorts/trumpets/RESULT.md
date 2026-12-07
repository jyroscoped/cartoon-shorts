# Out of Tune on Purpose - result (trumpets)

Doppler's 1842 claim and Buys Ballot's 1845 test: a cold first attempt cancelled by hail and snow, then in June a steam train between Utrecht and Maarssen with a car of trumpeters holding one note. Listeners by the track hear the note half a tone high as it comes and half a tone low as it goes, so the doubter proves Doppler right. The ball-throwing explainer and siren follow, then the weather institute and today's Doppler radar. Lead: Buys Ballot. Branch `short/trumpets`.

| item | value |
|---|---|
| duration | 68.03 s (2041 frames, 1080x1920, 30 fps) |
| words / words per second | 252 words, 3.76 w/s (voice 66.93 s, am_michael x1.34); 3.70 w/s over the full video |
| loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| true peak | -1.5 dBTP (mix, own meter); -1.4 dBFS sample peak in final.mp4 |
| speech margin | voice 9.4-11.6 LU over music+SFX per section (target >= 6) |
| QA (short_qa) | black 0, unplanned white 0, frozen 0, silences none, held frames 0 (0%) |
| POPS | all planned: 207 the star card's marks; 396/397/408/409 punch-in on Buys Ballot's frown; 484 the grin and trumpet on "sound"; 1346, 1408-1412, 1630, 1710, 1861 card elements popping in (trumpet, ball throwers, wave, ambulance, radar) |
| verifier round 1 | colour 5, lighting 4, ink 6, textures 4, characters 7, depth 5, composition 4; mean 5.0 (below 6, so round 2) |
| fixes round 1 | trumpets moved to the mouth, finer layered snow, warmer car wood, dark cab roof and darker driving wheels, cooler golden shade for contrast, muted grass, hook ride camera raised onto the trumpeters, listener moved into frame |
| verifier round 2 | colour 6, lighting 4, ink 6, textures 4, characters 7, depth 6, composition 5; mean 5.4 |
| fixes round 2 | listener in shot 10 no longer a second top hat, warmer wood. Not done (engine-wide or set work, out of scope for one build): key/rim light and cast shadows, fuller card layouts, a furnished study, polder ditches and windmills nearer the line |
| YouTube | https://youtube.com/shorts/SipytSKuUWw (private) |
| thumbnail | thumbnail NOT set: frame 484, file `out/trumpets/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (Chrome extension disconnected) |
| final video | `out/trumpets/final.mp4` (not committed) |

Notes: The train's speed and the number of runs are left out on purpose (the sources conflict). Shared change for `claude/cartoon-short`: EXTRA entries in `scripts/align_words.py` (trumpeters, hovercraft, kettles, kitchen). Leftover build files outside `out/` (audio/pisa, voice/gimli_tts.log, scripts/__pycache__, voice/hovercraft) were left alone and not committed.
