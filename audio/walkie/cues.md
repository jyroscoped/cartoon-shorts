# walkie - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/walkie/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,088,000 samples = 64.333 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.6 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.5 LUFS, music -25.3 LUFS, sfx -39.7 LUFS (voice gain +6.27 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.76 dB, active (>0.1 dB) on 20.65 % of samples, >0.5 dB on 10.15 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.4 LU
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
| hook (1) | 0.00-2.13 | -14.3 | -25.3 | -37.5 | -25.1 | 10.8 | 9.7 | 5.7 |
| tower (2-7) | 2.13-15.37 | -14.5 | -25.5 | -40.4 | -25.4 | 10.9 | 10.0 | 6.8 |
| melt (8-14) | 15.37-29.27 | -14.5 | -25.5 | -39.2 | -25.3 | 10.9 | 10.2 | 5.4 |
| science (15-20) | 29.27-48.50 | -14.9 | -26.4 | -42.1 | -26.2 | 11.4 | 10.8 | 7.0 |
| ending (21-26) | 48.50-64.33 | -14.2 | -24.2 | -40.3 | -24.1 | 9.9 | 11.4 | 4.3 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, tower -11.0, melt -11.0, science -11.5, ending -10.0. Applied section gains (dB): hook -10.8, tower -8.9, melt -7.6, science -9.6, ending -10.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: low pads and a climb, a falling stab on 'melted', a roll into the flash |
| 2.18 | 66 | tower: glock on 'sunshine', plucks of the tune, a stab on 'bulges' |
| 15.42 | 463 | melt: plucks, a climb and a falling stab on 'melted', stabs on 'warped' and 'scorched', a stab + cymbal on 'curve' |
| 29.32 | 880 | science: vibes under the mirror cards, a stab + cymbal on 'hot', plucks for the magnifier, a stab on 'angle', the tune for the bill |
| 48.55 | 1456 | ending: plucks for cones and fins, the band on 'Walkie-Scorchie', a stab on 'first', the Vegas reprise, a button on 'death ray' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.5 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 2 | 0.067 | 2.0 | sizzle | the wing mirror sizzling in the beam | -21 | -27.0 | -41.5 | +0.00 |
| 3 | 0.767 | 23.0 | melt | the mirror sags | -19 | -25.0 | -39.5 | +0.00 |
| 4 | 2.000 | 60.0 | amb_high (bed, integrated) | up by the glass: wind, the city below | -28 | -28.0 | -42.5 | +0.00 |
| 5 | 2.000 | 60.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 6 | 2.100 | 63.0 | pop | a flame struck out | -21 | -27.0 | -41.5 | +0.00 |
| 7 | 2.133 | 64.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.5 | +0.00 |
| 8 | 2.800 | 84.0 | chime | the sun | -22 | -28.0 | -42.5 | +0.00 |
| 9 | 3.533 | 106.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.5 | +0.00 |
| 10 | 5.433 | 163.0 | radio | a walkie-talkie crackle | -22 | -28.0 | -42.5 | +0.00 |
| 11 | 6.133 | 184.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 12 | 6.267 | 188.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.5 | +0.00 |
| 13 | 8.100 | 243.0 | amb_high (bed, integrated) | up by the glass: wind, the city below | -28 | -28.0 | -42.5 | +0.00 |
| 14 | 8.100 | 243.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 15 | 9.000 | 270.0 | rise | the camera climbs the face | -24 | -30.0 | -44.5 | +0.00 |
| 16 | 10.200 | 306.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 17 | 10.400 | 312.0 | ting | a pane glints | -25 | -31.0 | -45.5 | +0.00 |
| 18 | 11.000 | 330.0 | ting | a pane glints | -25 | -31.0 | -45.5 | +0.00 |
| 19 | 11.600 | 348.0 | ting | a pane glints | -25 | -31.0 | -45.5 | +0.00 |
| 20 | 12.200 | 366.0 | ting | a pane glints | -25 | -31.0 | -45.5 | +0.00 |
| 21 | 13.267 | 398.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.5 | +0.00 |
| 22 | 15.233 | 457.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 23 | 15.367 | 461.0 | engine | the Jaguar rolls into its bay | -24 | -30.0 | -44.5 | +0.00 |
| 24 | 16.700 | 501.0 | door | the car door shuts | -21 | -27.0 | -41.5 | +0.00 |
| 25 | 17.400 | 522.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 26 | 18.300 | 549.0 | sizzle | the mirror frying | -21 | -27.0 | -41.5 | +0.00 |
| 27 | 18.967 | 569.0 | melt | the mirror droops | -18 | -24.0 | -38.5 | +0.00 |
| 28 | 19.367 | 581.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 29 | 19.567 | 587.0 | melt | the badge softens | -21 | -27.0 | -41.5 | +0.00 |
| 30 | 21.267 | 638.0 | warp | a panel buckles | -19 | -25.0 | -39.5 | +0.00 |
| 31 | 22.333 | 670.0 | sizzle | the doormat smouldering | -21 | -27.0 | -41.5 | +0.00 |
| 32 | 23.633 | 709.0 | gasp | the barber gasps | -23 | -29.0 | -43.5 | +0.00 |
| 33 | 24.167 | 725.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.5 | +0.00 |
| 34 | 24.300 | 729.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.5 | +0.00 |
| 35 | 24.367 | 731.0 | pop | card 12 | -19 | -25.0 | -39.5 | +0.00 |
| 36 | 24.500 | 735.0 | rise | the thermometer climbs | -23 | -29.0 | -43.5 | +0.00 |
| 37 | 26.500 | 795.0 | sizzle | the egg fries | -22 | -28.0 | -42.5 | +0.00 |
| 38 | 26.967 | 809.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 39 | 27.100 | 813.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.5 | +0.00 |
| 40 | 27.167 | 815.0 | pop | a red question mark | -20 | -26.0 | -40.5 | +0.00 |
| 41 | 28.400 | 852.0 | amb_high (bed, integrated) | up by the glass: wind, the city below | -28 | -28.0 | -42.5 | +0.00 |
| 42 | 28.533 | 856.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 43 | 29.133 | 874.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.5 | +0.00 |
| 44 | 29.267 | 878.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.5 | +0.00 |
| 45 | 29.333 | 880.0 | pop | card 15 | -19 | -25.0 | -39.5 | +0.00 |
| 46 | 29.667 | 890.0 | boing | light bouncing back | -24 | -30.0 | -44.5 | +0.00 |
| 47 | 31.767 | 953.0 | pop | card 16 | -19 | -25.0 | -39.5 | +0.00 |
| 48 | 34.433 | 1033.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 49 | 34.500 | 1035.0 | swish | the rays gather | -22 | -28.0 | -42.5 | +0.00 |
| 50 | 34.567 | 1037.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.5 | +0.00 |
| 51 | 36.100 | 1083.0 | rise | the light squeezes in | -22 | -28.0 | -42.5 | +0.00 |
| 52 | 37.033 | 1111.0 | sizzle | the hot patch flares | -18 | -24.0 | -38.5 | +0.00 |
| 53 | 37.967 | 1139.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.5 | +0.00 |
| 54 | 38.100 | 1143.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.5 | +0.00 |
| 55 | 38.167 | 1145.0 | pop | card 18 | -19 | -25.0 | -39.5 | +0.00 |
| 56 | 38.767 | 1163.0 | sizzle | the leaf smokes | -22 | -28.0 | -42.5 | +0.00 |
| 57 | 41.800 | 1254.0 | swish | the lens grows into a tower | -22 | -28.0 | -42.5 | +0.00 |
| 58 | 42.567 | 1277.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 59 | 42.700 | 1281.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.5 | +0.00 |
| 60 | 44.133 | 1324.0 | slide | the beam slides away | -23 | -29.0 | -43.5 | +0.00 |
| 61 | 44.533 | 1336.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.5 | +0.00 |
| 62 | 44.667 | 1340.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.5 | +0.00 |
| 63 | 44.733 | 1342.0 | pop | card 20 | -19 | -25.0 | -39.5 | +0.00 |
| 64 | 46.267 | 1388.0 | scratch | the bill unrolls | -24 | -30.0 | -44.5 | +0.00 |
| 65 | 47.767 | 1433.0 | coin | coins | -21 | -27.0 | -41.5 | +0.00 |
| 66 | 48.367 | 1451.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 67 | 48.500 | 1455.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.5 | +0.00 |
| 68 | 48.967 | 1469.0 | cone | a cone set down | -22 | -28.0 | -42.5 | +0.00 |
| 69 | 49.367 | 1481.0 | cone | a cone set down | -22 | -28.0 | -42.5 | +0.00 |
| 70 | 49.767 | 1493.0 | cone | a cone set down | -22 | -28.0 | -42.5 | +0.00 |
| 71 | 50.300 | 1509.0 | amb_high (bed, integrated) | up by the glass: wind, the city below | -28 | -28.0 | -42.5 | +0.00 |
| 72 | 51.233 | 1537.0 | clink | a fin clips on | -24 | -30.0 | -44.5 | +0.00 |
| 73 | 51.500 | 1545.0 | clink | a fin clips on | -24 | -30.0 | -44.5 | +0.00 |
| 74 | 51.767 | 1553.0 | clink | a fin clips on | -24 | -30.0 | -44.5 | +0.00 |
| 75 | 52.400 | 1572.0 | amb_street (bed, integrated) | Eastcheap: traffic, pigeons, footsteps | -27 | -27.0 | -41.5 | +0.00 |
| 76 | 53.833 | 1615.0 | laugh | Londoners laugh | -21 | -27.0 | -41.5 | +0.00 |
| 77 | 56.167 | 1685.0 | pop | a red bang | -21 | -27.0 | -41.5 | +0.00 |
| 78 | 56.767 | 1703.0 | amb_vegas (bed, integrated) | the Las Vegas pool deck | -28 | -28.0 | -42.5 | +0.00 |
| 79 | 56.900 | 1707.0 | whoosh_xfade | crossfade into shot 25 | -19 | -25.0 | -39.5 | +0.00 |
| 80 | 59.433 | 1783.0 | sizzle | the pool deck scorches | -20 | -26.0 | -40.5 | +0.00 |
| 81 | 59.867 | 1796.0 | yelp | sunbathers yelp | -22 | -28.0 | -42.5 | +0.00 |
| 82 | 60.567 | 1817.0 | splash | someone jumps in the pool | -20 | -26.0 | -40.5 | +0.00 |
| 83 | 61.067 | 1832.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 84 | 62.033 | 1861.0 | zap | the death ray | -20 | -26.0 | -40.5 | +0.00 |
| 85 | 62.567 | 1877.0 | laugh | the pool laughs | -24 | -30.0 | -44.5 | +0.00 |
