# pitch - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/pitch/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,072,000 samples = 64.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.2 LU, max momentary -10.5 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.7 LUFS, music -25.2 LUFS, sfx -40.8 LUFS (voice gain +6.20 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 4.17 dB, active (>0.1 dB) on 20.74 % of samples, >0.5 dB on 8.65 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.2 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.6 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.13 | -14.4 | -24.9 | -42.1 | -24.8 | 10.4 | 10.1 | 4.5 |
| 1927 (2-6) | 2.13-13.80 | -14.7 | -25.5 | -41.5 | -25.4 | 10.6 | 10.8 | 6.8 |
| drops (7-8) | 13.80-20.33 | -14.7 | -24.8 | -40.7 | -24.7 | 10.0 | 10.3 | 7.9 |
| mainstone (9-11) | 20.33-26.93 | -14.2 | -24.5 | -41.5 | -24.4 | 10.2 | 10.4 | 5.9 |
| misses (12-16) | 26.93-33.33 | -14.9 | -25.8 | -39.9 | -25.6 | 10.7 | 10.3 | 5.4 |
| camera (17-19) | 33.33-39.07 | -15.1 | -26.1 | -42.2 | -26.0 | 10.9 | 10.6 | 7.2 |
| cards (20-22) | 39.07-49.13 | -14.4 | -26.0 | -40.7 | -25.9 | 11.5 | 11.3 | 6.6 |
| prize (23) | 49.13-54.07 | -14.8 | -24.8 | -42.0 | -24.8 | 9.9 | 10.2 | 5.6 |
| ninth (24-25) | 54.07-60.33 | -14.7 | -25.7 | -43.4 | -25.6 | 10.9 | 10.5 | 7.0 |
| ending (26) | 60.33-64.00 | -14.0 | -23.1 | -44.2 | -23.0 | 9.1 | 13.6 | 1.7 |

