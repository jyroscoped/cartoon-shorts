# liberty - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/liberty/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,160,000 samples = 65.833 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.1 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.6 LUFS, music -25.3 LUFS, sfx -40.1 LUFS (voice gain +6.13 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.82 dB, active (>0.1 dB) on 22.65 % of samples, >0.5 dB on 10.57 %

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
| hook (1) | 0.00-2.13 | -14.0 | -23.9 | -40.0 | -23.8 | 9.8 | 9.4 | 6.6 |
| opening (2-5) | 2.13-14.20 | -14.6 | -25.1 | -38.3 | -24.9 | 10.3 | 9.9 | 5.8 |
| weather (6-8) | 14.20-24.07 | -14.4 | -25.4 | -40.8 | -25.3 | 10.9 | 11.2 | 6.1 |
| science (9-12) | 24.07-37.73 | -14.8 | -26.8 | -40.9 | -26.6 | 11.8 | 12.2 | 6.6 |
| trouble (13-17) | 37.73-51.60 | -14.5 | -25.0 | -41.8 | -25.0 | 10.4 | 10.7 | 4.5 |
| armour (18-19) | 51.60-58.50 | -14.4 | -25.5 | -40.3 | -25.4 | 11.0 | 11.6 | 5.8 |
| ending (20-21) | 58.50-65.83 | -14.9 | -23.7 | -42.2 | -23.6 | 8.8 | 9.9 | 5.5 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, opening -10.5, weather -11.0, science -12.0, trouble -10.5, armour -11.0, ending -10.0. Applied section gains (dB): hook -12.0, opening -10.5, weather -7.3, science -9.0, trouble -8.7, armour -9.2, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: the band and the tune on horn for the gleaming copper, glock on 'shiny' and 'brown', a roll into the flash |
| 2.18 | 66 | opening: band and horn for the unveiling, stab + cymbal on 'unveiled'; plucks in the workshop, glock on 'copper'; musicbox on the penny card; band and fife aboard, glock on 'gleamed' and 'coin' |
| 14.28 | 428 | weather: grey pads as it moves in, a creeping climb through the time-lapse, tiptoe plucks and a falling stab on 'apart' |
| 24.15 | 724 | science: pads and walking plucks under the cards, glock on 'style' and 'patina', a stab on 'penny' |
| 37.78 | 1134 | trouble: a stab on 'damage', a light oom-pah in Congress with a stab on 'dollars', the band for the painters, a climb to a falling stab on 'sacrilege', a wilting horn on 'dropped' |
| 51.68 | 1550 | armour: storm pads, then a stab on 'armour' and the tune on horn under the card, glock on 'copper' and 'reach' |
| 58.55 | 1756 | ending: the tune home on horn and fife at golden hour, a two-note button on 'raincoat' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_plaza (bed, integrated) | the island plaza: water lapping at the sea wall, a breeze, gulls | -31 | -31.0 | -45.6 | +0.00 |
| 2 | 0.067 | 2.0 | ooh | the crowd's dazzled ooh | -21 | -27.0 | -41.6 | +0.00 |
| 3 | 0.933 | 28.0 | ting | her copper gleams | -21 | -27.0 | -41.6 | +0.00 |
| 4 | 1.467 | 44.0 | chime | shiny penny brown | -21 | -27.0 | -41.6 | +0.00 |
| 5 | 2.000 | 60.0 | amb_sea (bed, integrated) | out on the harbour: the swell, gulls, sea wind | -30 | -30.0 | -44.6 | +0.00 |
| 6 | 2.000 | 60.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 7 | 2.133 | 64.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.6 | +0.00 |
| 8 | 3.400 | 102.0 | firework | a firework bursts over the harbour | -21 | -27.0 | -41.6 | +0.00 |
| 9 | 3.467 | 104.0 | cheer | the harbour cheers | -22 | -28.0 | -42.6 | +0.00 |
| 10 | 3.667 | 110.0 | firework | a firework bursts over the harbour | -22 | -28.0 | -42.6 | +0.00 |
| 11 | 3.933 | 118.0 | firework | a firework bursts over the harbour | -21 | -27.0 | -41.6 | +0.00 |
| 12 | 4.167 | 125.0 | firework | a firework bursts over the harbour | -22 | -28.0 | -42.6 | +0.00 |
| 13 | 4.267 | 128.0 | horn | a steamer's horn | -22 | -28.0 | -42.6 | +0.00 |
| 14 | 4.933 | 148.0 | firework | a firework bursts over the harbour | -21 | -27.0 | -41.6 | +0.00 |
| 15 | 5.600 | 168.0 | amb_shop (bed, integrated) | the Paris workshop: room tone | -35 | -35.0 | -49.6 | +0.00 |
| 16 | 5.733 | 172.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.6 | +0.00 |
| 17 | 6.000 | 180.0 | clang | the hammer beats the copper sheet | -19 | -25.0 | -39.6 | +0.00 |
| 18 | 6.333 | 190.0 | clang | the hammer beats the copper sheet | -21 | -27.0 | -41.6 | +0.00 |
| 19 | 6.667 | 200.0 | clang | the hammer beats the copper sheet | -21 | -27.0 | -41.6 | +0.00 |
| 20 | 7.000 | 210.0 | clang | the hammer beats the copper sheet | -19 | -25.0 | -39.6 | +0.00 |
| 21 | 7.333 | 220.0 | clang | the hammer beats the copper sheet | -21 | -27.0 | -41.6 | +0.00 |
| 22 | 7.667 | 230.0 | clang | the hammer beats the copper sheet | -21 | -27.0 | -41.6 | +0.00 |
| 23 | 7.733 | 232.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 24 | 8.000 | 240.0 | clang | the hammer beats the copper sheet | -19 | -25.0 | -39.6 | +0.00 |
| 25 | 8.333 | 250.0 | clang | the hammer beats the copper sheet | -21 | -27.0 | -41.6 | +0.00 |
| 26 | 8.400 | 252.0 | ting | pure copper | -21 | -27.0 | -41.6 | +0.00 |
| 27 | 8.667 | 260.0 | clang | the hammer beats the copper sheet | -21 | -27.0 | -41.6 | +0.00 |
| 28 | 8.900 | 267.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 29 | 9.000 | 270.0 | clang | the hammer beats the copper sheet | -19 | -25.0 | -39.6 | +0.00 |
| 30 | 9.033 | 271.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.6 | +0.00 |
| 31 | 9.100 | 273.0 | pop | card 4 | -19 | -25.0 | -39.6 | +0.00 |
| 32 | 9.300 | 279.0 | clang | the card hammer | -21 | -27.0 | -41.6 | +0.00 |
| 33 | 9.633 | 289.0 | clang | the card hammer | -21 | -27.0 | -41.6 | +0.00 |
| 34 | 9.967 | 299.0 | clang | the card hammer | -21 | -27.0 | -41.6 | +0.00 |
| 35 | 10.600 | 318.0 | pop | a penny | -20 | -26.0 | -40.6 | +0.00 |
| 36 | 10.767 | 323.0 | pop | a second penny | -20 | -26.0 | -40.6 | +0.00 |
| 37 | 11.167 | 335.0 | chime | the same thickness | -21 | -27.0 | -41.6 | +0.00 |
| 38 | 11.600 | 348.0 | amb_sea (bed, integrated) | out on the harbour: the swell, gulls, sea wind | -30 | -30.0 | -44.6 | +0.00 |
| 39 | 11.733 | 352.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.6 | +0.00 |
| 40 | 11.833 | 355.0 | cheer | the passengers cheer | -21 | -27.0 | -41.6 | +0.00 |
| 41 | 12.667 | 380.0 | ting | she gleamed | -21 | -27.0 | -41.6 | +0.00 |
| 42 | 13.600 | 408.0 | coin | a brand new coin | -20 | -26.0 | -40.6 | +0.00 |
| 43 | 14.067 | 422.0 | amb_windy (bed, integrated) | the weather moves in: wind and choppy water | -30 | -30.0 | -44.6 | +0.00 |
| 44 | 14.200 | 426.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.6 | +0.00 |
| 45 | 15.133 | 454.0 | gust | salty sea air | -19 | -25.0 | -39.6 | +0.00 |
| 46 | 16.033 | 481.0 | rain | the rain sweeps in | -22 | -28.0 | -42.6 | +0.00 |
| 47 | 17.067 | 512.0 | whistle | a far factory whistle | -27 | -33.0 | -47.6 | +0.00 |
| 48 | 17.633 | 529.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.6 | +0.00 |
| 49 | 18.033 | 541.0 | slide | the shine goes dull | -23 | -29.0 | -43.6 | +0.00 |
| 50 | 18.700 | 561.0 | slide | darker | -23 | -29.0 | -43.6 | +0.00 |
| 51 | 19.467 | 584.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 52 | 19.533 | 586.0 | drip | green streaks | -21 | -27.0 | -41.6 | +0.00 |
| 53 | 20.500 | 615.0 | trickle | creeping down her robes | -23 | -29.0 | -43.6 | +0.00 |
| 54 | 21.600 | 648.0 | amb_plaza (bed, integrated) | the island plaza: water lapping at the sea wall, a breeze, gulls | -31 | -31.0 | -45.6 | +0.00 |
| 55 | 21.600 | 648.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 56 | 23.233 | 697.0 | gasp | the couple gasps | -21 | -27.0 | -41.6 | +0.00 |
| 57 | 23.533 | 706.0 | pop | the question bubble | -20 | -26.0 | -40.6 | +0.00 |
| 58 | 23.933 | 718.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 59 | 24.067 | 722.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.6 | +0.00 |
| 60 | 24.133 | 724.0 | pop | card 9 | -19 | -25.0 | -39.6 | +0.00 |
| 61 | 24.767 | 743.0 | crackle | rust flakes off the nail | -22 | -28.0 | -42.6 | +0.00 |
| 62 | 25.200 | 756.0 | pop | the copper plate | -21 | -27.0 | -41.6 | +0.00 |
| 63 | 25.433 | 763.0 | chime | in its own style | -21 | -27.0 | -41.6 | +0.00 |
| 64 | 26.067 | 782.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.6 | +0.00 |
| 65 | 26.133 | 784.0 | pop | card 10 | -19 | -25.0 | -39.6 | +0.00 |
| 66 | 26.767 | 803.0 | pop | oxygen drifts down | -23 | -29.0 | -43.6 | +0.00 |
| 67 | 26.933 | 808.0 | pop | oxygen drifts down | -23 | -29.0 | -43.6 | +0.00 |
| 68 | 27.100 | 813.0 | pop | oxygen drifts down | -23 | -29.0 | -43.6 | +0.00 |
| 69 | 28.433 | 853.0 | drip | raindrops | -22 | -28.0 | -42.6 | +0.00 |
| 70 | 28.567 | 857.0 | drip | raindrops | -22 | -28.0 | -42.6 | +0.00 |
| 71 | 28.700 | 861.0 | drip | raindrops | -22 | -28.0 | -42.6 | +0.00 |
| 72 | 28.867 | 866.0 | hiss | gas puffs | -24 | -30.0 | -44.6 | +0.00 |
| 73 | 29.900 | 897.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.6 | +0.00 |
| 74 | 29.967 | 899.0 | pop | card 11 | -19 | -25.0 | -39.6 | +0.00 |
| 75 | 30.033 | 901.0 | tick | a layer builds | -23 | -29.0 | -43.6 | +0.00 |
| 76 | 30.267 | 908.0 | tick | a layer builds | -23 | -29.0 | -43.6 | +0.00 |
| 77 | 30.533 | 916.0 | tick | a layer builds | -23 | -29.0 | -43.6 | +0.00 |
| 78 | 30.767 | 923.0 | tick | a layer builds | -23 | -29.0 | -43.6 | +0.00 |
| 79 | 31.000 | 930.0 | tick | a layer builds | -23 | -29.0 | -43.6 | +0.00 |
| 80 | 31.233 | 937.0 | tick | a layer builds | -23 | -29.0 | -43.6 | +0.00 |
| 81 | 31.567 | 947.0 | thump | the crust | -21 | -27.0 | -41.6 | +0.00 |
| 82 | 32.267 | 968.0 | chime | patina | -20 | -26.0 | -40.6 | +0.00 |
| 83 | 32.933 | 988.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.6 | +0.00 |
| 84 | 33.000 | 990.0 | pop | card 12 | -19 | -25.0 | -39.6 | +0.00 |
| 85 | 34.500 | 1035.0 | slide | the penny dulls | -23 | -29.0 | -43.6 | +0.00 |
| 86 | 35.533 | 1066.0 | pop | green spots | -23 | -29.0 | -43.6 | +0.00 |
| 87 | 35.667 | 1070.0 | pop | green spots | -23 | -29.0 | -43.6 | +0.00 |
| 88 | 35.800 | 1074.0 | pop | green spots | -23 | -29.0 | -43.6 | +0.00 |
| 89 | 36.767 | 1103.0 | swish | the penny shrinks beside the giant | -21 | -27.0 | -41.6 | +0.00 |
| 90 | 37.200 | 1116.0 | thump | a lot more penny | -20 | -26.0 | -40.6 | +0.00 |
| 91 | 37.600 | 1128.0 | amb_plaza (bed, integrated) | the island plaza: water lapping at the sea wall, a breeze, gulls | -31 | -31.0 | -45.6 | +0.00 |
| 92 | 37.733 | 1132.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.6 | +0.00 |
| 93 | 39.667 | 1190.0 | boing | they thought it was damage | -20 | -26.0 | -40.6 | +0.00 |
| 94 | 40.233 | 1207.0 | amb_hall (bed, integrated) | the committee room: a quiet hall | -36 | -36.0 | -50.6 | +0.00 |
| 95 | 40.367 | 1211.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.6 | +0.00 |
| 96 | 43.467 | 1304.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 97 | 43.567 | 1307.0 | coins | the money bag lands | -19 | -25.0 | -39.6 | +0.00 |
| 98 | 44.033 | 1321.0 | ting | to fix it up | -22 | -28.0 | -42.6 | +0.00 |
| 99 | 44.567 | 1337.0 | amb_plaza (bed, integrated) | the island plaza: water lapping at the sea wall, a breeze, gulls | -31 | -31.0 | -45.6 | +0.00 |
| 100 | 44.700 | 1341.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.6 | +0.00 |
| 101 | 45.467 | 1364.0 | swish | brushes up | -20 | -26.0 | -40.6 | +0.00 |
| 102 | 45.533 | 1366.0 | laugh | the painters are keen | -22 | -28.0 | -42.6 | +0.00 |
| 103 | 47.000 | 1410.0 | yell | the crowd shouts | -20 | -26.0 | -40.6 | +0.00 |
| 104 | 47.967 | 1439.0 | rustle | the newspaper | -21 | -27.0 | -41.6 | +0.00 |
| 105 | 48.667 | 1460.0 | bang | sacrilege | -19 | -25.0 | -39.6 | +0.00 |
| 106 | 50.000 | 1500.0 | clank | the bucket hits the ground | -19 | -25.0 | -39.6 | +0.00 |
| 107 | 50.067 | 1502.0 | splash | paint splashes | -21 | -27.0 | -41.6 | +0.00 |
| 108 | 50.900 | 1527.0 | chime | she stayed green | -22 | -28.0 | -42.6 | +0.00 |
| 109 | 51.467 | 1544.0 | amb_rain (bed, integrated) | a storm on her face: rain, wind | -27 | -27.0 | -41.6 | +0.00 |
| 110 | 51.600 | 1548.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.6 | +0.00 |
| 111 | 51.733 | 1552.0 | thunder | a roll of thunder | -19 | -25.0 | -39.6 | +0.00 |
| 112 | 53.933 | 1618.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 113 | 54.067 | 1622.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.6 | +0.00 |
| 114 | 54.133 | 1624.0 | pop | card 19 | -19 | -25.0 | -39.6 | +0.00 |
| 115 | 54.167 | 1625.0 | clang | the shield | -21 | -27.0 | -41.6 | +0.00 |
| 116 | 55.067 | 1652.0 | thump | the crust seals | -21 | -27.0 | -41.6 | +0.00 |
| 117 | 55.533 | 1666.0 | ting | the copper shines underneath | -22 | -28.0 | -42.6 | +0.00 |
| 118 | 56.633 | 1699.0 | gust | wind bounces off | -20 | -26.0 | -40.6 | +0.00 |
| 119 | 57.200 | 1716.0 | drip | rain bounces off | -23 | -29.0 | -43.6 | +0.00 |
| 120 | 57.333 | 1720.0 | drip | rain bounces off | -23 | -29.0 | -43.6 | +0.00 |
| 121 | 57.467 | 1724.0 | drip | rain bounces off | -23 | -29.0 | -43.6 | +0.00 |
| 122 | 57.600 | 1728.0 | drip | rain bounces off | -23 | -29.0 | -43.6 | +0.00 |
| 123 | 58.367 | 1751.0 | amb_golden (bed, integrated) | golden hour on the harbour: soft surf, a breeze | -32 | -32.0 | -46.6 | +0.00 |
| 124 | 58.467 | 1754.0 | horn | the steamer's horn | -23 | -29.0 | -43.6 | +0.00 |
| 125 | 58.500 | 1755.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.6 | +0.00 |
| 126 | 60.833 | 1825.0 | chime | keeping her safe | -21 | -27.0 | -41.6 | +0.00 |
| 127 | 61.300 | 1839.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 128 | 62.500 | 1875.0 | ting | never lost her shine | -21 | -27.0 | -41.6 | +0.00 |
| 129 | 63.500 | 1905.0 | pop | the raincoat | -19 | -25.0 | -39.6 | +0.00 |
| 130 | 64.033 | 1921.0 | chime | the check | -20 | -26.0 | -40.6 | +0.00 |
