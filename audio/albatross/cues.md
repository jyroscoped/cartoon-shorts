# albatross - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/albatross/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,193,600 samples = 66.533 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.5 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -34.3 LUFS (voice gain +6.12 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.72 dB, active (>0.1 dB) on 18.48 % of samples, >0.5 dB on 8.70 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.5 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook | 0.00-3.87 | -15.5 | -25.5 | -36.6 | -25.2 | 9.7 | 9.0 | 5.2 |
| plane | 3.87-11.00 | -14.6 | -25.1 | -37.5 | -24.9 | 10.3 | 9.7 | 5.6 |
| engine | 11.00-13.37 | -14.3 | -24.8 | -34.4 | -24.4 | 10.1 | 8.7 | 3.8 |
| money | 13.37-21.37 | -15.0 | -25.5 | -34.8 | -25.1 | 10.1 | 9.5 | 6.0 |
| takeoff | 21.37-25.23 | -14.8 | -24.8 | -33.8 | -24.2 | 9.5 | 9.5 | 7.2 |
| sea | 25.23-29.70 | -14.4 | -24.9 | -32.7 | -24.2 | 9.9 | 9.3 | 6.7 |
| spent | 29.70-34.50 | -14.7 | -25.7 | -34.4 | -25.2 | 10.5 | 10.4 | 4.4 |
| boat | 34.50-38.87 | -13.9 | -24.9 | -36.2 | -24.6 | 10.7 | 11.0 | 5.9 |
| calm | 38.87-42.43 | -14.3 | -24.8 | -36.8 | -24.5 | 10.2 | 11.1 | 6.8 |
| wing | 42.43-51.33 | -14.7 | -25.7 | -33.5 | -25.1 | 10.5 | 9.0 | 6.9 |
| cramp | 51.33-55.17 | -15.2 | -25.7 | -31.8 | -25.0 | 9.8 | 9.8 | 2.5 |
| france | 55.17-58.57 | -15.1 | -25.1 | -33.3 | -24.5 | 9.4 | 8.2 | 4.2 |
| prize | 58.57-60.80 | -14.7 | -25.2 | -33.8 | -24.6 | 9.9 | 9.3 | 7.4 |
| three | 60.80-63.73 | -14.5 | -24.5 | -33.4 | -24.1 | 9.6 | 8.1 | 5.0 |
| ending | 63.73-66.53 | -14.4 | -24.4 | -31.9 | -23.9 | 9.5 | 9.1 | 0.4 |

