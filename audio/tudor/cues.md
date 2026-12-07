# tudor - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/tudor/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,160,000 samples = 65.833 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.0 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.6 LUFS, music -25.1 LUFS, sfx -38.4 LUFS (voice gain +6.16 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.48 dB, active (>0.1 dB) on 16.50 % of samples, >0.5 dB on 7.84 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.87 | -14.9 | -25.4 | -37.9 | -25.1 | 10.3 | 10.0 | 4.0 |
| boston+pond (2-3) | 2.87-8.00 | -14.6 | -24.5 | -39.0 | -24.3 | 9.7 | 10.0 | 5.2 |
| tropic+loading (4-5) | 8.00-13.27 | -14.9 | -24.8 | -38.3 | -24.7 | 9.8 | 9.4 | 5.1 |
| paper+laugh (6-7) | 13.27-15.93 | -14.5 | -24.5 | -38.9 | -24.4 | 9.9 | 10.4 | 5.0 |
| sea+loss+prison (8-10) | 15.93-23.63 | -14.6 | -25.1 | -38.1 | -24.9 | 10.3 | 9.8 | 6.4 |
| chase+fruit (11-12) | 23.63-30.27 | -14.5 | -24.5 | -38.9 | -24.3 | 9.8 | 9.0 | 6.3 |
| luck+melt (13-14) | 30.27-34.30 | -14.9 | -25.4 | -37.9 | -25.3 | 10.4 | 11.3 | 6.9 |
| cards+hold (15-18) | 34.30-49.57 | -14.5 | -26.0 | -40.7 | -25.9 | 11.4 | 11.5 | 6.7 |
| voyage (19-21) | 49.57-56.40 | -15.1 | -25.1 | -39.1 | -24.9 | 9.8 | 8.8 | 6.4 |
| calcutta (22) | 56.40-61.40 | -14.4 | -23.9 | -38.8 | -23.9 | 9.4 | 10.1 | 3.5 |
| ending (23-24) | 61.40-65.83 | -14.1 | -24.1 | -37.9 | -23.9 | 9.9 | 12.9 | 7.3 |

