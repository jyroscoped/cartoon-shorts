# franklin - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/franklin/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,264,000 samples = 68.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -10.0 LUFS, max short-term -13.5 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -36.9 LUFS (voice gain +6.12 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.39 dB, active (>0.1 dB) on 17.19 % of samples, >0.5 dB on 8.39 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.2 LUFS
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
| hook (1) | 0.00-4.10 | -14.8 | -25.3 | -36.8 | -25.0 | 10.2 | 8.9 | 4.7 |
| london (2) | 4.10-7.13 | -14.2 | -27.6 | -37.4 | -27.1 | 13.0 | 12.8 | 8.5 |
| fleet+deck (3-4) | 7.13-16.03 | -14.5 | -24.8 | -37.7 | -24.6 | 10.0 | 9.5 | 5.1 |
| old writer (5) | 16.03-20.13 | -15.2 | -24.5 | -38.8 | -24.3 | 9.2 | 8.8 | 5.4 |
| march+pour (6-7) | 20.13-28.17 | -14.7 | -25.2 | -36.4 | -25.0 | 10.3 | 11.4 | 4.4 |
| walk (8) | 28.17-31.43 | -14.3 | -23.3 | -36.7 | -23.1 | 8.8 | 8.3 | 5.1 |
| spread (9) | 31.43-36.03 | -14.4 | -25.4 | -34.6 | -24.9 | 10.5 | 9.6 | 4.4 |
| luckily (10) | 36.03-37.97 | -14.2 | -22.2 | -38.9 | -22.2 | 8.0 | 7.2 | 3.8 |
| unluckily (11) | 37.97-43.90 | -14.8 | -25.3 | -36.6 | -25.0 | 10.2 | 9.9 | 5.1 |
| cards (12-14) | 43.90-55.67 | -14.6 | -26.6 | -38.8 | -26.4 | 11.8 | 11.0 | 7.6 |
| rayleigh (15-16) | 55.67-63.20 | -14.7 | -26.2 | -37.4 | -25.9 | 11.2 | 10.3 | 5.8 |
| finale (17) | 63.20-68.00 | -15.7 | -25.6 | -37.0 | -25.3 | 9.6 | 8.3 | 4.7 |

