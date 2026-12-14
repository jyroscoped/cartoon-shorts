# tinfoil - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/tinfoil/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,240,000 samples = 67.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.2 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.8 LUFS, music -25.6 LUFS, sfx -42.6 LUFS (voice gain +6.03 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.93 dB, active (>0.1 dB) on 16.82 % of samples, >0.5 dB on 7.64 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.5 LU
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
| hook (1) | 0.00-2.53 | -14.1 | -24.1 | -41.1 | -24.0 | 9.9 | 11.1 | 4.2 |
| menlo (2-5) | 2.53-15.07 | -15.0 | -25.5 | -43.2 | -25.5 | 10.4 | 9.8 | 4.9 |
| night (6-7) | 15.07-19.57 | -14.5 | -25.0 | -38.8 | -24.9 | 10.4 | 9.1 | 5.4 |
| record (8-12) | 19.57-34.40 | -14.6 | -25.6 | -42.8 | -25.6 | 10.9 | 11.8 | 5.3 |
| science (13-15) | 34.40-49.53 | -14.9 | -26.9 | -45.0 | -26.8 | 11.9 | 11.5 | 6.7 |
| newyork (16-17) | 49.53-58.47 | -14.6 | -25.1 | -42.3 | -25.0 | 10.4 | 11.2 | 6.6 |
| ending (18) | 58.47-67.50 | -14.7 | -24.7 | -46.0 | -24.8 | 10.0 | 12.3 | 8.3 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, menlo -10.5, night -10.5, record -11.0, science -12.0, newyork -10.5, ending -10.0. Applied section gains (dB): hook -9.5, menlo -9.8, night -8.6, record -7.6, science -9.2, newyork -9.1, ending -10.9.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a musicbox under the talking machine, glock on 'spoke', a roll into the flash |
| 2.58 | 77 | menlo: musicbox for the rhyme, fife over a light oom-pah at Menlo Park, plucks for the sketch, a glock note per part |
| 15.12 | 454 | night: hammering plucks, a climb to 'built' with a stab and glock; the musicbox as the foil goes on |
| 19.62 | 588 | record: pads under the shout, glock on 'lamb'; a hush and a climb as the needle goes back; stab, cymbal and horn when it speaks; the band for 'luckily'; a falling stab and a sinking horn when the foil tears |
| 34.40 | 1032 | science: soft pads and plucks under the cards, glock on 'trembles', 'dents', 'shakes' |
| 49.58 | 1487 | newyork: the band and plucked tune down the street; vibes in the office, a stab on 'asked', a musicbox 'good night' |
| 58.52 | 1756 | ending: golden pads, a sinking horn on 'deaf', the tune home on horn and musicbox, a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_lab (bed, integrated) | the lab: room tone, a slow clock | -35 | -35.0 | -49.8 | +0.00 |
| 2 | 0.067 | 2.0 | crank | the crank turns | -21 | -27.0 | -41.8 | +0.00 |
| 3 | 1.400 | 42.0 | hiss | the needle hisses in the groove | -22 | -28.0 | -42.8 | +0.00 |
| 4 | 1.467 | 44.0 | pop | the sound waves pop out | -20 | -26.0 | -40.8 | +0.00 |
| 5 | 2.533 | 76.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.8 | +0.00 |
| 6 | 4.133 | 124.0 | pop | the lamb bubble | -20 | -26.0 | -40.8 | +0.00 |
| 7 | 4.633 | 139.0 | chime | a nursery rhyme | -22 | -28.0 | -42.8 | +0.00 |
| 8 | 4.933 | 148.0 | amb_garden (bed, integrated) | Menlo Park: breeze in the trees, birds | -32 | -32.0 | -46.8 | +0.00 |
| 9 | 5.067 | 152.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.8 | +0.00 |
| 10 | 7.200 | 216.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 11 | 7.267 | 218.0 | chime | the lab | -22 | -28.0 | -42.8 | +0.00 |
| 12 | 9.333 | 280.0 | amb_lab (bed, integrated) | the lab: room tone, a slow clock | -35 | -35.0 | -49.8 | +0.00 |
| 13 | 9.467 | 284.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.8 | +0.00 |
| 14 | 10.000 | 300.0 | rustle | the sketch handed over | -20 | -26.0 | -40.8 | +0.00 |
| 15 | 11.800 | 354.0 | pop | the sketch pops up | -20 | -26.0 | -40.8 | +0.00 |
| 16 | 12.700 | 381.0 | ting | the cylinder | -23 | -29.0 | -43.8 | +0.00 |
| 17 | 13.433 | 403.0 | ting | the crank | -23 | -29.0 | -43.8 | +0.00 |
| 18 | 13.933 | 418.0 | ting | the horn | -23 | -29.0 | -43.8 | +0.00 |
| 19 | 14.467 | 434.0 | ting | the needle | -23 | -29.0 | -43.8 | +0.00 |
| 20 | 14.933 | 448.0 | amb_night (bed, integrated) | the lab at night: crickets outside | -33 | -33.0 | -47.8 | +0.00 |
| 21 | 15.067 | 452.0 | tick | the clock | -21 | -27.0 | -41.8 | +0.00 |
| 22 | 15.067 | 452.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.8 | +0.00 |
| 23 | 15.200 | 456.0 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 24 | 15.417 | 462.5 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 25 | 15.633 | 469.0 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 26 | 15.850 | 475.5 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 27 | 16.067 | 482.0 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 28 | 16.283 | 488.5 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 29 | 16.500 | 495.0 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 30 | 16.667 | 500.0 | chime | built | -20 | -26.0 | -40.8 | +0.00 |
| 31 | 16.717 | 501.5 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 32 | 16.933 | 508.0 | tap | the machinist hammers | -21 | -27.0 | -41.8 | +0.00 |
| 33 | 17.033 | 511.0 | amb_lab (bed, integrated) | the lab: room tone, a slow clock | -35 | -35.0 | -49.8 | +0.00 |
| 34 | 17.167 | 515.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.8 | +0.00 |
| 35 | 17.467 | 524.0 | crinkle | the tinfoil wraps the cylinder | -20 | -26.0 | -40.8 | +0.00 |
| 36 | 20.667 | 620.0 | crank | he turns the crank | -20 | -26.0 | -40.8 | +0.00 |
| 37 | 21.467 | 644.0 | scratch | the needle digs in | -23 | -29.0 | -43.8 | +0.00 |
| 38 | 22.067 | 662.0 | pop | the lamb bubble | -20 | -26.0 | -40.8 | +0.00 |
| 39 | 23.367 | 701.0 | click | the needle arm lifts | -21 | -27.0 | -41.8 | +0.00 |
| 40 | 24.500 | 735.0 | click | the needle drops at the start | -20 | -26.0 | -40.8 | +0.00 |
| 41 | 25.333 | 760.0 | crank | he turns it again | -20 | -26.0 | -40.8 | +0.00 |
| 42 | 26.367 | 791.0 | hiss | playback hiss | -21 | -27.0 | -41.8 | +0.00 |
| 43 | 26.900 | 807.0 | gasp | they gasp | -20 | -26.0 | -40.8 | +0.00 |
| 44 | 28.500 | 855.0 | laugh | they cheer | -21 | -27.0 | -41.8 | +0.00 |
| 45 | 30.967 | 929.0 | rip | the tinfoil tears | -17 | -23.0 | -37.8 | +0.00 |
| 46 | 33.867 | 1016.0 | slide | the recording is gone | -20 | -26.0 | -40.8 | +0.00 |
| 47 | 34.267 | 1028.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 48 | 34.400 | 1032.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 34.467 | 1034.0 | pop | card 13 | -19 | -25.0 | -39.8 | +0.00 |
| 50 | 36.367 | 1091.0 | swish | the shout | -22 | -28.0 | -42.8 | +0.00 |
| 51 | 38.300 | 1149.0 | boing | the bottom trembles | -22 | -28.0 | -42.8 | +0.00 |
| 52 | 39.067 | 1172.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.8 | +0.00 |
| 53 | 39.133 | 1174.0 | pop | card 14 | -19 | -25.0 | -39.8 | +0.00 |
| 54 | 40.667 | 1220.0 | boing | the disc trembles | -23 | -29.0 | -43.8 | +0.00 |
| 55 | 44.367 | 1331.0 | scratch | dents in the foil | -22 | -28.0 | -42.8 | +0.00 |
| 56 | 44.967 | 1349.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.8 | +0.00 |
| 57 | 45.033 | 1351.0 | pop | card 15 | -19 | -25.0 | -39.8 | +0.00 |
| 58 | 46.800 | 1404.0 | scratch | the dents shake the needle | -23 | -29.0 | -43.8 | +0.00 |
| 59 | 48.367 | 1451.0 | ting | the air shakes again | -21 | -27.0 | -41.8 | +0.00 |
| 60 | 49.400 | 1482.0 | amb_street (bed, integrated) | a New York street of 1877: breeze, a murmur, hooves far off | -31 | -31.0 | -45.8 | +0.00 |
| 61 | 49.533 | 1486.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.8 | +0.00 |
| 62 | 49.733 | 1492.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 63 | 50.033 | 1501.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 64 | 50.333 | 1510.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 65 | 50.633 | 1519.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 66 | 50.933 | 1528.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 67 | 51.233 | 1537.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 68 | 51.533 | 1546.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 69 | 51.833 | 1555.0 | step | the team walks | -23 | -29.0 | -43.8 | +0.00 |
| 70 | 53.333 | 1600.0 | amb_office (bed, integrated) | the magazine office | -34 | -34.0 | -48.8 | +0.00 |
| 71 | 53.467 | 1604.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.8 | +0.00 |
| 72 | 54.800 | 1644.0 | crank | the crank in the office | -20 | -26.0 | -40.8 | +0.00 |
| 73 | 55.700 | 1671.0 | gasp | the editors gasp | -20 | -26.0 | -40.8 | +0.00 |
| 74 | 57.867 | 1736.0 | chime | good night | -21 | -27.0 | -41.8 | +0.00 |
| 75 | 58.333 | 1750.0 | amb_lab (bed, integrated) | the lab: room tone, a slow clock | -35 | -35.0 | -49.8 | +0.00 |
| 76 | 58.467 | 1754.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.8 | +0.00 |
| 77 | 60.867 | 1826.0 | slide | partly deaf | -21 | -27.0 | -41.8 | +0.00 |
| 78 | 63.033 | 1891.0 | pop | the lamb bubble | -20 | -26.0 | -40.8 | +0.00 |
| 79 | 65.667 | 1970.0 | chime | less clearly than the machine did | -20 | -26.0 | -40.8 | +0.00 |
