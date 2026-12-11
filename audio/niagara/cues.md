# niagara - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/niagara/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,283,200 samples = 68.400 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -9.9 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.7 LUFS, music -25.4 LUFS, sfx -39.0 LUFS (voice gain +5.95 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.47 dB, active (>0.1 dB) on 17.71 % of samples, >0.5 dB on 7.70 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.3 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.23 | -14.6 | -25.6 | -35.9 | -25.2 | 10.6 | 9.9 | 3.1 |
| trouble (2-9) | 2.23-20.00 | -14.8 | -25.8 | -37.4 | -25.5 | 10.7 | 10.5 | 6.2 |
| army (10-13) | 20.00-33.73 | -14.5 | -25.0 | -40.9 | -24.9 | 10.4 | 9.4 | 5.1 |
| dry (14-21) | 33.73-57.63 | -14.6 | -25.6 | -42.4 | -25.6 | 11.0 | 11.0 | 5.1 |
| ending (22-24) | 57.63-68.40 | -15.1 | -24.7 | -38.1 | -24.6 | 9.5 | 9.9 | 6.2 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, trouble -11.0, army -10.5, dry -11.0, ending -10.0. Applied section gains (dB): hook -10.2, trouble -8.5, army -9.7, dry -7.5, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: low pads and a creeping climb, a falling stab on 'switched', a roll into the flash |
| 2.28 | 68 | trouble: plucks of the tune, a stab on 'problem', a climb and a stab + cymbal on 'crashed', a falling stab on 'drop', a stab on 'nobody' |
| 20.05 | 602 | army: plucks at the camp, the band and the tune on horn for the dam, stabs on 'dumped' and 'rock', a cymbal on 'dam' |
| 33.78 | 1014 | dry: a falling stab on 'trickle', glassy pads and glock, a stab on 'question', glock on 'leave', plucks for the survey, a falling stab on 'tips' |
| 57.68 | 1730 | ending: a climb and a stab + cymbal on 'roared', the band and the tune home on horn and fife, a button on 'standing' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_hook (bed, integrated) | the falls roar, then cut out at the switch | -22 | -22.0 | -36.7 | +0.00 |
| 2 | 0.867 | 26.0 | clunk | the big switch thrown | -18 | -24.0 | -38.7 | +0.00 |
| 3 | 0.933 | 28.0 | powerdown | the roar winds down | -23 | -29.0 | -43.7 | +0.00 |
| 4 | 2.100 | 63.0 | amb_air (bed, integrated) | from the air: wind, the far roar | -27 | -27.0 | -41.7 | +0.00 |
| 5 | 2.100 | 63.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 6 | 2.233 | 67.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.7 | +0.00 |
| 7 | 5.733 | 172.0 | amb_point (bed, integrated) | Prospect Point: the falls, sightseers | -26 | -26.0 | -40.7 | +0.00 |
| 8 | 5.867 | 176.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.7 | +0.00 |
| 9 | 7.267 | 218.0 | pop | a red bang icon | -20 | -26.0 | -40.7 | +0.00 |
| 10 | 7.867 | 236.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 11 | 7.900 | 237.0 | amb_falls (bed, integrated) | the foot of the falls: the roar | -23 | -23.0 | -37.7 | +0.00 |
| 12 | 8.733 | 262.0 | crack | the lip cracks | -18 | -24.0 | -38.7 | +0.00 |
| 13 | 9.267 | 278.0 | crash | the chunk lands on the pile | -19 | -25.0 | -39.7 | +0.00 |
| 14 | 9.567 | 287.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 15 | 10.200 | 306.0 | crack | the slab splits away | -17 | -23.0 | -37.7 | +0.00 |
| 16 | 10.800 | 324.0 | crash | the slab crashes to the bottom | -14 | -20.0 | -34.7 | +0.00 |
| 17 | 13.233 | 397.0 | rise | the camera climbs the pile | -24 | -30.0 | -44.7 | +0.00 |
| 18 | 14.100 | 423.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 19 | 14.233 | 427.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.7 | +0.00 |
| 20 | 14.300 | 429.0 | pop | card 7 | -19 | -25.0 | -39.7 | +0.00 |
| 21 | 15.433 | 463.0 | slide | half the drop lost | -22 | -28.0 | -42.7 | +0.00 |
| 22 | 16.167 | 485.0 | amb_falls (bed, integrated) | the foot of the falls: the roar | -23 | -23.0 | -37.7 | +0.00 |
| 23 | 16.300 | 489.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.7 | +0.00 |
| 24 | 16.900 | 507.0 | rumble | a low crumble | -24 | -30.0 | -44.7 | +0.00 |
| 25 | 17.667 | 530.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 26 | 17.800 | 534.0 | pop | a red question mark | -20 | -26.0 | -40.7 | +0.00 |
| 27 | 19.867 | 596.0 | amb_camp (bed, integrated) | the camp upstream | -31 | -31.0 | -45.7 | +0.00 |
| 28 | 20.000 | 600.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.7 | +0.00 |
| 29 | 21.467 | 644.0 | pop | decided | -22 | -28.0 | -42.7 | +0.00 |
| 30 | 22.233 | 667.0 | clunk | turn it off | -21 | -27.0 | -41.7 | +0.00 |
| 31 | 22.633 | 679.0 | amb_work (bed, integrated) | trucks at the dam, the river | -29 | -29.0 | -43.7 | +0.00 |
| 32 | 24.500 | 735.0 | dump | a truck tips its load into the river | -17 | -23.0 | -37.7 | +0.00 |
| 33 | 25.633 | 769.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 34 | 25.933 | 778.0 | dump | the second load | -18 | -24.0 | -38.7 | +0.00 |
| 35 | 26.967 | 809.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 36 | 27.033 | 811.0 | amb_air (bed, integrated) | from the air: wind, the far roar | -27 | -27.0 | -41.7 | +0.00 |
| 37 | 27.167 | 815.0 | crash | the last rock in | -22 | -28.0 | -42.7 | +0.00 |
| 38 | 29.733 | 892.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 39 | 29.867 | 896.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.7 | +0.00 |
| 40 | 29.933 | 898.0 | pop | card 13 | -19 | -25.0 | -39.7 | +0.00 |
| 41 | 29.933 | 898.0 | pop | the sand wall | -20 | -26.0 | -40.7 | +0.00 |
| 42 | 33.000 | 990.0 | swish | the water turns aside | -22 | -28.0 | -42.7 | +0.00 |
| 43 | 33.600 | 1008.0 | amb_swing (bed, integrated) | from the air: the American Falls go quiet | -27 | -27.0 | -41.7 | +0.00 |
| 44 | 33.733 | 1012.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.7 | +0.00 |
| 45 | 37.033 | 1111.0 | slide | down to a trickle | -23 | -29.0 | -43.7 | +0.00 |
| 46 | 37.467 | 1124.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 47 | 37.533 | 1126.0 | amb_dry (bed, integrated) | the dry gorge: birds, a trickle, the far Horseshoe | -32 | -32.0 | -46.7 | +0.00 |
| 48 | 37.800 | 1134.0 | murmur | sightseers chatting on the riverbed | -24 | -30.0 | -44.7 | +0.00 |
| 49 | 39.333 | 1180.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 50 | 39.900 | 1197.0 | creak | a rope creaks | -24 | -30.0 | -44.7 | +0.00 |
| 51 | 40.567 | 1217.0 | ting | a crack marked | -23 | -29.0 | -43.7 | +0.00 |
| 52 | 41.767 | 1253.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.7 | +0.00 |
| 53 | 42.100 | 1263.0 | pop | a red question mark | -20 | -26.0 | -40.7 | +0.00 |
| 54 | 44.333 | 1330.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 55 | 44.467 | 1334.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.7 | +0.00 |
| 56 | 44.533 | 1336.0 | pop | card 18 | -19 | -25.0 | -39.7 | +0.00 |
| 57 | 45.667 | 1370.0 | boing | clearing it: no | -22 | -28.0 | -42.7 | +0.00 |
| 58 | 45.900 | 1377.0 | chime | leave them: yes | -21 | -27.0 | -41.7 | +0.00 |
| 59 | 46.500 | 1395.0 | amb_drypoint (bed, integrated) | Prospect Point over the dry falls | -31 | -31.0 | -45.7 | +0.00 |
| 60 | 46.633 | 1399.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.7 | +0.00 |
| 61 | 47.567 | 1427.0 | pop | a green check | -20 | -26.0 | -40.7 | +0.00 |
| 62 | 49.433 | 1483.0 | coin | a fortune | -21 | -27.0 | -41.7 | +0.00 |
| 63 | 50.000 | 1500.0 | amb_dry (bed, integrated) | the dry gorge: birds, a trickle, the far Horseshoe | -32 | -32.0 | -46.7 | +0.00 |
| 64 | 52.633 | 1579.0 | pop | an up arrow | -20 | -26.0 | -40.7 | +0.00 |
| 65 | 53.600 | 1608.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 66 | 53.733 | 1612.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.7 | +0.00 |
| 67 | 53.800 | 1614.0 | pop | card 21 | -19 | -25.0 | -39.7 | +0.00 |
| 68 | 55.600 | 1668.0 | swish | the front row lifted away | -23 | -29.0 | -43.7 | +0.00 |
| 69 | 56.833 | 1705.0 | books | the books topple | -19 | -25.0 | -39.7 | +0.00 |
| 70 | 57.500 | 1725.0 | amb_return (bed, integrated) | the dam comes out, the roar comes back | -25 | -25.0 | -39.7 | +0.00 |
| 71 | 57.633 | 1729.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.7 | +0.00 |
| 72 | 58.167 | 1745.0 | crash | the dam is breached | -21 | -27.0 | -41.7 | +0.00 |
| 73 | 59.333 | 1780.0 | splash | the river pours over the brink | -18 | -24.0 | -38.7 | +0.00 |
| 74 | 59.533 | 1786.0 | cheer | the sightseers cheer | -22 | -28.0 | -42.7 | +0.00 |
| 75 | 60.133 | 1804.0 | amb_golden (bed, integrated) | evening at the falls | -24 | -24.0 | -38.7 | +0.00 |
| 76 | 60.267 | 1808.0 | whoosh_xfade | crossfade into shot 23 | -19 | -25.0 | -39.7 | +0.00 |
| 77 | 63.900 | 1917.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 78 | 66.400 | 1992.0 | chime | still standing | -21 | -27.0 | -41.7 | +0.00 |
