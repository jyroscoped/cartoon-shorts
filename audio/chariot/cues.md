# chariot - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/chariot/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,112,000 samples = 64.833 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.2 LU, max momentary -10.8 LUFS, max short-term -14.2 LUFS
- Stems: voice -14.6 LUFS, music -25.5 LUFS, sfx -39.4 LUFS (voice gain +6.07 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.51 dB, active (>0.1 dB) on 16.21 % of samples, >0.5 dB on 7.68 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.2 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.6 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1-2) | 0.00-5.33 | -14.7 | -24.6 | -36.9 | -24.4 | 9.6 | 8.7 | 5.3 |
| stevin (3-5) | 5.33-14.67 | -14.3 | -24.8 | -41.7 | -24.7 | 10.4 | 9.6 | 5.6 |
| coast (6-7) | 14.67-21.67 | -14.5 | -25.0 | -40.5 | -24.9 | 10.4 | 10.2 | 5.5 |
| race (8-11) | 21.67-30.80 | -14.6 | -25.1 | -37.6 | -24.9 | 10.3 | 10.5 | 5.5 |
| science (12-15) | 30.80-43.47 | -14.9 | -26.9 | -41.3 | -26.8 | 11.9 | 12.4 | 6.1 |
| route (16-18) | 43.47-54.83 | -14.9 | -25.8 | -41.1 | -25.7 | 10.9 | 11.0 | 5.5 |
| lost (19-21) | 54.83-60.10 | -14.2 | -25.7 | -40.9 | -25.6 | 11.4 | 10.9 | 6.5 |
| ending (22) | 60.10-64.83 | -14.3 | -24.3 | -41.9 | -24.2 | 9.9 | 11.8 | 7.3 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, stevin -10.5, coast -10.5, race -10.5, science -12.0, route -11.0, lost -11.5, ending -10.0. Applied section gains (dB): hook -12.0, stevin -9.6, coast -9.9, race -10.4, science -9.5, route -10.5, lost -8.7, ending -11.6.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: the full band racing the horse, the tune on horn and fife, a stab + cymbal on 'horse', a roll into the flash |
| 5.38 | 162 | stevin: plucked tune on the beach, glock on 'engineer'; musicbox in the study, glock on 'Orange' and 'maths'; plucks and glock under the idea card |
| 14.72 | 442 | coast: the tune on fife over a light oom-pah, glock on 'flat' and 'guests' |
| 21.72 | 652 | race: a climb as the sails fill, stab + cymbal on 'going', the band at full sail with the tune on horn, a stab on 'left', glock on 'tired', a falling stab on 'unluckily', a tremolo to 'stop' |
| 30.88 | 926 | science: pads and plucks under the air and umbrella cards, a stab on 'drag', glock on 'side', a climb to a stab on 'pushes' |
| 43.52 | 1306 | route: the band and fife up the coast, glock on 'Petten' and 'hours'; the tune on horn for the prints, a horn and glock on 'famous' |
| 54.88 | 1646 | lost: tiptoe plucks for 'what happened', a wilting horn on 'lost'; musicbox for the model |
| 60.15 | 1804 | ending: the tune home on horn and fife as the wagon rolls off, a two-note button on 'downwind' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_roll (bed, integrated) | aboard the racing wagon: wheel rumble, creaks, wind in the sails, the pennant | -29 | -29.0 | -43.6 | +0.00 |
| 2 | 0.133 | 4.0 | gallop | a horse at full gallop beside the wagon | -17 | -23.0 | -37.6 | +0.00 |
| 3 | 2.500 | 75.0 | laugh | the guests whoop as they pass the horse | -19 | -25.0 | -39.6 | +0.00 |
| 4 | 3.100 | 93.0 | whinny | the horse falls behind | -20 | -26.0 | -40.6 | +0.00 |
| 5 | 3.833 | 115.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 6 | 4.033 | 121.0 | canvas | the sail full of wind | -19 | -25.0 | -39.6 | +0.00 |
| 7 | 4.600 | 138.0 | gust | a gust of wind | -18 | -24.0 | -38.6 | +0.00 |
| 8 | 5.200 | 156.0 | amb_beach (bed, integrated) | the beach by day: surf, gulls, sea wind | -31 | -31.0 | -45.6 | +0.00 |
| 9 | 5.200 | 156.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 10 | 5.333 | 160.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.6 | +0.00 |
| 11 | 6.667 | 200.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 12 | 6.733 | 202.0 | pop | the dividers bubble | -20 | -26.0 | -40.6 | +0.00 |
| 13 | 7.567 | 227.0 | pop | the cog bubble | -20 | -26.0 | -40.6 | +0.00 |
| 14 | 8.067 | 242.0 | amb_study (bed, integrated) | Stevin's study: room tone, a slow clock | -35 | -35.0 | -49.6 | +0.00 |
| 15 | 8.200 | 246.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.6 | +0.00 |
| 16 | 10.800 | 324.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 17 | 10.867 | 326.0 | chalk | chalk on the slate | -24 | -30.0 | -44.6 | +0.00 |
| 18 | 11.267 | 338.0 | pop | the maths bubble | -20 | -26.0 | -40.6 | +0.00 |
| 19 | 12.800 | 384.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 20 | 12.933 | 388.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.6 | +0.00 |
| 21 | 13.000 | 390.0 | pop | card 5 | -19 | -25.0 | -39.6 | +0.00 |
| 22 | 13.333 | 400.0 | swish | the sail appears | -22 | -28.0 | -42.6 | +0.00 |
| 23 | 14.100 | 423.0 | tick | the wheels | -20 | -26.0 | -40.6 | +0.00 |
| 24 | 14.367 | 431.0 | chime | a sail wagon | -21 | -27.0 | -41.6 | +0.00 |
| 25 | 14.533 | 436.0 | amb_windy (bed, integrated) | the open coast: surf and a strong wind | -30 | -30.0 | -44.6 | +0.00 |
| 26 | 14.667 | 440.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.6 | +0.00 |
| 27 | 17.267 | 518.0 | pop | the beach bubble | -21 | -27.0 | -41.6 | +0.00 |
| 28 | 18.000 | 540.0 | gust | the endless wind | -17 | -23.0 | -37.6 | +0.00 |
| 29 | 18.400 | 552.0 | amb_beach (bed, integrated) | the beach by day: surf, gulls, sea wind | -31 | -31.0 | -45.6 | +0.00 |
| 30 | 18.533 | 556.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.6 | +0.00 |
| 31 | 19.300 | 579.0 | creak | the deck creaks as the prince climbs on | -21 | -27.0 | -41.6 | +0.00 |
| 32 | 20.567 | 617.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 33 | 20.633 | 619.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 34 | 20.700 | 621.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 35 | 20.767 | 623.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 36 | 20.833 | 625.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 37 | 20.900 | 627.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 38 | 20.967 | 629.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 39 | 21.033 | 631.0 | pop | a guest pops aboard | -22 | -28.0 | -42.6 | +0.00 |
| 40 | 21.100 | 633.0 | laugh | the guests chatter and laugh | -21 | -27.0 | -41.6 | +0.00 |
| 41 | 21.533 | 646.0 | amb_roll (bed, integrated) | aboard the racing wagon: wheel rumble, creaks, wind in the sails, the pennant | -29 | -29.0 | -43.6 | +0.00 |
| 42 | 21.833 | 655.0 | canvas | the sails fill with a thump | -17 | -23.0 | -37.6 | +0.00 |
| 43 | 23.200 | 696.0 | creak | the wheels creak into motion | -17 | -23.0 | -37.6 | +0.00 |
| 44 | 24.433 | 733.0 | rise | really got going | -20 | -26.0 | -40.6 | +0.00 |
| 45 | 24.500 | 735.0 | laugh | the guests whoop | -18 | -24.0 | -38.6 | +0.00 |
| 46 | 24.867 | 746.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 47 | 25.000 | 750.0 | gallop | horses galloping alongside | -16 | -22.0 | -36.6 | +0.00 |
| 48 | 26.533 | 796.0 | whinny | the horses tire | -19 | -25.0 | -39.6 | +0.00 |
| 49 | 26.967 | 809.0 | snort | a winded snort | -21 | -27.0 | -41.6 | +0.00 |
| 50 | 27.267 | 818.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 51 | 28.267 | 848.0 | chime | the wind never tires | -22 | -28.0 | -42.6 | +0.00 |
| 52 | 28.733 | 862.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 53 | 29.467 | 884.0 | gasp | the guests gasp | -20 | -26.0 | -40.6 | +0.00 |
| 54 | 30.300 | 909.0 | pop | the stop bubble | -20 | -26.0 | -40.6 | +0.00 |
| 55 | 30.433 | 913.0 | slide | it can't tell when to stop | -22 | -28.0 | -42.6 | +0.00 |
| 56 | 30.667 | 920.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 57 | 30.800 | 924.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.6 | +0.00 |
| 58 | 30.867 | 926.0 | pop | card 12 | -19 | -25.0 | -39.6 | +0.00 |
| 59 | 32.900 | 987.0 | swish | air on the move | -22 | -28.0 | -42.6 | +0.00 |
| 60 | 33.367 | 1001.0 | scrape | the box is shoved | -20 | -26.0 | -40.6 | +0.00 |
| 61 | 34.733 | 1042.0 | canvas | the umbrella opens | -20 | -26.0 | -40.6 | +0.00 |
| 62 | 34.733 | 1042.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.6 | +0.00 |
| 63 | 34.800 | 1044.0 | pop | card 13 | -19 | -25.0 | -39.6 | +0.00 |
| 64 | 35.600 | 1068.0 | gust | a gale | -17 | -23.0 | -37.6 | +0.00 |
| 65 | 36.767 | 1103.0 | scrape | dragged down the street | -20 | -26.0 | -40.6 | +0.00 |
| 66 | 37.900 | 1137.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.6 | +0.00 |
| 67 | 37.967 | 1139.0 | pop | card 14 | -19 | -25.0 | -39.6 | +0.00 |
| 68 | 39.533 | 1186.0 | swish | turned on its side | -21 | -27.0 | -41.6 | +0.00 |
| 69 | 40.000 | 1200.0 | chime | it's a sail | -21 | -27.0 | -41.6 | +0.00 |
| 70 | 40.467 | 1214.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.6 | +0.00 |
| 71 | 40.533 | 1216.0 | pop | card 15 | -19 | -25.0 | -39.6 | +0.00 |
| 72 | 41.867 | 1256.0 | gust | more air | -20 | -26.0 | -40.6 | +0.00 |
| 73 | 42.900 | 1287.0 | thump | pushes harder | -18 | -24.0 | -38.6 | +0.00 |
| 74 | 43.333 | 1300.0 | amb_roll (bed, integrated) | aboard the racing wagon: wheel rumble, creaks, wind in the sails, the pennant | -29 | -29.0 | -43.6 | +0.00 |
| 75 | 43.467 | 1304.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.6 | +0.00 |
| 76 | 44.000 | 1320.0 | hiss | wheels over wet sand | -22 | -28.0 | -42.6 | +0.00 |
| 77 | 46.433 | 1393.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 78 | 46.567 | 1397.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.6 | +0.00 |
| 79 | 46.633 | 1399.0 | pop | card 17 | -19 | -25.0 | -39.6 | +0.00 |
| 80 | 48.200 | 1446.0 | ding | Petten | -20 | -26.0 | -40.6 | +0.00 |
| 81 | 50.100 | 1503.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 82 | 50.200 | 1506.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 83 | 50.300 | 1509.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 84 | 50.400 | 1512.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 85 | 50.500 | 1515.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 86 | 50.600 | 1518.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 87 | 50.700 | 1521.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 88 | 50.800 | 1524.0 | tick | the clock hand sweeps round | -23 | -29.0 | -43.6 | +0.00 |
| 89 | 50.933 | 1528.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.6 | +0.00 |
| 90 | 51.000 | 1530.0 | pop | card 18 | -19 | -25.0 | -39.6 | +0.00 |
| 91 | 51.100 | 1533.0 | rustle | the prints fan out | -21 | -27.0 | -41.6 | +0.00 |
| 92 | 54.167 | 1625.0 | chime | the prince's ride was famous | -20 | -26.0 | -40.6 | +0.00 |
| 93 | 54.700 | 1641.0 | amb_beach (bed, integrated) | the beach by day: surf, gulls, sea wind | -31 | -31.0 | -45.6 | +0.00 |
| 94 | 54.833 | 1645.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.6 | +0.00 |
| 95 | 55.067 | 1652.0 | pop | the question bubble | -20 | -26.0 | -40.6 | +0.00 |
| 96 | 56.867 | 1706.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 97 | 57.200 | 1716.0 | boing | somebody lost it | -19 | -25.0 | -39.6 | +0.00 |
| 98 | 57.667 | 1730.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 99 | 57.800 | 1734.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.6 | +0.00 |
| 100 | 57.867 | 1736.0 | pop | card 21 | -19 | -25.0 | -39.6 | +0.00 |
| 101 | 57.933 | 1738.0 | tink | the glass case | -22 | -28.0 | -42.6 | +0.00 |
| 102 | 59.967 | 1799.0 | amb_golden (bed, integrated) | the beach at golden hour: soft surf, a breeze | -32 | -32.0 | -46.6 | +0.00 |
| 103 | 60.100 | 1803.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.6 | +0.00 |
| 104 | 61.100 | 1833.0 | creak | the wagon rolls away by itself | -19 | -25.0 | -39.6 | +0.00 |
| 105 | 62.667 | 1880.0 | laugh | Stevin and the prince laugh | -19 | -25.0 | -39.6 | +0.00 |
| 106 | 62.867 | 1886.0 | chime | the check | -21 | -27.0 | -41.6 | +0.00 |
