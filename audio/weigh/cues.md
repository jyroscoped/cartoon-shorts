# weigh - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/weigh/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,360,000 samples = 70.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.1 LUFS, max short-term -14.1 LUFS
- Stems: voice -14.7 LUFS, music -25.7 LUFS, sfx -41.9 LUFS (voice gain +6.14 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.67 dB, active (>0.1 dB) on 19.37 % of samples, >0.5 dB on 8.71 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.4 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-1.17 | -15.2 | -25.2 | -36.0 | -24.8 | 9.6 | 9.5 | 5.0 |
| house (2-5) | 1.17-12.53 | -14.4 | -24.9 | -40.3 | -24.8 | 10.4 | 9.2 | 5.1 |
| garden (6-7) | 12.53-18.87 | -14.6 | -25.1 | -43.2 | -25.0 | 10.4 | 11.2 | 4.7 |
| balance (8-11) | 18.87-32.13 | -15.0 | -26.0 | -43.3 | -26.0 | 10.9 | 10.7 | 5.4 |
| science (12-15) | 32.13-50.73 | -14.8 | -26.8 | -45.5 | -26.7 | 12.0 | 12.8 | 7.5 |
| sealed (16-18) | 50.73-59.30 | -14.4 | -25.4 | -41.2 | -25.2 | 10.9 | 11.2 | 5.5 |
| answer (19) | 59.30-64.97 | -14.9 | -26.4 | -45.2 | -26.4 | 11.5 | 11.4 | 7.8 |
| ending (20) | 64.97-70.00 | -13.9 | -23.9 | -44.3 | -23.9 | 10.0 | 13.2 | 4.2 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, house -10.5, garden -10.5, balance -11.0, science -12.0, sealed -11.0, answer -11.5, ending -10.0. Applied section gains (dB): hook -11.3, house -9.7, garden -9.4, balance -8.7, science -8.4, sealed -9.2, answer -11.0, ending -10.5.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: a low pad, a timpani thud and stab as the planet lands on the scale, glock, a roll into the flash |
| 1.22 | 36 | house: pizzicato tune at the door with a wilting horn on 'shyest', musicbox and glock coins in the study, tiptoe plucks for the notes, a climb as the housekeeper comes, stab + cymbal, a scurry up the stairs |
| 12.58 | 378 | garden: the tune on fife over a light oom-pah, glock on 'Earth'; Michell: Em/Am pads, a sinking horn on 'never' |
| 18.92 | 568 | balance: a delicate musicbox for the small balls, timpani + stab as the huge ones swing in, plucks under the pull card, a falling stab on 'unluckily', a deflating horn on 'weaker' |
| 32.21 | 966 | science: pads and plucks under the tug card, near-silence for 'still', a climb into 'twisted', plucks and a climb to a stab on 'Earth' |
| 50.78 | 1524 | sealed: a tremolo for the draught, a falling stab on 'walking'; the tune on vibes at the telescope, a horn and glock on 'dream' |
| 59.35 | 1780 | answer: the band and the tune on horn, a stab on 'water', glock on 'value' |
| 65.02 | 1950 | ending: the tune home on horn and fife, tiptoe plucks for 'without ever setting foot', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 2 | 0.067 | 2.0 | pop | card 1 | -19 | -25.0 | -39.7 | +0.00 |
| 3 | 0.467 | 14.0 | thump | the planet lands on the scale | -14 | -20.0 | -34.7 | +0.00 |
| 4 | 0.667 | 20.0 | tick | the beam rocks | -20 | -26.0 | -40.7 | +0.00 |
| 5 | 1.033 | 31.0 | amb_street (bed, integrated) | a Georgian London street: breeze, a murmur, sparrows | -31 | -31.0 | -45.7 | +0.00 |
| 6 | 1.033 | 31.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 7 | 1.167 | 35.0 | flash | white flash out of the hook: whoosh + low boom | -12 | -18.0 | -32.7 | +0.00 |
| 8 | 1.300 | 39.0 | knock | a knock at the door | -18 | -24.0 | -38.7 | +0.00 |
| 9 | 1.433 | 43.0 | pop | an alarmed bubble | -21 | -27.0 | -41.7 | +0.00 |
| 10 | 2.667 | 80.0 | amb_house (bed, integrated) | inside the house: room tone, a slow clock | -35 | -35.0 | -49.7 | +0.00 |
| 11 | 2.800 | 84.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.7 | +0.00 |
| 12 | 3.900 | 117.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 13 | 3.967 | 119.0 | coins | coins clink in the strongbox | -18 | -24.0 | -38.7 | +0.00 |
| 14 | 5.867 | 176.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.7 | +0.00 |
| 15 | 8.000 | 240.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 16 | 8.067 | 242.0 | rustle | a note on the hall table | -20 | -26.0 | -40.7 | +0.00 |
| 17 | 8.733 | 262.0 | rustle | she holds up the note | -22 | -28.0 | -42.7 | +0.00 |
| 18 | 9.367 | 281.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 19 | 11.467 | 344.0 | step | the housekeeper's steps | -22 | -28.0 | -42.7 | +0.00 |
| 20 | 11.700 | 351.0 | step | the housekeeper's steps | -22 | -28.0 | -42.7 | +0.00 |
| 21 | 11.733 | 352.0 | bang | he jumps | -17 | -23.0 | -37.7 | +0.00 |
| 22 | 11.933 | 358.0 | step | the housekeeper's steps | -22 | -28.0 | -42.7 | +0.00 |
| 23 | 12.067 | 362.0 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 24 | 12.147 | 364.4 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 25 | 12.167 | 365.0 | step | the housekeeper's steps | -22 | -28.0 | -42.7 | +0.00 |
| 26 | 12.227 | 366.8 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 27 | 12.307 | 369.2 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 28 | 12.387 | 371.6 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 29 | 12.400 | 372.0 | amb_garden (bed, integrated) | the Clapham garden: breeze in the trees, sparrows | -32 | -32.0 | -46.7 | +0.00 |
| 30 | 12.467 | 374.0 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 31 | 12.533 | 376.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.7 | +0.00 |
| 32 | 12.547 | 376.4 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 33 | 12.627 | 378.8 | step | he scurries up the stairs | -19 | -25.0 | -39.7 | +0.00 |
| 34 | 14.933 | 448.0 | pop | the scale thought pops | -20 | -26.0 | -40.7 | +0.00 |
| 35 | 15.333 | 460.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 36 | 15.467 | 464.0 | whoosh_xfade | crossfade into shot 7 | -19 | -25.0 | -39.7 | +0.00 |
| 37 | 15.533 | 466.0 | pop | card 7 | -19 | -25.0 | -39.7 | +0.00 |
| 38 | 17.667 | 530.0 | slide | Michell never got to use it | -21 | -27.0 | -41.7 | +0.00 |
| 39 | 18.733 | 562.0 | amb_lab (bed, integrated) | the sealed experiment room: still room tone | -37 | -37.0 | -51.7 | +0.00 |
| 40 | 18.867 | 566.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.7 | +0.00 |
| 41 | 18.900 | 567.0 | tick | the small ball | -21 | -27.0 | -41.7 | +0.00 |
| 42 | 20.867 | 626.0 | ting | the thin wire | -22 | -28.0 | -42.7 | +0.00 |
| 43 | 21.367 | 641.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 44 | 22.167 | 665.0 | swing | the huge lead balls swing in | -17 | -23.0 | -37.7 | +0.00 |
| 45 | 22.400 | 672.0 | clunk | they stop | -16 | -22.0 | -36.7 | +0.00 |
| 46 | 24.000 | 720.0 | pop | the two-men bubble | -21 | -27.0 | -41.7 | +0.00 |
| 47 | 25.300 | 759.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 48 | 25.433 | 763.0 | whoosh_xfade | crossfade into shot 10 | -19 | -25.0 | -39.7 | +0.00 |
| 49 | 25.500 | 765.0 | pop | card 10 | -19 | -25.0 | -39.7 | +0.00 |
| 50 | 28.500 | 855.0 | amb_lab (bed, integrated) | the sealed experiment room: still room tone | -37 | -37.0 | -51.7 | +0.00 |
| 51 | 28.567 | 857.0 | slide | unluckily | -20 | -26.0 | -40.7 | +0.00 |
| 52 | 28.633 | 859.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.7 | +0.00 |
| 53 | 29.367 | 881.0 | swish | the tug arrows | -22 | -28.0 | -42.7 | +0.00 |
| 54 | 31.067 | 932.0 | boing | dazed | -22 | -28.0 | -42.7 | +0.00 |
| 55 | 32.000 | 960.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 56 | 32.133 | 964.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.7 | +0.00 |
| 57 | 32.200 | 966.0 | pop | card 12 | -19 | -25.0 | -39.7 | +0.00 |
| 58 | 36.967 | 1109.0 | ting | a phone | -21 | -27.0 | -41.7 | +0.00 |
| 59 | 37.433 | 1123.0 | amb_lab (bed, integrated) | the sealed experiment room: still room tone | -37 | -37.0 | -51.7 | +0.00 |
| 60 | 37.567 | 1127.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.7 | +0.00 |
| 61 | 40.233 | 1207.0 | tick | perfectly still | -24 | -30.0 | -44.7 | +0.00 |
| 62 | 43.033 | 1291.0 | creak | the rod turns | -22 | -28.0 | -42.7 | +0.00 |
| 63 | 43.033 | 1291.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 64 | 44.200 | 1326.0 | chime | a hair's width | -22 | -28.0 | -42.7 | +0.00 |
| 65 | 44.667 | 1340.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 66 | 44.800 | 1344.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.7 | +0.00 |
| 67 | 44.867 | 1346.0 | pop | card 15 | -19 | -25.0 | -39.7 | +0.00 |
| 68 | 49.800 | 1494.0 | thump | the Earth on the scale | -17 | -23.0 | -37.7 | +0.00 |
| 69 | 50.600 | 1518.0 | amb_lab (bed, integrated) | the sealed experiment room: still room tone | -37 | -37.0 | -51.7 | +0.00 |
| 70 | 50.733 | 1522.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.7 | +0.00 |
| 71 | 51.233 | 1537.0 | wind | a draught blows through | -18 | -24.0 | -38.7 | +0.00 |
| 72 | 52.900 | 1587.0 | step | the maid walks past | -22 | -28.0 | -42.7 | +0.00 |
| 73 | 53.167 | 1595.0 | step | the maid walks past | -22 | -28.0 | -42.7 | +0.00 |
| 74 | 53.200 | 1596.0 | boing | the cross: spoiled | -20 | -26.0 | -40.7 | +0.00 |
| 75 | 53.433 | 1603.0 | step | the maid walks past | -22 | -28.0 | -42.7 | +0.00 |
| 76 | 53.700 | 1611.0 | step | the maid walks past | -22 | -28.0 | -42.7 | +0.00 |
| 77 | 53.900 | 1617.0 | amb_garden (bed, integrated) | the Clapham garden: breeze in the trees, sparrows | -32 | -32.0 | -46.7 | +0.00 |
| 78 | 54.033 | 1621.0 | whoosh_xfade | crossfade into shot 17 | -19 | -25.0 | -39.7 | +0.00 |
| 79 | 54.533 | 1636.0 | clunk | the iron bar drops | -19 | -25.0 | -39.7 | +0.00 |
| 80 | 56.233 | 1687.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 81 | 56.367 | 1691.0 | squeak | he puts his eye to the telescope | -22 | -28.0 | -42.7 | +0.00 |
| 82 | 57.600 | 1728.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 83 | 58.233 | 1747.0 | chime | a dream experiment | -20 | -26.0 | -40.7 | +0.00 |
| 84 | 59.167 | 1775.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 85 | 59.300 | 1779.0 | whoosh_xfade | crossfade into shot 19 | -19 | -25.0 | -39.7 | +0.00 |
| 86 | 59.367 | 1781.0 | pop | card 19 | -19 | -25.0 | -39.7 | +0.00 |
| 87 | 62.367 | 1871.0 | drip | water | -19 | -25.0 | -39.7 | +0.00 |
| 88 | 64.333 | 1930.0 | ding | today's value | -19 | -25.0 | -39.7 | +0.00 |
| 89 | 64.833 | 1945.0 | amb_dusk (bed, integrated) | the garden at dusk: breeze, crickets | -32 | -32.0 | -46.7 | +0.00 |
| 90 | 64.900 | 1947.0 | chime | he weighed the world | -20 | -26.0 | -40.7 | +0.00 |
| 91 | 64.967 | 1949.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.7 | +0.00 |
| 92 | 68.300 | 2049.0 | knock | the shed door shuts | -21 | -27.0 | -41.7 | +0.00 |
