# stethoscope - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/stethoscope/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,264,000 samples = 68.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.7 LU, max momentary -10.2 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.7 LUFS, music -25.2 LUFS, sfx -41.4 LUFS (voice gain +6.09 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.79 dB, active (>0.1 dB) on 18.90 % of samples, >0.5 dB on 8.81 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.7 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.1 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-6.00 | -15.0 | -25.0 | -45.7 | -24.9 | 10.0 | 9.7 | 4.5 |
| paris (2-3) | 6.00-15.67 | -15.0 | -25.0 | -42.7 | -24.9 | 10.0 | 10.6 | 4.4 |
| patient (4-8) | 15.67-26.50 | -14.4 | -25.4 | -41.3 | -25.3 | 10.9 | 11.3 | 6.2 |
| trick (9-10) | 26.50-36.60 | -14.2 | -24.7 | -42.9 | -24.7 | 10.5 | 10.6 | 4.1 |
| luckily (11-13) | 36.60-44.90 | -15.5 | -26.0 | -41.3 | -25.9 | 10.4 | 10.5 | 6.6 |
| cards (14-16) | 44.90-57.83 | -14.7 | -26.7 | -41.1 | -26.6 | 12.0 | 11.3 | 6.8 |
| named (17-18) | 57.83-63.73 | -13.7 | -24.2 | -40.6 | -24.1 | 10.5 | 10.6 | 6.7 |
| ending (19) | 63.73-68.00 | -14.4 | -23.5 | -44.9 | -23.5 | 9.0 | 10.0 | 4.8 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, paris -10.0, patient -11.0, trick -10.5, luckily -10.5, cards -12.0, named -10.5, ending -10.0. Applied section gains (dB): hook -11.0, paris -8.6, patient -7.3, trick -8.0, luckily -9.0, cards -9.1, named -8.5, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a heartbeat pulse, the tune on musicbox over F pads, glock on 'paper', a roll into the flash |
| 6.05 | 182 | paris: the band and horn through the street, a bend on 'awkward', a faint heartbeat under the ear card |
| 15.72 | 472 | patient: hushed pads and plucks, a sad slide on 'sick heart', a wobble on 'improper', a stab on 'stuck', glock on 'remembered' |
| 26.58 | 797 | trick: pin taps and a glock on 'loud and clear', the tune on plucks as he rolls the paper |
| 36.63 | 1099 | luckily: a heartbeat and a stab on 'louder', a droop on 'floppy', plodding plucks for the years |
| 44.90 | 1347 | cards: soft pads and plucks, glock ripples on 'spreads', a fading bend on 'fades', glock on 'ear' |
| 57.88 | 1736 | named: the tune on vibes, a stab and bloom on 'Stethoscope', a pluck giggle on 'chest-looker' |
| 63.78 | 1914 | ending: the band home on horn, a two-note button on 'necks' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.333 | 10.0 | lub | heartbeat | -28 | -34.0 | -48.7 | +0.00 |
| 2 | 0.567 | 17.0 | dub | heartbeat | -32 | -38.0 | -52.7 | +0.00 |
| 3 | 1.167 | 35.0 | lub | heartbeat | -28 | -34.0 | -48.7 | +0.00 |
| 4 | 1.400 | 42.0 | dub | heartbeat | -32 | -38.0 | -52.7 | +0.00 |
| 5 | 2.000 | 60.0 | lub | heartbeat | -28 | -34.0 | -48.7 | +0.00 |
| 6 | 2.233 | 67.0 | dub | heartbeat | -32 | -38.0 | -52.7 | +0.00 |
| 7 | 2.833 | 85.0 | lub | heartbeat | -28 | -34.0 | -48.7 | +0.00 |
| 8 | 3.067 | 92.0 | dub | heartbeat | -32 | -38.0 | -52.7 | +0.00 |
| 9 | 3.667 | 110.0 | lub | heartbeat | -28 | -34.0 | -48.7 | +0.00 |
| 10 | 3.900 | 117.0 | dub | heartbeat | -32 | -38.0 | -52.7 | +0.00 |
| 11 | 4.500 | 135.0 | lub | heartbeat | -28 | -34.0 | -48.7 | +0.00 |
| 12 | 4.733 | 142.0 | dub | heartbeat | -32 | -38.0 | -52.7 | +0.00 |
| 13 | 5.033 | 151.0 | pop | the paper roll | -20 | -26.0 | -40.7 | +0.00 |
| 14 | 5.333 | 160.0 | lub | heartbeat | -28 | -34.0 | -48.7 | +0.00 |
| 15 | 5.500 | 165.0 | rustle | paper | -23 | -29.0 | -43.7 | +0.00 |
| 16 | 5.567 | 167.0 | dub | heartbeat | -32 | -38.0 | -52.7 | +0.00 |
| 17 | 6.000 | 180.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.7 | +0.00 |
| 18 | 6.000 | 180.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 19 | 7.333 | 220.0 | bell | a church bell | -26 | -32.0 | -46.7 | +0.00 |
| 20 | 7.733 | 232.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 21 | 8.133 | 244.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 22 | 8.533 | 256.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 23 | 8.933 | 268.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 24 | 9.333 | 280.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 25 | 9.733 | 292.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 26 | 10.133 | 304.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 27 | 10.200 | 306.0 | pop | the question bubble | -21 | -27.0 | -41.7 | +0.00 |
| 28 | 10.533 | 316.0 | step | Laennec walks | -24 | -30.0 | -44.7 | +0.00 |
| 29 | 11.167 | 335.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.7 | +0.00 |
| 30 | 11.233 | 337.0 | pop | card 3 | -19 | -25.0 | -39.7 | +0.00 |
| 31 | 13.667 | 410.0 | thump | head on chest | -22 | -28.0 | -42.7 | +0.00 |
| 32 | 14.733 | 442.0 | lub | heartbeat | -27 | -33.0 | -47.7 | +0.00 |
| 33 | 14.967 | 449.0 | dub | heartbeat | -31 | -37.0 | -51.7 | +0.00 |
| 34 | 15.567 | 467.0 | lub | heartbeat | -27 | -33.0 | -47.7 | +0.00 |
| 35 | 15.667 | 470.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.7 | +0.00 |
| 36 | 15.800 | 474.0 | dub | heartbeat | -31 | -37.0 | -51.7 | +0.00 |
| 37 | 17.400 | 522.0 | pop | the sick heart | -20 | -26.0 | -40.7 | +0.00 |
| 38 | 18.167 | 545.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 39 | 19.467 | 584.0 | pop | the improper bubble | -21 | -27.0 | -41.7 | +0.00 |
| 40 | 20.600 | 618.0 | slide | improper | -23 | -29.0 | -43.7 | +0.00 |
| 41 | 21.333 | 640.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 42 | 22.400 | 672.0 | pop | the faint heart bubble | -21 | -27.0 | -41.7 | +0.00 |
| 43 | 23.500 | 705.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 44 | 24.233 | 727.0 | tick | stuck | -24 | -30.0 | -44.7 | +0.00 |
| 45 | 24.400 | 732.0 | tick | stuck | -24 | -30.0 | -44.7 | +0.00 |
| 46 | 24.567 | 737.0 | tick | stuck | -24 | -30.0 | -44.7 | +0.00 |
| 47 | 24.667 | 740.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 48 | 24.733 | 742.0 | tick | stuck | -24 | -30.0 | -44.7 | +0.00 |
| 49 | 24.900 | 747.0 | chime | the idea | -20 | -26.0 | -40.7 | +0.00 |
| 50 | 26.500 | 795.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.7 | +0.00 |
| 51 | 26.567 | 797.0 | pop | card 9 | -19 | -25.0 | -39.7 | +0.00 |
| 52 | 28.167 | 845.0 | knock | the beam | -22 | -28.0 | -42.7 | +0.00 |
| 53 | 28.933 | 868.0 | scratch | the pin scratches | -24 | -30.0 | -44.7 | +0.00 |
| 54 | 29.133 | 874.0 | scratch | the pin scratches | -24 | -30.0 | -44.7 | +0.00 |
| 55 | 29.333 | 880.0 | scratch | the pin scratches | -24 | -30.0 | -44.7 | +0.00 |
| 56 | 29.533 | 886.0 | scratch | the pin scratches | -24 | -30.0 | -44.7 | +0.00 |
| 57 | 29.733 | 892.0 | scratch | the pin scratches | -24 | -30.0 | -44.7 | +0.00 |
| 58 | 31.200 | 936.0 | scratch | loud and clear | -19 | -25.0 | -39.7 | +0.00 |
| 59 | 32.167 | 965.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.7 | +0.00 |
| 60 | 32.467 | 974.0 | rustle | he grabs the paper | -22 | -28.0 | -42.7 | +0.00 |
| 61 | 33.800 | 1014.0 | rustle | rolling it | -21 | -27.0 | -41.7 | +0.00 |
| 62 | 35.967 | 1079.0 | tap | the tube on her chest | -23 | -29.0 | -43.7 | +0.00 |
| 63 | 36.600 | 1098.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 64 | 37.333 | 1120.0 | lub | heartbeat | -19 | -25.0 | -39.7 | +0.00 |
| 65 | 37.533 | 1126.0 | pop | the loud heart | -20 | -26.0 | -40.7 | +0.00 |
| 66 | 37.567 | 1127.0 | dub | heartbeat | -23 | -29.0 | -43.7 | +0.00 |
| 67 | 38.167 | 1145.0 | lub | heartbeat | -19 | -25.0 | -39.7 | +0.00 |
| 68 | 38.400 | 1152.0 | dub | heartbeat | -23 | -29.0 | -43.7 | +0.00 |
| 69 | 39.000 | 1170.0 | lub | heartbeat | -19 | -25.0 | -39.7 | +0.00 |
| 70 | 39.233 | 1177.0 | dub | heartbeat | -23 | -29.0 | -43.7 | +0.00 |
| 71 | 39.900 | 1197.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 72 | 41.400 | 1242.0 | droop | floppy | -21 | -27.0 | -41.7 | +0.00 |
| 73 | 42.167 | 1265.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.7 | +0.00 |
| 74 | 42.400 | 1272.0 | carve | carving wood | -23 | -29.0 | -43.7 | +0.00 |
| 75 | 42.733 | 1282.0 | pop | the clock bubble | -21 | -27.0 | -41.7 | +0.00 |
| 76 | 42.800 | 1284.0 | carve | carving wood | -23 | -29.0 | -43.7 | +0.00 |
| 77 | 43.200 | 1296.0 | carve | carving wood | -23 | -29.0 | -43.7 | +0.00 |
| 78 | 43.600 | 1308.0 | carve | carving wood | -23 | -29.0 | -43.7 | +0.00 |
| 79 | 44.000 | 1320.0 | carve | carving wood | -23 | -29.0 | -43.7 | +0.00 |
| 80 | 44.400 | 1332.0 | carve | carving wood | -23 | -29.0 | -43.7 | +0.00 |
| 81 | 44.900 | 1347.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.7 | +0.00 |
| 82 | 44.967 | 1349.0 | pop | card 14 | -19 | -25.0 | -39.7 | +0.00 |
| 83 | 45.900 | 1377.0 | drum | the little drum shakes | -22 | -28.0 | -42.7 | +0.00 |
| 84 | 48.000 | 1440.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.7 | +0.00 |
| 85 | 48.067 | 1442.0 | pop | card 15 | -19 | -25.0 | -39.7 | +0.00 |
| 86 | 51.400 | 1542.0 | shout | a far shout | -26 | -32.0 | -46.7 | +0.00 |
| 87 | 52.967 | 1589.0 | pop | the question | -21 | -27.0 | -41.7 | +0.00 |
| 88 | 53.500 | 1605.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.7 | +0.00 |
| 89 | 53.567 | 1607.0 | pop | card 16 | -19 | -25.0 | -39.7 | +0.00 |
| 90 | 57.467 | 1724.0 | chime | straight into the ear | -21 | -27.0 | -41.7 | +0.00 |
| 91 | 57.833 | 1735.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.7 | +0.00 |
| 92 | 58.867 | 1766.0 | pop | the chest-and-eye bubble | -21 | -27.0 | -41.7 | +0.00 |
| 93 | 61.200 | 1836.0 | chime | Stethoscope | -20 | -26.0 | -40.7 | +0.00 |
| 94 | 62.067 | 1862.0 | boing | chest-looker | -22 | -28.0 | -42.7 | +0.00 |
| 95 | 62.067 | 1862.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.7 | +0.00 |
| 96 | 62.133 | 1864.0 | pop | card 18 | -19 | -25.0 | -39.7 | +0.00 |
| 97 | 63.733 | 1912.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.7 | +0.00 |
| 98 | 66.733 | 2002.0 | boing | the button | -22 | -28.0 | -42.7 | +0.00 |
