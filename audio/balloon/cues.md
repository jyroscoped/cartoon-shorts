# balloon - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/balloon/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,264,000 samples = 68.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.8 LU, max momentary -10.1 LUFS, max short-term -13.2 LUFS
- Stems: voice -14.9 LUFS, music -25.3 LUFS, sfx -32.5 LUFS (voice gain +5.90 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.79 dB, active (>0.1 dB) on 16.50 % of samples, >0.5 dB on 7.69 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.8 LU
    Threshold: -35.1 LUFS
    LRA low:   -16.0 LUFS
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.20 | -15.5 | -25.0 | -33.9 | -24.5 | 9.0 | 9.3 | 4.2 |
| brothers+fire (2-3) | 3.20-14.77 | -14.6 | -24.8 | -32.9 | -24.4 | 9.7 | 9.2 | 5.9 |
| king (4) | 14.77-19.80 | -14.7 | -25.7 | -37.2 | -25.7 | 11.0 | 11.5 | 7.2 |
| animals (5) | 19.80-23.20 | -13.9 | -24.5 | -30.2 | -23.8 | 9.8 | 8.3 | 4.9 |
| launch (6-7) | 23.20-30.50 | -15.1 | -24.7 | -30.8 | -23.8 | 8.7 | 8.0 | 5.6 |
| landing (8-10) | 30.50-37.67 | -14.7 | -26.4 | -33.4 | -25.9 | 11.2 | 12.2 | 6.6 |
| kick (11) | 37.67-41.10 | -14.2 | -25.2 | -27.1 | -24.0 | 9.8 | 14.8 | 3.9 |
| explain (12) | 41.10-48.80 | -15.0 | -27.0 | -38.7 | -26.8 | 11.8 | 10.7 | 6.3 |
| fountain (13) | 48.80-53.17 | -14.7 | -25.7 | -33.1 | -24.9 | 10.3 | 10.2 | 3.9 |
| shoe+zoo (14-15) | 53.17-59.57 | -14.8 | -25.3 | -33.4 | -25.3 | 10.5 | 10.9 | 3.3 |
| humans (16) | 59.57-63.23 | -14.8 | -23.8 | -35.0 | -23.5 | 8.7 | 8.1 | 5.7 |
| end (17) | 63.23-68.00 | -15.6 | -25.9 | -34.9 | -25.4 | 9.8 | 9.1 | 3.4 |

## Music map (original court gavotte, F major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -9.5, build -10.0, fire -10.5, king -11.0, animals -10.5, launch -9.5, flight -10.0, landing -11.0, deadpan -12.0, kick -11.0, explain -12.0, fountain -11.0, zoo -10.5, finale -9.5. Applied section gains (dB): hook -11.1, build -10.4, fire -9.7, king -9.3, animals -5.7, launch -10.4, flight -11.8, landing -9.6, deadpan -6.9, kick -4.0, explain -11.0, fountain -7.4, zoo -6.8, finale -10.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. The hook's last two footfalls (3.5, 4.0) are also 3 dB lower in the SFX for '...walking across it.'

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: gavotte bars 1-2 tutti (fife, pizzicato, glock, oom-pah), cut by the flash; stab + timpani |
| 3.50 | 105 | build: music-box theme 1-4 over a walking pizzicato bass; glock ping on 'balloon' |
| 8.90 | 267 | fire: fife theme 5-8 + oom-pah; glock flourishes on straw, wool, old shoes |
| 14.87 | 446 | king: pompous horn chords, a sneaky tuba walk under 'suggestion', 'dun-dun' stabs + timpani on 'criminals' |
| 23.25 | 698 | launch: tutti gavotte with snare, cymbal on 'crowd'; snare roll from 'ropes' into 'go' |
| 56.87 | 1706 | zoo: roll + fanfare stab on 'heroes', then a light pizzicato theme |
| 59.62 | 1788 | finale: tutti gavotte from 'two months later', dead stop + stab on 'criminal', music box to a soft button on 'palace' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.9 LUFS integrated). Column sounds also get the camera-distance low-pass and more valley reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_court (bed, integrated) | palace court by day: breeze, sparrows, flags; crowd murmur on launch day (shots 1-11) | -29 | -29.0 | -43.9 | +0.00 |
| 2 | 0.200 | 6.0 | wind_high | wind around the balloon high up | -16 | -22.0 | -36.9 | +0.00 |
| 3 | 2.633 | 79.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 4 | 2.700 | 81.0 | baa | the sheep in the basket: 'baa' | -7 | -13.0 | -27.9 | +0.10 |
| 5 | 3.200 | 96.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -28.9 | +0.00 |
| 6 | 5.400 | 162.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 7 | 6.133 | 184.0 | paper | paper rustles | -14 | -20.0 | -34.9 | +0.00 |
| 8 | 8.033 | 241.0 | cloth | the empty balloon cloth flaps | -13 | -19.0 | -33.9 | +0.00 |
| 9 | 8.800 | 264.0 | fire_bed (bed, integrated) | the fire pit crackling under the stage (shot 3) | -21 | -21.0 | -35.9 | +0.00 |
| 10 | 10.600 | 318.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 11 | 12.500 | 375.0 | toss | fuel tossed into the pit | -15 | -21.0 | -35.9 | +0.00 |
| 12 | 12.967 | 389.0 | fwoomp | the straw catches: whoomp | -9 | -15.0 | -29.9 | +0.00 |
| 13 | 13.133 | 394.0 | toss | fuel tossed into the pit | -15 | -21.0 | -35.9 | +0.00 |
| 14 | 13.600 | 408.0 | fwoomp | the wool catches: whoomp | -8 | -14.0 | -28.9 | +0.00 |
| 15 | 13.833 | 415.0 | toss | fuel tossed into the pit | -15 | -21.0 | -35.9 | +0.00 |
| 16 | 14.300 | 429.0 | fwoomp | the shoes catches: whoomp | -7 | -13.0 | -27.9 | +0.00 |
| 17 | 14.767 | 443.0 | fire_bed (bed, integrated) | the fire, far (shots 4-6) | -30 | -30.0 | -44.9 | +0.00 |
| 18 | 17.067 | 512.0 | king_hm | the king's 'hm!' idea | -12 | -18.0 | -32.9 | +0.00 |
| 19 | 18.933 | 568.0 | pop | thought bubble pops up | -12 | -18.0 | -32.9 | +0.00 |
| 20 | 19.067 | 572.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 21 | 19.267 | 578.0 | chains | ball and chain clank | -12 | -18.0 | -32.9 | +0.00 |
| 22 | 20.900 | 627.0 | pop | a passenger pops in | -13 | -19.0 | -33.9 | +0.00 |
| 23 | 20.933 | 628.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 24 | 21.033 | 631.0 | animal | baa | -9 | -15.0 | -29.9 | +0.00 |
| 25 | 21.633 | 649.0 | pop | a passenger pops in | -13 | -19.0 | -33.9 | +0.00 |
| 26 | 21.767 | 653.0 | animal | quack quack | -9 | -15.0 | -29.9 | +0.00 |
| 27 | 22.067 | 662.0 | pop | a passenger pops in | -13 | -19.0 | -33.9 | +0.00 |
| 28 | 22.200 | 666.0 | animal | bawk | -9 | -15.0 | -29.9 | +0.00 |
| 29 | 23.000 | 690.0 | amb_crowd (bed, integrated) | launch-day crowd chatter in the court (shots 6-7) | -24 | -24.0 | -38.9 | +0.00 |
| 30 | 24.433 | 733.0 | cheer | the crowd cheers | -9 | -15.0 | -29.9 | +0.00 |
| 31 | 24.867 | 746.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 32 | 25.867 | 776.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 33 | 26.800 | 804.0 | ugh | the royals: 'ugh' at the smell | -11 | -17.0 | -31.9 | +0.00 |
| 34 | 27.433 | 823.0 | rope_creak | ropes strain | -14 | -20.0 | -34.9 | +0.00 |
| 35 | 27.933 | 838.0 | release | the ropes let go: whoosh up | -8 | -14.0 | -28.9 | +0.00 |
| 36 | 28.067 | 842.0 | cheer | the crowd roars | -7 | -13.0 | -27.9 | +0.00 |
| 37 | 28.200 | 846.0 | quack | the duck panics | -12 | -18.0 | -32.9 | -0.20 |
| 38 | 30.500 | 915.0 | whoosh_xfade | crossfade into shot 8 | -15 | -21.0 | -35.9 | +0.00 |
| 39 | 30.833 | 925.0 | wind | wind as it drifts down | -16 | -22.0 | -36.9 | +0.00 |
| 40 | 31.900 | 957.0 | thud | the basket bumps down in the meadow | -8 | -14.0 | -28.9 | +0.00 |
| 41 | 32.033 | 961.0 | basket_creak | wicker creaks | -14 | -20.0 | -34.9 | +0.00 |
| 42 | 32.733 | 982.0 | baa | baa | -13 | -19.0 | -33.9 | +0.00 |
| 43 | 35.100 | 1053.0 | bawk | a weak little bawk | -13 | -19.0 | -33.9 | +0.00 |
| 44 | 37.667 | 1130.0 | whoosh_xfade | crossfade into shot 11 | -15 | -21.0 | -35.9 | +0.00 |
| 45 | 39.233 | 1177.0 | murmur | the witnesses mutter | -16 | -22.0 | -36.9 | +0.00 |
| 46 | 39.800 | 1194.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 47 | 39.900 | 1197.0 | kick | the sheep's kick: thwack | -5 | -11.0 | -25.9 | +0.00 |
| 48 | 39.967 | 1199.0 | squawk | the rooster squawks as it flies | -7 | -13.0 | -27.9 | -0.30 |
| 49 | 40.033 | 1201.0 | gasp | the witnesses gasp | -10 | -16.0 | -30.9 | +0.00 |
| 50 | 40.367 | 1211.0 | thump | the rooster lands | -13 | -19.0 | -33.9 | -0.40 |
| 51 | 40.967 | 1229.0 | amb_golden (bed, integrated) | golden evening by the canal and the fountain (shots 12-13) | -29 | -29.0 | -43.9 | +0.00 |
| 52 | 41.100 | 1233.0 | whoosh_xfade | crossfade into shot 12 | -15 | -21.0 | -35.9 | +0.00 |
| 53 | 41.167 | 1235.0 | pop | the diagram pops up | -14 | -20.0 | -34.9 | +0.00 |
| 54 | 42.200 | 1266.0 | buzz | wrong-answer cross | -15 | -21.0 | -35.9 | +0.00 |
| 55 | 43.467 | 1304.0 | fwoomp | the flame and its heat | -14 | -20.0 | -34.9 | +0.00 |
| 56 | 47.933 | 1438.0 | lift | the lift arrow shoots up | -12 | -18.0 | -32.9 | +0.00 |
| 57 | 48.800 | 1464.0 | amb_fountain (bed, integrated) | the fountain trickling (shot 13) | -26 | -26.0 | -40.9 | +0.00 |
| 58 | 48.800 | 1464.0 | whoosh_xfade | crossfade into shot 13 | -15 | -21.0 | -35.9 | +0.00 |
| 59 | 50.767 | 1523.0 | bloop | the ball pushed under | -11 | -17.0 | -31.9 | +0.00 |
| 60 | 51.900 | 1557.0 | splash | the ball bursts out of the water | -7 | -13.0 | -27.9 | +0.00 |
| 61 | 51.967 | 1559.0 | whoosh | the ball flies up | -14 | -20.0 | -34.9 | +0.00 |
| 62 | 52.933 | 1588.0 | bonk | bonk on the head | -6 | -12.0 | -26.9 | +0.00 |
| 63 | 53.033 | 1591.0 | amb_court2 (bed, integrated) | palace court by day (shots 14-16) | -29 | -29.0 | -43.9 | +0.00 |
| 64 | 53.167 | 1595.0 | fire_bed (bed, integrated) | the shoe burning in the pit (shot 14) | -19 | -19.0 | -33.9 | +0.00 |
| 65 | 53.167 | 1595.0 | laugh | Joseph laughs | -14 | -20.0 | -34.9 | +0.30 |
| 66 | 53.167 | 1595.0 | whoosh_xfade | crossfade into shot 14 | -15 | -21.0 | -35.9 | +0.00 |
| 67 | 53.333 | 1600.0 | sizzle | the shoe sizzles | -18 | -24.0 | -38.9 | +0.00 |
| 68 | 55.600 | 1668.0 | whoosh_xfade | crossfade into shot 15 | -15 | -21.0 | -35.9 | +0.00 |
| 69 | 56.867 | 1706.0 | cheer | visitors cheer the heroes | -12 | -18.0 | -32.9 | +0.00 |
| 70 | 56.933 | 1708.0 | medal | medals clink | -12 | -18.0 | -32.9 | -0.40 |
| 71 | 57.033 | 1711.0 | medal | medals clink | -12 | -18.0 | -32.9 | +0.00 |
| 72 | 57.133 | 1714.0 | medal | medals clink | -12 | -18.0 | -32.9 | +0.40 |
| 73 | 58.900 | 1767.0 | baa | a contented baa | -13 | -19.0 | -33.9 | +0.00 |
| 74 | 59.567 | 1787.0 | whoosh_xfade | crossfade into shot 16 | -15 | -21.0 | -35.9 | +0.00 |
| 75 | 59.733 | 1792.0 | wind_high | wind high over the palace | -16 | -22.0 | -36.9 | +0.00 |
| 76 | 60.800 | 1824.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 77 | 60.933 | 1828.0 | hurrah | the aeronauts whoop | -10 | -16.0 | -30.9 | +0.00 |
| 78 | 63.100 | 1893.0 | amb_golden2 (bed, integrated) | golden evening (shot 17) | -29 | -29.0 | -43.9 | +0.00 |
| 79 | 63.233 | 1897.0 | whoosh_xfade | crossfade into shot 17 | -15 | -21.0 | -35.9 | +0.00 |
| 80 | 64.167 | 1925.0 | gasp | the king gasps | -10 | -16.0 | -30.9 | +0.00 |
| 81 | 66.167 | 1985.0 | whoosh_cut | camera cut accent | -15 | -21.0 | -35.9 | +0.00 |
| 82 | 66.367 | 1991.0 | baa | the retired sheep: smug 'baa' | -9 | -15.0 | -29.9 | +0.00 |
| 83 | 66.733 | 2002.0 | crane_whoosh | camera pulls back and up | -14 | -20.0 | -34.9 | +0.00 |
