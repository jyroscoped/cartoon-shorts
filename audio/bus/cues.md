# bus - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/bus/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,136,000 samples = 65.333 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.0 LUFS, max short-term -13.4 LUFS
- Stems: voice -14.5 LUFS, music -25.3 LUFS, sfx -39.0 LUFS (voice gain +6.11 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.67 dB, active (>0.1 dB) on 17.73 % of samples, >0.5 dB on 8.74 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.6 LUFS
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-4.07 | -14.7 | -25.2 | -43.3 | -25.1 | 10.4 | 9.9 | 3.3 |
| the bridge (2-4) | 4.07-12.07 | -14.2 | -24.7 | -38.8 | -24.5 | 10.3 | 9.8 | 6.4 |
| 1952 (5-8) | 12.07-20.23 | -14.7 | -25.2 | -40.4 | -25.0 | 10.4 | 9.3 | 4.4 |
| tilt (9-15) | 20.23-37.33 | -14.6 | -25.6 | -38.4 | -25.4 | 10.8 | 10.7 | 7.4 |
| cards (16-19) | 37.33-48.63 | -14.4 | -26.4 | -41.0 | -26.3 | 11.9 | 11.8 | 6.9 |
| jump (20) | 48.63-51.30 | -14.6 | -24.1 | -34.1 | -23.7 | 9.1 | 11.3 | 6.8 |
| after (21-22) | 51.30-58.47 | -14.4 | -24.9 | -42.3 | -24.8 | 10.4 | 10.4 | 6.4 |
| hero (23) | 58.47-61.03 | -14.3 | -24.3 | -39.1 | -24.2 | 9.8 | 11.3 | 6.2 |
| home (24) | 61.03-65.33 | -14.3 | -24.3 | -43.6 | -24.2 | 9.9 | 11.1 | 5.5 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, bridge -10.5, journey -10.5, tilt -11.0, explain -12.0, jump -9.5, after -10.5, hero -10.0, finale -10.0. Applied section gains (dB): hook -10.9, bridge -8.5, journey -11.2, tilt -9.9, explain -11.8, jump -10.4, after -7.9, hero -10.6, finale -11.6.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a pad and walking plucks, the first bars on musicbox, a glock rise on 'opens', a roll into the flash |
| 4.12 | 123 | bridge: the tune on horn over a light oom-pah as the bridge opens for the ship; a bell figure on glock on 'rings', a stab on 'stops'; a two-pluck button on 'that's the plan' |
| 12.12 | 364 | journey: a brisk drive with the tune on fife and chugging plucks for the number 78; a horn note bending flat on 'no bell' |
| 20.28 | 608 | tilt: a creeping tremolo climb over minor pads as the road tilts and the gap widens, a drum on 'tilt', a stab on 'steeper'; quiet on 'decides', a timpani roll into 'foot' and a hit on 'down'; hopeful plucks on 'luckily', a falling stab on 'unluckily', a held pad over the open air |
| 37.43 | 1123 | explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'further' twice |
| 48.68 | 1460 | jump: a climbing tremolo and a rising roll from 'leaps', a big hit with cymbal and timpani on 'slams' |
| 51.60 | 1548 | after: a limping tuba, horn notes sagging on 'leg' and 'wrecked'; the tune back on horn over a light oom-pah for 'everyone made it across' |
| 58.52 | 1756 | hero: a light drive with a three-note horn fanfare and cymbal on 'hero', glock on 'reward'; a horn sag on 'day off' |
| 61.58 | 1848 | finale: bars 5-8 on horn and fife over a light oom-pah at home; a stab and cymbal on 'bridges', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.5 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_river (bed, integrated) | the river under the bridge (shots 1-15) | -31 | -31.0 | -45.5 | +0.00 |
| 2 | 2.967 | 89.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 3 | 3.033 | 91.0 | machinery | the leaves start to lift | -25 | -31.0 | -45.5 | +0.00 |
| 4 | 4.067 | 122.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.5 | +0.00 |
| 5 | 4.067 | 122.0 | machinery | both leaves swing up | -23 | -29.0 | -43.5 | +0.00 |
| 6 | 7.067 | 212.0 | ship_horn | the tall ship's horn | -21 | -27.0 | -41.5 | +0.00 |
| 7 | 7.867 | 236.0 | car_engine | cars approaching | -27 | -33.0 | -47.5 | +0.00 |
| 8 | 7.867 | 236.0 | whoosh_xfade | crossfade into shot 3 | -18 | -24.0 | -38.5 | +0.00 |
| 9 | 9.333 | 280.0 | bell | the warning bell, rung five times | -15 | -21.0 | -35.5 | +0.00 |
| 10 | 9.967 | 299.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 11 | 10.033 | 301.0 | barrier | the barrier arm comes down | -22 | -28.0 | -42.5 | +0.00 |
| 12 | 10.367 | 311.0 | brakes | the cars stop at the barrier | -21 | -27.0 | -41.5 | +0.00 |
| 13 | 12.067 | 362.0 | bus_engine | the number 78 driving | -22 | -28.0 | -42.5 | +0.00 |
| 14 | 12.067 | 362.0 | whoosh_xfade | crossfade into shot 5 | -18 | -24.0 | -38.5 | +0.00 |
| 15 | 16.633 | 499.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 16 | 17.000 | 510.0 | bus_bell | the conductor's ding-ding | -20 | -26.0 | -40.5 | +0.00 |
| 17 | 19.400 | 582.0 | silence_tick | no bell: one hollow tick | -24 | -30.0 | -44.5 | +0.00 |
| 18 | 20.233 | 607.0 | bus_idle | the bus slowing on the rising leaf | -24 | -30.0 | -44.5 | +0.00 |
| 19 | 21.067 | 632.0 | machinery | the north leaf rising under the bus | -22 | -28.0 | -42.5 | +0.00 |
| 20 | 21.633 | 649.0 | creak | the leaf lurches | -18 | -24.0 | -38.5 | +0.00 |
| 21 | 26.100 | 783.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 22 | 27.133 | 814.0 | groan | the bus tilting back: its body creaks | -21 | -27.0 | -41.5 | +0.00 |
| 23 | 30.567 | 917.0 | rev | foot down: the engine roars up | -15 | -21.0 | -35.5 | +0.00 |
| 24 | 31.600 | 948.0 | bus_climb | the bus climbing the leaf flat out | -21 | -27.0 | -41.5 | +0.00 |
| 25 | 34.967 | 1049.0 | wind | open air: wind over the gap | -22 | -28.0 | -42.5 | +0.00 |
| 26 | 37.200 | 1116.0 | amb_card (bed, integrated) | the explainer cards (shots 16-19) | -37 | -37.0 | -51.5 | +0.00 |
| 27 | 37.333 | 1120.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.5 | +0.00 |
| 28 | 37.400 | 1122.0 | pop | card 16 | -17 | -23.0 | -37.5 | +0.00 |
| 29 | 39.400 | 1182.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.5 | +0.00 |
| 30 | 39.467 | 1184.0 | pop | card 17 | -17 | -23.0 | -37.5 | +0.00 |
| 31 | 40.000 | 1200.0 | bike_bell | a bicycle bell | -21 | -27.0 | -41.5 | +0.00 |
| 32 | 40.967 | 1229.0 | drop_whoosh | off the kerb | -21 | -27.0 | -41.5 | +0.00 |
| 33 | 42.133 | 1264.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.5 | +0.00 |
| 34 | 42.200 | 1266.0 | pop | card 18 | -17 | -23.0 | -37.5 | +0.00 |
| 35 | 44.633 | 1339.0 | thud | landing further along | -19 | -25.0 | -39.5 | +0.00 |
| 36 | 45.767 | 1373.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.5 | +0.00 |
| 37 | 45.833 | 1375.0 | pop | card 19 | -17 | -23.0 | -37.5 | +0.00 |
| 38 | 47.900 | 1437.0 | splash | the slow bus drops into the water | -21 | -27.0 | -41.5 | +0.00 |
| 39 | 48.500 | 1455.0 | amb_river (bed, integrated) | the river after the jump (shots 20-22) | -31 | -31.0 | -45.5 | +0.00 |
| 40 | 48.633 | 1459.0 | bus_flat_out | the engine flat out | -18 | -24.0 | -38.5 | +0.00 |
| 41 | 48.633 | 1459.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.5 | +0.00 |
| 42 | 48.800 | 1464.0 | leap_whoosh | the bus leaves the tip | -17 | -23.0 | -37.5 | +0.00 |
| 43 | 49.800 | 1494.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 44 | 49.833 | 1495.0 | slam | the bus slams down on the far leaf | -10 | -16.0 | -30.5 | +0.00 |
| 45 | 50.133 | 1504.0 | boing | a spring breaks | -19 | -25.0 | -39.5 | +0.00 |
| 46 | 51.500 | 1545.0 | oof | the conductor: ow | -20 | -26.0 | -40.5 | +0.00 |
| 47 | 53.567 | 1607.0 | groans | passengers groaning | -22 | -28.0 | -42.5 | +0.00 |
| 48 | 54.767 | 1643.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 49 | 55.467 | 1664.0 | hiss | a tyre sighs flat | -22 | -28.0 | -42.5 | +0.00 |
| 50 | 57.367 | 1721.0 | cheer | everyone made it | -22 | -28.0 | -42.5 | +0.00 |
| 51 | 58.333 | 1750.0 | amb_office (bed, integrated) | the London Transport office (shot 23) | -33 | -33.0 | -47.5 | +0.00 |
| 52 | 58.467 | 1754.0 | whoosh_xfade | crossfade into shot 23 | -18 | -24.0 | -38.5 | +0.00 |
| 53 | 58.733 | 1762.0 | applause | the bosses applaud | -21 | -27.0 | -41.5 | +0.00 |
| 54 | 59.567 | 1787.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 55 | 59.633 | 1789.0 | ting | the medal | -20 | -26.0 | -40.5 | +0.00 |
| 56 | 60.900 | 1827.0 | amb_home (bed, integrated) | Albert's front room at golden hour (shot 24) | -33 | -33.0 | -47.5 | +0.00 |
| 57 | 61.033 | 1831.0 | whoosh_xfade | crossfade into shot 24 | -18 | -24.0 | -38.5 | +0.00 |
| 58 | 62.100 | 1863.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.5 | +0.00 |
| 59 | 62.233 | 1867.0 | pop | the bridge thought | -20 | -26.0 | -40.5 | +0.00 |
