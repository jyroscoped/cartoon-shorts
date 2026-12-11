# niagara: The Day the Army Switched Off Niagara Falls (RESULT)

| Item | Value |
|---|---|
| Duration | 68.400 s, 2052 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 254 words in 66.95 s, 3.79 w/s (Kokoro, hook line at HOOK_SPEED); hook sentence 2.10 s (8 words); 24/24 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 20 (1%), pops 6, all planned: card pops (half card 435, sand card 904 and its diversion arrow 958, report card 1346-1347, books card 1620) |
| Verifier round 1 | overall 4.5: day 5, golden 6, lighting 4, ink 4, textures 4, characters 5, depth 4, composition 4; frame 0 FAIL. Fixed: solid boulders (jitter keyed on corner position; polyhedra are non-indexed), frame 0 closer on the shocked engineer and his switch, softer falls ribbons, mist at the American Falls' foot, golden-tinted water, slab riverbed, sage grass, darker water, rainbow raised into the mist, wider ending, 12-person crowd, camp extras inside frame |
| Verifier round 2 | overall 4.0 (fresh Opus verifier): day 4, golden 5, lighting 3, ink 4, textures 4, characters 5, depth 4, composition 3; frame 0 FAIL (falls read as a streak band). Then: low-angle frame 0 with the crest against the sky, the engineer large in the lower third next to the switch, a flatter curtain so the pile stays in front; a fresh frame-0 check passed (no round 3 in the process) |
| Payoff | the falls slow to a trickle at 37.1 s (54 %) |
| Final | `out/niagara/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/niagara/music.py`, `sfx.py`, `mix.py`): our own 8-bar F major theme; a falls roar that cuts out on "switched" and returns on "roared"; rock cracks and crashes, truck dumps, the switch clunk, a power-down, books falling; stabs on the key words. Voice-over-bed margins 10-11 LU in all sections.
- The falls, the talus, the cofferdam and the trucks are our own stylised models, not survey replicas; characters are our own caricatures, not likenesses.
- Not landed (verifier round 2): opaque depth-writing curtain behind the pile, a green crest bulge with foam, inked city towers on the aerial, head-and-shoulders golden close-ups, deeper key/rim lighting with vignette and bloom, gaps at the cofferdam base.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/niagara/stem_*.wav`, `mix.wav` (ignored by git); `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` were untracked and were left alone.

## Upload
- NOT uploaded: the YouTube token has expired (uploader exit 2). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 10, file `out/niagara/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- PUBLISH_AT: 2026-12-18 10:00 PT (planned; 24 h after its cut niagaracut, which goes first this pair because liberty went first last pair)
