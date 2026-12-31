# blondin - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/blondin/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,059,200 samples = 63.733 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.8 LU, max momentary -10.7 LUFS, max short-term -13.6 LUFS
- Stems: voice -14.7 LUFS, music -25.1 LUFS, sfx -36.4 LUFS (voice gain +6.05 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.80 dB, active (>0.1 dB) on 20.64 % of samples, >0.5 dB on 9.63 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.8 LU
    Threshold: -35.0 LUFS
    LRA low:   -16.0 LUFS
    LRA high:  -14.1 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook | 0.00-3.73 | -15.3 | -25.3 | -35.7 | -25.0 | 9.6 | 9.2 | 6.1 |
| arrive | 3.73-8.50 | -15.1 | -25.6 | -39.2 | -25.4 | 10.3 | 10.1 | 7.4 |
| idea | 8.50-11.73 | -14.9 | -25.4 | -39.7 | -25.2 | 10.3 | 9.2 | 4.0 |
| rope | 11.73-18.00 | -14.3 | -24.3 | -36.4 | -24.0 | 9.7 | 7.7 | 3.7 |
| crowd | 18.00-19.67 | -14.7 | -24.6 | -38.2 | -24.4 | 9.8 | 10.5 | 4.7 |
| bottle | 19.67-25.40 | -14.6 | -25.0 | -35.5 | -24.7 | 10.1 | 9.4 | 4.7 |
| easy | 25.40-26.97 | -12.7 | -23.3 | -39.3 | -23.2 | 10.4 | 8.7 | 2.7 |
| tricks | 26.97-30.23 | -13.6 | -24.1 | -35.7 | -23.8 | 10.2 | 9.9 | 4.9 |
| stove | 30.23-33.07 | -14.3 | -24.3 | -32.8 | -23.8 | 9.5 | 8.5 | 4.5 |
| heap | 33.07-34.67 | -14.1 | -24.7 | -37.1 | -24.4 | 10.3 | 9.4 | 6.2 |
| harry | 34.67-38.80 | -14.9 | -25.4 | -36.3 | -25.1 | 10.1 | 10.1 | 6.7 |
| wobble | 38.80-41.53 | -14.4 | -25.4 | -32.1 | -24.7 | 10.3 | 10.6 | 8.6 |
| secret | 41.53-43.00 | -14.4 | -25.4 | -35.1 | -25.0 | 10.6 | 9.8 | 7.8 |
| why | 43.00-49.90 | -15.0 | -26.5 | -37.2 | -26.2 | 11.2 | 11.7 | 6.5 |
| fix | 49.90-53.27 | -14.5 | -25.5 | -38.3 | -25.4 | 10.8 | 11.1 | 5.3 |
| again | 53.27-57.37 | -14.6 | -24.6 | -38.5 | -24.4 | 9.8 | 9.7 | 4.9 |
| break | 57.37-61.40 | -13.9 | -24.4 | -36.5 | -24.1 | 10.2 | 10.8 | 4.6 |
| ending | 61.40-63.73 | -13.5 | -23.5 | -36.7 | -23.2 | 9.8 | 11.2 | 5.4 |

## Music map (original floating waltz, D major, 3/4, 152 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, arrive -10.5, idea -10.5, rope -10.0, crowd -10.0, bottle -10.5, easy -10.5, tricks -10.5, stove -10.0, heap -10.5, harry -10.5, wobble -11.0, secret -11.0, why -11.5, fix -11.0, again -10.0, break -10.5, ending -10.0. Applied section gains (dB): hook -10.2, arrive -10.2, idea -8.2, rope -9.0, crowd -9.5, bottle -8.5, easy -4.0, tricks -6.2, stove -9.7, heap -6.7, harry -9.7, wobble -7.0, secret -8.9, why -6.9, fix -9.4, again -11.1, break -6.0, ending -7.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the galop on fife, a chord on 'tightrope', then dizzy pads and glock as the camera opens |
| 3.78 | 114 | arrive: vibes over plucks; a wide chord and a cymbal for the falls |
| 8.54 | 256 | idea: soft horn for the view, the galop tune on glock when he has his idea |
| 11.77 | 353 | rope: a snare pull, the band when it goes tight, a falling tuba for the height; plucks and a small chord for the pole |
| 18.04 | 541 | crowd: the full band, then a held snare as they watch |
| 19.71 | 591 | bottle: vibes, plucks that walk down the line and back up, a chord on 'bottle'; the galop when he strolls on |
| 25.44 | 763 | easy: a bar of galop, then a yawning horn on 'too easy' |
| 27.01 | 810 | tricks: tiptoe plucks, a minor chord on 'blindfolded', the galop on plucks behind the wheelbarrow |
| 30.27 | 908 | stove: heavy tuba steps, a drum on 'stove', a scale climbing from the fire to a big chord on 'omelette' |
| 33.11 | 993 | heap: plucks that stop on 'carry' with a sly chord |
| 34.71 | 1041 | harry: a crooked chord on 'manager'; a careful galop on soft horn |
| 38.84 | 1165 | wobble: nervous plucks, silence, two sliding chords on the two wobbles |
| 41.57 | 1247 | secret: two open pads, glock on 'secret', a chord on 'pole' |
| 43.04 | 1291 | why: quick plucks and a tumble for the pencil, slow ones for the broom; fast figures for the near weights, a low slow horn for the far ones |
| 49.94 | 1498 | fix: vibes galop, a slow leaning chord that comes back to F on 'fix' |
| 53.31 | 1599 | again: the whole band; a warm chord on 'House' |
| 57.41 | 1722 | breakfast: vibes, glock walking down with the pan, plucks; one flat tuba note on 'tipped' |
| 61.44 | 1843 | ending: vibes, a breath held on 'never', then the tidy oom-pah button after 'did' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_hook (bed, integrated) | ambience from shot 1 | -28 | -28.0 | -42.7 | +0.00 |
| 2 | 0.000 | 0.0 | sizzle | the omelette in the pan | -16 | -22.0 | -36.7 | +0.00 |
| 3 | 0.200 | 6.0 | flip | up it goes | -18 | -24.0 | -38.7 | +0.00 |
| 4 | 1.100 | 33.0 | plop | back in the pan | -13 | -19.0 | -33.7 | +0.00 |
| 5 | 1.433 | 43.0 | boing | it is a rope | -11 | -17.0 | -31.7 | +0.00 |
| 6 | 2.333 | 70.0 | gull | a startled gull | -18 | -24.0 | -38.7 | +0.00 |
| 7 | 3.600 | 108.0 | amb_rim (bed, integrated) | ambience from shot 2 | -31 | -31.0 | -45.7 | +0.00 |
| 8 | 3.733 | 112.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 9 | 3.800 | 114.0 | steps | he arrives | -21 | -27.0 | -41.7 | +0.00 |
| 10 | 4.100 | 123.0 | steps | he arrives | -21 | -27.0 | -41.7 | +0.00 |
| 11 | 4.400 | 132.0 | steps | he arrives | -21 | -27.0 | -41.7 | +0.00 |
| 12 | 4.700 | 141.0 | steps | he arrives | -21 | -27.0 | -41.7 | +0.00 |
| 13 | 5.000 | 150.0 | steps | he arrives | -21 | -27.0 | -41.7 | +0.00 |
| 14 | 5.300 | 159.0 | steps | he arrives | -21 | -27.0 | -41.7 | +0.00 |
| 15 | 6.300 | 189.0 | chime | here he is | -19 | -25.0 | -39.7 | +0.00 |
| 16 | 7.567 | 227.0 | roar | the falls | -14 | -20.0 | -34.7 | +0.00 |
| 17 | 9.067 | 272.0 | ooh | people admire the view | -20 | -26.0 | -40.7 | +0.00 |
| 18 | 10.567 | 317.0 | pop | a thought | -17 | -23.0 | -37.7 | +0.00 |
| 19 | 10.900 | 327.0 | chime2 | his idea | -17 | -23.0 | -37.7 | +0.00 |
| 20 | 11.600 | 348.0 | amb_gorge (bed, integrated) | ambience from shot 4 | -29 | -29.0 | -43.7 | +0.00 |
| 21 | 11.733 | 352.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.7 | +0.00 |
| 22 | 11.867 | 356.0 | heave | heave | -15 | -21.0 | -35.7 | +0.00 |
| 23 | 12.767 | 383.0 | taut | the rope snaps tight | -9 | -15.0 | -29.7 | +0.00 |
| 24 | 14.200 | 426.0 | sweep | the whole length | -18 | -24.0 | -38.7 | +0.00 |
| 25 | 15.100 | 453.0 | drop | a long way down | -17 | -23.0 | -37.7 | +0.00 |
| 26 | 15.900 | 477.0 | toot | the tour boat | -19 | -25.0 | -39.7 | +0.00 |
| 27 | 17.600 | 528.0 | pole | just a pole | -13 | -19.0 | -33.7 | +0.00 |
| 28 | 17.867 | 536.0 | amb_crowd (bed, integrated) | ambience from shot 6 | -28 | -28.0 | -42.7 | +0.00 |
| 29 | 17.933 | 538.0 | crowd | thousands of people | -18 | -24.0 | -38.7 | +0.00 |
| 30 | 19.033 | 571.0 | gasp | they hold their breath | -17 | -23.0 | -37.7 | +0.00 |
| 31 | 19.533 | 586.0 | amb_rope (bed, integrated) | ambience from shot 7 | -29 | -29.0 | -43.7 | +0.00 |
| 32 | 20.433 | 613.0 | sit | down he sits | -11 | -17.0 | -31.7 | +0.00 |
| 33 | 21.367 | 641.0 | line | the line runs out | -18 | -24.0 | -38.7 | +0.00 |
| 34 | 22.533 | 676.0 | toot | the boat answers | -18 | -24.0 | -38.7 | +0.00 |
| 35 | 22.733 | 682.0 | pull | hand over hand | -19 | -25.0 | -39.7 | +0.00 |
| 36 | 22.933 | 688.0 | pull | hand over hand | -19 | -25.0 | -39.7 | +0.00 |
| 37 | 23.133 | 694.0 | pull | hand over hand | -19 | -25.0 | -39.7 | +0.00 |
| 38 | 23.333 | 700.0 | bottle | a bottle | -11 | -17.0 | -31.7 | +0.00 |
| 39 | 23.333 | 700.0 | pull | hand over hand | -19 | -25.0 | -39.7 | +0.00 |
| 40 | 24.067 | 722.0 | gulp | glug glug | -13 | -19.0 | -33.7 | +0.00 |
| 41 | 24.533 | 736.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.7 | +0.00 |
| 42 | 24.667 | 740.0 | ropestep | strolling on | -19 | -25.0 | -39.7 | +0.00 |
| 43 | 24.900 | 747.0 | ropestep | strolling on | -19 | -25.0 | -39.7 | +0.00 |
| 44 | 25.133 | 754.0 | ropestep | strolling on | -19 | -25.0 | -39.7 | +0.00 |
| 45 | 25.267 | 758.0 | amb_rim2 (bed, integrated) | ambience from shot 9 | -31 | -31.0 | -45.7 | +0.00 |
| 46 | 25.400 | 762.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.7 | +0.00 |
| 47 | 25.467 | 764.0 | cheer | the crowd loves it | -18 | -24.0 | -38.7 | +0.00 |
| 48 | 26.233 | 787.0 | sigh | too easy | -20 | -26.0 | -40.7 | +0.00 |
| 49 | 26.833 | 805.0 | amb_dusk (bed, integrated) | ambience from shot 10 | -30 | -30.0 | -44.7 | +0.00 |
| 50 | 26.967 | 809.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.7 | +0.00 |
| 51 | 27.900 | 837.0 | wrap | a blindfold | -13 | -19.0 | -33.7 | +0.00 |
| 52 | 28.100 | 843.0 | gull2 | the gull cannot believe it | -16 | -22.0 | -36.7 | +0.00 |
| 53 | 28.767 | 863.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.7 | +0.00 |
| 54 | 28.867 | 866.0 | wheel | the squeaky wheel | -16 | -22.0 | -36.7 | +0.00 |
| 55 | 29.533 | 886.0 | bonk | a wheelbarrow | -13 | -19.0 | -33.7 | +0.00 |
| 56 | 30.900 | 927.0 | clank | a stove on his back | -9 | -15.0 | -29.7 | +0.00 |
| 57 | 31.567 | 947.0 | match | a match | -17 | -23.0 | -37.7 | +0.00 |
| 58 | 31.700 | 951.0 | fire | the fire catches | -11 | -17.0 | -31.7 | +0.00 |
| 59 | 32.300 | 969.0 | sizzle2 | the omelette | -15 | -21.0 | -35.7 | +0.00 |
| 60 | 32.400 | 972.0 | flip2 | flip | -18 | -24.0 | -38.7 | +0.00 |
| 61 | 32.600 | 978.0 | chime3 | perfect | -15 | -21.0 | -35.7 | +0.00 |
| 62 | 32.933 | 988.0 | amb_rim3 (bed, integrated) | ambience from shot 13 | -31 | -31.0 | -45.7 | +0.00 |
| 63 | 33.067 | 992.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.7 | +0.00 |
| 64 | 33.733 | 1012.0 | hmm | nothing left | -19 | -25.0 | -39.7 | +0.00 |
| 65 | 34.133 | 1024.0 | idea | a look at Harry | -15 | -21.0 | -35.7 | +0.00 |
| 66 | 34.533 | 1036.0 | amb_rope2 (bed, integrated) | ambience from shot 14 | -29 | -29.0 | -43.7 | +0.00 |
| 67 | 35.267 | 1058.0 | yelp | his manager | -8 | -14.0 | -28.7 | +0.00 |
| 68 | 36.267 | 1088.0 | creak | careful steps | -18 | -24.0 | -38.7 | +0.00 |
| 69 | 37.333 | 1120.0 | creak | careful steps | -18 | -24.0 | -38.7 | +0.00 |
| 70 | 38.200 | 1146.0 | creak | careful steps | -18 | -24.0 | -38.7 | +0.00 |
| 71 | 38.800 | 1164.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.7 | +0.00 |
| 72 | 39.667 | 1190.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.7 | +0.00 |
| 73 | 40.033 | 1201.0 | wobble | wobble | -9 | -15.0 | -29.7 | +0.00 |
| 74 | 40.100 | 1203.0 | whoa | whoa | -15 | -21.0 | -35.7 | +0.00 |
| 75 | 40.800 | 1224.0 | wobble | wobble | -9 | -15.0 | -29.7 | +0.00 |
| 76 | 40.867 | 1226.0 | whoa | whoa | -15 | -21.0 | -35.7 | +0.00 |
| 77 | 41.967 | 1259.0 | gleam | the secret | -16 | -22.0 | -36.7 | +0.00 |
| 78 | 42.567 | 1277.0 | pole | the pole | -13 | -19.0 | -33.7 | +0.00 |
| 79 | 42.867 | 1286.0 | amb_park (bed, integrated) | ambience from shot 18 | -34 | -34.0 | -48.7 | +0.00 |
| 80 | 43.000 | 1290.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.7 | +0.00 |
| 81 | 43.400 | 1302.0 | tick | a pencil on a finger | -16 | -22.0 | -36.7 | +0.00 |
| 82 | 44.400 | 1332.0 | fall | over it goes | -17 | -23.0 | -37.7 | +0.00 |
| 83 | 44.867 | 1346.0 | clatter | on the stones | -14 | -20.0 | -34.7 | +0.00 |
| 84 | 45.700 | 1371.0 | broom | a broom | -15 | -21.0 | -35.7 | +0.00 |
| 85 | 46.000 | 1380.0 | sway | it tips slowly | -18 | -24.0 | -38.7 | +0.00 |
| 86 | 47.167 | 1415.0 | catch | caught | -15 | -21.0 | -35.7 | +0.00 |
| 87 | 47.667 | 1430.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.7 | +0.00 |
| 88 | 47.900 | 1437.0 | spin | near weights whirl | -16 | -22.0 | -36.7 | +0.00 |
| 89 | 49.000 | 1470.0 | slow | far weights creep | -16 | -22.0 | -36.7 | +0.00 |
| 90 | 49.767 | 1493.0 | amb_rope3 (bed, integrated) | ambience from shot 20 | -30 | -30.0 | -44.7 | +0.00 |
| 91 | 49.900 | 1497.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.7 | +0.00 |
| 92 | 50.433 | 1513.0 | pole | the long pole | -16 | -22.0 | -36.7 | +0.00 |
| 93 | 51.333 | 1540.0 | wobble | a slow wobble | -13 | -19.0 | -33.7 | +0.00 |
| 94 | 52.800 | 1584.0 | fix | fixed | -16 | -22.0 | -36.7 | +0.00 |
| 95 | 53.267 | 1598.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.7 | +0.00 |
| 96 | 54.067 | 1622.0 | cheer | again | -18 | -24.0 | -38.7 | +0.00 |
| 97 | 54.467 | 1634.0 | cheer | and again | -16 | -22.0 | -36.7 | +0.00 |
| 98 | 55.733 | 1672.0 | amb_street (bed, integrated) | ambience from shot 22 | -32 | -32.0 | -46.7 | +0.00 |
| 99 | 55.867 | 1676.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.7 | +0.00 |
| 100 | 56.567 | 1697.0 | gleam | Niagara House | -14 | -20.0 | -34.7 | +0.00 |
| 101 | 57.233 | 1717.0 | amb_rope4 (bed, integrated) | ambience from shot 23 | -30 | -30.0 | -44.7 | +0.00 |
| 102 | 57.367 | 1721.0 | whoosh_xfade | crossfade into shot 23 | -19 | -25.0 | -39.7 | +0.00 |
| 103 | 57.433 | 1723.0 | sizzle3 | breakfast | -18 | -24.0 | -38.7 | +0.00 |
| 104 | 58.233 | 1747.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.7 | +0.00 |
| 105 | 58.267 | 1748.0 | line2 | down it goes | -18 | -24.0 | -38.7 | +0.00 |
| 106 | 59.667 | 1790.0 | bell | breakfast is served | -14 | -20.0 | -34.7 | +0.00 |
| 107 | 59.933 | 1798.0 | amb_boat (bed, integrated) | ambience from shot 24 | -29 | -29.0 | -43.7 | +0.00 |
| 108 | 60.067 | 1802.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.7 | +0.00 |
| 109 | 60.100 | 1803.0 | munch | munching | -17 | -23.0 | -37.7 | +0.00 |
| 110 | 60.933 | 1828.0 | oops | nobody tipped | -14 | -20.0 | -34.7 | +0.00 |
| 111 | 61.267 | 1838.0 | amb_end (bed, integrated) | ambience from shot 25 | -29 | -29.0 | -43.7 | +0.00 |
| 112 | 61.400 | 1842.0 | whoosh_xfade | crossfade into shot 25 | -19 | -25.0 | -39.7 | +0.00 |
| 113 | 62.067 | 1862.0 | wobble | one last wobble | -13 | -19.0 | -33.7 | +0.00 |
| 114 | 62.533 | 1876.0 | cheer | he never did | -15 | -21.0 | -35.7 | +0.00 |
