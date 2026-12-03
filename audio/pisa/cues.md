# pisa - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/pisa/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,312,000 samples = 69.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.6 LU, max momentary -10.6 LUFS, max short-term -13.8 LUFS
- Stems: voice -15.0 LUFS, music -25.3 LUFS, sfx -36.0 LUFS (voice gain +6.01 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.13 dB, active (>0.1 dB) on 12.73 % of samples, >0.5 dB on 5.25 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.6 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -14.2 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-4.60 | -15.1 | -26.1 | -36.7 | -25.7 | 10.6 | 10.9 | 6.5 |
| building (2) | 4.60-11.17 | -14.6 | -23.5 | -36.0 | -23.4 | 8.8 | 8.2 | 3.9 |
| soil card (3) | 11.17-16.00 | -14.8 | -26.8 | -36.5 | -26.4 | 11.6 | 10.6 | 6.0 |
| war+squeeze (4-5) | 16.00-23.43 | -14.7 | -24.7 | -34.8 | -24.3 | 9.7 | 8.3 | 4.0 |
| return+taller (6-7) | 23.43-29.83 | -14.5 | -24.6 | -38.0 | -24.4 | 9.9 | 9.5 | 6.1 |
| banana+luckily (8-9) | 29.83-34.43 | -14.6 | -24.0 | -36.9 | -23.7 | 9.1 | 9.3 | 5.2 |
| 1990 (10) | 34.43-39.20 | -15.0 | -27.0 | -34.3 | -26.8 | 11.8 | 13.5 | 3.8 |
| weight card (11) | 39.20-42.47 | -15.1 | -25.4 | -43.6 | -25.3 | 10.2 | 9.6 | 4.9 |
| mattress+loop (12-13) | 42.47-50.53 | -15.0 | -28.3 | -36.2 | -28.2 | 13.2 | 13.2 | 7.4 |
| drill+settle (14-15) | 50.53-58.47 | -15.5 | -26.6 | -36.1 | -26.1 | 10.7 | 11.7 | 5.6 |
| then card+slowly (16-17) | 58.47-63.67 | -14.5 | -26.5 | -39.5 | -26.3 | 11.7 | 11.1 | 7.1 |
| finale (18) | 63.67-69.00 | -15.0 | -23.0 | -37.4 | -22.9 | 7.8 | 7.2 | 2.8 |

## Music map (original 1970s whistled TV-comedy tune, F major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, build -10.0, war -10.0, return -10.0, y1990 -10.5, science -12.0, fix -11.0, finale -9.5. Applied section gains (dB): hook -11.4, build -10.9, war -8.9, return -11.3, y1990 -7.4, science -10.2, fix -11.1, finale -10.6.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. The hook's last two footfalls (3.5, 4.0) are also 3 dB lower in the SFX for '...walking across it.'

| time s | frame | music |
|---|---|---|
| 0.15 | 4 | hook: tremolo mandolin theme over a soft pad, minor stab + timpani on 'war', snare roll into the flash |
| 4.75 | 142 | build: whistled theme with mandolin, oom-pah and brushes, glock gleam on 'marble', sliding 'uh-oh' horn on 'lean', plucks + vibes for the soil card |
| 16.10 | 483 | war: A minor march with horns and snare, cymbal as the tools drop, ticking plucks for a hundred years, soft vibes + glock 'firms up' for the card |
| 24.80 | 744 | return: the whistled theme comes back on 'still standing', horn chord on 'taller', glock tumble + tuba on 'banana' |
| 33.47 | 1004 | 1990: warm relief chord on 'never falls', tense tuba + pluck pulses for the tipping, stab + timpani on 'close', falling horn |
| 39.35 | 1180 | science: soft vibes theme for the weight card, plucks on the mattress, silence as the kid tips, 'wah-wah-wah-waah' on landing, circling plucks for the loop |
| 50.63 | 1519 | fix: ticking plucks for the drill, glock as the soil comes out, horn chord + mandolin theme as the tower comes back, glock on '40 cm', vibes rewind for '200 years earlier' |
| 60.60 | 1818 | finale: slow tremolo mandolin for 'very, very slowly', the full band with whistle from the speed line, cymbal on 'stand up', final C major chord on 'years' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -15.0 LUFS integrated). Column sounds also get the camera-distance low-pass and more valley reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_piazza (bed, integrated) | the Field of Miracles today: breeze, pigeons, sparrows, tourists (shot 1) | -27 | -27.0 | -42.0 | +0.00 |
| 2 | 0.967 | 29.0 | bell | a far church bell over the piazza | -18 | -24.0 | -39.0 | +0.00 |
| 3 | 1.600 | 48.0 | shutter | the friend snaps the 'holding it up' photo | -14 | -20.0 | -35.0 | -0.30 |
| 4 | 3.600 | 108.0 | clash | crossed swords pop up: clang | -11 | -17.0 | -32.0 | +0.00 |
| 5 | 4.467 | 134.0 | amb_building (bed, integrated) | 1173: open meadow, breeze, birds (shot 2) | -29 | -29.0 | -44.0 | +0.00 |
| 6 | 4.600 | 138.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -29.0 | +0.00 |
| 7 | 7.267 | 218.0 | taps | masons chiselling marble | -15 | -21.0 | -36.0 | +0.00 |
| 8 | 7.800 | 234.0 | sparkle | the white marble gleams | -13 | -19.0 | -34.0 | +0.00 |
| 9 | 9.467 | 284.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -37.0 | +0.00 |
| 10 | 10.567 | 317.0 | creak | the tower creaks over | -9 | -15.0 | -30.0 | +0.00 |
| 11 | 10.900 | 327.0 | uh_oh | the masons: 'uh-oh' | -12 | -18.0 | -33.0 | +0.00 |
| 12 | 11.033 | 331.0 | amb_card (bed, integrated) | card: soft breeze under the diagram (shot 3) | -33 | -33.0 | -48.0 | +0.00 |
| 13 | 11.033 | 331.0 | pop | the card pops up | -15 | -21.0 | -36.0 | +0.00 |
| 14 | 11.167 | 335.0 | whoosh_xfade | crossfade into shot 3 | -16 | -22.0 | -37.0 | +0.00 |
| 15 | 12.733 | 382.0 | squish | soft clay | -13 | -19.0 | -34.0 | +0.00 |
| 16 | 13.133 | 394.0 | pour | sand trickles | -16 | -22.0 | -37.0 | +0.00 |
| 17 | 14.767 | 443.0 | pops | the 3 m foundation pops in | -14 | -20.0 | -35.0 | +0.00 |
| 18 | 15.867 | 476.0 | amb_war (bed, integrated) | golden: war years, wind (shot 4) | -30 | -30.0 | -45.0 | +0.00 |
| 19 | 16.000 | 480.0 | whoosh_xfade | crossfade into shot 4 | -16 | -22.0 | -37.0 | +0.00 |
| 20 | 16.400 | 492.0 | march | soldiers marching past | -17 | -23.0 | -38.0 | +0.00 |
| 21 | 16.800 | 504.0 | clash | war: clang | -12 | -18.0 | -33.0 | +0.00 |
| 22 | 18.233 | 547.0 | clatter | the builders drop their tools | -10 | -16.0 | -31.0 | +0.00 |
| 23 | 19.000 | 570.0 | pages | the calendar flips through a hundred years | -14 | -20.0 | -35.0 | +0.00 |
| 24 | 20.267 | 608.0 | amb_card (bed, integrated) | card: soft breeze (shot 5) | -33 | -33.0 | -48.0 | +0.00 |
| 25 | 20.267 | 608.0 | pop | the card pops up | -15 | -21.0 | -36.0 | +0.00 |
| 26 | 20.400 | 612.0 | whoosh_xfade | crossfade into shot 5 | -16 | -22.0 | -37.0 | +0.00 |
| 27 | 22.000 | 660.0 | squeeze | the weight squeezes the soil | -11 | -17.0 | -32.0 | +0.00 |
| 28 | 22.833 | 685.0 | firm | the soil firms up: a solid knock | -13 | -19.0 | -34.0 | +0.00 |
| 29 | 23.300 | 699.0 | amb_building (bed, integrated) | the masons return: meadow and birds (shots 6-8) | -29 | -29.0 | -44.0 | +0.00 |
| 30 | 23.433 | 703.0 | whoosh_xfade | crossfade into shot 6 | -16 | -22.0 | -37.0 | +0.00 |
| 31 | 24.867 | 746.0 | laugh | the old masons laugh: it's still standing | -15 | -21.0 | -36.0 | +0.00 |
| 32 | 25.833 | 775.0 | taps | back to work | -16 | -22.0 | -37.0 | +0.00 |
| 33 | 27.733 | 832.0 | taps | building the new floors | -16 | -22.0 | -37.0 | +0.00 |
| 34 | 28.467 | 854.0 | sparkle | the new floors appear | -14 | -20.0 | -35.0 | +0.00 |
| 35 | 29.067 | 872.0 | creak | a small creak on the short side | -13 | -19.0 | -34.0 | +0.00 |
| 36 | 29.833 | 895.0 | whoosh_xfade | crossfade into shot 8 | -16 | -22.0 | -37.0 | +0.00 |
| 37 | 31.533 | 946.0 | creak | the curve shows | -14 | -20.0 | -35.0 | +0.00 |
| 38 | 32.167 | 965.0 | boing | a banana pops up: boing | -11 | -17.0 | -32.0 | +0.00 |
| 39 | 32.700 | 981.0 | amb_golden (bed, integrated) | golden: townsfolk (shot 9) | -30 | -30.0 | -45.0 | +0.00 |
| 40 | 32.833 | 985.0 | whoosh_xfade | crossfade into shot 9 | -16 | -22.0 | -37.0 | +0.00 |
| 41 | 33.400 | 1002.0 | cheer | the townsfolk cheer | -13 | -19.0 | -34.0 | +0.00 |
| 42 | 34.300 | 1029.0 | amb_piazza (bed, integrated) | 1990: tourists in the piazza (shot 10) | -27 | -27.0 | -42.0 | +0.00 |
| 43 | 34.433 | 1033.0 | whoosh_xfade | crossfade into shot 10 | -16 | -22.0 | -37.0 | +0.00 |
| 44 | 36.933 | 1108.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -37.0 | +0.00 |
| 45 | 37.767 | 1133.0 | creak | tipping further: a long groan | -10 | -16.0 | -31.0 | +0.00 |
| 46 | 38.600 | 1158.0 | slam | the barrier slams shut: CLOSED | -8 | -14.0 | -29.0 | +0.00 |
| 47 | 38.867 | 1166.0 | aww | the tourists: 'awww' | -12 | -18.0 | -33.0 | +0.00 |
| 48 | 39.067 | 1172.0 | amb_card (bed, integrated) | card (shot 11) | -33 | -33.0 | -48.0 | +0.00 |
| 49 | 39.067 | 1172.0 | pop | the card pops up | -15 | -21.0 | -36.0 | +0.00 |
| 50 | 39.200 | 1176.0 | whoosh_xfade | crossfade into shot 11 | -16 | -22.0 | -37.0 | +0.00 |
| 51 | 42.167 | 1265.0 | ting | the weight line stays over the base: ding | -14 | -20.0 | -35.0 | +0.00 |
| 52 | 42.333 | 1270.0 | amb_golden (bed, integrated) | golden: the mattress on the lawn, loop card (shots 12-13) | -30 | -30.0 | -45.0 | +0.00 |
| 53 | 42.467 | 1274.0 | whoosh_xfade | crossfade into shot 12 | -16 | -22.0 | -37.0 | +0.00 |
| 54 | 43.333 | 1300.0 | boing | the kid hops onto one leg | -14 | -20.0 | -35.0 | +0.00 |
| 55 | 44.867 | 1346.0 | squish | the foot sinks into the foam | -10 | -16.0 | -31.0 | +0.00 |
| 56 | 45.467 | 1364.0 | whoa | the kid: 'whoa' | -12 | -18.0 | -33.0 | +0.00 |
| 57 | 46.733 | 1402.0 | plop | plop onto the mattress | -9 | -15.0 | -30.0 | +0.00 |
| 58 | 47.667 | 1430.0 | pop | the card pops up | -15 | -21.0 | -36.0 | +0.00 |
| 59 | 47.800 | 1434.0 | whoosh_xfade | crossfade into shot 13 | -16 | -22.0 | -37.0 | +0.00 |
| 60 | 48.200 | 1446.0 | loop_tick | the loop arrow goes round | -17 | -23.0 | -38.0 | +0.00 |
| 61 | 49.133 | 1474.0 | loop_tick | the loop arrow goes round | -17 | -23.0 | -38.0 | +0.00 |
| 62 | 49.700 | 1491.0 | loop_tick | the loop arrow goes round | -17 | -23.0 | -38.0 | +0.00 |
| 63 | 50.000 | 1500.0 | loop_tick | the loop arrow goes round | -17 | -23.0 | -38.0 | +0.00 |
| 64 | 50.400 | 1512.0 | amb_piazza (bed, integrated) | the works: piazza air (shots 14-15) | -28 | -28.0 | -43.0 | +0.00 |
| 65 | 50.533 | 1516.0 | whoosh_xfade | crossfade into shot 14 | -16 | -22.0 | -37.0 | +0.00 |
| 66 | 51.200 | 1536.0 | drill | the drilling rig grinds into clay | -18 | -24.0 | -39.0 | -0.30 |
| 67 | 52.567 | 1577.0 | scoop | a lump of soil pulled out | -12 | -18.0 | -33.0 | -0.30 |
| 68 | 53.200 | 1596.0 | scoop | and another | -13 | -19.0 | -34.0 | -0.30 |
| 69 | 55.200 | 1656.0 | creak | the tower eases back: a gentle settling creak | -12 | -18.0 | -33.0 | +0.00 |
| 70 | 56.600 | 1698.0 | cheer | the engineers cheer | -14 | -20.0 | -35.0 | +0.00 |
| 71 | 57.300 | 1719.0 | tape | the tape measure: 40 cm | -13 | -19.0 | -34.0 | +0.00 |
| 72 | 58.333 | 1750.0 | amb_card (bed, integrated) | card (shot 16) | -33 | -33.0 | -48.0 | +0.00 |
| 73 | 58.333 | 1750.0 | pop | the card pops up | -15 | -21.0 | -36.0 | +0.00 |
| 74 | 58.467 | 1754.0 | whoosh_xfade | crossfade into shot 16 | -16 | -22.0 | -37.0 | +0.00 |
| 75 | 58.900 | 1767.0 | rewind | back to 200 years earlier: rewind zip | -14 | -20.0 | -35.0 | +0.00 |
| 76 | 60.367 | 1811.0 | amb_golden (bed, integrated) | golden evening with tourists (shots 17-18) | -29 | -29.0 | -44.0 | +0.00 |
| 77 | 60.500 | 1815.0 | whoosh_xfade | crossfade into shot 17 | -16 | -22.0 | -37.0 | +0.00 |
| 78 | 61.000 | 1830.0 | slime | a snail sets off | -18 | -24.0 | -39.0 | +0.00 |
| 79 | 63.667 | 1910.0 | whoosh_xfade | crossfade into shot 18 | -16 | -22.0 | -37.0 | +0.00 |
| 80 | 65.867 | 1976.0 | shutter | the photo again | -14 | -20.0 | -35.0 | -0.30 |
| 81 | 66.933 | 2008.0 | pop | 4000 years pops up | -12 | -18.0 | -33.0 | +0.00 |
| 82 | 66.933 | 2008.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -37.0 | +0.00 |
| 83 | 67.433 | 2023.0 | laugh | the tourists laugh | -14 | -20.0 | -35.0 | +0.00 |
| 84 | 67.933 | 2038.0 | bell | the bell has the last word | -18 | -24.0 | -39.0 | +0.00 |
