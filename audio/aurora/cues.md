# aurora - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/aurora/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,264,000 samples = 68.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.5 LUFS, max short-term -13.8 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -37.1 LUFS (voice gain +6.28 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.72 dB, active (>0.1 dB) on 18.78 % of samples, >0.5 dB on 8.43 %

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
| hook (1) | 0.00-4.77 | -15.0 | -26.0 | -39.0 | -25.8 | 10.8 | 10.2 | 5.3 |
| england (2-3) | 4.77-14.27 | -14.6 | -24.6 | -39.6 | -24.5 | 9.9 | 9.4 | 5.5 |
| sky (4) | 14.27-18.50 | -14.2 | -25.3 | -35.9 | -24.9 | 10.6 | 11.1 | 6.3 |
| camp (5) | 18.50-22.63 | -14.2 | -23.3 | -38.8 | -23.2 | 9.0 | 7.0 | 4.7 |
| sparks+fire (6-7) | 22.63-27.90 | -14.7 | -25.2 | -32.1 | -24.5 | 9.8 | 9.8 | 6.3 |
| idea+unplug (8-9) | 27.90-35.13 | -14.5 | -25.6 | -37.2 | -25.4 | 10.9 | 11.6 | 4.5 |
| luckily+unluckily (10-11) | 35.13-40.60 | -14.8 | -25.0 | -38.9 | -24.8 | 10.1 | 11.4 | 4.3 |
| cards 1-2 (12-13) | 40.60-48.70 | -14.9 | -27.3 | -40.8 | -27.1 | 12.2 | 12.4 | 8.8 |
| cards 3-4 (14-15) | 48.70-57.07 | -15.0 | -26.7 | -38.3 | -26.5 | 11.5 | 11.3 | 6.8 |
| today (16) | 57.07-61.60 | -15.0 | -26.0 | -40.9 | -25.9 | 10.9 | 10.4 | 7.6 |
| finale (17) | 61.60-65.27 | -14.1 | -23.4 | -38.0 | -23.3 | 9.2 | 8.6 | 6.0 |
| solar (18) | 65.27-68.00 | -15.9 | -23.0 | -39.6 | -22.9 | 7.0 | 7.1 | 3.3 |

