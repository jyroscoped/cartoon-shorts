# lawnchair - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/lawnchair/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,347,200 samples = 69.733 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -10.0 LUFS, max short-term -13.3 LUFS
- Stems: voice -15.0 LUFS, music -25.4 LUFS, sfx -36.4 LUFS (voice gain +5.84 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 4.67 dB, active (>0.1 dB) on 13.09 % of samples, >0.5 dB on 4.88 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.6 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.53 | -14.8 | -24.8 | -37.5 | -24.6 | 9.8 | 9.6 | 6.2 |
| dream+eyes (2-3) | 2.53-6.37 | -15.1 | -25.6 | -38.7 | -25.4 | 10.3 | 10.3 | 5.9 |
| store (4) | 6.37-10.93 | -14.8 | -25.3 | -40.2 | -25.2 | 10.4 | 11.2 | 4.7 |
| tying (5-6) | 10.93-16.27 | -15.4 | -25.4 | -37.0 | -25.1 | 9.7 | 10.0 | 4.3 |
| plan (7) | 16.27-19.43 | -14.6 | -25.1 | -39.2 | -25.0 | 10.3 | 8.8 | 5.1 |
| rope+launch (8-9) | 19.43-22.37 | -13.3 | -23.3 | -32.3 | -22.9 | 9.7 | 9.1 | 4.0 |
| why (10) | 22.37-25.97 | -15.2 | -26.7 | -37.8 | -26.4 | 11.2 | 11.4 | 6.2 |
| pool (11-12) | 25.97-30.63 | -14.7 | -25.2 | -35.5 | -24.9 | 10.2 | 11.2 | 6.3 |
| climb (13) | 30.63-33.27 | -14.6 | -24.6 | -38.5 | -24.4 | 9.8 | 10.0 | 3.4 |
| cold+pilots (14-16) | 33.27-37.77 | -15.1 | -26.7 | -37.1 | -26.7 | 11.5 | 12.9 | 6.5 |
| down (17) | 37.77-40.30 | -14.8 | -25.7 | -38.8 | -25.5 | 10.8 | 10.4 | 4.4 |
| gun (18-19) | 40.30-45.37 | -14.4 | -24.9 | -32.1 | -25.2 | 10.8 | 10.8 | 7.2 |
| sink (20) | 45.37-48.30 | -14.6 | -25.6 | -40.4 | -25.4 | 10.8 | 11.5 | 6.2 |
| wires+dark (21-22) | 48.30-51.33 | -14.5 | -25.5 | -32.1 | -25.5 | 11.0 | 13.7 | 6.9 |
| police (23) | 51.33-54.33 | -15.2 | -26.2 | -37.1 | -26.4 | 11.3 | 11.4 | 9.1 |
| law (24-25) | 54.33-60.37 | -15.0 | -25.5 | -37.5 | -25.4 | 10.4 | 11.5 | 7.0 |
| museum+press (26-27) | 60.37-65.90 | -15.1 | -25.1 | -39.7 | -25.0 | 9.9 | 12.5 | 3.5 |
| ending (28) | 65.90-69.73 | -14.4 | -24.4 | -40.1 | -24.3 | 9.9 | 9.2 | 3.9 |

## Music map (original floating waltz, D major, 3/4, 152 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, dream -10.5, store -10.5, tying -10.0, plan -10.5, launch -10.0, why -11.5, pool -10.5, climb -10.0, cold -11.5, down -11.0, gun -10.5, sink -11.0, wires -11.0, police -11.0, law -10.5, museum -10.0, ending -10.0. Applied section gains (dB): hook -9.5, dream -10.0, store -6.7, tying -11.1, plan -8.7, launch -11.3, why -9.1, pool -9.3, climb -8.7, cold -5.8, down -7.0, gun -4.2, sink -10.3, wires -7.7, police -5.6, law -4.7, museum -8.7, ending -10.1.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the waltz on fife over oom-pah-pah, a cymbal as the picture opens to all the balloons, glock on 'sky' |
| 2.58 | 77 | dream: the tune on musicbox, glock on 'fly', a falling sour stab on 'good enough' |
| 6.41 | 192 | store: the tune on pluck over brushes, a small chord on 'balloons' |
| 12.38 | 372 | tying: the full waltz with horn, a scale climbing as the balloons join, a chord on 'Jeep' |
| 16.31 | 489 | plan: a lazy vibes waltz |
| 19.92 | 597 | launch: a snare tremble, silence when the rope snaps, then the band and a racing scale |
| 22.41 | 672 | why: pads and a slow pluck figure, a push chord on 'shoves', a run upward |
| 26.01 | 780 | pool: pluck waltz, it holds its breath under water, a bright chord on 'go'; the band for forty-two beach balls |
| 30.67 | 920 | climb: horn waltz, then an open B flat to D as he comes out above the clouds |
| 33.31 | 999 | cold: a shivering glock over D minor; a stiff pluck for the pilots, a pause for 'a man in a', a chord on 'chair' |
| 37.81 | 1134 | down: minor pads, a sagging tuba on 'down', an idea on 'balloons' |
| 40.34 | 1210 | gun: tiptoe pluck with holes for the pops, the waltz on 'it worked', dead stop on 'dropped' |
| 45.41 | 1362 | sink: the tune slow on soft horn |
| 48.34 | 1450 | wires: a snare tremble into the sparks; a parlour waltz that dies when the lights go out |
| 51.37 | 1541 | police: the tune on pluck, silence, three low tuba steps on 'waiting' |
| 54.37 | 1631 | law: the tune pompous and low, a puzzled pluck through the law books that stops on 'which', a stab on 'fined' |
| 60.41 | 1812 | museum: noble horn, glock on 'Smithsonian'; a light waltz for the reporters, pads under his answer, silence after 'around' |
| 65.94 | 1978 | ending: vibes, then the full waltz as the picture opens, a warm D major button after 'flew' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -15.0 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_hook (bed, integrated) | open wind over the city (hook) | -29 | -29.0 | -44.0 | +0.00 |
| 2 | 0.067 | 2.0 | creak | the chair swings | -18 | -24.0 | -39.0 | +0.00 |
| 3 | 0.333 | 10.0 | gull | a startled gull | -18 | -24.0 | -39.0 | +0.00 |
| 4 | 0.633 | 19.0 | squeak | the balloons rub together | -18 | -24.0 | -39.0 | +0.00 |
| 5 | 1.367 | 41.0 | pullback | back to all the balloons | -15 | -21.0 | -36.0 | +0.00 |
| 6 | 2.400 | 72.0 | amb_yard (bed, integrated) | the garden (shot 2) | -31 | -31.0 | -46.0 | +0.00 |
| 7 | 2.533 | 76.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -30.0 | +0.00 |
| 8 | 3.333 | 100.0 | toy | the toy plane dips and climbs | -21 | -27.0 | -42.0 | +0.00 |
| 9 | 4.167 | 125.0 | chime | fly: a sparkle | -17 | -23.0 | -38.0 | +0.00 |
| 10 | 4.633 | 139.0 | amb_rooms (bed, integrated) | eye test and store (shots 3-4) | -35 | -35.0 | -50.0 | +0.00 |
| 11 | 4.767 | 143.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -40.0 | +0.00 |
| 12 | 5.700 | 171.0 | no | not good enough: the cross | -13 | -19.0 | -34.0 | +0.00 |
| 13 | 6.367 | 191.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -40.0 | +0.00 |
| 14 | 6.567 | 197.0 | steps | he walks in | -21 | -27.0 | -42.0 | +0.00 |
| 15 | 6.867 | 206.0 | steps | he walks in | -21 | -27.0 | -42.0 | +0.00 |
| 16 | 7.167 | 215.0 | steps | he walks in | -21 | -27.0 | -42.0 | +0.00 |
| 17 | 7.467 | 224.0 | steps | he walks in | -21 | -27.0 | -42.0 | +0.00 |
| 18 | 7.767 | 233.0 | steps | he walks in | -21 | -27.0 | -42.0 | +0.00 |
| 19 | 9.567 | 287.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 20 | 9.600 | 288.0 | coins | he pays | -17 | -23.0 | -38.0 | +0.00 |
| 21 | 10.033 | 301.0 | squeak | out comes a limp balloon | -15 | -21.0 | -36.0 | +0.00 |
| 22 | 10.800 | 324.0 | amb_evening (bed, integrated) | the garden in the evening (shots 5-6) | -32 | -32.0 | -47.0 | +0.00 |
| 23 | 10.933 | 328.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -40.0 | +0.00 |
| 24 | 11.000 | 330.0 | hiss | helium | -19 | -25.0 | -40.0 | +0.00 |
| 25 | 11.367 | 341.0 | squeak | taller than him: '!' | -14 | -20.0 | -35.0 | +0.00 |
| 26 | 12.433 | 373.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 27 | 12.567 | 377.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 28 | 12.700 | 381.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 29 | 12.833 | 385.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 30 | 12.967 | 389.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 31 | 13.100 | 393.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 32 | 13.233 | 397.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 33 | 13.367 | 401.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 34 | 13.500 | 405.0 | bonk | one more balloon joins | -18 | -24.0 | -39.0 | +0.00 |
| 35 | 14.767 | 443.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 36 | 14.833 | 445.0 | rope | the rope is pulled tight | -17 | -23.0 | -38.0 | +0.00 |
| 37 | 15.800 | 474.0 | jeep | his Jeep: two pats on the bonnet | -15 | -21.0 | -36.0 | +0.00 |
| 38 | 16.133 | 484.0 | amb_morning (bed, integrated) | the garden in the morning (shots 7-8) | -31 | -31.0 | -46.0 | +0.00 |
| 39 | 16.267 | 488.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -40.0 | +0.00 |
| 40 | 16.333 | 490.0 | pop | the thought pops up | -18 | -24.0 | -39.0 | +0.00 |
| 41 | 16.900 | 507.0 | float | floating gently | -19 | -25.0 | -40.0 | +0.00 |
| 42 | 18.400 | 552.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 43 | 18.667 | 560.0 | bite | a bite | -14 | -20.0 | -35.0 | +0.00 |
| 44 | 18.867 | 566.0 | chime | perfect | -21 | -27.0 | -42.0 | +0.00 |
| 45 | 19.467 | 584.0 | fray | strands ping apart | -14 | -20.0 | -35.0 | +0.00 |
| 46 | 19.933 | 598.0 | snap | the rope snaps | -7 | -13.0 | -28.0 | +0.00 |
| 47 | 20.367 | 611.0 | amb_launch (bed, integrated) | wind rushing past (shot 9) | -27 | -27.0 | -42.0 | +0.00 |
| 48 | 20.500 | 615.0 | launch | and he is gone | -10 | -16.0 | -31.0 | +0.00 |
| 49 | 20.900 | 627.0 | gasp | the neighbours | -19 | -25.0 | -40.0 | +0.00 |
| 50 | 21.200 | 636.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 51 | 21.200 | 636.0 | yell | he yells | -16 | -22.0 | -37.0 | +0.00 |
| 52 | 22.233 | 667.0 | amb_why (bed, integrated) | a calm garden (shot 10) | -34 | -34.0 | -49.0 | +0.00 |
| 53 | 22.367 | 671.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -40.0 | +0.00 |
| 54 | 23.000 | 690.0 | tip | the scale tips | -17 | -23.0 | -38.0 | +0.00 |
| 55 | 23.400 | 702.0 | ting | up it goes | -20 | -26.0 | -41.0 | +0.00 |
| 56 | 24.100 | 723.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 57 | 24.200 | 726.0 | pop | air people pop in | -22 | -28.0 | -43.0 | +0.00 |
| 58 | 24.300 | 729.0 | pop | air people pop in | -22 | -28.0 | -43.0 | +0.00 |
| 59 | 24.400 | 732.0 | pop | air people pop in | -22 | -28.0 | -43.0 | +0.00 |
| 60 | 24.500 | 735.0 | pop | air people pop in | -22 | -28.0 | -43.0 | +0.00 |
| 61 | 24.633 | 739.0 | heave | a shove | -12 | -18.0 | -33.0 | +0.00 |
| 62 | 25.400 | 762.0 | heave | and upward | -17 | -23.0 | -38.0 | +0.00 |
| 63 | 25.833 | 775.0 | amb_pool (bed, integrated) | the pool (shot 11) | -31 | -31.0 | -46.0 | +0.00 |
| 64 | 26.967 | 809.0 | squeak | pushing the ball down | -17 | -23.0 | -38.0 | +0.00 |
| 65 | 27.267 | 818.0 | bubbles | under water | -16 | -22.0 | -37.0 | +0.00 |
| 66 | 28.500 | 855.0 | whoop | it shoots out | -9 | -15.0 | -30.0 | +0.00 |
| 67 | 28.767 | 863.0 | amb_sky (bed, integrated) | climbing (shots 12-13) | -29 | -29.0 | -44.0 | +0.00 |
| 68 | 29.300 | 879.0 | flip | balloons turn into beach balls | -20 | -26.0 | -41.0 | +0.00 |
| 69 | 29.333 | 880.0 | flip | balloons turn into beach balls | -20 | -26.0 | -41.0 | +0.00 |
| 70 | 29.367 | 881.0 | flip | balloons turn into beach balls | -20 | -26.0 | -41.0 | +0.00 |
| 71 | 29.400 | 882.0 | flip | balloons turn into beach balls | -20 | -26.0 | -41.0 | +0.00 |
| 72 | 29.433 | 883.0 | flip | balloons turn into beach balls | -20 | -26.0 | -41.0 | +0.00 |
| 73 | 29.467 | 884.0 | flip | balloons turn into beach balls | -20 | -26.0 | -41.0 | +0.00 |
| 74 | 29.500 | 885.0 | flip | balloons turn into beach balls | -20 | -26.0 | -41.0 | +0.00 |
| 75 | 30.633 | 919.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -40.0 | +0.00 |
| 76 | 30.767 | 923.0 | gull | gulls left behind | -18 | -24.0 | -39.0 | +0.00 |
| 77 | 31.400 | 942.0 | gull | another | -21 | -27.0 | -42.0 | +0.00 |
| 78 | 32.133 | 964.0 | rise | through the clouds | -16 | -22.0 | -37.0 | +0.00 |
| 79 | 32.133 | 964.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 80 | 33.133 | 994.0 | amb_cold (bed, integrated) | freezing wind (shot 14) | -28 | -28.0 | -43.0 | +0.00 |
| 81 | 33.400 | 1002.0 | teeth | chattering teeth | -18 | -24.0 | -39.0 | +0.00 |
| 82 | 34.467 | 1034.0 | shiver | a shiver and a tinkle of ice | -17 | -23.0 | -38.0 | +0.00 |
| 83 | 35.067 | 1052.0 | amb_cockpit (bed, integrated) | in the cockpit (shot 15) | -31 | -31.0 | -46.0 | +0.00 |
| 84 | 35.800 | 1074.0 | double | the pilots look again: '!' | -16 | -22.0 | -37.0 | +0.00 |
| 85 | 36.333 | 1090.0 | radio | on the radio | -17 | -23.0 | -38.0 | +0.00 |
| 86 | 36.667 | 1100.0 | amb_high (bed, integrated) | three miles up (shots 16-19) | -29 | -29.0 | -44.0 | +0.00 |
| 87 | 36.667 | 1100.0 | jet | the airliner goes by | -12 | -18.0 | -33.0 | +0.00 |
| 88 | 38.667 | 1160.0 | gulp | a long way down | -18 | -24.0 | -39.0 | +0.00 |
| 89 | 39.167 | 1175.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 90 | 39.533 | 1186.0 | idea | an idea | -16 | -22.0 | -37.0 | +0.00 |
| 91 | 40.733 | 1222.0 | pull | out comes the pellet gun | -17 | -23.0 | -38.0 | +0.00 |
| 92 | 41.533 | 1246.0 | click | click | -15 | -21.0 | -36.0 | +0.00 |
| 93 | 42.133 | 1264.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 94 | 42.567 | 1277.0 | balloon_pop | a balloon bursts | -7 | -13.0 | -28.0 | +0.00 |
| 95 | 43.100 | 1293.0 | balloon_pop | a balloon bursts | -7 | -13.0 | -28.0 | +0.00 |
| 96 | 43.400 | 1302.0 | balloon_pop | a balloon bursts | -7 | -13.0 | -28.0 | +0.00 |
| 97 | 43.733 | 1312.0 | chime | it worked | -16 | -22.0 | -37.0 | +0.00 |
| 98 | 44.533 | 1336.0 | fall | the gun falls away | -14 | -20.0 | -35.0 | +0.00 |
| 99 | 45.233 | 1357.0 | amb_sink (bed, integrated) | a soft evening wind (shot 20) | -32 | -32.0 | -47.0 | +0.00 |
| 100 | 45.367 | 1361.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -40.0 | +0.00 |
| 101 | 45.567 | 1367.0 | creak | only the chair creaks | -17 | -23.0 | -38.0 | +0.00 |
| 102 | 46.467 | 1394.0 | creak | again | -19 | -25.0 | -40.0 | +0.00 |
| 103 | 47.233 | 1417.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 104 | 47.767 | 1433.0 | sag | sinking | -19 | -25.0 | -40.0 | +0.00 |
| 105 | 48.167 | 1445.0 | amb_street (bed, integrated) | the street at dusk (shot 21) | -32 | -32.0 | -47.0 | +0.00 |
| 106 | 49.000 | 1470.0 | zap | into the power lines | -8 | -14.0 | -29.0 | +0.00 |
| 107 | 49.233 | 1477.0 | zap | and again | -13 | -19.0 | -34.0 | +0.00 |
| 108 | 49.833 | 1495.0 | amb_living (bed, integrated) | the neighbours' room (shot 22) | -33 | -33.0 | -48.0 | +0.00 |
| 109 | 50.133 | 1504.0 | tv | the neighbours laugh at the television | -22 | -28.0 | -43.0 | +0.00 |
| 110 | 50.767 | 1523.0 | dark | the lights go out | -10 | -16.0 | -31.0 | +0.00 |
| 111 | 50.967 | 1529.0 | pop | a '?' | -20 | -26.0 | -41.0 | +0.00 |
| 112 | 51.200 | 1536.0 | amb_police (bed, integrated) | the dark street (shot 23) | -32 | -32.0 | -47.0 | +0.00 |
| 113 | 51.567 | 1547.0 | rope | down the rope | -18 | -24.0 | -39.0 | +0.00 |
| 114 | 52.100 | 1563.0 | land | two feet on the ground | -15 | -21.0 | -36.0 | +0.00 |
| 115 | 52.400 | 1572.0 | chime | without a scratch | -17 | -23.0 | -38.0 | +0.00 |
| 116 | 53.067 | 1592.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 117 | 53.100 | 1593.0 | siren | the police | -15 | -21.0 | -36.0 | +0.00 |
| 118 | 53.767 | 1613.0 | pop | '!' | -19 | -25.0 | -40.0 | +0.00 |
| 119 | 54.200 | 1626.0 | amb_office (bed, integrated) | the officials' office: a clock (shots 24-25) | -34 | -34.0 | -49.0 | +0.00 |
| 120 | 54.333 | 1630.0 | whoosh_xfade | crossfade into shot 24 | -19 | -25.0 | -40.0 | +0.00 |
| 121 | 55.333 | 1660.0 | knock | a knuckle on the desk | -16 | -22.0 | -37.0 | +0.00 |
| 122 | 56.200 | 1686.0 | knock | the law | -16 | -22.0 | -37.0 | +0.00 |
| 123 | 56.833 | 1705.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 124 | 56.967 | 1709.0 | page | leafing through the law books | -18 | -24.0 | -39.0 | +0.00 |
| 125 | 57.200 | 1716.0 | page | leafing through the law books | -18 | -24.0 | -39.0 | +0.00 |
| 126 | 57.433 | 1723.0 | page | leafing through the law books | -18 | -24.0 | -39.0 | +0.00 |
| 127 | 57.667 | 1730.0 | page | leafing through the law books | -18 | -24.0 | -39.0 | +0.00 |
| 128 | 57.867 | 1736.0 | pop | which one? a '?' | -17 | -23.0 | -38.0 | +0.00 |
| 129 | 58.433 | 1753.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 130 | 58.667 | 1760.0 | stamp | fined | -13 | -19.0 | -34.0 | +0.00 |
| 131 | 59.533 | 1786.0 | coins | he pays up | -16 | -22.0 | -37.0 | +0.00 |
| 132 | 60.233 | 1807.0 | amb_museum (bed, integrated) | the museum hall (shot 26) | -31 | -31.0 | -46.0 | +0.00 |
| 133 | 60.367 | 1811.0 | whoosh_xfade | crossfade into shot 26 | -19 | -25.0 | -40.0 | +0.00 |
| 134 | 61.667 | 1850.0 | sparkle | in the Smithsonian | -15 | -21.0 | -36.0 | +0.00 |
| 135 | 62.333 | 1870.0 | amb_press (bed, integrated) | reporters in the garden (shot 27) | -32 | -32.0 | -47.0 | +0.00 |
| 136 | 62.467 | 1874.0 | whoosh_xfade | crossfade into shot 27 | -19 | -25.0 | -40.0 | +0.00 |
| 137 | 62.667 | 1880.0 | camera | a camera flash | -18 | -24.0 | -39.0 | +0.00 |
| 138 | 63.000 | 1890.0 | camera | a camera flash | -18 | -24.0 | -39.0 | +0.00 |
| 139 | 63.267 | 1898.0 | camera | a camera flash | -18 | -24.0 | -39.0 | +0.00 |
| 140 | 63.600 | 1908.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -41.0 | +0.00 |
| 141 | 65.333 | 1960.0 | laugh | the reporters laugh | -20 | -26.0 | -41.0 | +0.00 |
| 142 | 65.767 | 1973.0 | amb_end (bed, integrated) | a warm wind at sunset (shot 28) | -31 | -31.0 | -46.0 | +0.00 |
| 143 | 65.900 | 1977.0 | whoosh_xfade | crossfade into shot 28 | -19 | -25.0 | -40.0 | +0.00 |
| 144 | 66.133 | 1984.0 | bite | the last sandwich | -15 | -21.0 | -36.0 | +0.00 |
| 145 | 67.367 | 2021.0 | pullback | back to all the balloons | -17 | -23.0 | -38.0 | +0.00 |
| 146 | 68.667 | 2060.0 | gull | one last gull | -17 | -23.0 | -38.0 | +0.00 |
