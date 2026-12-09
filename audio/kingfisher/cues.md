# kingfisher - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/kingfisher/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,040,000 samples = 63.333 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -10.4 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.6 LUFS, music -25.2 LUFS, sfx -39.3 LUFS (voice gain +6.46 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.41 dB, active (>0.1 dB) on 19.98 % of samples, >0.5 dB on 9.07 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.3 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.6 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.60 | -14.7 | -24.7 | -34.9 | -24.3 | 9.6 | 9.6 | 5.5 |
| setup (2-6) | 3.60-17.60 | -14.4 | -24.9 | -38.7 | -24.7 | 10.3 | 10.4 | 6.4 |
| cards (7-10) | 17.60-29.13 | -14.5 | -26.5 | -39.2 | -26.4 | 11.9 | 11.9 | 8.2 |
| bird (11-13) | 29.13-38.73 | -14.6 | -25.6 | -41.2 | -25.5 | 10.9 | 11.3 | 7.1 |
| lab (14-15) | 38.73-44.53 | -14.5 | -25.5 | -40.0 | -25.4 | 10.9 | 10.4 | 6.8 |
| train (16-17) | 44.53-52.07 | -14.3 | -24.3 | -41.6 | -24.3 | 9.9 | 10.4 | 5.1 |
| owl (18-19) | 52.07-57.73 | -14.8 | -25.8 | -42.3 | -25.8 | 11.0 | 15.8 | 8.1 |
| ending (20) | 57.73-63.33 | -14.8 | -23.6 | -42.8 | -23.5 | 8.7 | 11.1 | 5.8 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, setup -10.5, cards -12.0, bird -11.0, lab -11.0, train -10.0, owl -11.0, ending -10.0. Applied section gains (dB): hook -9.7, setup -9.6, cards -9.6, bird -10.2, lab -11.2, train -10.9, owl -10.0, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a low pad and a creeping climb in the tunnel, a stab and cymbal on 'boom', a chug and roll into the flash |
| 3.65 | 110 | setup: the tune on fife over a quick oom-pah, a climb into the tunnel, a stab on 'bang', glock on 'bag'; vibes in the office, a sagging horn on 'down'; musicbox for the birdwatcher |
| 17.68 | 530 | cards: soft pads, a climb under 'squeezing', stabs and cymbals on 'boom' and 'bang' |
| 29.16 | 875 | bird: hopeful plucks on 'luckily', glock on 'kingfisher', a falling glock for the dive, a hush on 'barely a splash', vibes for the beak |
| 38.78 | 1164 | lab: the tune on vibes over a chug, glock on 'winning', plucks under the match |
| 44.58 | 1337 | train: the tune on horn and fife over the band for the new train, light plucks as it slides out quietly |
| 52.20 | 1566 | owl: a falling stab on 'unluckily', musicbox and soft pads for the owl |
| 57.78 | 1734 | ending: the tune home on horn and fife, glock on each bird, a stab and cymbal on 'fly', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_valley (bed, integrated) | the valley: breeze over the rice fields, birds | -31 | -31.0 | -45.6 | +0.00 |
| 2 | 0.333 | 10.0 | rumble_in | the train rumbling inside the tunnel | -22 | -28.0 | -42.6 | +0.00 |
| 3 | 2.167 | 65.0 | pass | the train bursts out and past | -15 | -21.0 | -35.6 | +0.00 |
| 4 | 2.200 | 66.0 | boom | the tunnel boom | -8 | -14.0 | -28.6 | +0.00 |
| 5 | 3.467 | 104.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 6 | 3.600 | 108.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.6 | +0.00 |
| 7 | 3.600 | 108.0 | run | pacing the blunt-nosed train | -21 | -27.0 | -41.6 | +0.00 |
| 8 | 6.400 | 192.0 | swish | faster and faster | -21 | -27.0 | -41.6 | +0.00 |
| 9 | 6.867 | 206.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 10 | 8.133 | 244.0 | rumble_in | the train rumbling in the tunnel | -22 | -28.0 | -42.6 | +0.00 |
| 11 | 8.933 | 268.0 | pass | the train out of the tunnel | -16 | -22.0 | -36.6 | +0.00 |
| 12 | 8.967 | 269.0 | boom | BANG out of the tunnel | -8 | -14.0 | -28.6 | +0.00 |
| 13 | 10.700 | 321.0 | bagpop | a giant paper bag popping | -14 | -20.0 | -34.6 | +0.00 |
| 14 | 11.000 | 330.0 | amb_office (bed, integrated) | the engineering office: room tone, a clock | -34 | -34.0 | -48.6 | +0.00 |
| 15 | 11.133 | 334.0 | rustle | the boss hands over the job sheet | -24 | -30.0 | -44.6 | +0.00 |
| 16 | 11.133 | 334.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.6 | +0.00 |
| 17 | 13.233 | 397.0 | ding | his name | -21 | -27.0 | -41.6 | +0.00 |
| 18 | 14.000 | 420.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 19 | 14.200 | 426.0 | shh | quieter | -23 | -29.0 | -43.6 | +0.00 |
| 20 | 15.367 | 461.0 | slide | without slowing down | -22 | -28.0 | -42.6 | +0.00 |
| 21 | 15.733 | 472.0 | amb_river (bed, integrated) | the river bank: lapping water, reeds, birds | -31 | -31.0 | -45.6 | +0.00 |
| 22 | 15.867 | 476.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.6 | +0.00 |
| 23 | 16.133 | 484.0 | kfcall | a kingfisher calls off-screen | -26 | -32.0 | -46.6 | +0.00 |
| 24 | 16.833 | 505.0 | binoc | binoculars up | -22 | -28.0 | -42.6 | +0.00 |
| 25 | 17.467 | 524.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 26 | 17.600 | 528.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.6 | +0.00 |
| 27 | 17.667 | 530.0 | pop | card 7 | -19 | -25.0 | -39.6 | +0.00 |
| 28 | 19.767 | 593.0 | hiss | the plunger pushes the air | -22 | -28.0 | -42.6 | +0.00 |
| 29 | 20.733 | 622.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.6 | +0.00 |
| 30 | 20.800 | 624.0 | pop | card 8 | -19 | -25.0 | -39.6 | +0.00 |
| 31 | 21.067 | 632.0 | swish | the blunt nose | -22 | -28.0 | -42.6 | +0.00 |
| 32 | 21.567 | 647.0 | push | the nose shoves the air | -20 | -26.0 | -40.6 | +0.00 |
| 33 | 22.633 | 679.0 | rise | squeezing tighter and tighter | -22 | -28.0 | -42.6 | +0.00 |
| 34 | 24.067 | 722.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.6 | +0.00 |
| 35 | 24.133 | 724.0 | pop | card 9 | -19 | -25.0 | -39.6 | +0.00 |
| 36 | 26.933 | 808.0 | boom | the pressure wave booms out | -12 | -18.0 | -32.6 | +0.00 |
| 37 | 27.400 | 822.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.6 | +0.00 |
| 38 | 27.467 | 824.0 | pop | card 10 | -19 | -25.0 | -39.6 | +0.00 |
| 39 | 27.500 | 825.0 | swish | faster | -21 | -27.0 | -41.6 | +0.00 |
| 40 | 28.700 | 861.0 | boom | the bigger bang | -11 | -17.0 | -31.6 | +0.00 |
| 41 | 29.000 | 870.0 | amb_river (bed, integrated) | the river bank: lapping water, reeds, birds | -31 | -31.0 | -45.6 | +0.00 |
| 42 | 29.133 | 874.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.6 | +0.00 |
| 43 | 30.267 | 908.0 | ting | a creature that solves it | -22 | -28.0 | -42.6 | +0.00 |
| 44 | 32.333 | 970.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 45 | 32.400 | 972.0 | kfcall | the kingfisher calls | -17 | -23.0 | -37.6 | +0.00 |
| 46 | 33.267 | 998.0 | dive | the kingfisher dives | -18 | -24.0 | -38.6 | +0.00 |
| 47 | 36.033 | 1081.0 | plip | barely a splash | -16 | -22.0 | -36.6 | +0.00 |
| 48 | 36.533 | 1096.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 49 | 36.667 | 1100.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.6 | +0.00 |
| 50 | 36.733 | 1102.0 | pop | card 13 | -19 | -25.0 | -39.6 | +0.00 |
| 51 | 37.233 | 1117.0 | swish | the beak punches in | -21 | -27.0 | -41.6 | +0.00 |
| 52 | 38.067 | 1142.0 | ting | it parts the water | -22 | -28.0 | -42.6 | +0.00 |
| 53 | 38.600 | 1158.0 | amb_office (bed, integrated) | the engineering office: room tone, a clock | -34 | -34.0 | -48.6 | +0.00 |
| 54 | 38.733 | 1162.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.6 | +0.00 |
| 55 | 39.100 | 1173.0 | shot | a test bullet through the pipe | -19 | -25.0 | -39.6 | +0.00 |
| 56 | 39.433 | 1183.0 | shot | a test bullet through the pipe | -19 | -25.0 | -39.6 | +0.00 |
| 57 | 39.800 | 1194.0 | shot | a test bullet through the pipe | -19 | -25.0 | -39.6 | +0.00 |
| 58 | 40.533 | 1216.0 | plop | a model nose dropped in the tank | -17 | -23.0 | -37.6 | +0.00 |
| 59 | 41.400 | 1242.0 | plip | a beak-shaped one slips in | -18 | -24.0 | -38.6 | +0.00 |
| 60 | 41.800 | 1254.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 61 | 41.933 | 1258.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.6 | +0.00 |
| 62 | 41.967 | 1259.0 | chime | the winning shape | -20 | -26.0 | -40.6 | +0.00 |
| 63 | 42.000 | 1260.0 | pop | card 15 | -19 | -25.0 | -39.6 | +0.00 |
| 64 | 42.967 | 1289.0 | ding | exactly | -21 | -27.0 | -41.6 | +0.00 |
| 65 | 44.100 | 1323.0 | kfcall | the kingfisher's beak | -22 | -28.0 | -42.6 | +0.00 |
| 66 | 44.400 | 1332.0 | amb_valley (bed, integrated) | the valley: breeze over the rice fields, birds | -31 | -31.0 | -45.6 | +0.00 |
| 67 | 44.533 | 1336.0 | run | the new train | -23 | -29.0 | -43.6 | +0.00 |
| 68 | 44.533 | 1336.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.6 | +0.00 |
| 69 | 45.767 | 1373.0 | chime | the new train enters service | -20 | -26.0 | -40.6 | +0.00 |
| 70 | 48.400 | 1452.0 | pass | the new nose slides out quietly | -24 | -30.0 | -44.6 | +0.00 |
| 71 | 48.400 | 1452.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 72 | 51.533 | 1546.0 | swish | and faster | -22 | -28.0 | -42.6 | +0.00 |
| 73 | 51.933 | 1558.0 | amb_office (bed, integrated) | the engineering office: room tone, a clock | -34 | -34.0 | -48.6 | +0.00 |
| 74 | 52.067 | 1562.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.6 | +0.00 |
| 75 | 53.600 | 1608.0 | boing | wasn't the first bird | -21 | -27.0 | -41.6 | +0.00 |
| 76 | 54.733 | 1642.0 | amb_roof (bed, integrated) | the train roof: wind and the wire's buzz | -32 | -32.0 | -46.6 | +0.00 |
| 77 | 54.867 | 1646.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.6 | +0.00 |
| 78 | 54.967 | 1649.0 | clank | the arm that touches the wire | -21 | -27.0 | -41.6 | +0.00 |
| 79 | 56.900 | 1707.0 | hoot | an owl | -16 | -22.0 | -36.6 | +0.00 |
| 80 | 57.233 | 1717.0 | swish | soft owl feathers | -23 | -29.0 | -43.6 | +0.00 |
| 81 | 57.600 | 1728.0 | amb_golden (bed, integrated) | the fence at golden hour: breeze, crickets | -33 | -33.0 | -47.6 | +0.00 |
| 82 | 57.733 | 1732.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.6 | +0.00 |
| 83 | 57.933 | 1738.0 | pass | the new train glides past far below | -27 | -33.0 | -47.6 | +0.00 |
| 84 | 59.233 | 1777.0 | kfcall | the kingfisher | -18 | -24.0 | -38.6 | +0.00 |
| 85 | 59.967 | 1799.0 | hoot | the owl | -18 | -24.0 | -38.6 | +0.00 |
| 86 | 61.167 | 1835.0 | ting | it still doesn't fly | -21 | -27.0 | -41.6 | +0.00 |
