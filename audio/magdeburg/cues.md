# magdeburg - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/magdeburg/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,308,800 samples = 68.933 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.2 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.7 LUFS, music -25.1 LUFS, sfx -37.4 LUFS (voice gain +6.22 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.12 dB, active (>0.1 dB) on 19.32 % of samples, >0.5 dB on 8.70 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.93 | -15.0 | -25.5 | -36.6 | -25.1 | 10.2 | 10.3 | 7.1 |
| town (2) | 3.93-9.67 | -14.9 | -24.9 | -40.2 | -24.8 | 9.9 | 10.2 | 5.9 |
| mayor+bowls (3-4) | 9.67-20.60 | -14.9 | -25.4 | -39.0 | -25.2 | 10.3 | 10.4 | 6.2 |
| hookup+pull (5-6) | 20.60-30.33 | -14.0 | -24.0 | -35.3 | -23.7 | 9.7 | 9.6 | 4.3 |
| valve (7) | 30.33-35.53 | -14.6 | -25.1 | -36.0 | -25.2 | 10.7 | 13.1 | 1.0 |
| laugh (8) | 35.53-39.33 | -14.8 | -25.3 | -36.1 | -25.0 | 10.2 | 10.4 | 2.4 |
| cards (9-11) | 39.33-52.07 | -14.8 | -26.7 | -40.3 | -26.6 | 11.8 | 11.2 | 7.1 |
| sky (12) | 52.07-56.43 | -13.6 | -23.5 | -37.1 | -23.4 | 9.8 | 9.0 | 4.2 |
| show (13) | 56.43-58.77 | -15.2 | -24.8 | -38.3 | -24.6 | 9.4 | 9.7 | 3.4 |
| museum (14) | 58.77-60.47 | -13.9 | -24.9 | -42.5 | -24.9 | 10.9 | 8.5 | 3.7 |
| finale (15) | 60.47-68.93 | -14.4 | -24.4 | -39.9 | -24.3 | 9.9 | 9.7 | 6.0 |

