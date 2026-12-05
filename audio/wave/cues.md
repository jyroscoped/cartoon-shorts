# wave - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/wave/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,200,000 samples = 66.667 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.0 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.6 LUFS, music -25.1 LUFS, sfx -37.7 LUFS (voice gain +6.28 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.34 dB, active (>0.1 dB) on 20.51 % of samples, >0.5 dB on 9.46 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.6 LU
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
| hook (1) | 0.00-5.07 | -14.3 | -24.8 | -36.8 | -24.6 | 10.2 | 9.3 | 5.6 |
| towpath (2) | 5.07-9.90 | -14.8 | -24.8 | -39.6 | -24.6 | 9.8 | 9.6 | 6.3 |
| boat+bow (3-4) | 9.90-17.53 | -13.8 | -23.8 | -36.2 | -23.6 | 9.8 | 8.8 | 4.7 |
| hump+fade (5-6) | 17.53-24.77 | -14.3 | -24.8 | -38.8 | -24.6 | 10.3 | 10.3 | 4.2 |
| chase (7-8) | 24.77-32.27 | -14.7 | -24.7 | -37.3 | -24.5 | 9.8 | 9.4 | 5.9 |
| tank+doubt (9-10) | 32.27-38.10 | -14.4 | -24.9 | -38.9 | -24.8 | 10.4 | 11.1 | 5.3 |
| cards (11-14) | 38.10-50.77 | -14.5 | -26.5 | -38.9 | -26.3 | 11.8 | 10.8 | 6.9 |
| science (15-16) | 50.77-57.13 | -15.1 | -26.1 | -39.6 | -25.9 | 10.9 | 9.9 | 5.6 |
| naming (17) | 57.13-61.90 | -15.4 | -24.3 | -36.4 | -24.2 | 8.8 | 8.8 | 5.1 |
| finale (18) | 61.90-66.67 | -14.8 | -24.8 | -38.4 | -24.9 | 10.1 | 11.3 | 7.1 |

