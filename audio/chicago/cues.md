# chicago - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/chicago/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,288,000 samples = 68.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -9.4 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.7 LUFS, music -25.1 LUFS, sfx -37.1 LUFS (voice gain +6.30 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.28 dB, active (>0.1 dB) on 16.14 % of samples, >0.5 dB on 7.81 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.3 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.6 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-5.53 | -14.6 | -25.1 | -37.6 | -24.9 | 10.3 | 8.6 | 4.7 |
| swamp+mud (2-3) | 5.53-12.23 | -14.4 | -24.9 | -38.8 | -24.7 | 10.3 | 9.4 | 7.3 |
| sewer+doors (4-5) | 12.23-20.07 | -14.7 | -25.2 | -37.4 | -25.0 | 10.3 | 10.2 | 4.9 |
| crew+signal (6-7) | 20.07-28.27 | -14.4 | -25.4 | -35.6 | -25.4 | 11.0 | 12.7 | 5.4 |
| rises (8) | 28.27-32.10 | -14.2 | -24.2 | -35.5 | -23.8 | 9.7 | 9.3 | 4.3 |
| hotel (9) | 32.10-35.23 | -15.0 | -23.7 | -38.0 | -23.5 | 8.5 | 8.7 | 4.0 |
| hotel lift (10) | 35.23-40.60 | -15.0 | -25.0 | -36.3 | -24.6 | 9.6 | 13.3 | 5.4 |
| cards+one man (11-13) | 40.60-50.73 | -14.8 | -26.6 | -38.0 | -26.3 | 11.5 | 11.4 | 7.6 |
| guests+steps (14-15) | 50.73-58.17 | -14.3 | -25.3 | -36.9 | -25.0 | 10.7 | 10.0 | 6.1 |
| pullman (16) | 58.17-60.60 | -14.2 | -24.7 | -41.7 | -24.8 | 10.6 | 12.2 | 2.4 |
| finale (17) | 60.60-68.50 | -14.6 | -24.6 | -38.4 | -24.4 | 9.8 | 10.8 | 6.6 |

