# goddard - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/goddard/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,356,800 samples = 69.933 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.4 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -39.0 LUFS (voice gain +5.91 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.97 dB, active (>0.1 dB) on 17.03 % of samples, >0.5 dB on 7.65 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1-2) | 0.00-5.13 | -14.7 | -24.7 | -39.8 | -24.6 | 9.9 | 9.1 | 4.5 |
| boy (3-4) | 5.13-10.43 | -14.7 | -25.2 | -43.0 | -25.1 | 10.4 | 10.7 | 3.5 |
| editor (5-7) | 10.43-16.97 | -15.0 | -25.5 | -42.5 | -25.5 | 10.5 | 11.0 | 5.5 |
| tank (8-10) | 16.97-23.07 | -14.7 | -25.7 | -40.0 | -25.5 | 10.8 | 10.8 | 6.8 |
| night (11-13) | 23.07-29.63 | -14.8 | -25.3 | -42.2 | -25.2 | 10.4 | 10.3 | 6.3 |
| farm (14-15) | 29.63-36.30 | -14.6 | -25.1 | -42.8 | -25.0 | 10.4 | 8.9 | 5.9 |
| flight (16-17) | 36.30-41.33 | -14.9 | -24.9 | -35.1 | -24.5 | 9.6 | 8.7 | 3.9 |
| cards (18-19) | 41.33-46.80 | -14.8 | -26.8 | -41.1 | -26.6 | 11.8 | 11.5 | 7.0 |
| skate (20-22) | 46.80-54.63 | -14.6 | -25.1 | -42.3 | -25.0 | 10.4 | 10.4 | 5.5 |
| moon (23-24) | 54.63-61.40 | -14.8 | -24.8 | -33.6 | -24.3 | 9.5 | 9.4 | 5.2 |
| sorry (25-26) | 61.40-67.87 | -14.7 | -25.7 | -42.8 | -25.6 | 10.9 | 11.1 | 5.9 |
| ending (27-27) | 67.87-69.93 | -14.0 | -23.6 | -43.8 | -23.5 | 9.6 | 13.5 | 0.7 |

