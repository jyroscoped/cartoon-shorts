# sledge - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/sledge/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,192,000 samples = 66.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.7 LU, max momentary -9.7 LUFS, max short-term -13.5 LUFS
- Stems: voice -14.8 LUFS, music -25.4 LUFS, sfx -39.1 LUFS (voice gain +6.26 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.07 dB, active (>0.1 dB) on 17.29 % of samples, >0.5 dB on 7.11 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.2 LUFS
  Loudness range:
    LRA:         1.7 LU
    Threshold: -35.1 LUFS
    LRA low:   -16.0 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-4.97 | -14.4 | -24.9 | -38.9 | -24.7 | 10.3 | 8.7 | 2.6 |
| haul (2-3) | 4.97-13.23 | -14.9 | -24.8 | -40.8 | -24.7 | 9.8 | 9.2 | 4.6 |
| plough (4) | 13.23-20.20 | -14.6 | -25.1 | -37.5 | -24.8 | 10.2 | 9.8 | 7.0 |
| water man (5) | 20.20-24.27 | -14.5 | -25.0 | -37.4 | -24.8 | 10.3 | 10.1 | 3.7 |
| tomb (6) | 24.27-28.30 | -14.2 | -25.7 | -41.3 | -25.7 | 11.5 | 13.1 | 7.4 |
| lab (7-8) | 28.30-35.80 | -14.9 | -27.0 | -39.9 | -26.8 | 11.9 | 12.4 | 7.8 |
| luckily (9) | 35.80-38.80 | -15.2 | -25.5 | -40.8 | -25.4 | 10.2 | 11.1 | 3.9 |
| unluckily (10) | 38.80-41.60 | -15.5 | -26.2 | -41.9 | -28.9 | 13.4 | 26.0 | 8.5 |
| tricky (11) | 41.60-43.57 | -13.3 | -24.3 | -39.3 | -24.2 | 10.9 | 9.1 | 5.5 |
| bridges+castles (12-13) | 43.57-51.77 | -15.0 | -27.0 | -39.5 | -26.7 | 11.8 | 11.0 | 7.6 |
| slide+half (14-15) | 51.77-58.43 | -14.7 | -24.7 | -41.0 | -24.6 | 9.9 | 9.9 | 4.6 |
| finale (16) | 58.43-66.50 | -14.7 | -24.7 | -39.2 | -24.6 | 9.9 | 9.9 | 4.2 |

## Music map (original desert tune, D phrygian dominant, 100 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, haul -10.0, waterman -10.5, tomb -11.5, lab -11.5, unluckily -10.5, tricky -11.0, science -12.0, slide -10.0, finale -10.0. Applied section gains (dB): hook -9.8, haul -11.6, waterman -10.9, tomb -8.7, lab -12.0, unluckily -7.1, tricky -4.7, science -11.8, slide -11.7, finale -11.5.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.06 | 2 | hook: a plucked D phrygian ripple over D and Eb pads, glock on 'smartest', drum on 'priest', a snare roll into the flash |
| 5.02 | 150 | haul: the tune on flute over a plodding tuba/drum two-step; heavier pulse and low plucks from 'drag', glock on 'snow', drum on 'harder', cymbal on 'grows' |
| 20.25 | 608 | waterman: the tune's second half on plucks and low vibes, a glock cascade on 'pouring' |
| 24.37 | 731 | tomb: a hushed Eb/Gm pad and three vibes notes, cut to silence for 'a bit of a ceremony' |
| 28.40 | 852 | lab: the tune on vibes over a pluck pulse, drum on 'ploughs', glock on 'glides'; bright plucks on 'luckily', glock on 'half' |
| 38.80 | 1164 | unluckily: one sagging brass chord on 'unluckily', then silence for the deadpan |
| 41.65 | 1250 | tricky: a nervous low D/Eb pluck pulse under a thin Eb pad |
| 43.67 | 1310 | science: the tune on vibes over a soft pulse and pads, glock on 'cling' and 'holds'; a sagging chord on 'slumps' |
| 51.82 | 1554 | slide: the tune broad on flute over plucks and pads, glock on 'slides', timpani and cymbal on 'half' |
| 58.53 | 1756 | finale: the tune warm on flute with low plucks over wide pads, a two-note button with pad, drum and glock on 'years' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_haul (bed, integrated) | the haul across the desert (hook) | -29 | -29.0 | -43.8 | +0.00 |
| 2 | 0.333 | 10.0 | pour | the water man pours | -20 | -26.0 | -40.8 | +0.00 |
| 3 | 1.567 | 47.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 4 | 1.600 | 48.0 | chime | the halo appears: chime | -14 | -20.0 | -34.8 | +0.00 |
| 5 | 4.333 | 130.0 | slide | mistaken for a priest: a deflating whistle | -18 | -24.0 | -38.8 | +0.00 |
| 6 | 4.833 | 145.0 | amb_haul (bed, integrated) | the haul: wind, scraping runners, crew (shots 2-5) | -29 | -29.0 | -43.8 | +0.00 |
| 7 | 4.967 | 149.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 8 | 8.300 | 249.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 9 | 9.833 | 295.0 | creak | the sledge creaks under the statue | -18 | -24.0 | -38.8 | +0.00 |
| 10 | 11.967 | 359.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 11 | 12.300 | 369.0 | heave | the crew heaves | -19 | -25.0 | -39.8 | +0.00 |
| 12 | 13.233 | 397.0 | scrape | the runners grind into dry sand | -15 | -21.0 | -35.8 | +0.00 |
| 13 | 15.533 | 466.0 | pile | sand piles up at the tips | -19 | -25.0 | -39.8 | +0.00 |
| 14 | 17.333 | 520.0 | shovel | the shovel inset | -15 | -21.0 | -35.8 | +0.00 |
| 15 | 17.833 | 535.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 16 | 18.367 | 551.0 | heave | they pull harder | -16 | -22.0 | -36.8 | +0.00 |
| 17 | 19.167 | 575.0 | pile | the heap grows | -17 | -23.0 | -37.8 | +0.00 |
| 18 | 19.167 | 575.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 19 | 21.467 | 644.0 | pop | he steps up | -18 | -24.0 | -38.8 | +0.00 |
| 20 | 22.500 | 675.0 | pour | the jug pours | -14 | -20.0 | -34.8 | +0.00 |
| 21 | 22.600 | 678.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 22 | 23.200 | 696.0 | splash | water hits the sand | -17 | -23.0 | -37.8 | +0.00 |
| 23 | 24.133 | 724.0 | amb_tomb (bed, integrated) | the tomb chamber (shot 6) | -33 | -33.0 | -47.8 | +0.00 |
| 24 | 24.267 | 728.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.8 | +0.00 |
| 25 | 25.233 | 757.0 | babble | the experts murmur | -23 | -29.0 | -43.8 | +0.00 |
| 26 | 26.633 | 799.0 | chime | ritual blessing: a solemn chime | -17 | -23.0 | -37.8 | +0.00 |
| 27 | 26.633 | 799.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 28 | 28.167 | 845.0 | amb_lab (bed, integrated) | the physics lab (shots 7-8) | -33 | -33.0 | -47.8 | +0.00 |
| 29 | 28.300 | 849.0 | whoosh_xfade | crossfade into shot 7 | -18 | -24.0 | -38.8 | +0.00 |
| 30 | 29.900 | 897.0 | click | the tiny sledges are set down | -18 | -24.0 | -38.8 | +0.00 |
| 31 | 30.967 | 929.0 | string | the string pulls the mini sledge | -18 | -24.0 | -38.8 | +0.00 |
| 32 | 30.967 | 929.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 33 | 33.467 | 1004.0 | pile | dry sand ploughs up | -18 | -24.0 | -38.8 | +0.00 |
| 34 | 33.933 | 1018.0 | thud | it sticks | -15 | -21.0 | -35.8 | +0.00 |
| 35 | 34.467 | 1034.0 | drip | the damp tray | -18 | -24.0 | -38.8 | +0.00 |
| 36 | 34.467 | 1034.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 37 | 35.100 | 1053.0 | zip | it glides | -16 | -22.0 | -36.8 | +0.00 |
| 38 | 35.667 | 1070.0 | amb_card (bed, integrated) | the half card (shot 9) | -36 | -36.0 | -50.8 | +0.00 |
| 39 | 35.800 | 1074.0 | ding | luckily: ding | -14 | -20.0 | -34.8 | +0.00 |
| 40 | 35.800 | 1074.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.8 | +0.00 |
| 41 | 35.867 | 1076.0 | pop | the half card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 42 | 38.300 | 1149.0 | shrink | the force halves | -18 | -24.0 | -38.8 | +0.00 |
| 43 | 38.667 | 1160.0 | amb_lab (bed, integrated) | the lab, soaked tray (shot 10) | -33 | -33.0 | -47.8 | +0.00 |
| 44 | 38.800 | 1164.0 | squelch | unluckily: a soggy squelch | -16 | -22.0 | -36.8 | +0.00 |
| 45 | 38.800 | 1164.0 | whoosh_xfade | crossfade into shot 10 | -18 | -24.0 | -38.8 | +0.00 |
| 46 | 40.167 | 1205.0 | sink | the sledge sinks into mud | -17 | -23.0 | -37.8 | +0.00 |
| 47 | 41.467 | 1244.0 | amb_desert (bed, integrated) | the water man on the sledge (shot 11) | -30 | -30.0 | -44.8 | +0.00 |
| 48 | 41.600 | 1248.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.8 | +0.00 |
| 49 | 42.467 | 1274.0 | pour | a careful dribble | -19 | -25.0 | -39.8 | +0.00 |
| 50 | 42.900 | 1287.0 | gulp | nervous gulp | -19 | -25.0 | -39.8 | +0.00 |
| 51 | 43.433 | 1303.0 | amb_lab (bed, integrated) | bridge card and sandcastles (shots 12-13) | -34 | -34.0 | -48.8 | +0.00 |
| 52 | 43.567 | 1307.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.8 | +0.00 |
| 53 | 43.633 | 1309.0 | pop | the bridge card | -17 | -23.0 | -37.8 | +0.00 |
| 54 | 45.000 | 1350.0 | swell | water bridges form | -17 | -23.0 | -37.8 | +0.00 |
| 55 | 46.667 | 1400.0 | squelch | grains cling | -19 | -25.0 | -39.8 | +0.00 |
| 56 | 47.600 | 1428.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.8 | +0.00 |
| 57 | 48.567 | 1457.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 58 | 49.033 | 1471.0 | crumble | the dry castle pours away | -16 | -22.0 | -36.8 | +0.00 |
| 59 | 50.033 | 1501.0 | ting | the damp castle holds | -17 | -23.0 | -37.8 | +0.00 |
| 60 | 51.200 | 1536.0 | slump | the soaked castle slumps | -15 | -21.0 | -35.8 | +0.00 |
| 61 | 51.633 | 1549.0 | amb_haul (bed, integrated) | the sledge slides on damp sand (shots 14-15) | -29 | -29.0 | -43.8 | +0.00 |
| 62 | 51.767 | 1553.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.8 | +0.00 |
| 63 | 53.900 | 1617.0 | glide | the sledge slides over damp sand | -17 | -23.0 | -37.8 | +0.00 |
| 64 | 57.133 | 1714.0 | sit | half the crew sit down | -15 | -21.0 | -35.8 | +0.00 |
| 65 | 57.333 | 1720.0 | sigh | relieved sighs | -20 | -26.0 | -40.8 | +0.00 |
| 66 | 58.300 | 1749.0 | amb_golden (bed, integrated) | golden evening in the desert (shot 16) | -30 | -30.0 | -44.8 | +0.00 |
| 67 | 58.433 | 1753.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.8 | +0.00 |
| 68 | 59.033 | 1771.0 | pour | the jug again | -18 | -24.0 | -38.8 | +0.00 |
| 69 | 60.833 | 1825.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 70 | 61.300 | 1839.0 | chime | doing the work: chime | -15 | -21.0 | -35.8 | +0.00 |
| 71 | 62.600 | 1878.0 | whoosh | the crane up | -19 | -25.0 | -39.8 | +0.00 |
| 72 | 62.600 | 1878.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 73 | 63.967 | 1919.0 | sparkle | four thousand years: sparkle | -14 | -20.0 | -34.8 | +0.00 |
