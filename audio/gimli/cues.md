# gimli - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/gimli/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,192,000 samples = 66.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.2 LUFS, max short-term -14.1 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -34.7 LUFS (voice gain +6.27 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.07 dB, active (>0.1 dB) on 18.15 % of samples, >0.5 dB on 8.87 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.5 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-6.27 | -15.3 | -26.3 | -36.3 | -25.9 | 10.6 | 9.2 | 5.0 |
| apron+gauge (2-3) | 6.27-11.40 | -14.7 | -23.3 | -36.1 | -23.1 | 8.3 | 8.6 | 4.2 |
| dipstick (4) | 11.40-14.73 | -14.1 | -26.3 | -37.0 | -25.9 | 11.8 | 11.3 | 7.4 |
| maths card (5) | 14.73-21.23 | -14.6 | -25.0 | -36.5 | -24.8 | 10.2 | 10.2 | 3.0 |
| cruise (6) | 21.23-25.37 | -15.2 | -26.0 | -33.5 | -25.4 | 10.3 | 9.9 | 4.9 |
| zero card+cockpit (7-8) | 25.37-29.40 | -14.7 | -25.9 | -33.7 | -26.0 | 11.3 | 10.8 | 5.3 |
| base+race (9-10) | 29.40-33.97 | -15.0 | -24.5 | -36.3 | -24.2 | 9.2 | 14.3 | 5.7 |
| glide card (11) | 33.97-38.60 | -14.7 | -26.0 | -36.2 | -25.7 | 11.0 | 10.0 | 7.6 |
| bike card (12) | 38.60-43.47 | -14.8 | -27.4 | -36.0 | -26.8 | 12.0 | 11.2 | 6.5 |
| slip (13) | 43.47-48.03 | -14.8 | -25.2 | -36.3 | -24.9 | 10.1 | 9.8 | 5.8 |
| landing (14) | 48.03-52.53 | -14.5 | -26.1 | -29.5 | -24.8 | 10.3 | 11.8 | 6.3 |
| safe+officer (15-16) | 52.53-57.07 | -14.2 | -26.2 | -35.7 | -26.3 | 12.1 | 12.5 | 5.5 |
| repaired (17) | 57.07-60.53 | -14.4 | -23.6 | -35.5 | -23.4 | 9.0 | 8.4 | 3.8 |
| nickname+finale (18-19) | 60.53-66.50 | -14.6 | -24.1 | -35.7 | -23.9 | 9.2 | 9.7 | 6.7 |

