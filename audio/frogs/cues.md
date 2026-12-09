# frogs - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/frogs/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,272,000 samples = 68.167 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.2 LUFS, max short-term -13.5 LUFS
- Stems: voice -14.4 LUFS, music -25.2 LUFS, sfx -40.5 LUFS (voice gain +6.30 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.09 dB, active (>0.1 dB) on 19.58 % of samples, >0.5 dB on 9.65 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.27 | -14.7 | -24.7 | -38.0 | -24.5 | 9.8 | 9.5 | 5.3 |
| galvani (2-5) | 3.27-20.27 | -14.4 | -24.9 | -40.8 | -24.8 | 10.4 | 9.5 | 5.9 |
| volta (6-8) | 20.27-29.00 | -14.5 | -25.5 | -42.5 | -25.4 | 10.9 | 10.9 | 6.2 |
| cards (9-11) | 29.00-40.73 | -14.5 | -26.5 | -42.1 | -26.4 | 11.9 | 11.9 | 6.3 |
| pile (12-13) | 40.73-50.77 | -14.6 | -25.1 | -39.2 | -24.9 | 10.3 | 10.7 | 5.3 |
| news (14-16) | 50.77-62.17 | -14.2 | -25.2 | -42.4 | -25.2 | 10.9 | 11.0 | 5.0 |
| ending (17) | 62.17-68.17 | -13.7 | -23.7 | -42.3 | -23.7 | 10.0 | 12.1 | 6.0 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, galvani -10.5, volta -11.0, cards -12.0, pile -10.5, news -11.0, ending -10.0. Applied section gains (dB): hook -10.3, galvani -10.6, volta -8.8, cards -10.2, pile -9.4, news -9.0, ending -11.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a low pad and a creeping climb under the pile, glock sparks, a stab and cymbal on 'legs', a roll into the flash |
| 3.32 | 100 | galvani: the tune on musicbox over a light oom-pah, a climb to the iron, a stab on 'kicked', a sagging horn on 'nothing', the tune on fife for 'thrilled' |
| 20.32 | 610 | volta: vibes as he reads, plucks and glock on 'luckily ... kicked too', a falling stab on 'unluckily', soft pads |
| 29.08 | 872 | cards: soft pads and plucks, glock on 'current', 'wiggles', 'wiggled' |
| 40.78 | 1224 | pile: plucks, a climb rising disc by disc, a stab and cymbal on 'pushed', the tune on horn over the band |
| 50.82 | 1524 | news: plucks as the letter flies, a stab and glock on 'arrived', musicbox, a stab on 'Galvanism', soft pads for the nerves |
| 62.22 | 1866 | ending: the tune home on horn and fife, glock on 'electric', a deflating bend on 'power anything', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.4 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_lab (bed, integrated) | Volta's laboratory: room tone, a clock | -34 | -34.0 | -48.4 | +0.00 |
| 2 | 0.433 | 13.0 | spark | the pile sparks | -15 | -21.0 | -35.4 | +0.00 |
| 3 | 1.300 | 39.0 | spark | another spark | -18 | -24.0 | -38.4 | +0.00 |
| 4 | 2.233 | 67.0 | pop | a frog leg pops up | -19 | -25.0 | -39.4 | +0.00 |
| 5 | 2.567 | 77.0 | twitch | it kicks | -15 | -21.0 | -35.4 | +0.00 |
| 6 | 2.767 | 83.0 | croak | a frog croaks | -20 | -26.0 | -40.4 | +0.00 |
| 7 | 3.133 | 94.0 | amb_city (bed, integrated) | Bologna from the roof: breeze, swallows, far bells | -31 | -31.0 | -45.4 | +0.00 |
| 8 | 3.133 | 94.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 9 | 3.267 | 98.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.4 | +0.00 |
| 10 | 3.333 | 100.0 | bell | a church bell over Bologna | -23 | -29.0 | -43.4 | +0.00 |
| 11 | 6.133 | 184.0 | pop | a thought pops | -21 | -27.0 | -41.4 | +0.00 |
| 12 | 7.000 | 210.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 13 | 7.533 | 226.0 | hang | a leg hung on its hook | -22 | -28.0 | -42.4 | +0.00 |
| 14 | 7.833 | 235.0 | hang | a leg hung on its hook | -22 | -28.0 | -42.4 | +0.00 |
| 15 | 8.667 | 260.0 | hang | a leg hung on its hook | -22 | -28.0 | -42.4 | +0.00 |
| 16 | 11.100 | 333.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 17 | 11.500 | 345.0 | tink | the brass hook touches the iron | -16 | -22.0 | -36.4 | +0.00 |
| 18 | 12.267 | 368.0 | spark | a tiny spark at the hook | -19 | -25.0 | -39.4 | +0.00 |
| 19 | 12.267 | 368.0 | twitch | the leg kicks | -13 | -19.0 | -33.4 | +0.00 |
| 20 | 12.700 | 381.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.4 | +0.00 |
| 21 | 12.833 | 385.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.4 | +0.00 |
| 22 | 12.900 | 387.0 | pop | card 4 | -19 | -25.0 | -39.4 | +0.00 |
| 23 | 13.767 | 413.0 | boing | nothing happens | -21 | -27.0 | -41.4 | +0.00 |
| 24 | 14.200 | 426.0 | amb_study (bed, integrated) | Galvani's study: room tone, a clock | -35 | -35.0 | -49.4 | +0.00 |
| 25 | 14.333 | 430.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.4 | +0.00 |
| 26 | 14.867 | 446.0 | chime | Galvani is thrilled | -21 | -27.0 | -41.4 | +0.00 |
| 27 | 17.067 | 512.0 | spark | its own electricity | -18 | -24.0 | -38.4 | +0.00 |
| 28 | 17.833 | 535.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 29 | 18.933 | 568.0 | pop | a battery with legs | -20 | -26.0 | -40.4 | +0.00 |
| 30 | 19.633 | 589.0 | croak | the battery croaks | -21 | -27.0 | -41.4 | +0.00 |
| 31 | 20.133 | 604.0 | amb_lab (bed, integrated) | Volta's laboratory: room tone, a clock | -34 | -34.0 | -48.4 | +0.00 |
| 32 | 20.267 | 608.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.4 | +0.00 |
| 33 | 22.200 | 666.0 | rustle | Volta turns the paper | -23 | -29.0 | -43.4 | +0.00 |
| 34 | 23.133 | 694.0 | hang | he hangs his own frog leg | -21 | -27.0 | -41.4 | +0.00 |
| 35 | 23.800 | 714.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 36 | 24.833 | 745.0 | twitch | Volta's leg kicks too | -14 | -20.0 | -34.4 | +0.00 |
| 37 | 25.367 | 761.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 38 | 28.067 | 842.0 | slide | nothing to do with it | -21 | -27.0 | -41.4 | +0.00 |
| 39 | 28.867 | 866.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.4 | +0.00 |
| 40 | 29.000 | 870.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.4 | +0.00 |
| 41 | 29.067 | 872.0 | pop | card 9 | -19 | -25.0 | -39.4 | +0.00 |
| 42 | 29.833 | 895.0 | clank | two metal strips | -21 | -27.0 | -41.4 | +0.00 |
| 43 | 30.567 | 917.0 | drip | something wet | -19 | -25.0 | -39.4 | +0.00 |
| 44 | 31.233 | 937.0 | spark | a current runs | -19 | -25.0 | -39.4 | +0.00 |
| 45 | 32.233 | 967.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.4 | +0.00 |
| 46 | 32.300 | 969.0 | pop | card 10 | -19 | -25.0 | -39.4 | +0.00 |
| 47 | 34.933 | 1048.0 | trickle | the water flows | -22 | -28.0 | -42.4 | +0.00 |
| 48 | 36.400 | 1092.0 | boing | the wheel wiggles | -22 | -28.0 | -42.4 | +0.00 |
| 49 | 37.000 | 1110.0 | trickle | the brass and iron tanks flow | -23 | -29.0 | -43.4 | +0.00 |
| 50 | 37.000 | 1110.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.4 | +0.00 |
| 51 | 37.067 | 1112.0 | pop | card 11 | -19 | -25.0 | -39.4 | +0.00 |
| 52 | 40.200 | 1206.0 | twitch | the leg in the pipe wiggles | -17 | -23.0 | -37.4 | +0.00 |
| 53 | 40.600 | 1218.0 | amb_lab (bed, integrated) | Volta's laboratory: room tone, a clock | -34 | -34.0 | -48.4 | +0.00 |
| 54 | 40.733 | 1222.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.4 | +0.00 |
| 55 | 41.833 | 1255.0 | swish | the frog stand pushed away | -20 | -26.0 | -40.4 | +0.00 |
| 56 | 42.267 | 1268.0 | croak | an offended croak | -22 | -28.0 | -42.4 | +0.00 |
| 57 | 42.867 | 1286.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 58 | 43.570 | 1307.1 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 59 | 43.841 | 1315.2 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 60 | 44.111 | 1323.3 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 61 | 44.381 | 1331.4 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 62 | 44.652 | 1339.6 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 63 | 44.922 | 1347.7 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 64 | 45.193 | 1355.8 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 65 | 45.463 | 1363.9 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 66 | 45.733 | 1372.0 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 67 | 46.004 | 1380.1 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 68 | 46.274 | 1388.2 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 69 | 46.467 | 1394.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.4 | +0.00 |
| 70 | 46.544 | 1396.3 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 71 | 46.815 | 1404.4 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 72 | 47.085 | 1412.6 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 73 | 47.356 | 1420.7 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 74 | 47.626 | 1428.8 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 75 | 47.896 | 1436.9 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 76 | 48.167 | 1445.0 | disc | a cell lands on the pile | -21 | -27.0 | -41.4 | +0.00 |
| 77 | 48.467 | 1454.0 | spark | the pile sparks: a steady current | -14 | -20.0 | -34.4 | +0.00 |
| 78 | 49.667 | 1490.0 | chime | all by itself | -20 | -26.0 | -40.4 | +0.00 |
| 79 | 50.633 | 1519.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.4 | +0.00 |
| 80 | 50.767 | 1523.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.4 | +0.00 |
| 81 | 50.833 | 1525.0 | pop | card 14 | -19 | -25.0 | -39.4 | +0.00 |
| 82 | 51.600 | 1548.0 | swish | the letter flies | -20 | -26.0 | -40.4 | +0.00 |
| 83 | 52.833 | 1585.0 | knock | it lands | -20 | -26.0 | -40.4 | +0.00 |
| 84 | 54.000 | 1620.0 | chime | the battery had arrived | -18 | -24.0 | -38.4 | +0.00 |
| 85 | 54.633 | 1639.0 | amb_study (bed, integrated) | Galvani's study: room tone, a clock | -35 | -35.0 | -49.4 | +0.00 |
| 86 | 54.767 | 1643.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.4 | +0.00 |
| 87 | 56.867 | 1706.0 | ding | his own name | -19 | -25.0 | -39.4 | +0.00 |
| 88 | 58.033 | 1741.0 | spark | after his rival | -21 | -27.0 | -41.4 | +0.00 |
| 89 | 58.467 | 1754.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.4 | +0.00 |
| 90 | 58.600 | 1758.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.4 | +0.00 |
| 91 | 58.667 | 1760.0 | pop | card 16 | -19 | -25.0 | -39.4 | +0.00 |
| 92 | 59.500 | 1785.0 | spark | nerves | -21 | -27.0 | -41.4 | +0.00 |
| 93 | 61.633 | 1849.0 | spark | tiny electrical signals | -19 | -25.0 | -39.4 | +0.00 |
| 94 | 62.033 | 1861.0 | amb_evening (bed, integrated) | the terrace at sunset: breeze, swallows, crickets | -32 | -32.0 | -46.4 | +0.00 |
| 95 | 62.167 | 1865.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.4 | +0.00 |
| 96 | 62.833 | 1885.0 | croak | a frog croaks on the railing | -21 | -27.0 | -41.4 | +0.00 |
| 97 | 64.033 | 1921.0 | spark | the frog was electric | -20 | -26.0 | -40.4 | +0.00 |
| 98 | 65.400 | 1962.0 | fizz | the bulb flickers | -21 | -27.0 | -41.4 | +0.00 |
| 99 | 65.967 | 1979.0 | slide | and goes out | -20 | -26.0 | -40.4 | +0.00 |
| 100 | 66.767 | 2003.0 | croak | a last smug croak | -20 | -26.0 | -40.4 | +0.00 |
