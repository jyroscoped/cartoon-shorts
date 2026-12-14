# rubber - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/rubber/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,096,000 samples = 64.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -9.9 LUFS, max short-term -13.9 LUFS
- Stems: voice -14.6 LUFS, music -25.3 LUFS, sfx -41.5 LUFS (voice gain +5.85 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.40 dB, active (>0.1 dB) on 21.51 % of samples, >0.5 dB on 9.95 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.7 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-5.53 | -15.1 | -25.1 | -43.6 | -25.0 | 9.9 | 10.1 | 6.7 |
| craze (2-4) | 5.53-14.00 | -14.5 | -24.5 | -41.4 | -24.4 | 9.9 | 10.4 | 5.0 |
| struggle (5-10) | 14.00-26.80 | -14.3 | -25.3 | -41.5 | -25.2 | 10.9 | 11.0 | 5.9 |
| stove (11-14) | 26.80-36.23 | -14.4 | -24.9 | -41.4 | -24.9 | 10.4 | 10.9 | 2.5 |
| years (15) | 36.23-39.03 | -15.3 | -26.3 | -44.4 | -26.2 | 10.9 | 10.5 | 8.0 |
| science (16-19) | 39.03-53.20 | -14.5 | -26.5 | -42.2 | -26.4 | 11.9 | 10.7 | 7.3 |
| today (20-21) | 53.20-59.93 | -15.3 | -25.3 | -41.1 | -25.2 | 9.9 | 9.4 | 5.9 |
| ending (22) | 59.93-64.50 | -14.9 | -24.7 | -45.8 | -24.7 | 9.8 | 11.5 | 5.1 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, craze -10.0, struggle -11.0, stove -10.5, years -11.0, science -12.0, today -10.0, ending -10.0. Applied section gains (dB): hook -8.9, craze -8.3, struggle -8.9, stove -8.0, years -8.3, science -9.1, today -10.4, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: musicbox over a G pad, a stab on 'stove', glock on 'world', a roll into the flash |
| 5.58 | 168 | craze: the band and plucks for the craze, a sticky bend on 'goo', a stab and glass on 'cracked' |
| 14.05 | 422 | struggle: tiptoe plucks, glock pings on each mixture, a minor climb, a falling stab on 'sold', a sinking horn on 'prison', a wobbly bend on 'lost his mind' |
| 26.85 | 806 | stove: a hush and a climb to a stab on 'touched', a bright stab and glock bloom on 'bendy', the tune on vibes for 'luckily' |
| 36.25 | 1088 | years: a falling stab on 'unluckily', plodding plucks, glock on 'every time' |
| 39.03 | 1171 | science: soft pads and plucks under the cards, a slide on 'melting', glock on 'bridges' and 'spring back' |
| 53.25 | 1598 | today: the band and horn for the road and the tyres, a stab on 'Goodyear' |
| 59.98 | 1799 | ending: a bend on 'nothing to do with it', the tune home on vibes, a two-note button on 'gone' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_kitchen (bed, integrated) | Goodyear's kitchen: the stove crackling, room tone | -34 | -34.0 | -48.6 | +0.00 |
| 2 | 3.533 | 106.0 | pop | a '!' pops | -21 | -27.0 | -41.6 | +0.00 |
| 3 | 3.600 | 108.0 | plop | the lump lands on the stove | -20 | -26.0 | -40.6 | +0.00 |
| 4 | 3.800 | 114.0 | sizzle | it sizzles | -20 | -26.0 | -40.6 | +0.00 |
| 5 | 5.400 | 162.0 | amb_street (bed, integrated) | Woburn street, 1830s: breeze, a murmur, birds | -31 | -31.0 | -45.6 | +0.00 |
| 6 | 5.533 | 166.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.6 | +0.00 |
| 7 | 5.733 | 172.0 | step | townsfolk walk | -24 | -30.0 | -44.6 | +0.00 |
| 8 | 6.167 | 185.0 | step | townsfolk walk | -24 | -30.0 | -44.6 | +0.00 |
| 9 | 6.600 | 198.0 | step | townsfolk walk | -24 | -30.0 | -44.6 | +0.00 |
| 10 | 7.033 | 211.0 | step | townsfolk walk | -24 | -30.0 | -44.6 | +0.00 |
| 11 | 7.467 | 224.0 | step | townsfolk walk | -24 | -30.0 | -44.6 | +0.00 |
| 12 | 7.567 | 227.0 | squeak | rubber boots squeak | -22 | -28.0 | -42.6 | +0.00 |
| 13 | 7.900 | 237.0 | step | townsfolk walk | -24 | -30.0 | -44.6 | +0.00 |
| 14 | 8.333 | 250.0 | step | townsfolk walk | -24 | -30.0 | -44.6 | +0.00 |
| 15 | 10.033 | 301.0 | squelch | melting | -19 | -25.0 | -39.6 | +0.00 |
| 16 | 10.867 | 326.0 | drip | a drip of goo | -21 | -27.0 | -41.6 | +0.00 |
| 17 | 11.200 | 336.0 | squelch | goo | -20 | -26.0 | -40.6 | +0.00 |
| 18 | 11.533 | 346.0 | amb_winter (bed, integrated) | the same street in winter: a cold wind | -32 | -32.0 | -46.6 | +0.00 |
| 19 | 11.667 | 350.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.6 | +0.00 |
| 20 | 12.633 | 379.0 | knock | hard as a rock | -21 | -27.0 | -41.6 | +0.00 |
| 21 | 13.467 | 404.0 | shatter | it cracks | -18 | -24.0 | -38.6 | +0.00 |
| 22 | 13.867 | 416.0 | amb_kitchen (bed, integrated) | Goodyear's kitchen: the stove crackling, room tone | -34 | -34.0 | -48.6 | +0.00 |
| 23 | 14.000 | 420.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.6 | +0.00 |
| 24 | 15.900 | 477.0 | scrape | stirring the bowl | -22 | -28.0 | -42.6 | +0.00 |
| 25 | 17.667 | 530.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 26 | 17.767 | 533.0 | ting | magnesia | -22 | -28.0 | -42.6 | +0.00 |
| 27 | 18.200 | 546.0 | ting | lime | -22 | -28.0 | -42.6 | +0.00 |
| 28 | 18.600 | 558.0 | ting | acid | -22 | -28.0 | -42.6 | +0.00 |
| 29 | 18.867 | 566.0 | sizzle | the acid fizzes | -24 | -30.0 | -44.6 | +0.00 |
| 30 | 19.167 | 575.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 31 | 19.200 | 576.0 | slide | nothing worked | -21 | -27.0 | -41.6 | +0.00 |
| 32 | 20.767 | 623.0 | coin | it cost him money | -21 | -27.0 | -41.6 | +0.00 |
| 33 | 21.533 | 646.0 | amb_street (bed, integrated) | Woburn street, 1830s: breeze, a murmur, birds | -31 | -31.0 | -45.6 | +0.00 |
| 34 | 21.667 | 650.0 | knock | the buyer at the door | -21 | -27.0 | -41.6 | +0.00 |
| 35 | 21.667 | 650.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.6 | +0.00 |
| 36 | 22.600 | 678.0 | coin | coins | -21 | -27.0 | -41.6 | +0.00 |
| 37 | 23.200 | 696.0 | amb_cell (bed, integrated) | the debtors' cell: stone, a slow drip | -34 | -34.0 | -48.6 | +0.00 |
| 38 | 23.333 | 700.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.6 | +0.00 |
| 39 | 23.400 | 702.0 | slam | the cell door | -18 | -24.0 | -38.6 | +0.00 |
| 40 | 24.867 | 746.0 | amb_street (bed, integrated) | Woburn street, 1830s: breeze, a murmur, birds | -31 | -31.0 | -45.6 | +0.00 |
| 41 | 25.000 | 750.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.6 | +0.00 |
| 42 | 25.233 | 757.0 | pop | the bubble | -21 | -27.0 | -41.6 | +0.00 |
| 43 | 25.633 | 769.0 | laugh | people laugh | -24 | -30.0 | -44.6 | +0.00 |
| 44 | 26.667 | 800.0 | amb_kitchen (bed, integrated) | Goodyear's kitchen: the stove crackling, room tone | -34 | -34.0 | -48.6 | +0.00 |
| 45 | 26.800 | 804.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.6 | +0.00 |
| 46 | 28.933 | 868.0 | sizzle | rubber touches the stove | -18 | -24.0 | -38.6 | +0.00 |
| 47 | 30.000 | 900.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 48 | 30.300 | 909.0 | swell | should have melted | -23 | -29.0 | -43.6 | +0.00 |
| 49 | 31.067 | 932.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 50 | 31.567 | 947.0 | crackle | it chars | -21 | -27.0 | -41.6 | +0.00 |
| 51 | 32.667 | 980.0 | boing | bendy | -19 | -25.0 | -39.6 | +0.00 |
| 52 | 33.333 | 1000.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 53 | 33.933 | 1018.0 | chime | the idea | -20 | -26.0 | -40.6 | +0.00 |
| 54 | 34.600 | 1038.0 | pop | the stove bubble | -21 | -27.0 | -41.6 | +0.00 |
| 55 | 36.100 | 1083.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.6 | +0.00 |
| 56 | 36.967 | 1109.0 | tick | years pass | -24 | -30.0 | -44.6 | +0.00 |
| 57 | 37.467 | 1124.0 | tick | years pass | -24 | -30.0 | -44.6 | +0.00 |
| 58 | 37.967 | 1139.0 | tick | years pass | -24 | -30.0 | -44.6 | +0.00 |
| 59 | 38.467 | 1154.0 | tick | years pass | -24 | -30.0 | -44.6 | +0.00 |
| 60 | 38.900 | 1167.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.6 | +0.00 |
| 61 | 38.967 | 1169.0 | tick | years pass | -24 | -30.0 | -44.6 | +0.00 |
| 62 | 39.033 | 1171.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.6 | +0.00 |
| 63 | 39.100 | 1173.0 | pop | card 16 | -19 | -25.0 | -39.6 | +0.00 |
| 64 | 43.100 | 1293.0 | squelch | spaghetti | -22 | -28.0 | -42.6 | +0.00 |
| 65 | 43.800 | 1314.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.6 | +0.00 |
| 66 | 43.867 | 1316.0 | pop | card 17 | -19 | -25.0 | -39.6 | +0.00 |
| 67 | 44.733 | 1342.0 | swish | strings slide | -22 | -28.0 | -42.6 | +0.00 |
| 68 | 46.367 | 1391.0 | slide | melting | -22 | -28.0 | -42.6 | +0.00 |
| 69 | 46.833 | 1405.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.6 | +0.00 |
| 70 | 46.900 | 1407.0 | pop | card 18 | -19 | -25.0 | -39.6 | +0.00 |
| 71 | 48.867 | 1466.0 | tick | a sulfur bridge | -23 | -29.0 | -43.6 | +0.00 |
| 72 | 49.100 | 1473.0 | tick | a sulfur bridge | -23 | -29.0 | -43.6 | +0.00 |
| 73 | 49.333 | 1480.0 | tick | a sulfur bridge | -23 | -29.0 | -43.6 | +0.00 |
| 74 | 49.567 | 1487.0 | tick | a sulfur bridge | -23 | -29.0 | -43.6 | +0.00 |
| 75 | 49.800 | 1494.0 | tick | a sulfur bridge | -23 | -29.0 | -43.6 | +0.00 |
| 76 | 50.033 | 1501.0 | tick | a sulfur bridge | -23 | -29.0 | -43.6 | +0.00 |
| 77 | 50.833 | 1525.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.6 | +0.00 |
| 78 | 50.900 | 1527.0 | pop | card 19 | -19 | -25.0 | -39.6 | +0.00 |
| 79 | 51.300 | 1539.0 | rub | stretching | -22 | -28.0 | -42.6 | +0.00 |
| 80 | 52.333 | 1570.0 | boing | springs back | -19 | -25.0 | -39.6 | +0.00 |
| 81 | 53.067 | 1592.0 | amb_road (bed, integrated) | a modern road: a traffic wash, birds | -31 | -31.0 | -45.6 | +0.00 |
| 82 | 53.200 | 1596.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.6 | +0.00 |
| 83 | 53.400 | 1602.0 | car | a car passes | -20 | -26.0 | -40.6 | +0.00 |
| 84 | 54.533 | 1636.0 | car | a car passes | -20 | -26.0 | -40.6 | +0.00 |
| 85 | 55.233 | 1657.0 | car | a car passes | -20 | -26.0 | -40.6 | +0.00 |
| 86 | 56.267 | 1688.0 | car | a car passes | -20 | -26.0 | -40.6 | +0.00 |
| 87 | 56.633 | 1699.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.6 | +0.00 |
| 88 | 57.733 | 1732.0 | pop | the tyre bubble | -21 | -27.0 | -41.6 | +0.00 |
| 89 | 58.000 | 1740.0 | horn | a car horn | -23 | -29.0 | -43.6 | +0.00 |
| 90 | 59.333 | 1780.0 | chime | Goodyear | -20 | -26.0 | -40.6 | +0.00 |
| 91 | 59.800 | 1794.0 | amb_evening (bed, integrated) | the tyre shop at golden hour: a breeze, a far murmur | -34 | -34.0 | -48.6 | +0.00 |
| 92 | 59.933 | 1798.0 | whoosh_xfade | crossfade into shot 22 | -19 | -25.0 | -39.6 | +0.00 |
| 93 | 60.067 | 1802.0 | pop | the question bubble | -21 | -27.0 | -41.6 | +0.00 |
| 94 | 63.300 | 1899.0 | boing | the button | -22 | -28.0 | -42.6 | +0.00 |