## Music map (original shanty tune, G major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, boston -10.0, pond -10.0, tropic -10.5, loading -10.0, joke -10.0, sea -10.5, chase -10.0, luck -10.5, explain -11.5, voyage -10.0, calcutta -9.5, ending -10.0. Applied section gains (dB): hook -9.2, boston -9.0, pond -10.2, tropic -6.5, loading -9.9, joke -5.4, sea -7.7, chase -8.1, luck -8.9, explain -10.1, voyage -11.5, calcutta -10.3, ending -8.6.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the tune's first bars on pluck over soft pads, glock on 'frozen', a stab on 'tropics', a roll into the flash |
| 2.92 | 88 | boston: the tune on soft horn over pads, glock on 'plan' |
| 6.22 | 186 | pond: bar 5 on musicbox, an octave up, over cool pads |
| 8.05 | 242 | tropic: a lazy pad and a slow sagging tuba |
| 9.64 | 289 | loading: the band with fife, horn joining on 'sends', glock on 'Favorite', a roll out |
| 13.32 | 400 | joke: a held pad under the paper, a stab and cymbal on 'no', laughing horn hiccups |
| 16.03 | 481 | sea: the tune slow on vibes, drooping into a falling pluck line, glock falling on 'four', a low chord and drum on 'prison' |
| 24.11 | 723 | chase: a quick march with fife for the sheriffs, a pluck for the fruit, a sour falling stab on 'nearly' |
| 30.32 | 910 | luck: a proud horn call on 'never learns to give up', glock on 'up', then a deflating pluck run for 'unluckily' |
| 34.40 | 1032 | explain: the tune slow on vibes under the cards, a working pluck ostinato in the hold, musicbox and glock for 'a sweater for ice' |
| 49.82 | 1495 | voyage: bars 5-8 on horn over pads, glock on 'Tuscany' and 'miles', a light band under the tons |
| 56.79 | 1704 | calcutta: the whole tune with the band and fife, a roll into 'Ice King', stab, cymbal, timpani and glock |
| 61.45 | 1843 | ending: a hush under the paper, bar 8 on musicbox, a two-note button with cymbal after 'no joke' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_tropic (bed, integrated) | a hot tropical wharf (hook) | -30 | -30.0 | -44.6 | +0.00 |
| 2 | 0.667 | 20.0 | ice | a block of ice: glassy clink | -18 | -24.0 | -38.6 | +0.00 |
| 3 | 1.367 | 41.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 4 | 1.400 | 42.0 | drip | it starts to drip | -17 | -23.0 | -37.6 | +0.00 |
| 5 | 1.733 | 52.0 | drip | another drip | -19 | -25.0 | -39.6 | +0.00 |
| 6 | 1.733 | 52.0 | pop | a local: '?' | -18 | -24.0 | -38.6 | +0.00 |
| 7 | 2.200 | 66.0 | pop | another: '?' | -19 | -25.0 | -39.6 | +0.00 |
| 8 | 2.733 | 82.0 | amb_boston (bed, integrated) | Boston harbour (shot 2) | -30 | -30.0 | -44.6 | +0.00 |
| 9 | 2.867 | 86.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.6 | +0.00 |
| 10 | 4.667 | 140.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 11 | 4.900 | 147.0 | sparkle | Frederic Tudor: a sparkle | -20 | -26.0 | -40.6 | +0.00 |
| 12 | 5.667 | 170.0 | idea | a plan: lightbulb ting | -17 | -23.0 | -37.6 | +0.00 |
| 13 | 6.033 | 181.0 | amb_pond (bed, integrated) | a frozen pond in winter (shot 3) | -31 | -31.0 | -45.6 | +0.00 |
| 14 | 6.167 | 185.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.6 | +0.00 |
| 15 | 7.033 | 211.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 16 | 7.067 | 212.0 | creak | the ice groans as it freezes | -20 | -26.0 | -40.6 | +0.00 |
| 17 | 7.267 | 218.0 | saw | sawing blocks out of the pond | -18 | -24.0 | -38.6 | +0.00 |
| 18 | 7.867 | 236.0 | amb_tropic2 (bed, integrated) | the Caribbean bakes (shot 4) | -30 | -30.0 | -44.6 | +0.00 |
| 19 | 8.000 | 240.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.6 | +0.00 |
| 20 | 8.567 | 257.0 | sizzle | the heat: a faint sizzle | -22 | -28.0 | -42.6 | +0.00 |
| 21 | 8.967 | 269.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 22 | 9.000 | 270.0 | sweat | phew: a sweat drop | -19 | -25.0 | -39.6 | +0.00 |
| 23 | 9.500 | 285.0 | amb_loading (bed, integrated) | loading the Favorite (shot 5) | -30 | -30.0 | -44.6 | +0.00 |
| 24 | 9.733 | 292.0 | ice | blocks stacked: clinks | -18 | -24.0 | -38.6 | +0.00 |
| 25 | 10.533 | 316.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 26 | 10.567 | 317.0 | sparkle | the name board: a sparkle | -18 | -24.0 | -38.6 | +0.00 |
| 27 | 11.067 | 332.0 | ice | more pond ice | -19 | -25.0 | -39.6 | +0.00 |
| 28 | 12.033 | 361.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 29 | 12.067 | 362.0 | sail | the sails fill: a big whoosh | -16 | -22.0 | -36.6 | +0.00 |
| 30 | 12.400 | 372.0 | creak | the ship creaks away | -20 | -26.0 | -40.6 | +0.00 |
| 31 | 13.133 | 394.0 | amb_card (bed, integrated) | the newspaper card (shot 6) | -37 | -37.0 | -51.6 | +0.00 |
| 32 | 13.333 | 400.0 | card_pop | explainer card pops (shot 6) | -17 | -23.0 | -37.6 | +0.00 |
| 33 | 13.900 | 417.0 | rustle | the paper rustles | -19 | -25.0 | -39.6 | +0.00 |
| 34 | 14.933 | 448.0 | amb_street (bed, integrated) | Boston street (shot 7) | -31 | -31.0 | -45.6 | +0.00 |
| 35 | 15.033 | 451.0 | laugh | Boston laughs | -17 | -23.0 | -37.6 | +0.00 |
| 36 | 15.133 | 454.0 | circle | the headline gets circled | -18 | -24.0 | -38.6 | +0.00 |
| 37 | 15.800 | 474.0 | amb_sea (bed, integrated) | three weeks at sea (shot 8) | -29 | -29.0 | -43.6 | +0.00 |
| 38 | 15.933 | 478.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.6 | +0.00 |
| 39 | 16.300 | 489.0 | creak | the hull creaks | -19 | -25.0 | -39.6 | +0.00 |
| 40 | 16.800 | 504.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 41 | 17.467 | 524.0 | trickle | the cargo turns to water | -17 | -23.0 | -37.6 | +0.00 |
| 42 | 17.933 | 538.0 | splash | a slosh on deck | -18 | -24.0 | -38.6 | +0.00 |
| 43 | 18.400 | 552.0 | amb_tropic3 (bed, integrated) | the wharf, a puddle (shot 9) | -30 | -30.0 | -44.6 | +0.00 |
| 44 | 19.067 | 572.0 | coins | money flies away | -16 | -22.0 | -36.6 | +0.00 |
| 45 | 19.967 | 599.0 | slide | losing it all | -19 | -25.0 | -39.6 | +0.00 |
| 46 | 20.567 | 617.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 47 | 20.600 | 618.0 | ice | picks up another block | -19 | -25.0 | -39.6 | +0.00 |
| 48 | 21.467 | 644.0 | laugh | the locals laugh | -21 | -27.0 | -41.6 | +0.00 |
| 49 | 21.933 | 658.0 | amb_cell (bed, integrated) | debtors' prison (shot 10) | -33 | -33.0 | -47.6 | +0.00 |
| 50 | 22.067 | 662.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.6 | +0.00 |
| 51 | 23.033 | 691.0 | clang | the cell door clangs shut | -12 | -18.0 | -32.6 | +0.00 |
| 52 | 23.500 | 705.0 | amb_chase (bed, integrated) | the wharf at evening (shot 11) | -30 | -30.0 | -44.6 | +0.00 |
| 53 | 23.633 | 709.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.6 | +0.00 |
| 54 | 25.567 | 767.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 55 | 25.600 | 768.0 | pop | sheriffs: '!' | -17 | -23.0 | -37.6 | +0.00 |
| 56 | 25.667 | 770.0 | running | running boots on planks | -15 | -21.0 | -35.6 | +0.00 |
| 57 | 26.067 | 782.0 | running | more running | -16 | -22.0 | -36.6 | +0.00 |
| 58 | 26.600 | 798.0 | sail | off he sails | -18 | -24.0 | -38.6 | +0.00 |
| 59 | 27.000 | 810.0 | amb_fruit (bed, integrated) | the tropic wharf at evening (shot 12) | -30 | -30.0 | -44.6 | +0.00 |
| 60 | 27.133 | 814.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.6 | +0.00 |
| 61 | 28.200 | 846.0 | ice | fruit packed in ice | -20 | -26.0 | -40.6 | +0.00 |
| 62 | 29.100 | 873.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 63 | 29.133 | 874.0 | squelch | rotten: a squelch | -16 | -22.0 | -36.6 | +0.00 |
| 64 | 29.633 | 889.0 | flies | flies buzz | -19 | -25.0 | -39.6 | +0.00 |
| 65 | 30.133 | 904.0 | amb_boston2 (bed, integrated) | Boston wharf (shots 13-14) | -31 | -31.0 | -45.6 | +0.00 |
| 66 | 30.267 | 908.0 | chime | luckily | -19 | -25.0 | -39.6 | +0.00 |
| 67 | 30.267 | 908.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.6 | +0.00 |
| 68 | 31.567 | 947.0 | fist | a determined fist: whoosh | -18 | -24.0 | -38.6 | +0.00 |
| 69 | 31.967 | 959.0 | slide | unluckily | -20 | -26.0 | -40.6 | +0.00 |
| 70 | 33.000 | 990.0 | trickle | the block melts | -17 | -23.0 | -37.6 | +0.00 |
| 71 | 33.633 | 1009.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 72 | 33.700 | 1011.0 | pop | '?!' | -18 | -24.0 | -38.6 | +0.00 |
| 73 | 34.000 | 1020.0 | drip | plip | -17 | -23.0 | -37.6 | +0.00 |
| 74 | 34.167 | 1025.0 | amb_card2 (bed, integrated) | the heat and sweater cards (15-16) | -37 | -37.0 | -51.6 | +0.00 |
| 75 | 34.300 | 1029.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.6 | +0.00 |
| 76 | 34.367 | 1031.0 | card_pop | explainer card pops (shot 15) | -17 | -23.0 | -37.6 | +0.00 |
| 77 | 35.233 | 1057.0 | cross | the snowflake crossed out | -19 | -25.0 | -39.6 | +0.00 |
| 78 | 36.133 | 1084.0 | creep | heat creeps in: rising warble | -20 | -26.0 | -40.6 | +0.00 |
| 79 | 37.467 | 1124.0 | card_pop | explainer card pops (shot 16) | -17 | -23.0 | -37.6 | +0.00 |
| 80 | 37.633 | 1129.0 | fluff | fluffy: a soft puff | -20 | -26.0 | -40.6 | +0.00 |
| 81 | 39.433 | 1183.0 | bubbles | still air pockets appear | -19 | -25.0 | -39.6 | +0.00 |
| 82 | 41.100 | 1233.0 | boing | the cold bounces off | -19 | -25.0 | -39.6 | +0.00 |
| 83 | 42.167 | 1265.0 | amb_hold (bed, integrated) | the ship's hold (shot 17) | -32 | -32.0 | -46.6 | +0.00 |
| 84 | 42.300 | 1269.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.6 | +0.00 |
| 85 | 42.667 | 1280.0 | ice | blocks stacked tight | -17 | -23.0 | -37.6 | +0.00 |
| 86 | 43.867 | 1316.0 | thunk | like bricks: a thunk | -18 | -24.0 | -38.6 | +0.00 |
| 87 | 44.567 | 1337.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 88 | 45.200 | 1356.0 | pour | buried in sawdust | -18 | -24.0 | -38.6 | +0.00 |
| 89 | 46.200 | 1386.0 | amb_card3 (bed, integrated) | the crumbs card (shot 18) | -37 | -37.0 | -51.6 | +0.00 |
| 90 | 46.333 | 1390.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.6 | +0.00 |
| 91 | 46.400 | 1392.0 | card_pop | explainer card pops (shot 18) | -17 | -23.0 | -37.6 | +0.00 |
| 92 | 47.267 | 1418.0 | bubbles | tiny pockets of air | -19 | -25.0 | -39.6 | +0.00 |
| 93 | 48.533 | 1456.0 | chime | a sweater for ice | -17 | -23.0 | -37.6 | +0.00 |
| 94 | 49.433 | 1483.0 | amb_sea2 (bed, integrated) | the Tuscany at sea (shot 19) | -29 | -29.0 | -43.6 | +0.00 |
| 95 | 49.567 | 1487.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.6 | +0.00 |
| 96 | 50.667 | 1520.0 | sparkle | the Tuscany | -19 | -25.0 | -39.6 | +0.00 |
| 97 | 51.033 | 1531.0 | sail | sails fill | -17 | -23.0 | -37.6 | +0.00 |
| 98 | 51.367 | 1541.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 99 | 51.400 | 1542.0 | gull | a gull | -21 | -27.0 | -41.6 | +0.00 |
| 100 | 52.133 | 1564.0 | amb_card4 (bed, integrated) | the map card (shot 20) | -37 | -37.0 | -51.6 | +0.00 |
| 101 | 52.267 | 1568.0 | route | the ship sails the route | -20 | -26.0 | -40.6 | +0.00 |
| 102 | 52.267 | 1568.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.6 | +0.00 |
| 103 | 52.333 | 1570.0 | card_pop | explainer card pops (shot 20) | -17 | -23.0 | -37.6 | +0.00 |
| 104 | 53.467 | 1604.0 | ting | sixteen thousand miles | -19 | -25.0 | -39.6 | +0.00 |
| 105 | 53.967 | 1619.0 | amb_boston3 (bed, integrated) | loading 180 tons (shot 21) | -30 | -30.0 | -44.6 | +0.00 |
| 106 | 54.100 | 1623.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.6 | +0.00 |
| 107 | 54.600 | 1638.0 | ice | a hundred and eighty tons: lots of clinks | -17 | -23.0 | -37.6 | +0.00 |
| 108 | 56.267 | 1688.0 | amb_calcutta (bed, integrated) | Calcutta wharf, a crowd (shot 22) | -29 | -29.0 | -43.6 | +0.00 |
| 109 | 56.400 | 1692.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.6 | +0.00 |
| 110 | 56.467 | 1694.0 | creak | the ship docks | -19 | -25.0 | -39.6 | +0.00 |
| 111 | 57.733 | 1732.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 112 | 57.767 | 1733.0 | cheer | Calcutta cheers | -16 | -22.0 | -36.6 | +0.00 |
| 113 | 59.533 | 1786.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 114 | 59.567 | 1787.0 | slide | the fool of Boston | -20 | -26.0 | -40.6 | +0.00 |
| 115 | 60.733 | 1822.0 | crown | the Ice King: a crown sparkle | -15 | -21.0 | -35.6 | +0.00 |
| 116 | 61.167 | 1835.0 | cheer | the crowd roars | -17 | -23.0 | -37.6 | +0.00 |
| 117 | 61.267 | 1838.0 | amb_card5 (bed, integrated) | the newspaper again (shot 23) | -37 | -37.0 | -51.6 | +0.00 |
| 118 | 61.467 | 1844.0 | card_pop | explainer card pops (shot 23) | -17 | -23.0 | -37.6 | +0.00 |
| 119 | 61.833 | 1855.0 | rustle | the old paper | -19 | -25.0 | -39.6 | +0.00 |
| 120 | 62.100 | 1863.0 | wink | a wink: ting | -18 | -24.0 | -38.6 | +0.00 |
| 121 | 62.433 | 1873.0 | amb_ending (bed, integrated) | Calcutta at sunset (shot 24) | -30 | -30.0 | -44.6 | +0.00 |
| 122 | 62.567 | 1877.0 | whoosh_xfade | crossfade into shot 24 | -19 | -25.0 | -39.6 | +0.00 |
| 123 | 63.100 | 1893.0 | cheer | the crowd cheers | -18 | -24.0 | -38.6 | +0.00 |
| 124 | 63.533 | 1906.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 125 | 63.900 | 1917.0 | sparkle | no joke: a last sparkle | -16 | -22.0 | -36.6 | +0.00 |
| 126 | 64.167 | 1925.0 | ice | one last clink | -18 | -24.0 | -38.6 | +0.00 |
