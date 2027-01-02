# catseye - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/catseye/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,283,200 samples = 68.400 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -9.7 LUFS, max short-term -13.5 LUFS
- Stems: voice -14.9 LUFS, music -25.2 LUFS, sfx -31.0 LUFS (voice gain +5.88 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 4.88 dB, active (>0.1 dB) on 18.34 % of samples, >0.5 dB on 8.22 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.6 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook | 0.00-2.27 | -14.3 | -24.3 | -29.7 | -23.1 | 8.8 | 8.7 | 5.9 |
| road | 2.27-11.83 | -14.9 | -24.9 | -34.5 | -24.5 | 9.6 | 9.5 | 5.8 |
| rails | 11.83-15.27 | -14.8 | -25.3 | -31.3 | -24.4 | 9.5 | 8.8 | 4.1 |
| eyes | 15.27-20.57 | -14.8 | -25.3 | -31.8 | -24.6 | 9.8 | 11.2 | 3.7 |
| shop | 20.57-24.83 | -14.8 | -24.8 | -30.7 | -23.8 | 9.0 | 8.1 | 5.5 |
| test | 24.83-30.70 | -13.7 | -24.2 | -31.4 | -23.4 | 9.7 | 10.0 | 4.2 |
| mud | 30.70-38.27 | -15.2 | -25.7 | -30.2 | -24.6 | 9.4 | 9.0 | 4.4 |
| mirror | 38.27-40.50 | -14.7 | -25.7 | -32.6 | -25.0 | 10.3 | 10.0 | 5.3 |
| ball | 40.50-44.27 | -14.4 | -25.4 | -27.6 | -24.2 | 9.9 | 8.8 | 4.7 |
| bead | 44.27-47.67 | -14.6 | -25.6 | -32.9 | -24.8 | 10.2 | 10.7 | 7.2 |
| stall | 47.67-49.23 | -15.0 | -25.5 | -30.4 | -24.1 | 9.1 | 8.1 | 7.1 |
| war | 49.23-52.30 | -14.7 | -25.2 | -26.4 | -22.9 | 8.2 | 7.8 | 2.3 |
| boom | 52.30-54.40 | -15.0 | -25.0 | -30.3 | -23.9 | 8.9 | 8.3 | 5.9 |
| rich | 54.40-58.87 | -15.2 | -25.2 | -29.1 | -23.9 | 8.7 | 8.7 | 2.6 |
| nothing | 58.87-59.87 | -13.3 | -24.4 | -30.6 | -23.4 | 10.2 | 9.8 | 3.7 |
| joke | 59.87-65.07 | -15.1 | -25.6 | -34.1 | -25.3 | 10.2 | 10.7 | 6.2 |
| ending | 65.07-68.40 | -14.9 | -24.9 | -29.9 | -23.7 | 8.8 | 9.7 | 4.4 |

## Music map (original cat walk, E minor to G major, 4/4, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, road -10.0, rails -10.5, eyes -10.5, shop -10.0, test -10.5, mud -10.5, mirror -11.0, ball -11.0, bead -11.0, stall -10.5, war -10.5, boom -10.0, rich -10.0, nothing -11.0, joke -10.5, ending -10.0. Applied section gains (dB): hook -8.5, road -8.5, rails -6.2, eyes -8.7, shop -5.6, test -7.7, mud -9.2, mirror -6.4, ball -6.7, bead -10.0, stall -9.3, war -10.9, boom -8.3, rich -9.8, nothing -6.2, joke -8.0, ending -7.4.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: two plucks and a sour chord for the stare, then G major runs up the road with the studs |
| 2.32 | 70 | road: the cat walk theme for the drive, a slide at the drop, G major when the rails shine |
| 11.87 | 356 | rails: heavy steps for the workmen, tiptoeing when the light has gone |
| 15.31 | 459 | eyes: a held breath, a hard chord for two lights, and the cat's tune as soon as we see it is a cat |
| 20.61 | 618 | shop: a busy major tune, one chord for each part |
| 24.87 | 746 | test: burglar's tiptoe, a drum roll, and the hook's G major chord when the road stares back |
| 30.74 | 922 | mud: a cheerful wheel and a dirty chord, two blinks on the vibes, the tuba rolls over and the glass comes up clean |
| 38.31 | 1149 | mirror: a small question; the answer walks off the other way |
| 40.54 | 1216 | ball: one chord per bounce, and home |
| 44.31 | 1329 | bead: bells go in and the same bells come back; a warm horn for 'home' |
| 47.71 | 1431 | stall: the tune, small and alone, and a shrug from the tuba |
| 49.27 | 1478 | war: slow chords; the vibes lose one step with every lamp |
| 52.34 | 1570 | boom: a run up to forty thousand and the band marches |
| 54.44 | 1633 | rich: a little fanfare for the car, a tumble of carpets, four chords for four televisions |
| 58.91 | 1767 | nothing: the cat's three notes, and no more |
| 59.91 | 1797 | joke: a music hall vamp, the cat walk again, a stop when the cat turns round |
| 65.11 | 1953 | ending: the crank winds up to the punchline; the cat walk's three notes close in the major |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.9 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_night (bed, integrated) | ambience from shot 1 | -33 | -33.0 | -47.9 | +0.00 |
| 2 | 0.333 | 10.0 | stare | two eyes light | -9 | -15.0 | -29.9 | +0.00 |
| 3 | 0.833 | 25.0 | stud | stud after stud | -12 | -18.0 | -32.9 | +0.00 |
| 4 | 0.890 | 26.7 | stud | stud after stud | -12 | -18.4 | -33.3 | +0.00 |
| 5 | 0.947 | 28.4 | stud | stud after stud | -13 | -18.8 | -33.7 | +0.00 |
| 6 | 1.003 | 30.1 | stud | stud after stud | -13 | -19.2 | -34.1 | +0.00 |
| 7 | 1.060 | 31.8 | stud | stud after stud | -14 | -19.6 | -34.5 | +0.00 |
| 8 | 1.117 | 33.5 | stud | stud after stud | -14 | -20.0 | -34.9 | +0.00 |
| 9 | 1.173 | 35.2 | stud | stud after stud | -14 | -20.4 | -35.3 | +0.00 |
| 10 | 1.230 | 36.9 | stud | stud after stud | -15 | -20.8 | -35.7 | +0.00 |
| 11 | 1.287 | 38.6 | stud | stud after stud | -15 | -21.2 | -36.1 | +0.00 |
| 12 | 2.267 | 68.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.9 | +0.00 |
| 13 | 2.267 | 68.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 14 | 2.400 | 72.0 | motor | Percy's car | -15 | -21.0 | -35.9 | +0.00 |
| 15 | 3.933 | 118.0 | motor | Percy's car | -16 | -22.0 | -36.9 | +0.00 |
| 16 | 4.067 | 122.0 | toot | toot | -14 | -20.0 | -34.9 | +0.00 |
| 17 | 5.500 | 165.0 | fog | fog | -15 | -21.0 | -35.9 | +0.00 |
| 18 | 6.133 | 184.0 | motor | Percy's car | -15 | -21.0 | -35.9 | +0.00 |
| 19 | 6.767 | 203.0 | drop | a very steep drop | -12 | -18.0 | -32.9 | +0.00 |
| 20 | 7.233 | 217.0 | pebble | pebbles fall | -18 | -24.0 | -38.9 | +0.00 |
| 21 | 7.400 | 222.0 | pebble | pebbles fall | -20 | -26.0 | -40.9 | +0.00 |
| 22 | 7.567 | 227.0 | pebble | pebbles fall | -22 | -28.0 | -42.9 | +0.00 |
| 23 | 7.867 | 236.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 24 | 7.933 | 238.0 | motor | Percy's car | -17 | -23.0 | -37.9 | +0.00 |
| 25 | 8.867 | 266.0 | rails | iron rails | -12 | -18.0 | -32.9 | +0.00 |
| 26 | 9.667 | 290.0 | shine | they shine | -11 | -17.0 | -31.9 | +0.00 |
| 27 | 11.700 | 351.0 | amb_crew (bed, integrated) | ambience from shot 4 | -31 | -31.0 | -45.9 | +0.00 |
| 28 | 11.833 | 355.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.9 | +0.00 |
| 29 | 12.000 | 360.0 | step | four boots | -14 | -20.0 | -34.9 | +0.00 |
| 30 | 12.467 | 374.0 | step | four boots | -14 | -20.0 | -34.9 | +0.00 |
| 31 | 12.700 | 381.0 | clank | up they come | -6 | -12.0 | -26.9 | +0.00 |
| 32 | 12.933 | 388.0 | step | four boots | -14 | -20.0 | -34.9 | +0.00 |
| 33 | 13.367 | 401.0 | clank | away | -12 | -18.0 | -32.9 | +0.00 |
| 34 | 13.400 | 402.0 | step | four boots | -14 | -20.0 | -34.9 | +0.00 |
| 35 | 13.667 | 410.0 | amb_night2 (bed, integrated) | ambience from shot 5 | -33 | -33.0 | -47.9 | +0.00 |
| 36 | 13.800 | 414.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 37 | 13.933 | 418.0 | motor | Percy's car | -14 | -20.0 | -34.9 | +0.00 |
| 38 | 14.800 | 444.0 | gulp | hope | -10 | -16.0 | -30.9 | +0.00 |
| 39 | 15.267 | 458.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 40 | 15.333 | 460.0 | motor | Percy's car | -18 | -24.0 | -38.9 | +0.00 |
| 41 | 16.767 | 503.0 | eyes | two lights | -7 | -13.0 | -27.9 | +0.00 |
| 42 | 17.267 | 518.0 | stare | stared back | -12 | -18.0 | -32.9 | +0.00 |
| 43 | 18.133 | 544.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 44 | 18.367 | 551.0 | meow | the cat | -6 | -12.0 | -26.9 | +0.00 |
| 45 | 20.033 | 601.0 | brakes | brakes | -9 | -15.0 | -29.9 | +0.00 |
| 46 | 20.200 | 606.0 | gasp | the drop | -10 | -16.0 | -30.9 | +0.00 |
| 47 | 20.433 | 613.0 | amb_shop (bed, integrated) | ambience from shot 8 | -35 | -35.0 | -49.9 | +0.00 |
| 48 | 20.567 | 617.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.9 | +0.00 |
| 49 | 20.733 | 622.0 | hammer | hammering | -12 | -18.0 | -32.9 | +0.00 |
| 50 | 20.933 | 628.0 | hammer | hammering | -12 | -18.0 | -32.9 | +0.00 |
| 51 | 21.133 | 634.0 | hammer | hammering | -12 | -18.0 | -32.9 | +0.00 |
| 52 | 21.333 | 640.0 | hammer | hammering | -12 | -18.0 | -32.9 | +0.00 |
| 53 | 21.333 | 640.0 | idea | an idea | -12 | -18.0 | -32.9 | +0.00 |
| 54 | 21.667 | 650.0 | eyes | eyes | -8 | -14.0 | -28.9 | +0.00 |
| 55 | 22.167 | 665.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 56 | 22.433 | 673.0 | bead | glass beads | -9 | -15.0 | -29.9 | +0.00 |
| 57 | 23.367 | 701.0 | mirror | a mirror behind | -9 | -15.0 | -29.9 | +0.00 |
| 58 | 24.233 | 727.0 | rubber | the rubber drops on | -7 | -13.0 | -27.9 | +0.00 |
| 59 | 24.700 | 741.0 | amb_night3 (bed, integrated) | ambience from shot 10 | -33 | -33.0 | -47.9 | +0.00 |
| 60 | 24.833 | 745.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 61 | 25.067 | 752.0 | pick | the pick | -8 | -14.0 | -28.9 | +0.00 |
| 62 | 25.633 | 769.0 | pick | the pick | -8 | -14.0 | -28.9 | +0.00 |
| 63 | 26.000 | 780.0 | shh | nobody saw | -17 | -23.0 | -37.9 | +0.00 |
| 64 | 26.467 | 794.0 | plant | planted | -6 | -12.0 | -26.9 | +0.00 |
| 65 | 27.100 | 813.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 66 | 27.133 | 814.0 | motor | Percy's car | -13 | -19.0 | -33.9 | +0.00 |
| 67 | 28.233 | 847.0 | blaze | the road stares back | -6 | -12.0 | -26.9 | +0.00 |
| 68 | 29.333 | 880.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 69 | 29.867 | 896.0 | shone | it shone | -13 | -19.0 | -33.9 | +0.00 |
| 70 | 30.467 | 914.0 | meow | the cat | -9 | -15.0 | -29.9 | +0.00 |
| 71 | 30.567 | 917.0 | amb_road (bed, integrated) | ambience from shot 13 | -31 | -31.0 | -45.9 | +0.00 |
| 72 | 30.700 | 921.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.9 | +0.00 |
| 73 | 30.867 | 926.0 | roll | the wheel | -13 | -19.0 | -33.9 | +0.00 |
| 74 | 31.433 | 943.0 | mud | mud | -7 | -13.0 | -27.9 | +0.00 |
| 75 | 31.567 | 947.0 | mud | mud | -8 | -14.0 | -28.9 | +0.00 |
| 76 | 31.700 | 951.0 | mud | mud | -9 | -15.0 | -29.9 | +0.00 |
| 77 | 31.833 | 955.0 | mud | mud | -10 | -16.0 | -30.9 | +0.00 |
| 78 | 32.933 | 988.0 | blind | blind | -11 | -17.0 | -31.9 | +0.00 |
| 79 | 33.567 | 1007.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 80 | 34.167 | 1025.0 | blink | blink | -9 | -15.0 | -29.9 | +0.00 |
| 81 | 34.600 | 1038.0 | blink | blink | -9 | -15.0 | -29.9 | +0.00 |
| 82 | 35.200 | 1056.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 83 | 35.333 | 1060.0 | roll | the tyre comes | -10 | -16.0 | -30.9 | +0.00 |
| 84 | 36.000 | 1080.0 | squeeze | squeezed | -8 | -14.0 | -28.9 | +0.00 |
| 85 | 36.900 | 1107.0 | boing | up again | -8 | -14.0 | -28.9 | +0.00 |
| 86 | 37.333 | 1120.0 | wipe | wiped | -11 | -17.0 | -31.9 | +0.00 |
| 87 | 37.700 | 1131.0 | clean | clean | -11 | -17.0 | -31.9 | +0.00 |
| 88 | 38.133 | 1144.0 | amb_yard (bed, integrated) | ambience from shot 16 | -31 | -31.0 | -45.9 | +0.00 |
| 89 | 38.267 | 1148.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.9 | +0.00 |
| 90 | 38.667 | 1160.0 | beam | the light goes | -12 | -18.0 | -32.9 | +0.00 |
| 91 | 39.300 | 1179.0 | beam | and is thrown away | -10 | -16.0 | -30.9 | +0.00 |
| 92 | 39.533 | 1186.0 | ow | in the eyes | -12 | -18.0 | -32.9 | +0.00 |
| 93 | 40.500 | 1215.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 94 | 40.633 | 1219.0 | throw | thrown | -11 | -17.0 | -31.9 | +0.00 |
| 95 | 42.333 | 1270.0 | bounce | bounce | -5 | -11.0 | -25.9 | +0.00 |
| 96 | 42.767 | 1283.0 | bounce | bounce | -5 | -11.0 | -25.9 | +0.00 |
| 97 | 43.900 | 1317.0 | catch | caught | -8 | -14.0 | -28.9 | +0.00 |
| 98 | 44.133 | 1324.0 | amb_night4 (bed, integrated) | ambience from shot 18 | -34 | -34.0 | -48.9 | +0.00 |
| 99 | 44.267 | 1328.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 100 | 44.467 | 1334.0 | beam | light goes in | -11 | -17.0 | -31.9 | +0.00 |
| 101 | 45.067 | 1352.0 | beam | and turns round | -9 | -15.0 | -29.9 | +0.00 |
| 102 | 45.633 | 1369.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 103 | 46.067 | 1382.0 | home | home | -10 | -16.0 | -30.9 | +0.00 |
| 104 | 46.200 | 1386.0 | motor | Percy's car | -18 | -24.0 | -38.9 | +0.00 |
| 105 | 47.533 | 1426.0 | amb_street (bed, integrated) | ambience from shot 20 | -32 | -32.0 | -46.9 | +0.00 |
| 106 | 47.667 | 1430.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.9 | +0.00 |
| 107 | 47.733 | 1432.0 | step | walking past | -13 | -19.0 | -33.9 | +0.00 |
| 108 | 47.983 | 1439.5 | step | walking past | -13 | -19.0 | -33.9 | +0.00 |
| 109 | 48.233 | 1447.0 | step | walking past | -13 | -19.0 | -33.9 | +0.00 |
| 110 | 48.467 | 1454.0 | no | none sold | -11 | -17.0 | -31.9 | +0.00 |
| 111 | 48.483 | 1454.5 | step | walking past | -13 | -19.0 | -33.9 | +0.00 |
| 112 | 48.733 | 1462.0 | step | walking past | -13 | -19.0 | -33.9 | +0.00 |
| 113 | 48.983 | 1469.5 | step | walking past | -13 | -19.0 | -33.9 | +0.00 |
| 114 | 49.100 | 1473.0 | amb_war (bed, integrated) | ambience from shot 21 | -34 | -34.0 | -48.9 | +0.00 |
| 115 | 49.233 | 1477.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 116 | 49.733 | 1492.0 | siren | the siren | -10 | -16.0 | -30.9 | +0.00 |
| 117 | 50.600 | 1518.0 | lampoff | a lamp goes out | -8 | -14.0 | -28.9 | +0.00 |
| 118 | 50.777 | 1523.3 | lampoff | a lamp goes out | -8 | -14.0 | -28.9 | +0.00 |
| 119 | 50.953 | 1528.6 | lampoff | a lamp goes out | -8 | -14.0 | -28.9 | +0.00 |
| 120 | 51.130 | 1533.9 | lampoff | a lamp goes out | -8 | -14.0 | -28.9 | +0.00 |
| 121 | 51.307 | 1539.2 | lampoff | a lamp goes out | -8 | -14.0 | -28.9 | +0.00 |
| 122 | 51.483 | 1544.5 | lampoff | a lamp goes out | -8 | -14.0 | -28.9 | +0.00 |
| 123 | 51.660 | 1549.8 | lampoff | a lamp goes out | -8 | -14.0 | -28.9 | +0.00 |
| 124 | 52.167 | 1565.0 | amb_factory (bed, integrated) | ambience from shot 22 | -33 | -33.0 | -47.9 | +0.00 |
| 125 | 52.300 | 1569.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.9 | +0.00 |
| 126 | 52.467 | 1574.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 127 | 52.700 | 1581.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 128 | 52.933 | 1588.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 129 | 53.167 | 1595.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 130 | 53.200 | 1596.0 | cheer | forty thousand | -13 | -19.0 | -33.9 | +0.00 |
| 131 | 53.267 | 1598.0 | toot | toot | -12 | -18.0 | -32.9 | +0.00 |
| 132 | 53.400 | 1602.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 133 | 53.633 | 1609.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 134 | 53.867 | 1616.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 135 | 54.100 | 1623.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 136 | 54.267 | 1628.0 | amb_house (bed, integrated) | ambience from shot 23 | -31 | -31.0 | -45.9 | +0.00 |
| 137 | 54.333 | 1630.0 | press | the presses | -13 | -19.0 | -33.9 | +0.00 |
| 138 | 54.400 | 1632.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 139 | 54.467 | 1634.0 | motor | the Rolls-Royce | -17 | -23.0 | -37.9 | +0.00 |
| 140 | 55.000 | 1650.0 | gleam | gleam | -12 | -18.0 | -32.9 | +0.00 |
| 141 | 55.933 | 1678.0 | fling | flung | -11 | -17.0 | -31.9 | +0.00 |
| 142 | 56.200 | 1686.0 | fling | flung | -11 | -17.0 | -31.9 | +0.00 |
| 143 | 56.433 | 1693.0 | thump | a carpet lands | -8 | -14.0 | -28.9 | +0.00 |
| 144 | 56.467 | 1694.0 | fling | flung | -11 | -17.0 | -31.9 | +0.00 |
| 145 | 56.700 | 1701.0 | thump | a carpet lands | -8 | -14.0 | -28.9 | +0.00 |
| 146 | 56.867 | 1706.0 | amb_living (bed, integrated) | ambience from shot 24 | -35 | -35.0 | -49.9 | +0.00 |
| 147 | 56.967 | 1709.0 | thump | a carpet lands | -8 | -14.0 | -28.9 | +0.00 |
| 148 | 57.000 | 1710.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 149 | 57.167 | 1715.0 | tv | another television | -10 | -16.0 | -30.9 | +0.00 |
| 150 | 57.333 | 1720.0 | tv | another television | -10 | -16.0 | -30.9 | +0.00 |
| 151 | 57.500 | 1725.0 | tv | another television | -10 | -16.0 | -30.9 | +0.00 |
| 152 | 57.667 | 1730.0 | tv | another television | -10 | -16.0 | -30.9 | +0.00 |
| 153 | 58.733 | 1762.0 | amb_evening (bed, integrated) | ambience from shot 25 | -32 | -32.0 | -46.9 | +0.00 |
| 154 | 58.867 | 1766.0 | whoosh_xfade | crossfade into shot 25 | -19 | -25.0 | -39.9 | +0.00 |
| 155 | 59.300 | 1779.0 | meow | the cat | -7 | -13.0 | -27.9 | +0.00 |
| 156 | 59.733 | 1792.0 | amb_stage (bed, integrated) | ambience from shot 26 | -33 | -33.0 | -47.9 | +0.00 |
| 157 | 59.867 | 1796.0 | whoosh_xfade | crossfade into shot 26 | -19 | -25.0 | -39.9 | +0.00 |
| 158 | 60.067 | 1802.0 | drum | ta-dum | -12 | -18.0 | -32.9 | +0.00 |
| 159 | 60.900 | 1827.0 | laugh | the house laughs | -13 | -19.0 | -33.9 | +0.00 |
| 160 | 61.800 | 1854.0 | amb_night5 (bed, integrated) | ambience from shot 27 | -33 | -33.0 | -47.9 | +0.00 |
| 161 | 61.933 | 1858.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 162 | 62.167 | 1865.0 | lucky | lucky | -14 | -20.0 | -34.9 | +0.00 |
| 163 | 62.967 | 1889.0 | purr | purring | -14 | -20.0 | -34.9 | +0.00 |
| 164 | 63.800 | 1914.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.9 | +0.00 |
| 165 | 63.967 | 1919.0 | turn | the other way | -8 | -14.0 | -28.9 | +0.00 |
| 166 | 64.500 | 1935.0 | huh | hm? | -12 | -18.0 | -32.9 | +0.00 |
| 167 | 64.933 | 1948.0 | amb_shop2 (bed, integrated) | ambience from shot 29 | -35 | -35.0 | -49.9 | +0.00 |
| 168 | 65.067 | 1952.0 | whoosh_xfade | crossfade into shot 29 | -19 | -25.0 | -39.9 | +0.00 |
| 169 | 65.333 | 1960.0 | crank | the crank | -13 | -19.0 | -33.9 | +0.00 |
| 170 | 65.833 | 1975.0 | crank | the crank | -11 | -17.0 | -31.9 | +0.00 |
| 171 | 66.167 | 1985.0 | ding | ta-da | -9 | -15.0 | -29.9 | +0.00 |
| 172 | 66.333 | 1990.0 | crank | the crank | -11 | -17.0 | -31.9 | +0.00 |
| 173 | 66.833 | 2005.0 | crank | the crank | -11 | -17.0 | -31.9 | +0.00 |
| 174 | 67.267 | 2018.0 | meow | the cat | -6 | -12.0 | -26.9 | +0.00 |
| 175 | 67.333 | 2020.0 | crank | the crank | -11 | -17.0 | -31.9 | +0.00 |