## Music map (original prairie fair-band tune, G major, 128 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, england -10.0, sky -10.0, chaos -10.5, idea -10.5, science -12.0, today -11.0, finale -9.5. Applied section gains (dB): hook -8.5, england -8.1, sky -10.8, chaos -9.6, idea -9.7, science -12.0, today -8.2, finale -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.12 | 4 | hook: hushed pluck pulse over G and Em pads, glock shimmer on 'northern lights', roll into the flash |
| 4.87 | 146 | england: the tune on plucks over pads, a dead stop on 'suddenly', a bright glock flash on 'blinding', a tense pad + tick to 'gone' |
| 14.35 | 430 | sky: the tune on vibes over slow airy pads under the aurora, glock on 'wild', the flute joins at the miners' camp |
| 22.68 | 680 | chaos: tense half-step tuba pulse under the sparks, a brass stab + drum on 'zapped', a roll and cymbal into 'fire' |
| 27.95 | 838 | idea: glock + a rising flute on the idea, a light pluck pulse while they unplug, the tune bright on 'luckily', an Em pad and a sinking horn on 'switch it off' |
| 40.72 | 1222 | science: the tune on vibes over a soft pluck pulse and pads for the cards, glock when the bicycle lamp lights |
| 57.17 | 1715 | today: a light pluck pulse over pads, a glock on 'warned' |
| 61.70 | 1851 | finale: the tune back on plucks + flute + low plucks for the two operators and the solar cell, an open G chord on 'cell' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_office (bed, integrated) | hook: the Boston telegraph office at night (shot 1) | -31 | -31.0 | -45.8 | +0.00 |
| 2 | 1.100 | 33.0 | unplug | the battery wire pulled off: a little spark | -14 | -20.0 | -34.8 | +0.00 |
| 3 | 2.333 | 70.0 | morse | hook: he keeps tapping on sky power | -17 | -23.0 | -37.8 | +0.00 |
| 4 | 3.833 | 115.0 | shimmer | the northern lights shimmer | -16 | -22.0 | -36.8 | +0.00 |
| 5 | 4.633 | 139.0 | amb_garden (bed, integrated) | Carrington's garden by day: breeze, sparrows (shots 2-3) | -29 | -29.0 | -43.8 | +0.00 |
| 6 | 4.767 | 143.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -28.8 | +0.00 |
| 7 | 8.933 | 268.0 | pencil | pencil sketching | -22 | -28.0 | -42.8 | +0.00 |
| 8 | 10.767 | 323.0 | flare | two blinding white patches flare up | -13 | -19.0 | -33.8 | +0.00 |
| 9 | 11.767 | 353.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 10 | 11.800 | 354.0 | gasp | Carrington gasps | -15 | -21.0 | -35.8 | +0.00 |
| 11 | 12.833 | 385.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 12 | 13.633 | 409.0 | fade | the patches fade | -22 | -28.0 | -42.8 | +0.00 |
| 13 | 14.133 | 424.0 | amb_night (bed, integrated) | the street at night under the aurora: crickets, townsfolk murmur (shot 4) | -29 | -29.0 | -43.8 | +0.00 |
| 14 | 14.267 | 428.0 | whoosh_xfade | crossfade into shot 4 | -17 | -23.0 | -37.8 | +0.00 |
| 15 | 15.233 | 457.0 | shimmer | the sky goes wild | -12 | -18.0 | -32.8 | +0.00 |
| 16 | 15.333 | 460.0 | ooh | the townsfolk: ooh | -14 | -20.0 | -34.8 | +0.00 |
| 17 | 17.333 | 520.0 | pop | the globe card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 18 | 17.333 | 520.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 19 | 17.967 | 539.0 | ting | the glow reaches Cuba | -15 | -21.0 | -35.8 | +0.00 |
| 20 | 18.367 | 551.0 | amb_camp (bed, integrated) | the miners' camp: wind in the pines, the campfire (shot 5) | -28 | -28.0 | -42.8 | +0.00 |
| 21 | 18.500 | 555.0 | whoosh_xfade | crossfade into shot 5 | -17 | -23.0 | -37.8 | +0.00 |
| 22 | 20.100 | 603.0 | yawn | the miners wake and stretch | -16 | -22.0 | -36.8 | +0.00 |
| 23 | 20.733 | 622.0 | sizzle | breakfast sizzles in the pan | -18 | -24.0 | -38.8 | +0.00 |
| 24 | 22.500 | 675.0 | amb_office (bed, integrated) | the office again (shots 6-10) | -31 | -31.0 | -45.8 | +0.00 |
| 25 | 22.633 | 679.0 | whoosh_xfade | crossfade into shot 6 | -17 | -23.0 | -37.8 | +0.00 |
| 26 | 23.133 | 694.0 | morse | the sounder chatters on its own | -17 | -23.0 | -37.8 | +0.00 |
| 27 | 23.933 | 718.0 | sparks | the sounder spits sparks | -9 | -15.0 | -29.8 | +0.00 |
| 28 | 25.267 | 758.0 | zap | an operator gets zapped | -8 | -14.0 | -28.8 | +0.00 |
| 29 | 25.500 | 765.0 | oof | ow! | -15 | -21.0 | -35.8 | +0.00 |
| 30 | 26.867 | 806.0 | smoke | the paper tape smoulders | -20 | -26.0 | -40.8 | +0.00 |
| 31 | 27.300 | 819.0 | fire | whoomp: the tape bursts into flame | -10 | -16.0 | -30.8 | +0.00 |
| 32 | 29.267 | 878.0 | ding | the idea! | -14 | -20.0 | -34.8 | +0.00 |
| 33 | 30.200 | 906.0 | morse | he taps the question to Portland | -17 | -23.0 | -37.8 | +0.00 |
| 34 | 30.500 | 915.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 35 | 30.500 | 915.0 | zip | the question zips up the wire | -15 | -21.0 | -35.8 | +0.00 |
| 36 | 30.567 | 917.0 | hum | the wire hums | -24 | -30.0 | -44.8 | +0.00 |
| 37 | 32.033 | 961.0 | unplug | Portland unplugs | -14 | -20.0 | -34.8 | +0.00 |
| 38 | 32.800 | 984.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 39 | 33.167 | 995.0 | unplug | Boston unplugs | -14 | -20.0 | -34.8 | +0.00 |
| 40 | 33.933 | 1018.0 | morse | the key and sounder click on their own | -17 | -23.0 | -37.8 | +0.00 |
| 41 | 33.967 | 1019.0 | shimmer | the sky keeps the line alive | -20 | -26.0 | -40.8 | +0.00 |
| 42 | 33.967 | 1019.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 43 | 35.133 | 1054.0 | morse | the line works better than ever | -17 | -23.0 | -37.8 | +0.00 |
| 44 | 36.233 | 1087.0 | chime | better than ever | -18 | -24.0 | -38.8 | +0.00 |
| 45 | 36.833 | 1105.0 | amb_night (bed, integrated) | the street, very late (shot 11) | -30 | -30.0 | -44.8 | +0.00 |
| 46 | 36.967 | 1109.0 | shimmer | a huge aurora overhead | -15 | -21.0 | -35.8 | +0.00 |
| 47 | 39.033 | 1171.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 48 | 40.067 | 1202.0 | slide_down | nobody could switch it off | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 40.467 | 1214.0 | amb_card (bed, integrated) | cards: soft room tone (shots 12-15) | -35 | -35.0 | -49.8 | +0.00 |
| 50 | 40.600 | 1218.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 51 | 40.600 | 1218.0 | whoosh_xfade | crossfade into shot 12 | -17 | -23.0 | -37.8 | +0.00 |
| 52 | 41.267 | 1238.0 | whoosh | the Sun flings its cloud | -13 | -19.0 | -33.8 | +0.00 |
| 53 | 43.533 | 1306.0 | wobble | Earth's field shakes | -15 | -21.0 | -35.8 | +0.00 |
| 54 | 45.167 | 1355.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 55 | 47.967 | 1439.0 | flow | current starts to flow | -17 | -23.0 | -37.8 | +0.00 |
| 56 | 48.700 | 1461.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 57 | 50.200 | 1506.0 | dynamo | the wheel spins the dynamo | -17 | -23.0 | -37.8 | +0.00 |
| 58 | 52.233 | 1567.0 | ting | the lamp lights up | -15 | -21.0 | -35.8 | +0.00 |
| 59 | 52.767 | 1583.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 60 | 55.500 | 1665.0 | crackle | current in the wires across countries | -15 | -21.0 | -35.8 | +0.00 |
| 61 | 56.933 | 1708.0 | amb_lab (bed, integrated) | a space-weather room today (shot 16) | -32 | -32.0 | -46.8 | +0.00 |
| 62 | 57.067 | 1712.0 | whoosh_xfade | crossfade into shot 16 | -17 | -23.0 | -37.8 | +0.00 |
| 63 | 59.267 | 1778.0 | amb_pylons (bed, integrated) | the power lines: hum and breeze (shot 16) | -29 | -29.0 | -43.8 | +0.00 |
| 64 | 59.333 | 1780.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 65 | 60.100 | 1803.0 | beep | the warning reaches the lineman | -15 | -21.0 | -35.8 | +0.00 |
| 66 | 61.467 | 1844.0 | amb_office (bed, integrated) | the two offices chatting (shot 17) | -31 | -31.0 | -45.8 | +0.00 |
| 67 | 61.600 | 1848.0 | morse | the two offices chat | -17 | -23.0 | -37.8 | +0.00 |
| 68 | 61.600 | 1848.0 | whoosh_xfade | crossfade into shot 17 | -17 | -23.0 | -37.8 | +0.00 |
| 69 | 62.933 | 1888.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 70 | 63.500 | 1905.0 | whoosh_cut | camera cut accent | -17 | -23.0 | -37.8 | +0.00 |
| 71 | 65.133 | 1954.0 | amb_card (bed, integrated) | the solar cell card (shot 18) | -35 | -35.0 | -49.8 | +0.00 |
| 72 | 65.267 | 1958.0 | pop | a card pops up | -17 | -23.0 | -37.8 | +0.00 |
| 73 | 65.267 | 1958.0 | whoosh_xfade | crossfade into shot 18 | -17 | -23.0 | -37.8 | +0.00 |
| 74 | 66.367 | 1991.0 | ting | the solar cell lights the bulb | -14 | -20.0 | -34.8 | +0.00 |
