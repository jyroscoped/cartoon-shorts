# flop - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/flop/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,008,000 samples = 62.667 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -10.6 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.7 LUFS, music -25.2 LUFS, sfx -38.5 LUFS (voice gain +6.06 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.48 dB, active (>0.1 dB) on 17.61 % of samples, >0.5 dB on 7.93 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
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
| hook (1) | 0.00-2.33 | -14.4 | -23.9 | -38.8 | -23.8 | 9.3 | 7.6 | 5.6 |
| sixties (2-4) | 2.33-10.97 | -14.7 | -24.7 | -41.8 | -24.6 | 9.9 | 10.3 | 4.9 |
| cheat (5-7) | 10.97-18.60 | -14.3 | -24.8 | -38.3 | -24.6 | 10.3 | 11.1 | 3.1 |
| laughed (8-11) | 18.60-30.73 | -14.5 | -25.0 | -41.0 | -24.9 | 10.4 | 11.1 | 5.6 |
| cards (12-14) | 30.73-45.67 | -14.8 | -26.5 | -45.1 | -26.5 | 11.7 | 11.4 | 6.8 |
| mexico (15-16) | 45.67-52.40 | -14.5 | -24.5 | -37.5 | -24.3 | 9.8 | 10.6 | 4.1 |
| later (17-18) | 52.40-58.40 | -15.2 | -25.2 | -34.9 | -24.7 | 9.6 | 9.4 | 5.6 |
| end (19) | 58.40-62.67 | -14.6 | -24.2 | -39.7 | -24.1 | 9.4 | 11.5 | 6.5 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, sixties -10.0, cheat -10.5, laughed -10.5, explain -12.0, mexico -10.0, later -10.0, ending -10.0. Applied section gains (dB): hook -12.0, sixties -10.2, cheat -7.2, laughed -8.4, explain -12.0, mexico -9.8, later -10.1, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: an F pad, bar 1 on musicbox, a rising slide over the bar, a stab and cymbal on 'backwards', a roll into the flash |
| 2.38 | 72 | sixties: the tune on horn over a light oom-pah, a thud on 'down', glock on 'Fosbury', a sour bend on 'terrible' |
| 11.02 | 330 | cheat: a crash on 'tangled'; sneaky plucks for the cheating, glock on 'more', a climb as he turns around, a stab on 'back' |
| 18.65 | 560 | laughed: a trombone slide on 'laughed', a sag on 'laziest'; two rising stabs on 'up' and 'up'; hope for the mats, glock on 'foam'; a falling stab on 'unluckily', glock on 'clever' |
| 30.83 | 925 | explain: the tune on vibes under the cards, a thud on 'above', glock on 'bridge' and 'below' |
| 45.72 | 1371 | mexico: a climb to the jump, a roll and crash on 'over', the band and fife for 'gold medal' |
| 52.50 | 1575 | later: bars 5-8 on horn over the drive as everyone flops, glock on 'backwards' and 'flops' |
| 58.45 | 1753 | ending: the tune home on horn and fife, a stab and cymbal on 'him', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_field (bed, integrated) | the school field: breeze, birds, kids far off | -31 | -31.0 | -45.7 | +0.00 |
| 2 | 0.733 | 22.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 3 | 1.600 | 48.0 | chime | a sparkle as he goes over backwards | -24 | -30.0 | -44.7 | +0.00 |
| 4 | 1.833 | 55.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 5 | 2.333 | 70.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 6 | 3.000 | 90.0 | whistle | the coach's whistle | -21 | -27.0 | -41.7 | +0.00 |
| 7 | 3.767 | 113.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 8 | 4.567 | 137.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 9 | 6.033 | 181.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 10 | 7.600 | 228.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 11 | 8.433 | 253.0 | chime | a sparkle by Dick | -24 | -30.0 | -44.7 | +0.00 |
| 12 | 10.967 | 329.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 13 | 11.700 | 351.0 | clatter | the bar clattering down | -14 | -20.0 | -34.7 | +0.00 |
| 14 | 11.800 | 354.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 15 | 11.800 | 354.0 | oof | Dick: oof | -18 | -24.0 | -38.7 | +0.00 |
| 16 | 12.767 | 383.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 17 | 13.000 | 390.0 | tiptoe | a sneaky tiptoe pluck | -22 | -28.0 | -42.7 | +0.00 |
| 18 | 13.567 | 407.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 19 | 13.667 | 410.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 20 | 14.400 | 432.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 21 | 14.467 | 434.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 22 | 15.800 | 474.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 23 | 16.600 | 498.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 24 | 17.900 | 537.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 25 | 18.200 | 546.0 | whoa | the coach: whoa | -19 | -25.0 | -39.7 | +0.00 |
| 26 | 18.800 | 564.0 | laugh | the bleachers laugh | -17 | -23.0 | -37.7 | +0.00 |
| 27 | 19.433 | 583.0 | paper | a newspaper rustle | -20 | -26.0 | -40.7 | +0.00 |
| 28 | 22.700 | 681.0 | peg | the bar pegs clack up a notch | -17 | -23.0 | -37.7 | +0.00 |
| 29 | 23.200 | 696.0 | peg | the bar pegs clack up a notch | -17 | -23.0 | -37.7 | +0.00 |
| 30 | 24.200 | 726.0 | mats | the foam mats dragged in | -19 | -25.0 | -39.7 | +0.00 |
| 31 | 24.900 | 747.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 32 | 25.700 | 771.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 33 | 26.667 | 800.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 34 | 27.267 | 818.0 | boing | a happy bounce on the mats | -21 | -27.0 | -41.7 | +0.00 |
| 35 | 27.933 | 838.0 | gasp | the rivals gasp | -21 | -27.0 | -41.7 | +0.00 |
| 36 | 30.233 | 907.0 | chime | a sparkle on 'clever' | -23 | -29.0 | -43.7 | +0.00 |
| 37 | 30.600 | 918.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 38 | 30.733 | 922.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 39 | 30.800 | 924.0 | pop | card 12 | -18 | -24.0 | -38.7 | +0.00 |
| 40 | 35.367 | 1061.0 | lift | the body lifts above the bar | -21 | -27.0 | -41.7 | +0.00 |
| 41 | 36.933 | 1108.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.7 | +0.00 |
| 42 | 37.000 | 1110.0 | pop | card 13 | -18 | -24.0 | -38.7 | +0.00 |
| 43 | 38.967 | 1169.0 | bend | the body bends round the bar | -21 | -27.0 | -41.7 | +0.00 |
| 44 | 41.233 | 1237.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 45 | 41.300 | 1239.0 | pop | card 14 | -18 | -24.0 | -38.7 | +0.00 |
| 46 | 41.500 | 1245.0 | flap | a towel flapped over the line | -20 | -26.0 | -40.7 | +0.00 |
| 47 | 45.533 | 1366.0 | amb_stadium (bed, integrated) | the stadium crowd | -28 | -28.0 | -42.7 | +0.00 |
| 48 | 45.667 | 1370.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 49 | 48.000 | 1440.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 50 | 48.467 | 1454.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 51 | 48.800 | 1464.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 52 | 49.367 | 1481.0 | roar | the stadium roars | -14 | -20.0 | -34.7 | +0.00 |
| 53 | 49.900 | 1497.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 54 | 50.700 | 1521.0 | medal | the medal ting | -18 | -24.0 | -38.7 | +0.00 |
| 55 | 51.933 | 1558.0 | applause | applause | -18 | -24.0 | -38.7 | +0.00 |
| 56 | 52.400 | 1572.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 57 | 53.533 | 1606.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 58 | 53.767 | 1613.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 59 | 54.000 | 1620.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 60 | 54.233 | 1627.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 61 | 54.333 | 1630.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 62 | 54.467 | 1634.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 63 | 54.567 | 1637.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 64 | 54.800 | 1644.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 65 | 55.033 | 1651.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 66 | 55.267 | 1658.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 67 | 55.300 | 1659.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 68 | 55.533 | 1666.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 69 | 55.567 | 1667.0 | cheer | the crowd cheers the flops | -18 | -24.0 | -38.7 | +0.00 |
| 70 | 55.767 | 1673.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 71 | 56.000 | 1680.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 72 | 56.200 | 1686.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.7 | +0.00 |
| 73 | 56.367 | 1691.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 74 | 56.567 | 1697.0 | steps | running spikes on the run-up | -22 | -28.0 | -42.7 | +0.00 |
| 75 | 56.967 | 1709.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 76 | 57.167 | 1715.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 77 | 57.367 | 1721.0 | whoosh | the jumper sails over the bar | -19 | -25.0 | -39.7 | +0.00 |
| 78 | 57.833 | 1735.0 | cheer | the crowd cheers | -19 | -25.0 | -39.7 | +0.00 |
| 79 | 57.933 | 1738.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 80 | 58.133 | 1744.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 81 | 58.333 | 1750.0 | land | the landing | -15 | -21.0 | -35.7 | +0.00 |
| 82 | 58.400 | 1752.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.7 | +0.00 |
| 83 | 59.667 | 1790.0 | plop | a copycat lands beside him | -17 | -23.0 | -37.7 | +0.00 |
| 84 | 60.133 | 1804.0 | plop | a copycat lands beside him | -17 | -23.0 | -37.7 | +0.00 |
| 85 | 60.600 | 1818.0 | laugh | the three laugh | -19 | -25.0 | -39.7 | +0.00 |