## Music map (original town-band tune, F major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, swamp -10.5, sewer -10.5, crew -11.0, rises -10.0, hotel -10.5, hotellift -10.0, explain -12.0, guests -11.0, pullman -10.5, finale -10.0. Applied section gains (dB): hook -9.5, swamp -9.2, sewer -9.0, crew -8.8, rises -9.7, hotel -12.0, hotellift -10.5, explain -12.0, guests -9.9, pullman -9.4, finale -10.1.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.06 | 2 | hook: a climbing F major pluck ostinato over a light oom-pah, glock on 'open', a snare roll into the flash |
| 5.58 | 168 | swamp: a lazy tuba waddle with off-beat plucks, the tune's opening on musicbox; a sagging chord on 'mud' |
| 12.28 | 368 | sewer: the tune on fife over a light oom-pah, cymbal and drum on 'dirt', a puzzled vibes pair on 'doors', three rising brass steps on 'lifts the buildings' |
| 20.17 | 605 | crew: a hushed snare tick, soft tuba and pad as the men crawl under, glock on 'ten jacks'; silence for the signal, then a rising horn chord and drum on each turn |
| 28.32 | 850 | rises: the tune broad on cornet over the full oom-pah and march snare, cymbal on 'rises', glock on 'selling' |
| 32.20 | 966 | hotel: bright plucks on 'luckily', a grand horn chord and drum on 'giant hotel', glock on 'signs' |
| 35.23 | 1057 | hotel lift: one sagging chord on 'unluckily' and silence; a heavy oom-pah with the tune low on tuba from 'so five hundred men', cymbal and drum on 'all' |
| 40.70 | 1221 | explain: the tune on vibes over pads and a soft pluck pulse under the cards, glock on 'pole' and 'high', a brass hit and cymbal on 'dozen' |
| 50.78 | 1524 | guests: a dainty musicbox minuet at breakfast and on the steps, up a tone each morning; vibes rising at checkout, a diminished stab and drum on 'head' |
| 58.27 | 1748 | pullman: a proud rising horn call on 'George Pullman' over pads |
| 60.70 | 1821 | finale: the tune slow and warm as a lullaby on soft horn and musicbox over wide pads, glock on 'rich', a two-note button on 'in' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_town (bed, integrated) | Lake Street with the row on its jacks (hook) | -29 | -29.0 | -43.7 | +0.00 |
| 2 | 0.200 | 6.0 | crew_turn | the jack men turn their screws together | -17 | -23.0 | -37.7 | +0.00 |
| 3 | 1.333 | 40.0 | crew_turn | the jack men turn their screws together | -17 | -23.0 | -37.7 | +0.00 |
| 4 | 2.467 | 74.0 | crew_turn | the jack men turn their screws together | -17 | -23.0 | -37.7 | +0.00 |
| 5 | 2.967 | 89.0 | groan | the brick row groans upward | -19 | -25.0 | -39.7 | +0.00 |
| 6 | 3.600 | 108.0 | crew_turn | the jack men turn their screws together | -17 | -23.0 | -37.7 | +0.00 |
| 7 | 4.133 | 124.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 8 | 4.733 | 142.0 | crew_turn | the jack men turn their screws together | -17 | -23.0 | -37.7 | +0.00 |
| 9 | 5.067 | 152.0 | shopbell | the shop door bell: still open | -15 | -21.0 | -35.7 | +0.00 |
| 10 | 5.400 | 162.0 | amb_town (bed, integrated) | the town from high up (shot 2) | -31 | -31.0 | -45.7 | +0.00 |
| 11 | 5.533 | 166.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 12 | 8.467 | 254.0 | frog | a bullfrog in the swamp | -17 | -23.0 | -37.7 | +0.00 |
| 13 | 8.867 | 266.0 | amb_lake (bed, integrated) | the lake shore (shot 3) | -29 | -29.0 | -43.7 | +0.00 |
| 14 | 9.000 | 270.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.7 | +0.00 |
| 15 | 10.200 | 306.0 | splash | a small wave slaps the shore | -21 | -27.0 | -41.7 | +0.00 |
| 16 | 10.933 | 328.0 | amb_town (bed, integrated) | the muddy street (shot 3) | -30 | -30.0 | -44.7 | +0.00 |
| 17 | 10.933 | 328.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 18 | 11.233 | 337.0 | oink | the pig in the puddle | -18 | -24.0 | -38.7 | +0.00 |
| 19 | 11.700 | 351.0 | squelch | the cart wheel sinks: squelch | -13 | -19.0 | -33.7 | +0.00 |
| 20 | 12.100 | 363.0 | amb_work (bed, integrated) | the sewer works (shot 4) | -28 | -28.0 | -42.7 | +0.00 |
| 21 | 12.133 | 364.0 | oink | the pig again | -21 | -27.0 | -41.7 | +0.00 |
| 22 | 12.233 | 367.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.7 | +0.00 |
| 23 | 13.167 | 395.0 | pipe | a pipe set down: hollow clonk | -15 | -21.0 | -35.7 | +0.00 |
| 24 | 13.733 | 412.0 | pipe | another pipe | -18 | -24.0 | -38.7 | +0.00 |
| 25 | 14.567 | 437.0 | earth | spadefuls of earth pour in | -16 | -22.0 | -36.7 | +0.00 |
| 26 | 14.567 | 437.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 27 | 15.933 | 478.0 | thud | the fill lands | -13 | -19.0 | -33.7 | +0.00 |
| 28 | 16.200 | 486.0 | amb_town (bed, integrated) | the new street level (shot 5) | -30 | -30.0 | -44.7 | +0.00 |
| 29 | 16.333 | 490.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.7 | +0.00 |
| 30 | 17.800 | 534.0 | door | the door below the street creaks open | -16 | -22.0 | -36.7 | +0.00 |
| 31 | 19.000 | 570.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 32 | 19.033 | 571.0 | groan | the buildings will rise | -18 | -24.0 | -38.7 | +0.00 |
| 33 | 19.933 | 598.0 | amb_under (bed, integrated) | the crews under the block (shots 6-8) | -29 | -29.0 | -43.7 | +0.00 |
| 34 | 21.567 | 647.0 | shuffle | men crawl under on the timbers | -19 | -25.0 | -39.7 | +0.00 |
| 35 | 23.167 | 695.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 36 | 23.200 | 696.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 37 | 23.267 | 698.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 38 | 23.333 | 700.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 39 | 23.400 | 702.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 40 | 23.467 | 704.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 41 | 23.533 | 706.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 42 | 23.600 | 708.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 43 | 23.667 | 710.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 44 | 23.733 | 712.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 45 | 23.800 | 714.0 | ting | ten jacks light up one by one | -21 | -27.0 | -41.7 | +0.00 |
| 46 | 24.367 | 731.0 | whistle | the foreman's whistle | -11 | -17.0 | -31.7 | +0.00 |
| 47 | 24.800 | 744.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 48 | 26.033 | 781.0 | crew_turn | everyone turns at once | -14 | -20.0 | -34.7 | +0.00 |
| 49 | 26.133 | 784.0 | groan | the block lifts a notch | -18 | -24.0 | -38.7 | +0.00 |
| 50 | 26.833 | 805.0 | crew_turn | everyone turns at once | -14 | -20.0 | -34.7 | +0.00 |
| 51 | 26.933 | 808.0 | groan | the block lifts a notch | -18 | -24.0 | -38.7 | +0.00 |
| 52 | 27.667 | 830.0 | crew_turn | everyone turns at once | -14 | -20.0 | -34.7 | +0.00 |
| 53 | 27.767 | 833.0 | groan | the block lifts a notch | -18 | -24.0 | -38.7 | +0.00 |
| 54 | 28.333 | 850.0 | crew_turn | the block turned up | -18 | -24.0 | -38.7 | +0.00 |
| 55 | 28.633 | 859.0 | groan | the whole block rises | -15 | -21.0 | -35.7 | +0.00 |
| 56 | 29.267 | 878.0 | crew_turn | the block turned up | -18 | -24.0 | -38.7 | +0.00 |
| 57 | 30.200 | 906.0 | crew_turn | the block turned up | -18 | -24.0 | -38.7 | +0.00 |
| 58 | 30.433 | 913.0 | shopbell | the shop bell | -17 | -23.0 | -37.7 | +0.00 |
| 59 | 30.433 | 913.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 60 | 31.133 | 934.0 | crew_turn | the block turned up | -18 | -24.0 | -38.7 | +0.00 |
| 61 | 31.567 | 947.0 | coins | coins on the counter | -15 | -21.0 | -35.7 | +0.00 |
| 62 | 31.967 | 959.0 | amb_town (bed, integrated) | the hotel street (shots 9-10) | -29 | -29.0 | -43.7 | +0.00 |
| 63 | 32.067 | 962.0 | crew_turn | the block turned up | -18 | -24.0 | -38.7 | +0.00 |
| 64 | 32.100 | 963.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.7 | +0.00 |
| 65 | 34.167 | 1025.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 66 | 34.200 | 1026.0 | quill | the manager signs | -17 | -23.0 | -37.7 | +0.00 |
| 67 | 34.733 | 1042.0 | stamp | the seal goes on | -17 | -23.0 | -37.7 | +0.00 |
| 68 | 35.233 | 1057.0 | slide | unluckily: a deflating whistle | -18 | -24.0 | -38.7 | +0.00 |
| 69 | 35.333 | 1060.0 | crew_turn | the hotel crews turn | -18 | -24.0 | -38.7 | +0.00 |
| 70 | 36.200 | 1086.0 | crew_turn | the hotel crews turn | -18 | -24.0 | -38.7 | +0.00 |
| 71 | 37.067 | 1112.0 | crew_turn | the hotel crews turn | -18 | -24.0 | -38.7 | +0.00 |
| 72 | 37.567 | 1127.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 73 | 37.933 | 1138.0 | crew_turn | the hotel crews turn | -18 | -24.0 | -38.7 | +0.00 |
| 74 | 38.500 | 1155.0 | groan | the hotel groans upward | -15 | -21.0 | -35.7 | +0.00 |
| 75 | 38.800 | 1164.0 | crew_turn | the hotel crews turn | -18 | -24.0 | -38.7 | +0.00 |
| 76 | 39.600 | 1188.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 77 | 39.667 | 1190.0 | crew_turn | the hotel crews turn | -18 | -24.0 | -38.7 | +0.00 |
| 78 | 40.133 | 1204.0 | cup | a teacup on the balcony | -16 | -22.0 | -36.7 | +0.00 |
| 79 | 40.467 | 1214.0 | amb_card (bed, integrated) | the explainer cards (shots 11-12) | -37 | -37.0 | -51.7 | +0.00 |
| 80 | 40.533 | 1216.0 | crew_turn | the hotel crews turn | -18 | -24.0 | -38.7 | +0.00 |
| 81 | 40.600 | 1218.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.7 | +0.00 |
| 82 | 40.667 | 1220.0 | pop | the screw card | -17 | -23.0 | -37.7 | +0.00 |
| 83 | 41.933 | 1258.0 | zip | the ramp winds round the pole | -16 | -22.0 | -36.7 | +0.00 |
| 84 | 43.000 | 1290.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 85 | 43.067 | 1292.0 | pop | the ramp card | -17 | -23.0 | -37.7 | +0.00 |
| 86 | 44.400 | 1332.0 | thud | the wall: thud | -17 | -23.0 | -37.7 | +0.00 |
| 87 | 46.433 | 1393.0 | chime | just as high: chime | -16 | -22.0 | -36.7 | +0.00 |
| 88 | 46.833 | 1405.0 | amb_under (bed, integrated) | one man at his jack (shot 13) | -30 | -30.0 | -44.7 | +0.00 |
| 89 | 46.933 | 1408.0 | ratchet | his jack's ratchet | -15 | -21.0 | -35.7 | +0.00 |
| 90 | 46.967 | 1409.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.7 | +0.00 |
| 91 | 48.567 | 1457.0 | ratchet | his jack's ratchet | -15 | -21.0 | -35.7 | +0.00 |
| 92 | 49.567 | 1487.0 | ratchet | his jack's ratchet | -15 | -21.0 | -35.7 | +0.00 |
| 93 | 50.200 | 1506.0 | hup | a dozen men's 'hup' | -18 | -24.0 | -38.7 | +0.00 |
| 94 | 50.600 | 1518.0 | amb_dining (bed, integrated) | the dining room (shot 14) | -29 | -29.0 | -43.7 | +0.00 |
| 95 | 50.733 | 1522.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 96 | 51.067 | 1532.0 | cup | a cup on its saucer | -17 | -23.0 | -37.7 | +0.00 |
| 97 | 51.400 | 1542.0 | rustle | a newspaper page turns | -17 | -23.0 | -37.7 | +0.00 |
| 98 | 51.933 | 1558.0 | amb_town (bed, integrated) | the hotel steps, checkout, Pullman (shots 15-16) | -30 | -30.0 | -44.7 | +0.00 |
| 99 | 52.067 | 1562.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 100 | 52.200 | 1566.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 101 | 52.467 | 1574.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 102 | 52.733 | 1582.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 103 | 53.000 | 1590.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 104 | 53.267 | 1598.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 105 | 53.533 | 1606.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 106 | 53.833 | 1615.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 107 | 53.933 | 1618.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 108 | 54.100 | 1623.0 | slide | steeper: a rising slide whistle | -19 | -25.0 | -39.7 | +0.00 |
| 109 | 54.200 | 1626.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 110 | 54.467 | 1634.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 111 | 54.767 | 1643.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 112 | 54.867 | 1646.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 113 | 55.133 | 1654.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 114 | 55.400 | 1662.0 | step | a boot on the hotel steps | -19 | -25.0 | -39.7 | +0.00 |
| 115 | 55.800 | 1674.0 | bag | the carpetbag set down | -19 | -25.0 | -39.7 | +0.00 |
| 116 | 55.800 | 1674.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 117 | 57.600 | 1728.0 | bonk | the windows are above his head | -14 | -20.0 | -34.7 | +0.00 |
| 118 | 59.633 | 1789.0 | rustle | Pullman's plans unroll | -18 | -24.0 | -38.7 | +0.00 |
| 119 | 60.467 | 1814.0 | amb_rail (bed, integrated) | the sleeping car by the lake, golden (shot 17) | -30 | -30.0 | -44.7 | +0.00 |
| 120 | 60.600 | 1818.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 121 | 60.800 | 1824.0 | steam | the engine breathes | -20 | -26.0 | -40.7 | +0.00 |
| 122 | 61.867 | 1856.0 | snore | a sleeper snores | -18 | -24.0 | -38.7 | +0.00 |
| 123 | 64.567 | 1937.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 124 | 64.867 | 1946.0 | coins | he got rich: coins | -15 | -21.0 | -35.7 | +0.00 |
| 125 | 65.367 | 1961.0 | train | a far train whistle | -18 | -24.0 | -38.7 | +0.00 |
| 126 | 65.833 | 1975.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 127 | 65.867 | 1976.0 | snore | snore | -19 | -25.0 | -39.7 | +0.00 |
| 128 | 66.167 | 1985.0 | sparkle | button sparkle | -15 | -21.0 | -35.7 | +0.00 |
