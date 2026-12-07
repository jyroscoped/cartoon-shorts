# monks - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/monks/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,144,000 samples = 65.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.1 LU, max momentary -10.3 LUFS, max short-term -14.1 LUFS
- Stems: voice -14.7 LUFS, music -25.3 LUFS, sfx -37.4 LUFS (voice gain +6.24 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.83 dB, active (>0.1 dB) on 18.18 % of samples, >0.5 dB on 8.00 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.1 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.6 LUFS
    LRA high:  -14.5 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.53 | -14.0 | -24.5 | -34.7 | -24.1 | 10.1 | 10.6 | 7.1 |
| lab (2-4) | 2.53-9.83 | -14.3 | -24.8 | -37.9 | -24.6 | 10.3 | 10.2 | 5.6 |
| letter (5) | 9.83-14.47 | -14.7 | -25.7 | -41.6 | -25.7 | 11.0 | 10.3 | 6.7 |
| nollet (6) | 14.47-17.63 | -14.9 | -25.4 | -40.3 | -25.3 | 10.4 | 10.0 | 5.2 |
| court (7) | 17.63-21.83 | -14.7 | -24.7 | -38.4 | -24.5 | 9.8 | 8.5 | 5.0 |
| spark (8-9) | 21.83-25.97 | -13.9 | -23.9 | -34.8 | -23.7 | 9.8 | 10.0 | 0.5 |
| monastery (10-11) | 25.97-34.30 | -14.8 | -24.8 | -37.6 | -24.6 | 9.8 | 9.1 | 5.1 |
| luck (12-13) | 34.30-38.83 | -14.8 | -25.3 | -39.1 | -25.2 | 10.4 | 9.0 | 4.7 |
| cards (14-16) | 38.83-48.97 | -14.6 | -26.6 | -38.6 | -26.4 | 11.8 | 11.5 | 6.1 |
| circle (17) | 48.97-52.63 | -14.1 | -24.1 | -37.7 | -24.0 | 9.8 | 10.2 | 2.3 |
| named (18) | 52.63-55.87 | -15.0 | -25.5 | -36.5 | -25.2 | 10.2 | 10.3 | 7.6 |
| gadget (19) | 55.87-59.53 | -14.8 | -25.8 | -42.5 | -25.7 | 10.9 | 10.1 | 7.3 |
| refuse (20) | 59.53-62.30 | -14.0 | -25.0 | -42.5 | -24.9 | 10.9 | 11.2 | 5.3 |
| finale (21) | 62.30-65.50 | -15.4 | -25.4 | -34.3 | -24.9 | 9.5 | 11.0 | 6.0 |

## Music map (original gavotte, D major, 120 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, lab -10.5, letter -11.0, nollet -10.5, court -10.0, spark -10.0, monastery -10.0, luck -10.5, explain -12.0, circle -10.0, named -10.5, gadget -11.0, refuse -11.0, finale -10.0. Applied section gains (dB): hook -8.7, lab -10.4, letter -7.8, nollet -10.3, court -11.7, spark -6.8, monastery -8.8, luck -9.7, explain -11.7, circle -9.4, named -10.4, gadget -10.4, refuse -6.8, finale -11.3.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a ticking pluck ostinato over a pad and a swelling roll, a stab, drum and cymbal on 'jumped', a puzzled vibes pair, a roll into the flash |
| 2.58 | 77 | lab: the tune on pluck (harpsichord colour) over soft pads, glock on 'stored', a held breath at 'touches', a stab and cymbal on 'it' |
| 9.88 | 297 | letter: a sagging stab on 'terrible' over minor pads, a stern tuba pair on 'not', a drum on 'France' |
| 14.57 | 437 | nollet: the tune on musicbox over pads at night, glock on 'own' |
| 17.68 | 530 | court: the tune grand on horn over a march oom-pah and snare, a drum on 'king', a cymbal on 'guards' |
| 21.88 | 656 | spark: a stab on 'spark', a roll into a stab, drum and cymbal on 'leap', the tune bouncy on fife as the court laughs; a sagging vibes pair for the dazed guards |
| 26.02 | 780 | monastery: the tune on fife over a light oom-pah as Nollet walks the ring, a pad swell for the whole circle; a stab on 'monk', a roll into a full hit on 'jumps' |
| 34.35 | 1030 | luck: bars 5-8 bouncy on fife, glock on 'fast'; a sagging stab on 'unluckily' |
| 38.93 | 1168 | explain: the tune slow on vibes over soft pads and a quarter-note pluck, glock on 'stops', 'rushes' and 'instantly' |
| 49.07 | 1472 | circle: rising pads over a timpani crescendo as the push goes round, a full stab, cymbal and drum on 'circle' |
| 52.68 | 1580 | named: bars 5-6 on horn over pads, glock on 'Leyden', a stab and cymbal on 'zapped' |
| 55.92 | 1678 | gadget: the tune's opening on musicbox over a soft pad, glock on 'gadget' |
| 59.58 | 1787 | refuse: minor pads, a stern tuba pair on 'not', a drum on 'France' |
| 62.40 | 1872 | finale: bars 5-8 warm on horn and fife over a light oom-pah, golden; a roll into a stab on 'instead', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_meadow (bed, integrated) | the monastery meadow (hook) | -30 | -30.0 | -44.7 | +0.00 |
| 2 | 1.000 | 30.0 | zap | the jar discharges into the ring | -11 | -17.0 | -31.7 | +0.00 |
| 3 | 1.067 | 32.0 | yelp | two hundred 'ow!'s | -15 | -21.0 | -35.7 | +0.00 |
| 4 | 1.500 | 45.0 | land | they land together | -14 | -20.0 | -34.7 | +0.00 |
| 5 | 1.800 | 54.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 6 | 2.400 | 72.0 | amb_lab (bed, integrated) | the Leiden lab (shots 2-5) | -32 | -32.0 | -46.7 | +0.00 |
| 7 | 2.533 | 76.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 8 | 2.733 | 82.0 | whir | the friction globe turns | -21 | -27.0 | -41.7 | +0.00 |
| 9 | 6.167 | 185.0 | sparkle | stored: a sparkle | -18 | -24.0 | -38.7 | +0.00 |
| 10 | 7.700 | 231.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 11 | 7.733 | 232.0 | crackle | little sparks on the brass ball | -19 | -25.0 | -39.7 | +0.00 |
| 12 | 8.467 | 254.0 | ting | glass ting | -19 | -25.0 | -39.7 | +0.00 |
| 13 | 9.500 | 285.0 | zap | ZAP | -10 | -16.0 | -30.7 | +0.00 |
| 14 | 9.600 | 288.0 | oof | 'ow!' | -14 | -20.0 | -34.7 | +0.00 |
| 15 | 9.833 | 295.0 | scribble | a quill scratching | -21 | -27.0 | -41.7 | +0.00 |
| 16 | 11.633 | 349.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 17 | 11.800 | 354.0 | pop | no: a pop | -18 | -24.0 | -38.7 | +0.00 |
| 18 | 13.733 | 412.0 | pop | the crown bubble pops in | -17 | -23.0 | -37.7 | +0.00 |
| 19 | 14.333 | 430.0 | amb_study (bed, integrated) | Paris at night (shot 6) | -31 | -31.0 | -45.7 | +0.00 |
| 20 | 14.467 | 434.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.7 | +0.00 |
| 21 | 15.900 | 477.0 | paper | the letter rustles | -21 | -27.0 | -41.7 | +0.00 |
| 22 | 16.500 | 495.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 23 | 16.900 | 507.0 | sparkle | his own jar: a sparkle | -17 | -23.0 | -37.7 | +0.00 |
| 24 | 17.500 | 525.0 | amb_court (bed, integrated) | the king's courtyard (shots 7-9) | -29 | -29.0 | -43.7 | +0.00 |
| 25 | 17.633 | 529.0 | whoosh_xfade | crossfade into shot 7 | -18 | -24.0 | -38.7 | +0.00 |
| 26 | 17.667 | 530.0 | fanfare | a little court flourish | -19 | -25.0 | -39.7 | +0.00 |
| 27 | 18.800 | 564.0 | march | 180 guards march in step | -19 | -25.0 | -39.7 | +0.00 |
| 28 | 19.100 | 573.0 | march | 180 guards march in step | -19 | -25.0 | -39.7 | +0.00 |
| 29 | 19.400 | 582.0 | march | 180 guards march in step | -19 | -25.0 | -39.7 | +0.00 |
| 30 | 19.700 | 591.0 | march | 180 guards march in step | -19 | -25.0 | -39.7 | +0.00 |
| 31 | 20.000 | 600.0 | march | 180 guards march in step | -19 | -25.0 | -39.7 | +0.00 |
| 32 | 20.967 | 629.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 33 | 21.000 | 630.0 | clasp | they join hands | -21 | -27.0 | -41.7 | +0.00 |
| 34 | 22.033 | 661.0 | zap | the spark | -10 | -16.0 | -30.7 | +0.00 |
| 35 | 22.133 | 664.0 | oof | the first guard: 'ow!' | -15 | -21.0 | -35.7 | +0.00 |
| 36 | 22.800 | 684.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 37 | 23.800 | 714.0 | yelp | 180 guards yelp | -14 | -20.0 | -34.7 | +0.00 |
| 38 | 24.100 | 723.0 | laugh | the court laughs | -16 | -22.0 | -36.7 | +0.00 |
| 39 | 24.167 | 725.0 | land | they land, boots | -13 | -19.0 | -33.7 | +0.00 |
| 40 | 24.533 | 736.0 | fizz | smoking hair fizzles | -21 | -27.0 | -41.7 | +0.00 |
| 41 | 25.267 | 758.0 | slide | a sad whistle | -19 | -25.0 | -39.7 | +0.00 |
| 42 | 25.833 | 775.0 | amb_meadow (bed, integrated) | the monastery (shots 10-11) | -30 | -30.0 | -44.7 | +0.00 |
| 43 | 25.967 | 779.0 | whoosh_xfade | crossfade into shot 10 | -18 | -24.0 | -38.7 | +0.00 |
| 44 | 26.000 | 780.0 | bell | the chapel bell | -18 | -24.0 | -38.7 | +0.00 |
| 45 | 26.933 | 808.0 | step | Nollet walks the ring | -22 | -28.0 | -42.7 | +0.00 |
| 46 | 27.400 | 822.0 | step | Nollet walks the ring | -22 | -28.0 | -42.7 | +0.00 |
| 47 | 27.867 | 836.0 | step | Nollet walks the ring | -22 | -28.0 | -42.7 | +0.00 |
| 48 | 28.333 | 850.0 | step | Nollet walks the ring | -22 | -28.0 | -42.7 | +0.00 |
| 49 | 28.367 | 851.0 | wire | the iron wire uncoils | -19 | -25.0 | -39.7 | +0.00 |
| 50 | 28.800 | 864.0 | step | Nollet walks the ring | -22 | -28.0 | -42.7 | +0.00 |
| 51 | 29.033 | 871.0 | swish | crane up to the whole circle | -19 | -25.0 | -39.7 | +0.00 |
| 52 | 29.033 | 871.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 53 | 31.433 | 943.0 | zap | the first monk | -11 | -17.0 | -31.7 | +0.00 |
| 54 | 32.000 | 960.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 55 | 32.867 | 986.0 | yelp | 200 monks yelp | -14 | -20.0 | -34.7 | +0.00 |
| 56 | 33.300 | 999.0 | land | they land | -14 | -20.0 | -34.7 | +0.00 |
| 57 | 33.600 | 1008.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 58 | 33.633 | 1009.0 | puff | dust puffs | -20 | -26.0 | -40.7 | +0.00 |
| 59 | 34.167 | 1025.0 | amb_golden (bed, integrated) | golden meadow (shots 12-13) | -30 | -30.0 | -44.7 | +0.00 |
| 60 | 34.300 | 1029.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 61 | 36.000 | 1080.0 | sparkle | an idea: a sparkle | -17 | -23.0 | -37.7 | +0.00 |
| 62 | 36.867 | 1106.0 | sparkle | incredibly fast! | -16 | -22.0 | -36.7 | +0.00 |
| 63 | 37.500 | 1125.0 | slide | unluckily: a deflating whistle | -17 | -23.0 | -37.7 | +0.00 |
| 64 | 38.267 | 1148.0 | fizz | two hundred smoking heads | -20 | -26.0 | -40.7 | +0.00 |
| 65 | 38.700 | 1161.0 | amb_card (bed, integrated) | the explainer cards (shots 14-16) | -37 | -37.0 | -51.7 | +0.00 |
| 66 | 38.833 | 1165.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 67 | 38.900 | 1167.0 | pop | the bucket card | -17 | -23.0 | -37.7 | +0.00 |
| 68 | 39.633 | 1189.0 | fill | the jar fills like a bucket | -19 | -25.0 | -39.7 | +0.00 |
| 69 | 41.300 | 1239.0 | ting | the glass stops it | -18 | -24.0 | -38.7 | +0.00 |
| 70 | 42.133 | 1264.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 71 | 42.200 | 1266.0 | pop | the wire card | -17 | -23.0 | -37.7 | +0.00 |
| 72 | 44.133 | 1324.0 | zap | it all rushes out | -13 | -19.0 | -33.7 | +0.00 |
| 73 | 44.800 | 1344.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.7 | +0.00 |
| 74 | 44.867 | 1346.0 | pop | the hose card | -17 | -23.0 | -37.7 | +0.00 |
| 75 | 46.300 | 1389.0 | squeak | the tap opens | -16 | -22.0 | -36.7 | +0.00 |
| 76 | 46.433 | 1393.0 | gush | water gushes | -17 | -23.0 | -37.7 | +0.00 |
| 77 | 48.367 | 1451.0 | splash | out of the far end at once | -17 | -23.0 | -37.7 | +0.00 |
| 78 | 48.833 | 1465.0 | amb_golden (bed, integrated) | the ring at golden hour (shot 17) | -30 | -30.0 | -44.7 | +0.00 |
| 79 | 48.967 | 1469.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 80 | 50.900 | 1527.0 | hum | the wire charges | -21 | -27.0 | -41.7 | +0.00 |
| 81 | 51.767 | 1553.0 | zap | the whole circle at once | -11 | -17.0 | -31.7 | +0.00 |
| 82 | 52.200 | 1566.0 | land | they land | -15 | -21.0 | -35.7 | +0.00 |
| 83 | 52.500 | 1575.0 | amb_study (bed, integrated) | Paris lamplight / Leiden (shot 18) | -31 | -31.0 | -45.7 | +0.00 |
| 84 | 52.633 | 1579.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.7 | +0.00 |
| 85 | 53.200 | 1596.0 | sparkle | the Leyden jar: a sparkle | -17 | -23.0 | -37.7 | +0.00 |
| 86 | 54.933 | 1648.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 87 | 55.000 | 1650.0 | zap | the professor zapped again | -11 | -17.0 | -31.7 | +0.00 |
| 88 | 55.100 | 1653.0 | oof | 'ow!' | -15 | -21.0 | -35.7 | +0.00 |
| 89 | 55.733 | 1672.0 | amb_card (bed, integrated) | the gadget card (shot 19) | -37 | -37.0 | -51.7 | +0.00 |
| 90 | 55.867 | 1676.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.7 | +0.00 |
| 91 | 55.933 | 1678.0 | pop | the gadget card | -17 | -23.0 | -37.7 | +0.00 |
| 92 | 56.733 | 1702.0 | pop | a gadget pops in | -19 | -25.0 | -39.7 | +0.00 |
| 93 | 57.067 | 1712.0 | pop | a gadget pops in | -19 | -25.0 | -39.7 | +0.00 |
| 94 | 57.400 | 1722.0 | pop | a gadget pops in | -19 | -25.0 | -39.7 | +0.00 |
| 95 | 59.400 | 1782.0 | amb_lab (bed, integrated) | the lab again (shot 20) | -32 | -32.0 | -46.7 | +0.00 |
| 96 | 59.533 | 1786.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.7 | +0.00 |
| 97 | 61.667 | 1850.0 | pop | the crown bubble | -17 | -23.0 | -37.7 | +0.00 |
| 98 | 62.167 | 1865.0 | amb_court (bed, integrated) | the courtyard, golden (shot 21) | -30 | -30.0 | -44.7 | +0.00 |
| 99 | 62.300 | 1869.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.7 | +0.00 |
| 100 | 62.533 | 1876.0 | zap | the jar to the guards | -10 | -16.0 | -30.7 | +0.00 |
| 101 | 63.167 | 1895.0 | laugh | the king and court laugh | -16 | -22.0 | -36.7 | +0.00 |
| 102 | 63.900 | 1917.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 103 | 63.900 | 1917.0 | yelp | they yelp | -14 | -20.0 | -34.7 | +0.00 |
| 104 | 64.267 | 1928.0 | land | they land | -14 | -20.0 | -34.7 | +0.00 |
