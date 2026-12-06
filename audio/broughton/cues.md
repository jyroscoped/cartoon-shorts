# broughton - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/broughton/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,184,000 samples = 66.333 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.1 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -35.5 LUFS (voice gain +6.18 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.30 dB, active (>0.1 dB) on 16.07 % of samples, >0.5 dB on 6.53 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.20 | -14.4 | -24.9 | -35.4 | -24.5 | 10.1 | 8.9 | 4.9 |
| town (2) | 3.20-7.93 | -14.3 | -24.3 | -39.3 | -24.1 | 9.9 | 9.5 | 3.1 |
| road+lt (3-4) | 7.93-14.67 | -14.5 | -24.5 | -37.8 | -24.3 | 9.8 | 9.5 | 3.6 |
| bridge (5-9) | 14.67-26.87 | -14.6 | -25.4 | -34.3 | -24.8 | 10.3 | 10.5 | 4.9 |
| bang+fall (10-11) | 26.87-34.77 | -15.3 | -25.9 | -31.8 | -26.3 | 11.0 | 11.6 | 6.2 |
| water+hurt (12-13) | 34.77-40.63 | -14.9 | -25.4 | -39.5 | -25.2 | 10.3 | 10.4 | 4.0 |
| cards+swing (14-16) | 40.63-51.60 | -14.7 | -26.2 | -38.0 | -26.0 | 11.2 | 11.0 | 7.1 |
| bolt (17) | 51.60-55.17 | -14.6 | -25.1 | -35.4 | -24.9 | 10.2 | 13.1 | 4.2 |
| order (18) | 55.17-58.30 | -14.7 | -25.2 | -38.5 | -25.0 | 10.3 | 10.4 | 8.5 |
| owner (19) | 58.30-61.60 | -15.1 | -26.1 | -40.6 | -26.7 | 11.6 | 15.4 | 5.9 |
| ending (20) | 61.60-66.33 | -14.8 | -24.8 | -35.9 | -25.6 | 10.8 | 18.0 | 13.1 |

