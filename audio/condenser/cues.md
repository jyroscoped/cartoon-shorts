# condenser - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/condenser/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,080,000 samples = 64.167 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.6 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.7 LUFS, music -25.4 LUFS, sfx -42.2 LUFS (voice gain +5.98 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.58 dB, active (>0.1 dB) on 19.14 % of samples, >0.5 dB on 9.38 %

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
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-4.57 | -15.0 | -25.0 | -44.5 | -25.0 | 10.0 | 10.0 | 5.7 |
| college (2-3) | 4.57-11.33 | -14.5 | -24.5 | -43.3 | -24.4 | 9.9 | 10.0 | 4.8 |
| engine (4-10) | 11.33-29.63 | -14.4 | -25.4 | -42.3 | -25.3 | 10.9 | 10.0 | 5.3 |
| walk (11-13) | 29.63-38.50 | -14.2 | -24.7 | -42.1 | -24.7 | 10.4 | 9.2 | 4.2 |
| years (14) | 38.50-41.80 | -15.3 | -26.3 | -43.2 | -26.2 | 10.9 | 11.0 | 4.9 |
| cards (15-18) | 41.80-55.47 | -15.0 | -27.0 | -42.8 | -26.9 | 11.9 | 11.7 | 6.5 |
| mills (19-20) | 55.47-60.33 | -15.0 | -25.0 | -42.8 | -24.9 | 9.9 | 10.0 | 5.6 |
| ending (21) | 60.33-64.17 | -14.8 | -23.5 | -43.4 | -23.5 | 8.6 | 11.2 | 6.3 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, college -10.0, engine -11.0, walk -10.5, years -11.0, cards -12.0, mills -10.0, ending -10.0. Applied section gains (dB): hook -11.9, college -9.6, engine -8.5, walk -10.4, years -9.1, cards -10.0, mills -10.2, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a chuffing pluck and musicbox tune over a D pad, a stab on 'coal', a roll into the flash |
| 4.62 | 138 | college: the band and the tune on plucks, a glock on 'handed', horn at the college |
| 11.38 | 342 | engine: a chuff that wheezes to a falling bend on 'stop', soft cards with an icy glock on 'chilled', ping-pong on heat/cool, a puzzled pad |
| 29.68 | 890 | walk: the tune on vibes for the stroll, a climb to a stab and bloom on 'hit', bright plucks for 'luckily' |
| 38.52 | 1156 | years: a falling stab on 'unluckily', plodding plucks, a drum on 'ten' |
| 41.80 | 1254 | cards: soft pads and plucks, a slide on 'snow', glock on 'condenser' and 'quarter' |
| 55.52 | 1666 | mills: the band and horn for the mines and mills, the tune on vibes for the callback |
| 60.38 | 1812 | ending: the tune home on musicbox, a two-note lit-up button on 'Watts' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_night (bed, integrated) | the workshop and lodgings at night: a slow clock, crickets | -34 | -34.0 | -48.7 | +0.00 |
| 2 | 0.133 | 4.0 | chuff | the model engine puffs | -24 | -30.0 | -44.7 | +0.00 |
| 3 | 1.233 | 37.0 | chuff | the model engine puffs | -24 | -30.0 | -44.7 | +0.00 |
| 4 | 2.333 | 70.0 | chuff | the model engine puffs | -24 | -30.0 | -44.7 | +0.00 |
| 5 | 3.433 | 103.0 | chuff | the model engine puffs | -24 | -30.0 | -44.7 | +0.00 |
| 6 | 4.000 | 120.0 | pop | the coal pops | -20 | -26.0 | -40.7 | +0.00 |
| 7 | 4.067 | 122.0 | crackle | it burns | -22 | -28.0 | -42.7 | +0.00 |
| 8 | 4.433 | 133.0 | amb_workshop (bed, integrated) | the college workshop by day: room tone, birds outside | -35 | -35.0 | -49.7 | +0.00 |
| 9 | 4.567 | 137.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.7 | +0.00 |
| 10 | 4.567 | 137.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 11 | 8.033 | 241.0 | thump | the model set down on the bench | -22 | -28.0 | -42.7 | +0.00 |
| 12 | 8.133 | 244.0 | clank | a loose part rattles | -24 | -30.0 | -44.7 | +0.00 |
| 13 | 9.200 | 276.0 | amb_street (bed, integrated) | the old college court, 1760s: breeze, a murmur, birds | -31 | -31.0 | -45.7 | +0.00 |
| 14 | 9.333 | 280.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.7 | +0.00 |
| 15 | 9.533 | 286.0 | step | students walk | -25 | -31.0 | -45.7 | +0.00 |
| 16 | 9.900 | 297.0 | step | students walk | -25 | -31.0 | -45.7 | +0.00 |
| 17 | 10.267 | 308.0 | step | students walk | -25 | -31.0 | -45.7 | +0.00 |
| 18 | 10.433 | 313.0 | bell | the college bell | -26 | -32.0 | -46.7 | +0.00 |
| 19 | 10.633 | 319.0 | step | students walk | -25 | -31.0 | -45.7 | +0.00 |
| 20 | 11.000 | 330.0 | step | students walk | -25 | -31.0 | -45.7 | +0.00 |
| 21 | 11.200 | 336.0 | amb_workshop (bed, integrated) | the college workshop by day: room tone, birds outside | -35 | -35.0 | -49.7 | +0.00 |
| 22 | 11.333 | 340.0 | squeak | the tap turned | -22 | -28.0 | -42.7 | +0.00 |
| 23 | 11.333 | 340.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.7 | +0.00 |
| 24 | 12.000 | 360.0 | chuff | a stroke | -21 | -27.0 | -41.7 | +0.00 |
| 25 | 12.200 | 366.0 | stroke | the beam | -26 | -32.0 | -46.7 | +0.00 |
| 26 | 12.900 | 387.0 | chuff | a stroke | -21 | -27.0 | -41.7 | +0.00 |
| 27 | 13.100 | 393.0 | stroke | the beam | -26 | -32.0 | -46.7 | +0.00 |
| 28 | 13.233 | 397.0 | wheeze | it wheezes | -22 | -28.0 | -42.7 | +0.00 |
| 29 | 13.600 | 408.0 | slide | it stops | -22 | -28.0 | -42.7 | +0.00 |
| 30 | 13.900 | 417.0 | chuff | a stroke | -21 | -27.0 | -41.7 | +0.00 |
| 31 | 14.100 | 423.0 | stroke | the beam | -26 | -32.0 | -46.7 | +0.00 |
| 32 | 14.167 | 425.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 33 | 14.467 | 434.0 | chuff | a feeble puff | -24 | -30.0 | -44.7 | +0.00 |
| 34 | 15.000 | 450.0 | chuff | a stroke | -21 | -27.0 | -41.7 | +0.00 |
| 35 | 15.200 | 456.0 | stroke | the beam | -26 | -32.0 | -46.7 | +0.00 |
| 36 | 16.267 | 488.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 37 | 17.267 | 518.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 38 | 17.400 | 522.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.7 | +0.00 |
| 39 | 17.467 | 524.0 | pop | card 7 | -19 | -25.0 | -39.7 | +0.00 |
| 40 | 18.800 | 564.0 | spray | cold water sprays | -22 | -28.0 | -42.7 | +0.00 |
| 41 | 21.800 | 654.0 | thump | the push | -21 | -27.0 | -41.7 | +0.00 |
| 42 | 22.900 | 687.0 | ting | chilled | -22 | -28.0 | -42.7 | +0.00 |
| 43 | 23.933 | 718.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.7 | +0.00 |
| 44 | 24.000 | 720.0 | pop | card 8 | -19 | -25.0 | -39.7 | +0.00 |
| 45 | 24.200 | 726.0 | chuff | the next puff | -22 | -28.0 | -42.7 | +0.00 |
| 46 | 24.867 | 746.0 | slide | wasted | -23 | -29.0 | -43.7 | +0.00 |
| 47 | 26.567 | 797.0 | amb_workshop (bed, integrated) | the college workshop by day: room tone, birds outside | -35 | -35.0 | -49.7 | +0.00 |
| 48 | 26.633 | 799.0 | chuff | heat | -22 | -28.0 | -42.7 | +0.00 |
| 49 | 26.700 | 801.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.7 | +0.00 |
| 50 | 26.767 | 803.0 | spray | cool | -22 | -28.0 | -42.7 | +0.00 |
| 51 | 27.000 | 810.0 | chuff | heat2 | -22 | -28.0 | -42.7 | +0.00 |
| 52 | 27.200 | 816.0 | spray | cool2 | -22 | -28.0 | -42.7 | +0.00 |
| 53 | 28.133 | 844.0 | amb_night (bed, integrated) | the workshop and lodgings at night: a slow clock, crickets | -34 | -34.0 | -48.7 | +0.00 |
| 54 | 28.267 | 848.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.7 | +0.00 |
| 55 | 28.367 | 851.0 | pop | the bubble | -21 | -27.0 | -41.7 | +0.00 |
| 56 | 29.500 | 885.0 | amb_park (bed, integrated) | Glasgow Green: the river lapping, a breeze, birds | -31 | -31.0 | -45.7 | +0.00 |
| 57 | 29.633 | 889.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.7 | +0.00 |
| 58 | 29.900 | 897.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 59 | 30.400 | 912.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 60 | 30.900 | 927.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 61 | 31.400 | 942.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 62 | 31.900 | 957.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 63 | 32.400 | 972.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 64 | 32.900 | 987.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 65 | 33.400 | 1002.0 | step | Watt walks the path | -25 | -31.0 | -45.7 | +0.00 |
| 66 | 33.967 | 1019.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 67 | 35.467 | 1064.0 | chime | the idea | -19 | -25.0 | -39.7 | +0.00 |
| 68 | 36.100 | 1083.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 69 | 37.033 | 1111.0 | pop | the bubble | -21 | -27.0 | -41.7 | +0.00 |
| 70 | 38.367 | 1151.0 | amb_night (bed, integrated) | the workshop and lodgings at night: a slow clock, crickets | -34 | -34.0 | -48.7 | +0.00 |
| 71 | 38.500 | 1155.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.7 | +0.00 |
| 72 | 40.300 | 1209.0 | pop | the clock bubble | -21 | -27.0 | -41.7 | +0.00 |
| 73 | 40.833 | 1225.0 | tick | years pass | -24 | -30.0 | -44.7 | +0.00 |
| 74 | 41.033 | 1231.0 | tick | years pass | -24 | -30.0 | -44.7 | +0.00 |
| 75 | 41.233 | 1237.0 | tick | years pass | -24 | -30.0 | -44.7 | +0.00 |
| 76 | 41.433 | 1243.0 | tick | years pass | -24 | -30.0 | -44.7 | +0.00 |
| 77 | 41.633 | 1249.0 | tick | years pass | -24 | -30.0 | -44.7 | +0.00 |
| 78 | 41.667 | 1250.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 79 | 41.800 | 1254.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.7 | +0.00 |
| 80 | 41.867 | 1256.0 | pop | card 15 | -19 | -25.0 | -39.7 | +0.00 |
| 81 | 42.633 | 1279.0 | whoosh | the cake slides out | -23 | -29.0 | -43.7 | +0.00 |
| 82 | 44.200 | 1326.0 | splat | a snowball thrown in | -21 | -27.0 | -41.7 | +0.00 |
| 83 | 44.467 | 1334.0 | spray | the oven hisses cold | -24 | -30.0 | -44.7 | +0.00 |
| 84 | 45.700 | 1371.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.7 | +0.00 |
| 85 | 45.767 | 1373.0 | pop | card 16 | -19 | -25.0 | -39.7 | +0.00 |
| 86 | 46.300 | 1389.0 | tick | the clock | -24 | -30.0 | -44.7 | +0.00 |
| 87 | 46.567 | 1397.0 | tick | the clock | -24 | -30.0 | -44.7 | +0.00 |
| 88 | 46.833 | 1405.0 | tick | the clock | -24 | -30.0 | -44.7 | +0.00 |
| 89 | 47.100 | 1413.0 | tick | the clock | -24 | -30.0 | -44.7 | +0.00 |
| 90 | 47.367 | 1421.0 | tick | the clock | -24 | -30.0 | -44.7 | +0.00 |
| 91 | 47.633 | 1429.0 | tick | the clock | -24 | -30.0 | -44.7 | +0.00 |
| 92 | 48.133 | 1444.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.7 | +0.00 |
| 93 | 48.200 | 1446.0 | pop | card 17 | -19 | -25.0 | -39.7 | +0.00 |
| 94 | 49.467 | 1484.0 | drip | steam turns to drops | -24 | -30.0 | -44.7 | +0.00 |
| 95 | 49.867 | 1496.0 | drip | steam turns to drops | -24 | -30.0 | -44.7 | +0.00 |
| 96 | 50.267 | 1508.0 | chime | the condenser | -21 | -27.0 | -41.7 | +0.00 |
| 97 | 50.267 | 1508.0 | drip | steam turns to drops | -24 | -30.0 | -44.7 | +0.00 |
| 98 | 50.667 | 1520.0 | drip | steam turns to drops | -24 | -30.0 | -44.7 | +0.00 |
| 99 | 52.900 | 1587.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.7 | +0.00 |
| 100 | 52.967 | 1589.0 | pop | card 18 | -19 | -25.0 | -39.7 | +0.00 |
| 101 | 54.433 | 1633.0 | knock | the small pile | -22 | -28.0 | -42.7 | +0.00 |
| 102 | 55.333 | 1660.0 | amb_mill (bed, integrated) | the engine house and mill far off: a thud and hum, a breeze | -31 | -31.0 | -45.7 | +0.00 |
| 103 | 55.467 | 1664.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.7 | +0.00 |
| 104 | 55.633 | 1669.0 | thump | the engine pumps | -22 | -28.0 | -42.7 | +0.00 |
| 105 | 56.333 | 1690.0 | whir | the mill spins | -24 | -30.0 | -44.7 | +0.00 |
| 106 | 57.567 | 1727.0 | amb_evening (bed, integrated) | the Green at golden hour: a breeze, a far murmur | -34 | -34.0 | -48.7 | +0.00 |
| 107 | 57.700 | 1731.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.7 | +0.00 |
| 108 | 57.900 | 1737.0 | step | Watt strolls | -25 | -31.0 | -45.7 | +0.00 |
| 109 | 58.400 | 1752.0 | step | Watt strolls | -25 | -31.0 | -45.7 | +0.00 |
| 110 | 58.900 | 1767.0 | step | Watt strolls | -25 | -31.0 | -45.7 | +0.00 |
| 111 | 59.400 | 1782.0 | step | Watt strolls | -25 | -31.0 | -45.7 | +0.00 |
| 112 | 59.900 | 1797.0 | step | Watt strolls | -25 | -31.0 | -45.7 | +0.00 |
| 113 | 60.333 | 1810.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.7 | +0.00 |
| 114 | 62.033 | 1861.0 | pop | the bulb | -20 | -26.0 | -40.7 | +0.00 |
| 115 | 62.533 | 1876.0 | swell | the bulb warms | -23 | -29.0 | -43.7 | +0.00 |
| 116 | 62.733 | 1882.0 | chime | it lights up | -20 | -26.0 | -40.7 | +0.00 |
