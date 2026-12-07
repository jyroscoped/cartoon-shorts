# hovercraft - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/hovercraft/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,072,000 samples = 64.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.0 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -39.3 LUFS (voice gain +6.10 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.87 dB, active (>0.1 dB) on 19.74 % of samples, >0.5 dB on 9.29 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.5 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.73 | -14.4 | -24.9 | -40.0 | -24.8 | 10.4 | 10.3 | 5.3 |
| river (2-4) | 3.73-12.00 | -14.4 | -24.9 | -40.2 | -24.8 | 10.4 | 10.3 | 5.0 |
| kitchen (5-7) | 12.00-18.33 | -14.6 | -25.6 | -39.2 | -25.4 | 10.9 | 10.1 | 6.9 |
| model (8) | 18.33-22.13 | -14.1 | -26.7 | -41.3 | -26.5 | 12.5 | 11.2 | 7.2 |
| forces (9) | 22.13-26.67 | -14.6 | -24.1 | -40.9 | -24.0 | 9.4 | 7.9 | 5.2 |
| secret (10-12) | 26.67-32.00 | -14.4 | -24.3 | -39.1 | -24.3 | 9.9 | 9.5 | 5.8 |
| cards (13-17) | 32.00-47.27 | -14.9 | -26.3 | -40.7 | -26.2 | 11.2 | 10.9 | 6.4 |
| built (18) | 47.27-50.67 | -14.5 | -24.5 | -39.4 | -24.4 | 9.9 | 9.5 | 5.8 |
| crossing (19-20) | 50.67-57.60 | -14.9 | -24.5 | -37.4 | -24.3 | 9.4 | 8.5 | 4.1 |
| bleriot (21) | 57.60-60.20 | -15.2 | -26.7 | -42.1 | -26.5 | 11.3 | 10.6 | 7.7 |
| ending (22) | 60.20-64.00 | -14.8 | -23.8 | -39.5 | -23.7 | 8.9 | 10.1 | 6.1 |

