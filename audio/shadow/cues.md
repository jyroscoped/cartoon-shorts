# shadow - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/shadow/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,112,000 samples = 64.833 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -10.6 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.8 LUFS, music -25.5 LUFS, sfx -41.4 LUFS (voice gain +6.19 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 4.53 dB, active (>0.1 dB) on 17.81 % of samples, >0.5 dB on 8.30 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.6 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.47 | -14.6 | -24.8 | -41.9 | -24.7 | 10.1 | 9.4 | 6.5 |
| setup (2-7) | 3.47-16.33 | -14.8 | -25.8 | -42.0 | -25.6 | 10.9 | 10.9 | 5.9 |
| stick (8-10) | 16.33-24.27 | -14.3 | -24.8 | -42.2 | -24.7 | 10.4 | 11.1 | 5.3 |
| cards (11-16) | 24.27-44.60 | -14.8 | -26.7 | -42.1 | -26.6 | 11.7 | 12.0 | 8.1 |
| march (17-18) | 44.60-52.93 | -14.9 | -25.2 | -41.9 | -25.1 | 10.2 | 9.9 | 5.5 |
| close (19) | 52.93-57.40 | -14.9 | -26.0 | -43.9 | -25.9 | 10.9 | 10.6 | 6.6 |
| beta (20) | 57.40-61.13 | -14.2 | -24.7 | -41.7 | -24.6 | 10.4 | 10.6 | 6.8 |
| ending (21) | 61.13-64.83 | -14.2 | -22.9 | -42.5 | -22.9 | 8.7 | 10.9 | 5.7 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, setup -11.0, stick -10.5, cards -12.0, march -10.5, close -11.0, beta -10.5, ending -10.0. Applied section gains (dB): hook -12.0, setup -11.2, stick -10.0, cards -12.0, march -12.0, close -10.1, beta -8.2, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a D pad and a ticking pluck, bars 1-2 on musicbox, a gap on 'with a', a pluck on 'stick', a roll into the flash |
| 3.52 | 106 | setup: the tune on vibes in the Library, glock on 'Alexandria'; bars 5-8 on horn at Syene, glock on 'deep'; silence for 'No shadow at all.'; glock on 'overhead' |
| 16.38 | 492 | stick: the tune on fife over a light oom-pah as the stick goes in, glock on 'stick'; a gap; a pluck on 'small', a stab on 'definitely', hopeful plucks on 'luckily' |
| 24.30 | 729 | cards: a falling stab on 'unluckily', a climb to 'curved' and a stab, the tune on vibes under the cards, glock on 'orange', 'Earth' and 'fiftieth' |
| 44.65 | 1340 | march: oom-pah and snare in even steps, the tune on horn (and fife under the slices), a drum on 'fifty', a stab and cymbal on 'round' |
| 52.98 | 1589 | close: soft plucks of bars 5-8 for 'nobody knows', glock on 'remarkably close' |
| 57.45 | 1723 | beta: musicbox for the scholars, a glock laugh on 'nicknamed', sagging horns on 'Beta' and 'second best' |
| 61.18 | 1836 | ending: the tune home on horn and fife, a stab and cymbal on 'stick', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_court (bed, integrated) | the Library courtyard: open air, a soft crowd, sparrows | -31 | -31.0 | -45.8 | +0.00 |
| 2 | 1.933 | 58.0 | pop | the Earth bubble pops up | -20 | -26.0 | -40.8 | +0.00 |
| 3 | 2.967 | 89.0 | tap | the stick taps the stone | -17 | -23.0 | -37.8 | +0.00 |
| 4 | 3.333 | 100.0 | amb_library (bed, integrated) | the Library: stone room, scrolls | -34 | -34.0 | -48.8 | +0.00 |
| 5 | 3.467 | 104.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 6 | 3.533 | 106.0 | rustle | a page in his hand | -24 | -30.0 | -44.8 | +0.00 |
| 7 | 3.967 | 119.0 | ding | his name | -21 | -27.0 | -41.8 | +0.00 |
| 8 | 5.733 | 172.0 | amb_court (bed, integrated) | the Library courtyard: open air, a soft crowd, sparrows | -31 | -31.0 | -45.8 | +0.00 |
| 9 | 5.867 | 176.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.8 | +0.00 |
| 10 | 6.367 | 191.0 | chime | the Library reveal | -21 | -27.0 | -41.8 | +0.00 |
| 11 | 7.733 | 232.0 | amb_library (bed, integrated) | the Library: stone room, scrolls | -34 | -34.0 | -48.8 | +0.00 |
| 12 | 7.867 | 236.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.8 | +0.00 |
| 13 | 8.833 | 265.0 | pop | the well bubble | -20 | -26.0 | -40.8 | +0.00 |
| 14 | 9.733 | 292.0 | amb_desert (bed, integrated) | Syene: dry desert wind | -32 | -32.0 | -46.8 | +0.00 |
| 15 | 9.867 | 296.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.8 | +0.00 |
| 16 | 10.667 | 320.0 | chime | the noon sun | -21 | -27.0 | -41.8 | +0.00 |
| 17 | 12.800 | 384.0 | amb_well (bed, integrated) | inside the well: muffled wind | -34 | -34.0 | -48.8 | +0.00 |
| 18 | 12.933 | 388.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 19 | 13.233 | 397.0 | drip | a drop falls down the well | -20 | -26.0 | -40.8 | +0.00 |
| 20 | 13.733 | 412.0 | amb_desert (bed, integrated) | Syene: dry desert wind | -32 | -32.0 | -46.8 | +0.00 |
| 21 | 13.867 | 416.0 | pop | the villager's shock | -21 | -27.0 | -41.8 | +0.00 |
| 22 | 15.700 | 471.0 | chime | the sun straight overhead | -21 | -27.0 | -41.8 | +0.00 |
| 23 | 16.200 | 486.0 | amb_court (bed, integrated) | the Library courtyard: open air, a soft crowd, sparrows | -31 | -31.0 | -45.8 | +0.00 |
| 24 | 16.333 | 490.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.8 | +0.00 |
| 25 | 18.633 | 559.0 | stick_in | the stick pushed into the ground | -15 | -21.0 | -35.8 | +0.00 |
| 26 | 19.667 | 590.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 27 | 20.267 | 608.0 | ting | a shadow! | -21 | -27.0 | -41.8 | +0.00 |
| 28 | 21.567 | 647.0 | ting | definitely a shadow | -22 | -28.0 | -42.8 | +0.00 |
| 29 | 23.733 | 712.0 | ding | the tick of approval | -21 | -27.0 | -41.8 | +0.00 |
| 30 | 24.133 | 724.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 31 | 24.267 | 728.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.8 | +0.00 |
| 32 | 24.333 | 730.0 | pop | card 11 | -18 | -24.0 | -38.8 | +0.00 |
| 33 | 26.533 | 796.0 | swish | the flat ground bends into a curve | -21 | -27.0 | -41.8 | +0.00 |
| 34 | 27.733 | 832.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.8 | +0.00 |
| 35 | 27.800 | 834.0 | pop | card 12 | -18 | -24.0 | -38.8 | +0.00 |
| 36 | 29.267 | 878.0 | swish | the rays come down side by side | -22 | -28.0 | -42.8 | +0.00 |
| 37 | 30.933 | 928.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.8 | +0.00 |
| 38 | 31.000 | 930.0 | knock | a pencil pushed into the table | -19 | -25.0 | -39.8 | +0.00 |
| 39 | 31.000 | 930.0 | pop | card 13 | -18 | -24.0 | -38.8 | +0.00 |
| 40 | 32.900 | 987.0 | knock | a pencil pushed into the table | -19 | -25.0 | -39.8 | +0.00 |
| 41 | 33.867 | 1016.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.8 | +0.00 |
| 42 | 33.900 | 1017.0 | squelch | pencils into the orange | -19 | -25.0 | -39.8 | +0.00 |
| 43 | 33.933 | 1018.0 | pop | card 14 | -18 | -24.0 | -38.8 | +0.00 |
| 44 | 35.367 | 1061.0 | creak | they lean apart | -24 | -30.0 | -44.8 | +0.00 |
| 45 | 36.167 | 1085.0 | swish | the orange becomes the Earth | -21 | -27.0 | -41.8 | +0.00 |
| 46 | 37.200 | 1116.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.8 | +0.00 |
| 47 | 37.267 | 1118.0 | pop | card 15 | -18 | -24.0 | -38.8 | +0.00 |
| 48 | 37.933 | 1138.0 | tick | seven degrees | -21 | -27.0 | -41.8 | +0.00 |
| 49 | 39.300 | 1179.0 | ding | one fiftieth | -21 | -27.0 | -41.8 | +0.00 |
| 50 | 40.533 | 1216.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.8 | +0.00 |
| 51 | 40.600 | 1218.0 | pop | card 16 | -18 | -24.0 | -38.8 | +0.00 |
| 52 | 41.067 | 1232.0 | swish | the trip slice | -22 | -28.0 | -42.8 | +0.00 |
| 53 | 42.867 | 1286.0 | ding | one fiftieth of the world | -21 | -27.0 | -41.8 | +0.00 |
| 54 | 44.467 | 1334.0 | amb_desert (bed, integrated) | Syene: dry desert wind | -32 | -32.0 | -46.8 | +0.00 |
| 55 | 44.600 | 1338.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.8 | +0.00 |
| 56 | 44.733 | 1342.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 57 | 45.267 | 1358.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 58 | 45.800 | 1374.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 59 | 46.333 | 1390.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 60 | 46.867 | 1406.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 61 | 47.400 | 1422.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 62 | 47.933 | 1438.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 63 | 48.467 | 1454.0 | steps | four surveyors stepping in perfect time | -22 | -28.0 | -42.8 | +0.00 |
| 64 | 48.733 | 1462.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 65 | 48.867 | 1466.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.8 | +0.00 |
| 66 | 48.933 | 1468.0 | pop | card 18 | -18 | -24.0 | -38.8 | +0.00 |
| 67 | 48.967 | 1469.0 | ticks | fifty slices tick round the ring | -24 | -30.0 | -44.8 | +0.00 |
| 68 | 52.400 | 1572.0 | chime | all the way round | -20 | -26.0 | -40.8 | +0.00 |
| 69 | 52.800 | 1584.0 | amb_court (bed, integrated) | the Library courtyard: open air, a soft crowd, sparrows | -31 | -31.0 | -45.8 | +0.00 |
| 70 | 52.900 | 1587.0 | murmur | the scholars mutter | -23 | -29.0 | -43.8 | +0.00 |
| 71 | 52.933 | 1588.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.8 | +0.00 |
| 72 | 57.133 | 1714.0 | ding | remarkably close | -21 | -27.0 | -41.8 | +0.00 |
| 73 | 57.267 | 1718.0 | amb_library (bed, integrated) | the Library: stone room, scrolls | -34 | -34.0 | -48.8 | +0.00 |
| 74 | 57.400 | 1722.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.8 | +0.00 |
| 75 | 59.000 | 1770.0 | laugh | the scholars laugh | -20 | -26.0 | -40.8 | +0.00 |
| 76 | 59.467 | 1784.0 | boing | the Beta badge | -19 | -25.0 | -39.8 | +0.00 |
| 77 | 59.967 | 1799.0 | medal | a silver medal clinks on | -19 | -25.0 | -39.8 | +0.00 |
| 78 | 61.000 | 1830.0 | amb_golden (bed, integrated) | the courtyard at golden hour: breeze, crickets | -33 | -33.0 | -47.8 | +0.00 |
| 79 | 61.133 | 1834.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.8 | +0.00 |
| 80 | 62.233 | 1867.0 | pop | the Earth bubble | -20 | -26.0 | -40.8 | +0.00 |
| 81 | 62.767 | 1883.0 | tap | the stick, tapped down | -16 | -22.0 | -36.8 | +0.00 |