## Music map (original cycling tune, D major, 2/4, 126 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, plane -10.5, engine -10.5, money -10.5, takeoff -10.0, sea -10.5, spent -11.0, boat -11.0, calm -10.5, wing -11.0, cramp -10.5, france -10.0, prize -10.5, three -10.0, ending -10.0. Applied section gains (dB): hook -9.4, plane -9.4, engine -7.1, money -9.3, takeoff -11.3, sea -10.2, spent -7.3, boat -8.4, calm -9.3, wing -8.1, cramp -7.3, france -9.6, prize -9.5, three -8.1, ending -8.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the pedalling plucks alone, then a wide open chord when the plane is seen |
| 3.92 | 118 | plane: a soft horn measures the wing, vibes and plucks for tubes and film, a music box for the ten-year-old |
| 11.04 | 331 | engine: a chugging low pluck, a chord on 'cyclist', the fife greets Bryan |
| 13.41 | 402 | money: a friendly horn, three sinking chords for the debt, a glitter run to the prize, a cheeky chord on 'muscle' |
| 21.41 | 642 | takeoff: a held chord and quickening plucks, the full tune as she lifts, the fife skimming the water |
| 25.27 | 758 | sea: an easy ride, the minor turn of the wind and a drum on 'against'; the radio dies on a falling chord |
| 29.74 | 892 | spent: the pedalling figure at three quarters speed, one last drop of a note, cramp chords, grey pads in the haze |
| 34.54 | 1036 | boat: the tuba gives up step by step; plucks climb with the plane and wait at the hook |
| 38.91 | 1167 | calm: smooth pads and vibes in the still air; a drooping tuba, and the pedals start again on 'keep' |
| 42.47 | 1274 | wing: light plucks for the air, three steps down on 'pushing'; a scurry for the small wing, a big engine chord; tuba sinks in the snow; slow pads for the giant wing |
| 51.37 | 1541 | cramp: one pluck engine and three sharper and sharper cramp chords |
| 55.21 | 1656 | france: the noble horn sees land, the fife sprints in, the full chord as she touches the sand |
| 58.61 | 1758 | prize: the strolling horn, a rich chord on 'twice' |
| 60.84 | 1825 | three: a brighter chord for each costume, an engine chug under the last |
| 63.77 | 1913 | ending: the pedalling figure winding down, the flop into the sand, the button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_fly (bed, integrated) | ambience from shot 1 | -28 | -28.0 | -42.8 | +0.00 |
| 2 | 0.067 | 2.0 | chain | pedals turning | -17 | -23.0 | -37.8 | +0.00 |
| 3 | 1.533 | 46.0 | huff | hard work | -18 | -24.0 | -38.8 | +0.00 |
| 4 | 2.967 | 89.0 | wide | the plane is seen | -14 | -20.0 | -34.8 | +0.00 |
| 5 | 3.500 | 105.0 | gull | a gull looks | -17 | -23.0 | -37.8 | +0.00 |
| 6 | 3.733 | 112.0 | amb_field (bed, integrated) | ambience from shot 2 | -32 | -32.0 | -46.8 | +0.00 |
| 7 | 3.867 | 116.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 8 | 3.867 | 116.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 9 | 4.433 | 133.0 | ting | wings | -18 | -24.0 | -38.8 | +0.00 |
| 10 | 5.333 | 160.0 | jet | as wide as an airliner | -14 | -20.0 | -34.8 | +0.00 |
| 11 | 6.067 | 182.0 | amb_shed (bed, integrated) | ambience from shot 3 | -36 | -36.0 | -50.8 | +0.00 |
| 12 | 6.200 | 186.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.8 | +0.00 |
| 13 | 6.933 | 208.0 | bend | a thin tube bends | -14 | -20.0 | -34.8 | +0.00 |
| 14 | 7.600 | 228.0 | tap | foam | -16 | -22.0 | -36.8 | +0.00 |
| 15 | 8.167 | 245.0 | film | plastic film | -14 | -20.0 | -34.8 | +0.00 |
| 16 | 8.867 | 266.0 | film | it floats | -18 | -24.0 | -38.8 | +0.00 |
| 17 | 8.900 | 267.0 | amb_field2 (bed, integrated) | ambience from shot 4 | -32 | -32.0 | -46.8 | +0.00 |
| 18 | 9.033 | 271.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.8 | +0.00 |
| 19 | 9.100 | 273.0 | creak | on the scales | -14 | -20.0 | -34.8 | +0.00 |
| 20 | 10.100 | 303.0 | giggle | a ten-year-old | -17 | -23.0 | -37.8 | +0.00 |
| 21 | 10.867 | 326.0 | amb_shed2 (bed, integrated) | ambience from shot 5 | -36 | -36.0 | -50.8 | +0.00 |
| 22 | 11.000 | 330.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.8 | +0.00 |
| 23 | 11.133 | 334.0 | chug | the engine | -14 | -20.0 | -34.8 | +0.00 |
| 24 | 11.833 | 355.0 | bike | it is a cyclist | -11 | -17.0 | -31.8 | +0.00 |
| 25 | 12.533 | 376.0 | chime | Bryan | -17 | -23.0 | -37.8 | +0.00 |
| 26 | 13.233 | 397.0 | amb_office (bed, integrated) | ambience from shot 6 | -36 | -36.0 | -50.8 | +0.00 |
| 27 | 13.367 | 401.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 28 | 14.067 | 422.0 | chime | Paul | -18 | -24.0 | -38.8 | +0.00 |
| 29 | 15.167 | 455.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 30 | 15.933 | 478.0 | sign | signed | -14 | -20.0 | -34.8 | +0.00 |
| 31 | 16.367 | 491.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 32 | 16.800 | 504.0 | papers | bills pile up | -14 | -20.0 | -34.8 | +0.00 |
| 33 | 16.967 | 509.0 | papers | bills pile up | -14 | -20.0 | -34.8 | +0.00 |
| 34 | 17.133 | 514.0 | papers | bills pile up | -14 | -20.0 | -34.8 | +0.00 |
| 35 | 17.133 | 514.0 | thud | a heavy pile | -10 | -16.0 | -30.8 | +0.00 |
| 36 | 17.300 | 519.0 | papers | bills pile up | -14 | -20.0 | -34.8 | +0.00 |
| 37 | 17.467 | 524.0 | papers | bills pile up | -14 | -20.0 | -34.8 | +0.00 |
| 38 | 17.933 | 538.0 | sag | oh dear | -17 | -23.0 | -37.8 | +0.00 |
| 39 | 18.467 | 554.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 40 | 18.833 | 565.0 | pop | a thought | -17 | -23.0 | -37.8 | +0.00 |
| 41 | 19.100 | 573.0 | coins | a prize | -11 | -17.0 | -31.8 | +0.00 |
| 42 | 19.600 | 588.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 43 | 19.700 | 591.0 | slide | across the map | -18 | -24.0 | -38.8 | +0.00 |
| 44 | 20.733 | 622.0 | flex | muscle | -12 | -18.0 | -32.8 | +0.00 |
| 45 | 21.233 | 637.0 | amb_beach (bed, integrated) | ambience from shot 10 | -30 | -30.0 | -44.8 | +0.00 |
| 46 | 21.367 | 641.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.8 | +0.00 |
| 47 | 21.533 | 646.0 | chain | faster and faster | -15 | -21.0 | -35.8 | +0.00 |
| 48 | 21.733 | 652.0 | steps | the crew runs along | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 21.967 | 659.0 | steps | the crew runs along | -19 | -25.0 | -39.8 | +0.00 |
| 50 | 22.200 | 666.0 | steps | the crew runs along | -19 | -25.0 | -39.8 | +0.00 |
| 51 | 22.433 | 673.0 | steps | the crew runs along | -19 | -25.0 | -39.8 | +0.00 |
| 52 | 22.667 | 680.0 | steps | the crew runs along | -19 | -25.0 | -39.8 | +0.00 |
| 53 | 22.900 | 687.0 | steps | the crew runs along | -19 | -25.0 | -39.8 | +0.00 |
| 54 | 23.133 | 694.0 | lift | off she goes | -10 | -16.0 | -30.8 | +0.00 |
| 55 | 23.433 | 703.0 | cheer | the crew cheers | -16 | -22.0 | -36.8 | +0.00 |
| 56 | 23.733 | 712.0 | amb_fly2 (bed, integrated) | ambience from shot 11 | -29 | -29.0 | -43.8 | +0.00 |
| 57 | 23.867 | 716.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 58 | 24.367 | 731.0 | duck | a gull ducks | -13 | -19.0 | -33.8 | +0.00 |
| 59 | 24.933 | 748.0 | splash | so close | -16 | -22.0 | -36.8 | +0.00 |
| 60 | 25.233 | 757.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.8 | +0.00 |
| 61 | 25.800 | 774.0 | gulp | drinking | -12 | -18.0 | -32.8 | +0.00 |
| 62 | 26.900 | 807.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 63 | 27.067 | 812.0 | gust | the wind turns | -11 | -17.0 | -31.8 | +0.00 |
| 64 | 27.467 | 824.0 | film | the film shivers | -12 | -18.0 | -32.8 | +0.00 |
| 65 | 27.700 | 831.0 | gust | against him | -9 | -15.0 | -29.8 | +0.00 |
| 66 | 28.333 | 850.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 67 | 28.700 | 861.0 | beep | the radio | -17 | -23.0 | -37.8 | +0.00 |
| 68 | 29.133 | 874.0 | zap | the radio dies | -8 | -14.0 | -28.8 | +0.00 |
| 69 | 29.567 | 887.0 | amb_tired (bed, integrated) | ambience from shot 15 | -30 | -30.0 | -44.8 | +0.00 |
| 70 | 29.700 | 891.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.8 | +0.00 |
| 71 | 30.700 | 921.0 | drip | the last drop | -12 | -18.0 | -32.8 | +0.00 |
| 72 | 31.133 | 934.0 | tap | empty | -11 | -17.0 | -31.8 | +0.00 |
| 73 | 31.667 | 950.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 74 | 32.000 | 960.0 | huff | tired legs | -16 | -22.0 | -36.8 | +0.00 |
| 75 | 32.400 | 972.0 | cramp | cramp | -10 | -16.0 | -30.8 | +0.00 |
| 76 | 32.467 | 974.0 | yelp | ouch | -15 | -21.0 | -35.8 | +0.00 |
| 77 | 32.700 | 981.0 | cramp | cramp | -12 | -18.0 | -32.8 | +0.00 |
| 78 | 33.067 | 992.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 79 | 33.167 | 995.0 | haze | only haze | -17 | -23.0 | -37.8 | +0.00 |
| 80 | 34.500 | 1035.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 81 | 34.667 | 1040.0 | putt | the boat comes alongside | -15 | -21.0 | -35.8 | +0.00 |
| 82 | 34.833 | 1045.0 | huff | it is over | -14 | -20.0 | -34.8 | +0.00 |
| 83 | 36.300 | 1089.0 | amb_fly3 (bed, integrated) | ambience from shot 19 | -30 | -30.0 | -44.8 | +0.00 |
| 84 | 36.433 | 1093.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 85 | 36.800 | 1104.0 | climb | one last climb | -13 | -19.0 | -33.8 | +0.00 |
| 86 | 38.067 | 1142.0 | gaff | the hook goes up | -14 | -20.0 | -34.8 | +0.00 |
| 87 | 38.867 | 1166.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 88 | 39.533 | 1186.0 | gull | a gull glides by | -19 | -25.0 | -39.8 | +0.00 |
| 89 | 39.800 | 1194.0 | smooth | smooth air | -13 | -19.0 | -33.8 | +0.00 |
| 90 | 40.400 | 1212.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 91 | 40.500 | 1215.0 | sag | but | -17 | -23.0 | -37.8 | +0.00 |
| 92 | 41.733 | 1252.0 | chain | pedalling again | -13 | -19.0 | -33.8 | +0.00 |
| 93 | 42.300 | 1269.0 | amb_sky (bed, integrated) | ambience from shot 22 | -34 | -34.0 | -48.8 | +0.00 |
| 94 | 42.433 | 1273.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.8 | +0.00 |
| 95 | 42.900 | 1287.0 | air | air over the wing | -15 | -21.0 | -35.8 | +0.00 |
| 96 | 43.300 | 1299.0 | lift2 | up she stays | -14 | -20.0 | -34.8 | +0.00 |
| 97 | 43.733 | 1312.0 | push | air pushed down | -11 | -17.0 | -31.8 | +0.00 |
| 98 | 43.900 | 1317.0 | push | air pushed down | -11 | -17.0 | -31.8 | +0.00 |
| 99 | 44.067 | 1322.0 | push | air pushed down | -11 | -17.0 | -31.8 | +0.00 |
| 100 | 44.633 | 1339.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 101 | 45.400 | 1362.0 | rush | a small wing has to rush | -10 | -16.0 | -30.8 | +0.00 |
| 102 | 46.867 | 1406.0 | roar | a big engine | -9 | -15.0 | -29.8 | +0.00 |
| 103 | 47.233 | 1417.0 | amb_snow (bed, integrated) | ambience from shot 24 | -33 | -33.0 | -47.8 | +0.00 |
| 104 | 47.367 | 1421.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 105 | 47.500 | 1425.0 | sink | down into the snow | -12 | -18.0 | -32.8 | +0.00 |
| 106 | 48.433 | 1453.0 | pat | a snowshoe stays on top | -11 | -17.0 | -31.8 | +0.00 |
| 107 | 49.100 | 1473.0 | amb_fly4 (bed, integrated) | ambience from shot 25 | -30 | -30.0 | -44.8 | +0.00 |
| 108 | 49.233 | 1477.0 | whoosh_xfade | crossfade into shot 25 | -19 | -25.0 | -39.8 | +0.00 |
| 109 | 49.300 | 1479.0 | spread | the weight spreads | -15 | -21.0 | -35.8 | +0.00 |
| 110 | 50.867 | 1526.0 | gull | overtaken by a gull | -13 | -19.0 | -33.8 | +0.00 |
| 111 | 51.333 | 1540.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 112 | 52.467 | 1574.0 | ting | one pair of legs | -15 | -21.0 | -35.8 | +0.00 |
| 113 | 52.867 | 1586.0 | amb_tired2 (bed, integrated) | ambience from shot 27 | -30 | -30.0 | -44.8 | +0.00 |
| 114 | 53.000 | 1590.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 115 | 53.500 | 1605.0 | cramp | a leg cramps | -11 | -17.0 | -31.8 | +0.00 |
| 116 | 53.600 | 1608.0 | yelp | ouch | -15 | -21.0 | -35.8 | +0.00 |
| 117 | 54.267 | 1628.0 | cramp | a leg cramps | -10 | -16.0 | -30.8 | +0.00 |
| 118 | 54.367 | 1631.0 | yelp | ouch | -14 | -20.0 | -34.8 | +0.00 |
| 119 | 54.700 | 1641.0 | cramp | a leg cramps | -8 | -14.0 | -28.8 | +0.00 |
| 120 | 54.800 | 1644.0 | yelp | ouch | -12 | -18.0 | -32.8 | +0.00 |
| 121 | 55.033 | 1651.0 | amb_fly5 (bed, integrated) | ambience from shot 28 | -29 | -29.0 | -43.8 | +0.00 |
| 122 | 55.167 | 1655.0 | whoosh_xfade | crossfade into shot 28 | -19 | -25.0 | -39.8 | +0.00 |
| 123 | 56.067 | 1682.0 | wide2 | France | -14 | -20.0 | -34.8 | +0.00 |
| 124 | 56.667 | 1700.0 | cheer | people on the beach | -15 | -21.0 | -35.8 | +0.00 |
| 125 | 57.067 | 1712.0 | amb_sand (bed, integrated) | ambience from shot 29 | -30 | -30.0 | -44.8 | +0.00 |
| 126 | 57.200 | 1716.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 127 | 57.533 | 1726.0 | land | wheels on the sand | -8 | -14.0 | -28.8 | +0.00 |
| 128 | 58.133 | 1744.0 | cheer | hurrah | -14 | -20.0 | -34.8 | +0.00 |
| 129 | 58.433 | 1753.0 | amb_office2 (bed, integrated) | ambience from shot 30 | -36 | -36.0 | -50.8 | +0.00 |
| 130 | 58.567 | 1757.0 | whoosh_xfade | crossfade into shot 30 | -19 | -25.0 | -39.8 | +0.00 |
| 131 | 59.167 | 1775.0 | coins | money | -14 | -20.0 | -34.8 | +0.00 |
| 132 | 59.400 | 1782.0 | coins | twice as much | -10 | -16.0 | -30.8 | +0.00 |
| 133 | 60.300 | 1809.0 | papers | the bills fly | -13 | -19.0 | -33.8 | +0.00 |
| 134 | 60.667 | 1820.0 | amb_sand2 (bed, integrated) | ambience from shot 31 | -31 | -31.0 | -45.8 | +0.00 |
| 135 | 60.800 | 1824.0 | whoosh_xfade | crossfade into shot 31 | -19 | -25.0 | -39.8 | +0.00 |
| 136 | 61.500 | 1845.0 | snap | goggles on | -12 | -18.0 | -32.8 | +0.00 |
| 137 | 62.367 | 1871.0 | pop | holiday wear | -13 | -19.0 | -33.8 | +0.00 |
| 138 | 62.633 | 1879.0 | camera | a snapshot | -13 | -19.0 | -33.8 | +0.00 |
| 139 | 63.100 | 1893.0 | chug | the engine | -10 | -16.0 | -30.8 | +0.00 |
| 140 | 63.733 | 1912.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 141 | 64.667 | 1940.0 | huff | worn out | -15 | -21.0 | -35.8 | +0.00 |
| 142 | 65.033 | 1951.0 | fall | over he goes | -13 | -19.0 | -33.8 | +0.00 |
| 143 | 65.300 | 1959.0 | flop | flat in the sand | -7 | -13.0 | -27.8 | +0.00 |
| 144 | 66.067 | 1982.0 | gull | a gull lands on him | -15 | -21.0 | -35.8 | +0.00 |
