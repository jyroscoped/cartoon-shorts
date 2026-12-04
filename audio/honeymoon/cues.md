# honeymoon - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/honeymoon/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,120,000 samples = 65.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -9.7 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.5 LUFS, music -25.2 LUFS, sfx -37.4 LUFS (voice gain +6.42 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.01 dB, active (>0.1 dB) on 18.35 % of samples, >0.5 dB on 8.34 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.5 LU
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
| hook (1) | 0.00-5.43 | -14.5 | -25.0 | -38.5 | -24.9 | 10.3 | 9.6 | 6.1 |
| street (2) | 5.43-7.93 | -15.1 | -24.4 | -38.6 | -24.2 | 9.1 | 9.9 | 3.8 |
| workshop (3) | 7.93-15.10 | -14.5 | -25.2 | -37.5 | -25.0 | 10.5 | 10.3 | 6.1 |
| falls+niagara (4-5) | 15.10-26.20 | -14.6 | -26.1 | -40.4 | -26.0 | 11.4 | 11.6 | 6.1 |
| wedding (6) | 26.20-29.53 | -14.3 | -24.5 | -36.2 | -24.2 | 9.9 | 9.7 | 5.1 |
| alps (7) | 29.53-33.53 | -13.9 | -22.1 | -36.8 | -21.9 | 8.0 | 7.7 | 2.0 |
| road (8) | 33.53-37.63 | -13.9 | -28.8 | -38.2 | -28.3 | 14.4 | 14.3 | 10.2 |
| luckily (9) | 37.63-39.57 | -14.0 | -23.3 | -38.6 | -23.2 | 9.2 | 8.3 | 5.1 |
| unluckily (10) | 39.57-41.83 | -14.0 | -24.7 | -36.6 | -28.4 | 14.4 | 19.9 | 8.3 |
| cards (11-13) | 41.83-51.67 | -14.0 | -25.9 | -38.4 | -25.7 | 11.8 | 11.2 | 6.7 |
| lamp+medal (14-15) | 51.67-58.43 | -14.7 | -25.7 | -36.9 | -25.4 | 10.8 | 10.6 | 5.8 |
| finale (16) | 58.43-65.00 | -15.4 | -24.6 | -37.6 | -24.4 | 9.0 | 9.2 | 6.2 |

