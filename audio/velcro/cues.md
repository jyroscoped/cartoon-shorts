# velcro - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/velcro/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,193,600 samples = 66.533 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.3 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.8 LUFS, music -25.1 LUFS, sfx -34.8 LUFS (voice gain +6.00 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.64 dB, active (>0.1 dB) on 19.74 % of samples, >0.5 dB on 8.61 %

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
| hook | 0.00-2.33 | -14.2 | -24.2 | -34.8 | -23.7 | 9.6 | 8.8 | 6.5 |
| walk | 2.33-9.87 | -14.8 | -24.8 | -37.8 | -24.6 | 9.8 | 9.4 | 6.1 |
| burr | 9.87-14.40 | -14.6 | -25.1 | -34.8 | -24.8 | 10.1 | 10.5 | 6.2 |
| scope | 14.40-22.63 | -14.9 | -25.9 | -37.4 | -25.8 | 10.8 | 10.8 | 5.9 |
| lyon | 22.63-26.63 | -14.2 | -24.2 | -37.4 | -24.0 | 9.8 | 8.7 | 4.2 |
| strips | 26.63-32.27 | -14.4 | -24.9 | -35.7 | -24.5 | 10.1 | 9.5 | 6.3 |
| nylon | 32.27-38.53 | -14.3 | -24.8 | -34.7 | -24.4 | 10.2 | 9.0 | 5.2 |
| noh | 38.53-41.60 | -14.2 | -25.2 | -35.3 | -24.8 | 10.7 | 10.2 | 5.2 |
| snip | 41.60-44.07 | -14.9 | -25.9 | -31.3 | -25.3 | 10.4 | 10.8 | 3.5 |
| tug | 44.07-48.63 | -15.1 | -25.6 | -34.6 | -25.1 | 10.0 | 9.9 | 5.1 |
| peel | 48.63-54.23 | -15.0 | -26.0 | -32.0 | -25.2 | 10.3 | 10.1 | 6.8 |
| years | 54.23-58.77 | -14.7 | -25.2 | -35.6 | -24.8 | 10.1 | 9.6 | 5.4 |
| moon | 58.77-62.03 | -15.0 | -25.0 | -36.9 | -24.7 | 9.7 | 10.7 | 6.5 |
| ending | 62.03-66.53 | -14.0 | -24.0 | -32.5 | -23.5 | 9.6 | 8.8 | 4.4 |

