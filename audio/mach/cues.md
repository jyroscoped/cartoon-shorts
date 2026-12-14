# mach - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/mach/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,235,200 samples = 67.400 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -10.3 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.8 LUFS, music -25.5 LUFS, sfx -41.2 LUFS (voice gain +6.14 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.95 dB, active (>0.1 dB) on 15.89 % of samples, >0.5 dB on 7.06 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.3 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1-2) | 0.00-3.33 | -14.9 | -25.3 | -40.3 | -25.2 | 10.3 | 9.5 | 5.2 |
| barrier (3-4) | 3.33-11.03 | -14.8 | -25.8 | -42.5 | -25.7 | 10.9 | 10.9 | 6.2 |
| build (5-7) | 11.03-19.13 | -14.5 | -25.0 | -42.4 | -24.9 | 10.4 | 10.6 | 4.3 |
| night (8-10) | 19.13-27.63 | -14.8 | -25.8 | -42.0 | -25.7 | 10.9 | 11.2 | 5.4 |
| plan (11-14) | 27.63-37.37 | -14.5 | -25.5 | -42.4 | -25.4 | 10.9 | 10.6 | 7.0 |
| flight (15-16) | 37.37-44.03 | -14.6 | -24.6 | -39.3 | -24.5 | 9.9 | 10.1 | 5.9 |
| cards (17-18) | 44.03-54.77 | -14.9 | -26.3 | -45.8 | -26.3 | 11.4 | 11.6 | 7.0 |
| boom (19-20) | 54.77-60.00 | -13.8 | -27.2 | -39.9 | -27.0 | 13.2 | 12.6 | 7.7 |
| end (21-22) | 60.00-67.40 | -15.2 | -24.7 | -46.6 | -24.7 | 9.4 | 10.1 | 5.5 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, barrier -11.0, build -10.5, night -11.0, plan -11.0, flight -10.0, explain -12.0, finale -10.0. Applied section gains (dB): hook -12.0, barrier -11.1, build -10.5, night -9.4, plan -8.7, flight -11.3, explain -11.2, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a pad and walking plucks, the first bars on musicbox, a glock on 'broom', a roll into the flash |
| 3.38 | 102 | barrier: a creeping tremolo climb over Gm-Cm pads as pilots fear the sound barrier, a stab and timpani on 'shook', a drum on 'control' |
| 11.00 | 330 | build: the tune on horn over a light oom-pah for the bullet-shaped rocket plane, a glock heart on 'Glennis', plucks tumbling down on 'dropped' |
| 19.14 | 574 | night: a gentle musicbox over soft pads for the moonlit ride, a stop and a falling stab on 'fell', a horn sagging on 'hurt', nervous plucks at the door |
| 27.68 | 830 | plan: a stab on 'doctors', sneaky staccato plucks for the secret with Ridley, a glock on 'broom', a stab and timpani on 'shut' |
| 37.40 | 1122 | flight: a drive with the tune on horn and fife as he flies, a stab and cymbal on 'faster than sound', a falling stab on 'unluckily', three hushed plucks for the secret |
| 44.13 | 1324 | explain: the tune on vibes over soft pads under the cards, glock on 'wave', a stab, cymbal and timpani on 'boom', glock on 'sliced' |
| 60.05 | 1802 | finale: bars 5-8 twice on horn and fife over a light oom-pah at golden hour, glock on 'broom'; a stab and cymbal after 'inside', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_sky (bed, integrated) | outside: the rocket and the rushing air | -30 | -30.0 | -44.8 | +0.00 |
| 2 | 0.000 | 0.0 | flyby | the rocket plane tears past | -15 | -21.0 | -35.8 | +0.00 |
| 3 | 2.200 | 66.0 | amb_hangar (bed, integrated) | inside the hangar | -33 | -33.0 | -47.8 | +0.00 |
| 4 | 2.400 | 72.0 | ting | the broom handle | -21 | -27.0 | -41.8 | +0.00 |
| 5 | 3.200 | 96.0 | amb_desert (bed, integrated) | the desert airfield | -33 | -33.0 | -47.8 | +0.00 |
| 6 | 3.333 | 100.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 7 | 3.333 | 100.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.8 | +0.00 |
| 8 | 5.233 | 157.0 | gulp | a pilot gulps | -25 | -31.0 | -45.8 | +0.00 |
| 9 | 7.100 | 213.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 10 | 7.233 | 217.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.8 | +0.00 |
| 11 | 7.300 | 219.0 | pop | card 4 | -18 | -24.0 | -38.8 | +0.00 |
| 12 | 8.467 | 254.0 | rattle | the plane rattling hard | -22 | -28.0 | -42.8 | +0.00 |
| 13 | 8.733 | 262.0 | shudder | a violent shudder | -19 | -25.0 | -39.8 | +0.00 |
| 14 | 10.900 | 327.0 | amb_hangar (bed, integrated) | inside the hangar | -33 | -33.0 | -47.8 | +0.00 |
| 15 | 11.033 | 331.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.8 | +0.00 |
| 16 | 13.267 | 398.0 | ting | the bullet idea | -22 | -28.0 | -42.8 | +0.00 |
| 17 | 13.600 | 408.0 | amb_desert (bed, integrated) | the desert airfield | -33 | -33.0 | -47.8 | +0.00 |
| 18 | 13.733 | 412.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.8 | +0.00 |
| 19 | 16.500 | 495.0 | chime | a little heart | -24 | -30.0 | -44.8 | +0.00 |
| 20 | 17.033 | 511.0 | amb_bomber (bed, integrated) | the bomber's propellers | -29 | -29.0 | -43.8 | +0.00 |
| 21 | 17.167 | 515.0 | whoosh_xfade | crossfade into shot 7 | -18 | -24.0 | -38.8 | +0.00 |
| 22 | 18.467 | 554.0 | release | the shackles let go | -17 | -23.0 | -37.8 | +0.00 |
| 23 | 18.600 | 558.0 | fall | the plane falls away | -20 | -26.0 | -40.8 | +0.00 |
| 24 | 19.000 | 570.0 | amb_night (bed, integrated) | night ride: crickets, hooves | -32 | -32.0 | -46.8 | +0.00 |
| 25 | 19.133 | 574.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.8 | +0.00 |
| 26 | 21.300 | 639.0 | snort | a horse snorts | -24 | -30.0 | -44.8 | +0.00 |
| 27 | 23.100 | 693.0 | whinny | the horse shies and rears | -18 | -24.0 | -38.8 | +0.00 |
| 28 | 23.500 | 705.0 | thud | he hits the ground | -15 | -21.0 | -35.8 | +0.00 |
| 29 | 23.700 | 711.0 | dizzy | dizzy stars | -25 | -31.0 | -45.8 | +0.00 |
| 30 | 24.067 | 722.0 | ouch | ouch | -21 | -27.0 | -41.8 | +0.00 |
| 31 | 24.867 | 746.0 | amb_hangar (bed, integrated) | inside the hangar | -33 | -33.0 | -47.8 | +0.00 |
| 32 | 25.000 | 750.0 | whoosh_xfade | crossfade into shot 10 | -18 | -24.0 | -38.8 | +0.00 |
| 33 | 26.333 | 790.0 | strain | he strains at the door | -22 | -28.0 | -42.8 | +0.00 |
| 34 | 27.500 | 825.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 35 | 27.633 | 829.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.8 | +0.00 |
| 36 | 27.700 | 831.0 | pop | card 11 | -18 | -24.0 | -38.8 | +0.00 |
| 37 | 28.800 | 864.0 | slide | someone else would fly | -22 | -28.0 | -42.8 | +0.00 |
| 38 | 29.867 | 896.0 | amb_hangar (bed, integrated) | inside the hangar | -33 | -33.0 | -47.8 | +0.00 |
| 39 | 30.000 | 900.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.8 | +0.00 |
| 40 | 30.167 | 905.0 | shh | shh | -24 | -30.0 | -44.8 | +0.00 |
| 41 | 31.867 | 956.0 | pop | the broom idea | -22 | -28.0 | -42.8 | +0.00 |
| 42 | 34.233 | 1027.0 | saw | sawing the broom handle | -20 | -26.0 | -40.8 | +0.00 |
| 43 | 34.867 | 1046.0 | snap | the handle comes free | -17 | -23.0 | -37.8 | +0.00 |
| 44 | 36.267 | 1088.0 | lever | the handle levers the door | -20 | -26.0 | -40.8 | +0.00 |
| 45 | 36.900 | 1107.0 | shut | the door clunks shut | -15 | -21.0 | -35.8 | +0.00 |
| 46 | 37.233 | 1117.0 | amb_sky (bed, integrated) | outside: the rocket and the rushing air | -30 | -30.0 | -44.8 | +0.00 |
| 47 | 37.367 | 1121.0 | rocket | the rocket roars | -17 | -23.0 | -37.8 | +0.00 |
| 48 | 37.367 | 1121.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.8 | +0.00 |
| 49 | 40.400 | 1212.0 | boom | a sonic boom | -13 | -19.0 | -33.8 | +0.00 |
| 50 | 40.900 | 1227.0 | amb_desert (bed, integrated) | the desert airfield | -33 | -33.0 | -47.8 | +0.00 |
| 51 | 41.033 | 1231.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.8 | +0.00 |
| 52 | 42.000 | 1260.0 | zip | lips zipped | -21 | -27.0 | -41.8 | +0.00 |
| 53 | 43.900 | 1317.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 54 | 44.033 | 1321.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.8 | +0.00 |
| 55 | 44.100 | 1323.0 | pop | card 17 | -18 | -24.0 | -38.8 | +0.00 |
| 56 | 51.200 | 1536.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.8 | +0.00 |
| 57 | 51.267 | 1538.0 | pop | card 18 | -18 | -24.0 | -38.8 | +0.00 |
| 58 | 51.267 | 1538.0 | swell | the pushes pile into one wave | -22 | -28.0 | -42.8 | +0.00 |
| 59 | 54.033 | 1621.0 | boat | a speedboat whooshes past | -20 | -26.0 | -40.8 | +0.00 |
| 60 | 54.633 | 1639.0 | amb_desert (bed, integrated) | the desert airfield | -33 | -33.0 | -47.8 | +0.00 |
| 61 | 54.767 | 1643.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.8 | +0.00 |
| 62 | 56.933 | 1708.0 | boom | the double boom on the ground | -12 | -18.0 | -32.8 | +0.00 |
| 63 | 57.267 | 1718.0 | gasp | the people below gasp | -24 | -30.0 | -44.8 | +0.00 |
| 64 | 58.100 | 1743.0 | amb_sky (bed, integrated) | outside: the rocket and the rushing air | -30 | -30.0 | -44.8 | +0.00 |
| 65 | 58.233 | 1747.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.8 | +0.00 |
| 66 | 58.767 | 1763.0 | slice | slicing through the wave | -18 | -24.0 | -38.8 | +0.00 |
| 67 | 59.867 | 1796.0 | amb_gold (bed, integrated) | the lake bed at evening | -34 | -34.0 | -48.8 | +0.00 |
| 68 | 60.000 | 1800.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.8 | +0.00 |
| 69 | 60.667 | 1820.0 | chuckle | a little cheer | -26 | -32.0 | -46.8 | +0.00 |
| 70 | 65.433 | 1963.0 | ting | the broom handle | -21 | -27.0 | -41.8 | +0.00 |
