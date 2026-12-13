# leviathan - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/leviathan/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,024,000 samples = 63.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -9.6 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.7 LUFS, music -25.3 LUFS, sfx -38.6 LUFS (voice gain +6.00 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.43 dB, active (>0.1 dB) on 17.42 % of samples, >0.5 dB on 7.69 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.6 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-3.20 | -14.6 | -25.1 | -38.6 | -24.9 | 10.3 | 9.5 | 5.8 |
| yard (2-6) | 3.20-19.73 | -14.9 | -24.9 | -41.1 | -24.8 | 9.9 | 9.8 | 4.0 |
| stuck (7-13) | 19.73-36.53 | -14.2 | -25.2 | -38.0 | -25.0 | 10.8 | 10.8 | 4.9 |
| cards+night (14-16) | 36.53-46.97 | -14.7 | -26.6 | -41.0 | -26.5 | 11.8 | 10.9 | 7.5 |
| float (17) | 46.97-51.80 | -14.8 | -24.8 | -35.1 | -24.4 | 9.6 | 11.1 | 3.0 |
| sea (18-20) | 51.80-58.20 | -15.3 | -25.8 | -40.7 | -25.6 | 10.4 | 9.5 | 7.1 |
| end (21) | 58.20-63.00 | -15.0 | -24.6 | -42.8 | -24.6 | 9.6 | 9.8 | 7.7 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, yard -10.0, stuck -11.0, explain -12.0, float -10.0, sea -10.5, ending -10.0. Applied section gains (dB): hook -10.9, yard -9.6, stuck -8.6, explain -12.0, float -11.3, sea -10.7, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: an F pad and walking plucks, bar 1 on musicbox, a thud and low stab on 'refused', a sour bend on 'wet', ticking plucks for 'three whole months', a roll into the flash |
| 3.25 | 98 | yard: the tune on horn over a light oom-pah, glock on 'Brunel', a stab and cymbal on 'heavier'; a stab on 'narrow'; a sliding horn on 'sideways', a thud on 'sofa'; fife and a fuller band for launch day |
| 19.78 | 594 | stuck: a held chord on 'chains', a hit on 'go', hopeful plucks on 'moved', a low stab and silence for 'she stopped'; a creeping climb for the winches, a stab on 'budge'; a faster climb, timpani, stab and cymbal on 'burst'; slow musicbox for the weeks; hopeful plucks and glock for 'luckily', a falling stab on 'unluckily' |
| 36.63 | 1099 | explain: the tune on vibes under the two cards, glock on 'grips', timpani on 'hardest', a run of plucks on 'slides'; the night: low pads, a timpani pulse, a stab on 'push' |
| 47.02 | 1410 | float: a long climb from 'last', a roll into 'floated' with stab, cymbal and timpani, the band in full; a two-note comic button on 'late' |
| 51.90 | 1557 | sea: bars 5-8 on horn over the oom-pah at sea, glock on 'special' and 'telegraph' |
| 58.25 | 1748 | ending: the tune home on horn and fife, glock on 'tying', a stab and cymbal on 'together', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_yard (bed, integrated) | the Thames shipyard: lapping, gulls, far hammers | -31 | -31.0 | -45.7 | +0.00 |
| 2 | 0.200 | 6.0 | gull | a gull over the yard | -25 | -31.0 | -45.7 | +0.00 |
| 3 | 1.000 | 30.0 | shove | Brunel's shoulder against the hull: a dull push | -18 | -24.0 | -38.7 | +0.00 |
| 4 | 1.233 | 37.0 | groan | the hull groans and doesn't move | -15 | -21.0 | -35.7 | +0.00 |
| 5 | 1.767 | 53.0 | oof | Brunel: oof | -19 | -25.0 | -39.7 | +0.00 |
| 6 | 2.300 | 69.0 | page | a calendar page torn off | -22 | -28.0 | -42.7 | +0.00 |
| 7 | 2.567 | 77.0 | page | a calendar page torn off | -22 | -28.0 | -42.7 | +0.00 |
| 8 | 2.833 | 85.0 | page | a calendar page torn off | -22 | -28.0 | -42.7 | +0.00 |
| 9 | 3.200 | 96.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 10 | 3.200 | 96.0 | hammers | the yard at work: riveters hammering | -26 | -32.0 | -46.7 | +0.00 |
| 11 | 5.233 | 157.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 12 | 5.267 | 158.0 | chime | a sparkle by Brunel | -24 | -30.0 | -44.7 | +0.00 |
| 13 | 7.867 | 236.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 14 | 8.000 | 240.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.7 | +0.00 |
| 15 | 8.067 | 242.0 | pop | card 3 | -18 | -24.0 | -38.7 | +0.00 |
| 16 | 9.333 | 280.0 | whistle | a referee's whistle for the pitches | -21 | -27.0 | -41.7 | +0.00 |
| 17 | 10.267 | 308.0 | boom | the weight arrow thuds down | -18 | -24.0 | -38.7 | +0.00 |
| 18 | 11.933 | 358.0 | amb_yard (bed, integrated) | the Thames shipyard: lapping, gulls, far hammers | -31 | -31.0 | -45.7 | +0.00 |
| 19 | 12.067 | 362.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.7 | +0.00 |
| 20 | 12.667 | 380.0 | boing | the red cross pops up | -18 | -24.0 | -38.7 | +0.00 |
| 21 | 14.200 | 426.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 22 | 14.333 | 430.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.7 | +0.00 |
| 23 | 14.400 | 432.0 | pop | card 5 | -18 | -24.0 | -38.7 | +0.00 |
| 24 | 14.967 | 449.0 | slide | the ship slides sideways down the slope | -19 | -25.0 | -39.7 | +0.00 |
| 25 | 17.400 | 522.0 | plop | into the water | -20 | -26.0 | -40.7 | +0.00 |
| 26 | 17.800 | 534.0 | amb_crowd (bed, integrated) | launch day: the yard packed with a chattering crowd | -29 | -29.0 | -43.7 | +0.00 |
| 27 | 17.933 | 538.0 | whoosh_xfade | crossfade into shot 6 | -18 | -24.0 | -38.7 | +0.00 |
| 28 | 18.133 | 544.0 | horn | a steam whistle in the yard | -21 | -27.0 | -41.7 | +0.00 |
| 29 | 18.433 | 553.0 | cheer | the crowd cheers | -20 | -26.0 | -40.7 | +0.00 |
| 30 | 19.600 | 588.0 | amb_yard (bed, integrated) | the Thames shipyard: lapping, gulls, far hammers | -31 | -31.0 | -45.7 | +0.00 |
| 31 | 20.433 | 613.0 | hammer | the hammer knocks the brake off | -14 | -20.0 | -34.7 | +0.00 |
| 32 | 20.533 | 616.0 | drum_spin | the drum spinning, chain running out | -20 | -26.0 | -40.7 | +0.00 |
| 33 | 20.933 | 628.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 34 | 21.200 | 636.0 | slide | the hull grinds a few feet down the ways | -15 | -21.0 | -35.7 | +0.00 |
| 35 | 22.367 | 671.0 | stop | a dead thud as she stops | -14 | -20.0 | -34.7 | +0.00 |
| 36 | 22.567 | 677.0 | gasp | the crowd gasps | -20 | -26.0 | -40.7 | +0.00 |
| 37 | 23.133 | 694.0 | boing | the red cross | -18 | -24.0 | -38.7 | +0.00 |
| 38 | 23.733 | 712.0 | amb_river (bed, integrated) | on the barge: water slapping the hull | -30 | -30.0 | -44.7 | +0.00 |
| 39 | 23.867 | 716.0 | capstan | men walking the capstan round, the chain grinding | -19 | -25.0 | -39.7 | +0.00 |
| 40 | 25.367 | 761.0 | boing | the red cross | -19 | -25.0 | -39.7 | +0.00 |
| 41 | 25.367 | 761.0 | stall | the capstan jams: a clank, a groan | -16 | -22.0 | -36.7 | +0.00 |
| 42 | 25.733 | 772.0 | amb_yard (bed, integrated) | the Thames shipyard: lapping, gulls, far hammers | -31 | -31.0 | -45.7 | +0.00 |
| 43 | 26.233 | 787.0 | ram | a hydraulic ram pumping, the hull groaning | -19 | -25.0 | -39.7 | +0.00 |
| 44 | 28.600 | 858.0 | burst | the ram bursts: a metal bang, a hiss and a spray of water | -10 | -16.0 | -30.7 | +0.00 |
| 45 | 28.767 | 863.0 | yelp | the foreman yelps | -18 | -24.0 | -38.7 | +0.00 |
| 46 | 28.933 | 868.0 | amb_golden (bed, integrated) | evening: a soft breeze, birds | -33 | -33.0 | -47.7 | +0.00 |
| 47 | 29.067 | 872.0 | whoosh_xfade | crossfade into shot 11 | -18 | -24.0 | -38.7 | +0.00 |
| 48 | 29.233 | 877.0 | page | calendar pages | -22 | -28.0 | -42.7 | +0.00 |
| 49 | 29.400 | 882.0 | sigh | Brunel sighs | -22 | -28.0 | -42.7 | +0.00 |
| 50 | 29.567 | 887.0 | page | calendar pages | -22 | -28.0 | -42.7 | +0.00 |
| 51 | 29.900 | 897.0 | page | calendar pages | -22 | -28.0 | -42.7 | +0.00 |
| 52 | 30.867 | 926.0 | amb_yard (bed, integrated) | the Thames shipyard: lapping, gulls, far hammers | -31 | -31.0 | -45.7 | +0.00 |
| 53 | 31.000 | 930.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 54 | 32.433 | 973.0 | clank | the new rams set down: a heavy clank | -17 | -23.0 | -37.7 | +0.00 |
| 55 | 32.800 | 984.0 | chime | a sparkle on the new rams | -23 | -29.0 | -43.7 | +0.00 |
| 56 | 33.933 | 1018.0 | ram | the new rams shove | -18 | -24.0 | -38.7 | +0.00 |
| 57 | 34.700 | 1041.0 | stop | she stops again | -15 | -21.0 | -35.7 | +0.00 |
| 58 | 36.400 | 1092.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 59 | 36.533 | 1096.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 60 | 36.600 | 1098.0 | pop | card 14 | -18 | -24.0 | -38.7 | +0.00 |
| 61 | 37.800 | 1134.0 | grip | the rough surfaces lock: a crunchy grip | -21 | -27.0 | -41.7 | +0.00 |
| 62 | 38.867 | 1166.0 | glide | the block glides | -21 | -27.0 | -41.7 | +0.00 |
| 63 | 39.400 | 1182.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 64 | 39.467 | 1184.0 | pop | card 15 | -18 | -24.0 | -38.7 | +0.00 |
| 65 | 39.633 | 1189.0 | strain | pushing the fridge: a strained grunt | -20 | -26.0 | -40.7 | +0.00 |
| 66 | 41.900 | 1257.0 | scrape | the fridge scrapes an inch | -19 | -25.0 | -39.7 | +0.00 |
| 67 | 42.900 | 1287.0 | glide | the fridge glides | -19 | -25.0 | -39.7 | +0.00 |
| 68 | 44.633 | 1339.0 | amb_night (bed, integrated) | the yard at night: crickets, water | -33 | -33.0 | -47.7 | +0.00 |
| 69 | 44.767 | 1343.0 | ram | the rams pumping at night | -20 | -26.0 | -40.7 | +0.00 |
| 70 | 44.767 | 1343.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.7 | +0.00 |
| 71 | 45.967 | 1379.0 | groan | the hull groans | -17 | -23.0 | -37.7 | +0.00 |
| 72 | 46.833 | 1405.0 | amb_crowd (bed, integrated) | launch day: the yard packed with a chattering crowd | -29 | -29.0 | -43.7 | +0.00 |
| 73 | 46.967 | 1409.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 74 | 47.033 | 1411.0 | slide | the hull sliding all the way down the ways | -16 | -22.0 | -36.7 | +0.00 |
| 75 | 50.067 | 1502.0 | splash | a huge splash as she floats | -10 | -16.0 | -30.7 | +0.00 |
| 76 | 50.333 | 1510.0 | cheer | the crowd roars | -16 | -22.0 | -36.7 | +0.00 |
| 77 | 50.600 | 1518.0 | horn | ships' whistles salute | -20 | -26.0 | -40.7 | +0.00 |
| 78 | 50.700 | 1521.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 79 | 51.467 | 1544.0 | phew | Brunel laughs, exhausted | -21 | -27.0 | -41.7 | +0.00 |
| 80 | 51.667 | 1550.0 | amb_sea (bed, integrated) | the open Atlantic: swell and wind | -30 | -30.0 | -44.7 | +0.00 |
| 81 | 51.800 | 1554.0 | paddles | the paddle wheels churning | -27 | -33.0 | -47.7 | +0.00 |
| 82 | 51.800 | 1554.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.7 | +0.00 |
| 83 | 52.133 | 1564.0 | gull | a gull at sea | -25 | -31.0 | -45.7 | +0.00 |
| 84 | 55.500 | 1665.0 | cable | the cable running out over the sheave | -21 | -27.0 | -41.7 | +0.00 |
| 85 | 56.400 | 1692.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 86 | 56.533 | 1696.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.7 | +0.00 |
| 87 | 56.600 | 1698.0 | pop | card 20 | -18 | -24.0 | -38.7 | +0.00 |
| 88 | 57.633 | 1729.0 | plop | the cable settles on the seabed | -22 | -28.0 | -42.7 | +0.00 |
| 89 | 58.067 | 1742.0 | amb_golden (bed, integrated) | evening: a soft breeze, birds | -33 | -33.0 | -47.7 | +0.00 |
| 90 | 58.200 | 1746.0 | whoosh_xfade | crossfade into shot 21 | -18 | -24.0 | -38.7 | +0.00 |
| 91 | 58.467 | 1754.0 | gull | a gull | -25 | -31.0 | -45.7 | +0.00 |
| 92 | 60.133 | 1804.0 | zip | the cable tied in a bow | -19 | -25.0 | -39.7 | +0.00 |
| 93 | 61.000 | 1830.0 | horn | the ship's whistle | -19 | -25.0 | -39.7 | +0.00 |
