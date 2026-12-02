# whale - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/whale/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,312,000 samples = 69.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.7 LUFS, max short-term -14.1 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -33.1 LUFS (voice gain +6.26 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.35 dB, active (>0.1 dB) on 19.40 % of samples, >0.5 dB on 9.21 %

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
    LRA high:  -14.5 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-5.50 | -14.6 | -25.6 | -35.2 | -25.1 | 10.6 | 9.8 | 4.9 |
| size+highway (2-3) | 5.50-13.33 | -14.5 | -24.5 | -34.8 | -24.2 | 9.6 | 9.4 | 6.0 |
| idea+card (4-5) | 13.33-21.00 | -14.8 | -24.8 | -37.5 | -24.7 | 9.8 | 11.1 | 3.6 |
| warning+pack (6-7) | 21.00-28.87 | -14.8 | -25.3 | -34.5 | -24.9 | 10.1 | 11.3 | 5.3 |
| crew (8) | 28.87-32.63 | -15.2 | -25.7 | -36.6 | -25.4 | 10.3 | 11.7 | 5.1 |
| boom+luckily (9-10) | 32.63-36.57 | -14.3 | -24.9 | -26.7 | -23.1 | 8.8 | 8.3 | 5.0 |
| car (11) | 36.57-39.67 | -14.5 | -25.0 | -36.0 | -25.1 | 10.6 | 9.4 | 7.3 |
| science (12-14) | 39.67-51.77 | -14.7 | -26.7 | -35.1 | -26.4 | 11.8 | 11.5 | 6.7 |
| clears+flatten (15-16) | 51.77-58.43 | -14.5 | -25.5 | -32.3 | -25.3 | 10.8 | 10.2 | 7.0 |
| owner (17) | 58.43-62.37 | -14.3 | -24.8 | -37.8 | -26.2 | 11.9 | 14.5 | 7.9 |
| vote+park (18-19) | 62.37-69.00 | -14.7 | -24.2 | -36.8 | -24.0 | 9.3 | 8.9 | 5.9 |

## Music map (original 1970s whistled TV-comedy tune, F major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, setup -10.0, idea -10.0, warn -10.5, crew -10.5, boom -10.5, car -10.5, science -12.0, after -11.0, owner -10.5, finale -9.5. Applied section gains (dB): hook -10.6, setup -10.6, idea -8.9, warn -8.6, crew -8.0, boom -6.3, car -7.4, science -10.0, after -8.8, owner -2.7, finale -10.8.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. The hook's last two footfalls (3.5, 4.0) are also 3 dB lower in the SFX for '...walking across it.'