## Music map (original pond tune, D major, 104 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, sea -10.5, pond -10.0, mirror -9.5, unluckily -10.5, science -12.0, rayleigh -11.5, finale -10.0. Applied section gains (dB): hook -11.4, sea -11.3, pond -9.0, mirror -11.5, unluckily -8.6, science -11.7, rayleigh -10.6, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.06 | 2 | hook: a plucked ripple over a Bm pad that stops on 'flattened' for a wide D pad and vibes, glock on 'teaspoon', roll into the flash |
| 4.18 | 125 | sea: the tune on plucks over pads, flute and a rolling tuba from the fleet, glock on 'strangely', a drum on 'overboard', vibes and harp-like plucks for the old writer |
| 20.17 | 605 | pond: a light snare march with the tune on plucks + flute, a rising tick as he pours, a wah-wah horn when it blows back, a quick oompah round to the far side |
| 31.47 | 944 | mirror: a G pad and glock on 'teaspoon', a swelling D pad with a rising glock run as it spreads, the tune broad on flute, cymbal on 'mirror', bright plucks for 'luckily' |
| 38.02 | 1140 | unluckily: a tiptoe tuba and pizzicato in D minor, a brass stab on 'nearby', glock on 'hollow', a sly flute phrase at the puddle |
| 44.02 | 1321 | science: the tune on vibes over a soft pluck pulse and pads, glock as the film spreads, a drum on 'off' |
| 55.77 | 1673 | rayleigh: hushed vibes over pads in the lamp-lit room, a high plucked pulse and glock for the single molecule layer |
| 63.30 | 1899 | finale: the tune warm on flute with low plucks over wide pads, a breath and a climbing pluck line, a two-note button with pad, drum and glock on 'deep' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_windy (bed, integrated) | the choppy pond (hook) | -29 | -29.0 | -43.8 | +0.00 |
| 2 | 0.267 | 8.0 | quack | a duck on the choppy water | -18 | -24.0 | -38.8 | +0.00 |
| 3 | 1.000 | 30.0 | amb_calm (bed, integrated) | the pond gone flat: birds | -31 | -31.0 | -45.8 | +0.00 |
| 4 | 1.100 | 33.0 | calm | flattened: the calm sweeps across the pond | -13 | -19.0 | -33.8 | +0.00 |
| 5 | 2.667 | 80.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 6 | 3.133 | 94.0 | ting | a teaspoon: ting | -13 | -19.0 | -33.8 | +0.00 |
| 7 | 3.400 | 102.0 | pour | the oil pours | -18 | -24.0 | -38.8 | +0.00 |
| 8 | 3.967 | 119.0 | amb_street (bed, integrated) | a London street (shot 2) | -29 | -29.0 | -43.8 | +0.00 |
| 9 | 4.100 | 123.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 10 | 4.300 | 129.0 | step | his steps on the cobbles | -22 | -28.0 | -42.8 | +0.00 |
| 11 | 4.600 | 138.0 | step | his steps on the cobbles | -22 | -28.0 | -42.8 | +0.00 |
| 12 | 4.900 | 147.0 | step | his steps on the cobbles | -22 | -28.0 | -42.8 | +0.00 |
| 13 | 5.033 | 151.0 | amb_study (bed, integrated) | his study: clock (shot 2) | -32 | -32.0 | -46.8 | +0.00 |
| 14 | 5.033 | 151.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 15 | 5.200 | 156.0 | step | his steps on the cobbles | -22 | -28.0 | -42.8 | +0.00 |
| 16 | 5.467 | 164.0 | spark | sparks from the machine | -19 | -25.0 | -39.8 | +0.00 |
| 17 | 5.500 | 165.0 | step | his steps on the cobbles | -22 | -28.0 | -42.8 | +0.00 |
| 18 | 5.800 | 174.0 | step | his steps on the cobbles | -22 | -28.0 | -42.8 | +0.00 |
| 19 | 6.100 | 183.0 | step | his steps on the cobbles | -22 | -28.0 | -42.8 | +0.00 |
| 20 | 6.400 | 192.0 | pop | he tests everything: pop | -15 | -21.0 | -35.8 | +0.00 |
| 21 | 7.000 | 210.0 | amb_sea (bed, integrated) | the open sea: swell, wind, gulls (shots 3-4) | -27 | -27.0 | -41.8 | +0.00 |
| 22 | 7.133 | 214.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.8 | +0.00 |
| 23 | 7.400 | 222.0 | creak | the ships creak | -21 | -27.0 | -41.8 | +0.00 |
| 24 | 10.667 | 320.0 | glint | strangely smooth wakes: a glassy shimmer | -17 | -23.0 | -37.8 | +0.00 |
| 25 | 12.233 | 367.0 | creak | the deck creaks | -22 | -28.0 | -42.8 | +0.00 |
| 26 | 12.333 | 370.0 | hm | the captain explains | -22 | -28.0 | -42.8 | +0.00 |
| 27 | 13.433 | 403.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 28 | 14.033 | 421.0 | bucket | the bucket tips: a wooden knock | -15 | -21.0 | -35.8 | +0.00 |
| 29 | 14.400 | 432.0 | slop | greasy dishwater pours | -15 | -21.0 | -35.8 | +0.00 |
| 30 | 15.300 | 459.0 | splash | overboard: splash | -12 | -18.0 | -32.8 | +0.00 |
| 31 | 15.533 | 466.0 | eww | a sailor: eww | -20 | -26.0 | -40.8 | +0.00 |
| 32 | 15.900 | 477.0 | amb_card (bed, integrated) | the old writer's card (shot 5) | -36 | -36.0 | -50.8 | +0.00 |
| 33 | 16.033 | 481.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.8 | +0.00 |
| 34 | 16.367 | 491.0 | bubbles | the diver's bubbles | -19 | -25.0 | -39.8 | +0.00 |
| 35 | 17.533 | 526.0 | pour | he pours oil under the waves | -19 | -25.0 | -39.8 | +0.00 |
| 36 | 19.000 | 570.0 | calm | the surface goes flat and clear | -16 | -22.0 | -36.8 | +0.00 |
| 37 | 19.533 | 586.0 | chime | the sea bed shows | -17 | -23.0 | -37.8 | +0.00 |
| 38 | 20.000 | 600.0 | amb_windy (bed, integrated) | the windy pond (shots 6-9) | -28 | -28.0 | -42.8 | +0.00 |
| 39 | 20.133 | 604.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.8 | +0.00 |
| 40 | 20.333 | 610.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 41 | 20.600 | 618.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 42 | 20.867 | 626.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 43 | 21.133 | 634.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 44 | 21.400 | 642.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 45 | 21.667 | 650.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 46 | 21.933 | 658.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 47 | 22.200 | 666.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 48 | 22.467 | 674.0 | step | Franklin marches | -20 | -26.0 | -40.8 | +0.00 |
| 49 | 22.667 | 680.0 | gust | a gust across the common | -17 | -23.0 | -37.8 | +0.00 |
| 50 | 23.233 | 697.0 | splash | choppy water slaps the bank | -17 | -23.0 | -37.8 | +0.00 |
| 51 | 23.233 | 697.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 52 | 24.067 | 722.0 | ting | a little oil on the spoon | -17 | -23.0 | -37.8 | +0.00 |
| 53 | 24.867 | 746.0 | pour | he pours | -17 | -23.0 | -37.8 | +0.00 |
| 54 | 26.500 | 795.0 | gust | the wind picks up | -12 | -18.0 | -32.8 | +0.00 |
| 55 | 27.500 | 825.0 | splat | it blows right back: splat | -10 | -16.0 | -30.8 | +0.00 |
| 56 | 27.733 | 832.0 | oof | Franklin: oof | -15 | -21.0 | -35.8 | +0.00 |
| 57 | 28.167 | 845.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 58 | 28.367 | 851.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 59 | 28.567 | 857.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 60 | 28.767 | 863.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 61 | 28.967 | 869.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 62 | 29.167 | 875.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 63 | 29.233 | 877.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 64 | 29.367 | 881.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 65 | 29.567 | 887.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 66 | 29.767 | 893.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 67 | 29.967 | 899.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 68 | 30.167 | 905.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 69 | 30.367 | 911.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 70 | 30.567 | 917.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 71 | 30.633 | 919.0 | ting | he tries again | -18 | -24.0 | -38.8 | +0.00 |
| 72 | 30.767 | 923.0 | step | hurrying round the pond | -21 | -27.0 | -41.8 | +0.00 |
| 73 | 31.567 | 947.0 | ting | one teaspoon | -13 | -19.0 | -33.8 | +0.00 |
| 74 | 31.833 | 955.0 | pour | the pour | -16 | -22.0 | -36.8 | +0.00 |
| 75 | 32.233 | 967.0 | amb_calm (bed, integrated) | the half acre gone flat (shots 9-10) | -31 | -31.0 | -45.8 | +0.00 |
| 76 | 32.333 | 970.0 | calm | it spreads and spreads | -12 | -18.0 | -32.8 | +0.00 |
| 77 | 32.333 | 970.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 78 | 34.033 | 1021.0 | chime | half an acre | -17 | -23.0 | -37.8 | +0.00 |
| 79 | 34.833 | 1045.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 80 | 35.500 | 1065.0 | chime | smooth as a mirror | -13 | -19.0 | -33.8 | +0.00 |
| 81 | 35.933 | 1078.0 | quack | a pleased duck | -19 | -25.0 | -39.8 | +0.00 |
| 82 | 36.000 | 1080.0 | ding | luckily: ding | -14 | -20.0 | -34.8 | +0.00 |
| 83 | 36.767 | 1103.0 | ha | he laughs | -22 | -28.0 | -42.8 | +0.00 |
| 84 | 37.833 | 1135.0 | amb_park (bed, integrated) | the common (shot 11) | -30 | -30.0 | -44.8 | +0.00 |
| 85 | 37.933 | 1138.0 | slide | unluckily: a sinking whistle | -17 | -23.0 | -37.8 | +0.00 |
| 86 | 38.033 | 1141.0 | knock | the walking stick taps | -19 | -25.0 | -39.8 | +0.00 |
| 87 | 38.500 | 1155.0 | knock | the walking stick taps | -19 | -25.0 | -39.8 | +0.00 |
| 88 | 38.900 | 1167.0 | gasp | everyone nearby: uh-oh | -18 | -24.0 | -38.8 | +0.00 |
| 89 | 38.967 | 1169.0 | knock | the walking stick taps | -19 | -25.0 | -39.8 | +0.00 |
| 90 | 39.433 | 1183.0 | knock | the walking stick taps | -19 | -25.0 | -39.8 | +0.00 |
| 91 | 39.900 | 1197.0 | knock | the walking stick taps | -19 | -25.0 | -39.8 | +0.00 |
| 92 | 40.567 | 1217.0 | amb_card (bed, integrated) | the walking stick card | -36 | -36.0 | -50.8 | +0.00 |
| 93 | 40.567 | 1217.0 | pop | the card pops up | -16 | -22.0 | -36.8 | +0.00 |
| 94 | 40.567 | 1217.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 95 | 41.333 | 1240.0 | cork | the cap off the hollow stick: a hollow pop | -12 | -18.0 | -32.8 | +0.00 |
| 96 | 41.633 | 1249.0 | glug | oil inside | -20 | -26.0 | -40.8 | +0.00 |
| 97 | 42.667 | 1280.0 | amb_park (bed, integrated) | the puddle (shot 11) | -31 | -31.0 | -45.8 | +0.00 |
| 98 | 42.667 | 1280.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 99 | 43.133 | 1294.0 | pour | a drop for the puddle | -18 | -24.0 | -38.8 | +0.00 |
| 100 | 43.233 | 1297.0 | quack | the puddle's duck | -14 | -20.0 | -34.8 | +0.00 |
| 101 | 43.333 | 1300.0 | calm | the puddle goes flat | -18 | -24.0 | -38.8 | +0.00 |
| 102 | 43.767 | 1313.0 | amb_card (bed, integrated) | science cards (shots 12-14) | -36 | -36.0 | -50.8 | +0.00 |
| 103 | 43.900 | 1317.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.8 | +0.00 |
| 104 | 43.967 | 1319.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 105 | 44.333 | 1330.0 | gust | wind | -18 | -24.0 | -38.8 | +0.00 |
| 106 | 45.200 | 1356.0 | grab | grabbing the water's skin | -17 | -23.0 | -37.8 | +0.00 |
| 107 | 46.500 | 1395.0 | drag | dragging it into waves | -20 | -26.0 | -40.8 | +0.00 |
| 108 | 47.533 | 1426.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 109 | 47.833 | 1435.0 | calm | the film spreads | -16 | -22.0 | -36.8 | +0.00 |
| 110 | 50.933 | 1528.0 | slip | the wind cannot get a grip | -17 | -23.0 | -37.8 | +0.00 |
| 111 | 51.700 | 1551.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 112 | 51.800 | 1554.0 | rub | reaching for the tablecloth | -21 | -27.0 | -41.8 | +0.00 |
| 113 | 53.200 | 1596.0 | squelch | buttered | -13 | -19.0 | -33.8 | +0.00 |
| 114 | 54.567 | 1637.0 | zip | the fingers slide | -14 | -20.0 | -34.8 | +0.00 |
| 115 | 55.200 | 1656.0 | off | right off: a whoosh | -13 | -19.0 | -33.8 | +0.00 |
| 116 | 55.533 | 1666.0 | amb_study (bed, integrated) | Lord Rayleigh's room at night (shot 15) | -31 | -31.0 | -45.8 | +0.00 |
| 117 | 55.667 | 1670.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.8 | +0.00 |
| 118 | 57.567 | 1727.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 119 | 57.900 | 1737.0 | drip | one drop into the trough | -11 | -17.0 | -31.8 | +0.00 |
| 120 | 58.133 | 1744.0 | calm | the film opens out | -19 | -25.0 | -39.8 | +0.00 |
| 121 | 59.000 | 1770.0 | pop | what oil really does: pop | -15 | -21.0 | -35.8 | +0.00 |
| 122 | 59.733 | 1792.0 | amb_card (bed, integrated) | the one-molecule card (shot 16) | -36 | -36.0 | -50.8 | +0.00 |
| 123 | 59.833 | 1795.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 124 | 59.867 | 1796.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.8 | +0.00 |
| 125 | 59.933 | 1798.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 126 | 60.033 | 1801.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 127 | 60.133 | 1804.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 128 | 60.233 | 1807.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 129 | 60.333 | 1810.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 130 | 60.433 | 1813.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 131 | 60.533 | 1816.0 | mol | a molecule stands up | -20 | -26.0 | -40.8 | +0.00 |
| 132 | 60.733 | 1822.0 | chime | one molecule thick | -15 | -21.0 | -35.8 | +0.00 |
| 133 | 63.067 | 1892.0 | amb_golden (bed, integrated) | golden evening: crickets (shot 17) | -29 | -29.0 | -43.8 | +0.00 |
| 134 | 63.200 | 1896.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.8 | +0.00 |
| 135 | 63.667 | 1910.0 | quack | the evening duck | -18 | -24.0 | -38.8 | +0.00 |
| 136 | 65.267 | 1958.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 137 | 65.300 | 1959.0 | pour | a last trickle | -23 | -29.0 | -43.8 | +0.00 |
| 138 | 65.467 | 1964.0 | pop | the magnifier pops up | -14 | -20.0 | -34.8 | +0.00 |
| 139 | 65.767 | 1973.0 | ting | one | -17 | -23.0 | -37.8 | +0.00 |
| 140 | 66.633 | 1999.0 | drip | deep: one last drop | -11 | -17.0 | -31.8 | +0.00 |
| 141 | 67.167 | 2015.0 | quack | the duck has the last word | -17 | -23.0 | -37.8 | +0.00 |