## Music map (original tune, G major, 108 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, boy -10.5, editor -10.5, tank -11.0, night -10.5, farm -10.5, flight -10.0, cards -12.0, skate -10.5, moon -10.0, sorry -11.0, ending -10.0. Applied section gains (dB): hook -7.9, boy -9.6, editor -7.2, tank -9.0, night -9.7, farm -9.8, flight -9.2, cards -8.7, skate -8.7, moon -9.8, sorry -9.0, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: the band struts in, a cheeky bend on 'fun', glock on 'Moon', a roll into the flash |
| 5.13 | 154 | boy: a stab on 'Goddard', the tune on musicbox over warm pads in the cherry tree |
| 10.43 | 313 | editor: pompous oom-pah and bends on 'couldn't' and 'no', plucks for the school kids |
| 17.02 | 510 | tank: a tiptoe climb as the air goes out, a stab and glock on 'better' |
| 23.12 | 694 | night: the tune on vibes, a thud on 'burned', the motif climbing to 'liquid oxygen' |
| 29.68 | 890 | farm: the tune on plucks over open pads, a puzzled bend on 'plumbing' |
| 36.35 | 1090 | flight: a run and stab on 'flew', the band gallops, a roll down into the crash, two low plops on 'cabbage patch' |
| 41.33 | 1240 | cards: soft pads and plucks, a stab and glock on 'shoves' |
| 46.80 | 1404 | skate: a light band and a drum on 'ball', then weightless pads and musicbox in space |
| 54.68 | 1640 | moon: a march, a roll into 'blasted off', the full band with the tune on horn |
| 61.45 | 1843 | sorry: sheepish plucks, bends on 'correction' and 'regrets' |
| 67.90 | 2037 | ending: the rocket motif on glock, a two-note button after 'late' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_street (bed, integrated) | New York, 1920: breeze, a murmur, birds | -30 | -30.0 | -44.8 | +0.00 |
| 2 | 1.900 | 57.0 | rustle | the papers drop | -19 | -25.0 | -39.8 | +0.00 |
| 3 | 2.200 | 66.0 | laugh | the street laughs | -17 | -23.0 | -37.8 | +0.00 |
| 4 | 2.600 | 78.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 5 | 3.767 | 113.0 | pop | the Moon bubble | -20 | -26.0 | -40.8 | +0.00 |
| 6 | 5.133 | 154.0 | bed_lab (bed, integrated) | the laboratory / the schoolroom | -35 | -35.0 | -49.8 | +0.00 |
| 7 | 5.133 | 154.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.8 | +0.00 |
| 8 | 5.133 | 154.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 9 | 6.100 | 183.0 | chime | Goddard | -22 | -28.0 | -42.8 | +0.00 |
| 10 | 7.100 | 213.0 | bed_orchard (bed, integrated) | the orchard in the evening | -31 | -31.0 | -45.8 | +0.00 |
| 11 | 7.100 | 213.0 | whoosh_xfade | crossfade into shot 4 | -20 | -26.0 | -40.8 | +0.00 |
| 12 | 7.533 | 226.0 | pop | the red planet bubble | -20 | -26.0 | -40.8 | +0.00 |
| 13 | 9.200 | 276.0 | creak | the branch | -27 | -33.0 | -47.8 | +0.00 |
| 14 | 10.433 | 313.0 | bed_news (bed, integrated) | the newspaper office: typewriters next door | -33 | -33.0 | -47.8 | +0.00 |
| 15 | 10.433 | 313.0 | whoosh_xfade | crossfade into shot 5 | -20 | -26.0 | -40.8 | +0.00 |
| 16 | 10.467 | 314.0 | rustle | the newspaper | -22 | -28.0 | -42.8 | +0.00 |
| 17 | 11.500 | 345.0 | laugh | the office laughs | -21 | -27.0 | -41.8 | +0.00 |
| 18 | 11.700 | 351.0 | pop | the crossed-out rocket | -20 | -26.0 | -40.8 | +0.00 |
| 19 | 13.267 | 398.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 20 | 13.567 | 407.0 | pop | the no-air bubble | -20 | -26.0 | -40.8 | +0.00 |
| 21 | 15.100 | 453.0 | bed_lab (bed, integrated) | the laboratory / the schoolroom | -35 | -35.0 | -49.8 | +0.00 |
| 22 | 15.100 | 453.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 23 | 16.100 | 483.0 | laugh | the schoolchildren laugh | -20 | -26.0 | -40.8 | +0.00 |
| 24 | 16.967 | 509.0 | whoosh_xfade | crossfade into shot 8 | -20 | -26.0 | -40.8 | +0.00 |
| 25 | 17.033 | 511.0 | pump | the air pump | -25 | -31.0 | -45.8 | +0.00 |
| 26 | 17.467 | 524.0 | pump | the air pump | -25 | -31.0 | -45.8 | +0.00 |
| 27 | 17.900 | 537.0 | pump | the air pump | -25 | -31.0 | -45.8 | +0.00 |
| 28 | 18.333 | 550.0 | pump | the air pump | -25 | -31.0 | -45.8 | +0.00 |
| 29 | 18.767 | 563.0 | pump | the air pump | -25 | -31.0 | -45.8 | +0.00 |
| 30 | 18.800 | 564.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 31 | 18.833 | 565.0 | fire | the little engine lights | -18 | -24.0 | -38.8 | +0.00 |
| 32 | 20.333 | 610.0 | pump | pumping the air out | -24 | -30.0 | -44.8 | +0.00 |
| 33 | 20.500 | 615.0 | pump | pumping the air out | -24 | -30.0 | -44.8 | +0.00 |
| 34 | 20.667 | 620.0 | pump | pumping the air out | -24 | -30.0 | -44.8 | +0.00 |
| 35 | 20.833 | 625.0 | pump | pumping the air out | -24 | -30.0 | -44.8 | +0.00 |
| 36 | 21.000 | 630.0 | pump | pumping the air out | -24 | -30.0 | -44.8 | +0.00 |
| 37 | 21.167 | 635.0 | pump | pumping the air out | -24 | -30.0 | -44.8 | +0.00 |
| 38 | 21.200 | 636.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 39 | 22.233 | 667.0 | fire | it burns harder | -19 | -25.0 | -39.8 | +0.00 |
| 40 | 22.533 | 676.0 | chime | even better | -19 | -25.0 | -39.8 | +0.00 |
| 41 | 23.067 | 692.0 | bed_night (bed, integrated) | the workshop at night: a clock | -36 | -36.0 | -50.8 | +0.00 |
| 42 | 23.067 | 692.0 | whoosh_xfade | crossfade into shot 11 | -20 | -26.0 | -40.8 | +0.00 |
| 43 | 23.200 | 696.0 | clang | hammer on pipe | -23 | -29.0 | -43.8 | +0.00 |
| 44 | 23.700 | 711.0 | clang | hammer on pipe | -23 | -29.0 | -43.8 | +0.00 |
| 45 | 24.200 | 726.0 | clang | hammer on pipe | -23 | -29.0 | -43.8 | +0.00 |
| 46 | 24.700 | 741.0 | clang | hammer on pipe | -23 | -29.0 | -43.8 | +0.00 |
| 47 | 25.033 | 751.0 | pop | the last part drops in | -21 | -27.0 | -41.8 | +0.00 |
| 48 | 25.667 | 770.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 26.233 | 787.0 | sizzle | gunpowder burns | -19 | -25.0 | -39.8 | +0.00 |
| 50 | 27.400 | 822.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 51 | 27.933 | 838.0 | tin | the petrol can | -21 | -27.0 | -41.8 | +0.00 |
| 52 | 28.600 | 858.0 | hiss | cold vapour | -24 | -30.0 | -44.8 | +0.00 |
| 53 | 29.633 | 889.0 | bed_farm (bed, integrated) | the winter farm: thin cold breeze | -31 | -31.0 | -45.8 | +0.00 |
| 54 | 29.633 | 889.0 | whoosh_xfade | crossfade into shot 14 | -20 | -26.0 | -40.8 | +0.00 |
| 55 | 31.667 | 950.0 | thump | the rocket lands on its stand | -18 | -24.0 | -38.8 | +0.00 |
| 56 | 31.700 | 951.0 | clang | the pipes ring | -24 | -30.0 | -44.8 | +0.00 |
| 57 | 33.833 | 1015.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 58 | 35.667 | 1070.0 | pop | the tap | -20 | -26.0 | -40.8 | +0.00 |
| 59 | 35.967 | 1079.0 | drip | drip | -23 | -29.0 | -43.8 | +0.00 |
| 60 | 36.233 | 1087.0 | drip | drip | -23 | -29.0 | -43.8 | +0.00 |
| 61 | 36.300 | 1089.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 62 | 36.433 | 1093.0 | launch | the rocket goes: a tearing roar | -13 | -19.0 | -33.8 | +0.00 |
| 63 | 36.500 | 1095.0 | rise | up | -24 | -30.0 | -44.8 | +0.00 |
| 64 | 38.333 | 1150.0 | pop | the stopwatch | -21 | -27.0 | -41.8 | +0.00 |
| 65 | 38.500 | 1155.0 | tick | tick | -23 | -29.0 | -43.8 | +0.00 |
| 66 | 38.700 | 1161.0 | tick | tick | -23 | -29.0 | -43.8 | +0.00 |
| 67 | 38.733 | 1162.0 | slide | down it comes | -21 | -27.0 | -41.8 | +0.00 |
| 68 | 38.900 | 1167.0 | tick | tick | -23 | -29.0 | -43.8 | +0.00 |
| 69 | 39.100 | 1173.0 | tick | tick | -23 | -29.0 | -43.8 | +0.00 |
| 70 | 39.300 | 1179.0 | tick | tick | -23 | -29.0 | -43.8 | +0.00 |
| 71 | 39.367 | 1181.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 72 | 39.800 | 1194.0 | crash | into the cabbages | -11 | -17.0 | -31.8 | +0.00 |
| 73 | 39.867 | 1196.0 | squelch | cabbage | -18 | -24.0 | -38.8 | +0.00 |
| 74 | 40.467 | 1214.0 | plop | a cabbage lands | -20 | -26.0 | -40.8 | +0.00 |
| 75 | 40.733 | 1222.0 | plop | a cabbage lands | -21 | -27.0 | -41.8 | +0.00 |
| 76 | 40.967 | 1229.0 | plop | a cabbage lands | -22 | -28.0 | -42.8 | +0.00 |
| 77 | 41.333 | 1240.0 | bed_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 78 | 41.333 | 1240.0 | whoosh_xfade | crossfade into shot 18 | -20 | -26.0 | -40.8 | +0.00 |
| 79 | 42.133 | 1264.0 | pop | the push arrow | -21 | -27.0 | -41.8 | +0.00 |
| 80 | 42.367 | 1271.0 | thump | crossed out | -20 | -26.0 | -40.8 | +0.00 |
| 81 | 43.100 | 1293.0 | whoosh_air | the air blows away | -22 | -28.0 | -42.8 | +0.00 |
| 82 | 43.633 | 1309.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 83 | 43.700 | 1311.0 | fire | hot gas pours out | -22 | -28.0 | -42.8 | +0.00 |
| 84 | 44.233 | 1327.0 | pop | arrow down | -21 | -27.0 | -41.8 | +0.00 |
| 85 | 45.800 | 1374.0 | rise | the rocket is shoved up | -19 | -25.0 | -39.8 | +0.00 |
| 86 | 46.800 | 1404.0 | bed_park (bed, integrated) | a park today | -31 | -31.0 | -45.8 | +0.00 |
| 87 | 46.800 | 1404.0 | whoosh_xfade | crossfade into shot 20 | -20 | -26.0 | -40.8 | +0.00 |
| 88 | 48.367 | 1451.0 | swish | the throw | -17 | -23.0 | -37.8 | +0.00 |
| 89 | 48.467 | 1454.0 | wheels | wheels rolling back | -22 | -28.0 | -42.8 | +0.00 |
| 90 | 49.000 | 1470.0 | thump | the ball lands | -18 | -24.0 | -38.8 | +0.00 |
| 91 | 50.267 | 1508.0 | bed_space (bed, integrated) | space: nearly nothing | -38 | -38.0 | -52.7 | +0.00 |
| 92 | 50.267 | 1508.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 93 | 50.667 | 1520.0 | swish | the same throw in space | -23 | -29.0 | -43.8 | +0.00 |
| 94 | 51.867 | 1556.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 95 | 52.000 | 1560.0 | fire | the rocket coasts past | -25 | -31.0 | -45.8 | +0.00 |
| 96 | 54.633 | 1639.0 | bed_pad (bed, integrated) | the launch pad by the sea | -32 | -32.0 | -46.8 | +0.00 |
| 97 | 54.633 | 1639.0 | whoosh_xfade | crossfade into shot 23 | -20 | -26.0 | -40.8 | +0.00 |
| 98 | 54.733 | 1642.0 | step | three astronauts walk | -25 | -31.0 | -45.8 | +0.00 |
| 99 | 55.100 | 1653.0 | step | three astronauts walk | -25 | -31.0 | -45.8 | +0.00 |
| 100 | 55.467 | 1664.0 | step | three astronauts walk | -25 | -31.0 | -45.8 | +0.00 |
| 101 | 55.833 | 1675.0 | step | three astronauts walk | -25 | -31.0 | -45.8 | +0.00 |
| 102 | 56.200 | 1686.0 | step | three astronauts walk | -25 | -31.0 | -45.8 | +0.00 |
| 103 | 56.567 | 1697.0 | step | three astronauts walk | -25 | -31.0 | -45.8 | +0.00 |
| 104 | 56.867 | 1706.0 | liftoff | the Moon rocket: a huge low roar | -10 | -16.0 | -30.8 | +0.00 |
| 105 | 56.967 | 1709.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 106 | 60.233 | 1807.0 | pop | the little rocket beside it | -20 | -26.0 | -40.8 | +0.00 |
| 107 | 61.400 | 1842.0 | bed_news (bed, integrated) | the newspaper office: typewriters next door | -33 | -33.0 | -47.8 | +0.00 |
| 108 | 61.400 | 1842.0 | whoosh_xfade | crossfade into shot 25 | -20 | -26.0 | -40.8 | +0.00 |
| 109 | 61.533 | 1846.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 110 | 61.867 | 1856.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 111 | 62.200 | 1866.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 112 | 62.533 | 1876.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 113 | 62.867 | 1886.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 114 | 63.200 | 1896.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 115 | 63.533 | 1906.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 116 | 63.767 | 1913.0 | droop | the sweat drop | -23 | -29.0 | -43.8 | +0.00 |
| 117 | 63.867 | 1916.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 118 | 64.200 | 1926.0 | press | the printing press | -25 | -31.0 | -45.8 | +0.00 |
| 119 | 64.433 | 1933.0 | whoosh_cut | camera cut accent | -19 | -25.0 | -39.8 | +0.00 |
| 120 | 64.933 | 1948.0 | pop | the right rocket | -20 | -26.0 | -40.8 | +0.00 |
| 121 | 66.800 | 2004.0 | droop | he bows | -22 | -28.0 | -42.8 | +0.00 |
| 122 | 67.867 | 2036.0 | bed_space (bed, integrated) | space: nearly nothing | -38 | -38.0 | -52.8 | +0.00 |
| 123 | 67.867 | 2036.0 | whoosh_xfade | crossfade into shot 27 | -20 | -26.0 | -40.8 | +0.00 |
| 124 | 68.133 | 2044.0 | rustle | the paper comes down | -20 | -26.0 | -40.8 | +0.00 |
| 125 | 69.267 | 2078.0 | boing | the button | -22 | -28.0 | -42.8 | +0.00 |
