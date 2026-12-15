# eddystone - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/eddystone/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,273,600 samples = 68.200 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -9.9 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.8 LUFS, music -25.2 LUFS, sfx -38.1 LUFS (voice gain +6.03 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.42 dB, active (>0.1 dB) on 17.82 % of samples, >0.5 dB on 8.35 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.3 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1-1) | 0.00-3.57 | -15.0 | -25.0 | -37.0 | -24.7 | 9.7 | 11.0 | 2.3 |
| reef (2-3) | 3.57-8.90 | -14.6 | -25.1 | -39.4 | -25.0 | 10.3 | 9.6 | 7.4 |
| towers (4-5) | 8.90-13.77 | -14.0 | -24.6 | -36.1 | -24.3 | 10.3 | 10.1 | 5.9 |
| study (6-7) | 13.77-19.17 | -14.8 | -25.8 | -44.3 | -25.8 | 10.9 | 9.8 | 4.8 |
| oak (8-9) | 19.17-23.13 | -15.1 | -25.6 | -39.8 | -25.4 | 10.3 | 9.5 | 7.5 |
| yard (10-11) | 23.13-27.93 | -14.3 | -24.8 | -38.9 | -24.7 | 10.3 | 9.3 | 6.2 |
| navy (12-13) | 27.93-34.70 | -15.0 | -25.5 | -41.0 | -25.4 | 10.4 | 10.2 | 6.3 |
| storms (14-15) | 34.70-39.23 | -14.8 | -24.8 | -35.0 | -24.4 | 9.6 | 8.5 | 6.0 |
| blocks (16-18) | 39.23-47.53 | -14.8 | -25.8 | -38.3 | -25.6 | 10.8 | 10.6 | 5.8 |
| course (19-20) | 47.53-53.57 | -14.9 | -25.9 | -37.0 | -25.6 | 10.7 | 10.0 | 5.3 |
| shake (21-21) | 53.57-56.03 | -14.8 | -25.3 | -35.5 | -24.9 | 10.1 | 9.5 | 6.5 |
| newtower (22-23) | 56.03-60.77 | -14.4 | -24.9 | -40.1 | -24.8 | 10.4 | 10.6 | 5.1 |
| ending (24-25) | 60.77-68.20 | -14.3 | -24.3 | -42.0 | -24.3 | 10.0 | 10.1 | 6.1 |

