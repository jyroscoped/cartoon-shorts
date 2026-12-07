# trumpets - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/trumpets/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,265,600 samples = 68.033 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -10.4 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.7 LUFS, music -25.5 LUFS, sfx -38.2 LUFS (voice gain +6.01 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.01 dB, active (>0.1 dB) on 17.65 % of samples, >0.5 dB on 7.88 %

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
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.77 | -14.7 | -24.4 | -36.0 | -24.3 | 9.6 | 9.7 | 3.2 |
| doppler (2) | 3.77-6.57 | -13.5 | -24.0 | -39.8 | -23.9 | 10.4 | 9.4 | 5.5 |
| star (3) | 6.57-10.10 | -14.5 | -26.0 | -40.3 | -25.8 | 11.3 | 9.1 | 5.8 |
| buys (4) | 10.10-13.70 | -14.1 | -25.1 | -41.9 | -25.1 | 11.0 | 12.1 | 4.4 |
| race (5) | 13.70-16.83 | -16.7 | -26.7 | -41.4 | -26.5 | 9.8 | 10.0 | 5.5 |
| load (6) | 16.83-23.33 | -14.5 | -25.0 | -38.8 | -24.8 | 10.3 | 8.8 | 5.0 |
| hail (7) | 23.33-26.83 | -14.3 | -25.3 | -35.3 | -25.4 | 11.1 | 11.1 | 5.3 |
| june (8-9) | 26.83-35.57 | -14.9 | -24.9 | -37.1 | -24.7 | 9.7 | 9.6 | 6.2 |
| pitch (10-11) | 35.57-39.33 | -14.3 | -24.8 | -38.9 | -24.5 | 10.3 | 9.6 | 5.7 |
| luck (12-13) | 39.33-44.53 | -14.6 | -25.2 | -39.0 | -25.2 | 10.6 | 12.9 | 7.1 |
| cards (14-17) | 44.53-59.23 | -14.8 | -26.5 | -40.8 | -26.4 | 11.6 | 11.3 | 6.7 |
| institute (18) | 59.23-61.70 | -14.7 | -25.2 | -41.5 | -25.1 | 10.4 | 9.0 | 6.4 |
| radar (19) | 61.70-65.27 | -14.2 | -25.2 | -43.2 | -25.1 | 10.9 | 10.5 | 5.7 |
| finale (20) | 65.27-68.03 | -15.0 | -24.6 | -36.5 | -24.4 | 9.4 | 10.4 | 4.7 |