## Music map (original tune, G major, 96 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, lecture -10.5, mainstone -10.5, camera -11.0, explain -12.0, prize -10.0, ninth -11.0, finale -10.0. Applied section gains (dB): hook -11.4, lecture -10.0, mainstone -8.8, camera -11.4, explain -12.0, prize -11.7, ninth -9.4, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: clock-tick plucks over a pad, the first bar on musicbox, a roll into the flash |
| 2.18 | 66 | lecture: a light oom-pah with the tune on horn, a tuba pair on 'three years', glock on 'snips'; the night room: the tune slow on musicbox over minor pads, a glock drip on each drop, a horn note sagging flat on 'nobody' twice |
| 20.38 | 612 | mainstone: a light oom-pah with the tune on fife, glock on 'patient'; quick plucks for the weekend and a falling stab on 'misses'; tiptoe plucks for the drink and a falling stab on 'falls'; musicbox and glock on 'camera' |
| 33.41 | 1002 | camera: vibes over evening pads and clock ticks; a note droops and the music cuts dead on 'out', one low drum on 'dark' |
| 39.17 | 1175 | explain: the tune slow on vibes over soft pads and a quarter-note pluck under the cards, a stab on 'shatters', glock on 'glacier' and 'stretches' |
| 49.18 | 1476 | prize: the tune on horn over a driving oom-pah, glock and cymbal on 'prize'; a lone pad after 'nothing' and a sag on 'happen' |
| 54.15 | 1624 | ninth: the tune slow on musicbox over pads, a glock drop on 'bottom', a held horn note on 'go' that never resolves, glock on 'nine' |
| 60.43 | 1813 | finale: bars 5-8 on horn and fife over a light oom-pah at golden hour; a stab and cymbal on 'fall', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_room (bed, integrated) | the office by day (shot 1) | -33 | -33.0 | -47.7 | +0.00 |
| 2 | 1.267 | 38.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 3 | 2.000 | 60.0 | amb_street (bed, integrated) | Brisbane, 1927 (shot 2) | -31 | -31.0 | -45.7 | +0.00 |
| 4 | 2.133 | 64.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 5 | 4.067 | 122.0 | amb_room (bed, integrated) | the lecture room by day (shots 3-6) | -33 | -33.0 | -47.7 | +0.00 |
| 6 | 4.200 | 126.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.7 | +0.00 |
| 7 | 4.400 | 132.0 | murmur | the students murmur | -24 | -30.0 | -44.7 | +0.00 |
| 8 | 5.667 | 170.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 9 | 7.067 | 212.0 | burner | the burner under the pot | -22 | -28.0 | -42.7 | +0.00 |
| 10 | 8.333 | 250.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 11 | 8.400 | 252.0 | pour | the hot pitch pours, thick and slow | -20 | -26.0 | -40.7 | +0.00 |
| 12 | 10.667 | 320.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.7 | +0.00 |
| 13 | 11.733 | 352.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.7 | +0.00 |
| 14 | 11.900 | 357.0 | snip | scissors snip the sealed stem | -16 | -22.0 | -36.7 | +0.00 |
| 15 | 12.867 | 386.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 16 | 13.600 | 408.0 | amb_night (bed, integrated) | the lecture room at night (shot 7) | -33 | -33.0 | -47.7 | +0.00 |
| 17 | 13.800 | 414.0 | whoosh_xfade | crossfade into shot 7 | -18 | -24.0 | -38.7 | +0.00 |
| 18 | 15.133 | 454.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 19 | 15.867 | 476.0 | plop | the first drop lands on the beaker | -17 | -23.0 | -37.7 | +0.00 |
| 20 | 16.300 | 489.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 21 | 16.367 | 491.0 | slide | nobody sees it: a deflating whistle | -21 | -27.0 | -41.7 | +0.00 |
| 22 | 17.000 | 510.0 | amb_room (bed, integrated) | the lecture room, then the office (shots 8-11) | -33 | -33.0 | -47.7 | +0.00 |
| 23 | 17.200 | 516.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.7 | +0.00 |
| 24 | 18.300 | 549.0 | plop | the second drop lands | -17 | -23.0 | -37.7 | +0.00 |
| 25 | 19.033 | 571.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 26 | 20.333 | 610.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.7 | +0.00 |
| 27 | 22.033 | 661.0 | step | Mainstone's footsteps | -24 | -30.0 | -44.7 | +0.00 |
| 28 | 22.267 | 668.0 | step | Mainstone's footsteps | -24 | -30.0 | -44.7 | +0.00 |
| 29 | 22.367 | 671.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 30 | 22.500 | 675.0 | step | Mainstone's footsteps | -24 | -30.0 | -44.7 | +0.00 |
| 31 | 23.467 | 704.0 | ting | ready | -21 | -27.0 | -41.7 | +0.00 |
| 32 | 23.833 | 715.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 33 | 24.400 | 732.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 34 | 25.000 | 750.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.7 | +0.00 |
| 35 | 26.800 | 804.0 | amb_park (bed, integrated) | the weekend by the river (shot 12) | -31 | -31.0 | -45.7 | +0.00 |
| 36 | 26.867 | 806.0 | step | he goes home | -24 | -30.0 | -44.7 | +0.00 |
| 37 | 26.933 | 808.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 38 | 27.067 | 812.0 | step | he goes home | -24 | -30.0 | -44.7 | +0.00 |
| 39 | 27.267 | 818.0 | step | he goes home | -24 | -30.0 | -44.7 | +0.00 |
| 40 | 27.933 | 838.0 | amb_room (bed, integrated) | the office (shots 13-16) | -33 | -33.0 | -47.7 | +0.00 |
| 41 | 28.100 | 843.0 | slide | misses it: a long low slide | -20 | -26.0 | -40.7 | +0.00 |
| 42 | 28.267 | 848.0 | plop | the drop lands with nobody there | -17 | -23.0 | -37.7 | +0.00 |
| 43 | 28.733 | 862.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 44 | 29.567 | 887.0 | step | he steps out | -24 | -30.0 | -44.7 | +0.00 |
| 45 | 29.767 | 893.0 | step | he steps out | -24 | -30.0 | -44.7 | +0.00 |
| 46 | 30.067 | 902.0 | cup | a cup set down on a saucer | -20 | -26.0 | -40.7 | +0.00 |
| 47 | 31.133 | 934.0 | plop | the drop lands again | -17 | -23.0 | -37.7 | +0.00 |
| 48 | 31.400 | 942.0 | slide | missed again | -21 | -27.0 | -41.7 | +0.00 |
| 49 | 31.600 | 948.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.7 | +0.00 |
| 50 | 32.767 | 983.0 | click | the camera switches on | -19 | -25.0 | -39.7 | +0.00 |
| 51 | 33.133 | 994.0 | amb_night (bed, integrated) | the office in the evening (shots 17-18) | -33 | -33.0 | -47.7 | +0.00 |
| 52 | 33.333 | 1000.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 53 | 33.467 | 1004.0 | whir | the camera whirs as it records | -26 | -32.0 | -46.7 | +0.00 |
| 54 | 35.533 | 1066.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 55 | 37.600 | 1128.0 | power | the power goes out: a zap and a dying hum | -16 | -22.0 | -36.7 | +0.00 |
| 56 | 37.667 | 1130.0 | amb_dark (bed, integrated) | the power cut (shots 18-19) | -38 | -38.0 | -52.7 | +0.00 |
| 57 | 38.933 | 1168.0 | amb_card (bed, integrated) | the explainer cards (shots 20-22) | -37 | -37.0 | -51.7 | +0.00 |
| 58 | 39.067 | 1172.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.7 | +0.00 |
| 59 | 39.133 | 1174.0 | pop | card 20 | -17 | -23.0 | -37.7 | +0.00 |
| 60 | 40.433 | 1213.0 | hammer | the hammer swings | -16 | -22.0 | -36.7 | +0.00 |
| 61 | 41.267 | 1238.0 | shatter | the pitch shatters like glass | -15 | -21.0 | -35.7 | +0.00 |
| 62 | 42.333 | 1270.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.7 | +0.00 |
| 63 | 42.400 | 1272.0 | pop | card 21 | -17 | -23.0 | -37.7 | +0.00 |
| 64 | 42.733 | 1282.0 | trickle | syrup drips | -21 | -27.0 | -41.7 | +0.00 |
| 65 | 44.900 | 1347.0 | creak | the glacier creeps: a low groan | -21 | -27.0 | -41.7 | +0.00 |
| 66 | 46.333 | 1390.0 | whoosh_xfade | crossfade into shot 22 | -18 | -24.0 | -38.7 | +0.00 |
| 67 | 46.400 | 1392.0 | pop | card 22 | -17 | -23.0 | -37.7 | +0.00 |
| 68 | 47.833 | 1435.0 | stretch | the drop stretches | -21 | -27.0 | -41.7 | +0.00 |
| 69 | 49.000 | 1470.0 | amb_room (bed, integrated) | the office (shots 23-25) | -33 | -33.0 | -47.7 | +0.00 |
| 70 | 49.133 | 1474.0 | whoosh_xfade | crossfade into shot 23 | -18 | -24.0 | -38.7 | +0.00 |
| 71 | 51.600 | 1548.0 | applause | applause for the prize | -20 | -26.0 | -40.7 | +0.00 |
| 72 | 52.800 | 1584.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 73 | 54.067 | 1622.0 | whoosh_xfade | crossfade into shot 24 | -18 | -24.0 | -38.7 | +0.00 |
| 74 | 55.133 | 1654.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 75 | 56.467 | 1694.0 | touch | the ninth drop touches the pile, softly | -19 | -25.0 | -39.7 | +0.00 |
| 76 | 59.600 | 1788.0 | ting | nine drops | -21 | -27.0 | -41.7 | +0.00 |
| 77 | 60.133 | 1804.0 | amb_golden (bed, integrated) | the office at golden hour (shot 26) | -33 | -33.0 | -47.7 | +0.00 |
| 78 | 60.333 | 1810.0 | whoosh_xfade | crossfade into shot 26 | -18 | -24.0 | -38.7 | +0.00 |
| 79 | 61.300 | 1839.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
