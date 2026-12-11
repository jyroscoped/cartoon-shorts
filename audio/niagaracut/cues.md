# niagaracut - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/niagaracut/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 1,868,800 samples = 38.933 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.7 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.8 LUFS, music -25.4 LUFS, sfx -38.7 LUFS (voice gain +6.14 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.87 dB, active (>0.1 dB) on 17.80 % of samples, >0.5 dB on 7.60 %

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
| hook (1) | 0.00-2.23 | -14.5 | -25.5 | -36.1 | -25.1 | 10.6 | 9.3 | 3.7 |
| trouble (2-7) | 2.23-14.10 | -14.6 | -25.6 | -37.4 | -25.4 | 10.7 | 10.5 | 5.2 |
| army (8-10) | 14.10-21.00 | -15.0 | -25.4 | -40.3 | -25.3 | 10.3 | 9.8 | 6.3 |
| dry (11-16) | 21.00-34.63 | -14.8 | -25.8 | -41.5 | -25.8 | 11.0 | 11.3 | 5.2 |
| ending (17) | 34.63-38.93 | -14.4 | -23.7 | -38.5 | -23.5 | 9.1 | 10.6 | 2.8 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, trouble -11.0, army -10.5, dry -11.0, ending -10.0. Applied section gains (dB): hook -9.6, trouble -7.7, army -10.3, dry -7.5, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: low pads and a creeping climb, a falling stab on 'switched', a roll into the flash |
| 2.28 | 68 | trouble: plucks of the tune, a stab on 'American', a climb and a stab + cymbal on the slab's crash, a falling stab on 'drop', a stab on 'nobody' |
| 14.15 | 424 | army: plucks at the camp, the band and the tune on horn for the dam, stabs on 'dumped' and 'rock', a cymbal on 'dam' |
| 21.05 | 632 | dry: a falling stab on 'trickle', glassy pads and glock, a stab on 'away', glock on 'leave', plucks at the pile, a falling stab on 'shelf' |
| 34.68 | 1040 | ending: a stab + cymbal into the golden falls, the band and the tune home on horn and fife, a button on 'standing' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_hook (bed, integrated) | the falls roar, then cut out at the switch | -22 | -22.0 | -36.8 | +0.00 |
| 2 | 0.867 | 26.0 | clunk | the big switch thrown | -18 | -24.0 | -38.8 | +0.00 |
| 3 | 0.933 | 28.0 | powerdown | the roar winds down | -23 | -29.0 | -43.8 | +0.00 |
| 4 | 2.100 | 63.0 | amb_air (bed, integrated) | from the air: wind, the far roar | -27 | -27.0 | -41.8 | +0.00 |
| 5 | 2.233 | 67.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.8 | +0.00 |
| 6 | 5.800 | 174.0 | amb_falls (bed, integrated) | the foot of the falls: the roar | -23 | -23.0 | -37.8 | +0.00 |
| 7 | 5.933 | 178.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 8 | 5.967 | 179.0 | crack | the slab splits away | -17 | -23.0 | -37.8 | +0.00 |
| 9 | 6.500 | 195.0 | crash | the slab crashes to the bottom | -14 | -20.0 | -34.8 | +0.00 |
| 10 | 6.667 | 200.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 11 | 9.167 | 275.0 | rise | the camera climbs the pile | -24 | -30.0 | -44.8 | +0.00 |
| 12 | 9.200 | 276.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 13 | 9.333 | 280.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.8 | +0.00 |
| 14 | 9.400 | 282.0 | pop | card 5 | -19 | -25.0 | -39.8 | +0.00 |
| 15 | 10.533 | 316.0 | slide | half the drop lost | -22 | -28.0 | -42.8 | +0.00 |
| 16 | 10.967 | 329.0 | amb_falls (bed, integrated) | the foot of the falls: the roar | -23 | -23.0 | -37.8 | +0.00 |
| 17 | 11.100 | 333.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.8 | +0.00 |
| 18 | 11.733 | 352.0 | rumble | a low crumble | -24 | -30.0 | -44.8 | +0.00 |
| 19 | 12.500 | 375.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 20 | 12.533 | 376.0 | pop | a red question mark | -20 | -26.0 | -40.8 | +0.00 |
| 21 | 13.967 | 419.0 | amb_camp (bed, integrated) | the camp upstream | -31 | -31.0 | -45.8 | +0.00 |
| 22 | 14.100 | 423.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.8 | +0.00 |
| 23 | 16.700 | 501.0 | amb_work (bed, integrated) | trucks at the dam, the river | -29 | -29.0 | -43.8 | +0.00 |
| 24 | 16.833 | 505.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 25 | 16.867 | 506.0 | dump | a truck tips its load into the river | -17 | -23.0 | -37.8 | +0.00 |
| 26 | 18.300 | 549.0 | dump | the second load | -18 | -24.0 | -38.8 | +0.00 |
| 27 | 19.400 | 582.0 | amb_air (bed, integrated) | from the air: wind, the far roar | -27 | -27.0 | -41.8 | +0.00 |
| 28 | 19.533 | 586.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 29 | 19.933 | 598.0 | crash | the last rock in | -22 | -28.0 | -42.8 | +0.00 |
| 30 | 20.867 | 626.0 | amb_swing (bed, integrated) | from the air: the American Falls go quiet | -27 | -27.0 | -41.8 | +0.00 |
| 31 | 21.000 | 630.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.8 | +0.00 |
| 32 | 23.767 | 713.0 | slide | down to a trickle | -23 | -29.0 | -43.8 | +0.00 |
| 33 | 24.233 | 727.0 | amb_dry (bed, integrated) | the dry gorge: birds, a trickle, the far Horseshoe | -32 | -32.0 | -46.8 | +0.00 |
| 34 | 24.367 | 731.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 35 | 24.833 | 745.0 | creak | a rope creaks | -24 | -30.0 | -44.8 | +0.00 |
| 36 | 25.467 | 764.0 | ting | a crack marked | -23 | -29.0 | -43.8 | +0.00 |
| 37 | 26.633 | 799.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 38 | 26.767 | 803.0 | pop | a red question mark | -20 | -26.0 | -40.8 | +0.00 |
| 39 | 28.200 | 846.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 40 | 28.333 | 850.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.8 | +0.00 |
| 41 | 28.400 | 852.0 | pop | card 14 | -19 | -25.0 | -39.8 | +0.00 |
| 42 | 29.533 | 886.0 | boing | clearing it: no | -22 | -28.0 | -42.8 | +0.00 |
| 43 | 29.800 | 894.0 | chime | leave them: yes | -21 | -27.0 | -41.8 | +0.00 |
| 44 | 30.333 | 910.0 | amb_dry (bed, integrated) | the dry gorge: birds, a trickle, the far Horseshoe | -32 | -32.0 | -46.8 | +0.00 |
| 45 | 30.467 | 914.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 46 | 31.433 | 943.0 | pop | an up arrow | -20 | -26.0 | -40.8 | +0.00 |
| 47 | 32.600 | 978.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 48 | 32.733 | 982.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 32.800 | 984.0 | pop | card 16 | -19 | -25.0 | -39.8 | +0.00 |
| 50 | 34.500 | 1035.0 | amb_golden (bed, integrated) | evening at the falls | -24 | -24.0 | -38.8 | +0.00 |
| 51 | 34.633 | 1039.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.8 | +0.00 |
| 52 | 36.933 | 1108.0 | chime | still standing | -21 | -27.0 | -41.8 | +0.00 |
