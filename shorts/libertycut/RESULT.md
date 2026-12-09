# libertycut: The Statue of Liberty Wasn't Always Green (RESULT)

The 30-second cut of liberty (TEST-MODE variant v2-cut, pair liberty): its own 119-word voice, played over chosen spans of
liberty's film. `src/videos/libertycut/story.ts` WARP maps each cut frame to a full-film frame (anchors put the cut's words on
the full film's matching words); a new span is a hard cut. The audio timeline (`audio/libertycut/timeline.py`) carries W,
SHOTS, CUTS and KICKS into the cut's frames, so the SFX and the score land on the cut.

| Item | Value |
|---|---|
| Duration | 33.567 s, 1007 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 119 words in 31.83 s, 3.74 w/s (Kokoro at 1.34); hook sentence 1.97 s; payoff ("patina") at 18.5 s, 58 %; 10 lines aligned, 0 on the fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 12 (1%), pops 23, all planned: the 14 span cuts (124, 158, 196, 572, 628, 658, 740, 876 flagged), the faster time-lapse patina steps (367-405), the react card's oxygen and water pops at the faster span (435-440), card and lens pops (130, 869). QA's shot list is liberty's (bridge_shots reads story.ts SHOTS, which keeps the full film's frames), so the cut's own cuts show up as pops |
| Look review | same world, cast and frames as liberty (its two verifier rounds: 5.0, then 5.75); frame 0 checked here: the copper statue on her pedestal, the camera mid-crane |
| Final | `out/libertycut/final.mp4` |
| Upload | https://youtube.com/shorts/vI757xpuJ0c (private) |
| Thumbnail | frame 690 (`out/libertycut/thumbnail.jpg`), set in Studio, "Changes saved" |

## Notes
- Voice-over-bed margins 9.9-11.8 LU in all sections; all music and SFX are liberty's original synthesized score and cues, re-timed.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/libertycut/stem_*.wav`, `mix.wav` (ignored by git); `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` were untracked before and were left alone.