## Music map (original town-band tune, F major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, town -10.0, mayor -10.5, pull -10.0, valve -10.5, laugh -10.5, explain -12.0, sky -10.0, show -10.0, museum -11.0, finale -10.0. Applied section gains (dB): hook -10.7, town -11.5, mayor -9.8, pull -9.0, valve -7.4, laugh -9.7, explain -11.3, sky -8.0, show -12.0, museum -11.8, finale -10.8.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a straining tuba pulse over dark pads and a swelling snare roll, a stab on 'against', cut dead on 'nothing' for a puzzled vibes pair, a roll into the flash |
| 3.98 | 119 | town: the tune grand on horn over a march oom-pah and snare, a drum and cymbal on 'important' |
| 9.72 | 292 | mayor: the tune on fife over a light oom-pah, glock on 'himself'; a pumping two-note pluck under the strokes; pads and vibes on 'no glue, no bolts', glock on 'touching' |
| 20.65 | 620 | pull: a light march for the hook-up, a stab and drum on the shout, a roll into a stab and cymbal on 'pull', the tune on horn over a heavy march, up a tone on 'harder', cut for a sagging vibes pair on 'nothing', a slow tuba waddle and a puzzled vibes pair on 'losing' |
| 30.38 | 912 | valve: tiptoe plucks and a soft tuba as the mayor strolls up, glock on 'trick', silence for the hiss over a faint pad, then a stab, drum and cymbal on 'apart' |
| 35.58 | 1067 | laugh: a sagging chord on 'unluckily', then the tune bouncy on fife over a quick oom-pah as the town laughs, glock on 'pump' |
| 39.43 | 1183 | explain: the tune slow on vibes over soft pads and a quarter-note pluck, glock on 'never' and 'pins' |
| 52.17 | 1565 | sky: rising pads over a timpani crescendo as the sky presses, a full stab, cymbal and drum on 'beat' |
| 56.48 | 1694 | show: bars 5-6 of the tune broad on horn and fife over the band, golden |
| 58.82 | 1764 | museum: the tune's opening on musicbox over a soft pad |
| 60.57 | 1817 | finale: the tune slow and warm on soft horn and musicbox over wide pads, glock on 'sugar', a two-note button on 'back' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_strain (bed, integrated) | the tug of war in the square (hook) | -27 | -27.0 | -41.7 | +0.00 |
| 2 | 0.267 | 8.0 | whip | a driver's whip cracks | -14 | -20.0 | -34.7 | +0.00 |
| 3 | 0.667 | 20.0 | whinny | a lead horse whinnies | -16 | -22.0 | -36.7 | +0.00 |
| 4 | 1.867 | 56.0 | hyah | the drivers shout | -18 | -24.0 | -38.7 | +0.00 |
| 5 | 2.567 | 77.0 | whip | another crack | -16 | -22.0 | -36.7 | +0.00 |
| 6 | 3.400 | 102.0 | amb_square (bed, integrated) | the ball, close (hook) | -31 | -31.0 | -45.7 | +0.00 |
| 7 | 3.400 | 102.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 8 | 3.433 | 103.0 | pop | the '?' pops over the ball | -16 | -22.0 | -36.7 | +0.00 |
| 9 | 3.800 | 114.0 | amb_square (bed, integrated) | Regensburg square, the mayor, the bowls (shots 2-4) | -29 | -29.0 | -43.7 | +0.00 |
| 10 | 3.933 | 118.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 11 | 4.467 | 134.0 | hooves | the horses waiting, stamping | -21 | -27.0 | -41.7 | +0.00 |
| 12 | 6.300 | 189.0 | whinny | a far whinny | -21 | -27.0 | -41.7 | +0.00 |
| 13 | 7.533 | 226.0 | murmur | the nobles murmur, impressed | -20 | -26.0 | -40.7 | +0.00 |
| 14 | 7.533 | 226.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 15 | 10.867 | 326.0 | applause | polite applause for the mayor | -21 | -27.0 | -41.7 | +0.00 |
| 16 | 13.133 | 394.0 | pump | the pump set down | -18 | -24.0 | -38.7 | +0.00 |
| 17 | 13.133 | 394.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 18 | 13.767 | 413.0 | tap | he pats his pump proudly | -17 | -23.0 | -37.7 | +0.00 |
| 19 | 14.033 | 421.0 | tap | pat | -18 | -24.0 | -38.7 | +0.00 |
| 20 | 14.933 | 448.0 | scrape | the copper bowls slide on the table | -17 | -23.0 | -37.7 | +0.00 |
| 21 | 15.700 | 471.0 | clink | rim to rim: clink | -16 | -22.0 | -36.7 | +0.00 |
| 22 | 16.633 | 499.0 | pump_stroke | a stroke of the pump | -16 | -22.0 | -36.7 | +0.00 |
| 23 | 16.667 | 500.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 24 | 17.233 | 517.0 | pump_stroke | a stroke of the pump | -16 | -22.0 | -36.7 | +0.00 |
| 25 | 17.833 | 535.0 | pump_stroke | a stroke of the pump | -16 | -22.0 | -36.7 | +0.00 |
| 26 | 18.167 | 545.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 27 | 20.067 | 602.0 | ting | just touching: a tiny ting along the seam | -18 | -24.0 | -38.7 | +0.00 |
| 28 | 20.467 | 614.0 | amb_square (bed, integrated) | hooking up the teams (shot 5) | -28 | -28.0 | -42.7 | +0.00 |
| 29 | 20.800 | 624.0 | chains | chains hooked to the rings | -15 | -21.0 | -35.7 | +0.00 |
| 30 | 21.433 | 643.0 | snort | a horse snorts | -19 | -25.0 | -39.7 | +0.00 |
| 31 | 22.100 | 663.0 | chains | the other side | -17 | -23.0 | -37.7 | +0.00 |
| 32 | 22.633 | 679.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 33 | 23.000 | 690.0 | hyah | the drivers shout 'hyah!' | -13 | -19.0 | -33.7 | +0.00 |
| 34 | 23.300 | 699.0 | whip | whip crack | -14 | -20.0 | -34.7 | +0.00 |
| 35 | 23.533 | 706.0 | hooves | the horses dig in | -15 | -21.0 | -35.7 | +0.00 |
| 36 | 23.867 | 716.0 | amb_strain (bed, integrated) | the pull (shots 5-6) | -26 | -26.0 | -40.7 | +0.00 |
| 37 | 23.867 | 716.0 | chain_snap_taut | the chains snap taut | -14 | -20.0 | -34.7 | +0.00 |
| 38 | 23.867 | 716.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 39 | 24.100 | 723.0 | whinny | a whinny as they pull | -17 | -23.0 | -37.7 | +0.00 |
| 40 | 24.767 | 743.0 | gasp | the crowd leans in: 'ooh' | -17 | -23.0 | -37.7 | +0.00 |
| 41 | 26.167 | 785.0 | gasp | still shut: 'oh!' | -17 | -23.0 | -37.7 | +0.00 |
| 42 | 26.733 | 802.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 43 | 26.933 | 808.0 | hyah | 'harder!' | -15 | -21.0 | -35.7 | +0.00 |
| 44 | 27.100 | 813.0 | whip | whip | -15 | -21.0 | -35.7 | +0.00 |
| 45 | 27.633 | 829.0 | laugh | a few people start to laugh | -20 | -26.0 | -40.7 | +0.00 |
| 46 | 28.033 | 841.0 | whip | whip | -16 | -22.0 | -36.7 | +0.00 |
| 47 | 28.367 | 851.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 48 | 28.867 | 866.0 | whinny_q | the lead horse, puzzled: a rising whinny | -15 | -21.0 | -35.7 | +0.00 |
| 49 | 28.933 | 868.0 | pop | the '?' pops | -18 | -24.0 | -38.7 | +0.00 |
| 50 | 30.200 | 906.0 | amb_square (bed, integrated) | the valve and the laugh (shots 7-8) | -29 | -29.0 | -43.7 | +0.00 |
| 51 | 30.267 | 908.0 | step | the mayor's steps | -21 | -27.0 | -41.7 | +0.00 |
| 52 | 30.567 | 917.0 | step | the mayor's steps | -21 | -27.0 | -41.7 | +0.00 |
| 53 | 30.867 | 926.0 | step | the mayor's steps | -21 | -27.0 | -41.7 | +0.00 |
| 54 | 31.167 | 935.0 | step | the mayor's steps | -21 | -27.0 | -41.7 | +0.00 |
| 55 | 31.433 | 943.0 | chuckle | he chuckles | -20 | -26.0 | -40.7 | +0.00 |
| 56 | 31.467 | 944.0 | step | the mayor's steps | -21 | -27.0 | -41.7 | +0.00 |
| 57 | 31.767 | 953.0 | step | the mayor's steps | -21 | -27.0 | -41.7 | +0.00 |
| 58 | 32.200 | 966.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 59 | 32.233 | 967.0 | tap | the brass tap turns: squeak | -15 | -21.0 | -35.7 | +0.00 |
| 60 | 33.267 | 998.0 | hiss | air hisses back in | -13 | -19.0 | -33.7 | +0.00 |
| 61 | 35.100 | 1053.0 | clang | the bowls drop apart: copper clang | -11 | -17.0 | -31.7 | +0.00 |
| 62 | 35.567 | 1067.0 | slide | unluckily: a deflating whistle | -18 | -24.0 | -38.7 | +0.00 |
| 63 | 36.233 | 1087.0 | whinny_sad | a horse sags: a sad little whinny | -18 | -24.0 | -38.7 | +0.00 |
| 64 | 37.033 | 1111.0 | laugh | the whole square laughs | -15 | -21.0 | -35.7 | +0.00 |
| 65 | 37.633 | 1129.0 | laugh | the nobles laugh too | -19 | -25.0 | -39.7 | +0.00 |
| 66 | 38.367 | 1151.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 67 | 38.833 | 1165.0 | sparkle | his pump: a sparkle | -17 | -23.0 | -37.7 | +0.00 |
| 68 | 39.200 | 1176.0 | amb_card (bed, integrated) | the explainer cards (shots 9-11) | -37 | -37.0 | -51.7 | +0.00 |
| 69 | 39.333 | 1180.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.7 | +0.00 |
| 70 | 39.400 | 1182.0 | pop | the ball card | -17 | -23.0 | -37.7 | +0.00 |
| 71 | 40.933 | 1228.0 | swish | the inside empties | -19 | -25.0 | -39.7 | +0.00 |
| 72 | 42.200 | 1266.0 | ticks | the outside arrows arrive | -18 | -24.0 | -38.7 | +0.00 |
| 73 | 42.933 | 1288.0 | whoosh_xfade | crossfade into shot 10 | -18 | -24.0 | -38.7 | +0.00 |
| 74 | 43.000 | 1290.0 | pop | the air card | -17 | -23.0 | -37.7 | +0.00 |
| 75 | 43.033 | 1291.0 | ticks | air presses on everything | -18 | -24.0 | -38.7 | +0.00 |
| 76 | 45.700 | 1371.0 | ticks | the same from inside | -19 | -25.0 | -39.7 | +0.00 |
| 77 | 46.967 | 1409.0 | chime | balanced: a soft chime | -18 | -24.0 | -38.7 | +0.00 |
| 78 | 47.667 | 1430.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.7 | +0.00 |
| 79 | 47.733 | 1432.0 | pop | the cup card | -17 | -23.0 | -37.7 | +0.00 |
| 80 | 49.233 | 1477.0 | squelch | the suction cup squeezed | -15 | -21.0 | -35.7 | +0.00 |
| 81 | 51.300 | 1539.0 | thump | pinned flat to the window | -16 | -22.0 | -36.7 | +0.00 |
| 82 | 51.933 | 1558.0 | amb_strain (bed, integrated) | the sky against the horses (shot 12) | -28 | -28.0 | -42.7 | +0.00 |
| 83 | 52.067 | 1562.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 84 | 53.167 | 1595.0 | swirl | the sky leans in | -16 | -22.0 | -36.7 | +0.00 |
| 85 | 53.633 | 1609.0 | groan | the chains groan harder | -17 | -23.0 | -37.7 | +0.00 |
| 86 | 54.967 | 1649.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 87 | 55.000 | 1650.0 | whinny | the horse rears and whinnies | -15 | -21.0 | -35.7 | +0.00 |
| 88 | 55.667 | 1670.0 | snort | and gives up with a snort | -16 | -22.0 | -36.7 | +0.00 |
| 89 | 56.300 | 1689.0 | amb_golden (bed, integrated) | showing off, golden (shot 13) | -29 | -29.0 | -43.7 | +0.00 |
| 90 | 56.433 | 1693.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.7 | +0.00 |
| 91 | 56.833 | 1705.0 | applause | another crowd applauds | -18 | -24.0 | -38.7 | +0.00 |
| 92 | 58.067 | 1742.0 | clang | the bowls clang apart for a new crowd | -18 | -24.0 | -38.7 | +0.00 |
| 93 | 58.633 | 1759.0 | amb_museum (bed, integrated) | the museum (shot 14) | -31 | -31.0 | -45.7 | +0.00 |
| 94 | 58.767 | 1763.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 95 | 59.967 | 1799.0 | ooh | a kid at the case: 'ooh' | -20 | -26.0 | -40.7 | +0.00 |
| 96 | 60.333 | 1810.0 | amb_golden (bed, integrated) | the empty square, golden (shot 15) | -30 | -30.0 | -44.7 | +0.00 |
| 97 | 60.467 | 1814.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 98 | 61.867 | 1856.0 | ticks | air pressing on her fingertip | -19 | -25.0 | -39.7 | +0.00 |
| 99 | 64.967 | 1949.0 | pop | the sugar bag pops up | -18 | -24.0 | -38.7 | +0.00 |
| 100 | 65.333 | 1960.0 | thump | the bag's soft weight | -15 | -21.0 | -35.7 | +0.00 |
| 101 | 65.800 | 1974.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 102 | 66.800 | 2004.0 | swish_up | she pushes back: a rising whoosh | -17 | -23.0 | -37.7 | +0.00 |
| 103 | 67.200 | 2016.0 | sparkle | button sparkle | -15 | -21.0 | -35.7 | +0.00 |