## Music map (original tune, D major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, river -10.5, kitchen -11.0, ministry -10.5, explain -12.0, built -10.0, crossing -10.0, finale -10.0. Applied section gains (dB): hook -12.0, river -10.7, kitchen -10.2, ministry -7.3, explain -12.0, built -8.2, crossing -12.0, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: slow rowing plucks over a pad, the climbing tune on horn, a sagging stab on 'wrong', a roll into the flash |
| 3.78 | 114 | river: a light oom-pah with the tune on fife, a falling tuba pair on 'barely'; minor pads and a horn note sliding flat on 'drags'; musicbox as he wonders, glock on 'floated' |
| 12.05 | 362 | kitchen: tiptoe plucks, glock on 'cat', a rising vibes run as he blows, timpani and a stab on 'sinks', glock on 'but' |
| 18.38 | 552 | ministry: soft horn for the model, a three-note fanfare for the Navy, a fife flourish for the Air Force, a yawning tuba for the Army, drum and stab on 'secret', musicbox and glock on 'safe', a sagging stab on 'locked' |
| 32.10 | 963 | explain: the tune slow on vibes over soft pads and a quarter-note pluck under the cards, glock on 'wall', 'lifts' and 'puck' |
| 47.32 | 1420 | built: musicbox in the office, glock on 'lifted'; the tune full on horn over a driving oom-pah from 'full', a stab on 'built' |
| 50.72 | 1521 | crossing: the tune full on horn over a driving oom-pah, fife from 'July', glock and cymbal on 'Dover'; vibes for Bleriot |
| 60.30 | 1809 | finale: bars 5-8 on horn and fife over a light oom-pah at golden hour; a stab and cymbal on 'sea', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_river (bed, integrated) | the Norfolk river (shots 1-4) | -29 | -29.0 | -43.8 | +0.00 |
| 2 | 0.200 | 6.0 | oar | an oar stroke | -22 | -28.0 | -42.8 | +0.00 |
| 3 | 1.467 | 44.0 | oar | an oar stroke | -22 | -28.0 | -42.8 | +0.00 |
| 4 | 2.733 | 82.0 | oar | an oar stroke | -22 | -28.0 | -42.8 | +0.00 |
| 5 | 3.033 | 91.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 6 | 3.300 | 99.0 | slide | all wrong: a deflating whistle | -19 | -25.0 | -39.8 | +0.00 |
| 7 | 3.733 | 112.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 8 | 5.867 | 176.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 9 | 5.933 | 178.0 | coin | two coins in an empty tin | -17 | -23.0 | -37.8 | +0.00 |
| 10 | 6.867 | 206.0 | oar | an oar stroke | -20 | -26.0 | -40.8 | +0.00 |
| 11 | 8.000 | 240.0 | oar | an oar stroke | -20 | -26.0 | -40.8 | +0.00 |
| 12 | 8.167 | 245.0 | drag | water dragging on the hull | -19 | -25.0 | -39.8 | +0.00 |
| 13 | 10.800 | 324.0 | swell | floated: a rising swell | -20 | -26.0 | -40.8 | +0.00 |
| 14 | 11.133 | 334.0 | sparkle | the idea: a sparkle | -19 | -25.0 | -39.8 | +0.00 |
| 15 | 11.867 | 356.0 | amb_kitchen (bed, integrated) | the kitchen (shots 5-8) | -33 | -33.0 | -47.8 | +0.00 |
| 16 | 12.000 | 360.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.8 | +0.00 |
| 17 | 13.100 | 393.0 | tin | the cat food tin clanks | -18 | -24.0 | -38.8 | +0.00 |
| 18 | 14.267 | 428.0 | tin | into the coffee tin | -18 | -24.0 | -38.8 | +0.00 |
| 19 | 14.733 | 442.0 | blow | air blown through the tins | -17 | -23.0 | -37.8 | +0.00 |
| 20 | 17.033 | 511.0 | sinks | the pan sinks: a thump and the scale's bell | -15 | -21.0 | -35.8 | +0.00 |
| 21 | 17.700 | 531.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 22 | 17.767 | 533.0 | sparkle | nothing but air | -18 | -24.0 | -38.8 | +0.00 |
| 23 | 18.333 | 550.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.8 | +0.00 |
| 24 | 19.167 | 575.0 | whir | the model's tiny fan | -22 | -28.0 | -42.8 | +0.00 |
| 25 | 20.133 | 604.0 | stamp | patent: a small stamp | -18 | -24.0 | -38.8 | +0.00 |
| 26 | 20.800 | 624.0 | amb_office (bed, integrated) | the ministry office (shots 8-12) | -31 | -31.0 | -45.8 | +0.00 |
| 27 | 20.800 | 624.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 28 | 22.933 | 688.0 | swish | a plane | -19 | -25.0 | -39.8 | +0.00 |
| 29 | 23.767 | 713.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 30 | 24.567 | 737.0 | splash | a boat | -20 | -26.0 | -40.8 | +0.00 |
| 31 | 25.133 | 754.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 32 | 25.867 | 776.0 | slide | not interested: a long low slide | -20 | -26.0 | -40.8 | +0.00 |
| 33 | 27.433 | 823.0 | stamp | SECRET: a heavy stamp | -12 | -18.0 | -32.8 | +0.00 |
| 34 | 29.400 | 882.0 | lock | the padlock clicks shut | -17 | -23.0 | -37.8 | +0.00 |
| 35 | 29.633 | 889.0 | sparkle | perfectly safe | -19 | -25.0 | -39.8 | +0.00 |
| 36 | 31.133 | 934.0 | slam | the drawer slams | -14 | -20.0 | -34.8 | +0.00 |
| 37 | 31.867 | 956.0 | amb_card (bed, integrated) | the explainer cards (shots 13-17) | -37 | -37.0 | -51.8 | +0.00 |
| 38 | 32.000 | 960.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.8 | +0.00 |
| 39 | 32.067 | 962.0 | pop | card 13 | -17 | -23.0 | -37.8 | +0.00 |
| 40 | 33.967 | 1019.0 | escape | air escaping round the sides | -20 | -26.0 | -40.8 | +0.00 |
| 41 | 35.200 | 1056.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.8 | +0.00 |
| 42 | 35.267 | 1058.0 | pop | card 14 | -17 | -23.0 | -37.8 | +0.00 |
| 43 | 35.767 | 1073.0 | ring | air through the ring | -20 | -26.0 | -40.8 | +0.00 |
| 44 | 37.600 | 1128.0 | swish | a wall of air | -18 | -24.0 | -38.8 | +0.00 |
| 45 | 38.600 | 1158.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.8 | +0.00 |
| 46 | 38.667 | 1160.0 | pop | card 15 | -17 | -23.0 | -37.8 | +0.00 |
| 47 | 39.600 | 1188.0 | swell | the trapped air pushes up | -20 | -26.0 | -40.8 | +0.00 |
| 48 | 41.133 | 1234.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.8 | +0.00 |
| 49 | 41.200 | 1236.0 | pop | card 16 | -17 | -23.0 | -37.8 | +0.00 |
| 50 | 42.367 | 1271.0 | swell | lifts a heavy load | -19 | -25.0 | -39.8 | +0.00 |
| 51 | 44.367 | 1331.0 | glide | an air hockey puck glides | -19 | -25.0 | -39.8 | +0.00 |
| 52 | 44.933 | 1348.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.8 | +0.00 |
| 53 | 45.000 | 1350.0 | pop | card 17 | -17 | -23.0 | -37.8 | +0.00 |
| 54 | 47.133 | 1414.0 | amb_office (bed, integrated) | the office in 1958 (shot 18) | -31 | -31.0 | -45.8 | +0.00 |
| 55 | 47.267 | 1418.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.8 | +0.00 |
| 56 | 48.600 | 1458.0 | drawer | the drawer slides open | -18 | -24.0 | -38.8 | +0.00 |
| 57 | 48.867 | 1466.0 | sparkle | the secret is lifted | -18 | -24.0 | -38.8 | +0.00 |
| 58 | 49.467 | 1484.0 | amb_river (bed, integrated) | the river (shots 18-19) | -30 | -30.0 | -44.8 | +0.00 |
| 59 | 49.467 | 1484.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 60 | 50.200 | 1506.0 | hammer | a hammer on the hull | -20 | -26.0 | -40.8 | +0.00 |
| 61 | 50.433 | 1513.0 | hammer | a hammer on the hull | -20 | -26.0 | -40.8 | +0.00 |
| 62 | 50.667 | 1520.0 | fan | the hovercraft roars past on the river | -18 | -24.0 | -38.8 | +0.00 |
| 63 | 50.667 | 1520.0 | hammer | a hammer on the hull | -20 | -26.0 | -40.8 | +0.00 |
| 64 | 52.867 | 1586.0 | amb_sea (bed, integrated) | the Channel (shot 20) | -28 | -28.0 | -42.8 | +0.00 |
| 65 | 53.000 | 1590.0 | fan | the hovercraft crossing the Channel | -19 | -25.0 | -39.8 | +0.00 |
| 66 | 53.000 | 1590.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.8 | +0.00 |
| 67 | 53.667 | 1610.0 | gull | a gull | -24 | -30.0 | -44.8 | +0.00 |
| 68 | 55.800 | 1674.0 | gull | a gull | -24 | -30.0 | -44.8 | +0.00 |
| 69 | 55.933 | 1678.0 | sparkle | Dover | -19 | -25.0 | -39.8 | +0.00 |
| 70 | 56.633 | 1699.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 71 | 57.067 | 1712.0 | gull | a gull | -24 | -30.0 | -44.8 | +0.00 |
| 72 | 57.467 | 1724.0 | amb_card (bed, integrated) | the Bleriot card (shot 21) | -37 | -37.0 | -51.8 | +0.00 |
| 73 | 57.600 | 1728.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.8 | +0.00 |
| 74 | 57.667 | 1730.0 | pop | the Bleriot card | -17 | -23.0 | -37.8 | +0.00 |
| 75 | 57.800 | 1734.0 | drone | Bleriot's engine buzzes across | -21 | -27.0 | -41.8 | +0.00 |
| 76 | 60.067 | 1802.0 | amb_sea (bed, integrated) | the beach under the cliffs (shot 22) | -29 | -29.0 | -43.8 | +0.00 |
| 77 | 60.200 | 1806.0 | fan | the craft comes in, far off then nearer | -25 | -31.0 | -45.8 | +0.00 |
| 78 | 60.200 | 1806.0 | whoosh_xfade | crossfade into shot 22 | -18 | -24.0 | -38.8 | +0.00 |
| 79 | 60.533 | 1816.0 | gull | a gull | -24 | -30.0 | -44.8 | +0.00 |
| 80 | 62.467 | 1874.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 81 | 62.533 | 1876.0 | sparkle | by sea | -18 | -24.0 | -38.8 | +0.00 |
