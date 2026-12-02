# bigben - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/bigben/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,264,000 samples = 68.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -10.4 LUFS, max short-term -14.0 LUFS
- Stems: voice -14.9 LUFS, music -25.4 LUFS, sfx -27.1 LUFS (voice gain +6.05 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 5.43 dB, active (>0.1 dB) on 16.52 % of samples, >0.5 dB on 7.64 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.8 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-4.33 | -15.3 | -26.3 | -24.6 | -23.4 | 8.1 | 8.7 | 1.8 |
| parliament+test (2-3) | 4.33-12.27 | -15.1 | -25.3 | -29.0 | -24.0 | 8.9 | 8.4 | 5.4 |
| foundry+haul (4-5) | 12.27-19.07 | -14.2 | -24.3 | -32.7 | -23.7 | 9.5 | 7.9 | 3.5 |
| booms+denison (6-7) | 19.07-25.07 | -15.2 | -25.5 | -22.6 | -21.1 | 5.9 | 5.1 | 1.8 |
| applause+crack (8-9) | 25.07-30.17 | -14.6 | -24.9 | -25.3 | -22.3 | 7.7 | 8.1 | 3.0 |
| pay+plaster (10-11) | 30.17-35.07 | -14.3 | -25.3 | -35.9 | -25.0 | 10.7 | 11.6 | 5.4 |
| science (12-14) | 35.07-45.60 | -14.9 | -26.9 | -29.8 | -26.5 | 11.6 | 11.1 | 7.3 |
| quarters (15) | 45.60-50.53 | -15.1 | -26.1 | -30.6 | -24.8 | 9.7 | 8.6 | 6.3 |
| idea+works (16-17) | 50.53-58.53 | -14.6 | -25.1 | -26.9 | -23.3 | 8.7 | 8.7 | 3.7 |
| today (18) | 58.53-63.07 | -15.3 | -25.8 | -30.6 | -24.6 | 9.3 | 8.7 | 4.6 |
| end (19) | 63.07-68.00 | -15.2 | -24.7 | -25.2 | -22.2 | 7.0 | 6.5 | 0.7 |

## Music map (original Victorian brass-band march, C major, 108 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -11.0, mps -9.5, test -11.0, foundry -10.0, haul -10.0, booms -9.5, denison -10.5, applause -9.5, crack -11.0, treasurer -11.0, science -12.0, quarters -11.0, idea -10.5, today -10.5, finale -9.5. Applied section gains (dB): hook -10.6, mps -10.7, test -7.5, foundry -7.7, haul -7.2, booms -10.5, denison -8.6, applause -11.7, crack -6.7, treasurer -5.3, science -10.6, quarters -8.4, idea -8.5, today -9.2, finale -9.9.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. The hook's last two footfalls (3.5, 4.0) are also 3 dB lower in the SFX for '...walking across it.'

| time s | frame | music |
|---|---|---|
| 2.73 | 82 | hook: silence for the cracked bongs, sad four-note brass fall on 'broken', timpani roll into the flash |
| 4.58 | 138 | mps: pompous brass march (cornet theme, oom-pah, snare), cymbal on 'giant' |
| 12.37 | 371 | foundry: low brass + timpani pulse, glock sparkle on 'shiny', horn swell on 'bronze' |
| 16.30 | 489 | haul: heave-ho tuba steps rising with the bell, snare roll into the boom |
| 20.72 | 622 | denison: smug tuba walk, 'dun-dun' brass + timpani on 'hammer' and 'twice', questioning plucks |
| 25.12 | 754 | applause: fanfare theme 5-8 with snare, cymbal on 'magnificent'; dead stop on 'two months later' |
| 35.27 | 1058 | science: soft vibes over a pad; the music stops for the glass; timpani pulses, stab on the bigger crack |
| 51.47 | 1544 | idea: glock ding, tuba rising for the turn, plucks for the lighter hammer, march + cymbal on 'it works', hush for 'never fixed' |
| 58.63 | 1759 | today: warm slow horns + vibes on theme 5-8 under the tourists; stop on 'so' |
| 63.73 | 1912 | finale: grand reprise theme 5-8 from 'whole world', held C major chord on 'broken', the final bong rings alone |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.9 LUFS integrated). Column sounds also get the camera-distance low-pass and more valley reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_tower (bed, integrated) | high in the clock tower: wind around the belfry (shot 1) | -27 | -27.0 | -41.9 | +0.00 |
| 2 | 1.067 | 32.0 | bong_cracked | the great bell today: a cracked BONG | -4 | -10.5 | -25.4 | +0.00 |
| 3 | 1.900 | 57.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 4 | 2.000 | 60.0 | bong_cracked | a second cracked BONG | -6 | -11.5 | -26.4 | +0.00 |
| 5 | 2.733 | 82.0 | pigeons | pigeons burst off the belfry ledge | -15 | -21.0 | -35.9 | +0.00 |
| 6 | 4.200 | 126.0 | amb_westminster (bed, integrated) | Westminster by day: breeze, sparrows, the river (shots 2-3) | -29 | -29.0 | -43.9 | +0.00 |
| 7 | 4.333 | 130.0 | flash | white flash out of the hook: whoosh + low boom | -8 | -14.0 | -28.9 | +0.00 |
| 8 | 5.933 | 178.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 9 | 6.000 | 180.0 | murmur | members of parliament murmur | -15 | -21.0 | -36.2 | +0.00 |
| 10 | 6.867 | 206.0 | hear_hear | 'hear, hear!' | -11 | -17.0 | -31.9 | +0.00 |
| 11 | 9.133 | 274.0 | bong | the first bell rings in testing | -5 | -11.0 | -25.9 | +0.00 |
| 12 | 9.600 | 288.0 | crack | it cracks | -4 | -10.0 | -24.9 | +0.00 |
| 13 | 9.800 | 294.0 | bong_choke | the ring chokes into a buzz | -9 | -15.0 | -29.9 | +0.00 |
| 14 | 9.867 | 296.0 | gasp | the testers gasp | -11 | -17.0 | -31.9 | +0.00 |
| 15 | 11.033 | 331.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 16 | 12.133 | 364.0 | amb_foundry (bed, integrated) | the foundry: furnace roar (shot 4) | -24 | -24.0 | -38.9 | +0.00 |
| 17 | 12.267 | 368.0 | whoosh_xfade | crossfade into shot 4 | -16 | -22.0 | -36.9 | +0.00 |
| 18 | 12.500 | 375.0 | fwoomp | the furnace flares | -10 | -16.0 | -30.9 | +0.00 |
| 19 | 13.133 | 394.0 | pour | molten bronze poured into the mould | -9 | -15.0 | -29.9 | +0.00 |
| 20 | 15.033 | 451.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 21 | 15.100 | 453.0 | ting | the new bell gleams: a bright ting | -14 | -20.0 | -34.9 | +0.00 |
| 22 | 16.067 | 482.0 | amb_westminster (bed, integrated) | Westminster by day (shots 5-11) | -29 | -29.0 | -43.9 | +0.00 |
| 23 | 16.200 | 486.0 | whoosh_xfade | crossfade into shot 5 | -16 | -22.0 | -36.9 | +0.00 |
| 24 | 16.400 | 492.0 | chain | chains and winches haul it up | -13 | -19.0 | -33.9 | +0.00 |
| 25 | 16.667 | 500.0 | rope_creak | ropes strain | -15 | -21.0 | -35.9 | +0.00 |
| 26 | 16.733 | 502.0 | heave | the workmen heave | -13 | -19.0 | -33.9 | +0.00 |
| 27 | 19.200 | 576.0 | bong | the new bell BOOMS out, clean and huge | -1 | -7.0 | -21.9 | +0.00 |
| 28 | 19.700 | 591.0 | pigeons | pigeons scatter over the city | -16 | -22.0 | -36.9 | +0.00 |
| 29 | 20.667 | 620.0 | whoosh_xfade | crossfade into shot 7 | -16 | -22.0 | -36.9 | +0.00 |
| 30 | 21.367 | 641.0 | hm | the designer: 'hm!' | -13 | -19.0 | -33.9 | +0.00 |
| 31 | 21.967 | 659.0 | clank | a huge hammer thunks down | -6 | -12.0 | -26.9 | +0.00 |
| 32 | 22.400 | 672.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 33 | 22.533 | 676.0 | clank | ...twice as heavy | -5 | -11.0 | -25.9 | +0.00 |
| 34 | 24.467 | 734.0 | murmur | the bell makers object | -15 | -21.0 | -36.1 | +0.00 |
| 35 | 25.067 | 752.0 | applause | applause | -10 | -16.0 | -30.9 | +0.00 |
| 36 | 26.933 | 808.0 | whoosh_xfade | crossfade into shot 9 | -16 | -22.0 | -36.9 | +0.00 |
| 37 | 27.667 | 830.0 | bong | BONG | -2 | -8.0 | -22.9 | +0.00 |
| 38 | 28.033 | 841.0 | crack | CRACK | -2 | -8.0 | -22.9 | +0.00 |
| 39 | 28.183 | 845.5 | bong_choke | the ring turns into a buzz | -8 | -14.0 | -28.9 | +0.00 |
| 40 | 29.200 | 876.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 41 | 29.333 | 880.0 | gasp | the crowd gasps | -10 | -16.0 | -30.9 | +0.00 |
| 42 | 30.167 | 905.0 | whoosh_xfade | crossfade into shot 10 | -16 | -22.0 | -36.9 | +0.00 |
| 43 | 31.200 | 936.0 | coins | coins clatter on the desk | -12 | -18.0 | -32.9 | +0.00 |
| 44 | 31.733 | 952.0 | hmph | the treasurer: 'hmph' | -12 | -18.0 | -32.9 | +0.00 |
| 45 | 32.500 | 975.0 | whoosh_xfade | crossfade into shot 11 | -16 | -22.0 | -36.9 | +0.00 |
| 46 | 34.100 | 1023.0 | splat | plaster slapped over the crack | -10 | -16.0 | -30.9 | +0.00 |
| 47 | 34.500 | 1035.0 | splat | smoothed down | -14 | -20.0 | -34.9 | +0.00 |
| 48 | 34.933 | 1048.0 | amb_golden (bed, integrated) | golden evening in the workshop yard (shots 12-14) | -29 | -29.0 | -43.9 | +0.00 |
| 49 | 35.067 | 1052.0 | whoosh_xfade | crossfade into shot 12 | -16 | -22.0 | -36.9 | +0.00 |
| 50 | 35.333 | 1060.0 | pop | the card pops up | -15 | -21.0 | -35.9 | +0.00 |
| 51 | 37.333 | 1120.0 | tick | a brittle tick | -15 | -21.0 | -35.9 | +0.00 |
| 52 | 37.833 | 1135.0 | whoosh_xfade | crossfade into shot 13 | -16 | -22.0 | -36.9 | +0.00 |
| 53 | 39.833 | 1195.0 | glass_tap | a gentle tap: the glass rings | -10 | -16.0 | -30.9 | +0.00 |
| 54 | 40.600 | 1218.0 | glass_sing | the glass sings | -10 | -16.0 | -30.9 | +0.00 |
| 55 | 41.167 | 1235.0 | glass_whack | a whack | -7 | -13.0 | -27.9 | +0.00 |
| 56 | 41.700 | 1251.0 | glass_crack | the glass cracks | -7 | -13.0 | -27.9 | +0.00 |
| 57 | 42.333 | 1270.0 | whoosh_xfade | crossfade into shot 14 | -16 | -22.0 | -36.9 | +0.00 |
| 58 | 42.733 | 1282.0 | pop | the hammer card | -15 | -21.0 | -35.9 | +0.00 |
| 59 | 43.833 | 1315.0 | bong | a bigger bong | -6 | -12.0 | -26.9 | +0.00 |
| 60 | 45.067 | 1352.0 | crack | a bigger crack | -6 | -12.0 | -26.9 | +0.00 |
| 61 | 45.467 | 1364.0 | amb_belfry (bed, integrated) | the belfry by day: wind, a few sparrows (shots 15-17) | -29 | -29.0 | -43.9 | +0.00 |
| 62 | 45.600 | 1368.0 | whoosh_xfade | crossfade into shot 15 | -16 | -22.0 | -36.9 | +0.00 |
| 63 | 46.800 | 1404.0 | quarter | a quarter bell rings | -9 | -15.0 | -29.9 | +0.00 |
| 64 | 47.200 | 1416.0 | quarter | a quarter bell rings | -9 | -15.0 | -29.9 | +0.00 |
| 65 | 48.000 | 1440.0 | quarter | a quarter bell rings | -9 | -15.0 | -29.9 | +0.00 |
| 66 | 49.833 | 1495.0 | tut | the public tut-tuts | -15 | -21.0 | -36.2 | +0.00 |
| 67 | 52.267 | 1568.0 | grind | the 13-tonne bell is turned on its mount | -9 | -15.0 | -29.9 | +0.00 |
| 68 | 53.100 | 1593.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 69 | 53.533 | 1606.0 | bong_cracked | the hammer hits a fresh spot: a cracked but steady bong | -6 | -12.0 | -26.9 | +0.00 |
| 70 | 54.667 | 1640.0 | clank | the old hammer swapped out | -11 | -17.0 | -31.9 | +0.00 |
| 71 | 55.633 | 1669.0 | bong_cracked | the lighter hammer: bong | -6 | -12.0 | -26.9 | +0.00 |
| 72 | 56.067 | 1682.0 | bong_cracked | it works: BONG | -4 | -10.0 | -24.9 | +0.00 |
| 73 | 56.767 | 1703.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 74 | 58.400 | 1752.0 | amb_tourists (bed, integrated) | golden evening, tourists chatting below (shot 18) | -27 | -27.0 | -41.9 | +0.00 |
| 75 | 58.533 | 1756.0 | whoosh_xfade | crossfade into shot 18 | -16 | -22.0 | -36.9 | +0.00 |
| 76 | 59.000 | 1770.0 | shutter | a tourist's camera | -15 | -21.0 | -35.9 | +0.40 |
| 77 | 59.833 | 1795.0 | shutter | another camera | -16 | -22.0 | -36.9 | -0.40 |
| 78 | 60.033 | 1801.0 | bong_cracked | the bell rings over the tourists | -9 | -15.0 | -29.9 | +0.00 |
| 79 | 60.800 | 1824.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 80 | 62.933 | 1888.0 | amb_end (bed, integrated) | golden evening over London (shot 19) | -29 | -29.0 | -43.9 | +0.00 |
| 81 | 63.067 | 1892.0 | whoosh_xfade | crossfade into shot 19 | -16 | -22.0 | -36.9 | +0.00 |
| 82 | 63.300 | 1899.0 | bong_cracked | THE bong | -5 | -11.0 | -25.9 | +0.00 |
| 83 | 65.933 | 1978.0 | whoosh_cut | camera cut accent | -16 | -22.0 | -36.9 | +0.00 |
| 84 | 66.533 | 1996.0 | bong_cracked | the final bong | -3 | -9.0 | -23.9 | +0.00 |
