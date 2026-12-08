# rotor - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/rotor/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,328,000 samples = 69.333 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.3 LU, max momentary -9.9 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.8 LUFS, music -25.4 LUFS, sfx -40.1 LUFS (voice gain +5.95 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.74 dB, active (>0.1 dB) on 16.52 % of samples, >0.5 dB on 7.75 %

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
| hook (1) | 0.00-3.90 | -15.2 | -25.5 | -40.3 | -25.4 | 10.2 | 8.9 | 3.6 |
| harbour (2-6) | 3.90-18.40 | -14.7 | -25.2 | -40.6 | -25.0 | 10.4 | 9.7 | 6.1 |
| voyage (7-9) | 18.40-25.53 | -14.6 | -24.6 | -39.7 | -24.4 | 9.9 | 9.6 | 5.0 |
| luck (10-11) | 25.53-30.87 | -14.7 | -25.7 | -41.4 | -25.6 | 10.9 | 11.0 | 6.5 |
| cards (12-16) | 30.87-45.67 | -14.8 | -26.3 | -41.0 | -26.2 | 11.3 | 11.0 | 6.3 |
| forward (17-18) | 45.67-54.03 | -14.6 | -25.1 | -39.8 | -25.0 | 10.4 | 9.3 | 3.5 |
| down (19-20) | 54.03-59.77 | -14.7 | -25.7 | -40.6 | -25.5 | 10.9 | 11.0 | 7.3 |
| end (21-22) | 59.77-69.33 | -14.8 | -24.8 | -40.3 | -24.7 | 9.9 | 9.9 | 6.7 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, harbour -10.5, voyage -10.0, luck -11.0, explain -12.0, forward -10.5, down -11.0, finale -10.0. Applied section gains (dB): hook -12.0, harbour -10.0, voyage -11.2, luck -9.8, explain -12.0, forward -9.6, down -10.0, finale -11.2.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a D pad and walking plucks, the first bars on musicbox, a falling glock as the sails drop on 'off', a roll into the flash |
| 3.95 | 118 | harbour: the tune on horn over a light oom-pah as the towers rise, a stab and cymbal on 'chimneys', glock on the names; a whirring pluck figure for the little motors; two dry hits on 'no sails' and 'no oars', glock on 'towers'; a climb and a hit on 'stared' |
| 18.44 | 553 | voyage: the band sails away on the tune with a drive, fife joins over the North Sea, the horn rides the Atlantic, a glock rise and cymbal on 'New York' |
| 25.56 | 767 | luck: hopeful plucks and a breezy pad on 'luckily'; a falling stab on 'unluckily', a whirring figure for the motors, a horn sag on 'don't push' |
| 30.97 | 929 | explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'sideways', 'curves' and 'toward', a glock rise on 'tall as a house' |
| 45.72 | 1371 | forward: a drive and the climb of the tune on horn as the wind blows across, a stab and cymbal on 'forward'; plucks counting 'twelve tons', a run and a low thud on 'forty-five' |
| 54.08 | 1622 | down: bars 5-8 slow on horn as fuel gets cheap, a falling glock and a horn sag as the towers come down, the opening bars on musicbox as the sails come back; golden pads and a lone vibes cadence for the century |
| 59.80 | 1794 | finale: a timpani hit and a climb for 2018, the tune home on horn and fife over the oom-pah as the tanker's towers go up, glock on 'thirty metres'; a stab and cymbal after 'on', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_harbour (bed, integrated) | Kiel harbour: lapping, gulls, a breeze | -31 | -31.0 | -45.8 | +0.00 |
| 2 | 0.333 | 10.0 | gull | a gull over the harbour | -24 | -30.0 | -44.8 | +0.00 |
| 3 | 2.433 | 73.0 | canvas | the sails come down: canvas flapping, a rope running out | -17 | -23.0 | -37.8 | +0.00 |
| 4 | 2.900 | 87.0 | thump | the gaff lands on deck | -19 | -25.0 | -39.8 | +0.00 |
| 5 | 3.900 | 117.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 6 | 4.633 | 139.0 | rise | the towers rise out of the deck | -16 | -22.0 | -36.8 | +0.00 |
| 7 | 5.067 | 152.0 | clank | the towers lock in place | -17 | -23.0 | -37.8 | +0.00 |
| 8 | 5.267 | 158.0 | hum | the towers start humming round | -25 | -31.0 | -45.8 | +0.00 |
| 9 | 7.667 | 230.0 | hum | the towers humming | -24 | -30.0 | -44.8 | +0.00 |
| 10 | 7.667 | 230.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 11 | 8.400 | 252.0 | bell | the ship's bell | -22 | -28.0 | -42.8 | +0.00 |
| 12 | 10.900 | 327.0 | motor | the little electric motor whirring at the tower's foot | -21 | -27.0 | -41.8 | +0.00 |
| 13 | 10.900 | 327.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 14 | 12.033 | 361.0 | swish | the tower swishing round | -22 | -28.0 | -42.8 | +0.00 |
| 15 | 12.533 | 376.0 | swish | and round | -23 | -29.0 | -43.8 | +0.00 |
| 16 | 13.433 | 403.0 | hum | the towers humming | -26 | -32.0 | -46.8 | +0.00 |
| 17 | 13.433 | 403.0 | pop | the struck-out sail pops up | -18 | -24.0 | -38.8 | +0.00 |
| 18 | 14.033 | 421.0 | pop | the struck-out oar pops up | -18 | -24.0 | -38.8 | +0.00 |
| 19 | 16.033 | 481.0 | murmur | the quay crowd chattering | -27 | -33.0 | -47.8 | +0.00 |
| 20 | 17.767 | 533.0 | gasp | the crowd gasps | -18 | -24.0 | -38.8 | +0.00 |
| 21 | 18.800 | 564.0 | horn | the ship's horn | -19 | -25.0 | -39.8 | +0.00 |
| 22 | 19.167 | 575.0 | cheer | the crowd cheers her off | -21 | -27.0 | -41.8 | +0.00 |
| 23 | 19.667 | 590.0 | amb_sea (bed, integrated) | the open sea | -30 | -30.0 | -44.8 | +0.00 |
| 24 | 19.800 | 594.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.8 | +0.00 |
| 25 | 20.133 | 604.0 | bow_wave | the bow cutting a wave | -21 | -27.0 | -41.8 | +0.00 |
| 26 | 21.767 | 653.0 | whoosh_xfade | crossfade into shot 9 | -18 | -24.0 | -38.8 | +0.00 |
| 27 | 23.467 | 704.0 | swell | a big Atlantic swell | -19 | -25.0 | -39.8 | +0.00 |
| 28 | 24.533 | 736.0 | splash | spray over the bow | -21 | -27.0 | -41.8 | +0.00 |
| 29 | 24.700 | 741.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 30 | 24.767 | 743.0 | horn | a harbour horn far off | -22 | -28.0 | -42.8 | +0.00 |
| 31 | 25.400 | 762.0 | amb_deck (bed, integrated) | on deck: the swell and the towers humming | -30 | -30.0 | -44.8 | +0.00 |
| 32 | 25.900 | 777.0 | gust | a gust across the deck | -20 | -26.0 | -40.8 | +0.00 |
| 33 | 28.067 | 842.0 | motor | the motor whirring | -22 | -28.0 | -42.8 | +0.00 |
| 34 | 29.933 | 898.0 | boing | the arrow is struck out | -18 | -24.0 | -38.8 | +0.00 |
| 35 | 30.733 | 922.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 36 | 30.867 | 926.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.8 | +0.00 |
| 37 | 30.933 | 928.0 | pop | card 12 | -18 | -24.0 | -38.8 | +0.00 |
| 38 | 32.000 | 960.0 | wind | the wind arrows | -22 | -28.0 | -42.8 | +0.00 |
| 39 | 32.667 | 980.0 | shove | the tower shoved sideways | -19 | -25.0 | -39.8 | +0.00 |
| 40 | 33.467 | 1004.0 | kick | the boot kicks the ball | -17 | -23.0 | -37.8 | +0.00 |
| 41 | 33.467 | 1004.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.8 | +0.00 |
| 42 | 33.533 | 1006.0 | pop | card 13 | -18 | -24.0 | -38.8 | +0.00 |
| 43 | 34.500 | 1035.0 | curve | the ball curving through the air | -20 | -26.0 | -40.8 | +0.00 |
| 44 | 35.300 | 1059.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.8 | +0.00 |
| 45 | 35.367 | 1061.0 | pop | card 14 | -18 | -24.0 | -38.8 | +0.00 |
| 46 | 36.133 | 1084.0 | sweep | the air swept along | -21 | -27.0 | -41.8 | +0.00 |
| 47 | 38.433 | 1153.0 | bump | the air pushing against the ball | -22 | -28.0 | -42.8 | +0.00 |
| 48 | 39.367 | 1181.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.8 | +0.00 |
| 49 | 39.433 | 1183.0 | pop | card 15 | -18 | -24.0 | -38.8 | +0.00 |
| 50 | 39.700 | 1191.0 | rush | the air rushing past | -20 | -26.0 | -40.8 | +0.00 |
| 51 | 42.333 | 1270.0 | shove | the ball shoved toward it | -19 | -25.0 | -39.8 | +0.00 |
| 52 | 43.200 | 1296.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.8 | +0.00 |
| 53 | 43.267 | 1298.0 | pop | card 16 | -18 | -24.0 | -38.8 | +0.00 |
| 54 | 43.933 | 1318.0 | stretch | the ball stretches into a tower | -19 | -25.0 | -39.8 | +0.00 |
| 55 | 45.533 | 1366.0 | amb_sea (bed, integrated) | the open sea | -30 | -30.0 | -44.8 | +0.00 |
| 56 | 45.667 | 1370.0 | hum | the towers humming | -25 | -31.0 | -45.8 | +0.00 |
| 57 | 45.667 | 1370.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.8 | +0.00 |
| 58 | 45.867 | 1376.0 | gust | the wind across the towers | -18 | -24.0 | -38.8 | +0.00 |
| 59 | 47.700 | 1431.0 | surge | she surges forward: a whoosh and a bow wave | -16 | -22.0 | -36.8 | +0.00 |
| 60 | 48.233 | 1447.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 61 | 48.367 | 1451.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.8 | +0.00 |
| 62 | 48.433 | 1453.0 | pop | card 18 | -18 | -24.0 | -38.8 | +0.00 |
| 63 | 49.967 | 1499.0 | drum | a fuel drum | -21 | -27.0 | -41.8 | +0.00 |
| 64 | 50.367 | 1511.0 | drum | a fuel drum | -21 | -27.0 | -41.8 | +0.00 |
| 65 | 50.767 | 1523.0 | drum | a fuel drum | -21 | -27.0 | -41.8 | +0.00 |
| 66 | 51.733 | 1552.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 67 | 52.000 | 1560.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 68 | 52.267 | 1568.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 69 | 52.533 | 1576.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 70 | 52.800 | 1584.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 71 | 53.067 | 1592.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 72 | 53.333 | 1600.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 73 | 53.600 | 1608.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 74 | 53.867 | 1616.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 75 | 53.900 | 1617.0 | amb_harbour (bed, integrated) | Kiel harbour: lapping, gulls, a breeze | -31 | -31.0 | -45.8 | +0.00 |
| 76 | 54.033 | 1621.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.8 | +0.00 |
| 77 | 54.133 | 1624.0 | drum | a fuel drum | -22 | -28.0 | -42.8 | +0.00 |
| 78 | 55.567 | 1667.0 | lower | the towers lowering into the deck | -17 | -23.0 | -37.8 | +0.00 |
| 79 | 55.967 | 1679.0 | thump | the towers bottom out | -18 | -24.0 | -38.8 | +0.00 |
| 80 | 56.933 | 1708.0 | canvas | the sails hauled back up | -19 | -25.0 | -39.8 | +0.00 |
| 81 | 57.733 | 1732.0 | amb_golden (bed, integrated) | the quay at golden hour | -33 | -33.0 | -47.8 | +0.00 |
| 82 | 57.867 | 1736.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.8 | +0.00 |
| 83 | 58.300 | 1749.0 | bell | a slow harbour bell | -25 | -31.0 | -45.8 | +0.00 |
| 84 | 59.200 | 1776.0 | gull | a gull | -26 | -32.0 | -46.8 | +0.00 |
| 85 | 59.633 | 1789.0 | amb_sea (bed, integrated) | the open sea | -30 | -30.0 | -44.8 | +0.00 |
| 86 | 59.767 | 1793.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.8 | +0.00 |
| 87 | 61.633 | 1849.0 | horn | the tanker's deep horn | -18 | -24.0 | -38.8 | +0.00 |
| 88 | 62.000 | 1860.0 | rise | the tanker's towers rise | -16 | -22.0 | -36.8 | +0.00 |
| 89 | 62.900 | 1887.0 | hum | the big towers humming round | -24 | -30.0 | -44.8 | +0.00 |
| 90 | 63.767 | 1913.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 91 | 64.800 | 1944.0 | amb_beach (bed, integrated) | the beach at golden hour | -31 | -31.0 | -45.8 | +0.00 |
| 92 | 64.933 | 1948.0 | whoosh_xfade | crossfade into shot 22 | -18 | -24.0 | -38.8 | +0.00 |
| 93 | 65.600 | 1968.0 | gull | a gull | -25 | -31.0 | -45.8 | +0.00 |
| 94 | 66.600 | 1998.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
