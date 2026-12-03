# dragons - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/dragons/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,168,000 samples = 66.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.7 LU, max momentary -10.0 LUFS, max short-term -13.6 LUFS
- Stems: voice -14.8 LUFS, music -25.2 LUFS, sfx -36.1 LUFS (voice gain +6.16 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.87 dB, active (>0.1 dB) on 18.71 % of samples, >0.5 dB on 8.61 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.8 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.1 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.13 | -14.5 | -25.5 | -37.4 | -25.2 | 10.7 | 9.1 | 2.2 |
| palace+zhang (2-3) | 2.13-6.97 | -14.6 | -26.0 | -38.5 | -25.7 | 11.1 | 11.5 | 6.8 |
| jar (4-6) | 6.97-14.80 | -14.8 | -24.4 | -40.0 | -24.3 | 9.5 | 9.1 | 5.1 |
| demo+court (7-8) | 14.80-20.87 | -14.3 | -24.3 | -33.1 | -23.8 | 9.5 | 9.0 | 5.9 |
| years+quiet (9-10) | 20.87-25.47 | -15.0 | -24.7 | -32.9 | -24.3 | 9.3 | 9.5 | 5.0 |
| stops+rivals (11-12) | 25.47-30.83 | -14.0 | -28.0 | -38.6 | -27.6 | 13.6 | 15.0 | 5.3 |
| gate+news (13-14) | 30.83-38.03 | -15.1 | -24.6 | -35.9 | -24.3 | 9.3 | 10.5 | 5.2 |
| cards 1-2 (15-16) | 38.03-43.30 | -14.5 | -26.7 | -39.4 | -26.5 | 12.0 | 11.5 | 8.5 |
| cards 3-4 (17-18) | 43.30-52.30 | -14.9 | -26.9 | -39.5 | -26.7 | 11.8 | 11.2 | 7.9 |
| lost (19) | 52.30-55.97 | -15.4 | -26.4 | -41.7 | -26.6 | 11.3 | 10.8 | 5.4 |
| lab (20) | 55.97-60.23 | -14.4 | -27.6 | -36.1 | -27.2 | 12.7 | 12.0 | 7.9 |
| finale (21) | 60.23-66.00 | -14.4 | -22.5 | -37.6 | -22.4 | 8.0 | 7.3 | 2.9 |

## Music map (original prairie fair-band tune, G major, 128 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, palace -10.0, demo -10.0, quiet -11.5, rivals -10.0, science -12.0, lost -11.0, finale -9.5. Applied section gains (dB): hook -7.8, palace -11.6, demo -6.3, quiet -7.9, rivals -8.6, science -11.7, lost -9.6, finale -10.7.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.12 | 4 | hook: hushed pentatonic pluck pulse over a D pad, cut for the first clang + a low drum, roll into the flash |
| 2.23 | 67 | palace: the pluck theme over pads, flute joins on 'Zhang Heng', glock sparkles on 'new' and 'jar' |
| 14.85 | 446 | demo: tense tuba pulse + pad as the earth shakes, roll to a dead stop for the clang + drum, a warm horn chord and glock on 'impressed' |
| 20.97 | 629 | quiet: slow vibes theme for the passing years, silence before the west dragon lets go, low drum + cymbal on its clang, a held hush |
| 28.18 | 846 | rivals: sneaky low pluck steps, a sinking horn on 'broken', a galloping pluck pulse + flute for the messenger, tense tuba for 'unluckily', a bright stab + drum on 'far away' |
| 38.15 | 1145 | science: the theme on vibes over a soft pluck pulse and pads for the cards, a falling glock on 'one ball out' |
| 52.40 | 1572 | lost: a Bm pad and two slow flute notes falling on 'lost' |
| 56.09 | 1683 | finale: the pluck theme back for the lab, glock on 'worked', flute + low plucks for the hillside, a soft open D chord on 'either' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_evening (bed, integrated) | hook: the palace courtyard at dusk, crickets, breeze (shot 1) | -28 | -28.0 | -42.8 | +0.00 |
| 2 | 0.700 | 21.0 | rumble | a faint, far-off quake that nobody feels | -20 | -26.0 | -40.8 | +0.00 |
| 3 | 1.417 | 42.5 | ball_fall | the ball whistles down | -22 | -28.0 | -42.8 | +0.00 |
| 4 | 1.867 | 56.0 | clang | a bronze ball drops into a toad's mouth (frame 56) | -9 | -15.0 | -29.8 | +0.00 |
| 5 | 2.000 | 60.0 | amb_court (bed, integrated) | the palace by day: breeze, sparrows (shots 2-6) | -29 | -29.0 | -43.8 | +0.00 |
| 6 | 2.133 | 64.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -28.8 | +0.00 |
| 7 | 6.500 | 195.0 | cloth | the cloth is pulled off the jar | -12 | -18.0 | -32.8 | +0.00 |
| 8 | 7.667 | 230.0 | sparkle | the bronze jar gleams | -15 | -21.0 | -35.8 | +0.00 |
| 9 | 10.667 | 320.0 | ting | the little ball | -17 | -23.0 | -37.8 | +0.00 |
| 10 | 12.867 | 386.0 | pop | a bronze toad | -16 | -22.0 | -36.8 | +0.00 |
| 11 | 14.033 | 421.0 | pop | mouth wide open | -16 | -22.0 | -36.8 | +0.00 |
| 12 | 14.667 | 440.0 | amb_crowd (bed, integrated) | the court gathered round the jar: murmur (shots 7-8) | -28 | -28.0 | -42.8 | +0.00 |
| 13 | 15.067 | 452.0 | rumble | the earth shakes | -9 | -15.0 | -29.8 | +0.00 |
| 14 | 16.033 | 481.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 15 | 17.017 | 510.5 | ball_fall | the ball whistles down | -22 | -28.0 | -42.8 | +0.00 |
| 16 | 17.467 | 524.0 | clang | a bronze ball drops into a toad's mouth (frame 524) | -7 | -13.0 | -27.8 | +0.00 |
| 17 | 18.267 | 548.0 | arrow | the arrow swoops to the quake | -15 | -21.0 | -35.8 | +0.00 |
| 18 | 18.267 | 548.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 19 | 20.067 | 602.0 | applause | the court applauds | -15 | -21.0 | -35.8 | +0.00 |
| 20 | 20.733 | 622.0 | amb_evening (bed, integrated) | years pass: evening, crickets (shot 9) | -29 | -29.0 | -43.8 | +0.00 |
| 21 | 20.867 | 626.0 | whoosh_xfade | crossfade into shot 9 | -17 | -23.0 | -37.8 | +0.00 |
| 22 | 21.067 | 632.0 | snore | the guard snores on his stool | -18 | -24.0 | -38.8 | +0.00 |
| 23 | 22.167 | 665.0 | amb_quiet (bed, integrated) | one quiet day: a near-silent courtyard (shot 10) | -33 | -33.0 | -47.8 | +0.00 |
| 24 | 22.300 | 669.0 | whoosh_xfade | crossfade into shot 10 | -17 | -23.0 | -37.8 | +0.00 |
| 25 | 23.100 | 693.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 26 | 24.383 | 731.5 | ball_fall | the ball whistles down | -22 | -28.0 | -42.8 | +0.00 |
| 27 | 24.833 | 745.0 | clang | a bronze ball drops into a toad's mouth (frame 745) | -5 | -11.0 | -25.8 | +0.00 |
| 28 | 25.333 | 760.0 | amb_crowd (bed, integrated) | the court, frozen, then whispering rivals (shots 11-12) | -31 | -31.0 | -45.8 | +0.00 |
| 29 | 25.533 | 766.0 | freeze | everyone freezes: a hush | -24 | -30.0 | -44.8 | +0.00 |
| 30 | 26.400 | 792.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 31 | 28.933 | 868.0 | snicker | the rivals snicker | -18 | -24.0 | -38.8 | +0.00 |
| 32 | 30.300 | 909.0 | slide_down | broken: a mocking slide whistle | -16 | -22.0 | -36.8 | +0.00 |
| 33 | 30.700 | 921.0 | amb_gate (bed, integrated) | the gate: wind through the tower (shot 13) | -29 | -29.0 | -43.8 | +0.00 |
| 34 | 30.833 | 925.0 | hooves | the messenger gallops through the gate | -12 | -18.0 | -32.8 | +0.00 |
| 35 | 30.833 | 925.0 | whoosh_xfade | crossfade into shot 13 | -17 | -23.0 | -37.8 | +0.00 |
| 36 | 33.533 | 1006.0 | amb_crowd (bed, integrated) | the court hears the news (shot 14) | -28 | -28.0 | -42.8 | +0.00 |
| 37 | 35.667 | 1070.0 | scroll | the scroll unrolls | -13 | -19.0 | -33.8 | +0.00 |
| 38 | 36.267 | 1088.0 | rumble | the map's quake rings | -19 | -25.0 | -39.8 | +0.00 |
| 39 | 36.667 | 1100.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 40 | 36.800 | 1104.0 | gasp | the court gasps | -14 | -20.0 | -34.8 | +0.00 |
| 41 | 37.900 | 1137.0 | amb_card (bed, integrated) | cards: soft room tone (shots 15-18) | -35 | -35.0 | -49.8 | +0.00 |
| 42 | 38.033 | 1141.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 43 | 38.667 | 1160.0 | wobble | the waves ripple out | -19 | -25.0 | -39.8 | +0.00 |
| 44 | 40.133 | 1204.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 45 | 42.033 | 1261.0 | rope | the heavy weight on its rope | -15 | -21.0 | -35.8 | +0.00 |
| 46 | 43.300 | 1299.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 47 | 43.800 | 1314.0 | bus | a bus idles then pulls off | -17 | -23.0 | -37.8 | +0.00 |
| 48 | 45.000 | 1350.0 | lurch | the bus jerks forward | -13 | -19.0 | -33.8 | +0.00 |
| 49 | 47.533 | 1426.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 50 | 47.767 | 1433.0 | rumble | the jar moves with the ground | -18 | -24.0 | -38.8 | +0.00 |
| 51 | 51.233 | 1537.0 | tap | the weight nudges the ball | -15 | -21.0 | -35.8 | +0.00 |
| 52 | 52.033 | 1561.0 | clang_small | the ball drops on the card | -14 | -20.0 | -34.8 | +0.00 |
| 53 | 52.167 | 1565.0 | amb_evening (bed, integrated) | the empty plinth at dusk (shot 19) | -30 | -30.0 | -44.8 | +0.00 |
| 54 | 52.300 | 1569.0 | whoosh_xfade | crossfade into shot 19 | -17 | -23.0 | -37.8 | +0.00 |
| 55 | 55.433 | 1663.0 | slide_down | lost: a sad falling note | -20 | -26.0 | -40.8 | +0.00 |
| 56 | 55.833 | 1675.0 | amb_lab (bed, integrated) | the modern lab (shot 20) | -33 | -33.0 | -47.8 | +0.00 |
| 57 | 55.967 | 1679.0 | whoosh_xfade | crossfade into shot 20 | -17 | -23.0 | -37.8 | +0.00 |
| 58 | 57.400 | 1722.0 | tools | the scientists build the replica | -18 | -24.0 | -38.8 | +0.00 |
| 59 | 58.733 | 1762.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 60 | 59.000 | 1770.0 | rumble | a shake table rumbles | -14 | -20.0 | -34.8 | +0.00 |
| 61 | 59.217 | 1776.5 | ball_fall | the ball whistles down | -22 | -28.0 | -42.8 | +0.00 |
| 62 | 59.667 | 1790.0 | clang | a bronze ball drops into a toad's mouth (frame 1790) | -9 | -15.0 | -29.8 | +0.00 |
| 63 | 59.867 | 1796.0 | cheer | it worked: the scientists cheer | -16 | -22.0 | -36.8 | +0.00 |
| 64 | 60.100 | 1803.0 | amb_hill (bed, integrated) | the hillside at golden hour: crickets, breeze, birds (shot 21) | -28 | -28.0 | -42.8 | +0.00 |
| 65 | 60.233 | 1807.0 | whoosh_xfade | crossfade into shot 21 | -17 | -23.0 | -37.8 | +0.00 |
| 66 | 60.333 | 1810.0 | whistle | the farmer whistles past | -20 | -26.0 | -40.8 | +0.00 |
| 67 | 61.167 | 1835.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 68 | 62.667 | 1880.0 | rumble | a far, faint quake | -22 | -28.0 | -42.8 | +0.00 |
| 69 | 64.067 | 1922.0 | plop | the buried dragon's ball drops into the grass | -14 | -20.0 | -34.8 | +0.00 |