## Music map (original quick march, D major, 100 bpm = one footfall per beat)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, town -10.0, road -10.0, march -10.5, collapse -10.5, calm -10.5, explain -11.5, bolt -10.5, order -10.5, owner -11.0, ending -10.0. Applied section gains (dB): hook -11.1, town -10.2, road -8.1, march -10.8, collapse -11.1, calm -10.5, explain -10.1, bolt -9.2, order -7.2, owner -9.8, ending -10.5.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the quick march in step with the boots (fife, tuba oom-pah, snare), a stab and cymbal on 'wreck', a roll into the flash |
| 3.25 | 98 | town: the tune slow on soft horn over pads, glock on 'Broughton' and 'chains' |
| 8.40 | 252 | road: bars 5-6 on fife over the march, a horn call for the lieutenant, a held minor pad, timpani and glock on 'name' |
| 15.00 | 450 | bridge: the tune on pluck over a light march, then fife and a full march from 'whistle', horn and a roll on 'higher', cut dead on 'bang' |
| 30.45 | 914 | collapse: a sagging stab and timpani on 'corner', a stepping-down tuba under minor pads, another on 'against' |
| 34.87 | 1046 | calm: the tune slow on vibes, glock on 'nobody', then a low soft horn line for the injured |
| 40.73 | 1222 | explain: the tune slow on vibes, musicbox for the swing, a climbing pluck scale from 'time it', glock on 'climbs', a light beat under the boots card |
| 51.65 | 1550 | bolt: a see-saw tuba pulse over a minor pad, silent on 'snapped', the march and a roll back for 'marching finished it off' |
| 55.27 | 1658 | order: a horn call, a drum on 'Break step', then the tune wandering out of time on pluck |
| 58.40 | 1752 | owner: bars 5-6 on musicbox, silence under 'His name was Fitzgerald', one low chord after 'too' |
| 61.70 | 1851 | ending: bars 3-4 low on soft horn, a drum roll under 'dad's', a two-note button with cymbal after 'river' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_span (bed, integrated) | the river under the marching column (hook) | -29 | -29.0 | -43.8 | +0.00 |
| 2 | 0.000 | 0.0 | march_hook | the column stamps on the bridge | -13 | -19.0 | -33.8 | +0.00 |
| 3 | 1.267 | 38.0 | crack | something gives: iron crack | -15 | -21.0 | -35.8 | +0.00 |
| 4 | 1.333 | 40.0 | gasp | onlookers: 'ooh!' | -20 | -26.0 | -40.8 | +0.00 |
| 5 | 2.367 | 71.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 6 | 2.400 | 72.0 | whistle_bit | a snatch of whistling | -21 | -27.0 | -41.8 | +0.00 |
| 7 | 3.067 | 92.0 | amb_town (bed, integrated) | Manchester on the Irwell (shot 2) | -30 | -30.0 | -44.8 | +0.00 |
| 8 | 3.200 | 96.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 9 | 5.500 | 165.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 10 | 5.533 | 166.0 | sparkle | Broughton bridge: a sparkle | -20 | -26.0 | -40.8 | +0.00 |
| 11 | 6.700 | 201.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 12 | 6.733 | 202.0 | ting | iron | -18 | -24.0 | -38.8 | +0.00 |
| 13 | 6.900 | 207.0 | chains | the chains clank | -17 | -23.0 | -37.8 | +0.00 |
| 14 | 7.800 | 234.0 | amb_road (bed, integrated) | the road to town (shots 3-4) | -31 | -31.0 | -45.8 | +0.00 |
| 15 | 8.400 | 252.0 | march_road | boots on the road | -15 | -21.0 | -35.8 | +0.00 |
| 16 | 9.267 | 278.0 | cheer | someone cheers them home | -24 | -30.0 | -44.8 | +0.00 |
| 17 | 10.200 | 306.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 18 | 10.267 | 308.0 | count | four abreast: a tick each | -20 | -26.0 | -40.8 | +0.00 |
| 19 | 10.367 | 311.0 | count | four abreast: a tick each | -20 | -26.0 | -40.8 | +0.00 |
| 20 | 10.467 | 314.0 | count | four abreast: a tick each | -20 | -26.0 | -40.8 | +0.00 |
| 21 | 10.567 | 317.0 | count | four abreast: a tick each | -20 | -26.0 | -40.8 | +0.00 |
| 22 | 12.867 | 386.0 | sparkle | Fitzgerald: a sparkle | -18 | -24.0 | -38.8 | +0.00 |
| 23 | 13.733 | 412.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 24 | 13.767 | 413.0 | ting | remember | -20 | -26.0 | -40.8 | +0.00 |
| 25 | 14.167 | 425.0 | ting | that name | -18 | -24.0 | -38.8 | +0.00 |
| 26 | 14.533 | 436.0 | amb_bridge (bed, integrated) | on the bridge: water and working iron (shots 5-10) | -30 | -30.0 | -44.8 | +0.00 |
| 27 | 15.000 | 450.0 | march_on | boots reach the planks | -16 | -22.0 | -36.8 | +0.00 |
| 28 | 15.700 | 471.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 29 | 15.767 | 473.0 | boot | left / right: one heavy boot | -14 | -20.0 | -34.8 | +0.00 |
| 30 | 16.067 | 482.0 | boot | left / right: one heavy boot | -14 | -20.0 | -34.8 | +0.00 |
| 31 | 16.333 | 490.0 | boot | left / right: one heavy boot | -14 | -20.0 | -34.8 | +0.00 |
| 32 | 16.633 | 499.0 | boot | left / right: one heavy boot | -14 | -20.0 | -34.8 | +0.00 |
| 33 | 17.400 | 522.0 | march_bounce | in step: the deck thumps back | -14 | -20.0 | -34.8 | +0.00 |
| 34 | 17.567 | 527.0 | boing | the deck bounces: '!' | -16 | -22.0 | -36.8 | +0.00 |
| 35 | 18.200 | 546.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 36 | 18.233 | 547.0 | wobble | in time with the boots | -19 | -25.0 | -39.8 | +0.00 |
| 37 | 19.800 | 594.0 | march_fun | they carry on | -15 | -21.0 | -35.8 | +0.00 |
| 38 | 20.400 | 612.0 | gasp | the sensible ones: 'stop!' | -19 | -25.0 | -39.8 | +0.00 |
| 39 | 20.433 | 613.0 | pop | the '!' pops | -19 | -25.0 | -39.8 | +0.00 |
| 40 | 20.967 | 629.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 41 | 21.633 | 649.0 | laugh | the men think it's wonderful | -21 | -27.0 | -41.8 | +0.00 |
| 42 | 22.400 | 672.0 | whistling | the column whistles our own tune | -19 | -25.0 | -39.8 | +0.00 |
| 43 | 22.800 | 684.0 | march_stamp | stamping harder | -13 | -19.0 | -33.8 | +0.00 |
| 44 | 23.433 | 703.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 45 | 23.500 | 705.0 | stamp | stamp! | -11 | -17.0 | -31.8 | +0.00 |
| 46 | 24.600 | 738.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 47 | 24.633 | 739.0 | creak | the bridge groans back | -18 | -24.0 | -38.8 | +0.00 |
| 48 | 25.567 | 767.0 | up | higher | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 25.800 | 774.0 | march_high | higher, higher | -12 | -18.0 | -32.8 | +0.00 |
| 50 | 25.867 | 776.0 | up | higher | -18 | -24.0 | -38.8 | +0.00 |
| 51 | 26.300 | 789.0 | up | higher | -17 | -23.0 | -37.8 | +0.00 |
| 52 | 27.167 | 815.0 | bang | the bolt goes: BANG | -8 | -14.0 | -28.8 | +0.00 |
| 53 | 27.333 | 820.0 | groan | iron complains | -17 | -23.0 | -37.8 | +0.00 |
| 54 | 27.833 | 835.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 55 | 27.867 | 836.0 | volley | like a ragged volley of rifles | -13 | -19.0 | -33.8 | +0.00 |
| 56 | 28.067 | 842.0 | volley | like a ragged volley of rifles | -15 | -21.0 | -35.8 | +0.00 |
| 57 | 28.267 | 848.0 | volley | like a ragged volley of rifles | -13 | -19.0 | -33.8 | +0.00 |
| 58 | 28.467 | 854.0 | volley | like a ragged volley of rifles | -15 | -21.0 | -35.8 | +0.00 |
| 59 | 29.133 | 874.0 | amb_wading (bed, integrated) | men standing in the shallows (shots 11-12) | -29 | -29.0 | -43.8 | +0.00 |
| 60 | 29.133 | 874.0 | groan | the post leans | -13 | -19.0 | -33.8 | +0.00 |
| 61 | 29.833 | 895.0 | chains | chains running out | -13 | -19.0 | -33.8 | +0.00 |
| 62 | 30.500 | 915.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 63 | 30.700 | 921.0 | crash | a corner drops: iron and timber | -9 | -15.0 | -29.8 | +0.00 |
| 64 | 31.033 | 931.0 | splash | the first splash | -11 | -17.0 | -31.8 | +0.00 |
| 65 | 31.867 | 956.0 | splashes | about forty men go in | -11 | -17.0 | -31.8 | +0.00 |
| 66 | 32.633 | 979.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 67 | 32.667 | 980.0 | cry | 'whoa!' | -17 | -23.0 | -37.8 | +0.00 |
| 68 | 33.700 | 1011.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 69 | 33.733 | 1012.0 | clang | against the chains | -14 | -20.0 | -34.8 | +0.00 |
| 70 | 33.800 | 1014.0 | chains | chain rattle | -18 | -24.0 | -38.8 | +0.00 |
| 71 | 35.533 | 1066.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 72 | 35.567 | 1067.0 | trickle | only water | -19 | -25.0 | -39.8 | +0.00 |
| 73 | 35.900 | 1077.0 | tick | two | -20 | -26.0 | -40.8 | +0.00 |
| 74 | 36.033 | 1081.0 | tick | feet deep | -20 | -26.0 | -40.8 | +0.00 |
| 75 | 36.867 | 1106.0 | chime | nobody dies: relief | -17 | -23.0 | -37.8 | +0.00 |
| 76 | 37.800 | 1134.0 | amb_evening (bed, integrated) | the bank, evening (shot 13) | -31 | -31.0 | -45.8 | +0.00 |
| 77 | 37.933 | 1138.0 | slide | unluckily | -21 | -27.0 | -41.8 | +0.00 |
| 78 | 37.933 | 1138.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.8 | +0.00 |
| 79 | 38.900 | 1167.0 | drip | a drip off a shako | -19 | -25.0 | -39.8 | +0.00 |
| 80 | 40.000 | 1200.0 | creak | someone moves carefully | -21 | -27.0 | -41.8 | +0.00 |
| 81 | 40.500 | 1215.0 | amb_card (bed, integrated) | the bounce card (shot 14) | -37 | -37.0 | -51.8 | +0.00 |
| 82 | 40.633 | 1219.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.8 | +0.00 |
| 83 | 40.700 | 1221.0 | card_pop | an explainer card | -17 | -23.0 | -37.8 | +0.00 |
| 84 | 42.200 | 1266.0 | wobble | its natural bounce | -18 | -24.0 | -38.8 | +0.00 |
| 85 | 43.000 | 1290.0 | amb_garden (bed, integrated) | the swing in the garden (shot 15) | -31 | -31.0 | -45.8 | +0.00 |
| 86 | 43.133 | 1294.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.8 | +0.00 |
| 87 | 45.000 | 1350.0 | push | one small push | -19 | -25.0 | -39.8 | +0.00 |
| 88 | 45.667 | 1370.0 | pop | almost nothing: '?' | -19 | -25.0 | -39.8 | +0.00 |
| 89 | 46.133 | 1384.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 90 | 46.233 | 1387.0 | push | a push on time | -18 | -24.0 | -38.8 | +0.00 |
| 91 | 46.633 | 1399.0 | push | a push on time | -17 | -23.0 | -37.8 | +0.00 |
| 92 | 47.067 | 1412.0 | push | a push on time | -16 | -22.0 | -36.8 | +0.00 |
| 93 | 47.967 | 1439.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 94 | 48.000 | 1440.0 | creak | the ropes creak at the top | -18 | -24.0 | -38.8 | +0.00 |
| 95 | 48.267 | 1448.0 | up | higher | -19 | -25.0 | -39.8 | +0.00 |
| 96 | 48.700 | 1461.0 | whee | and higher: whee | -18 | -24.0 | -38.8 | +0.00 |
| 97 | 49.067 | 1472.0 | amb_card2 (bed, integrated) | the boots card (shot 16) | -37 | -37.0 | -51.8 | +0.00 |
| 98 | 49.200 | 1476.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.8 | +0.00 |
| 99 | 49.267 | 1478.0 | card_pop | an explainer card | -17 | -23.0 | -37.8 | +0.00 |
| 100 | 49.400 | 1482.0 | card_boots | boots landing together on the card | -14 | -20.0 | -34.8 | +0.00 |
| 101 | 51.133 | 1534.0 | chime | on the beat | -18 | -24.0 | -38.8 | +0.00 |
| 102 | 51.467 | 1544.0 | amb_bolt (bed, integrated) | back at the bolt (shot 17) | -31 | -31.0 | -45.8 | +0.00 |
| 103 | 51.600 | 1548.0 | creak | badly made: it grinds | -17 | -23.0 | -37.8 | +0.00 |
| 104 | 51.600 | 1548.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.8 | +0.00 |
| 105 | 52.200 | 1566.0 | ting | one bolt | -19 | -25.0 | -39.8 | +0.00 |
| 106 | 52.433 | 1573.0 | snap | snapped | -10 | -16.0 | -30.8 | +0.00 |
| 107 | 53.067 | 1592.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 108 | 53.300 | 1599.0 | slide | weak already | -21 | -27.0 | -41.8 | +0.00 |
| 109 | 53.867 | 1616.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 110 | 54.000 | 1620.0 | march_finish | the boots that finished the bolt | -13 | -19.0 | -33.8 | +0.00 |
| 111 | 55.033 | 1651.0 | amb_stone (bed, integrated) | the old stone bridge, evening (shot 18) | -31 | -31.0 | -45.8 | +0.00 |
| 112 | 55.167 | 1655.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.8 | +0.00 |
| 113 | 55.800 | 1674.0 | march_stone | in step on the stone bridge | -16 | -22.0 | -36.8 | +0.00 |
| 114 | 56.267 | 1688.0 | ting | a new order | -21 | -27.0 | -41.8 | +0.00 |
| 115 | 57.767 | 1733.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 116 | 57.800 | 1734.0 | shout | 'Break step!' (a drill shout under the narrator) | -20 | -26.0 | -40.8 | +0.00 |
| 117 | 58.167 | 1745.0 | amb_study (bed, integrated) | the owner's study: a clock (shot 19) | -34 | -34.0 | -48.8 | +0.00 |
| 118 | 58.200 | 1746.0 | march_broken | break step: a shuffle of boots | -17 | -23.0 | -37.8 | +0.00 |
| 119 | 58.300 | 1749.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.8 | +0.00 |
| 120 | 58.933 | 1768.0 | coins | he paid for it: coins | -18 | -24.0 | -38.8 | +0.00 |
| 121 | 60.100 | 1803.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 122 | 60.700 | 1821.0 | pop | that name again: '!' | -17 | -23.0 | -37.8 | +0.00 |
| 123 | 61.200 | 1836.0 | sparkle | the portrait sparkles | -18 | -24.0 | -38.8 | +0.00 |
| 124 | 61.467 | 1844.0 | amb_ending (bed, integrated) | the wreck at sunset (shot 20) | -31 | -31.0 | -45.8 | +0.00 |
| 125 | 61.600 | 1848.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.8 | +0.00 |
| 126 | 62.300 | 1869.0 | splashes | stomped: splashes | -15 | -21.0 | -35.8 | +0.00 |
| 127 | 62.900 | 1887.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 128 | 63.000 | 1890.0 | pop | dad's: '!' | -18 | -24.0 | -38.8 | +0.00 |
| 129 | 63.933 | 1918.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 130 | 63.967 | 1919.0 | splash | into the river | -12 | -18.0 | -32.8 | +0.00 |
| 131 | 64.433 | 1933.0 | drip | one last drop | -17 | -23.0 | -37.8 | +0.00 |