## Music map (original mountain waltz, G major, 3/4, 168 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, walk -10.0, burr -10.5, scope -11.0, lyon -10.0, strips -10.5, nylon -10.5, noh -11.0, snip -11.0, tug -10.5, peel -11.0, years -10.5, moon -10.0, ending -10.0. Applied section gains (dB): hook -8.7, walk -9.7, burr -6.4, scope -7.2, lyon -8.1, strips -6.5, nylon -6.7, noh -9.1, snip -6.7, tug -8.8, peel -8.8, years -8.4, moon -8.3, ending -7.8.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the waltz on fife, a sticky chord on 'stuck', a sagging tuba on 'dog' |
| 2.38 | 72 | walk: a soft horn strolls, a wide chord for the mountains; fife for the happy dog, the sticky chord on 'burrs' |
| 9.91 | 297 | burr: tiptoe plucks, a drum pull that snaps back; three grumbling tuba notes |
| 14.44 | 433 | scope: plucks turning like a knob, pads and glock among the hooks, a chord when they grab; vibes think, a chord on 'purpose' |
| 22.67 | 680 | lyon: the fife waltz; laughing horns, then a small sad slide on 'seriously' |
| 26.67 | 800 | strips: plucks, a bright chord for two strips, a full one on 'stuck'; vibes unravel, tuba falls on 'out' |
| 32.31 | 969 | nylon: rising plucks to a bright chord; warm pads under the lamp, a scale as the loops stand up, two hammer chords; the big chord on 'perfect' |
| 38.57 | 1157 | no hooks: a minor pad and vibes sliding off; a snare roll to the scissors |
| 41.64 | 1249 | snip: ticking plucks, silence for the cut, a chord on 'hook' |
| 44.11 | 1323 | tug: one thin pluck line that pings off; wide pads for hundreds, heaving chords and drums for the tug of war |
| 48.67 | 1460 | peel: plucks, then one vibes note per row; a proud horn on the wall, a music box for the toddler, a tumble |
| 54.27 | 1628 | years: slow vibes and pads, the fife when it works, a full chord on 'Velcro', a small one on 'hook' |
| 58.81 | 1764 | moon: a glock climb and a floating chord; the crowd's waltz, a crooked falling chord on 'NASA' |
| 62.07 | 1862 | ending: a noble horn for the dog, plucks for the scratching, the sticky chord on the nose, then the button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_meadow (bed, integrated) | ambience from shot 1 | -30 | -30.0 | -44.8 | +0.00 |
| 2 | 0.067 | 2.0 | bark | the dog is delighted | -17 | -23.0 | -37.8 | +0.00 |
| 3 | 0.533 | 16.0 | gleam | the best idea | -17 | -23.0 | -37.8 | +0.00 |
| 4 | 1.467 | 44.0 | stick | stuck | -10 | -16.0 | -30.8 | +0.00 |
| 5 | 1.900 | 57.0 | whine | to your dog | -17 | -23.0 | -37.8 | +0.00 |
| 6 | 2.333 | 70.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 7 | 2.667 | 80.0 | pant | a happy dog | -23 | -29.0 | -43.8 | +0.00 |
| 8 | 2.800 | 84.0 | steps | walking | -22 | -28.0 | -42.8 | +0.00 |
| 9 | 3.133 | 94.0 | steps | walking | -22 | -28.0 | -42.8 | +0.00 |
| 10 | 3.467 | 104.0 | steps | walking | -22 | -28.0 | -42.8 | +0.00 |
| 11 | 3.800 | 114.0 | steps | walking | -22 | -28.0 | -42.8 | +0.00 |
| 12 | 4.133 | 124.0 | steps | walking | -22 | -28.0 | -42.8 | +0.00 |
| 13 | 4.467 | 134.0 | steps | walking | -22 | -28.0 | -42.8 | +0.00 |
| 14 | 4.767 | 143.0 | chime | George | -19 | -25.0 | -39.8 | +0.00 |
| 15 | 6.333 | 190.0 | wide | the mountains | -18 | -24.0 | -38.8 | +0.00 |
| 16 | 7.033 | 211.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.8 | +0.00 |
| 17 | 7.967 | 239.0 | bark | very happy | -15 | -21.0 | -35.8 | +0.00 |
| 18 | 8.900 | 267.0 | pop | burr after burr | -17 | -23.0 | -37.8 | +0.00 |
| 19 | 9.033 | 271.0 | pop | burr after burr | -17 | -23.0 | -37.8 | +0.00 |
| 20 | 9.167 | 275.0 | pop | burr after burr | -17 | -23.0 | -37.8 | +0.00 |
| 21 | 9.300 | 279.0 | pop | burr after burr | -17 | -23.0 | -37.8 | +0.00 |
| 22 | 9.333 | 280.0 | stick | burrs | -14 | -20.0 | -34.8 | +0.00 |
| 23 | 9.733 | 292.0 | amb_macro (bed, integrated) | ambience from shot 4 | -36 | -36.0 | -50.8 | +0.00 |
| 24 | 10.200 | 306.0 | clink | tweezers take hold | -16 | -22.0 | -36.8 | +0.00 |
| 25 | 10.300 | 309.0 | ting | prickly | -17 | -23.0 | -37.8 | +0.00 |
| 26 | 11.533 | 346.0 | strain | pulling | -14 | -20.0 | -34.8 | +0.00 |
| 27 | 11.967 | 359.0 | boing | back it goes | -10 | -16.0 | -30.8 | +0.00 |
| 28 | 12.233 | 367.0 | amb_garden (bed, integrated) | ambience from shot 5 | -31 | -31.0 | -45.8 | +0.00 |
| 29 | 12.367 | 371.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 30 | 13.067 | 392.0 | rip | pulling them off | -13 | -19.0 | -33.8 | +0.00 |
| 31 | 13.400 | 402.0 | pop2 | off | -13 | -19.0 | -33.8 | +0.00 |
| 32 | 13.867 | 416.0 | grumble | grumbling | -16 | -22.0 | -36.8 | +0.00 |
| 33 | 14.267 | 428.0 | amb_study (bed, integrated) | ambience from shot 6 | -36 | -36.0 | -50.8 | +0.00 |
| 34 | 14.400 | 432.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.8 | +0.00 |
| 35 | 14.933 | 448.0 | set | one burr on the glass | -16 | -22.0 | -36.8 | +0.00 |
| 36 | 15.500 | 465.0 | focus | turning the knob | -19 | -25.0 | -39.8 | +0.00 |
| 37 | 16.100 | 483.0 | amb_macro2 (bed, integrated) | ambience from shot 7 | -36 | -36.0 | -50.8 | +0.00 |
| 38 | 16.233 | 487.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.8 | +0.00 |
| 39 | 16.367 | 491.0 | reveal | the forest of hooks | -16 | -22.0 | -36.8 | +0.00 |
| 40 | 17.767 | 533.0 | ting | tiny hooks | -15 | -21.0 | -35.8 | +0.00 |
| 41 | 18.733 | 562.0 | stick | they grab | -10 | -16.0 | -30.8 | +0.00 |
| 42 | 19.533 | 586.0 | twang | a loop holds | -15 | -21.0 | -35.8 | +0.00 |
| 43 | 20.267 | 608.0 | amb_study2 (bed, integrated) | ambience from shot 8 | -36 | -36.0 | -50.8 | +0.00 |
| 44 | 20.400 | 612.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 45 | 20.633 | 619.0 | pop | a thought | -17 | -23.0 | -37.8 | +0.00 |
| 46 | 22.033 | 661.0 | gleam | hook meets loop | -14 | -20.0 | -34.8 | +0.00 |
| 47 | 22.500 | 675.0 | amb_street (bed, integrated) | ambience from shot 9 | -31 | -31.0 | -45.8 | +0.00 |
| 48 | 22.633 | 679.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 22.867 | 686.0 | steps | over the cobbles | -21 | -27.0 | -41.8 | +0.00 |
| 50 | 23.233 | 697.0 | steps | over the cobbles | -21 | -27.0 | -41.8 | +0.00 |
| 51 | 23.600 | 708.0 | steps | over the cobbles | -21 | -27.0 | -41.8 | +0.00 |
| 52 | 23.967 | 719.0 | steps | over the cobbles | -21 | -27.0 | -41.8 | +0.00 |
| 53 | 24.067 | 722.0 | bell | a shop bell | -17 | -23.0 | -37.8 | +0.00 |
| 54 | 24.333 | 730.0 | steps | over the cobbles | -21 | -27.0 | -41.8 | +0.00 |
| 55 | 24.700 | 741.0 | amb_shop (bed, integrated) | ambience from shot 10 | -33 | -33.0 | -47.8 | +0.00 |
| 56 | 24.833 | 745.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 57 | 24.933 | 748.0 | laugh | they laugh | -15 | -21.0 | -35.8 | +0.00 |
| 58 | 25.933 | 778.0 | sag | poor George | -18 | -24.0 | -38.8 | +0.00 |
| 59 | 26.633 | 799.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 60 | 27.600 | 828.0 | gleam | two strips | -16 | -22.0 | -36.8 | +0.00 |
| 61 | 28.467 | 854.0 | amb_macro3 (bed, integrated) | ambience from shot 12 | -36 | -36.0 | -50.8 | +0.00 |
| 62 | 28.600 | 858.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 63 | 28.700 | 861.0 | tick | hooks | -16 | -22.0 | -36.8 | +0.00 |
| 64 | 29.233 | 877.0 | tick | loops | -18 | -24.0 | -38.8 | +0.00 |
| 65 | 30.300 | 909.0 | press | they stick | -9 | -15.0 | -29.8 | +0.00 |
| 66 | 30.933 | 928.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 67 | 31.600 | 948.0 | fray | the cotton frays | -13 | -19.0 | -33.8 | +0.00 |
| 68 | 31.967 | 959.0 | flop | apart | -13 | -19.0 | -33.8 | +0.00 |
| 69 | 32.133 | 964.0 | amb_study3 (bed, integrated) | ambience from shot 14 | -36 | -36.0 | -50.8 | +0.00 |
| 70 | 32.267 | 968.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.8 | +0.00 |
| 71 | 32.933 | 988.0 | gleam | shiny nylon | -14 | -20.0 | -34.8 | +0.00 |
| 72 | 33.433 | 1003.0 | amb_lamp (bed, integrated) | ambience from shot 15 | -33 | -33.0 | -47.8 | +0.00 |
| 73 | 33.567 | 1007.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 74 | 34.000 | 1020.0 | switch | the lamp goes on | -13 | -19.0 | -33.8 | +0.00 |
| 75 | 34.600 | 1038.0 | loop | loops stand up | -19 | -25.0 | -39.8 | +0.00 |
| 76 | 34.733 | 1042.0 | loop | loops stand up | -19 | -25.0 | -39.8 | +0.00 |
| 77 | 34.867 | 1046.0 | loop | loops stand up | -19 | -25.0 | -39.8 | +0.00 |
| 78 | 35.000 | 1050.0 | loop | loops stand up | -19 | -25.0 | -39.8 | +0.00 |
| 79 | 35.133 | 1054.0 | loop | loops stand up | -19 | -25.0 | -39.8 | +0.00 |
| 80 | 35.267 | 1058.0 | loop | loops stand up | -19 | -25.0 | -39.8 | +0.00 |
| 81 | 36.033 | 1081.0 | hammer | the hammer bounces off | -9 | -15.0 | -29.8 | +0.00 |
| 82 | 36.500 | 1095.0 | hammer | the hammer bounces off | -11 | -17.0 | -31.8 | +0.00 |
| 83 | 36.733 | 1102.0 | amb_study4 (bed, integrated) | ambience from shot 16 | -36 | -36.0 | -50.8 | +0.00 |
| 84 | 36.867 | 1106.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 85 | 37.667 | 1130.0 | gleam2 | perfect loops | -14 | -20.0 | -34.8 | +0.00 |
| 86 | 37.933 | 1138.0 | bark | the dog agrees | -19 | -25.0 | -39.8 | +0.00 |
| 87 | 38.533 | 1156.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 88 | 38.967 | 1169.0 | pat | two loop strips meet | -18 | -24.0 | -38.8 | +0.00 |
| 89 | 39.200 | 1176.0 | slip | and slide apart | -15 | -21.0 | -35.8 | +0.00 |
| 90 | 39.700 | 1191.0 | pock | hooks | -15 | -21.0 | -35.8 | +0.00 |
| 91 | 40.167 | 1205.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 92 | 41.100 | 1233.0 | shears | a pair of scissors | -10 | -16.0 | -30.8 | +0.00 |
| 93 | 41.467 | 1244.0 | amb_macro4 (bed, integrated) | ambience from shot 19 | -36 | -36.0 | -50.8 | +0.00 |
| 94 | 41.467 | 1244.0 | shears | snip in the air | -15 | -21.0 | -35.8 | +0.00 |
| 95 | 41.600 | 1248.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.8 | +0.00 |
| 96 | 41.633 | 1249.0 | slide | the blades slide in | -18 | -24.0 | -38.8 | +0.00 |
| 97 | 42.433 | 1273.0 | snip | snip | -7 | -13.0 | -27.8 | +0.00 |
| 98 | 43.667 | 1310.0 | gleam | a hook | -14 | -20.0 | -34.8 | +0.00 |
| 99 | 44.067 | 1322.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 100 | 44.567 | 1337.0 | pull | one little hook pulled | -15 | -21.0 | -35.8 | +0.00 |
| 101 | 45.100 | 1353.0 | ping | it gives way | -9 | -15.0 | -29.8 | +0.00 |
| 102 | 45.700 | 1371.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 103 | 45.900 | 1377.0 | strain2 | hundreds hold | -12 | -18.0 | -32.8 | +0.00 |
| 104 | 47.200 | 1416.0 | heave | heave | -14 | -20.0 | -34.8 | +0.00 |
| 105 | 47.900 | 1437.0 | heave | heave | -12 | -18.0 | -32.8 | +0.00 |
| 106 | 47.967 | 1439.0 | creak | the rope | -16 | -22.0 | -36.8 | +0.00 |
| 107 | 48.633 | 1459.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.8 | +0.00 |
| 108 | 48.700 | 1461.0 | rip | a corner peels | -11 | -17.0 | -31.8 | +0.00 |
| 109 | 50.367 | 1511.0 | row | row by row | -11 | -17.0 | -31.8 | +0.00 |
| 110 | 50.667 | 1520.0 | row | row by row | -11 | -17.0 | -31.8 | +0.00 |
| 111 | 50.967 | 1529.0 | row | row by row | -11 | -17.0 | -31.8 | +0.00 |
| 112 | 51.267 | 1538.0 | row | row by row | -11 | -17.0 | -31.8 | +0.00 |
| 113 | 51.533 | 1546.0 | amb_study5 (bed, integrated) | ambience from shot 23 | -36 | -36.0 | -50.8 | +0.00 |
| 114 | 51.567 | 1547.0 | row | row by row | -11 | -17.0 | -31.8 | +0.00 |
| 115 | 51.667 | 1550.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 116 | 51.933 | 1558.0 | press2 | it holds | -13 | -19.0 | -33.8 | +0.00 |
| 117 | 52.267 | 1568.0 | creak | tight | -17 | -23.0 | -37.8 | +0.00 |
| 118 | 52.900 | 1587.0 | giggle | a toddler | -20 | -26.0 | -40.8 | +0.00 |
| 119 | 53.767 | 1613.0 | bigrip | rrrip | -7 | -13.0 | -27.8 | +0.00 |
| 120 | 54.233 | 1627.0 | whoosh_xfade | crossfade into shot 24 | -19 | -25.0 | -39.8 | +0.00 |
| 121 | 54.267 | 1628.0 | thud | down he comes | -9 | -15.0 | -29.8 | +0.00 |
| 122 | 54.733 | 1642.0 | clock | years go by | -17 | -23.0 | -37.8 | +0.00 |
| 123 | 55.533 | 1666.0 | gleam | he had it right | -14 | -20.0 | -34.8 | +0.00 |
| 124 | 56.300 | 1689.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 125 | 56.733 | 1702.0 | rip | the name | -11 | -17.0 | -31.8 | +0.00 |
| 126 | 57.167 | 1715.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 127 | 57.900 | 1737.0 | soft | velvet | -17 | -23.0 | -37.8 | +0.00 |
| 128 | 58.367 | 1751.0 | ting | hook | -13 | -19.0 | -33.8 | +0.00 |
| 129 | 58.633 | 1759.0 | amb_moon (bed, integrated) | ambience from shot 26 | -32 | -32.0 | -46.8 | +0.00 |
| 130 | 58.767 | 1763.0 | whoosh_xfade | crossfade into shot 26 | -19 | -25.0 | -39.8 | +0.00 |
| 131 | 58.833 | 1765.0 | zoom | to the moon | -14 | -20.0 | -34.8 | +0.00 |
| 132 | 59.367 | 1781.0 | hop | a slow hop | -15 | -21.0 | -35.8 | +0.00 |
| 133 | 59.933 | 1798.0 | amb_night (bed, integrated) | ambience from shot 27 | -31 | -31.0 | -45.8 | +0.00 |
| 134 | 60.067 | 1802.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 135 | 60.167 | 1805.0 | cheer | people cheer | -17 | -23.0 | -37.8 | +0.00 |
| 136 | 61.033 | 1831.0 | sag | the dog is not amused | -16 | -22.0 | -36.8 | +0.00 |
| 137 | 61.900 | 1857.0 | amb_dusk (bed, integrated) | ambience from shot 28 | -31 | -31.0 | -45.8 | +0.00 |
| 138 | 62.033 | 1861.0 | whoosh_xfade | crossfade into shot 28 | -19 | -25.0 | -39.8 | +0.00 |
| 139 | 63.267 | 1898.0 | bark | it was a dog | -11 | -17.0 | -31.8 | +0.00 |
| 140 | 63.800 | 1914.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 141 | 63.867 | 1916.0 | scratch | scratch scratch | -13 | -19.0 | -33.8 | +0.00 |
| 142 | 65.267 | 1958.0 | pop3 | off it comes | -9 | -15.0 | -29.8 | +0.00 |
| 143 | 65.467 | 1964.0 | stick | onto his nose | -9 | -15.0 | -29.8 | +0.00 |
| 144 | 65.767 | 1973.0 | bark | very happy again | -14 | -20.0 | -34.8 | +0.00 |
