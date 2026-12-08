# pendulum - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/pendulum/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,264,000 samples = 68.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -9.9 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.7 LUFS, music -25.4 LUFS, sfx -41.2 LUFS (voice gain +6.15 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.95 dB, active (>0.1 dB) on 16.68 % of samples, >0.5 dB on 7.54 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.07 | -13.8 | -24.3 | -43.2 | -24.3 | 10.4 | 10.0 | 2.5 |
| setup (2-7) | 2.07-19.17 | -14.8 | -25.8 | -42.2 | -25.7 | 10.9 | 10.7 | 6.3 |
| invite (8-11) | 19.17-31.00 | -14.3 | -24.8 | -42.1 | -24.8 | 10.5 | 10.1 | 6.1 |
| turn (12-13) | 31.00-37.33 | -15.0 | -26.0 | -43.9 | -25.9 | 10.9 | 10.7 | 6.8 |
| explain (14-18) | 37.33-52.60 | -14.8 | -26.5 | -43.0 | -26.4 | 11.6 | 11.8 | 7.2 |
| watch (19) | 52.60-56.33 | -14.2 | -24.7 | -41.4 | -24.6 | 10.4 | 10.2 | 7.3 |
| museum (20-21) | 56.33-62.20 | -14.3 | -24.8 | -37.0 | -24.6 | 10.3 | 9.7 | 5.9 |
| ending (22) | 62.20-68.00 | -15.3 | -24.0 | -44.4 | -23.9 | 8.6 | 10.1 | 6.6 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, setup -11.0, invite -10.5, turn -11.0, explain -12.0, watch -10.5, museum -10.5, ending -10.0. Applied section gains (dB): hook -10.8, setup -11.5, invite -8.8, turn -11.6, explain -12.0, watch -10.1, museum -7.6, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a G pad and a ticking pluck, bar 1 on musicbox, a roll into the flash |
| 2.12 | 64 | setup: the tune on vibes over a swinging pluck for the idea and the cellar, glock on 'idea'; a stab on 'Pantheon', bars 5-8 on horn under the long wire, glock on 'pin' |
| 19.22 | 576 | invite: the tune on fife over a light oom-pah for the invitations, glock on 'turn'; the tune slow on plucks under the sand ring, a creeping climb on 'each new line', a D7 stab on 'right'; silence for 'Nobody touched it' |
| 30.50 | 915 | turn: a low drum on 'turning', hopeful plucks on 'luckily', a falling stab on 'unluckily', an eerie climb as the hall turns, a horn sag on 'turning' |
| 37.43 | 1123 | explain: the tune on vibes over soft pads and a pluck under the cards and the office chair, glock on 'yo-yo', 'chair' and 'Paris', a drum on 'thirty-two' |
| 52.65 | 1580 | watch: bars 5-8 on horn over the oom-pah as the people watch, glock on 'watch' |
| 56.38 | 1692 | museum: bars 1-2 softly on musicbox, a climb on the old wire, a hit on 'snapped', a big low stab and timpani on 'crashed' |
| 62.25 | 1868 | ending: the tune home on horn and fife from 'a hundred and fifty years', a stab and cymbal on 'won', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_hall (bed, integrated) | the Pantheon hall: stone room tone, a hushed crowd | -32 | -32.0 | -46.7 | +0.00 |
| 2 | 0.200 | 6.0 | swing | the ball swings past | -22 | -28.0 | -42.7 | +0.00 |
| 3 | 1.433 | 43.0 | swing | and back | -22 | -28.0 | -42.7 | +0.00 |
| 4 | 1.933 | 58.0 | amb_cellar (bed, integrated) | the cellar: room tone, a drip | -34 | -34.0 | -48.7 | +0.00 |
| 5 | 2.067 | 62.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 6 | 5.167 | 155.0 | ding | the idea bulb | -20 | -26.0 | -40.7 | +0.00 |
| 7 | 5.667 | 170.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.7 | +0.00 |
| 8 | 5.933 | 178.0 | clunk | the heavy ball hung up | -19 | -25.0 | -39.7 | +0.00 |
| 9 | 6.967 | 209.0 | zip | the wire pulled taut | -22 | -28.0 | -42.7 | +0.00 |
| 10 | 7.900 | 237.0 | tick | a soft tick at the end of each swing | -25 | -31.0 | -45.7 | +0.00 |
| 11 | 8.900 | 267.0 | tick | a soft tick at the end of each swing | -25 | -31.0 | -45.7 | +0.00 |
| 12 | 9.800 | 294.0 | amb_obs (bed, integrated) | the Observatory hall: quiet room | -34 | -34.0 | -48.7 | +0.00 |
| 13 | 9.933 | 298.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.7 | +0.00 |
| 14 | 10.200 | 306.0 | tick | a soft tick at the end of each swing | -25 | -31.0 | -45.7 | +0.00 |
| 15 | 11.333 | 340.0 | tick | a soft tick at the end of each swing | -25 | -31.0 | -45.7 | +0.00 |
| 16 | 11.367 | 341.0 | amb_square (bed, integrated) | a Paris square: street, birds | -31 | -31.0 | -45.7 | +0.00 |
| 17 | 11.500 | 345.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.7 | +0.00 |
| 18 | 11.967 | 359.0 | chime | the dome reveal | -21 | -27.0 | -41.7 | +0.00 |
| 19 | 12.900 | 387.0 | bell | a far church bell | -26 | -32.0 | -46.7 | +0.00 |
| 20 | 14.700 | 441.0 | amb_hall (bed, integrated) | the Pantheon hall: stone room tone, a hushed crowd | -32 | -32.0 | -46.7 | +0.00 |
| 21 | 14.833 | 445.0 | whoosh_xfade | crossfade into shot 7 | -18 | -24.0 | -38.7 | +0.00 |
| 22 | 14.933 | 448.0 | creak | the long wire creaks | -23 | -29.0 | -43.7 | +0.00 |
| 23 | 16.967 | 509.0 | clunk | the heavy ball | -19 | -25.0 | -39.7 | +0.00 |
| 24 | 18.133 | 544.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 25 | 18.200 | 546.0 | ting | the pin glints | -21 | -27.0 | -41.7 | +0.00 |
| 26 | 19.033 | 571.0 | amb_square (bed, integrated) | a Paris square: street, birds | -31 | -31.0 | -45.7 | +0.00 |
| 27 | 19.167 | 575.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.7 | +0.00 |
| 28 | 19.533 | 586.0 | flutter | invitations fluttering out | -20 | -26.0 | -40.7 | +0.00 |
| 29 | 20.867 | 626.0 | pop | the card | -19 | -25.0 | -39.7 | +0.00 |
| 30 | 21.867 | 656.0 | chime | 'see the Earth turn' | -21 | -27.0 | -41.7 | +0.00 |
| 31 | 22.200 | 666.0 | amb_hall (bed, integrated) | the Pantheon hall: stone room tone, a hushed crowd | -32 | -32.0 | -46.7 | +0.00 |
| 32 | 22.333 | 670.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.7 | +0.00 |
| 33 | 23.133 | 694.0 | swing_tick | a soft tick at the end of each swing | -26 | -32.0 | -46.7 | +0.00 |
| 34 | 24.900 | 747.0 | scratch | the pin scratches a line in the sand | -21 | -27.0 | -41.7 | +0.00 |
| 35 | 25.133 | 754.0 | swing_tick | a soft tick at the end of each swing | -26 | -32.0 | -46.7 | +0.00 |
| 36 | 25.367 | 761.0 | scratch | the pin scratches a line in the sand | -21 | -27.0 | -41.7 | +0.00 |
| 37 | 26.233 | 787.0 | scratch | the pin scratches a line in the sand | -21 | -27.0 | -41.7 | +0.00 |
| 38 | 26.933 | 808.0 | scratch | the pin scratches a line in the sand | -21 | -27.0 | -41.7 | +0.00 |
| 39 | 27.133 | 814.0 | swing_tick | a soft tick at the end of each swing | -26 | -32.0 | -46.7 | +0.00 |
| 40 | 27.267 | 818.0 | pop | a tiny bit to the right | -22 | -28.0 | -42.7 | +0.00 |
| 41 | 28.000 | 840.0 | scratch | the pin scratches a line in the sand | -21 | -27.0 | -41.7 | +0.00 |
| 42 | 28.900 | 867.0 | murmur | the crowd mutters | -22 | -28.0 | -42.7 | +0.00 |
| 43 | 30.100 | 903.0 | boing | the no-hand cross pops up | -20 | -26.0 | -40.7 | +0.00 |
| 44 | 32.567 | 977.0 | ding | doing exactly what pendulums do | -22 | -28.0 | -42.7 | +0.00 |
| 45 | 34.333 | 1030.0 | gasp | the crowd gasps | -19 | -25.0 | -39.7 | +0.00 |
| 46 | 35.233 | 1057.0 | turn | the hall turning: a slow low rumble | -27 | -33.0 | -47.7 | +0.00 |
| 47 | 37.200 | 1116.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 48 | 37.333 | 1120.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 49 | 37.400 | 1122.0 | pop | card 14 | -18 | -24.0 | -38.7 | +0.00 |
| 50 | 40.267 | 1208.0 | amb_office (bed, integrated) | an office: room tone, a typewriter | -34 | -34.0 | -48.7 | +0.00 |
| 51 | 40.400 | 1212.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 52 | 40.500 | 1215.0 | chair | the office chair squeaking round | -25 | -31.0 | -45.7 | +0.00 |
| 53 | 42.867 | 1286.0 | whir | the yo-yo spins | -23 | -29.0 | -43.7 | +0.00 |
| 54 | 43.200 | 1296.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 55 | 43.333 | 1300.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.7 | +0.00 |
| 56 | 43.400 | 1302.0 | pop | card 16 | -18 | -24.0 | -38.7 | +0.00 |
| 57 | 46.667 | 1400.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 58 | 46.733 | 1402.0 | pop | card 17 | -18 | -24.0 | -38.7 | +0.00 |
| 59 | 48.600 | 1458.0 | swish | the card turns to the Earth | -21 | -27.0 | -41.7 | +0.00 |
| 60 | 49.233 | 1477.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.7 | +0.00 |
| 61 | 49.300 | 1479.0 | pop | card 18 | -18 | -24.0 | -38.7 | +0.00 |
| 62 | 50.800 | 1524.0 | clock | a clock ticking the hours | -24 | -30.0 | -44.7 | +0.00 |
| 63 | 52.467 | 1574.0 | amb_hall (bed, integrated) | the Pantheon hall: stone room tone, a hushed crowd | -32 | -32.0 | -46.7 | +0.00 |
| 64 | 52.600 | 1578.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.7 | +0.00 |
| 65 | 54.667 | 1640.0 | ooh | the crowd ooohs | -21 | -27.0 | -41.7 | +0.00 |
| 66 | 55.033 | 1651.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 67 | 55.100 | 1653.0 | scratch | a scratch | -20 | -26.0 | -40.7 | +0.00 |
| 68 | 55.733 | 1672.0 | scratch | and another | -20 | -26.0 | -40.7 | +0.00 |
| 69 | 56.200 | 1686.0 | amb_museum (bed, integrated) | the museum: hushed hall | -33 | -33.0 | -47.7 | +0.00 |
| 70 | 56.333 | 1690.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.7 | +0.00 |
| 71 | 56.533 | 1696.0 | tick | a soft tick at the end of each swing | -27 | -33.0 | -47.7 | +0.00 |
| 72 | 57.867 | 1736.0 | tick | a soft tick at the end of each swing | -27 | -33.0 | -47.7 | +0.00 |
| 73 | 59.200 | 1776.0 | tick | a soft tick at the end of each swing | -27 | -33.0 | -47.7 | +0.00 |
| 74 | 59.433 | 1783.0 | creak | the old wire straining | -23 | -29.0 | -43.7 | +0.00 |
| 75 | 60.067 | 1802.0 | snap | the wire snaps | -13 | -19.0 | -33.7 | +0.00 |
| 76 | 60.900 | 1827.0 | crash | the ball smashes into the marble | -10 | -16.0 | -30.7 | +0.00 |
| 77 | 61.467 | 1844.0 | crack | the floor cracks | -18 | -24.0 | -38.7 | +0.00 |
| 78 | 62.067 | 1862.0 | amb_golden (bed, integrated) | the museum at golden hour | -34 | -34.0 | -48.7 | +0.00 |
| 79 | 62.200 | 1866.0 | whoosh_xfade | crossfade into shot 22 | -18 | -24.0 | -38.7 | +0.00 |
| 80 | 62.533 | 1876.0 | roll | the ball rocks to rest | -24 | -30.0 | -44.7 | +0.00 |
| 81 | 66.200 | 1986.0 | bonk | the floor won: a last crack | -16 | -22.0 | -36.7 | +0.00 |