| time s | frame | music |
|---|---|---|
| 0.17 | 5 | hook: light whistle over a soft pad, stab + timpani on 'dynamite', snare roll into the flash |
| 5.65 | 170 | setup: jaunty whistled theme with oom-pah and brushes, sour horn wobble on 'smell', plucks for the highway department, tuba fall on 'problem' |
| 14.57 | 437 | idea: glock 'ding', pompous tuba walk into a brass chord + cymbal on 'blow it up', plucks + vibes for the card |
| 21.10 | 633 | warn: tense tuba + plucks, dissonant stab on 'far too much', cheeky whistled theme with march snare, cymbal on 'anyway' |
| 28.92 | 868 | crew: ticking pluck pulse + snare roll building, then silence for the boom |
| 33.37 | 1001 | boom: silence for the blast, descending pizzicato 'rain' for the blubber, warm relief chord on 'way back' |
| 37.40 | 1122 | car: glock sparkles + bright horn chord on the brand new car, ominous low tuba + timpani at 'a quarter of a mile' |
| 39.82 | 1194 | science: soft vibes theme over a pad, silence for the ketchup stomp, pluck splash on 'everywhere', timpani build, silence for the big stomp |
| 51.97 | 1559 | after: sad descending tuba, plodding burial, plucks into silence before the crunch, stab after it |
| 62.25 | 1868 | owner: deadpan bass walk, then a 'wah-wah-wah-waaah' sad trombone after 'Get a Whale of a Deal' |
| 62.70 | 1881 | finale: warm vibes theme for the vote, the full band with whistle from 'officially', cymbal on 'exploding', final F major chord on 'park' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more valley reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_beach (bed, integrated) | the beach: surf, wind, gulls, a few onlookers (shot 1) | -27 | -27.0 | -41.8 | +0.00 |
| 2 | 2.067 | 62.0 | gull | a gull cries over the whale | -14 | -20.0 | -34.8 | +0.00 |
| 3 | 3.400 | 102.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 4 | 3.600 | 108.0 | crate | dynamite crates set down | -11 | -17.0 | -31.8 | -0.20 |
| 5 | 3.900 | 117.0 | crate | dynamite crates set down | -11 | -17.0 | -31.8 | -0.20 |
| 6 | 4.200 | 126.0 | crate | dynamite crates set down | -11 | -17.0 | -31.8 | -0.20 |
| 7 | 4.933 | 148.0 | ting | the dynamite gleams | -15 | -21.0 | -35.8 | +0.00 |
| 8 | 5.367 | 161.0 | amb_beach (bed, integrated) | the beach (shots 2-4) | -28 | -28.0 | -42.8 | +0.00 |
| 9 | 5.500 | 165.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -28.8 | +0.00 |
| 10 | 5.933 | 178.0 | tape | a tape measure zips along the whale | -13 | -19.0 | -33.8 | -0.10 |
| 11 | 7.500 | 225.0 | weight | the 8-ton weight drops: clunk | -9 | -15.0 | -29.8 | +0.00 |
| 12 | 8.300 | 249.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 13 | 8.700 | 261.0 | stink | the stink wobbles up | -12 | -18.0 | -32.8 | +0.00 |
| 14 | 9.033 | 271.0 | eww | the onlookers: 'eww' | -12 | -18.0 | -32.8 | +0.00 |
| 15 | 9.333 | 280.0 | whoosh_xfade | crossfade into shot 3 | -16 | -22.0 | -36.8 | +0.00 |
| 16 | 11.000 | 330.0 | sign_ding | the highway sign: ding | -14 | -20.0 | -34.8 | +0.00 |
| 17 | 12.800 | 384.0 | sigh | the crew sighs | -14 | -20.0 | -34.8 | +0.00 |
| 18 | 14.500 | 435.0 | idea | the idea bubble pops up | -14 | -20.0 | -34.8 | +0.00 |
| 19 | 16.633 | 499.0 | kaboom_toy | inside the bubble: a tiny cartoon 'pff' | -12 | -18.0 | -32.8 | +0.00 |
| 20 | 17.133 | 514.0 | amb_card (bed, integrated) | card: soft surf under the diagram (shot 5) | -33 | -33.0 | -47.8 | +0.00 |
| 21 | 17.267 | 518.0 | pop | the card pops up | -15 | -21.0 | -35.8 | +0.00 |
| 22 | 17.267 | 518.0 | whoosh_xfade | crossfade into shot 5 | -16 | -22.0 | -36.8 | +0.00 |
| 23 | 18.700 | 561.0 | pops | the whale breaks into neat pieces | -13 | -19.0 | -33.8 | +0.00 |
| 24 | 19.867 | 596.0 | gulls | gulls arrive for the pieces | -13 | -19.0 | -33.8 | +0.00 |
| 25 | 20.867 | 626.0 | amb_beach_crowd (bed, integrated) | the beach with the crowd (shots 6-10) | -28 | -28.0 | -42.8 | +0.00 |
| 26 | 21.000 | 630.0 | whoosh_xfade | crossfade into shot 6 | -16 | -22.0 | -36.8 | +0.00 |
| 27 | 24.333 | 730.0 | ahem | the veteran: 'ahem' | -13 | -19.0 | -33.8 | +0.00 |
| 28 | 24.800 | 744.0 | warn_pop | the warning sign pops | -13 | -19.0 | -33.8 | +0.00 |
| 29 | 24.800 | 744.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 30 | 26.700 | 801.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 31 | 26.900 | 807.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 32 | 27.100 | 813.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 33 | 27.300 | 819.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 34 | 27.500 | 825.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 35 | 27.700 | 831.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 36 | 27.900 | 837.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 37 | 28.100 | 843.0 | crate | crate after crate stacked up | -12 | -18.0 | -32.8 | -0.25 |
| 38 | 29.733 | 892.0 | camera | the news camera whirrs | -18 | -24.0 | -38.8 | -0.40 |
| 39 | 31.367 | 941.0 | shuffle | the crowd shuffles back over the sand | -16 | -22.0 | -36.8 | +0.00 |
| 40 | 31.667 | 950.0 | murmur | nervous murmur | -16 | -22.0 | -37.0 | +0.00 |
| 41 | 32.700 | 981.0 | boom | BOOM: half a ton of dynamite | +0 | -6.0 | -20.8 | +0.00 |
| 42 | 32.967 | 989.0 | screams | the crowd: 'whoa!' | -12 | -18.0 | -32.8 | +0.00 |
| 43 | 33.267 | 998.0 | blubber_rain | blubber rains down: splat, splat, splat | -9 | -15.0 | -29.8 | +0.00 |
| 44 | 35.200 | 1056.0 | chunk_land | a chunk thuds into the sand short of the crowd | -10 | -16.0 | -30.8 | +0.30 |
| 45 | 35.567 | 1067.0 | chunk_land | a chunk thuds into the sand short of the crowd | -10 | -16.0 | -30.8 | +0.10 |
| 46 | 35.933 | 1078.0 | chunk_land | a chunk thuds into the sand short of the crowd | -10 | -16.0 | -30.8 | -0.10 |
| 47 | 36.133 | 1084.0 | relief | the crowd: relieved laugh | -15 | -21.0 | -35.8 | +0.00 |
| 48 | 36.300 | 1089.0 | chunk_land | a chunk thuds into the sand short of the crowd | -10 | -16.0 | -30.8 | -0.30 |
| 49 | 36.433 | 1093.0 | amb_dunes (bed, integrated) | up on the dunes a quarter mile off: wind, distant surf (shot 11) | -29 | -29.0 | -43.8 | +0.00 |
| 50 | 36.567 | 1097.0 | whoosh_xfade | crossfade into shot 11 | -16 | -22.0 | -36.8 | +0.00 |
| 51 | 37.333 | 1120.0 | sparkle | the new car sparkles | -13 | -19.0 | -33.8 | +0.00 |
| 52 | 37.833 | 1135.0 | sparkle | another sparkle | -14 | -20.0 | -34.8 | +0.00 |
| 53 | 38.400 | 1152.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 54 | 39.533 | 1186.0 | amb_golden (bed, integrated) | golden evening: soft surf, gulls (shots 12-14) | -30 | -30.0 | -44.8 | +0.00 |
| 55 | 39.667 | 1190.0 | pop | the card pops up | -15 | -21.0 | -35.8 | +0.00 |
| 56 | 39.667 | 1190.0 | whoosh_xfade | crossfade into shot 12 | -16 | -22.0 | -36.8 | +0.00 |
| 57 | 42.267 | 1268.0 | throw | pieces thrown outward: whoosh | -11 | -17.0 | -31.8 | +0.00 |
| 58 | 43.333 | 1300.0 | whoosh_xfade | crossfade into shot 13 | -16 | -22.0 | -36.8 | +0.00 |
| 59 | 43.633 | 1309.0 | packet | STOMP: the ketchup packet bursts | -6 | -12.0 | -26.8 | +0.00 |
| 60 | 46.633 | 1399.0 | squirt | ketchup goes everywhere | -14 | -20.0 | -34.8 | +0.00 |
| 61 | 47.233 | 1417.0 | splot | splot: mostly on you | -9 | -15.0 | -29.8 | +0.00 |
| 62 | 47.233 | 1417.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 63 | 48.033 | 1441.0 | groan | the kid: 'ugh' | -13 | -19.0 | -33.8 | +0.00 |
| 64 | 48.300 | 1449.0 | pop | the card pops up | -15 | -21.0 | -35.8 | +0.00 |
| 65 | 48.300 | 1449.0 | whoosh_xfade | crossfade into shot 14 | -16 | -22.0 | -36.8 | +0.00 |
| 66 | 51.367 | 1541.0 | stomp | a giant boot STOMPS | -7 | -13.0 | -27.8 | +0.00 |
| 67 | 51.633 | 1549.0 | amb_beach_after (bed, integrated) | after the blast: surf, wind (shots 15-17) | -28 | -28.0 | -42.8 | +0.00 |
| 68 | 51.767 | 1553.0 | whoosh_xfade | crossfade into shot 15 | -16 | -22.0 | -36.8 | +0.00 |
| 69 | 53.467 | 1604.0 | flies | the whale is still there: a sad wobble | -15 | -21.0 | -35.8 | +0.00 |
| 70 | 54.800 | 1644.0 | shovel | shovels into the sand | -14 | -20.0 | -34.8 | +0.30 |
| 71 | 55.100 | 1653.0 | shovel | shovels into the sand | -14 | -20.0 | -34.8 | -0.30 |
| 72 | 55.167 | 1655.0 | whoosh_xfade | crossfade into shot 16 | -16 | -22.0 | -36.8 | +0.00 |
| 73 | 55.400 | 1662.0 | shovel | shovels into the sand | -14 | -20.0 | -34.8 | +0.30 |
| 74 | 55.933 | 1678.0 | fall | a chunk whistles down | -14 | -20.0 | -34.8 | +0.00 |
| 75 | 56.667 | 1700.0 | crunch | CRUNCH: the roof caves in | -3 | -9.0 | -23.8 | +0.00 |
| 76 | 60.233 | 1807.0 | sigh | the veteran sighs | -13 | -19.0 | -33.8 | +0.00 |
| 77 | 61.167 | 1835.0 | banner | the old banner unrolls | -15 | -21.0 | -35.8 | +0.00 |
| 78 | 61.167 | 1835.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 79 | 62.233 | 1867.0 | amb_park (bed, integrated) | golden evening at the park, townsfolk (shots 18-19) | -28 | -28.0 | -42.8 | +0.00 |
| 80 | 62.367 | 1871.0 | whoosh_xfade | crossfade into shot 18 | -16 | -22.0 | -36.8 | +0.00 |
| 81 | 64.233 | 1927.0 | ballot | ballots drop in the box | -15 | -21.0 | -35.8 | +0.00 |
| 82 | 64.367 | 1931.0 | cheer | the town cheers | -12 | -18.0 | -32.8 | +0.00 |
| 83 | 65.467 | 1964.0 | whoosh_xfade | crossfade into shot 19 | -16 | -22.0 | -36.8 | +0.00 |
| 84 | 66.433 | 1993.0 | laugh | the townsfolk laugh | -14 | -20.0 | -34.8 | +0.00 |
| 85 | 66.867 | 2006.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 86 | 67.933 | 2038.0 | gull | a gull has the last word | -14 | -20.0 | -34.8 | +0.00 |