## Music map (original honeymoon tune, F major, 104 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, shop -10.5, cards -11.5, alps -10.0, unluckily -10.5, science -12.0, lamp -11.0, finale -10.0. Applied section gains (dB): hook -10.3, shop -9.0, cards -10.3, alps -10.0, unluckily -4.8, science -11.7, lamp -9.9, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.06 | 2 | hook: a plucked ripple over F and Bb pads, glock on 'thermometer' and 'honeymoon', a snare roll into the flash |
| 5.48 | 164 | shop: the tune on plucks with a walking tuba down the street; vibes and pads in the workshop, glock on 'idea', a ticking pulse while the weights sink; silence for 'very, very slightly' with one tiny glock note |
| 15.20 | 456 | cards: the tune on vibes over a soft pluck pulse and pads, a drum and glock on 'one whole degree', a single glock on 'a fifth' |
| 26.25 | 788 | alps: wedding glocks and the tune on flute; a jaunty pluck walk to the Alps; the tune broad on flute for the peaks, cymbal on 'waterfalls', glock on 'lots and lots'; light tuba and pizzicato on the road; bright plucks on 'luckily' |
| 39.57 | 1187 | unluckily: one sagging brass chord on 'unluckily', then silence for the deadpan |
| 41.93 | 1258 | science: the tune on vibes over a pulse that doubles after 'crashes' (timpani + cymbal), glock on 'heat' and 'warm' |
| 51.77 | 1553 | lamp: hushed vibes and pads in the night workshop, glock on 'changes'; a soft horn call and glock for the joule medal |
| 58.53 | 1756 | finale: the tune warm on flute with low plucks over wide pads, a two-note button with pad, drum and glock on 'honeymoon' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.5 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_falls (bed, integrated) | the valley under the big fall (hook) | -29 | -29.0 | -43.5 | +0.00 |
| 2 | 2.233 | 67.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 3 | 2.267 | 68.0 | ting | the thermometer comes out: glassy ting | -13 | -19.0 | -33.5 | +0.00 |
| 4 | 4.033 | 121.0 | pop | Amelia's bubble pops up | -16 | -22.0 | -36.5 | +0.00 |
| 5 | 4.600 | 138.0 | swell | he points at the falls | -17 | -23.0 | -37.5 | +0.00 |
| 6 | 5.300 | 159.0 | amb_street (bed, integrated) | a Manchester street (shot 2) | -29 | -29.0 | -43.5 | +0.00 |
| 7 | 5.433 | 163.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.5 | +0.00 |
| 8 | 5.633 | 169.0 | step | his footsteps on cobbles | -22 | -28.0 | -42.5 | +0.00 |
| 9 | 6.100 | 183.0 | barrel | a barrel knocks by the brewery gate | -19 | -25.0 | -39.5 | +0.00 |
| 10 | 6.167 | 185.0 | step | his footsteps on cobbles | -22 | -28.0 | -42.5 | +0.00 |
| 11 | 6.700 | 201.0 | step | his footsteps on cobbles | -22 | -28.0 | -42.5 | +0.00 |
| 12 | 7.233 | 217.0 | step | his footsteps on cobbles | -22 | -28.0 | -42.5 | +0.00 |
| 13 | 7.800 | 234.0 | amb_shop (bed, integrated) | the workshop by day (shot 3) | -32 | -32.0 | -46.5 | +0.00 |
| 14 | 7.933 | 238.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.5 | +0.00 |
| 15 | 8.233 | 247.0 | pop | the idea: pop | -13 | -19.0 | -33.5 | +0.00 |
| 16 | 9.033 | 271.0 | zip | movement | -18 | -24.0 | -38.5 | +0.00 |
| 17 | 10.367 | 311.0 | ratchet | the weights sink, the paddles turn | -17 | -23.0 | -37.5 | +0.00 |
| 18 | 10.367 | 311.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 19 | 11.333 | 340.0 | churn | water churning in the vessel | -21 | -27.0 | -41.5 | +0.00 |
| 20 | 13.933 | 418.0 | thunk | a weight touches down | -15 | -21.0 | -35.5 | +0.00 |
| 21 | 14.033 | 421.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 22 | 14.800 | 444.0 | ting | the tiniest rise: a tiny ting | -20 | -26.0 | -40.5 | +0.00 |
| 23 | 14.967 | 449.0 | amb_card (bed, integrated) | the waterfall and Niagara cards (shots 4-5) | -36 | -36.0 | -50.5 | +0.00 |
| 24 | 15.100 | 453.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.5 | +0.00 |
| 25 | 15.167 | 455.0 | pop | the card pops up | -17 | -23.0 | -37.5 | +0.00 |
| 26 | 17.700 | 531.0 | swell | warmer at the bottom | -18 | -24.0 | -38.5 | +0.00 |
| 27 | 20.067 | 602.0 | stretch | the cliff stretches up | -16 | -22.0 | -36.5 | +0.00 |
| 28 | 22.600 | 678.0 | ding | one whole degree: ding | -13 | -19.0 | -33.5 | +0.00 |
| 29 | 23.233 | 697.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.5 | +0.00 |
| 30 | 23.300 | 699.0 | pop | the Niagara card | -17 | -23.0 | -37.5 | +0.00 |
| 31 | 25.400 | 762.0 | ting | a fifth of a degree: a small ting | -18 | -24.0 | -38.5 | +0.00 |
| 32 | 26.067 | 782.0 | amb_street (bed, integrated) | the church steps (shot 6) | -30 | -30.0 | -44.5 | +0.00 |
| 33 | 26.200 | 786.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.5 | +0.00 |
| 34 | 26.700 | 801.0 | bell | the church bell | -14 | -20.0 | -34.5 | +0.00 |
| 35 | 26.833 | 805.0 | cheer | the guests cheer | -21 | -27.0 | -41.5 | +0.00 |
| 36 | 27.333 | 820.0 | bell | the church bell again | -17 | -23.0 | -37.5 | +0.00 |
| 37 | 28.233 | 847.0 | amb_valley (bed, integrated) | the road into the Alps, the peaks, fresh air (shots 6-7) | -30 | -30.0 | -44.5 | +0.00 |
| 38 | 28.233 | 847.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 39 | 29.500 | 885.0 | swell | snowy peaks: a high shimmer | -17 | -23.0 | -37.5 | +0.00 |
| 40 | 29.533 | 886.0 | whoosh_xfade | crossfade into shot 7 | -18 | -24.0 | -38.5 | +0.00 |
| 41 | 30.300 | 909.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 42 | 30.833 | 925.0 | sigh | a deep breath of mountain air | -20 | -26.0 | -40.5 | +0.00 |
| 43 | 31.067 | 932.0 | amb_falls (bed, integrated) | the falls (shots 7-10) | -28 | -28.0 | -42.5 | +0.00 |
| 44 | 31.167 | 935.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 45 | 31.200 | 936.0 | ting | the thermometer is out again | -15 | -21.0 | -35.5 | +0.00 |
| 46 | 32.400 | 972.0 | chime | lots and lots | -15 | -21.0 | -35.5 | +0.00 |
| 47 | 33.667 | 1010.0 | step | Thomson walks up | -22 | -28.0 | -42.5 | +0.00 |
| 48 | 33.967 | 1019.0 | step | Thomson walks up | -22 | -28.0 | -42.5 | +0.00 |
| 49 | 34.233 | 1027.0 | pop | another scientist: pop | -16 | -22.0 | -36.5 | +0.00 |
| 50 | 34.267 | 1028.0 | step | Thomson walks up | -22 | -28.0 | -42.5 | +0.00 |
| 51 | 35.667 | 1070.0 | babble | Joule explains | -23 | -29.0 | -43.5 | +0.00 |
| 52 | 36.567 | 1097.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 53 | 36.600 | 1098.0 | whoa | Thomson: whoa | -19 | -25.0 | -39.5 | +0.00 |
| 54 | 37.000 | 1110.0 | ting | he waves the thermometer at the falls | -17 | -23.0 | -37.5 | +0.00 |
| 55 | 37.633 | 1129.0 | ding | luckily: ding | -14 | -20.0 | -34.5 | +0.00 |
| 56 | 38.367 | 1151.0 | ha | they laugh | -22 | -28.0 | -42.5 | +0.00 |
| 57 | 39.567 | 1187.0 | slide | unluckily: a sinking whistle | -17 | -23.0 | -37.5 | +0.00 |
| 58 | 40.467 | 1214.0 | drip | drips off the thermometer | -19 | -25.0 | -39.5 | +0.00 |
| 59 | 40.600 | 1218.0 | towel | Amelia holds out a towel: a soft flap | -20 | -26.0 | -40.5 | +0.00 |
| 60 | 40.700 | 1221.0 | drip | drips off the thermometer | -19 | -25.0 | -39.5 | +0.00 |
| 61 | 40.933 | 1228.0 | drip | drips off the thermometer | -19 | -25.0 | -39.5 | +0.00 |
| 62 | 41.167 | 1235.0 | drip | drips off the thermometer | -19 | -25.0 | -39.5 | +0.00 |
| 63 | 41.700 | 1251.0 | amb_card (bed, integrated) | science cards (shots 11-13) | -36 | -36.0 | -50.5 | +0.00 |
| 64 | 41.833 | 1255.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.5 | +0.00 |
| 65 | 41.900 | 1257.0 | pop | a card pops up | -17 | -23.0 | -37.5 | +0.00 |
| 66 | 42.167 | 1265.0 | fall | drops falling faster | -18 | -24.0 | -38.5 | +0.00 |
| 67 | 44.033 | 1321.0 | splash | the crash | -12 | -18.0 | -32.5 | +0.00 |
| 68 | 45.500 | 1365.0 | jiggle | scrambled into jiggles | -19 | -25.0 | -39.5 | +0.00 |
| 69 | 46.900 | 1407.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.5 | +0.00 |
| 70 | 46.967 | 1409.0 | pop | a card pops up | -17 | -23.0 | -37.5 | +0.00 |
| 71 | 47.733 | 1432.0 | warm | jiggles are heat: a warm swell | -16 | -22.0 | -36.5 | +0.00 |
| 72 | 48.867 | 1466.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.5 | +0.00 |
| 73 | 48.933 | 1468.0 | pop | a card pops up | -17 | -23.0 | -37.5 | +0.00 |
| 74 | 49.100 | 1473.0 | bend | bending the paperclip | -19 | -25.0 | -39.5 | +0.00 |
| 75 | 51.100 | 1533.0 | sizzle | it gets warm | -18 | -24.0 | -38.5 | +0.00 |
| 76 | 51.533 | 1546.0 | amb_shop_night (bed, integrated) | the workshop at night (shot 14) | -31 | -31.0 | -45.5 | +0.00 |
| 77 | 51.667 | 1550.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.5 | +0.00 |
| 78 | 52.000 | 1560.0 | ratchet | the paddles turn again | -20 | -26.0 | -40.5 | +0.00 |
| 79 | 52.900 | 1587.0 | pop | prove | -18 | -24.0 | -38.5 | +0.00 |
| 80 | 53.300 | 1599.0 | spark | energy: sparks | -17 | -23.0 | -37.5 | +0.00 |
| 81 | 54.800 | 1644.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 82 | 54.967 | 1649.0 | swell | it changes form | -16 | -22.0 | -36.5 | +0.00 |
| 83 | 55.667 | 1670.0 | amb_card (bed, integrated) | the medal card (shot 15) | -36 | -36.0 | -50.5 | +0.00 |
| 84 | 55.800 | 1674.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.5 | +0.00 |
| 85 | 55.867 | 1676.0 | pop | the medal card | -17 | -23.0 | -37.5 | +0.00 |
| 86 | 57.900 | 1737.0 | chime | the joule: chime | -13 | -19.0 | -33.5 | +0.00 |
| 87 | 58.300 | 1749.0 | amb_golden (bed, integrated) | golden evening at the falls (shot 16) | -29 | -29.0 | -43.5 | +0.00 |
| 88 | 58.433 | 1753.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.5 | +0.00 |
| 89 | 59.000 | 1770.0 | pop | the food label pops up | -14 | -20.0 | -34.5 | +0.00 |
| 90 | 59.633 | 1789.0 | ting | kilojoules | -17 | -23.0 | -37.5 | +0.00 |
| 91 | 61.167 | 1835.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 92 | 62.000 | 1860.0 | ting | the thermometer raised | -15 | -21.0 | -35.5 | +0.00 |
| 93 | 62.733 | 1882.0 | sparkle | honeymoon: sparkle | -13 | -19.0 | -33.5 | +0.00 |
| 94 | 63.333 | 1900.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
