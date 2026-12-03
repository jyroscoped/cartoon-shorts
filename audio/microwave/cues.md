# microwave - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/microwave/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,072,000 samples = 64.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -10.7 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.6 LUFS, music -25.3 LUFS, sfx -36.7 LUFS (voice gain +6.38 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.90 dB, active (>0.1 dB) on 20.83 % of samples, >0.5 dB on 10.44 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.6 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-5.37 | -15.1 | -26.1 | -38.7 | -25.9 | 10.8 | 10.9 | 4.7 |
| factory+study (2-3) | 5.37-12.27 | -14.6 | -25.4 | -39.9 | -25.3 | 10.7 | 10.2 | 5.6 |
| magnetron (4) | 12.27-19.47 | -14.4 | -24.4 | -35.3 | -24.1 | 9.8 | 8.6 | 4.9 |
| pocket (5) | 19.47-23.47 | -14.7 | -25.8 | -34.8 | -25.3 | 10.7 | 9.7 | 7.4 |
| melted+snacks (6-7) | 23.47-27.73 | -13.8 | -25.1 | -37.2 | -24.9 | 11.1 | 11.3 | 3.7 |
| popcorn (8) | 27.73-31.53 | -14.5 | -23.2 | -33.7 | -22.8 | 8.3 | 7.8 | 3.0 |
| patent+luckily (9-10) | 31.53-35.67 | -14.7 | -23.5 | -34.0 | -23.2 | 8.5 | 8.1 | 4.9 |
| unluckily (11) | 35.67-40.03 | -14.7 | -28.0 | -36.2 | -27.4 | 12.7 | 12.4 | 6.2 |
| cards (12-14) | 40.03-52.67 | -14.8 | -26.8 | -40.4 | -26.7 | 11.8 | 10.8 | 8.2 |
| kitchen (15-16) | 52.67-58.07 | -14.4 | -24.9 | -40.3 | -24.8 | 10.4 | 10.9 | 5.5 |
| paid (17) | 58.07-60.90 | -13.8 | -23.8 | -42.0 | -23.7 | 10.0 | 8.5 | 5.7 |
| dollars (18) | 60.90-64.00 | -15.0 | -25.0 | -36.7 | -24.7 | 9.7 | 12.2 | 1.9 |

