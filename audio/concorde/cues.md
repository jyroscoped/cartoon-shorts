# concorde - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/concorde/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,152,000 samples = 65.667 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.4 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.7 LUFS, music -25.6 LUFS, sfx -40.5 LUFS (voice gain +6.15 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.99 dB, active (>0.1 dB) on 19.66 % of samples, >0.5 dB on 9.08 %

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
| hook (1) | 0.00-3.77 | -14.3 | -24.8 | -40.9 | -24.7 | 10.4 | 9.2 | 5.2 |
| jet set (2-5) | 3.77-15.17 | -15.1 | -25.6 | -39.3 | -25.4 | 10.3 | 9.9 | 6.8 |
| heat (6-8) | 15.17-23.07 | -14.7 | -25.7 | -40.7 | -25.6 | 10.9 | 10.7 | 6.1 |
| paint (9-11) | 23.07-30.20 | -14.4 | -24.9 | -41.2 | -24.8 | 10.4 | 10.4 | 5.1 |
| gap (12) | 30.20-34.47 | -14.9 | -25.9 | -39.5 | -25.7 | 10.8 | 11.2 | 6.8 |
| cards (13-16) | 34.47-49.00 | -14.8 | -26.8 | -43.2 | -26.7 | 11.9 | 11.7 | 7.5 |
| shrink (17-18) | 49.00-53.80 | -13.9 | -24.9 | -41.1 | -24.9 | 11.0 | 10.3 | 6.1 |
| caps (19-21) | 53.80-62.47 | -14.8 | -25.3 | -42.1 | -25.2 | 10.4 | 10.4 | 5.8 |
| end (22) | 62.47-65.67 | -14.6 | -23.8 | -42.7 | -23.7 | 9.1 | 10.4 | 6.9 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, jetset -10.5, heat -11.0, paint -10.5, gap -11.0, explain -12.0, shrink -11.0, caps -10.5, finale -10.0. Applied section gains (dB): hook -10.2, jetset -11.5, heat -11.5, paint -9.8, gap -10.2, explain -11.9, shrink -8.1, caps -8.4, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a pad and walking plucks, the first bars on musicbox, a glock rise on 'grow', a roll into the flash |
| 3.82 | 114 | jet set: the tune on horn over a light oom-pah, a stab and cymbal on 'sound'; vibes and glock for champagne and 'tiny windows'; a brisk drive with fife for 'two thousand km/h'; a horn bending flat on 'side effect' |
| 15.25 | 458 | heat: a creeping tremolo climb over minor pads as the air piles up and the skin heats, a drum on 'squashes', a stab on 'heats', a timpani roll and a hit on 'boiling' |
| 23.04 | 691 | paint: a jaunty musicbox over a pluck oom-pah for the painters, glock on 'white', two plucks dropping on 'cooler'; a stab and timpani on 'grew'; hopeful plucks on 'luckily', a falling stab on 'unluckily' |
| 31.08 | 932 | gap: a low Dm pad and a slow tremolo climb in the cockpit, a stab, cymbal and timpani on 'gap', nervous semitone plucks on 'engineer' |
| 34.57 | 1037 | explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'twists right off' and on 'a gap you can see' |
| 49.05 | 1472 | shrink: bars 5-8 slow on horn over golden pads as Concorde cools, a falling glock on 'shrank', a stab thunk on 'closed' |
| 53.77 | 1613 | caps: sneaky staccato plucks for the engineers' idea, glock on 'idea', two plucks on 'tucked their caps'; a climb as the plane cools, a hit on 'closed', horn sags on 'stuck' and 'wall' |
| 62.42 | 1873 | finale: bars 5-8 on horn and fife over a light oom-pah, glock on 'hat'; a stab and cymbal after 'richer', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_sky (bed, integrated) | outside: the engines and the rushing air | -30 | -30.0 | -44.7 | +0.00 |
| 2 | 2.233 | 67.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 3 | 2.333 | 70.0 | stretch | the plane grows: a hull groan rising | -18 | -24.0 | -38.7 | +0.00 |
| 4 | 3.633 | 109.0 | amb_airport (bed, integrated) | the apron | -32 | -32.0 | -46.7 | +0.00 |
| 5 | 3.767 | 113.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 6 | 4.033 | 121.0 | tannoy | a departure chime | -25 | -31.0 | -45.7 | +0.00 |
| 7 | 5.233 | 157.0 | steps | feet on the boarding steps | -24 | -30.0 | -44.7 | +0.00 |
| 8 | 7.200 | 216.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 9 | 7.867 | 236.0 | amb_sky (bed, integrated) | outside: the engines and the rushing air | -30 | -30.0 | -44.7 | +0.00 |
| 10 | 8.000 | 240.0 | flyby | the jet tears past | -15 | -21.0 | -35.7 | +0.00 |
| 11 | 8.000 | 240.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.7 | +0.00 |
| 12 | 8.933 | 268.0 | boom | a sonic boom | -13 | -19.0 | -33.7 | +0.00 |
| 13 | 9.300 | 279.0 | amb_cabin (bed, integrated) | the passenger cabin | -31 | -31.0 | -45.7 | +0.00 |
| 14 | 9.400 | 282.0 | cork | a cork pops, the glass fizzes | -18 | -24.0 | -38.7 | +0.00 |
| 15 | 9.433 | 283.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.7 | +0.00 |
| 16 | 9.900 | 297.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 17 | 9.967 | 299.0 | clink | two glasses clink | -20 | -26.0 | -40.7 | +0.00 |
| 18 | 10.400 | 312.0 | tap | a finger taps the tiny window | -22 | -28.0 | -42.7 | +0.00 |
| 19 | 11.000 | 330.0 | amb_sky (bed, integrated) | outside: the engines and the rushing air | -30 | -30.0 | -44.7 | +0.00 |
| 20 | 11.067 | 332.0 | roar | the engines swell | -17 | -23.0 | -37.7 | +0.00 |
| 21 | 11.133 | 334.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.7 | +0.00 |
| 22 | 13.000 | 390.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 23 | 15.800 | 474.0 | air_pile | the air piling up ahead of the nose | -19 | -25.0 | -39.7 | +0.00 |
| 24 | 17.000 | 510.0 | squash | squashed against the nose | -19 | -25.0 | -39.7 | +0.00 |
| 25 | 18.367 | 551.0 | rub | rubbing along the skin | -21 | -27.0 | -41.7 | +0.00 |
| 26 | 19.800 | 594.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 27 | 20.367 | 611.0 | sizzle | the skin heats up | -20 | -26.0 | -40.7 | +0.00 |
| 28 | 21.000 | 630.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 29 | 21.133 | 634.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.7 | +0.00 |
| 30 | 21.200 | 636.0 | pop | card | -18 | -24.0 | -38.7 | +0.00 |
| 31 | 22.133 | 664.0 | boil | boiling water bubbling | -21 | -27.0 | -41.7 | +0.00 |
| 32 | 22.933 | 688.0 | amb_airport (bed, integrated) | the apron | -32 | -32.0 | -46.7 | +0.00 |
| 33 | 23.067 | 692.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.7 | +0.00 |
| 34 | 23.700 | 711.0 | roller | paint rollers on the fuselage | -24 | -30.0 | -44.7 | +0.00 |
| 35 | 24.967 | 749.0 | ting | bright white | -21 | -27.0 | -41.7 | +0.00 |
| 36 | 26.867 | 806.0 | slide | the thermometer drops a little | -23 | -29.0 | -43.7 | +0.00 |
| 37 | 27.333 | 820.0 | amb_sky (bed, integrated) | outside: the engines and the rushing air | -30 | -30.0 | -44.7 | +0.00 |
| 38 | 27.467 | 824.0 | whoosh_xfade | crossfade into shot 10 | -18 | -24.0 | -38.7 | +0.00 |
| 39 | 27.733 | 832.0 | stretch | the hull stretches again | -16 | -22.0 | -36.7 | +0.00 |
| 40 | 28.233 | 847.0 | amb_cabin (bed, integrated) | the passenger cabin | -31 | -31.0 | -45.7 | +0.00 |
| 41 | 28.367 | 851.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.7 | +0.00 |
| 42 | 29.500 | 885.0 | chuckle | passengers chuckling | -27 | -33.0 | -47.7 | +0.00 |
| 43 | 30.067 | 902.0 | amb_cockpit (bed, integrated) | the flight deck | -32 | -32.0 | -46.7 | +0.00 |
| 44 | 30.200 | 906.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 45 | 31.767 | 953.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 46 | 31.833 | 955.0 | groan | the hull groans and the bulkhead slides | -15 | -21.0 | -35.7 | +0.00 |
| 47 | 32.267 | 968.0 | slide | the panel slides back | -21 | -27.0 | -41.7 | +0.00 |
| 48 | 33.367 | 1001.0 | gulp | the engineer gulps | -24 | -30.0 | -44.7 | +0.00 |
| 49 | 34.333 | 1030.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 50 | 34.467 | 1034.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.7 | +0.00 |
| 51 | 34.533 | 1036.0 | pop | card 13 | -18 | -24.0 | -38.7 | +0.00 |
| 52 | 36.100 | 1083.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 53 | 36.167 | 1085.0 | pop | card 14 | -18 | -24.0 | -38.7 | +0.00 |
| 54 | 37.500 | 1125.0 | strain | the lid won't budge | -21 | -27.0 | -41.7 | +0.00 |
| 55 | 38.233 | 1147.0 | tap_water | hot water from the tap | -22 | -28.0 | -42.7 | +0.00 |
| 56 | 39.433 | 1183.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 57 | 39.500 | 1185.0 | pop | card 15 | -18 | -24.0 | -38.7 | +0.00 |
| 58 | 42.667 | 1280.0 | twist | the lid twists off | -19 | -25.0 | -39.7 | +0.00 |
| 59 | 43.733 | 1312.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.7 | +0.00 |
| 60 | 43.800 | 1314.0 | pop | card 16 | -18 | -24.0 | -38.7 | +0.00 |
| 61 | 46.567 | 1397.0 | ticks | a tick for every metre | -22 | -28.0 | -42.7 | +0.00 |
| 62 | 48.867 | 1466.0 | amb_gold (bed, integrated) | outside at golden hour | -32 | -32.0 | -46.7 | +0.00 |
| 63 | 49.000 | 1470.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 64 | 51.200 | 1536.0 | shrink | the hull shrinking back | -18 | -24.0 | -38.7 | +0.00 |
| 65 | 52.400 | 1572.0 | amb_cockpit (bed, integrated) | the flight deck | -32 | -32.0 | -46.7 | +0.00 |
| 66 | 52.533 | 1576.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.7 | +0.00 |
| 67 | 52.867 | 1586.0 | clunk | the bulkhead meets the console | -16 | -22.0 | -36.7 | +0.00 |
| 68 | 56.200 | 1686.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 69 | 57.167 | 1715.0 | ting | the idea | -21 | -27.0 | -41.7 | +0.00 |
| 70 | 57.867 | 1736.0 | tuck | a cap slid into the gap | -21 | -27.0 | -41.7 | +0.00 |
| 71 | 60.367 | 1811.0 | clunk | the gap closes on the cap | -15 | -21.0 | -35.7 | +0.00 |
| 72 | 61.433 | 1843.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 73 | 61.500 | 1845.0 | tug | tugging at the stuck cap | -20 | -26.0 | -40.7 | +0.00 |
| 74 | 62.333 | 1870.0 | amb_gold (bed, integrated) | outside at golden hour | -32 | -32.0 | -46.7 | +0.00 |
| 75 | 62.467 | 1874.0 | whoosh_xfade | crossfade into shot 22 | -18 | -24.0 | -38.7 | +0.00 |
| 76 | 63.733 | 1912.0 | amb_cockpit (bed, integrated) | the flight deck | -32 | -32.0 | -46.7 | +0.00 |
| 77 | 63.867 | 1916.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 78 | 64.100 | 1923.0 | pop | the hat | -21 | -27.0 | -41.7 | +0.00 |
