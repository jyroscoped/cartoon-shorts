# longitude - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/longitude/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,240,000 samples = 67.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.3 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.7 LUFS, music -25.4 LUFS, sfx -42.6 LUFS (voice gain +6.05 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.26 dB, active (>0.1 dB) on 20.41 % of samples, >0.5 dB on 9.44 %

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
| hook (1) | 0.00-3.70 | -14.8 | -24.8 | -41.8 | -24.7 | 9.9 | 10.6 | 4.7 |
| sea (2-3) | 3.70-11.27 | -14.4 | -25.9 | -42.8 | -25.8 | 11.4 | 11.7 | 7.3 |
| prize (4-5) | 11.27-16.90 | -14.6 | -25.1 | -41.1 | -25.0 | 10.4 | 9.7 | 6.4 |
| workshop (6-9) | 16.90-30.83 | -14.5 | -25.0 | -42.5 | -24.9 | 10.4 | 10.4 | 4.3 |
| voyage (10-11) | 30.83-40.40 | -14.8 | -25.3 | -45.5 | -25.3 | 10.5 | 9.4 | 6.1 |
| science (12-14) | 40.40-55.93 | -15.0 | -27.0 | -44.6 | -26.9 | 11.9 | 11.3 | 7.9 |
| ending (15-18) | 55.93-67.50 | -14.6 | -24.6 | -43.0 | -24.5 | 9.9 | 11.8 | 6.9 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, sea -11.5, prize -10.5, workshop -10.5, voyage -10.5, science -12.0, ending -10.0. Applied section gains (dB): hook -9.2, sea -9.1, prize -9.2, workshop -8.6, voyage -9.7, science -9.5, ending -10.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: musicbox under the watch, glock on 'seconds', a stab on 'days', a roll into the flash |
| 3.75 | 112 | sea: pads and plucks under the lost ship and the globe, glock on 'north', a falling bend on 'nobody knew' |
| 11.32 | 340 | prize: the band and horn in London, a stab on 'millions'; vibes and glock for the stars |
| 16.95 | 508 | workshop: plucks in the village and at the wooden clock, a stab as each sea clock grows, a sinking bend on 'thirty years', the musicbox on 'his hand' |
| 30.88 | 926 | voyage: the tune on horn over the band, glock on 'Jamaica'; a falling stab on 'unluckily', a sinking horn on 'not' |
| 40.40 | 1212 | science: soft pads and plucks under the cards, glock on 'hours', 'night' and 'sailed' |
| 55.98 | 1679 | ending: a stab on 'five seconds', a sour bend on 'more', the band for the King, the tune home on musicbox and vibes, a two-note button on 'old' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_night (bed, integrated) | the workshop by lamplight: crickets outside | -34 | -34.0 | -48.7 | +0.00 |
| 2 | 0.067 | 2.0 | pop | the watch pops up | -20 | -26.0 | -40.7 | +0.00 |
| 3 | 0.100 | 3.0 | ting | five seconds | -21 | -27.0 | -41.7 | +0.00 |
| 4 | 0.133 | 4.0 | ticks | the little watch ticking | -24 | -30.0 | -44.7 | +0.00 |
| 5 | 1.600 | 48.0 | ting | the watch glints | -22 | -28.0 | -42.7 | +0.00 |
| 6 | 2.933 | 88.0 | boing | eighty one days | -21 | -27.0 | -41.7 | +0.00 |
| 7 | 3.567 | 107.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 8 | 3.700 | 111.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.7 | +0.00 |
| 9 | 3.767 | 113.0 | pop | card 2 | -19 | -25.0 | -39.7 | +0.00 |
| 10 | 4.767 | 143.0 | splash | a wave slaps the hull | -22 | -28.0 | -42.7 | +0.00 |
| 11 | 5.233 | 157.0 | pop | a question mark | -22 | -28.0 | -42.7 | +0.00 |
| 12 | 5.700 | 171.0 | pop | a question mark | -22 | -28.0 | -42.7 | +0.00 |
| 13 | 6.033 | 181.0 | pop | a question mark | -22 | -28.0 | -42.7 | +0.00 |
| 14 | 6.267 | 188.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.7 | +0.00 |
| 15 | 6.333 | 190.0 | pop | card 3 | -19 | -25.0 | -39.7 | +0.00 |
| 16 | 8.333 | 250.0 | ting | the latitude tick | -21 | -27.0 | -41.7 | +0.00 |
| 17 | 8.400 | 252.0 | swell | the sun's arrow | -23 | -29.0 | -43.7 | +0.00 |
| 18 | 10.367 | 311.0 | slide | nobody knew | -20 | -26.0 | -40.7 | +0.00 |
| 19 | 11.133 | 334.0 | amb_street (bed, integrated) | a London street: breeze, a murmur, hooves far off | -31 | -31.0 | -45.7 | +0.00 |
| 20 | 11.267 | 338.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.7 | +0.00 |
| 21 | 11.533 | 346.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 22 | 12.000 | 360.0 | pop | the coin bubble | -20 | -26.0 | -40.7 | +0.00 |
| 23 | 12.067 | 362.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 24 | 12.600 | 378.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 25 | 12.800 | 384.0 | coins | coins jingle | -20 | -26.0 | -40.7 | +0.00 |
| 26 | 13.133 | 394.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 27 | 13.667 | 410.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 28 | 13.833 | 415.0 | pop | the question bubble | -21 | -27.0 | -41.7 | +0.00 |
| 29 | 14.867 | 446.0 | amb_night (bed, integrated) | the workshop by lamplight: crickets outside | -34 | -34.0 | -48.7 | +0.00 |
| 30 | 15.000 | 450.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.7 | +0.00 |
| 31 | 15.867 | 476.0 | pop | the moon bubble | -21 | -27.0 | -41.7 | +0.00 |
| 32 | 16.200 | 486.0 | chime | the stars | -21 | -27.0 | -41.7 | +0.00 |
| 33 | 16.767 | 503.0 | amb_garden (bed, integrated) | the village: breeze in the trees, birds | -32 | -32.0 | -46.7 | +0.00 |
| 34 | 16.900 | 507.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.7 | +0.00 |
| 35 | 18.267 | 548.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 36 | 19.067 | 572.0 | ticks | a clock pops up ticking | -21 | -27.0 | -41.7 | +0.00 |
| 37 | 19.533 | 586.0 | amb_lab (bed, integrated) | the workshop by day: room tone, a slow clock | -35 | -35.0 | -49.7 | +0.00 |
| 38 | 19.667 | 590.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.7 | +0.00 |
| 39 | 19.867 | 596.0 | ticks | the wooden clock ticks | -24 | -30.0 | -44.7 | +0.00 |
| 40 | 21.000 | 630.0 | knock | wood | -20 | -26.0 | -40.7 | +0.00 |
| 41 | 21.533 | 646.0 | ting | a tick mark | -21 | -27.0 | -41.7 | +0.00 |
| 42 | 23.133 | 694.0 | thump | a sea clock appears | -19 | -25.0 | -39.7 | +0.00 |
| 43 | 25.233 | 757.0 | boing | the size of a cupboard | -21 | -27.0 | -41.7 | +0.00 |
| 44 | 25.900 | 777.0 | thump | a sea clock appears | -19 | -25.0 | -39.7 | +0.00 |
| 45 | 26.433 | 793.0 | thump | a sea clock appears | -19 | -25.0 | -39.7 | +0.00 |
| 46 | 28.167 | 845.0 | slide | thirty years | -21 | -27.0 | -41.7 | +0.00 |
| 47 | 28.600 | 858.0 | amb_night (bed, integrated) | the workshop by lamplight: crickets outside | -34 | -34.0 | -48.7 | +0.00 |
| 48 | 28.733 | 862.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.7 | +0.00 |
| 49 | 29.767 | 893.0 | pop | the little watch | -20 | -26.0 | -40.7 | +0.00 |
| 50 | 30.200 | 906.0 | ting | it fit in his hand | -20 | -26.0 | -40.7 | +0.00 |
| 51 | 30.700 | 921.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 52 | 30.833 | 925.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.7 | +0.00 |
| 53 | 30.900 | 927.0 | pop | card 10 | -19 | -25.0 | -39.7 | +0.00 |
| 54 | 34.667 | 1040.0 | swish | the ship sets off | -22 | -28.0 | -42.7 | +0.00 |
| 55 | 35.900 | 1077.0 | chime | Jamaica | -20 | -26.0 | -40.7 | +0.00 |
| 56 | 36.533 | 1096.0 | amb_ward (bed, integrated) | the Board's room | -35 | -35.0 | -49.7 | +0.00 |
| 57 | 36.667 | 1100.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.7 | +0.00 |
| 58 | 39.200 | 1176.0 | buzz | the cross | -20 | -26.0 | -40.7 | +0.00 |
| 59 | 40.267 | 1208.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 60 | 40.400 | 1212.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.7 | +0.00 |
| 61 | 40.467 | 1214.0 | pop | card 12 | -19 | -25.0 | -39.7 | +0.00 |
| 62 | 41.100 | 1233.0 | swish | the Earth turns | -22 | -28.0 | -42.7 | +0.00 |
| 63 | 42.900 | 1287.0 | ting | a full day | -21 | -27.0 | -41.7 | +0.00 |
| 64 | 43.500 | 1305.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.7 | +0.00 |
| 65 | 43.567 | 1307.0 | pop | card 13 | -19 | -25.0 | -39.7 | +0.00 |
| 66 | 43.667 | 1310.0 | tick | one slice | -21 | -27.0 | -41.7 | +0.00 |
| 67 | 47.433 | 1423.0 | ring | the friend's bell rings | -21 | -27.0 | -41.7 | +0.00 |
| 68 | 48.467 | 1454.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.7 | +0.00 |
| 69 | 48.533 | 1456.0 | pop | card 14 | -19 | -25.0 | -39.7 | +0.00 |
| 70 | 51.400 | 1542.0 | chime | noon | -22 | -28.0 | -42.7 | +0.00 |
| 71 | 52.733 | 1582.0 | swell | the gap opens | -22 | -28.0 | -42.7 | +0.00 |
| 72 | 55.300 | 1659.0 | ting | how far you've sailed | -21 | -27.0 | -41.7 | +0.00 |
| 73 | 55.800 | 1674.0 | amb_lab (bed, integrated) | the workshop by day: room tone, a slow clock | -35 | -35.0 | -49.7 | +0.00 |
| 74 | 55.933 | 1678.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.7 | +0.00 |
| 75 | 57.667 | 1730.0 | pop | the watch | -20 | -26.0 | -40.7 | +0.00 |
| 76 | 58.400 | 1752.0 | chime | five seconds | -19 | -25.0 | -39.7 | +0.00 |
| 77 | 59.367 | 1781.0 | amb_ward (bed, integrated) | the Board's room | -35 | -35.0 | -49.7 | +0.00 |
| 78 | 59.500 | 1785.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.7 | +0.00 |
| 79 | 59.900 | 1797.0 | paper | papers pile up | -21 | -27.0 | -41.7 | +0.00 |
| 80 | 60.567 | 1817.0 | paper | papers pile up | -21 | -27.0 | -41.7 | +0.00 |
| 81 | 61.400 | 1842.0 | paper | papers pile up | -21 | -27.0 | -41.7 | +0.00 |
| 82 | 62.800 | 1884.0 | pop | the bag | -20 | -26.0 | -40.7 | +0.00 |
| 83 | 64.300 | 1929.0 | coins | coins burst | -19 | -25.0 | -39.7 | +0.00 |
| 84 | 64.867 | 1946.0 | amb_lab (bed, integrated) | the workshop by day: room tone, a slow clock | -35 | -35.0 | -49.7 | +0.00 |
| 85 | 65.000 | 1950.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.7 | +0.00 |
| 86 | 65.133 | 1954.0 | ticks | the watch ticks | -25 | -31.0 | -45.7 | +0.00 |
| 87 | 65.733 | 1972.0 | chime | the button | -21 | -27.0 | -41.7 | +0.00 |
