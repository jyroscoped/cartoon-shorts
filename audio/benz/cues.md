# benz - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/benz/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,200,000 samples = 66.667 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.6 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.8 LUFS, music -25.2 LUFS, sfx -38.8 LUFS (voice gain +5.83 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 4.95 dB, active (>0.1 dB) on 15.80 % of samples, >0.5 dB on 7.26 %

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
| hook (1-2) | 0.00-4.60 | -14.9 | -24.9 | -39.7 | -24.8 | 9.9 | 9.7 | 5.9 |
| proud (3-4) | 4.60-9.10 | -14.9 | -25.4 | -42.0 | -25.3 | 10.4 | 10.0 | 6.7 |
| paid (5-5) | 9.10-12.20 | -14.0 | -24.5 | -39.4 | -24.4 | 10.4 | 10.6 | 6.4 |
| leave (6-7) | 12.20-17.47 | -14.7 | -24.7 | -39.8 | -24.6 | 9.9 | 8.2 | 5.0 |
| tests (8-9) | 17.47-21.07 | -14.6 | -25.1 | -36.3 | -24.8 | 10.2 | 8.5 | 6.4 |
| fixes (10-11) | 21.07-25.33 | -14.5 | -25.5 | -37.9 | -25.3 | 10.7 | 10.0 | 7.5 |
| hills (12-13) | 25.33-30.97 | -14.8 | -25.3 | -38.0 | -25.1 | 10.3 | 11.4 | 4.0 |
| cobbler (14-14) | 30.97-34.80 | -14.6 | -25.1 | -39.0 | -24.9 | 10.3 | 8.9 | 5.5 |
| water (15-17) | 34.80-41.57 | -15.1 | -26.1 | -37.8 | -25.9 | 10.9 | 10.9 | 7.8 |
| explain (18-20) | 41.57-50.77 | -15.1 | -26.1 | -39.5 | -25.9 | 10.8 | 11.0 | 5.5 |
| sweat (21-22) | 50.77-54.70 | -14.2 | -24.7 | -38.4 | -24.5 | 10.3 | 10.5 | 4.9 |
| arrive (23-24) | 54.70-58.33 | -14.0 | -24.5 | -39.4 | -24.4 | 10.4 | 10.3 | 4.8 |
| ending (25-27) | 58.33-66.67 | -14.9 | -24.9 | -40.5 | -24.8 | 9.9 | 11.1 | 4.4 |