## Music map (original canal tune, G major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, towpath -10.0, boat -10.0, hump -10.5, chase -10.0, tank -10.5, explain -12.0, science -11.0, naming -10.0, finale -10.0. Applied section gains (dB): hook -10.8, towpath -8.7, boat -9.2, hump -9.6, chase -11.8, tank -7.0, explain -11.4, science -10.6, naming -12.0, finale -10.8.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a galloping pluck-and-tuba figure over dark pads, a roll into a stab and cymbal on 'wave', a horn call on 'horseback', a roll into the flash |
| 5.12 | 154 | towpath: the tune gently on soft horn over a light oom-pah, glock on 'Russell' and 'faster' |
| 9.95 | 299 | boat: the tune on fife over an oom-pah, cut dead on 'stops' for a vibes pair; rising plucks and a roll as the water piles up, a stab, cymbal and the high bar on horn as it rolls away |
| 17.58 | 528 | hump: the tune slow on vibes over pads, a falling line fading with the ordinary ripples, silence, then a building tuba pulse on 'this one' |
| 24.82 | 744 | chase: rising plucks, a stab on 'jumps' and a roll, then the tune on horn over gallop and march, cut for a sagging vibes pair on 'loses' |
| 32.37 | 971 | tank: the tune on musicbox over soft pads, glock on 'home'; a falling chord on 'unluckily', a slow descending tuba for the scientists, a sagging stab on 'believe' |
| 38.20 | 1146 | explain: the tune slow on vibes over pads and a quarter-note pluck, drums on 'rushing' and 'catch', glock on 'cancel', the home bar on soft horn on 'holds' |
| 50.87 | 1526 | science: quick blinking plucks for the computer, glock on 'catch up'; the high bar on musicbox over pads for the glass fibre |
| 57.18 | 1716 | naming: a pad and roll into a stab and cymbal on 'named', then bars 5-6 broad on horn and fife over the march |
| 62.00 | 1860 | finale: the tune slow and warm on soft horn and musicbox over wide pads, a two-note button after 'cars' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_chase (bed, integrated) | the gallop beside the hump of water (hook) | -27 | -27.0 | -41.6 | +0.00 |
| 2 | 1.667 | 50.0 | hyah | 'hyah!' | -19 | -25.0 | -39.6 | +0.00 |
| 3 | 2.967 | 89.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 4 | 3.000 | 90.0 | splash | the hump of water breaks at the crest | -13 | -19.0 | -33.6 | +0.00 |
| 5 | 3.367 | 101.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 6 | 3.400 | 102.0 | whinny | the horse whinnies at full gallop | -16 | -22.0 | -36.6 | +0.00 |
| 7 | 4.100 | 123.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 8 | 4.933 | 148.0 | amb_canal (bed, integrated) | the towpath: lapping, birds (shot 2) | -30 | -30.0 | -44.6 | +0.00 |
| 9 | 5.067 | 152.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.6 | +0.00 |
| 10 | 5.967 | 179.0 | sparkle | his name: a sparkle | -19 | -25.0 | -39.6 | +0.00 |
| 11 | 6.767 | 203.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 12 | 8.100 | 243.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 13 | 8.567 | 257.0 | pop | the thought of a boat pops up | -18 | -24.0 | -38.6 | +0.00 |
| 14 | 9.333 | 280.0 | swish | the little boat shoots off | -19 | -25.0 | -39.6 | +0.00 |
| 15 | 9.767 | 293.0 | amb_tow (bed, integrated) | the passage boat behind its horses (shot 3) | -28 | -28.0 | -42.6 | +0.00 |
| 16 | 10.833 | 325.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 17 | 10.867 | 326.0 | snort | a tow horse blows | -19 | -25.0 | -39.6 | +0.00 |
| 18 | 12.067 | 362.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 19 | 12.567 | 377.0 | amb_canal (bed, integrated) | stopped: water piling at the bow (shots 3-4) | -30 | -30.0 | -44.6 | +0.00 |
| 20 | 12.567 | 377.0 | creak | the boat stops dead: timber and rope | -13 | -19.0 | -33.6 | +0.00 |
| 21 | 12.633 | 379.0 | splash | water slaps the bow | -14 | -20.0 | -34.6 | +0.00 |
| 22 | 12.767 | 383.0 | whinny_q | a horse, puzzled | -18 | -24.0 | -38.6 | +0.00 |
| 23 | 13.933 | 418.0 | gurgle | the water pushes on | -17 | -23.0 | -37.6 | +0.00 |
| 24 | 15.400 | 462.0 | swell | it piles up | -16 | -22.0 | -36.6 | +0.00 |
| 25 | 15.400 | 462.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 26 | 16.400 | 492.0 | amb_roll (bed, integrated) | the hump rolls on alone (shots 4-5) | -28 | -28.0 | -42.6 | +0.00 |
| 27 | 16.400 | 492.0 | surge | the hump rolls off the bow | -12 | -18.0 | -32.6 | +0.00 |
| 28 | 16.400 | 492.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 29 | 16.467 | 494.0 | splash | a heavy slosh | -15 | -21.0 | -35.6 | +0.00 |
| 30 | 16.967 | 509.0 | pop | the '!' pops | -19 | -25.0 | -39.6 | +0.00 |
| 31 | 17.667 | 530.0 | ting | smooth: a glassy ting | -19 | -25.0 | -39.6 | +0.00 |
| 32 | 18.733 | 562.0 | tick | thirty feet long | -18 | -24.0 | -38.6 | +0.00 |
| 33 | 19.633 | 589.0 | tick | a foot high | -18 | -24.0 | -38.6 | +0.00 |
| 34 | 20.367 | 611.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 35 | 20.400 | 612.0 | slide_water | sliding along | -18 | -24.0 | -38.6 | +0.00 |
| 36 | 21.500 | 645.0 | amb_still (bed, integrated) | ordinary ripples on still water (shot 6) | -34 | -34.0 | -48.6 | +0.00 |
| 37 | 21.667 | 650.0 | plop | a stone drops in | -14 | -20.0 | -34.6 | +0.00 |
| 38 | 22.267 | 668.0 | ripples | the rings spread and die away | -21 | -27.0 | -41.6 | +0.00 |
| 39 | 23.200 | 696.0 | amb_roll (bed, integrated) | this one keeps going (shot 6) | -28 | -28.0 | -42.6 | +0.00 |
| 40 | 23.233 | 697.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 41 | 24.200 | 726.0 | surge | the hump comes on | -16 | -22.0 | -36.6 | +0.00 |
| 42 | 24.633 | 739.0 | amb_roll (bed, integrated) | by the horse as the hump slides past (shot 7) | -30 | -30.0 | -44.6 | +0.00 |
| 43 | 24.767 | 743.0 | pop | an idea: '!' | -19 | -25.0 | -39.6 | +0.00 |
| 44 | 25.167 | 755.0 | boing | he leaps up | -16 | -22.0 | -36.6 | +0.00 |
| 45 | 25.667 | 770.0 | saddle | into the saddle | -16 | -22.0 | -36.6 | +0.00 |
| 46 | 25.700 | 771.0 | amb_chase (bed, integrated) | the chase (shots 7-8) | -27 | -27.0 | -41.6 | +0.00 |
| 47 | 25.767 | 773.0 | whinny | the horse takes off | -15 | -21.0 | -35.6 | +0.00 |
| 48 | 26.067 | 782.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 49 | 26.100 | 783.0 | gasp | onlookers: 'ooh!' | -20 | -26.0 | -40.6 | +0.00 |
| 50 | 27.267 | 818.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 51 | 28.400 | 852.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.6 | +0.00 |
| 52 | 28.633 | 859.0 | ting | it will not break | -21 | -27.0 | -41.6 | +0.00 |
| 53 | 29.833 | 895.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 54 | 30.067 | 902.0 | shrink | it only shrinks | -20 | -26.0 | -40.6 | +0.00 |
| 55 | 30.733 | 922.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 56 | 30.967 | 929.0 | amb_evening (bed, integrated) | the horse reined in, evening (shot 8) | -31 | -31.0 | -45.6 | +0.00 |
| 57 | 31.000 | 930.0 | whoa | he reins in: a snort and scrabbling hooves | -14 | -20.0 | -34.6 | +0.00 |
| 58 | 31.067 | 932.0 | pop | the '?' pops | -17 | -23.0 | -37.6 | +0.00 |
| 59 | 32.133 | 964.0 | amb_tank (bed, integrated) | his wave tank at home (shot 9) | -33 | -33.0 | -47.6 | +0.00 |
| 60 | 32.267 | 968.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.6 | +0.00 |
| 61 | 33.067 | 992.0 | sparkle | hooked: a sparkle | -19 | -25.0 | -39.6 | +0.00 |
| 62 | 33.400 | 1002.0 | splash | the weight drops in the tank | -17 | -23.0 | -37.6 | +0.00 |
| 63 | 33.767 | 1013.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 64 | 34.400 | 1032.0 | trickle | the little hump runs | -19 | -25.0 | -39.6 | +0.00 |
| 65 | 34.667 | 1040.0 | pop | at home! | -20 | -26.0 | -40.6 | +0.00 |
| 66 | 35.033 | 1051.0 | amb_hall (bed, integrated) | the learned gentlemen (shot 10) | -32 | -32.0 | -46.6 | +0.00 |
| 67 | 35.167 | 1055.0 | whoosh_xfade | crossfade into shot 10 | -18 | -24.0 | -38.6 | +0.00 |
| 68 | 36.167 | 1085.0 | murmur | grave murmuring | -20 | -26.0 | -40.6 | +0.00 |
| 69 | 36.800 | 1104.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 70 | 37.433 | 1123.0 | slide | they do not believe him | -17 | -23.0 | -37.6 | +0.00 |
| 71 | 37.500 | 1125.0 | pop | the '?' pops | -20 | -26.0 | -40.6 | +0.00 |
| 72 | 37.967 | 1139.0 | amb_card (bed, integrated) | the explainer cards (shots 11-14) | -37 | -37.0 | -51.6 | +0.00 |
| 73 | 38.100 | 1143.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.6 | +0.00 |
| 74 | 38.167 | 1145.0 | pop | an explainer card | -17 | -23.0 | -37.6 | +0.00 |
| 75 | 39.567 | 1187.0 | up | the taller wave | -20 | -26.0 | -40.6 | +0.00 |
| 76 | 40.600 | 1218.0 | swish | it races ahead | -17 | -23.0 | -37.6 | +0.00 |
| 77 | 41.867 | 1256.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.6 | +0.00 |
| 78 | 41.933 | 1258.0 | pop | an explainer card | -17 | -23.0 | -37.6 | +0.00 |
| 79 | 43.033 | 1291.0 | flatten | it wants to go flat | -19 | -25.0 | -39.6 | +0.00 |
| 80 | 43.800 | 1314.0 | sizzle | like batter in a pan: a sizzle | -18 | -24.0 | -38.6 | +0.00 |
| 81 | 44.733 | 1342.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.6 | +0.00 |
| 82 | 44.800 | 1344.0 | pop | an explainer card | -17 | -23.0 | -37.6 | +0.00 |
| 83 | 44.933 | 1348.0 | up | the tall middle | -19 | -25.0 | -39.6 | +0.00 |
| 84 | 45.800 | 1374.0 | swish | rushing forward | -17 | -23.0 | -37.6 | +0.00 |
| 85 | 47.233 | 1417.0 | ting | it catches its own edge | -17 | -23.0 | -37.6 | +0.00 |
| 86 | 47.767 | 1433.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.6 | +0.00 |
| 87 | 47.833 | 1435.0 | pop | an explainer card | -17 | -23.0 | -37.6 | +0.00 |
| 88 | 48.033 | 1441.0 | chime | the two cancel | -16 | -22.0 | -36.6 | +0.00 |
| 89 | 49.300 | 1479.0 | ting | the shape holds | -18 | -24.0 | -38.6 | +0.00 |
| 90 | 50.067 | 1502.0 | surge | and rolls on | -17 | -23.0 | -37.6 | +0.00 |
| 91 | 50.633 | 1519.0 | amb_computer (bed, integrated) | the computer room (shot 15) | -31 | -31.0 | -45.6 | +0.00 |
| 92 | 50.767 | 1523.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.6 | +0.00 |
| 93 | 52.233 | 1567.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 94 | 52.267 | 1568.0 | beeps | the computer wakes: rising beeps | -18 | -24.0 | -38.6 | +0.00 |
| 95 | 53.067 | 1592.0 | chime | they catch up | -17 | -23.0 | -37.6 | +0.00 |
| 96 | 53.200 | 1596.0 | hurrah | two scientists cheer | -22 | -28.0 | -42.6 | +0.00 |
| 97 | 53.900 | 1617.0 | amb_card2 (bed, integrated) | the fibre card (shot 16) | -37 | -37.0 | -51.6 | +0.00 |
| 98 | 54.033 | 1621.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.6 | +0.00 |
| 99 | 55.267 | 1658.0 | light | a pulse of light runs down the glass | -17 | -23.0 | -37.6 | +0.00 |
| 100 | 56.867 | 1706.0 | ting | it arrives whole | -18 | -24.0 | -38.6 | +0.00 |
| 101 | 57.000 | 1710.0 | amb_fete (bed, integrated) | the naming on the aqueduct, 1995 (shot 17) | -29 | -29.0 | -43.6 | +0.00 |
| 102 | 57.133 | 1714.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.6 | +0.00 |
| 103 | 58.167 | 1745.0 | murmur | the crowd waits | -21 | -27.0 | -41.6 | +0.00 |
| 104 | 58.667 | 1760.0 | snip | the ribbon is cut | -13 | -19.0 | -33.6 | +0.00 |
| 105 | 58.667 | 1760.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 106 | 58.767 | 1763.0 | cheer | the crowd cheers | -16 | -22.0 | -36.6 | +0.00 |
| 107 | 58.900 | 1767.0 | applause | applause | -20 | -26.0 | -40.6 | +0.00 |
| 108 | 60.067 | 1802.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 109 | 60.100 | 1803.0 | ting | the plaque: the man | -20 | -26.0 | -40.6 | +0.00 |
| 110 | 60.867 | 1826.0 | slosh | the wave | -21 | -27.0 | -41.6 | +0.00 |
| 111 | 61.367 | 1841.0 | whinny | the horse, far off | -20 | -26.0 | -40.6 | +0.00 |
| 112 | 61.767 | 1853.0 | amb_road (bed, integrated) | the canal over the road, golden (shot 18) | -29 | -29.0 | -43.6 | +0.00 |
| 113 | 61.900 | 1857.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.6 | +0.00 |
| 114 | 62.333 | 1870.0 | surge | the little wave goes over | -20 | -26.0 | -40.6 | +0.00 |
| 115 | 63.667 | 1910.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 116 | 63.900 | 1917.0 | car | a car passes under | -17 | -23.0 | -37.6 | +0.00 |
| 117 | 64.467 | 1934.0 | toot | toot | -21 | -27.0 | -41.6 | +0.00 |
| 118 | 64.700 | 1941.0 | car | more cars | -16 | -22.0 | -36.6 | +0.00 |
| 119 | 65.500 | 1965.0 | sparkle | button sparkle | -16 | -22.0 | -36.6 | +0.00 |
