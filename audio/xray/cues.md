# xray - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/xray/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,216,000 samples = 67.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.8 LU, max momentary -10.6 LUFS, max short-term -13.5 LUFS
- Stems: voice -14.7 LUFS, music -25.3 LUFS, sfx -42.7 LUFS (voice gain +5.85 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.53 dB, active (>0.1 dB) on 18.67 % of samples, >0.5 dB on 7.85 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.8 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.1 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.10 | -15.1 | -25.1 | -40.9 | -25.0 | 9.9 | 10.0 | 6.1 |
| discovery (2-5) | 3.10-18.67 | -14.4 | -24.9 | -41.9 | -24.8 | 10.4 | 9.9 | 5.1 |
| mystery (6-9) | 18.67-32.37 | -14.1 | -25.1 | -44.7 | -25.1 | 11.0 | 10.7 | 6.0 |
| anna (10-11) | 32.37-40.43 | -15.7 | -26.7 | -45.0 | -26.7 | 10.9 | 12.0 | 7.0 |
| science (12-13) | 40.43-50.37 | -14.8 | -26.8 | -44.8 | -26.7 | 11.9 | 12.1 | 7.0 |
| fame (14-16) | 50.37-63.03 | -14.6 | -25.1 | -42.9 | -25.0 | 10.4 | 9.6 | 6.0 |
| ending (17) | 63.03-67.00 | -14.3 | -23.7 | -43.2 | -23.7 | 9.3 | 12.2 | 5.4 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, discovery -10.5, mystery -11.0, anna -11.0, science -12.0, fame -10.5, ending -10.0. Applied section gains (dB): hook -9.7, discovery -7.5, mystery -6.6, anna -9.3, science -9.0, fame -10.0, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: vibes under the plate, glock on the ring, a stab on 'skeleton', a roll into the flash |
| 3.15 | 94 | discovery: musicbox on the plate card, plucks at the institute, a hush and a climb as he wraps the tube, a stab on 'on', a glock bloom on 'shine' |
| 18.75 | 562 | mystery: pads and plucks under the invisible card, plucks for the book, a climb to a stab on 'bones', a bend on 'didn't know', a bright stab on 'X' |
| 32.42 | 972 | anna: the tune on vibes over warm pads, a falling stab on 'unluckily', a sinking horn on 'death' |
| 40.43 | 1213 | science: soft pads and plucks under the cards, glock on 'gold' and 'red' |
| 50.42 | 1512 | fame: the band and horn for the doctors and the prize, plucks on the street, a bend on 'never' |
| 63.08 | 1892 | ending: the tune home on horn and vibes, a bright stab on 'unknown', a two-note button landing on D major |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_night (bed, integrated) | the lab at night: crickets outside | -34 | -34.0 | -48.7 | +0.00 |
| 2 | 0.067 | 2.0 | buzz | the coil buzzes | -24 | -30.0 | -44.7 | +0.00 |
| 3 | 1.033 | 31.0 | pop | the plate pops up | -20 | -26.0 | -40.7 | +0.00 |
| 4 | 1.800 | 54.0 | ting | the ring glints | -21 | -27.0 | -41.7 | +0.00 |
| 5 | 2.467 | 74.0 | boing | a skeleton | -21 | -27.0 | -41.7 | +0.00 |
| 6 | 2.967 | 89.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 7 | 3.100 | 93.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.7 | +0.00 |
| 8 | 3.167 | 95.0 | pop | card 2 | -19 | -25.0 | -39.7 | +0.00 |
| 9 | 4.067 | 122.0 | ting | still wearing it | -21 | -27.0 | -41.7 | +0.00 |
| 10 | 4.600 | 138.0 | amb_garden (bed, integrated) | outside the institute: breeze in the trees, birds | -32 | -32.0 | -46.7 | +0.00 |
| 11 | 4.733 | 142.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.7 | +0.00 |
| 12 | 7.400 | 222.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 13 | 9.600 | 288.0 | buzz | the tube hums | -22 | -28.0 | -42.7 | +0.00 |
| 14 | 10.100 | 303.0 | zap | electricity | -20 | -26.0 | -40.7 | +0.00 |
| 15 | 10.833 | 325.0 | amb_night (bed, integrated) | the lab at night: crickets outside | -34 | -34.0 | -48.7 | +0.00 |
| 16 | 10.967 | 329.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.7 | +0.00 |
| 17 | 11.433 | 343.0 | rustle | the cardboard wraps the tube | -20 | -26.0 | -40.7 | +0.00 |
| 18 | 14.067 | 422.0 | tick | no light gets out | -21 | -27.0 | -41.7 | +0.00 |
| 19 | 14.500 | 435.0 | clunk | the switch | -18 | -24.0 | -38.7 | +0.00 |
| 20 | 15.000 | 450.0 | buzz | the coil runs | -21 | -27.0 | -41.7 | +0.00 |
| 21 | 15.633 | 469.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 22 | 18.033 | 541.0 | chime | the screen shines | -20 | -26.0 | -40.7 | +0.00 |
| 23 | 18.533 | 556.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 24 | 18.667 | 560.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.7 | +0.00 |
| 25 | 18.733 | 562.0 | pop | card 6 | -19 | -25.0 | -39.7 | +0.00 |
| 26 | 19.667 | 590.0 | swish | something escaping | -22 | -28.0 | -42.7 | +0.00 |
| 27 | 22.200 | 666.0 | amb_night (bed, integrated) | the lab at night: crickets outside | -34 | -34.0 | -48.7 | +0.00 |
| 28 | 22.333 | 670.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.7 | +0.00 |
| 29 | 22.533 | 676.0 | thump | the book on its stand | -20 | -26.0 | -40.7 | +0.00 |
| 30 | 24.133 | 724.0 | ting | it still glows | -21 | -27.0 | -41.7 | +0.00 |
| 31 | 25.100 | 753.0 | swish | his hand in the way | -22 | -28.0 | -42.7 | +0.00 |
| 32 | 27.133 | 814.0 | gasp | his own bones | -21 | -27.0 | -41.7 | +0.00 |
| 33 | 29.033 | 871.0 | pop | a question bubble | -21 | -27.0 | -41.7 | +0.00 |
| 34 | 31.167 | 935.0 | zap | X | -18 | -24.0 | -38.7 | +0.00 |
| 35 | 32.233 | 967.0 | amb_lab (bed, integrated) | the lab by day: room tone, a slow clock | -35 | -35.0 | -49.7 | +0.00 |
| 36 | 32.367 | 971.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.7 | +0.00 |
| 37 | 34.900 | 1047.0 | ting | the plate on the table | -22 | -28.0 | -42.7 | +0.00 |
| 38 | 36.367 | 1091.0 | pop | the plate pops up | -20 | -26.0 | -40.7 | +0.00 |
| 39 | 39.300 | 1179.0 | gasp | she gasps | -19 | -25.0 | -39.7 | +0.00 |
| 40 | 39.833 | 1195.0 | slide | my death | -20 | -26.0 | -40.7 | +0.00 |
| 41 | 40.300 | 1209.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 42 | 40.433 | 1213.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.7 | +0.00 |
| 43 | 40.500 | 1215.0 | pop | card 12 | -19 | -25.0 | -39.7 | +0.00 |
| 44 | 44.000 | 1320.0 | tick | bone stops them | -21 | -27.0 | -41.7 | +0.00 |
| 45 | 44.433 | 1333.0 | ting | gold | -21 | -27.0 | -41.7 | +0.00 |
| 46 | 45.967 | 1379.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.7 | +0.00 |
| 47 | 46.033 | 1381.0 | pop | card 13 | -19 | -25.0 | -39.7 | +0.00 |
| 48 | 46.267 | 1388.0 | click | the torch clicks on | -20 | -26.0 | -40.7 | +0.00 |
| 49 | 48.333 | 1450.0 | swell | they glow red | -23 | -29.0 | -43.7 | +0.00 |
| 50 | 50.233 | 1507.0 | amb_ward (bed, integrated) | the hospital room | -35 | -35.0 | -49.7 | +0.00 |
| 51 | 50.367 | 1511.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.7 | +0.00 |
| 52 | 52.833 | 1585.0 | ting | a bullet | -20 | -26.0 | -40.7 | +0.00 |
| 53 | 54.267 | 1628.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 54 | 54.400 | 1632.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.7 | +0.00 |
| 55 | 54.467 | 1634.0 | pop | card 15 | -19 | -25.0 | -39.7 | +0.00 |
| 56 | 55.267 | 1658.0 | chime | the Nobel Prize | -19 | -25.0 | -39.7 | +0.00 |
| 57 | 57.167 | 1715.0 | scratch | no patent | -21 | -27.0 | -41.7 | +0.00 |
| 58 | 58.033 | 1741.0 | amb_street (bed, integrated) | a Wurzburg street: breeze, a murmur, hooves far off | -31 | -31.0 | -45.7 | +0.00 |
| 59 | 58.167 | 1745.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.7 | +0.00 |
| 60 | 58.433 | 1753.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 61 | 58.900 | 1767.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 62 | 59.067 | 1772.0 | pop | the Roentgen bubble | -20 | -26.0 | -40.7 | +0.00 |
| 63 | 59.367 | 1781.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 64 | 59.833 | 1795.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 65 | 60.300 | 1809.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 66 | 60.767 | 1823.0 | step | townsfolk walk | -24 | -30.0 | -44.7 | +0.00 |
| 67 | 61.400 | 1842.0 | pop | the question bubble | -20 | -26.0 | -40.7 | +0.00 |
| 68 | 62.900 | 1887.0 | amb_lab (bed, integrated) | the lab by day: room tone, a slow clock | -35 | -35.0 | -49.7 | +0.00 |
| 69 | 63.033 | 1891.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.7 | +0.00 |
| 70 | 63.367 | 1901.0 | buzz | the coil hums | -25 | -31.0 | -45.7 | +0.00 |
| 71 | 64.867 | 1946.0 | zap | unknown | -19 | -25.0 | -39.7 | +0.00 |
| 72 | 65.700 | 1971.0 | chime | the button | -21 | -27.0 | -41.7 | +0.00 |