## Music map (original prairie fair-band tune, G major, 128 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, lab -10.5, melt -10.0, snacks -10.0, oven -10.5, science -12.0, kitchen -10.5, finale -10.0. Applied section gains (dB): hook -10.6, lab -9.0, melt -2.7, snacks -9.9, oven -10.0, science -11.8, kitchen -11.4, finale -8.1.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.10 | 3 | hook: low pluck pulse over F and Dm pads, a tuba thud + drum on 'pounds', glock on 'melted', roll into the flash |
| 5.47 | 164 | lab: the tune on plucks (low plucks join at the factory), glock on 'invisible waves' and the tube count, a tense tick from 'feels', a brass stab on 'sticky' |
| 23.50 | 705 | melt: an Dm pad and a sinking horn on 'melted' |
| 24.78 | 744 | snacks: a bouncy pluck pulse, the tune on flute from 'gets', a roll, cymbal, drum and glock burst on 'pop' |
| 31.58 | 948 | oven: a drum + glock on 'patents', the tune bright on plucks + flute for 'luckily', a plodding tuba under 'unluckily', a sinking horn on 'cool' |
| 40.15 | 1205 | science: the tune on vibes over a soft pluck pulse and pads for the cards, glock on 'heat' |
| 52.75 | 1582 | kitchen: the tune on plucks + flute over pads, glock on 'kitchen counter' |
| 58.17 | 1745 | finale: the tune quiet on vibes for the reward, a stop + two plucks on 'dollars', a wah-wah horn on 'not even enough', a dry two-note button on 'bars' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_lab (bed, integrated) | hook: the lab around the giant oven (shot 1) | -30 | -30.0 | -44.6 | +0.00 |
| 2 | 0.000 | 0.0 | buzz (bed, integrated) | the giant oven hums | -30 | -30.0 | -44.6 | +0.00 |
| 3 | 0.767 | 23.0 | boing | seven hundred and fifty pounds: a heavy cartoon boing | -15 | -21.0 | -35.6 | +0.00 |
| 4 | 0.900 | 27.0 | whoa | the men: whoa | -17 | -23.0 | -37.6 | +0.00 |
| 5 | 4.200 | 126.0 | amb_card (bed, integrated) | the candy bar card (shot 1) | -36 | -36.0 | -50.6 | +0.00 |
| 6 | 4.200 | 126.0 | squelch | the candy bar melting | -15 | -21.0 | -35.6 | +0.00 |
| 7 | 4.200 | 126.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.6 | +0.00 |
| 8 | 5.233 | 157.0 | amb_yard (bed, integrated) | the factory yard: breeze, sparrows, the works (shot 2) | -29 | -29.0 | -43.6 | +0.00 |
| 9 | 5.367 | 161.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -28.6 | +0.00 |
| 10 | 7.467 | 224.0 | amb_lab (bed, integrated) | the lab (shot 2) | -30 | -30.0 | -44.6 | +0.00 |
| 11 | 7.467 | 224.0 | buzz (bed, integrated) | the magnetron on the bench | -28 | -28.0 | -42.6 | +0.00 |
| 12 | 7.467 | 224.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.6 | +0.00 |
| 13 | 9.700 | 291.0 | amb_study (bed, integrated) | the study at night: clock, crickets (shot 3) | -31 | -31.0 | -45.6 | +0.00 |
| 14 | 9.833 | 295.0 | whoosh_xfade | crossfade into shot 3 | -17 | -23.0 | -37.6 | +0.00 |
| 15 | 11.300 | 339.0 | ding | the idea pops up: physics! | -16 | -22.0 | -36.6 | +0.00 |
| 16 | 11.667 | 350.0 | pages | pages turning | -21 | -27.0 | -41.6 | +0.00 |
| 17 | 12.133 | 364.0 | amb_lab (bed, integrated) | the lab (shot 4) | -30 | -30.0 | -44.6 | +0.00 |
| 18 | 12.267 | 368.0 | buzz (bed, integrated) | the magnetron close up | -20 | -20.0 | -34.6 | +0.00 |
| 19 | 12.267 | 368.0 | whoosh_xfade | crossfade into shot 4 | -17 | -23.0 | -37.6 | +0.00 |
| 20 | 15.600 | 468.0 | waves | the invisible waves roll out | -17 | -23.0 | -37.6 | +0.00 |
| 21 | 16.833 | 505.0 | amb_factory (bed, integrated) | the factory hall (shot 4) | -28 | -28.0 | -42.6 | +0.00 |
| 22 | 16.833 | 505.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.6 | +0.00 |
| 23 | 18.533 | 556.0 | clatter | the tables filling with tubes | -20 | -26.0 | -40.6 | +0.00 |
| 24 | 19.467 | 584.0 | amb_lab (bed, integrated) | the lab (shot 5) | -30 | -30.0 | -44.6 | +0.00 |
| 25 | 19.467 | 584.0 | buzz (bed, integrated) | the running magnetron | -22 | -22.0 | -36.6 | +0.00 |
| 26 | 21.900 | 657.0 | warm | something warm: a rising wobble | -20 | -26.0 | -40.6 | +0.00 |
| 27 | 22.400 | 672.0 | squelch | sticky | -13 | -19.0 | -33.6 | +0.00 |
| 28 | 22.600 | 678.0 | uh | Percy: uh-oh | -17 | -23.0 | -37.6 | +0.00 |
| 29 | 23.467 | 704.0 | amb_card (bed, integrated) | the melted candy card (shot 6) | -36 | -36.0 | -50.6 | +0.00 |
| 30 | 24.167 | 725.0 | squelch | melted | -15 | -21.0 | -35.6 | +0.00 |
| 31 | 24.733 | 742.0 | amb_lab (bed, integrated) | the lab (shots 7-8) | -30 | -30.0 | -44.6 | +0.00 |
| 32 | 24.733 | 742.0 | buzz (bed, integrated) | the magnetron | -25 | -25.0 | -39.6 | +0.00 |
| 33 | 26.700 | 801.0 | pop | the snacks pop onto the bench | -15 | -21.0 | -35.6 | +0.00 |
| 34 | 27.067 | 812.0 | crinkle | the paper bag | -18 | -24.0 | -38.6 | +0.00 |
| 35 | 27.733 | 832.0 | crinkle | he holds up the bag | -18 | -24.0 | -38.6 | +0.00 |
| 36 | 30.167 | 905.0 | popcorn | the popcorn pops all over the lab | -9 | -15.0 | -29.6 | +0.00 |
| 37 | 30.500 | 915.0 | whoa | the colleague: whoa | -16 | -22.0 | -36.6 | +0.00 |
| 38 | 31.467 | 944.0 | slide | the patent slides in | -18 | -24.0 | -38.6 | +0.00 |
| 39 | 31.533 | 946.0 | amb_card (bed, integrated) | the patent card (shot 9) | -36 | -36.0 | -50.6 | +0.00 |
| 40 | 32.533 | 976.0 | stamp | the seal stamped | -10 | -16.0 | -30.6 | +0.00 |
| 41 | 34.133 | 1024.0 | amb_lab (bed, integrated) | the lab and the giant oven (shots 10-11) | -30 | -30.0 | -44.6 | +0.00 |
| 42 | 34.133 | 1024.0 | buzz (bed, integrated) | the giant oven running | -27 | -27.0 | -41.6 | +0.00 |
| 43 | 34.600 | 1038.0 | steam | steam puffs from the oven | -17 | -23.0 | -37.6 | +0.00 |
| 44 | 35.067 | 1052.0 | ding | food in minutes: ding | -14 | -20.0 | -34.6 | +0.00 |
| 45 | 36.833 | 1105.0 | plonk | a grown man appears | -17 | -23.0 | -37.6 | +0.00 |
| 46 | 36.933 | 1108.0 | plonk | a grown man appears | -17 | -23.0 | -37.6 | +0.00 |
| 47 | 37.033 | 1111.0 | plonk | a grown man appears | -17 | -23.0 | -37.6 | +0.00 |
| 48 | 37.133 | 1114.0 | plonk | a grown man appears | -17 | -23.0 | -37.6 | +0.00 |
| 49 | 37.233 | 1117.0 | plonk | a grown man appears | -17 | -23.0 | -37.6 | +0.00 |
| 50 | 38.633 | 1159.0 | pipes | the water pipes gurgle and drip | -18 | -24.0 | -38.6 | +0.00 |
| 51 | 38.633 | 1159.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.6 | +0.00 |
| 52 | 39.900 | 1197.0 | amb_card (bed, integrated) | cards (shots 12-14) | -36 | -36.0 | -50.6 | +0.00 |
| 53 | 40.033 | 1201.0 | pop | a card pops up | -17 | -23.0 | -37.6 | +0.00 |
| 54 | 40.033 | 1201.0 | whoosh_xfade | crossfade into shot 12 | -17 | -23.0 | -37.6 | +0.00 |
| 55 | 42.633 | 1279.0 | wobble | the molecules twist | -19 | -25.0 | -39.6 | +0.00 |
| 56 | 45.267 | 1358.0 | pop | a card pops up | -17 | -23.0 | -37.6 | +0.00 |
| 57 | 46.367 | 1391.0 | bumps | the molecules bump and rub | -18 | -24.0 | -38.6 | +0.00 |
| 58 | 48.667 | 1460.0 | warm | it makes heat | -19 | -25.0 | -39.6 | +0.00 |
| 59 | 49.100 | 1473.0 | pop | a card pops up | -17 | -23.0 | -37.6 | +0.00 |
| 60 | 49.267 | 1478.0 | rub | hands rubbing | -18 | -24.0 | -38.6 | +0.00 |
| 61 | 51.933 | 1558.0 | rub | very very fast | -16 | -22.0 | -36.6 | +0.00 |
| 62 | 52.533 | 1576.0 | amb_kitchen (bed, integrated) | the kitchen in 1967 (shot 15) | -30 | -30.0 | -44.6 | +0.00 |
| 63 | 52.667 | 1580.0 | whoosh_xfade | crossfade into shot 15 | -17 | -23.0 | -37.6 | +0.00 |
| 64 | 54.967 | 1649.0 | ding | the kitchen oven: ding | -15 | -21.0 | -35.6 | +0.00 |
| 65 | 55.600 | 1668.0 | amb_card (bed, integrated) | the oven card (shot 16) | -36 | -36.0 | -50.6 | +0.00 |
| 66 | 55.600 | 1668.0 | pop | a card pops up | -17 | -23.0 | -37.6 | +0.00 |
| 67 | 56.967 | 1709.0 | squelch | the candy bar melts again | -16 | -22.0 | -36.6 | +0.00 |
| 68 | 57.933 | 1738.0 | amb_lab (bed, integrated) | the lab (shots 17-18) | -30 | -30.0 | -44.6 | +0.00 |
| 69 | 58.067 | 1742.0 | whoosh_xfade | crossfade into shot 17 | -17 | -23.0 | -37.6 | +0.00 |
| 70 | 59.167 | 1775.0 | envelope | the envelope | -18 | -24.0 | -38.6 | +0.00 |
| 71 | 60.967 | 1829.0 | till | two dollars: ding | -12 | -18.0 | -32.6 | +0.00 |
| 72 | 61.633 | 1849.0 | slide_down | not even enough | -18 | -24.0 | -38.6 | +0.00 |
| 73 | 62.267 | 1868.0 | stack | a tower of candy bars stacks up | -17 | -23.0 | -37.6 | +0.00 |