## Music map (original galop, F major, 132 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, doppler -10.5, star -11.5, buys -11.0, race -10.5, load -10.5, hail -11.0, june -10.0, pitch -10.5, luck -10.5, explain -12.0, institute -10.5, radar -11.0, finale -10.0. Applied section gains (dB): hook -12.0, doppler -8.0, star -10.4, buys -8.7, race -12.0, load -9.9, hail -5.3, june -11.2, pitch -9.2, luck -8.8, explain -12.0, institute -8.7, radar -10.0, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a chugging pluck ostinato and brush snare, the bugle-call opening on horn, a long horn note that bends half a step up, a roll into the flash |
| 3.82 | 114 | doppler: the tune on musicbox over pads by lamplight, glock on 'bold' |
| 6.67 | 200 | star: soft pads and vibes, glock rising on 'bluer', a falling tuba pair on 'redder' |
| 10.15 | 304 | buys: minor pads, a vibes call for his name, a stern tuba pair on 'doesn't believe' |
| 13.75 | 412 | race: a light driving oom-pah, the tune on fife, glock on 'sound' |
| 16.88 | 506 | load: cold pads and a soft pluck walk in February; from 'plan' the tune on horn over the train's chug |
| 23.38 | 702 | hail: a sagging stab on 'hail', a horn note sliding flat, a frozen stab, a tuba pair on 'cancelled' |
| 26.93 | 808 | june: the tune full on horn over a driving oom-pah as they ride, fife joins as the train charges, a sour stab on 'frown' |
| 35.62 | 1068 | pitch: one long horn note that slides a half step up for 'too high', then one that slides a half step down for 'too low' |
| 39.38 | 1182 | luck: bars 5-8 on fife over a light oom-pah, glock on 'agree'; a sagging stab on 'unluckily', a vibes note on 'doubted' |
| 44.63 | 1339 | explain: the tune slow on vibes over soft pads and a quarter-note pluck under the cards, glock on 'together' and 'higher', a falling tuba pair on 'lower' |
| 59.28 | 1778 | institute: bars 5-8 soft on horn over pads at golden hour, glock on 'institute' |
| 61.75 | 1852 | radar: the tune's opening on musicbox over pads, glock on 'radar' |
| 65.37 | 1961 | finale: bars 5-8 on horn and fife over a driving oom-pah, golden; a stab and cymbal on 'train', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_country (bed, integrated) | the line in June (hook) | -30 | -30.0 | -44.7 | +0.00 |
| 2 | 0.000 | 0.0 | train | the trumpet train chuffs along | -19 | -25.0 | -39.7 | +0.00 |
| 3 | 0.367 | 11.0 | whistle | the engine whistles | -18 | -24.0 | -38.7 | +0.00 |
| 4 | 1.233 | 37.0 | blare | the trumpeters blare their chord | -17 | -23.0 | -37.7 | +0.00 |
| 5 | 2.100 | 63.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 6 | 3.633 | 109.0 | amb_study (bed, integrated) | Doppler's study at night (shot 2) | -31 | -31.0 | -45.7 | +0.00 |
| 7 | 3.767 | 113.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 8 | 5.567 | 167.0 | scribble | a quill scratching | -21 | -27.0 | -41.7 | +0.00 |
| 9 | 5.800 | 174.0 | sparkle | a bold claim: a sparkle | -18 | -24.0 | -38.7 | +0.00 |
| 10 | 6.433 | 193.0 | amb_card (bed, integrated) | the star card (shot 3) | -37 | -37.0 | -51.7 | +0.00 |
| 11 | 6.567 | 197.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.7 | +0.00 |
| 12 | 6.633 | 199.0 | pop | the star card | -17 | -23.0 | -37.7 | +0.00 |
| 13 | 6.933 | 208.0 | swish | the star rushes toward | -19 | -25.0 | -39.7 | +0.00 |
| 14 | 7.800 | 234.0 | chime | bluer: a rising chime | -18 | -24.0 | -38.7 | +0.00 |
| 15 | 8.467 | 254.0 | swish | the star rushes away | -19 | -25.0 | -39.7 | +0.00 |
| 16 | 9.000 | 270.0 | slide | redder: a falling whistle | -19 | -25.0 | -39.7 | +0.00 |
| 17 | 9.967 | 299.0 | amb_study (bed, integrated) | Utrecht study (shots 4-5) | -31 | -31.0 | -45.7 | +0.00 |
| 18 | 10.100 | 303.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.7 | +0.00 |
| 19 | 12.633 | 379.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 20 | 12.667 | 380.0 | pop | no: a pop | -18 | -24.0 | -38.7 | +0.00 |
| 21 | 14.200 | 426.0 | swish | race a star | -19 | -25.0 | -39.7 | +0.00 |
| 22 | 16.167 | 485.0 | sparkle | race a sound: a sparkle | -17 | -23.0 | -37.7 | +0.00 |
| 23 | 16.700 | 501.0 | amb_winter (bed, integrated) | the February platform, wind (shots 6-7) | -28 | -28.0 | -42.7 | +0.00 |
| 24 | 16.833 | 505.0 | train_idle | the engine waits, panting | -25 | -31.0 | -45.7 | +0.00 |
| 25 | 16.833 | 505.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.7 | +0.00 |
| 26 | 18.367 | 551.0 | step | musicians climb aboard | -21 | -27.0 | -41.7 | +0.00 |
| 27 | 18.633 | 559.0 | step | musicians climb aboard | -21 | -27.0 | -41.7 | +0.00 |
| 28 | 18.900 | 567.0 | step | musicians climb aboard | -21 | -27.0 | -41.7 | +0.00 |
| 29 | 19.167 | 575.0 | step | musicians climb aboard | -21 | -27.0 | -41.7 | +0.00 |
| 30 | 20.133 | 604.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 31 | 20.467 | 614.0 | blare | one steady note | -18 | -24.0 | -38.7 | +0.00 |
| 32 | 21.700 | 651.0 | whistle | the whistle | -19 | -25.0 | -39.7 | +0.00 |
| 33 | 23.367 | 701.0 | hail | hail on planks and hats | -18 | -24.0 | -38.7 | +0.00 |
| 34 | 24.033 | 721.0 | sour | a trumpet squawks | -18 | -24.0 | -38.7 | +0.00 |
| 35 | 24.967 | 749.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 36 | 25.000 | 750.0 | chatter | chattering teeth | -19 | -25.0 | -39.7 | +0.00 |
| 37 | 25.300 | 759.0 | squawk | a frozen squawk | -19 | -25.0 | -39.7 | +0.00 |
| 38 | 25.900 | 777.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 39 | 26.367 | 791.0 | stamp | CANCELLED: a thump | -14 | -20.0 | -34.7 | +0.00 |
| 40 | 26.700 | 801.0 | amb_country (bed, integrated) | the line in June (shots 8-11) | -30 | -30.0 | -44.7 | +0.00 |
| 41 | 26.833 | 805.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.7 | +0.00 |
| 42 | 27.033 | 811.0 | train | the train gathers speed | -19 | -25.0 | -39.7 | +0.00 |
| 43 | 27.033 | 811.0 | whistle | the whistle: off they go | -17 | -23.0 | -37.7 | +0.00 |
| 44 | 29.900 | 897.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 45 | 30.467 | 914.0 | pop | up front: a pop | -19 | -25.0 | -39.7 | +0.00 |
| 46 | 32.500 | 975.0 | train | the train charges past | -17 | -23.0 | -37.7 | +0.00 |
| 47 | 33.167 | 995.0 | whoosh | the train passes | -16 | -22.0 | -36.7 | +0.00 |
| 48 | 33.833 | 1015.0 | blare | trumpets blaring past: high, then low | -16 | -22.0 | -36.7 | +0.00 |
| 49 | 34.667 | 1040.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 50 | 35.567 | 1067.0 | train | the train in the distance | -23 | -29.0 | -43.7 | +0.00 |
| 51 | 36.433 | 1093.0 | blare | the note coming closer: too high | -19 | -25.0 | -39.7 | +0.00 |
| 52 | 37.867 | 1136.0 | blare | going away: too low | -20 | -26.0 | -40.7 | +0.00 |
| 53 | 39.200 | 1176.0 | amb_study (bed, integrated) | Doppler by lamplight (shot 12) | -31 | -31.0 | -45.7 | +0.00 |
| 54 | 39.333 | 1180.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 55 | 40.900 | 1227.0 | sparkle | they agree: a sparkle | -17 | -23.0 | -37.7 | +0.00 |
| 56 | 41.467 | 1244.0 | amb_country (bed, integrated) | the line (shot 13) | -30 | -30.0 | -44.7 | +0.00 |
| 57 | 41.600 | 1248.0 | train | the train rolls on | -20 | -26.0 | -40.7 | +0.00 |
| 58 | 41.600 | 1248.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.7 | +0.00 |
| 59 | 41.633 | 1249.0 | slide | unluckily: a deflating whistle | -17 | -23.0 | -37.7 | +0.00 |
| 60 | 44.400 | 1332.0 | amb_card (bed, integrated) | the explainer cards (shots 14-17) | -37 | -37.0 | -51.7 | +0.00 |
| 61 | 44.533 | 1336.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 62 | 44.600 | 1338.0 | pop | the wave card | -17 | -23.0 | -37.7 | +0.00 |
| 63 | 45.967 | 1379.0 | squeeze | squeezed air | -20 | -26.0 | -40.7 | +0.00 |
| 64 | 46.733 | 1402.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 65 | 46.800 | 1404.0 | pop | the ball card | -17 | -23.0 | -37.7 | +0.00 |
| 66 | 47.667 | 1430.0 | toss | a ball thrown and caught | -20 | -26.0 | -40.7 | +0.00 |
| 67 | 48.667 | 1460.0 | toss | a ball thrown and caught | -20 | -26.0 | -40.7 | +0.00 |
| 68 | 49.667 | 1490.0 | toss | a ball thrown and caught | -20 | -26.0 | -40.7 | +0.00 |
| 69 | 50.667 | 1520.0 | toss | a ball thrown and caught | -20 | -26.0 | -40.7 | +0.00 |
| 70 | 51.667 | 1550.0 | toss | a ball thrown and caught | -20 | -26.0 | -40.7 | +0.00 |
| 71 | 52.667 | 1580.0 | toss | a ball thrown and caught | -20 | -26.0 | -40.7 | +0.00 |
| 72 | 54.000 | 1620.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.7 | +0.00 |
| 73 | 54.067 | 1622.0 | pop | the pitch card | -17 | -23.0 | -37.7 | +0.00 |
| 74 | 54.900 | 1647.0 | chime | higher | -18 | -24.0 | -38.7 | +0.00 |
| 75 | 56.267 | 1688.0 | slide | lower | -19 | -25.0 | -39.7 | +0.00 |
| 76 | 56.667 | 1700.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 77 | 56.733 | 1702.0 | pop | the siren card | -17 | -23.0 | -37.7 | +0.00 |
| 78 | 57.167 | 1715.0 | siren | an ambulance passes: the siren drops | -18 | -24.0 | -38.7 | +0.00 |
| 79 | 59.100 | 1773.0 | amb_golden (bed, integrated) | the institute at golden hour (shot 18) | -30 | -30.0 | -44.7 | +0.00 |
| 80 | 59.233 | 1777.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.7 | +0.00 |
| 81 | 61.167 | 1835.0 | sparkle | the weather institute | -17 | -23.0 | -37.7 | +0.00 |
| 82 | 61.567 | 1847.0 | amb_card (bed, integrated) | the radar card (shot 19) | -37 | -37.0 | -51.7 | +0.00 |
| 83 | 61.700 | 1851.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.7 | +0.00 |
| 84 | 62.133 | 1864.0 | pop | the radar card | -17 | -23.0 | -37.7 | +0.00 |
| 85 | 64.767 | 1943.0 | ping | a radar ping | -19 | -25.0 | -39.7 | +0.00 |
| 86 | 65.133 | 1954.0 | amb_country (bed, integrated) | the line, golden (shot 20) | -30 | -30.0 | -44.7 | +0.00 |
| 87 | 65.233 | 1957.0 | ping | a radar ping | -19 | -25.0 | -39.7 | +0.00 |
| 88 | 65.267 | 1958.0 | train | the trumpet train, golden | -20 | -26.0 | -40.7 | +0.00 |
| 89 | 65.267 | 1958.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.7 | +0.00 |
| 90 | 66.100 | 1983.0 | blare | the trumpets once more | -18 | -24.0 | -38.7 | +0.00 |
| 91 | 66.567 | 1997.0 | whistle | a last whistle | -18 | -24.0 | -38.7 | +0.00 |
