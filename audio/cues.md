# The Bridge That Fell for a Song - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,112,000 samples = 64.833 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.7 LU, max momentary -10.4 LUFS, max short-term -13.7 LUFS
- Stems: voice -15.0 LUFS, music -25.2 LUFS, sfx -29.0 LUFS (voice gain +5.95 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.2 dBTP): max gain reduction 6.07 dB, active (>0.1 dB) on 16.24 % of samples, >0.5 dB on 7.63 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.7 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.1 LUFS
  True peak:
    Peak:       -1.2 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-4.17 | -14.8 | -24.3 | -29.8 | -23.6 | 8.8 | 8.3 | 4.1 |
| king+guns (2-3) | 4.17-11.70 | -15.1 | -25.5 | -31.5 | -24.6 | 9.5 | 8.2 | 5.7 |
| test (4-6) | 11.70-21.57 | -15.0 | -24.4 | -29.2 | -23.4 | 8.5 | 9.2 | 1.5 |
| launch (7) | 21.57-25.20 | -15.5 | -25.0 | -23.6 | -21.7 | 6.2 | 6.7 | 1.7 |
| gusts (8-9) | 25.20-31.07 | -14.1 | -24.6 | -26.1 | -22.3 | 8.2 | 8.0 | 2.8 |
| sink (10) | 31.07-35.07 | -14.6 | -25.2 | -29.9 | -24.0 | 9.4 | 8.7 | 5.0 |
| king (11-12) | 35.07-38.87 | -15.0 | -26.5 | -37.3 | -26.4 | 11.4 | 11.1 | 6.8 |
| explain (13-14) | 38.87-46.77 | -14.8 | -26.6 | -32.3 | -25.9 | 11.1 | 10.5 | 6.4 |
| standing (15) | 46.77-48.00 | -13.4 | -23.4 | -35.1 | -24.1 | 10.7 | 8.3 | 7.2 |
| inquiry (16-17) | 48.00-56.00 | -15.0 | -26.0 | -31.8 | -25.4 | 10.4 | 11.4 | 4.3 |
| raise (18) | 56.00-60.50 | -15.3 | -25.1 | -29.9 | -24.3 | 9.0 | 9.9 | 4.8 |
| tourists (19) | 60.50-64.83 | -15.4 | -24.8 | -30.2 | -23.8 | 8.4 | 8.2 | 2.3 |