## Music map (original tune, G major, 108 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, reef -10.5, towers -10.5, study -11.0, oak -10.5, yard -10.5, navy -10.5, storms -10.0, blocks -11.0, course -11.0, shake -10.5, newtower -10.5, ending -10.0. Applied section gains (dB): hook -9.8, reef -9.3, towers -6.1, study -9.6, oak -10.7, yard -10.1, navy -8.4, storms -10.3, blocks -7.7, course -10.2, shake -10.4, newtower -9.9, ending -10.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: the sea-song stamps in, a stab on 'strong', a droop on 'gave up', a roll into the flash |
| 3.57 | 107 | reef: a lazy sailing tune on plucks, a thud and a falling stab on 'smashing' |
| 8.90 | 267 | towers: drums and a run down on 'swept away', nervous plucks and a droop on 'burned down' |
| 13.82 | 415 | study: a thinking vamp, a stab on 'Smeaton', the question on vibes |
| 19.22 | 576 | oak: an F major bloom on 'oak tree', a run up with the tower, three heavy low notes |
| 23.18 | 696 | yard: the work song in full swing, stabs on 'locked' and 'rock' |
| 27.98 | 840 | navy: a sneaking bass, a fife march for the press gang, glock on 'medal', polite bends |
| 34.75 | 1042 | storms: the full band stands up to the sea; a stop, a drum and a falling stab on 'didn't' |
| 39.23 | 1177 | blocks: plucks climb with the stack and tumble, tugging bends on the jigsaw, a stab on 'hold on' |
| 47.53 | 1426 | course: a roll into 'them all'; the tune low on horn while the sea wears the rock away |
| 53.62 | 1608 | shake: a wobbling tritone tremolo after the drum on 'wave' |
| 56.08 | 1682 | new tower: a proud band, a run up with it, a stab as the top half lands |
| 60.77 | 1823 | ending: straining bends, a shrug on 'gave up', the sea-song on musicbox at sunset, a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_gale (bed, integrated) | the storm: swell, howling wind, rain | -27 | -27.0 | -41.8 | +0.00 |
| 2 | 0.800 | 24.0 | wave | a breaker bursts on the rock | -13 | -19.0 | -33.8 | +0.00 |
| 3 | 2.633 | 79.0 | crack | the rock lets go | -15 | -21.0 | -35.8 | +0.00 |
| 4 | 3.000 | 90.0 | splash | lumps of rock in the sea | -18 | -24.0 | -38.8 | +0.00 |
| 5 | 3.567 | 107.0 | bed_sea (bed, integrated) | the reef on a calm day: swell and gulls | -30 | -30.0 | -44.8 | +0.00 |
| 6 | 3.567 | 107.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.8 | +0.00 |
| 7 | 3.567 | 107.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 8 | 4.800 | 144.0 | gull | a gull | -24 | -30.0 | -44.8 | +0.00 |
| 9 | 6.700 | 201.0 | creak | the ship's timbers | -25 | -31.0 | -45.8 | +0.00 |
| 10 | 7.167 | 215.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 11 | 7.967 | 239.0 | smash | the ship runs onto the reef | -12 | -18.0 | -32.8 | +0.00 |
| 12 | 8.100 | 243.0 | splinter | splintering timber | -19 | -25.0 | -39.8 | +0.00 |
| 13 | 8.900 | 267.0 | bed_gale (bed, integrated) | the storm: swell, howling wind, rain | -27 | -27.0 | -41.8 | +0.00 |
| 14 | 8.900 | 267.0 | whoosh_xfade | crossfade into shot 4 | -21 | -27.0 | -41.8 | +0.00 |
| 15 | 10.200 | 306.0 | great_wave | a breaker bursts on the rock | -11 | -17.0 | -31.8 | +0.00 |
| 16 | 10.300 | 309.0 | splinter | the wooden tower goes | -18 | -24.0 | -38.8 | +0.00 |
| 17 | 10.833 | 325.0 | splash | gone | -18 | -24.0 | -38.8 | +0.00 |
| 18 | 11.400 | 342.0 | bed_fire (bed, integrated) | the burning tower | -27 | -27.0 | -41.8 | +0.00 |
| 19 | 11.400 | 342.0 | whoosh_xfade | crossfade into shot 5 | -21 | -27.0 | -41.8 | +0.00 |
| 20 | 11.733 | 352.0 | ignite | the second tower catches fire | -18 | -24.0 | -38.8 | +0.00 |
| 21 | 13.100 | 393.0 | collapse | it comes down | -15 | -21.0 | -35.8 | +0.00 |
| 22 | 13.767 | 413.0 | bed_study (bed, integrated) | Smeaton's study: a quiet room | -36 | -36.0 | -50.8 | +0.00 |
| 23 | 13.767 | 413.0 | whoosh_xfade | crossfade into shot 6 | -21 | -27.0 | -41.8 | +0.00 |
| 24 | 15.300 | 459.0 | scratch | a quill on paper | -27 | -33.0 | -47.8 | +0.00 |
| 25 | 16.267 | 488.0 | chime | John Smeaton | -22 | -28.0 | -42.8 | +0.00 |
| 26 | 16.667 | 500.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 27 | 17.267 | 518.0 | pop | the storm bubble | -20 | -26.0 | -40.8 | +0.00 |
| 28 | 17.767 | 533.0 | rumble | far thunder | -22 | -28.0 | -42.8 | +0.00 |
| 29 | 19.167 | 575.0 | bed_windhill (bed, integrated) | the gale on the hill | -27 | -27.0 | -41.8 | +0.00 |
| 30 | 19.167 | 575.0 | gust | a gust tears at the leaves | -17 | -23.0 | -37.8 | +0.00 |
| 31 | 19.167 | 575.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 32 | 20.267 | 608.0 | bed_hill (bed, integrated) | the hill: breeze and birds | -32 | -32.0 | -46.8 | +0.00 |
| 33 | 20.267 | 608.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 34 | 20.333 | 610.0 | scratch | the pen | -24 | -30.0 | -44.8 | +0.00 |
| 35 | 20.567 | 617.0 | rise | the tower rises | -19 | -25.0 | -39.8 | +0.00 |
| 36 | 21.633 | 649.0 | thump | wide | -19 | -25.0 | -39.8 | +0.00 |
| 37 | 22.533 | 676.0 | thump | heavy at the bottom | -17 | -23.0 | -37.8 | +0.00 |
| 38 | 23.133 | 694.0 | bed_yard (bed, integrated) | the stone yard: hammers, water, gulls | -31 | -31.0 | -45.8 | +0.00 |
| 39 | 23.133 | 694.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 40 | 23.200 | 696.0 | chisel | a chisel on stone | -22 | -28.0 | -42.8 | +0.00 |
| 41 | 23.467 | 704.0 | chisel | a chisel on stone | -22 | -28.0 | -42.8 | +0.00 |
| 42 | 23.733 | 712.0 | chisel | a chisel on stone | -22 | -28.0 | -42.8 | +0.00 |
| 43 | 24.000 | 720.0 | chisel | a chisel on stone | -22 | -28.0 | -42.8 | +0.00 |
| 44 | 24.600 | 738.0 | lock | two stones slide together | -17 | -23.0 | -37.8 | +0.00 |
| 45 | 25.333 | 760.0 | bed_sea (bed, integrated) | the reef on a calm day: swell and gulls | -30 | -30.0 | -44.8 | +0.00 |
| 46 | 25.333 | 760.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 47 | 25.367 | 761.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 48 | 25.400 | 762.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 49 | 25.433 | 763.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 50 | 25.467 | 764.0 | lock | the last stone locks the ring | -14 | -20.0 | -34.8 | +0.00 |
| 51 | 25.467 | 764.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 52 | 25.500 | 765.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 53 | 25.533 | 766.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 54 | 25.567 | 767.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 55 | 25.600 | 768.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 56 | 25.633 | 769.0 | lockq | a stone drops in | -27 | -33.0 | -47.8 | +0.00 |
| 57 | 27.000 | 810.0 | thump | into the rock | -19 | -25.0 | -39.8 | +0.00 |
| 58 | 27.933 | 838.0 | bed_quay (bed, integrated) | the quay | -31 | -31.0 | -45.8 | +0.00 |
| 59 | 27.933 | 838.0 | whoosh_xfade | crossfade into shot 12 | -21 | -27.0 | -41.8 | +0.00 |
| 60 | 28.467 | 854.0 | step | sailors' feet | -24 | -30.0 | -44.8 | +0.00 |
| 61 | 28.633 | 859.0 | step | sailors' feet | -24 | -30.0 | -44.8 | +0.00 |
| 62 | 28.800 | 864.0 | step | sailors' feet | -24 | -30.0 | -44.8 | +0.00 |
| 63 | 28.967 | 869.0 | step | sailors' feet | -24 | -30.0 | -44.8 | +0.00 |
| 64 | 29.133 | 874.0 | step | sailors' feet | -24 | -30.0 | -44.8 | +0.00 |
| 65 | 29.133 | 874.0 | yelp | grabbed | -21 | -27.0 | -41.8 | +0.00 |
| 66 | 29.367 | 881.0 | step | carried off | -24 | -30.0 | -44.8 | +0.00 |
| 67 | 29.633 | 889.0 | step | carried off | -24 | -30.0 | -44.8 | +0.00 |
| 68 | 29.900 | 897.0 | step | carried off | -24 | -30.0 | -44.8 | +0.00 |
| 69 | 30.167 | 905.0 | step | carried off | -24 | -30.0 | -44.8 | +0.00 |
| 70 | 30.433 | 913.0 | step | carried off | -24 | -30.0 | -44.8 | +0.00 |
| 71 | 30.900 | 927.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 72 | 31.967 | 959.0 | ting | the medal | -17 | -23.0 | -37.8 | +0.00 |
| 73 | 33.867 | 1016.0 | droop | the officer's face falls | -22 | -28.0 | -42.8 | +0.00 |
| 74 | 34.700 | 1041.0 | bed_gale (bed, integrated) | the storm: swell, howling wind, rain | -27 | -27.0 | -41.8 | +0.00 |
| 75 | 34.700 | 1041.0 | whoosh_xfade | crossfade into shot 14 | -21 | -27.0 | -41.8 | +0.00 |
| 76 | 35.300 | 1059.0 | wave | a breaker bursts on the rock | -13 | -19.0 | -33.8 | +0.00 |
| 77 | 36.300 | 1089.0 | wave | a breaker bursts on the rock | -11 | -17.0 | -31.8 | +0.00 |
| 78 | 37.133 | 1114.0 | wave | a breaker bursts on the rock | -15 | -21.0 | -35.8 | +0.00 |
| 79 | 37.267 | 1118.0 | laugh | the keepers laugh | -23 | -29.0 | -43.8 | +0.00 |
| 80 | 37.900 | 1137.0 | bed_sea (bed, integrated) | the reef on a calm day: swell and gulls | -30 | -30.0 | -44.8 | +0.00 |
| 81 | 37.900 | 1137.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 82 | 38.833 | 1165.0 | crack | the rock breaks | -11 | -17.0 | -31.8 | +0.00 |
| 83 | 39.167 | 1175.0 | splash | rocks in the sea | -18 | -24.0 | -38.8 | +0.00 |
| 84 | 39.233 | 1177.0 | bed_beach (bed, integrated) | the beach | -30 | -30.0 | -44.8 | +0.00 |
| 85 | 39.233 | 1177.0 | whoosh_xfade | crossfade into shot 16 | -21 | -27.0 | -41.8 | +0.00 |
| 86 | 39.300 | 1179.0 | splash | rocks in the sea | -19 | -25.0 | -39.8 | +0.00 |
| 87 | 39.433 | 1183.0 | splash | rocks in the sea | -20 | -26.0 | -40.8 | +0.00 |
| 88 | 39.733 | 1192.0 | block | a toy block | -20 | -26.0 | -40.8 | +0.00 |
| 89 | 40.000 | 1200.0 | block | a toy block | -20 | -26.0 | -40.8 | +0.00 |
| 90 | 40.267 | 1208.0 | block | a toy block | -20 | -26.0 | -40.8 | +0.00 |
| 91 | 40.533 | 1216.0 | block | a toy block | -20 | -26.0 | -40.8 | +0.00 |
| 92 | 40.800 | 1224.0 | block | a toy block | -20 | -26.0 | -40.8 | +0.00 |
| 93 | 42.200 | 1266.0 | splash | a small wave pushes one out | -15 | -21.0 | -35.8 | +0.00 |
| 94 | 42.467 | 1274.0 | block | the stack comes down | -17 | -23.0 | -37.8 | +0.00 |
| 95 | 42.600 | 1278.0 | block | the stack comes down | -17 | -23.0 | -37.8 | +0.00 |
| 96 | 42.733 | 1282.0 | block | the stack comes down | -17 | -23.0 | -37.8 | +0.00 |
| 97 | 42.900 | 1287.0 | bed_play (bed, integrated) | the play room | -38 | -38.0 | -52.8 | +0.00 |
| 98 | 42.900 | 1287.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 99 | 43.300 | 1299.0 | tug | tugging at the piece | -24 | -30.0 | -44.8 | +0.00 |
| 100 | 43.800 | 1314.0 | tug | tugging at the piece | -24 | -30.0 | -44.8 | +0.00 |
| 101 | 44.300 | 1329.0 | tug | tugging at the piece | -24 | -30.0 | -44.8 | +0.00 |
| 102 | 44.800 | 1344.0 | tug | tugging at the piece | -24 | -30.0 | -44.8 | +0.00 |
| 103 | 45.433 | 1363.0 | bed_card (bed, integrated) | the explainer card | -37 | -37.0 | -51.8 | +0.00 |
| 104 | 45.433 | 1363.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 105 | 45.500 | 1365.0 | strain | the sea pulls | -23 | -29.0 | -43.8 | +0.00 |
| 106 | 46.567 | 1397.0 | grab | the neighbours grab hold | -20 | -26.0 | -40.8 | +0.00 |
| 107 | 46.667 | 1400.0 | grab | the neighbours grab hold | -20 | -26.0 | -40.8 | +0.00 |
| 108 | 46.767 | 1403.0 | grab | the neighbours grab hold | -20 | -26.0 | -40.8 | +0.00 |
| 109 | 46.867 | 1406.0 | grab | the neighbours grab hold | -20 | -26.0 | -40.8 | +0.00 |
| 110 | 47.533 | 1426.0 | bed_sea (bed, integrated) | the reef on a calm day: swell and gulls | -30 | -30.0 | -44.8 | +0.00 |
| 111 | 47.533 | 1426.0 | whoosh_xfade | crossfade into shot 19 | -21 | -27.0 | -41.8 | +0.00 |
| 112 | 48.833 | 1465.0 | wave | a breaker bursts on the rock | -14 | -20.0 | -34.8 | +0.00 |
| 113 | 49.433 | 1483.0 | ringknock | the whole ring jolts and settles | -16 | -22.0 | -36.8 | +0.00 |
| 114 | 50.000 | 1500.0 | bed_gale (bed, integrated) | the storm: swell, howling wind, rain | -27 | -27.0 | -41.8 | +0.00 |
| 115 | 50.000 | 1500.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 116 | 50.267 | 1508.0 | wave | a breaker bursts on the rock | -16 | -22.0 | -36.8 | +0.00 |
| 117 | 51.600 | 1548.0 | crumble | the rock crumbles | -20 | -26.0 | -40.8 | +0.00 |
| 118 | 51.600 | 1548.0 | wave | a breaker bursts on the rock | -16 | -22.0 | -36.8 | +0.00 |
| 119 | 51.900 | 1557.0 | crumble | the rock crumbles | -20 | -26.0 | -40.8 | +0.00 |
| 120 | 52.200 | 1566.0 | crumble | the rock crumbles | -20 | -26.0 | -40.8 | +0.00 |
| 121 | 52.500 | 1575.0 | crumble | the rock crumbles | -20 | -26.0 | -40.8 | +0.00 |
| 122 | 52.600 | 1578.0 | wave | a breaker bursts on the rock | -16 | -22.0 | -36.8 | +0.00 |
| 123 | 53.567 | 1607.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 124 | 54.467 | 1634.0 | great_wave2 | a breaker bursts on the rock | -11 | -17.0 | -31.8 | +0.00 |
| 125 | 55.300 | 1659.0 | rattle | everything on the tower rattles | -20 | -26.0 | -40.8 | +0.00 |
| 126 | 56.033 | 1681.0 | bed_sea (bed, integrated) | the reef on a calm day: swell and gulls | -30 | -30.0 | -44.8 | +0.00 |
| 127 | 56.033 | 1681.0 | whoosh_xfade | crossfade into shot 22 | -21 | -27.0 | -41.8 | +0.00 |
| 128 | 56.267 | 1688.0 | rise | the new lighthouse goes up | -20 | -26.0 | -40.8 | +0.00 |
| 129 | 57.833 | 1735.0 | creak | the hoist | -23 | -29.0 | -43.8 | +0.00 |
| 130 | 59.033 | 1771.0 | bed_hoe (bed, integrated) | the Hoe: breeze and birds | -32 | -32.0 | -46.8 | +0.00 |
| 131 | 59.033 | 1771.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 132 | 60.167 | 1805.0 | land | the top half lands on its plinth | -13 | -19.0 | -33.8 | +0.00 |
| 133 | 60.367 | 1811.0 | cheer | the crowd is pleased | -23 | -29.0 | -43.8 | +0.00 |
| 134 | 60.767 | 1823.0 | bed_sea (bed, integrated) | the reef on a calm day: swell and gulls | -30 | -30.0 | -44.8 | +0.00 |
| 135 | 60.767 | 1823.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 136 | 60.967 | 1829.0 | strain | heaving on the ropes | -23 | -29.0 | -43.8 | +0.00 |
| 137 | 61.567 | 1847.0 | strain | heaving on the ropes | -23 | -29.0 | -43.8 | +0.00 |
| 138 | 62.167 | 1865.0 | strain | heaving on the ropes | -23 | -29.0 | -43.8 | +0.00 |
| 139 | 63.400 | 1902.0 | droop | they give up | -21 | -27.0 | -41.8 | +0.00 |
| 140 | 63.733 | 1912.0 | bed_dusk (bed, integrated) | the reef at sunset | -30 | -30.0 | -44.8 | +0.00 |
| 141 | 63.733 | 1912.0 | whoosh_xfade | crossfade into shot 25 | -21 | -27.0 | -41.8 | +0.00 |
| 142 | 64.100 | 1923.0 | gull | the gulls on the stump | -21 | -27.0 | -41.8 | +0.00 |
| 143 | 65.967 | 1979.0 | gull | the gulls on the stump | -21 | -27.0 | -41.8 | +0.00 |
| 144 | 66.333 | 1990.0 | gull | the gulls on the stump | -21 | -27.0 | -41.8 | +0.00 |
