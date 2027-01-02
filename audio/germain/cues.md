# germain - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/germain/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,264,000 samples = 68.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -9.6 LUFS, max short-term -13.5 LUFS
- Stems: voice -14.9 LUFS, music -25.3 LUFS, sfx -29.8 LUFS (voice gain +5.80 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.17 dB, active (>0.1 dB) on 17.41 % of samples, >0.5 dB on 7.40 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.5 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook | 0.00-3.07 | -15.2 | -25.2 | -30.8 | -24.3 | 9.2 | 9.6 | 4.9 |
| chladni | 3.07-8.57 | -15.3 | -25.8 | -31.7 | -25.0 | 9.6 | 8.8 | 4.6 |
| star | 8.57-11.27 | -14.9 | -25.4 | -29.5 | -24.0 | 9.1 | 9.7 | 6.1 |
| higher | 11.27-14.13 | -14.4 | -24.9 | -28.8 | -23.5 | 9.1 | 8.6 | 6.3 |
| savants | 14.13-17.40 | -15.4 | -25.4 | -28.4 | -24.2 | 8.8 | 7.7 | 5.9 |
| enters | 17.40-19.73 | -14.5 | -25.0 | -31.7 | -24.6 | 10.0 | 11.3 | 7.1 |
| girl | 19.73-25.67 | -15.1 | -25.6 | -29.7 | -24.5 | 9.4 | 11.2 | 4.1 |
| quilts | 25.67-28.87 | -14.8 | -25.3 | -32.6 | -24.6 | 9.8 | 8.8 | 5.5 |
| leblanc | 28.87-35.10 | -14.5 | -24.5 | -31.8 | -24.0 | 9.5 | 9.6 | 2.4 |
| wrong | 35.10-38.63 | -14.0 | -24.5 | -28.3 | -23.0 | 9.0 | 9.2 | 3.9 |
| alone | 38.63-42.27 | -14.7 | -25.7 | -33.4 | -25.2 | 10.5 | 9.6 | 7.3 |
| rope | 42.27-46.40 | -15.0 | -25.5 | -28.9 | -24.1 | 9.1 | 9.6 | 5.4 |
| plate | 46.40-52.93 | -14.6 | -25.6 | -28.3 | -24.0 | 9.4 | 8.1 | 4.3 |
| won | 52.93-55.23 | -14.9 | -24.8 | -30.3 | -24.1 | 9.3 | 14.6 | 1.1 |
| tower | 55.23-59.37 | -15.1 | -25.1 | -27.7 | -23.4 | 8.3 | 8.4 | 3.4 |
| list | 59.37-63.00 | -15.2 | -25.7 | -32.9 | -25.2 | 10.1 | 9.9 | 5.6 |
| ending | 63.00-68.00 | -14.7 | -24.7 | -28.9 | -23.5 | 8.8 | 8.7 | 5.2 |

## Music map (original gavotte, A minor to C major, 4/4, 120 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, chladni -10.5, star -10.5, higher -10.5, savants -10.0, enters -10.5, girl -10.5, quilts -10.5, leblanc -10.0, wrong -10.5, alone -11.0, rope -10.5, plate -11.0, won -10.0, tower -10.0, list -10.5, ending -10.0. Applied section gains (dB): hook -7.9, chladni -8.7, star -8.5, higher -7.7, savants -9.2, enters -6.9, girl -8.1, quilts -8.1, leblanc -6.4, wrong -7.4, alone -8.5, rope -11.2, plate -9.9, won -10.6, tower -8.8, list -8.6, ending -9.5.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: two knocks for the emperor, a bright chord for the prize, a run into C major as the sand makes a star |
| 3.12 | 94 | chladni: the gavotte on a fife, plucked strings once the sand is out |
| 8.61 | 258 | star: held breath under the singing plate, marching notes, the star in C major |
| 11.31 | 339 | higher: the same star a step up; the tuba has no idea why |
| 14.17 | 425 | savants: a pompous horn, a sour chord, a scamper |
| 17.44 | 523 | enters: the theme's two knocks alone, then a warm C major for her name |
| 19.77 | 593 | girl: her tune on a music box; one chord lower for each thing they take |
| 25.71 | 771 | quilts: tiptoe in the dark; her tune by candle light, in the major |
| 28.91 | 867 | leblanc: no entry; a sly tiptoe; her own theme in a deep false voice; found out |
| 35.14 | 1054 | wrong: busy scribbling, a slammed chord; the same again a semitone higher |
| 38.67 | 1160 | alone: relief in C; one plucked line in an empty room |
| 42.31 | 1269 | rope: a skipping tune, a climb, two voices when it splits, one still note |
| 46.44 | 1393 | plate: wide chords, grains of plucked notes that thin out, the star chord held still |
| 52.97 | 1589 | won: a drum roll and the biggest C major of the piece |
| 55.27 | 1658 | tower: a climb, a parade of names, a stop at the gap |
| 59.41 | 1782 | list: her theme again, lightly; the major when the list unrolls |
| 63.04 | 1891 | ending: three notes for three tries; a long walk down for the years; the two knocks get their answer |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.9 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_palace (bed, integrated) | ambience from shot 1 | -35 | -35.0 | -49.9 | +0.00 |
| 2 | 0.033 | 1.0 | drum | the emperor | -9 | -15.0 | -29.9 | +0.00 |
| 3 | 0.800 | 24.0 | coins | the prize | -8 | -14.0 | -28.9 | +0.00 |
| 4 | 1.933 | 58.0 | sing | the plate sings | -12 | -18.0 | -32.9 | +0.00 |
| 5 | 2.000 | 60.0 | sand | sand on metal | -9 | -15.0 | -29.9 | +0.00 |
| 6 | 2.700 | 81.0 | star | a star | -11 | -17.0 | -31.9 | +0.00 |
| 7 | 3.067 | 92.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.9 | +0.00 |
| 8 | 4.700 | 141.0 | tada | ta-da | -9 | -15.0 | -29.9 | +0.00 |
| 9 | 5.100 | 153.0 | sand | sand on metal | -8 | -14.0 | -28.9 | +0.00 |
| 10 | 6.200 | 186.0 | tink | metal | -9 | -15.0 | -29.9 | +0.00 |
| 11 | 6.833 | 205.0 | bow | the bow | -14 | -20.0 | -34.9 | +0.00 |
| 12 | 7.300 | 219.0 | bow | the bow | -13 | -19.0 | -33.9 | +0.00 |
| 13 | 7.767 | 233.0 | bow | the bow | -12 | -18.0 | -32.9 | +0.00 |
| 14 | 8.800 | 264.0 | sing | the plate sings | -9 | -15.0 | -29.9 | +0.00 |
| 15 | 9.633 | 289.0 | sand | sand on metal | -10 | -16.0 | -30.9 | +0.00 |
| 16 | 10.633 | 319.0 | star | a star | -8 | -14.0 | -28.9 | +0.00 |
| 17 | 11.267 | 338.0 | sing | the plate sings | -9 | -15.0 | -29.9 | +0.00 |
| 18 | 11.567 | 347.0 | sand | sand on metal | -10 | -16.0 | -30.9 | +0.00 |
| 19 | 12.133 | 364.0 | star | a new star | -8 | -14.0 | -28.9 | +0.00 |
| 20 | 12.967 | 389.0 | huh | hm? | -9 | -15.0 | -29.9 | +0.00 |
| 21 | 13.233 | 397.0 | huh | hm? | -9 | -15.0 | -29.9 | +0.00 |
| 22 | 13.500 | 405.0 | huh | hm? | -9 | -15.0 | -29.9 | +0.00 |
| 23 | 15.467 | 464.0 | hm | hm | -15 | -21.0 | -35.9 | +0.00 |
| 24 | 15.633 | 469.0 | hm | hm | -15 | -21.0 | -35.9 | +0.00 |
| 25 | 15.800 | 474.0 | hm | hm | -15 | -21.0 | -35.9 | +0.00 |
| 26 | 16.300 | 489.0 | dash | off they go | -9 | -15.0 | -29.9 | +0.00 |
| 27 | 16.467 | 494.0 | dash | off they go | -9 | -15.0 | -29.9 | +0.00 |
| 28 | 16.500 | 495.0 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 29 | 16.613 | 498.4 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 30 | 16.633 | 499.0 | dash | off they go | -9 | -15.0 | -29.9 | +0.00 |
| 31 | 16.727 | 501.8 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 32 | 16.840 | 505.2 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 33 | 16.953 | 508.6 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 34 | 17.067 | 512.0 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 35 | 17.180 | 515.4 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 36 | 17.293 | 518.8 | step | running | -13 | -19.0 | -33.9 | +0.00 |
| 37 | 17.533 | 526.0 | step | one pair of shoes | -12 | -18.0 | -32.9 | +0.00 |
| 38 | 17.833 | 535.0 | step | one pair of shoes | -12 | -18.0 | -32.9 | +0.00 |
| 39 | 18.133 | 544.0 | step | one pair of shoes | -12 | -18.0 | -32.9 | +0.00 |
| 40 | 18.433 | 553.0 | step | one pair of shoes | -12 | -18.0 | -32.9 | +0.00 |
| 41 | 18.700 | 561.0 | sophie | Sophie Germain | -9 | -15.0 | -29.9 | +0.00 |
| 42 | 19.600 | 588.0 | amb_study (bed, integrated) | ambience from shot 8 | -36 | -36.0 | -50.9 | +0.00 |
| 43 | 19.733 | 592.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.9 | +0.00 |
| 44 | 19.867 | 596.0 | quill | writing | -17 | -23.0 | -37.9 | +0.00 |
| 45 | 20.100 | 603.0 | quill | writing | -17 | -23.0 | -37.9 | +0.00 |
| 46 | 20.333 | 610.0 | quill | writing | -17 | -23.0 | -37.9 | +0.00 |
| 47 | 20.567 | 617.0 | quill | writing | -17 | -23.0 | -37.9 | +0.00 |
| 48 | 20.633 | 619.0 | door | in they come | -10 | -16.0 | -30.9 | +0.00 |
| 49 | 21.700 | 651.0 | stop | stop | -8 | -14.0 | -28.9 | +0.00 |
| 50 | 23.400 | 702.0 | fwoomp | the fire dies | -12 | -18.0 | -32.9 | +0.00 |
| 51 | 23.400 | 702.0 | out | the fire | -8 | -14.0 | -28.9 | +0.00 |
| 52 | 24.300 | 729.0 | coat | the coat | -8 | -14.0 | -28.9 | +0.00 |
| 53 | 24.933 | 748.0 | puff | a candle | -9 | -15.0 | -29.9 | +0.00 |
| 54 | 25.000 | 750.0 | puff | a candle | -9 | -15.0 | -29.9 | +0.00 |
| 55 | 25.067 | 752.0 | puff | a candle | -9 | -15.0 | -29.9 | +0.00 |
| 56 | 26.133 | 784.0 | quilt | quilts | -9 | -15.0 | -29.9 | +0.00 |
| 57 | 27.000 | 810.0 | match | a match | -9 | -15.0 | -29.9 | +0.00 |
| 58 | 27.033 | 811.0 | fwoomp | it catches | -14 | -20.0 | -34.9 | +0.00 |
| 59 | 28.233 | 847.0 | anyway | anyway | -10 | -16.0 | -30.9 | +0.00 |
| 60 | 28.733 | 862.0 | amb_uni (bed, integrated) | ambience from shot 11 | -31 | -31.0 | -45.9 | +0.00 |
| 61 | 28.867 | 866.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.9 | +0.00 |
| 62 | 29.733 | 892.0 | no | no | -7 | -13.0 | -27.9 | +0.00 |
| 63 | 30.967 | 929.0 | letter | a letter | -10 | -16.0 | -30.9 | +0.00 |
| 64 | 32.000 | 960.0 | stache | a moustache | -7 | -13.0 | -27.9 | +0.00 |
| 65 | 32.433 | 973.0 | blanc | Le Blanc | -11 | -17.0 | -31.9 | +0.00 |
| 66 | 32.900 | 987.0 | amb_office (bed, integrated) | ambience from shot 13 | -35 | -35.0 | -49.9 | +0.00 |
| 67 | 33.367 | 1001.0 | good | so good | -10 | -16.0 | -30.9 | +0.00 |
| 68 | 34.533 | 1036.0 | gasp | oh | -9 | -15.0 | -29.9 | +0.00 |
| 69 | 34.967 | 1049.0 | amb_study2 (bed, integrated) | ambience from shot 14 | -36 | -36.0 | -50.9 | +0.00 |
| 70 | 35.100 | 1053.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.9 | +0.00 |
| 71 | 35.267 | 1058.0 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 72 | 35.420 | 1062.6 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 73 | 35.573 | 1067.2 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 74 | 35.727 | 1071.8 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 75 | 35.880 | 1076.4 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 76 | 36.033 | 1081.0 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 77 | 36.187 | 1085.6 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 78 | 36.340 | 1090.2 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 79 | 36.493 | 1094.8 | page | a page | -13 | -19.0 | -33.9 | +0.00 |
| 80 | 36.767 | 1103.0 | wrong | wrong | -5 | -11.0 | -25.9 | +0.00 |
| 81 | 37.367 | 1121.0 | stack | more pages | -11 | -17.0 | -31.9 | +0.00 |
| 82 | 37.500 | 1125.0 | stack | more pages | -11 | -17.0 | -31.9 | +0.00 |
| 83 | 37.633 | 1129.0 | stack | more pages | -11 | -17.0 | -31.9 | +0.00 |
| 84 | 37.767 | 1133.0 | stack | more pages | -11 | -17.0 | -31.9 | +0.00 |
| 85 | 37.900 | 1137.0 | stack | more pages | -11 | -17.0 | -31.9 | +0.00 |
| 86 | 38.100 | 1143.0 | wrong | wrong | -5 | -11.0 | -25.9 | +0.00 |
| 87 | 38.500 | 1155.0 | amb_exam (bed, integrated) | ambience from shot 16 | -35 | -35.0 | -49.9 | +0.00 |
| 88 | 38.633 | 1159.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.9 | +0.00 |
| 89 | 39.467 | 1184.0 | phew | phew | -11 | -17.0 | -31.9 | +0.00 |
| 90 | 39.667 | 1190.0 | gleam | the prize | -11 | -17.0 | -31.9 | +0.00 |
| 91 | 41.367 | 1241.0 | cricket | nobody | -15 | -21.0 | -35.9 | +0.00 |
| 92 | 41.633 | 1249.0 | creak | an empty chair | -12 | -18.0 | -32.9 | +0.00 |
| 93 | 41.767 | 1253.0 | cricket | nobody | -15 | -21.0 | -35.9 | +0.00 |
| 94 | 42.133 | 1264.0 | amb_yard (bed, integrated) | ambience from shot 18 | -31 | -31.0 | -45.9 | +0.00 |
| 95 | 42.167 | 1265.0 | cricket | nobody | -15 | -21.0 | -35.9 | +0.00 |
| 96 | 42.267 | 1268.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.9 | +0.00 |
| 97 | 42.367 | 1271.0 | rope | the rope turns | -12 | -18.0 | -32.9 | +0.00 |
| 98 | 42.587 | 1277.6 | rope | the rope turns | -12 | -18.0 | -32.9 | +0.00 |
| 99 | 42.807 | 1284.2 | rope | the rope turns | -12 | -18.0 | -32.9 | +0.00 |
| 100 | 43.027 | 1290.8 | rope | the rope turns | -12 | -18.0 | -32.9 | +0.00 |
| 101 | 43.247 | 1297.4 | rope | the rope turns | -12 | -18.0 | -32.9 | +0.00 |
| 102 | 43.300 | 1299.0 | rope | faster | -12 | -18.0 | -32.9 | +0.00 |
| 103 | 43.440 | 1303.2 | rope | faster | -12 | -18.0 | -32.9 | +0.00 |
| 104 | 43.580 | 1307.4 | rope | faster | -12 | -18.0 | -32.9 | +0.00 |
| 105 | 43.720 | 1311.6 | rope | faster | -12 | -18.0 | -32.9 | +0.00 |
| 106 | 43.860 | 1315.8 | rope | faster | -12 | -18.0 | -32.9 | +0.00 |
| 107 | 44.000 | 1320.0 | rope | faster | -12 | -18.0 | -32.9 | +0.00 |
| 108 | 44.133 | 1324.0 | split | two | -6 | -12.0 | -26.9 | +0.00 |
| 109 | 44.140 | 1324.2 | rope | faster | -12 | -18.0 | -32.9 | +0.00 |
| 110 | 45.333 | 1360.0 | still | a still spot | -9 | -15.0 | -29.9 | +0.00 |
| 111 | 46.267 | 1388.0 | amb_garden (bed, integrated) | ambience from shot 19 | -32 | -32.0 | -46.9 | +0.00 |
| 112 | 46.467 | 1394.0 | sing | the plate sings | -10 | -16.0 | -30.9 | +0.00 |
| 113 | 46.667 | 1400.0 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 114 | 46.887 | 1406.6 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 115 | 47.107 | 1413.2 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 116 | 47.200 | 1416.0 | gong | every direction | -8 | -14.0 | -28.9 | +0.00 |
| 117 | 47.327 | 1419.8 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 118 | 47.547 | 1426.4 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 119 | 47.767 | 1433.0 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 120 | 47.987 | 1439.6 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 121 | 48.207 | 1446.2 | thrum | the metal jumps | -14 | -20.0 | -34.9 | +0.00 |
| 122 | 48.433 | 1453.0 | sand | sand on metal | -6 | -12.0 | -26.9 | +0.00 |
| 123 | 48.467 | 1454.0 | sing | the plate sings | -13 | -19.0 | -33.9 | +0.00 |
| 124 | 48.533 | 1456.0 | kick | kicked | -8 | -14.0 | -28.9 | +0.00 |
| 125 | 49.300 | 1479.0 | jump | jump | -8 | -14.0 | -28.9 | +0.00 |
| 126 | 50.567 | 1517.0 | rest | nothing moves | -11 | -17.0 | -31.9 | +0.00 |
| 127 | 52.000 | 1560.0 | map | a map | -9 | -15.0 | -29.9 | +0.00 |
| 128 | 52.800 | 1584.0 | amb_study3 (bed, integrated) | ambience from shot 22 | -36 | -36.0 | -50.9 | +0.00 |
| 129 | 52.933 | 1588.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.9 | +0.00 |
| 130 | 54.200 | 1626.0 | tick | right | -8 | -14.0 | -28.9 | +0.00 |
| 131 | 54.733 | 1642.0 | won | she won | -11 | -17.0 | -31.9 | +0.00 |
| 132 | 54.767 | 1643.0 | medal | a medal | -8 | -14.0 | -28.9 | +0.00 |
| 133 | 55.100 | 1653.0 | amb_paris (bed, integrated) | ambience from shot 23 | -31 | -31.0 | -45.9 | +0.00 |
| 134 | 55.233 | 1657.0 | whoosh_xfade | crossfade into shot 23 | -19 | -25.0 | -39.9 | +0.00 |
| 135 | 55.467 | 1664.0 | rivet | riveting | -10 | -16.0 | -30.9 | +0.00 |
| 136 | 55.700 | 1671.0 | rivet | riveting | -10 | -16.0 | -30.9 | +0.00 |
| 137 | 55.933 | 1678.0 | rivet | riveting | -10 | -16.0 | -30.9 | +0.00 |
| 138 | 56.167 | 1685.0 | rivet | riveting | -10 | -16.0 | -30.9 | +0.00 |
| 139 | 56.400 | 1692.0 | rivet | riveting | -10 | -16.0 | -30.9 | +0.00 |
| 140 | 56.700 | 1701.0 | amb_tower (bed, integrated) | ambience from shot 24 | -32 | -32.0 | -46.9 | +0.00 |
| 141 | 56.933 | 1708.0 | name | name after name | -9 | -15.0 | -29.9 | +0.00 |
| 142 | 57.100 | 1713.0 | name | name after name | -9 | -15.0 | -29.9 | +0.00 |
| 143 | 57.267 | 1718.0 | name | name after name | -9 | -15.0 | -29.9 | +0.00 |
| 144 | 57.433 | 1723.0 | name | name after name | -9 | -15.0 | -29.9 | +0.00 |
| 145 | 57.600 | 1728.0 | name | name after name | -9 | -15.0 | -29.9 | +0.00 |
| 146 | 57.767 | 1733.0 | name | name after name | -9 | -15.0 | -29.9 | +0.00 |
| 147 | 58.533 | 1756.0 | gap | a gap | -12 | -18.0 | -32.9 | +0.00 |
| 148 | 58.833 | 1765.0 | huh | hm? | -8 | -14.0 | -28.9 | +0.00 |
| 149 | 59.233 | 1777.0 | amb_paris2 (bed, integrated) | ambience from shot 25 | -32 | -32.0 | -46.9 | +0.00 |
| 150 | 59.367 | 1781.0 | whoosh_xfade | crossfade into shot 25 | -19 | -25.0 | -39.9 | +0.00 |
| 151 | 60.733 | 1822.0 | unroll | the list unrolls | -9 | -15.0 | -29.9 | +0.00 |
| 152 | 61.167 | 1835.0 | flap | flap | -10 | -16.0 | -30.9 | +0.00 |
| 153 | 62.667 | 1880.0 | found | there she is | -8 | -14.0 | -28.9 | +0.00 |
| 154 | 62.867 | 1886.0 | amb_study4 (bed, integrated) | ambience from shot 26 | -36 | -36.0 | -50.9 | +0.00 |
| 155 | 63.000 | 1890.0 | whoosh_xfade | crossfade into shot 26 | -19 | -25.0 | -39.9 | +0.00 |
| 156 | 63.167 | 1895.0 | sheet | one, two, three | -8 | -14.0 | -28.9 | +0.00 |
| 157 | 63.367 | 1901.0 | sheet | one, two, three | -8 | -14.0 | -28.9 | +0.00 |
| 158 | 63.567 | 1907.0 | sheet | one, two, three | -8 | -14.0 | -28.9 | +0.00 |
| 159 | 64.167 | 1925.0 | amb_evening (bed, integrated) | ambience from shot 27 | -32 | -32.0 | -46.9 | +0.00 |
| 160 | 64.300 | 1929.0 | whoosh_xfade | crossfade into shot 27 | -19 | -25.0 | -39.9 | +0.00 |
| 161 | 64.767 | 1943.0 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 162 | 64.950 | 1948.5 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 163 | 65.133 | 1954.0 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 164 | 65.317 | 1959.5 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 165 | 65.500 | 1965.0 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 166 | 65.683 | 1970.5 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 167 | 65.867 | 1976.0 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 168 | 65.900 | 1977.0 | boing | the beard arrives | -7 | -13.0 | -27.9 | +0.00 |
| 169 | 66.050 | 1981.5 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
| 170 | 66.167 | 1985.0 | cheer | at last | -14 | -20.0 | -34.9 | +0.00 |
| 171 | 66.233 | 1987.0 | tick | years | -11 | -17.0 | -31.9 | +0.00 |