## Music map (original march, Bb major, 120 bpm: quarter note = footfall)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -9.5, build -10.0, test -10.0, fine -11.0, launch -9.5, gusts -10.5, sink -10.5, king -11.5, explain -12.0, standing -10.0, inquiry -11.0, finale -9.5. Applied section gains (dB): hook -9.7, build -8.2, test -11.5, fine -10.7, launch -11.2, gusts -9.0, sink -9.5, king -7.0, explain -12.4, standing -3.0, inquiry -6.9, finale -10.5, dropout -9.5, dropout2 -12.4.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. The hook's last two footfalls (3.5, 4.0) are also 3 dB lower in the SFX for '...walking across it.'

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: theme bars 1-2 tutti (fife, glock, tuba, after-beats, snare), cut by the flash; stab + timpani on it |
| 4.42 | 132 | build: theme 1-4 glock + light band (king), theme 5-8 fife + march band (guns, admiral) |
| 15.30 | 459 | test: drive snare + diminished after-beats, timpani on each roll, roll into a stab on 'tips over', dead stop |
| 21.67 | 650 | launch: tutti theme 1-4 with fife + glock, cymbals on the salute and the sails |
| 25.20 | 756 | gusts: uneasy tuba ostinato, wobbling vibes, snare rolls swelling into each gust, timpani on the water |
| 31.10 | 933 | sink: four falling tuba notes, the last one sliding down; a single vibes note on 'bottom'; then silence |
| 48.10 | 1443 | inquiry: sneaky tuba + pizzicato walk; heavenly pad + glock on 'Only God knows'; roll + fanfare stab on 'promoted' |
| 57.93 | 1738 | finale: theme 1-8 tutti from 'pulled it back up' to 'sail', button stab on 'sail' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -15.0 LUFS integrated). Column sounds also get the camera-distance low-pass and more valley reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_harbour (bed, integrated) | harbour day air: breeze, water lapping on the quay, sparrows, flags (shots 1-10) | -29 | -29.0 | -44.0 | +0.00 |
| 2 | 0.667 | 20.0 | hull_creak | proud ship under sail: timbers creak | -16 | -22.0 | -37.0 | +0.20 |
| 3 | 2.700 | 81.0 | timber_tear | the ship goes over: timbers tear | -6 | -12.0 | -27.0 | +0.00 |
| 4 | 2.700 | 81.0 | whoosh_cut | camera cut accent | -14 | -20.0 | -35.0 | +0.00 |
| 5 | 2.900 | 87.0 | splash | water crashes over the low side | -6 | -12.0 | -27.0 | +0.00 |
| 6 | 3.167 | 95.0 | bubbles | water rushing in, glugging | -12 | -18.0 | -33.0 | +0.00 |
| 7 | 4.167 | 125.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -29.0 | +0.00 |
| 8 | 4.667 | 140.0 | dock_hammer | carpenters hammering on the ship, far | -18 | -24.0 | -39.4 | -0.40 |
| 9 | 5.400 | 162.0 | dock_hammer | carpenters hammering on the ship, far | -18 | -24.0 | -39.4 | -0.40 |
| 10 | 5.600 | 168.0 | whoosh_cut | camera cut accent | -14 | -20.0 | -35.0 | +0.00 |
| 11 | 6.167 | 185.0 | dock_hammer | carpenters hammering on the ship, far | -18 | -24.0 | -39.4 | -0.40 |
| 12 | 6.600 | 198.0 | king_hm | the king's proud 'hm!' | -12 | -18.0 | -33.0 | +0.10 |
| 13 | 7.000 | 210.0 | dock_hammer | carpenters hammering on the ship, far | -18 | -24.0 | -39.4 | -0.40 |
| 14 | 7.600 | 228.0 | dock_hammer | carpenters hammering on the ship, far | -18 | -24.0 | -39.4 | -0.40 |
| 15 | 8.333 | 250.0 | lid_knock | gunport lids swing open | -12 | -18.0 | -33.0 | -0.50 |
| 16 | 8.400 | 252.0 | lid_knock | gunport lids swing open | -12 | -18.0 | -33.0 | -0.30 |
| 17 | 8.467 | 254.0 | lid_knock | gunport lids swing open | -12 | -18.0 | -33.0 | -0.10 |
| 18 | 8.533 | 256.0 | lid_knock | gunport lids swing open | -12 | -18.0 | -33.0 | +0.10 |
| 19 | 8.600 | 258.0 | lid_knock | gunport lids swing open | -12 | -18.0 | -33.0 | +0.30 |
| 20 | 8.667 | 260.0 | lid_knock | gunport lids swing open | -12 | -18.0 | -33.0 | +0.50 |
| 21 | 8.867 | 266.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | -0.60 |
| 22 | 9.033 | 271.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | -0.43 |
| 23 | 9.200 | 276.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | -0.26 |
| 24 | 9.367 | 281.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | -0.09 |
| 25 | 9.533 | 286.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | +0.08 |
| 26 | 9.700 | 291.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | +0.25 |
| 27 | 9.867 | 296.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | +0.42 |
| 28 | 10.033 | 301.0 | gun_roll | a bronze gun trundles out on its carriage | -11 | -17.0 | -32.0 | +0.59 |
| 29 | 10.600 | 318.0 | hull_creak | tall hull creaks | -14 | -20.0 | -35.0 | +0.00 |
| 30 | 13.133 | 394.0 | whoosh_cut | camera cut accent | -14 | -20.0 | -35.0 | +0.00 |
| 31 | 13.300 | 399.0 | whistle | admiral's whistle: run! | -9 | -15.0 | -30.0 | +0.00 |
| 32 | 13.900 | 417.0 | stampede | thirty sailors thunder across the deck | -10 | -16.0 | -31.0 | +0.00 |
| 33 | 14.500 | 435.0 | roll_creak | the hull groans at the end of each roll | -11 | -16.6 | -31.6 | +0.40 |
| 34 | 14.500 | 435.0 | stampede | thirty sailors thunder across the deck | -10 | -16.0 | -31.0 | +0.00 |
| 35 | 15.100 | 453.0 | stampede | thirty sailors thunder across the deck | -10 | -16.0 | -31.0 | +0.00 |
| 36 | 15.700 | 471.0 | roll_creak | the hull groans at the end of each roll | -10 | -16.1 | -31.1 | -0.40 |
| 37 | 15.700 | 471.0 | stampede | thirty sailors thunder across the deck | -10 | -16.0 | -31.0 | +0.00 |
| 38 | 16.300 | 489.0 | stampede | thirty sailors thunder across the deck | -10 | -16.0 | -31.0 | +0.00 |
| 39 | 16.900 | 507.0 | roll_creak | the hull groans at the end of each roll | -10 | -15.6 | -30.6 | +0.40 |
| 40 | 16.900 | 507.0 | stampede | thirty sailors thunder across the deck | -10 | -16.0 | -31.0 | +0.00 |
| 41 | 17.500 | 525.0 | stampede | thirty sailors thunder across the deck | -10 | -16.0 | -31.0 | +0.00 |
| 42 | 17.733 | 532.0 | whistle | STOP! three blasts | -6 | -12.0 | -27.0 | +0.00 |
| 43 | 18.100 | 543.0 | roll_creak | the hull groans at the end of each roll | -9 | -15.2 | -30.2 | -0.40 |
| 44 | 18.533 | 556.0 | whoa | sailors 'whoa!' as she tips | -8 | -14.0 | -29.0 | +0.00 |
| 45 | 19.300 | 579.0 | roll_creak | the hull groans at the end of each roll | -9 | -14.7 | -29.7 | +0.40 |
| 46 | 21.033 | 631.0 | phew | everyone's relieved 'heh' | -12 | -18.0 | -33.0 | +0.00 |
| 47 | 22.000 | 660.0 | murmur | crowd chatter on the quay | -14 | -20.0 | -35.2 | +0.00 |
| 48 | 22.200 | 666.0 | cheer | the crowd cheers the launch | -6 | -12.0 | -27.0 | +0.00 |
| 49 | 23.533 | 706.0 | cannon | salute: a cannon booms | -3 | -9.0 | -24.0 | +0.40 |
| 50 | 23.633 | 709.0 | cannon | salute: a cannon booms | -4 | -9.5 | -24.5 | +0.25 |
| 51 | 23.733 | 712.0 | cannon | salute: a cannon booms | -4 | -10.0 | -25.0 | +0.10 |
| 52 | 23.833 | 715.0 | cannon | salute: a cannon booms | -4 | -10.5 | -25.5 | -0.05 |
| 53 | 23.933 | 718.0 | cannon | salute: a cannon booms | -5 | -11.0 | -26.0 | -0.20 |
| 54 | 24.033 | 721.0 | cannon | salute: a cannon booms | -6 | -11.5 | -26.5 | -0.35 |
| 55 | 24.800 | 744.0 | sail_fill | sails crack full of wind | -8 | -14.0 | -29.0 | +0.00 |
| 56 | 25.000 | 750.0 | cheer | second cheer | -9 | -15.0 | -30.0 | +0.00 |
| 57 | 25.567 | 767.0 | gust | a gust of wind | -7 | -13.0 | -28.0 | +0.00 |
| 58 | 26.300 | 789.0 | lean_creak | she leans: long creak | -10 | -16.0 | -31.0 | +0.00 |
| 59 | 27.067 | 812.0 | sway_back | she rights herself: soft whoosh + creak | -13 | -19.0 | -34.0 | +0.00 |
| 60 | 28.333 | 850.0 | gust | the second, bigger gust | -5 | -11.0 | -26.0 | +0.00 |
| 61 | 28.600 | 858.0 | big_creak | timbers strain | -7 | -13.0 | -28.0 | +0.00 |
| 62 | 28.900 | 867.0 | whoosh_cut | camera cut accent | -14 | -20.0 | -35.0 | +0.00 |
| 63 | 28.967 | 869.0 | pour | water pours in through the open gunports | -6 | -12.0 | -27.0 | +0.00 |
| 64 | 32.000 | 960.0 | whoa | the crowd gasps | -8 | -14.0 | -29.0 | +0.00 |
| 65 | 32.500 | 975.0 | glug | big glugs and bubbles as she settles | -9 | -15.0 | -30.0 | +0.00 |
| 66 | 33.000 | 990.0 | splash | air bursts up at the surface | -9 | -15.0 | -30.0 | +0.00 |
| 67 | 34.033 | 1021.0 | plop | one last little bubble | -12 | -18.0 | -33.0 | +0.00 |
| 68 | 34.933 | 1048.0 | amb_golden (bed, integrated) | golden evening: soft breeze, blackbirds, faint crickets, calm water (shots 11-14) | -29 | -29.0 | -44.0 | +0.00 |
| 69 | 35.067 | 1052.0 | whoosh_xfade | crossfade into shot 11 | -14 | -20.0 | -35.0 | +0.00 |
| 70 | 36.800 | 1104.0 | paper | a sheet of paper unfolds | -14 | -20.0 | -35.0 | +0.00 |
| 71 | 37.733 | 1132.0 | quill | quill ticks the plan | -13 | -19.0 | -34.0 | +0.00 |
| 72 | 38.200 | 1146.0 | gulp | the king gulps | -12 | -18.0 | -33.0 | +0.00 |
| 73 | 38.867 | 1166.0 | whoosh_xfade | crossfade into shot 13 | -14 | -20.0 | -35.0 | +0.00 |
| 74 | 39.000 | 1170.0 | pop | the diagram pops up | -14 | -20.0 | -35.0 | +0.00 |
| 75 | 40.167 | 1205.0 | right_whoosh | the boat swings upright | -12 | -18.0 | -33.0 | +0.00 |
| 76 | 41.733 | 1252.0 | amb_lap (bed, integrated) | water right around the canoe (shot 14) | -24 | -24.0 | -39.0 | +0.00 |
| 77 | 41.733 | 1252.0 | whoosh_xfade | crossfade into shot 14 | -14 | -20.0 | -35.0 | +0.00 |
| 78 | 44.233 | 1327.0 | canoe_creak | the canoe creaks as he stands | -12 | -18.0 | -33.0 | +0.00 |
| 79 | 45.533 | 1366.0 | whoa | whoa-whoa-whoa | -6 | -12.0 | -27.0 | +0.00 |
| 80 | 46.233 | 1387.0 | splash | flip! into the water | -4 | -10.0 | -25.0 | +0.00 |
| 81 | 46.600 | 1398.0 | bubbles | bubbles | -14 | -20.0 | -35.0 | +0.00 |
| 82 | 46.667 | 1400.0 | amb_harbour2 (bed, integrated) | harbour day air (shots 15-19) | -29 | -29.0 | -44.0 | +0.00 |
| 83 | 46.767 | 1403.0 | whoosh_xfade | crossfade into shot 15 | -14 | -20.0 | -35.0 | +0.00 |
| 84 | 48.000 | 1440.0 | murmur | officials muttering at the inquiry | -16 | -22.0 | -37.2 | +0.00 |
| 85 | 48.000 | 1440.0 | whoosh_xfade | crossfade into shot 16 | -14 | -20.0 | -35.0 | +0.00 |
| 86 | 48.267 | 1448.0 | gavel | gavel bang | -7 | -13.0 | -28.0 | +0.00 |
| 87 | 49.000 | 1470.0 | whoosh_cut | camera cut accent | -14 | -20.0 | -35.0 | +0.00 |
| 88 | 49.133 | 1474.0 | pop | thought bubble pops up | -12 | -18.0 | -33.0 | +0.00 |
| 89 | 51.467 | 1544.0 | heaven | a soft heavenly shimmer | -10 | -16.0 | -31.0 | +0.00 |
| 90 | 51.467 | 1544.0 | whoosh_cut | camera cut accent | -14 | -20.0 | -35.0 | +0.00 |
| 91 | 52.933 | 1588.0 | gavel | gavel bang | -7 | -13.0 | -28.0 | +0.00 |
| 92 | 55.400 | 1662.0 | cheer | promotions all round: cheers and applause | -8 | -14.0 | -29.0 | +0.00 |
| 93 | 55.467 | 1664.0 | medal | medals clink | -12 | -18.0 | -33.0 | -0.40 |
| 94 | 55.567 | 1667.0 | medal | medals clink | -12 | -18.0 | -33.0 | +0.00 |
| 95 | 55.667 | 1670.0 | medal | medals clink | -12 | -18.0 | -33.0 | +0.40 |
| 96 | 56.000 | 1680.0 | whoosh_xfade | crossfade into shot 18 | -14 | -20.0 | -35.0 | +0.00 |
| 97 | 56.333 | 1690.0 | murmur | crowd waiting on the quay | -15 | -21.0 | -36.2 | +0.00 |
| 98 | 57.933 | 1738.0 | rise | the hull breaks the surface: water cascades off | -5 | -11.0 | -26.0 | +0.00 |
| 99 | 58.933 | 1768.0 | hull_creak | old timbers creak | -11 | -17.0 | -32.0 | +0.00 |
| 100 | 59.000 | 1770.0 | cheer | the crowd cheers | -9 | -15.0 | -30.0 | +0.00 |
| 101 | 60.500 | 1815.0 | murmur | tourists chatting | -13 | -19.0 | -34.2 | +0.00 |
| 102 | 60.500 | 1815.0 | whoosh_xfade | crossfade into shot 19 | -14 | -20.0 | -35.0 | +0.00 |
| 103 | 60.867 | 1826.0 | camera_click | tourists' camera clicks | -14 | -20.0 | -35.0 | -0.60 |
| 104 | 61.167 | 1835.0 | camera_click | tourists' camera clicks | -14 | -20.0 | -35.0 | -0.40 |
| 105 | 61.233 | 1837.0 | cheer | the crowd cheers | -10 | -16.0 | -31.0 | +0.00 |
| 106 | 61.467 | 1844.0 | camera_click | tourists' camera clicks | -14 | -20.0 | -35.0 | -0.20 |
| 107 | 61.767 | 1853.0 | camera_click | tourists' camera clicks | -14 | -20.0 | -35.0 | +0.00 |
| 108 | 61.867 | 1856.0 | crane_whoosh | camera cranes up and out | -12 | -18.0 | -33.0 | +0.00 |
| 109 | 61.867 | 1856.0 | whoosh_cut | camera cut accent | -14 | -20.0 | -35.0 | +0.00 |
| 110 | 62.067 | 1862.0 | camera_click | tourists' camera clicks | -14 | -20.0 | -35.0 | +0.20 |
| 111 | 62.367 | 1871.0 | camera_click | tourists' camera clicks | -14 | -20.0 | -35.0 | +0.40 |
| 112 | 62.667 | 1880.0 | camera_click | tourists' camera clicks | -14 | -20.0 | -35.0 | +0.60 |