## Music map (original tune, G major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, proud -10.5, paid -10.5, leave -10.0, tests -10.5, fixes -11.0, hills -10.5, cobbler -10.5, water -11.0, explain -11.0, sweat -10.5, arrive -10.5, ending -10.0. Applied section gains (dB): hook -7.7, proud -9.3, paid -9.6, leave -11.1, tests -8.4, fixes -7.2, hills -7.5, cobbler -8.7, water -8.7, explain -9.8, sweat -6.7, arrive -8.8, ending -10.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: the road song starts with the engine, tiptoe plucks past the sleeping husband, three winking notes on 'taking the car' |
| 4.60 | 138 | proud: a puffed-up low march for Karl; three sinking notes and a plop on 'nobody wanted one' |
| 9.15 | 274 | paid: glock coins over plucks; a hard stab on 'done' |
| 12.20 | 366 | leave: a music box at dawn; the whole band on 'took the car' and out over the fields |
| 17.47 | 524 | tests: a small march that runs into the hay; the horn wheezes out on 'blocked' |
| 21.07 | 632 | fixes: sly pizzicato, glock on 'hatpin', a three-note flourish on 'garter' |
| 25.33 | 760 | hills: the tune heaves up in low steps; plucks tumble down faster and faster to 'wearing out' |
| 31.02 | 930 | cobbler: a village tune on fife, a run and a cadence for the first brake lining |
| 34.80 | 1044 | water: a panting vamp, the tune on plucks, a rising tremolo to 'boiling', two sinking notes on 'away' |
| 41.57 | 1247 | explain: a ticking vamp, heat climbing by half steps to a dead stop on 'jams'; cool vibes over C for the jacket of water |
| 50.77 | 1523 | sweat: the tune at a run; a laughing turn on 'sweating' |
| 54.70 | 1641 | arrive: a tired music box, then a fanfare on 'made it'; a shocked chord on 'telegram' |
| 58.33 | 1750 | ending: plucks tumble down the list, vibes in the pharmacy, the band back for 'gas station' and a two-chord button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | bed_drive (bed, integrated) | the little engine putting along, iron tyres on the road | -24 | -24.0 | -38.8 | +0.00 |
| 2 | 0.133 | 4.0 | cheer | the boys whoop | -23 | -29.0 | -43.8 | +0.00 |
| 3 | 1.533 | 46.0 | bed_dawn (bed, integrated) | the yard at dawn | -33 | -33.0 | -47.8 | +0.00 |
| 4 | 1.533 | 46.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 5 | 1.733 | 52.0 | snore | Karl snores | -20 | -26.0 | -40.8 | +0.00 |
| 6 | 1.800 | 54.0 | tiptoe | tiptoe steps on the cobbles | -26 | -32.0 | -46.8 | +0.00 |
| 7 | 2.200 | 66.0 | creak | a wheel creaks | -26 | -32.0 | -46.8 | +0.00 |
| 8 | 2.367 | 71.0 | tiptoe | tiptoe steps on the cobbles | -26 | -32.0 | -46.8 | +0.00 |
| 9 | 2.933 | 88.0 | tiptoe | tiptoe steps on the cobbles | -26 | -32.0 | -46.8 | +0.00 |
| 10 | 3.067 | 92.0 | creak | another creak | -25 | -31.0 | -45.8 | +0.00 |
| 11 | 3.500 | 105.0 | tiptoe | tiptoe steps on the cobbles | -26 | -32.0 | -46.8 | +0.00 |
| 12 | 3.533 | 106.0 | snore | Karl snores on | -20 | -26.0 | -40.8 | +0.00 |
| 13 | 4.067 | 122.0 | tiptoe | tiptoe steps on the cobbles | -26 | -32.0 | -46.8 | +0.00 |
| 14 | 4.600 | 138.0 | bed_town (bed, integrated) | the yard by day | -31 | -31.0 | -45.8 | +0.00 |
| 15 | 4.600 | 138.0 | flash | white flash out of the hook: whoosh + low boom | -13 | -19.0 | -33.8 | +0.00 |
| 16 | 4.600 | 138.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 17 | 4.867 | 146.0 | step | people walking by | -27 | -33.0 | -47.8 | +0.00 |
| 18 | 5.333 | 160.0 | step | people walking by | -27 | -33.0 | -47.8 | +0.00 |
| 19 | 5.800 | 174.0 | step | people walking by | -27 | -33.0 | -47.8 | +0.00 |
| 20 | 6.267 | 188.0 | step | people walking by | -27 | -33.0 | -47.8 | +0.00 |
| 21 | 6.533 | 196.0 | chime | ta-da | -23 | -29.0 | -43.8 | +0.00 |
| 22 | 6.733 | 202.0 | step | people walking by | -27 | -33.0 | -47.8 | +0.00 |
| 23 | 7.200 | 216.0 | step | people walking by | -27 | -33.0 | -47.8 | +0.00 |
| 24 | 7.933 | 238.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 25 | 8.400 | 252.0 | droop | his smile falls | -21 | -27.0 | -41.8 | +0.00 |
| 26 | 9.100 | 273.0 | bed_room (bed, integrated) | the living room | -38 | -38.0 | -52.8 | +0.00 |
| 27 | 9.100 | 273.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 28 | 9.867 | 296.0 | purse | the purse clicks open | -21 | -27.0 | -41.8 | +0.00 |
| 29 | 10.333 | 310.0 | pop | the bubble with the car | -20 | -26.0 | -40.8 | +0.00 |
| 30 | 10.367 | 311.0 | coin | coins on the table | -22 | -28.0 | -42.8 | +0.00 |
| 31 | 10.533 | 316.0 | coin | coins on the table | -22 | -28.0 | -42.8 | +0.00 |
| 32 | 10.700 | 321.0 | coin | coins on the table | -22 | -28.0 | -42.8 | +0.00 |
| 33 | 10.867 | 326.0 | coin | coins on the table | -22 | -28.0 | -42.8 | +0.00 |
| 34 | 11.033 | 331.0 | coin | coins on the table | -22 | -28.0 | -42.8 | +0.00 |
| 35 | 11.200 | 336.0 | coin | coins on the table | -22 | -28.0 | -42.8 | +0.00 |
| 36 | 11.567 | 347.0 | knock | enough | -17 | -23.0 | -37.8 | +0.00 |
| 37 | 12.200 | 366.0 | bed_dawn2 (bed, integrated) | the yard at dawn | -32 | -32.0 | -46.8 | +0.00 |
| 38 | 12.200 | 366.0 | whoosh_xfade | crossfade into shot 6 | -22 | -28.0 | -42.8 | +0.00 |
| 39 | 12.467 | 374.0 | snore | Karl is still asleep | -21 | -27.0 | -41.8 | +0.00 |
| 40 | 14.067 | 422.0 | snore | and still | -22 | -28.0 | -42.8 | +0.00 |
| 41 | 14.533 | 436.0 | crank | the flywheel is swung | -20 | -26.0 | -40.8 | +0.00 |
| 42 | 14.800 | 444.0 | start | the engine catches and the car pulls away | -15 | -21.0 | -35.8 | +0.00 |
| 43 | 15.000 | 450.0 | cheer | off they go | -22 | -28.0 | -42.8 | +0.00 |
| 44 | 15.667 | 470.0 | bed_drivefar (bed, integrated) | the car far off in the fields | -28 | -28.0 | -42.8 | +0.00 |
| 45 | 15.667 | 470.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 46 | 17.467 | 524.0 | bed_town2 (bed, integrated) | the yard by day | -31 | -31.0 | -45.8 | +0.00 |
| 47 | 17.467 | 524.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 48 | 17.533 | 526.0 | putt | Karl's little test drive | -18 | -24.0 | -38.8 | +0.00 |
| 49 | 18.400 | 552.0 | hay | into the hay | -13 | -19.0 | -33.8 | +0.00 |
| 50 | 18.600 | 558.0 | boing | he bounces | -22 | -28.0 | -42.8 | +0.00 |
| 51 | 19.167 | 575.0 | bed_country (bed, integrated) | the country road: breeze and birds | -30 | -30.0 | -44.8 | +0.00 |
| 52 | 19.167 | 575.0 | whoosh_xfade | crossfade into shot 9 | -22 | -28.0 | -42.8 | +0.00 |
| 53 | 19.233 | 577.0 | putt | rolling along | -18 | -24.0 | -38.8 | +0.00 |
| 54 | 20.167 | 605.0 | cough | the engine chokes and dies | -13 | -19.0 | -33.8 | +0.00 |
| 55 | 20.667 | 620.0 | hiss | a last breath of steam | -22 | -28.0 | -42.8 | +0.00 |
| 56 | 21.067 | 632.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 57 | 21.233 | 637.0 | poke | poking in the pipe | -20 | -26.0 | -40.8 | +0.00 |
| 58 | 21.500 | 645.0 | poke | poking in the pipe | -20 | -26.0 | -40.8 | +0.00 |
| 59 | 21.533 | 646.0 | plop | the dirt pops out | -15 | -21.0 | -35.8 | +0.00 |
| 60 | 22.000 | 660.0 | ting | the hatpin | -18 | -24.0 | -38.8 | +0.00 |
| 61 | 22.567 | 677.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 62 | 22.700 | 681.0 | spark | the bare wire sparks | -20 | -26.0 | -40.8 | +0.00 |
| 63 | 23.133 | 694.0 | spark | the bare wire sparks | -20 | -26.0 | -40.8 | +0.00 |
| 64 | 23.567 | 707.0 | spark | the bare wire sparks | -20 | -26.0 | -40.8 | +0.00 |
| 65 | 24.067 | 722.0 | spark | the bare wire sparks | -20 | -26.0 | -40.8 | +0.00 |
| 66 | 24.500 | 735.0 | spark | the bare wire sparks | -20 | -26.0 | -40.8 | +0.00 |
| 67 | 24.767 | 743.0 | zip | the garter goes round | -18 | -24.0 | -38.8 | +0.00 |
| 68 | 24.900 | 747.0 | boing | elastic snap | -19 | -25.0 | -39.8 | +0.00 |
| 69 | 25.333 | 760.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 70 | 25.400 | 762.0 | strain | the engine labours uphill | -19 | -25.0 | -39.8 | +0.00 |
| 71 | 25.533 | 766.0 | step | pushing feet on gravel | -23 | -29.0 | -43.8 | +0.00 |
| 72 | 26.067 | 782.0 | step | pushing feet on gravel | -23 | -29.0 | -43.8 | +0.00 |
| 73 | 26.600 | 798.0 | step | pushing feet on gravel | -23 | -29.0 | -43.8 | +0.00 |
| 74 | 27.133 | 814.0 | step | pushing feet on gravel | -23 | -29.0 | -43.8 | +0.00 |
| 75 | 27.633 | 829.0 | grunt | heave | -20 | -26.0 | -40.8 | +0.00 |
| 76 | 27.667 | 830.0 | step | pushing feet on gravel | -23 | -29.0 | -43.8 | +0.00 |
| 77 | 28.167 | 845.0 | bed_down (bed, integrated) | downhill, faster and faster | -25 | -25.0 | -39.8 | +0.00 |
| 78 | 28.167 | 845.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 79 | 28.867 | 866.0 | yelp | too fast | -18 | -24.0 | -38.8 | +0.00 |
| 80 | 29.500 | 885.0 | squeal | the wooden brakes rub and smoke | -19 | -25.0 | -39.8 | +0.00 |
| 81 | 30.500 | 915.0 | sizzle | they are burning | -22 | -28.0 | -42.8 | +0.00 |
| 82 | 30.967 | 929.0 | bed_town3 (bed, integrated) | the village street | -31 | -31.0 | -45.8 | +0.00 |
| 83 | 30.967 | 929.0 | whoosh_xfade | crossfade into shot 14 | -22 | -28.0 | -42.8 | +0.00 |
| 84 | 32.700 | 981.0 | tap | the shoemaker's hammer | -18 | -24.0 | -38.8 | +0.00 |
| 85 | 32.967 | 989.0 | tap | the shoemaker's hammer | -18 | -24.0 | -38.8 | +0.00 |
| 86 | 33.233 | 997.0 | tap | the shoemaker's hammer | -18 | -24.0 | -38.8 | +0.00 |
| 87 | 33.500 | 1005.0 | tap | the shoemaker's hammer | -18 | -24.0 | -38.8 | +0.00 |
| 88 | 33.767 | 1013.0 | tap | the shoemaker's hammer | -18 | -24.0 | -38.8 | +0.00 |
| 89 | 33.833 | 1015.0 | pop | the brake up close | -20 | -26.0 | -40.8 | +0.00 |
| 90 | 34.200 | 1026.0 | ting | done | -20 | -26.0 | -40.8 | +0.00 |
| 91 | 34.800 | 1044.0 | bed_idle (bed, integrated) | the hot engine labouring | -26 | -26.0 | -40.8 | +0.00 |
| 92 | 34.800 | 1044.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 93 | 35.700 | 1071.0 | pop | the bubble with the glass | -20 | -26.0 | -40.8 | +0.00 |
| 94 | 36.267 | 1088.0 | pant | a thirsty wheeze | -21 | -27.0 | -41.8 | +0.00 |
| 95 | 36.800 | 1104.0 | bed_town4 (bed, integrated) | the village pump | -31 | -31.0 | -45.8 | +0.00 |
| 96 | 36.800 | 1104.0 | whoosh_xfade | crossfade into shot 16 | -22 | -28.0 | -42.8 | +0.00 |
| 97 | 37.067 | 1112.0 | pour | a bucket of water into the tank | -16 | -22.0 | -36.8 | +0.00 |
| 98 | 39.167 | 1175.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 99 | 39.400 | 1182.0 | pour | another bucket | -20 | -26.0 | -40.8 | +0.00 |
| 100 | 39.667 | 1190.0 | boil | it starts to bubble | -18 | -24.0 | -38.8 | +0.00 |
| 101 | 40.000 | 1200.0 | steam | steam roars out of the tank | -16 | -22.0 | -36.8 | +0.00 |
| 102 | 40.900 | 1227.0 | drip | the bucket is empty | -19 | -25.0 | -39.8 | +0.00 |
| 103 | 41.233 | 1237.0 | drip | one last drop | -19 | -25.0 | -39.8 | +0.00 |
| 104 | 41.567 | 1247.0 | bed_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 105 | 41.567 | 1247.0 | whoosh_xfade | crossfade into shot 18 | -22 | -28.0 | -42.8 | +0.00 |
| 106 | 42.333 | 1270.0 | flare | heat bursts out | -20 | -26.0 | -40.8 | +0.00 |
| 107 | 42.467 | 1274.0 | flare | heat bursts out | -20 | -26.0 | -40.8 | +0.00 |
| 108 | 42.600 | 1278.0 | flare | heat bursts out | -20 | -26.0 | -40.8 | +0.00 |
| 109 | 42.733 | 1282.0 | flare | heat bursts out | -20 | -26.0 | -40.8 | +0.00 |
| 110 | 42.867 | 1286.0 | flare | heat bursts out | -20 | -26.0 | -40.8 | +0.00 |
| 111 | 43.467 | 1304.0 | pip | one small push | -19 | -25.0 | -39.8 | +0.00 |
| 112 | 44.000 | 1320.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 113 | 44.133 | 1324.0 | piston | the piston slides | -24 | -30.0 | -44.8 | +0.00 |
| 114 | 44.533 | 1336.0 | fire | it gets hotter | -21 | -27.0 | -41.8 | +0.00 |
| 115 | 44.633 | 1339.0 | piston | the piston slides | -24 | -30.0 | -44.8 | +0.00 |
| 116 | 45.133 | 1354.0 | piston | the piston slides | -24 | -30.0 | -44.8 | +0.00 |
| 117 | 45.633 | 1369.0 | piston | the piston slides | -24 | -30.0 | -44.8 | +0.00 |
| 118 | 45.733 | 1372.0 | swell | the metal swells | -21 | -27.0 | -41.8 | +0.00 |
| 119 | 46.133 | 1384.0 | piston | the piston slides | -24 | -30.0 | -44.8 | +0.00 |
| 120 | 46.467 | 1394.0 | jam | it jams | -13 | -19.0 | -33.8 | +0.00 |
| 121 | 47.100 | 1413.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 122 | 47.267 | 1418.0 | piston | sliding easily again | -26 | -32.0 | -46.8 | +0.00 |
| 123 | 47.767 | 1433.0 | piston | sliding easily again | -26 | -32.0 | -46.8 | +0.00 |
| 124 | 47.967 | 1439.0 | zip | the jacket of water goes on | -18 | -24.0 | -38.8 | +0.00 |
| 125 | 48.267 | 1448.0 | piston | sliding easily again | -26 | -32.0 | -46.8 | +0.00 |
| 126 | 48.500 | 1455.0 | bubbles | cool water | -21 | -27.0 | -41.8 | +0.00 |
| 127 | 48.767 | 1463.0 | piston | sliding easily again | -26 | -32.0 | -46.8 | +0.00 |
| 128 | 49.267 | 1478.0 | piston | sliding easily again | -26 | -32.0 | -46.8 | +0.00 |
| 129 | 49.333 | 1480.0 | steam | steam lifts the heat away | -20 | -26.0 | -40.8 | +0.00 |
| 130 | 49.767 | 1493.0 | piston | sliding easily again | -26 | -32.0 | -46.8 | +0.00 |
| 131 | 50.767 | 1523.0 | bed_country2 (bed, integrated) | the country road today | -30 | -30.0 | -44.8 | +0.00 |
| 132 | 50.767 | 1523.0 | whoosh_xfade | crossfade into shot 21 | -22 | -28.0 | -42.8 | +0.00 |
| 133 | 50.833 | 1525.0 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 134 | 51.083 | 1532.5 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 135 | 51.333 | 1540.0 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 136 | 51.583 | 1547.5 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 137 | 51.800 | 1554.0 | drip | sweat flies | -20 | -26.0 | -40.8 | +0.00 |
| 138 | 51.833 | 1555.0 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 139 | 52.083 | 1562.5 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 140 | 52.333 | 1570.0 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 141 | 52.583 | 1577.5 | run | running feet | -21 | -27.0 | -41.8 | +0.00 |
| 142 | 52.733 | 1582.0 | bed_idle2 (bed, integrated) | the car, sweating but fine | -27 | -27.0 | -41.8 | +0.00 |
| 143 | 52.733 | 1582.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 144 | 54.000 | 1620.0 | drip | drops on the tank | -19 | -25.0 | -39.8 | +0.00 |
| 145 | 54.167 | 1625.0 | drip | and more | -20 | -26.0 | -40.8 | +0.00 |
| 146 | 54.200 | 1626.0 | laugh | they laugh | -22 | -28.0 | -42.8 | +0.00 |
| 147 | 54.700 | 1641.0 | bed_night (bed, integrated) | a warm night with crickets | -30 | -30.0 | -44.8 | +0.00 |
| 148 | 54.700 | 1641.0 | whoosh_xfade | crossfade into shot 23 | -22 | -28.0 | -42.8 | +0.00 |
| 149 | 54.767 | 1643.0 | putt | the last few metres | -18 | -24.0 | -38.8 | +0.00 |
| 150 | 55.300 | 1659.0 | brake | the car stops | -24 | -30.0 | -44.8 | +0.00 |
| 151 | 55.933 | 1678.0 | cheer | they made it | -20 | -26.0 | -40.8 | +0.00 |
| 152 | 56.933 | 1708.0 | bed_room2 (bed, integrated) | the living room by lamplight | -38 | -38.0 | -52.8 | +0.00 |
| 153 | 56.933 | 1708.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 154 | 57.000 | 1710.0 | morse | telegraph ticks | -23 | -29.0 | -43.8 | +0.00 |
| 155 | 57.100 | 1713.0 | morse | telegraph ticks | -23 | -29.0 | -43.8 | +0.00 |
| 156 | 57.200 | 1716.0 | morse | telegraph ticks | -23 | -29.0 | -43.8 | +0.00 |
| 157 | 57.300 | 1719.0 | morse | telegraph ticks | -23 | -29.0 | -43.8 | +0.00 |
| 158 | 57.400 | 1722.0 | morse | telegraph ticks | -23 | -29.0 | -43.8 | +0.00 |
| 159 | 57.600 | 1728.0 | gasp | Karl reads it | -19 | -25.0 | -39.8 | +0.00 |
| 160 | 57.700 | 1731.0 | paper | the paper shakes | -22 | -28.0 | -42.8 | +0.00 |
| 161 | 58.333 | 1750.0 | bed_room3 (bed, integrated) | the living room | -38 | -38.0 | -52.8 | +0.00 |
| 162 | 58.333 | 1750.0 | whoosh_xfade | crossfade into shot 25 | -22 | -28.0 | -42.8 | +0.00 |
| 163 | 59.000 | 1770.0 | unroll | the list rolls out to the floor | -16 | -22.0 | -36.8 | +0.00 |
| 164 | 59.700 | 1791.0 | thump | it hits the floor | -20 | -26.0 | -40.8 | +0.00 |
| 165 | 60.367 | 1811.0 | bed_shop (bed, integrated) | the pharmacy | -37 | -37.0 | -51.8 | +0.00 |
| 166 | 60.367 | 1811.0 | whoosh_cut | camera cut accent | -21 | -27.0 | -41.8 | +0.00 |
| 167 | 61.267 | 1838.0 | bottle | a bottle changes hands | -18 | -24.0 | -38.8 | +0.00 |
| 168 | 62.233 | 1867.0 | shopbell | the shop bell | -21 | -27.0 | -41.8 | +0.00 |
| 169 | 62.900 | 1887.0 | bed_dusk (bed, integrated) | the village at sunset | -31 | -31.0 | -45.8 | +0.00 |
| 170 | 62.900 | 1887.0 | whoosh_xfade | crossfade into shot 27 | -22 | -28.0 | -42.8 | +0.00 |
| 171 | 63.000 | 1890.0 | pour | fuel glugs into the tank | -18 | -24.0 | -38.8 | +0.00 |
| 172 | 63.567 | 1907.0 | carpass | a car of today rolls in | -20 | -26.0 | -40.8 | +0.00 |
| 173 | 64.467 | 1934.0 | toot | beep beep | -21 | -27.0 | -41.8 | +0.00 |
| 174 | 64.700 | 1941.0 | brake | it stops behind them | -25 | -31.0 | -45.8 | +0.00 |
| 175 | 65.267 | 1958.0 | cheer | everyone is pleased | -22 | -28.0 | -42.8 | +0.00 |
