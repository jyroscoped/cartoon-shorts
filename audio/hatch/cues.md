# hatch - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/hatch/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,324,800 samples = 69.267 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -9.6 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.8 LUFS, music -25.5 LUFS, sfx -40.2 LUFS (voice gain +5.80 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.55 dB, active (>0.1 dB) on 16.89 % of samples, >0.5 dB on 7.24 %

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
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1-2) | 0.00-2.90 | -13.6 | -24.1 | -39.8 | -24.0 | 10.4 | 10.4 | 3.0 |
| harbour (3-7) | 2.90-16.77 | -14.9 | -25.4 | -42.8 | -25.3 | 10.4 | 10.0 | 4.7 |
| sink (8-12) | 16.77-26.93 | -14.3 | -24.8 | -39.4 | -24.7 | 10.4 | 10.0 | 6.5 |
| idea (13-17) | 26.93-38.23 | -14.7 | -25.7 | -41.7 | -25.6 | 10.9 | 10.8 | 6.2 |
| cards (18-21) | 38.23-56.63 | -15.4 | -26.5 | -44.0 | -26.4 | 11.1 | 11.1 | 6.8 |
| escape (22-24) | 56.63-63.93 | -14.8 | -24.8 | -37.0 | -24.6 | 9.8 | 9.0 | 2.9 |
| end (25-26) | 63.93-69.27 | -14.2 | -24.7 | -42.2 | -24.6 | 10.4 | 13.3 | 8.8 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, harbour -10.5, sink -10.5, idea -11.0, explain -12.0, escape -10.0, finale -10.5. Applied section gains (dB): hook -10.6, harbour -11.7, sink -8.9, idea -9.4, explain -12.0, escape -11.5, finale -11.5.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a cold E minor pad and slow low plucks on the sea floor, the first bars on musicbox; a falling stab and timpani as the sea pours in, a roll into the flash |
| 2.95 | 88 | harbour: 1851 Kiel: the tune on horn over a light oom-pah, glock on Bauer's name and 'submarines', a stab on 'iron', a stepping pluck figure for the treadwheel; fife joins for the first dive and the two helpers |
| 16.82 | 504 | sink: a falling glock and a slow horn line down as she sinks, a timpani thud and dark stab on 'landed'; stabs as they push on the hatch, a horn sag on 'nothing', a deep pad and thud for the whole sea on top |
| 26.98 | 810 | idea: a glock on 'idea', a tremolo climb under the valves and the jets, a hit on 'mad'; hopeful plucks on 'luckily', a falling stab on 'unluckily', a slow ticking climb for the hours, cold high glock on 'freezing' |
| 38.33 | 1150 | explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'air', 'door', 'smaller' and 'matched', a glock rise on 'both sides' |
| 56.66 | 1700 | escape: a tight tremolo climb into the hatch, a stab, timpani and cymbal on 'swung', a glock rise as they shoot up; the tune on horn and fife over a driving oom-pah from the surface, a stab and cymbal on 'recorded' |
| 63.98 | 1919 | finale: golden pads and bars 5-8 slow on horn as the boat comes up, glock on 'up'; the tune home on vibes over a light oom-pah in the museum, glock on 'oldest'; a stab and cymbal after 'world', a two-note button on a major E |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_under (bed, integrated) | the harbour bottom: a deep muffled rumble, far bubbles | -29 | -29.0 | -43.8 | +0.00 |
| 2 | 0.267 | 8.0 | bubbles | bubbles rising from the turret | -24 | -30.0 | -44.8 | +0.00 |
| 3 | 1.800 | 54.0 | amb_hull (bed, integrated) | inside the iron boat: close room tone, the hull creaking, drips | -32 | -32.0 | -46.8 | +0.00 |
| 4 | 1.967 | 59.0 | valve | the valve wheel forced round | -19 | -25.0 | -39.8 | +0.00 |
| 5 | 2.200 | 66.0 | gush | a jet of sea bursting in | -18 | -24.0 | -38.8 | +0.00 |
| 6 | 2.767 | 83.0 | amb_harbour (bed, integrated) | Kiel harbour: lapping, gulls, a breeze, a far hammer | -31 | -31.0 | -45.8 | +0.00 |
| 7 | 2.900 | 87.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 8 | 2.900 | 87.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.8 | +0.00 |
| 9 | 4.967 | 149.0 | bell | a church bell across the harbour | -24 | -30.0 | -44.8 | +0.00 |
| 10 | 10.100 | 303.0 | clang | Bauer's hammer on the iron hull | -15 | -21.0 | -35.8 | +0.00 |
| 11 | 10.867 | 326.0 | amb_hull (bed, integrated) | inside the iron boat: close room tone, the hull creaking, drips | -32 | -32.0 | -46.8 | +0.00 |
| 12 | 11.000 | 330.0 | wheel | the treadwheel creaking round under the blacksmith's steps | -22 | -28.0 | -42.8 | +0.00 |
| 13 | 12.633 | 379.0 | amb_harbour (bed, integrated) | Kiel harbour: lapping, gulls, a breeze, a far hammer | -31 | -31.0 | -45.8 | +0.00 |
| 14 | 13.100 | 393.0 | step | the helpers' footsteps on the quay | -27 | -33.0 | -47.8 | +0.00 |
| 15 | 13.400 | 402.0 | step | the helpers' footsteps on the quay | -27 | -33.0 | -47.8 | +0.00 |
| 16 | 13.700 | 411.0 | step | the helpers' footsteps on the quay | -27 | -33.0 | -47.8 | +0.00 |
| 17 | 14.000 | 420.0 | step | the helpers' footsteps on the quay | -27 | -33.0 | -47.8 | +0.00 |
| 18 | 16.167 | 485.0 | tap | the blacksmith twirls his hammer | -24 | -30.0 | -44.8 | +0.00 |
| 19 | 16.633 | 499.0 | amb_under (bed, integrated) | the harbour bottom: a deep muffled rumble, far bubbles | -29 | -29.0 | -43.8 | +0.00 |
| 20 | 16.700 | 501.0 | groan | the boat going down: a falling iron groan and a rush of bubbles | -17 | -23.0 | -37.8 | +0.00 |
| 21 | 16.767 | 503.0 | whoosh_xfade | crossfade into shot 8 | -18 | -24.0 | -38.8 | +0.00 |
| 22 | 18.200 | 546.0 | bubbles | bubbles streaming up | -22 | -28.0 | -42.8 | +0.00 |
| 23 | 19.767 | 593.0 | thud | the boat hits the mud | -14 | -20.0 | -34.8 | +0.00 |
| 24 | 21.367 | 641.0 | amb_hull (bed, integrated) | inside the iron boat: close room tone, the hull creaking, drips | -32 | -32.0 | -46.8 | +0.00 |
| 25 | 21.900 | 657.0 | thud | shoving up on the hatch: a dead iron thud | -18 | -24.0 | -38.8 | +0.00 |
| 26 | 22.967 | 689.0 | thud | shoving up on the hatch: a dead iron thud | -18 | -24.0 | -38.8 | +0.00 |
| 27 | 23.867 | 716.0 | thud | shoving up on the hatch: a dead iron thud | -18 | -24.0 | -38.8 | +0.00 |
| 28 | 24.133 | 724.0 | thud | shoving up on the hatch: a dead iron thud | -18 | -24.0 | -38.8 | +0.00 |
| 29 | 24.433 | 733.0 | creak | the hull creaks, nothing gives | -21 | -27.0 | -41.8 | +0.00 |
| 30 | 25.033 | 751.0 | amb_under (bed, integrated) | the harbour bottom: a deep muffled rumble, far bubbles | -29 | -29.0 | -43.8 | +0.00 |
| 31 | 25.100 | 753.0 | groan | a deep pressure groan | -19 | -25.0 | -39.8 | +0.00 |
| 32 | 25.167 | 755.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.8 | +0.00 |
| 33 | 26.800 | 804.0 | amb_hull (bed, integrated) | inside the iron boat: close room tone, the hull creaking, drips | -32 | -32.0 | -46.8 | +0.00 |
| 34 | 28.067 | 842.0 | ting | the idea | -22 | -28.0 | -42.8 | +0.00 |
| 35 | 28.567 | 857.0 | valve | the valve wheel forced round | -19 | -25.0 | -39.8 | +0.00 |
| 36 | 29.800 | 894.0 | gush | the sea jetting in through the valves | -17 | -23.0 | -37.8 | +0.00 |
| 37 | 31.000 | 930.0 | gasp | the helpers gasp | -22 | -28.0 | -42.8 | +0.00 |
| 38 | 32.133 | 964.0 | slosh | water sloshing up round their legs | -25 | -31.0 | -45.8 | +0.00 |
| 39 | 36.767 | 1103.0 | chatter | teeth chattering | -28 | -34.0 | -48.8 | +0.00 |
| 40 | 37.167 | 1115.0 | chatter | teeth chattering | -28 | -34.0 | -48.8 | +0.00 |
| 41 | 37.567 | 1127.0 | chatter | teeth chattering | -28 | -34.0 | -48.8 | +0.00 |
| 42 | 38.100 | 1143.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.8 | +0.00 |
| 43 | 38.233 | 1147.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.8 | +0.00 |
| 44 | 38.300 | 1149.0 | pop | card 18 | -18 | -24.0 | -38.8 | +0.00 |
| 45 | 39.467 | 1184.0 | press | the water pressing down | -21 | -27.0 | -41.8 | +0.00 |
| 46 | 41.433 | 1243.0 | puff | the air pushing back | -22 | -28.0 | -42.8 | +0.00 |
| 47 | 43.533 | 1306.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.8 | +0.00 |
| 48 | 43.600 | 1308.0 | pop | card 19 | -18 | -24.0 | -38.8 | +0.00 |
| 49 | 44.967 | 1349.0 | shove | the crowd leaning on the door | -21 | -27.0 | -41.8 | +0.00 |
| 50 | 46.700 | 1401.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.8 | +0.00 |
| 51 | 46.767 | 1403.0 | pop | card 20 | -18 | -24.0 | -38.8 | +0.00 |
| 52 | 48.067 | 1442.0 | squeeze | the air squeezed smaller | -21 | -27.0 | -41.8 | +0.00 |
| 53 | 52.200 | 1566.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.8 | +0.00 |
| 54 | 52.267 | 1568.0 | pop | card 21 | -18 | -24.0 | -38.8 | +0.00 |
| 55 | 53.000 | 1590.0 | ting | matched | -21 | -27.0 | -41.8 | +0.00 |
| 56 | 56.133 | 1684.0 | creak | the door swings open | -20 | -26.0 | -40.8 | +0.00 |
| 57 | 56.500 | 1695.0 | amb_under (bed, integrated) | the harbour bottom: a deep muffled rumble, far bubbles | -29 | -29.0 | -43.8 | +0.00 |
| 58 | 56.633 | 1699.0 | whoosh_xfade | crossfade into shot 22 | -18 | -24.0 | -38.8 | +0.00 |
| 59 | 56.933 | 1708.0 | burst | the hatch flies open in a burst of air | -12 | -18.0 | -32.8 | +0.00 |
| 60 | 57.900 | 1737.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.8 | +0.00 |
| 61 | 58.500 | 1755.0 | rise | the three shoot up in a rush of bubbles | -16 | -22.0 | -36.8 | +0.00 |
| 62 | 58.867 | 1766.0 | amb_harbour (bed, integrated) | Kiel harbour: lapping, gulls, a breeze, a far hammer | -31 | -31.0 | -45.8 | +0.00 |
| 63 | 59.100 | 1773.0 | splash | three heads burst through the surface | -14 | -20.0 | -34.8 | +0.00 |
| 64 | 59.300 | 1779.0 | splash | another head breaks the surface | -17 | -23.0 | -37.8 | +0.00 |
| 65 | 59.767 | 1793.0 | gasp | gasping for air | -20 | -26.0 | -40.8 | +0.00 |
| 66 | 60.767 | 1823.0 | murmur | the quay crowd chattering | -27 | -33.0 | -47.8 | +0.00 |
| 67 | 60.767 | 1823.0 | whoosh_xfade | crossfade into shot 24 | -18 | -24.0 | -38.8 | +0.00 |
| 68 | 63.167 | 1895.0 | cheer | the crowd cheers | -19 | -25.0 | -39.8 | +0.00 |
| 69 | 63.800 | 1914.0 | amb_golden (bed, integrated) | the quay at golden hour | -33 | -33.0 | -47.8 | +0.00 |
| 70 | 63.933 | 1918.0 | chains | chains running through the crane block | -25 | -31.0 | -45.8 | +0.00 |
| 71 | 63.933 | 1918.0 | whoosh_xfade | crossfade into shot 25 | -18 | -24.0 | -38.8 | +0.00 |
| 72 | 65.300 | 1959.0 | stream | water streaming off the hull | -21 | -27.0 | -41.8 | +0.00 |
| 73 | 66.200 | 1986.0 | amb_museum (bed, integrated) | a quiet museum gallery | -33 | -33.0 | -47.8 | +0.00 |
| 74 | 66.333 | 1990.0 | whoosh_xfade | crossfade into shot 26 | -18 | -24.0 | -38.8 | +0.00 |
| 75 | 66.800 | 2004.0 | ting | a museum sparkle | -24 | -30.0 | -44.8 | +0.00 |
