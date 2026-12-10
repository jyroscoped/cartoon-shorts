# apollo - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/apollo/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,096,000 samples = 64.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.9 LU, max momentary -10.1 LUFS, max short-term -13.4 LUFS
- Stems: voice -14.6 LUFS, music -24.9 LUFS, sfx -41.3 LUFS (voice gain +6.25 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.57 dB, active (>0.1 dB) on 20.46 % of samples, >0.5 dB on 9.52 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.9 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.0 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.47 | -14.1 | -24.1 | -41.8 | -24.0 | 9.9 | 9.6 | 0.0 |
| trouble (2-11) | 2.47-29.77 | -14.6 | -25.6 | -42.4 | -25.5 | 10.9 | 10.5 | 6.4 |
| houston (12-16) | 29.77-46.70 | -14.5 | -25.0 | -41.5 | -24.9 | 10.4 | 10.4 | 5.7 |
| mailbox (17-18) | 46.70-52.73 | -14.3 | -25.3 | -40.7 | -25.2 | 10.9 | 10.3 | 5.0 |
| ending (19-21) | 52.73-64.50 | -15.0 | -23.5 | -41.9 | -23.4 | 8.5 | 9.0 | 4.1 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, trouble -11.0, houston -10.5, mailbox -11.0, ending -10.0. Applied section gains (dB): hook -9.5, trouble -8.8, houston -8.8, mailbox -8.6, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a timpani heartbeat, low pads and a creeping climb, a stab on 'breathing', a roll into the flash |
| 2.52 | 76 | trouble: plucks of the tune, a stab + cymbal on 'exploded', pads and a climb in the lander, stabs on 'problem' and 'days', a falling stab on 'fast' and 'hole' |
| 29.82 | 894 | houston: walking plucks of the tune, a light band at the table, the tune on horn for the build, a stab + cymbal on 'worked', plucks under the radio |
| 46.75 | 1402 | mailbox: pads and plucks as they tape it, glock on 'mailbox', a stab on 'on', the tune on horn as the air clears |
| 52.78 | 1584 | ending: a stab on 'splashed', the band and the tune home on horn and fife, a two-note button on 'four' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_cabin (bed, integrated) | inside the lander: fans and air | -31 | -31.0 | -45.6 | +0.00 |
| 2 | 0.133 | 4.0 | alarm | the master alarm warbles | -24 | -30.0 | -44.6 | +0.00 |
| 3 | 1.900 | 57.0 | breath | a heavy breath out | -21 | -27.0 | -41.6 | +0.00 |
| 4 | 2.333 | 70.0 | amb_space (bed, integrated) | space: a low drone | -36 | -36.0 | -50.6 | +0.00 |
| 5 | 2.333 | 70.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 6 | 2.467 | 74.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.6 | +0.00 |
| 7 | 4.667 | 140.0 | blast | the tank blows: a muffled bang | -17 | -23.0 | -37.6 | +0.00 |
| 8 | 4.900 | 147.0 | alarm | the alarm | -25 | -31.0 | -45.6 | +0.00 |
| 9 | 5.667 | 170.0 | hiss | oxygen venting | -25 | -31.0 | -45.6 | +0.00 |
| 10 | 6.100 | 183.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 11 | 7.667 | 230.0 | thump | a crewman drops through the hatch | -22 | -28.0 | -42.6 | +0.00 |
| 12 | 7.733 | 232.0 | amb_cabin (bed, integrated) | inside the lander: fans and air | -31 | -31.0 | -45.6 | +0.00 |
| 13 | 7.733 | 232.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 14 | 8.133 | 244.0 | thump | a crewman drops through the hatch | -22 | -28.0 | -42.6 | +0.00 |
| 15 | 8.600 | 258.0 | thump | a crewman drops through the hatch | -22 | -28.0 | -42.6 | +0.00 |
| 16 | 10.067 | 302.0 | pop | the lifeboat ring | -20 | -26.0 | -40.6 | +0.00 |
| 17 | 10.567 | 317.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 18 | 10.700 | 321.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.6 | +0.00 |
| 19 | 10.767 | 323.0 | pop | card 5 | -19 | -25.0 | -39.6 | +0.00 |
| 20 | 11.833 | 355.0 | pop | two people | -20 | -26.0 | -40.6 | +0.00 |
| 21 | 12.833 | 385.0 | pop | two days | -20 | -26.0 | -40.6 | +0.00 |
| 22 | 13.367 | 401.0 | amb_cabin (bed, integrated) | inside the lander: fans and air | -31 | -31.0 | -45.6 | +0.00 |
| 23 | 13.500 | 405.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.6 | +0.00 |
| 24 | 14.067 | 422.0 | breath | a breath out | -21 | -27.0 | -41.6 | +0.00 |
| 25 | 15.833 | 475.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 26 | 15.967 | 479.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.6 | +0.00 |
| 27 | 16.033 | 481.0 | pop | card 7 | -19 | -25.0 | -39.6 | +0.00 |
| 28 | 17.500 | 525.0 | squelch | soaking it up | -21 | -27.0 | -41.6 | +0.00 |
| 29 | 18.433 | 553.0 | squelch | the sponge | -21 | -27.0 | -41.6 | +0.00 |
| 30 | 19.933 | 598.0 | pop | card 8 | -19 | -25.0 | -39.6 | +0.00 |
| 31 | 20.567 | 617.0 | slide | it stops soaking | -23 | -29.0 | -43.6 | +0.00 |
| 32 | 22.667 | 680.0 | alarm | the gauge in the red | -24 | -30.0 | -44.6 | +0.00 |
| 33 | 23.300 | 699.0 | amb_space (bed, integrated) | space: a low drone | -36 | -36.0 | -50.6 | +0.00 |
| 34 | 23.433 | 703.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.6 | +0.00 |
| 35 | 24.933 | 748.0 | pop | spare filters | -20 | -26.0 | -40.6 | +0.00 |
| 36 | 25.700 | 771.0 | amb_cabin (bed, integrated) | inside the lander: fans and air | -31 | -31.0 | -45.6 | +0.00 |
| 37 | 25.833 | 775.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.6 | +0.00 |
| 38 | 27.400 | 822.0 | clunk | the square canister knocks the round port | -20 | -26.0 | -40.6 | +0.00 |
| 39 | 27.867 | 836.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 40 | 28.000 | 840.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.6 | +0.00 |
| 41 | 28.067 | 842.0 | pop | card 11 | -19 | -25.0 | -39.6 | +0.00 |
| 42 | 28.533 | 856.0 | clunk | the peg sticks | -21 | -27.0 | -41.6 | +0.00 |
| 43 | 29.300 | 879.0 | boing | a square peg in a round hole | -20 | -26.0 | -40.6 | +0.00 |
| 44 | 29.633 | 889.0 | amb_mc (bed, integrated) | Mission Control: murmur, air conditioning, beeps | -32 | -32.0 | -46.6 | +0.00 |
| 45 | 29.767 | 893.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.6 | +0.00 |
| 46 | 29.900 | 897.0 | beeps | consoles | -24 | -30.0 | -44.6 | +0.00 |
| 47 | 30.467 | 914.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 48 | 33.767 | 1013.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 49 | 34.267 | 1028.0 | plop | set down on the table | -21 | -27.0 | -41.6 | +0.00 |
| 50 | 34.900 | 1047.0 | plop | set down on the table | -21 | -27.0 | -41.6 | +0.00 |
| 51 | 36.200 | 1086.0 | plop | set down on the table | -21 | -27.0 | -41.6 | +0.00 |
| 52 | 37.933 | 1138.0 | rip | a strip of duct tape | -21 | -27.0 | -41.6 | +0.00 |
| 53 | 38.167 | 1145.0 | plop | set down on the table | -21 | -27.0 | -41.6 | +0.00 |
| 54 | 38.400 | 1152.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 55 | 38.633 | 1159.0 | rip | duct tape | -21 | -27.0 | -41.6 | +0.00 |
| 56 | 39.133 | 1174.0 | rip | duct tape | -21 | -27.0 | -41.6 | +0.00 |
| 57 | 39.600 | 1188.0 | rip | duct tape | -21 | -27.0 | -41.6 | +0.00 |
| 58 | 41.833 | 1255.0 | rip | duct tape | -21 | -27.0 | -41.6 | +0.00 |
| 59 | 41.967 | 1259.0 | ting | it fits | -22 | -28.0 | -42.6 | +0.00 |
| 60 | 42.400 | 1272.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 61 | 42.767 | 1283.0 | whir | the fan spins up | -23 | -29.0 | -43.6 | +0.00 |
| 62 | 44.100 | 1323.0 | cheer | the room cheers | -20 | -26.0 | -40.6 | +0.00 |
| 63 | 44.133 | 1324.0 | chime | it worked | -21 | -27.0 | -41.6 | +0.00 |
| 64 | 44.500 | 1335.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 65 | 45.267 | 1358.0 | radio | the radio crackles | -21 | -27.0 | -41.6 | +0.00 |
| 66 | 46.567 | 1397.0 | amb_cabin (bed, integrated) | inside the lander: fans and air | -31 | -31.0 | -45.6 | +0.00 |
| 67 | 46.700 | 1401.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.6 | +0.00 |
| 68 | 46.900 | 1407.0 | rip | one piece of tape | -22 | -28.0 | -42.6 | +0.00 |
| 69 | 47.133 | 1414.0 | rip | taping the mailbox | -22 | -28.0 | -42.6 | +0.00 |
| 70 | 47.567 | 1427.0 | rip | taping the mailbox | -22 | -28.0 | -42.6 | +0.00 |
| 71 | 48.633 | 1459.0 | rip | taping the mailbox | -22 | -28.0 | -42.6 | +0.00 |
| 72 | 50.400 | 1512.0 | click | switched on | -20 | -26.0 | -40.6 | +0.00 |
| 73 | 50.733 | 1522.0 | whir | the fan hums | -23 | -29.0 | -43.6 | +0.00 |
| 74 | 50.933 | 1528.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 75 | 51.733 | 1552.0 | breath | a deep easy breath | -21 | -27.0 | -41.6 | +0.00 |
| 76 | 52.300 | 1569.0 | chime | clean again | -21 | -27.0 | -41.6 | +0.00 |
| 77 | 52.600 | 1578.0 | amb_sea (bed, integrated) | the Pacific: the swell, sea wind | -30 | -30.0 | -44.6 | +0.00 |
| 78 | 52.733 | 1582.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.6 | +0.00 |
| 79 | 53.000 | 1590.0 | flutter | the parachutes | -24 | -30.0 | -44.6 | +0.00 |
| 80 | 53.700 | 1611.0 | splash | the capsule hits the water | -18 | -24.0 | -38.6 | +0.00 |
| 81 | 55.067 | 1652.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 82 | 55.333 | 1660.0 | cheer | the crew cheers | -22 | -28.0 | -42.6 | +0.00 |
| 83 | 56.800 | 1704.0 | pop | an icon | -21 | -27.0 | -41.6 | +0.00 |
| 84 | 57.833 | 1735.0 | pop | an icon | -21 | -27.0 | -41.6 | +0.00 |
| 85 | 58.567 | 1757.0 | pop | an icon | -21 | -27.0 | -41.6 | +0.00 |
| 86 | 58.900 | 1767.0 | amb_space (bed, integrated) | space: a low drone | -36 | -36.0 | -50.6 | +0.00 |
| 87 | 59.033 | 1771.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.6 | +0.00 |
| 88 | 61.633 | 1849.0 | pop | three people | -20 | -26.0 | -40.6 | +0.00 |
| 89 | 62.400 | 1872.0 | chime | four days | -20 | -26.0 | -40.6 | +0.00 |