## Music map (original prairie fair-band tune, G major, 128 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, setup -10.0, cruise -11.0, race -9.5, science -12.0, landing -10.5, after -10.5, finale -9.5. Applied section gains (dB): hook -10.3, setup -9.2, cruise -9.1, race -8.6, science -11.0, landing -8.3, after -10.2, finale -10.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.15 | 4 | hook: hushed pluck pulse over pads as the jet glides in, brass stab + timpani on 'landed', glock theme, snare roll into the flash |
| 6.39 | 192 | setup: whistled theme with oom-pah and snare, glock on 'newest', sinking horn on 'broken', plucks for the dipstick, vibes + plucks for the maths card, 'wah-wah' horn on 'less than half' |
| 21.33 | 640 | cruise: calm vibes theme over pads, music cuts out with the first engine, low timpani + horn for 'zero engines', a dreamy vibes + glock glider theme |
| 29.50 | 885 | race: tense tuba steps for 'unluckily', then the whistled theme with driving snare for the racetrack |
| 34.12 | 1024 | science: vibes theme for the glide card, glock tumble on 'drop like a rock', rolling plucks for the bike, a falling vibes line on 'downhill' |
| 43.57 | 1307 | landing: tense tuba + pluck pulses and a building snare roll on the approach, stab on 'hit', timpani + crash on 'collapses', roll to a dead stop |
| 53.47 | 1604 | after: warm horn chord on 'nobody hurt', vibes theme for the first officer, glock on 'that exact base', the band back for 'flies passengers' |
| 60.63 | 1819 | finale: glock + horn fanfare on 'Gimli Glider', the whole band with whistle and driving snare, final G major chord on 'jet' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_track (bed, integrated) | hook: the racetrack at dusk, cars circling, crowd, wind (shot 1) | -27 | -27.0 | -41.8 | +0.00 |
| 2 | 0.267 | 8.0 | car_pass | a race car howls past the grandstand | -12 | -18.0 | -32.8 | +0.00 |
| 3 | 1.800 | 54.0 | glide_whoosh | the engineless jet sighs overhead | -13 | -19.0 | -33.8 | +0.00 |
| 4 | 2.733 | 82.0 | spool | a dying engine whine (ran out of fuel) | -18 | -24.0 | -38.8 | +0.00 |
| 5 | 4.767 | 143.0 | gasp | the crowd: 'whoa!' | -12 | -18.0 | -32.8 | +0.00 |
| 6 | 5.867 | 176.0 | car_pass | another car swerves past | -13 | -19.0 | -33.8 | +0.00 |
| 7 | 6.133 | 184.0 | amb_apron (bed, integrated) | the departure gate: APU hum, distant jet (shot 2) | -29 | -29.0 | -43.8 | +0.00 |
| 8 | 6.133 | 184.0 | tyre | the wheels squeal onto the track | -10 | -16.0 | -30.8 | +0.00 |
| 9 | 6.267 | 188.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -28.8 | +0.00 |
| 10 | 7.733 | 232.0 | ting | the kilo sign pops up | -14 | -20.0 | -34.8 | +0.00 |
| 11 | 9.367 | 281.0 | sparkle | the brand-new jet gleams | -15 | -21.0 | -35.8 | +0.00 |
| 12 | 10.000 | 300.0 | amb_cockpit (bed, integrated) | the cockpit on the ground (shot 3) | -33 | -33.0 | -47.8 | +0.00 |
| 13 | 10.200 | 306.0 | gauge | the fuel gauge: tick-tick-clunk, dead | -11 | -17.0 | -31.8 | +0.00 |
| 14 | 10.933 | 328.0 | chime | a sad caution chime | -16 | -22.0 | -36.8 | +0.00 |
| 15 | 11.267 | 338.0 | amb_apron (bed, integrated) | under the wing (shot 4) | -30 | -30.0 | -44.8 | +0.00 |
| 16 | 11.400 | 342.0 | whoosh_xfade | crossfade into shot 4 | -16 | -22.0 | -36.8 | +0.00 |
| 17 | 13.333 | 400.0 | dipstick | the mechanic draws the dipstick down | -12 | -18.0 | -32.8 | +0.00 |
| 18 | 14.167 | 425.0 | ting | reading the stick: tink | -16 | -22.0 | -36.8 | +0.00 |
| 19 | 14.600 | 438.0 | amb_card (bed, integrated) | card: soft room tone (shot 5) | -34 | -34.0 | -48.8 | +0.00 |
| 20 | 14.600 | 438.0 | pop | the card pops up | -15 | -21.0 | -35.8 | +0.00 |
| 21 | 14.733 | 442.0 | whoosh_xfade | crossfade into shot 5 | -16 | -22.0 | -36.8 | +0.00 |
| 22 | 15.133 | 454.0 | beeps | calculator keys | -14 | -20.0 | -34.8 | +0.00 |
| 23 | 17.267 | 518.0 | buzzer | pounds as kilograms: wrong-answer buzz | -15 | -21.0 | -35.8 | +0.00 |
| 24 | 18.367 | 551.0 | pops | everyone nods: plink plink plink | -15 | -21.0 | -35.8 | +0.00 |
| 25 | 18.867 | 566.0 | ting | plenty!: bright ding | -14 | -20.0 | -34.8 | +0.00 |
| 26 | 19.767 | 593.0 | slide_down | the gauge drains: sad slide whistle | -13 | -19.0 | -33.8 | +0.00 |
| 27 | 21.100 | 633.0 | amb_cruise (bed, integrated) | cruise at 41,000 ft: two engines, then one, then none (shot 6) | -26 | -26.0 | -40.8 | +0.00 |
| 28 | 21.233 | 637.0 | whoosh_xfade | crossfade into shot 6 | -16 | -22.0 | -36.8 | +0.00 |
| 29 | 23.233 | 697.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 30 | 23.833 | 715.0 | spool | one engine spools down | -10 | -16.0 | -30.8 | +0.00 |
| 31 | 24.033 | 721.0 | chime | master caution | -14 | -20.0 | -34.8 | +0.00 |
| 32 | 24.933 | 748.0 | spool | then the other | -9 | -15.0 | -29.8 | +0.00 |
| 33 | 25.133 | 754.0 | chime | master caution again | -13 | -19.0 | -33.8 | +0.00 |
| 34 | 25.233 | 757.0 | amb_glide (bed, integrated) | card over the silent glide (shot 7) | -32 | -32.0 | -46.8 | +0.00 |
| 35 | 25.233 | 757.0 | pop | the card pops up | -15 | -21.0 | -35.8 | +0.00 |
| 36 | 25.367 | 761.0 | whoosh_xfade | crossfade into shot 7 | -16 | -22.0 | -36.8 | +0.00 |
| 37 | 26.367 | 791.0 | thunk | zero engines: a hollow thunk | -12 | -18.0 | -32.8 | +0.00 |
| 38 | 27.233 | 817.0 | amb_cockpit (bed, integrated) | the quiet cockpit, air hiss (shot 8) | -31 | -31.0 | -45.8 | +0.00 |
| 39 | 27.367 | 821.0 | whoosh_xfade | crossfade into shot 8 | -16 | -22.0 | -36.8 | +0.00 |
| 40 | 28.400 | 852.0 | glider | the glider daydream bubble: a soft swoop | -14 | -20.0 | -34.8 | +0.00 |
| 41 | 28.933 | 868.0 | ting | for fun | -16 | -22.0 | -36.8 | +0.00 |
| 42 | 29.267 | 878.0 | amb_glide (bed, integrated) | high over the base: wind (shot 9) | -29 | -29.0 | -43.8 | +0.00 |
| 43 | 29.400 | 882.0 | whoosh_xfade | crossfade into shot 9 | -16 | -22.0 | -36.8 | +0.00 |
| 44 | 32.167 | 965.0 | amb_track (bed, integrated) | the race (shot 10) | -26 | -26.0 | -40.8 | +0.00 |
| 45 | 32.200 | 966.0 | car_pass | a car howls past the camera | -10 | -16.0 | -30.8 | +0.00 |
| 46 | 32.267 | 968.0 | far_cars | far below: race engines | -18 | -24.0 | -38.8 | +0.00 |
| 47 | 33.167 | 995.0 | car_pass | and another | -11 | -17.0 | -31.8 | +0.00 |
| 48 | 33.833 | 1015.0 | amb_card (bed, integrated) | cards (shots 11-12) | -34 | -34.0 | -48.8 | +0.00 |
| 49 | 33.833 | 1015.0 | pop | the card pops up | -15 | -21.0 | -35.8 | +0.00 |
| 50 | 33.967 | 1019.0 | whoosh_xfade | crossfade into shot 11 | -16 | -22.0 | -36.8 | +0.00 |
| 51 | 35.500 | 1065.0 | rock | the rock falls: whistle + thud | -12 | -18.0 | -32.8 | +0.00 |
| 52 | 36.667 | 1100.0 | glide | the plane glides: long smooth whoosh | -13 | -19.0 | -33.8 | +0.00 |
| 53 | 38.067 | 1142.0 | ting | height traded for distance | -16 | -22.0 | -36.8 | +0.00 |
| 54 | 38.467 | 1154.0 | pop | the card pops up | -15 | -21.0 | -35.8 | +0.00 |
| 55 | 38.600 | 1158.0 | whoosh_xfade | crossfade into shot 12 | -16 | -22.0 | -36.8 | +0.00 |
| 56 | 38.833 | 1165.0 | freewheel | the bike freewheels downhill | -13 | -19.0 | -33.8 | +0.00 |
| 57 | 41.967 | 1259.0 | whoosh | downhill | -15 | -21.0 | -35.8 | +0.00 |
| 58 | 42.967 | 1289.0 | ting | only once | -15 | -21.0 | -35.8 | +0.00 |
| 59 | 43.333 | 1300.0 | amb_glide (bed, integrated) | the approach: air rushing (shot 13) | -27 | -27.0 | -41.8 | +0.00 |
| 60 | 43.467 | 1304.0 | whoosh_xfade | crossfade into shot 13 | -16 | -22.0 | -36.8 | +0.00 |
| 61 | 44.733 | 1342.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 62 | 44.767 | 1343.0 | slip | the jet tips sideways: the wind roars across the fuselage | -10 | -16.0 | -30.8 | +0.00 |
| 63 | 46.567 | 1397.0 | ting | a glider trick | -17 | -23.0 | -37.8 | +0.00 |
| 64 | 47.900 | 1437.0 | amb_track (bed, integrated) | the runway: race and crowd (shot 14) | -27 | -27.0 | -41.8 | +0.00 |
| 65 | 48.467 | 1454.0 | tyre | the wheels hit: squeal + thump | -6 | -12.0 | -26.8 | +0.00 |
| 66 | 49.467 | 1484.0 | crunch | the nose wheel folds | -6 | -12.0 | -26.8 | +0.00 |
| 67 | 49.533 | 1486.0 | scrape | the nose scrapes along the runway | -9 | -15.0 | -29.8 | +0.00 |
| 68 | 50.300 | 1509.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 69 | 50.367 | 1511.0 | gasp | the crowd gasps | -14 | -20.0 | -34.8 | +0.00 |
| 70 | 51.167 | 1535.0 | thud | it stops | -12 | -18.0 | -32.8 | +0.00 |
| 71 | 52.400 | 1572.0 | amb_after (bed, integrated) | after the stop: crowd, wind (shots 15-16) | -28 | -28.0 | -42.8 | +0.00 |
| 72 | 52.467 | 1574.0 | slide_inflate | the slides inflate | -12 | -18.0 | -32.8 | +0.00 |
| 73 | 53.000 | 1590.0 | whee | down the slides | -15 | -21.0 | -35.8 | +0.00 |
| 74 | 53.400 | 1602.0 | cheer | everyone's fine: the crowd cheers | -13 | -19.0 | -33.8 | +0.00 |
| 75 | 53.867 | 1616.0 | whoosh_xfade | crossfade into shot 16 | -16 | -22.0 | -36.8 | +0.00 |
| 76 | 55.533 | 1666.0 | shutter | his old photo pops up | -13 | -19.0 | -33.8 | +0.00 |
| 77 | 56.600 | 1698.0 | ting | that exact base | -14 | -20.0 | -34.8 | +0.00 |
| 78 | 56.933 | 1708.0 | amb_cruise (bed, integrated) | flying again: two healthy engines (shot 17) | -28 | -28.0 | -42.8 | +0.00 |
| 79 | 57.067 | 1712.0 | whoosh_xfade | crossfade into shot 17 | -16 | -22.0 | -36.8 | +0.00 |
| 80 | 57.400 | 1722.0 | ratchet | a wrench fixes the jet | -13 | -19.0 | -33.8 | +0.00 |
| 81 | 58.300 | 1749.0 | flyby | the jet sweeps past | -12 | -18.0 | -32.8 | +0.00 |
| 82 | 59.500 | 1785.0 | pages | twenty-five years of calendar pages | -14 | -20.0 | -34.8 | +0.00 |
| 83 | 60.400 | 1812.0 | amb_after (bed, integrated) | golden evening at the track (shots 18-19) | -28 | -28.0 | -42.8 | +0.00 |
| 84 | 60.533 | 1816.0 | whoosh_xfade | crossfade into shot 18 | -16 | -22.0 | -36.8 | +0.00 |
| 85 | 61.167 | 1835.0 | pop | the nickname banner | -12 | -18.0 | -32.8 | +0.00 |
| 86 | 62.200 | 1866.0 | flag | the chequered flag waves | -15 | -21.0 | -35.8 | +0.00 |
| 87 | 64.300 | 1929.0 | car_pass | a car crosses the line | -15 | -21.0 | -35.8 | +0.00 |
| 88 | 64.967 | 1949.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.8 | +0.00 |
| 89 | 65.267 | 1958.0 | pop | it was a jet: ding | -12 | -18.0 | -32.8 | +0.00 |
| 90 | 65.433 | 1963.0 | cheer | the crowd cheers the winner | -14 | -20.0 | -34.8 | +0.00 |
