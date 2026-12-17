# jumbocut - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/jumbocut/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,003,200 samples = 41.733 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -10.2 LUFS, max short-term -13.7 LUFS
- Stems: voice -14.8 LUFS, music -25.3 LUFS, sfx -36.9 LUFS (voice gain +6.12 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.74 dB, active (>0.1 dB) on 14.22 % of samples, >0.5 dB on 6.23 %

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
| hook (1) | 0.00-3.93 | -15.5 | -23.9 | -34.2 | -23.6 | 8.0 | 8.0 | 5.5 |
| setting (2-3) | 3.93-6.60 | -14.4 | -24.9 | -39.2 | -24.7 | 10.3 | 10.3 | 6.3 |
| barnum (4) | 6.60-9.70 | -14.9 | -25.5 | -41.8 | -25.4 | 10.4 | 9.1 | 6.8 |
| parade (5-6) | 9.70-13.03 | -14.8 | -24.7 | -33.0 | -24.1 | 9.3 | 8.1 | 4.6 |
| breath (7-8) | 13.03-16.33 | -14.1 | -24.7 | -38.4 | -24.7 | 10.6 | 9.9 | 1.7 |
| cable (9) | 16.33-21.03 | -15.2 | -26.7 | -41.1 | -26.5 | 11.3 | 11.3 | 7.2 |
| hair (10) | 21.03-25.27 | -15.1 | -26.1 | -37.9 | -26.2 | 11.2 | 14.3 | 5.3 |
| hiding+dealer (11-12) | 25.27-29.20 | -14.2 | -25.2 | -39.2 | -25.0 | 10.8 | 10.5 | 7.8 |
| roebling (13) | 29.20-33.83 | -14.5 | -25.5 | -37.3 | -25.2 | 10.8 | 9.9 | 5.8 |
| today (14) | 33.83-37.13 | -14.6 | -25.6 | -40.9 | -25.5 | 10.9 | 11.3 | 7.3 |
| ending (15) | 37.13-41.73 | -14.5 | -24.5 | -36.6 | -24.6 | 10.1 | 10.5 | 5.5 |

## Music map (original circus galop, F major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, setting -10.5, barnum -10.5, parade -10.0, breath -10.5, cable -11.5, hair -11.0, hiding -11.0, dealer -11.0, roebling -11.0, today -11.0, ending -10.0. Applied section gains (dB): hook -12.0, setting -10.9, barnum -8.1, parade -11.1, breath -4.4, cable -10.8, hair -7.6, hiding -5.5, dealer -7.1, roebling -9.9, today -11.2, ending -11.4.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the galop at full tilt on fife and horn over oom-pah, cymbal on 'marched', a diminished stab on 'fall', a roll into the flash |
| 3.98 | 119 | setting: the tune slow on soft horn over pads, glock on 'longest' |
| 6.65 | 199 | Barnum: the tune on pluck over a light march, glock on his name |
| 9.72 | 292 | parade: the full band, then the tune deep in the tuba for Jumbo, timpani on 'six', 'tons', 'Jumbo' |
| 13.13 | 394 | breath: a quiet drum tremble, full silence, then the tune strolling on pluck; a warm chord after 'flinch' |
| 16.43 | 493 | cable: vibes, then a climbing pluck run while the wires appear |
| 21.08 | 633 | hair: tiptoe pluck cut dead on 'snaps', lower and fuller for the ponytail with a hit on 'entire' |
| 25.32 | 760 | hiding: a night pad and one sour low chord |
| 27.08 | 813 | dealer: the tune sneaking in minor on pluck, a sour stab on 'rotten' |
| 29.30 | 879 | Roebling: bars 5-6 noble on soft horn, glock on 'stronger', a minor shade for the bad wire, warm again on 'four' |
| 33.93 | 1018 | today: the tune on musicbox, an open C7 under 'still up there' |
| 37.16 | 1115 | ending: bars 7-8 with the full band, silence for 'Rotten wire', a two-note button after 'all' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.8 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_hook (bed, integrated) | sunset crowd on the bridge (hook) | -29 | -29.0 | -43.8 | +0.00 |
| 2 | 0.000 | 0.0 | herd_hook | the herd is already marching | -13 | -19.0 | -33.8 | +0.00 |
| 3 | 0.367 | 11.0 | trumpet | the first elephant calls | -17 | -23.0 | -37.8 | +0.00 |
| 4 | 1.133 | 34.0 | stomp | marched: one big step | -13 | -19.0 | -33.8 | +0.00 |
| 5 | 2.567 | 77.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 6 | 2.633 | 79.0 | cheer | people cheer | -23 | -29.0 | -43.8 | +0.00 |
| 7 | 3.267 | 98.0 | creak | 'fall down'?: the deck creaks | -17 | -23.0 | -37.8 | +0.00 |
| 8 | 3.800 | 114.0 | amb_harbour (bed, integrated) | the new bridge by day (shots 2-3) | -30 | -30.0 | -44.8 | +0.00 |
| 9 | 3.933 | 118.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.8 | +0.00 |
| 10 | 4.467 | 134.0 | chime | brand new: a sparkle | -18 | -24.0 | -38.8 | +0.00 |
| 11 | 6.033 | 181.0 | murmur | uneasy 'ooh' | -21 | -27.0 | -41.8 | +0.00 |
| 12 | 6.133 | 184.0 | pop | a '?' pops up | -19 | -25.0 | -39.8 | +0.00 |
| 13 | 6.467 | 194.0 | amb_circus (bed, integrated) | the circus ground (shot 4) | -31 | -31.0 | -45.8 | +0.00 |
| 14 | 6.600 | 198.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.8 | +0.00 |
| 15 | 7.633 | 229.0 | cheer | the circus | -22 | -28.0 | -42.8 | +0.00 |
| 16 | 8.167 | 245.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 17 | 9.267 | 278.0 | sparkle | Barnum: a sparkle | -18 | -24.0 | -38.8 | +0.00 |
| 18 | 9.567 | 287.0 | amb_parade (bed, integrated) | the evening parade (shots 5-6) | -29 | -29.0 | -43.8 | +0.00 |
| 19 | 9.700 | 291.0 | whoosh_xfade | crossfade into shot 5 | -19 | -25.0 | -39.8 | +0.00 |
| 20 | 9.833 | 295.0 | herd_parade | twenty elephants come out | -13 | -19.0 | -33.8 | +0.00 |
| 21 | 9.867 | 296.0 | trumpet | trumpet | -17 | -23.0 | -37.8 | +0.00 |
| 22 | 10.533 | 316.0 | cheer | the crowd | -22 | -28.0 | -42.8 | +0.00 |
| 23 | 11.400 | 342.0 | step | Jumbo: a step | -13 | -19.0 | -33.8 | +0.00 |
| 24 | 11.833 | 355.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 25 | 11.900 | 357.0 | step | six | -11 | -17.0 | -31.8 | +0.00 |
| 26 | 12.167 | 365.0 | step | tons | -10 | -16.0 | -30.8 | +0.00 |
| 27 | 12.500 | 375.0 | trumpet_big | JUMBO | -12 | -18.0 | -32.8 | +0.00 |
| 28 | 12.900 | 387.0 | amb_breath (bed, integrated) | everyone holds their breath (shot 7) | -36 | -36.0 | -50.8 | +0.00 |
| 29 | 13.933 | 418.0 | breath | one big breath in | -17 | -23.0 | -37.8 | +0.00 |
| 30 | 14.533 | 436.0 | creak | one tiny creak | -22 | -28.0 | -42.8 | +0.00 |
| 31 | 14.733 | 442.0 | amb_parade2 (bed, integrated) | the bridge at sunset (shot 8) | -30 | -30.0 | -44.8 | +0.00 |
| 32 | 14.933 | 448.0 | herd_hold | the herd simply walks on | -16 | -22.0 | -36.8 | +0.00 |
| 33 | 15.800 | 474.0 | cheer | it holds! | -18 | -24.0 | -38.8 | +0.00 |
| 34 | 16.200 | 486.0 | amb_cable (bed, integrated) | up at the cable (shot 9) | -34 | -34.0 | -48.8 | +0.00 |
| 35 | 16.333 | 490.0 | whoosh_xfade | crossfade into shot 9 | -19 | -25.0 | -39.8 | +0.00 |
| 36 | 17.267 | 518.0 | ting | one giant cable | -18 | -24.0 | -38.8 | +0.00 |
| 37 | 18.133 | 544.0 | wires | it opens into thousands of wires | -17 | -23.0 | -37.8 | +0.00 |
| 38 | 18.167 | 545.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 39 | 20.067 | 602.0 | ting | steel | -18 | -24.0 | -38.8 | +0.00 |
| 40 | 20.900 | 627.0 | amb_circus2 (bed, integrated) | the circus ground (shot 10) | -32 | -32.0 | -46.8 | +0.00 |
| 41 | 21.033 | 631.0 | stretch | one hair stretches | -20 | -26.0 | -40.8 | +0.00 |
| 42 | 22.000 | 660.0 | snap | it snaps | -11 | -17.0 | -31.8 | +0.00 |
| 43 | 22.700 | 681.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 44 | 22.733 | 682.0 | stretch | pulling the ponytail | -19 | -25.0 | -39.8 | +0.00 |
| 45 | 24.400 | 732.0 | yank | the entire person | -14 | -20.0 | -34.8 | +0.00 |
| 46 | 24.933 | 748.0 | thud | a soft landing | -18 | -24.0 | -38.8 | +0.00 |
| 47 | 25.133 | 754.0 | amb_night (bed, integrated) | the bridge at night (shot 11) | -31 | -31.0 | -45.8 | +0.00 |
| 48 | 25.267 | 758.0 | whoosh_xfade | crossfade into shot 11 | -19 | -25.0 | -39.8 | +0.00 |
| 49 | 25.933 | 778.0 | rust | a rusty wire pokes out | -15 | -21.0 | -35.8 | +0.00 |
| 50 | 26.900 | 807.0 | amb_yard (bed, integrated) | the wire yard (shot 12) | -32 | -32.0 | -46.8 | +0.00 |
| 51 | 27.433 | 823.0 | pop | the dealer | -20 | -26.0 | -40.8 | +0.00 |
| 52 | 27.900 | 837.0 | slip | the rolls swap | -17 | -23.0 | -37.8 | +0.00 |
| 53 | 28.433 | 853.0 | rust | rotten | -15 | -21.0 | -35.8 | +0.00 |
| 54 | 29.067 | 872.0 | amb_study (bed, integrated) | Roebling's study: a clock (shot 13) | -34 | -34.0 | -48.8 | +0.00 |
| 55 | 29.200 | 876.0 | whoosh_xfade | crossfade into shot 13 | -19 | -25.0 | -39.8 | +0.00 |
| 56 | 29.767 | 893.0 | ting | six times | -17 | -23.0 | -37.8 | +0.00 |
| 57 | 29.800 | 894.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.8 | +0.00 |
| 58 | 29.900 | 897.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.8 | +0.00 |
| 59 | 30.000 | 900.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.8 | +0.00 |
| 60 | 30.100 | 903.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.8 | +0.00 |
| 61 | 30.200 | 906.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.8 | +0.00 |
| 62 | 30.300 | 909.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.8 | +0.00 |
| 63 | 31.833 | 955.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 64 | 32.033 | 961.0 | rust | the cables turn to rust | -17 | -23.0 | -37.8 | +0.00 |
| 65 | 33.300 | 999.0 | chime | still four times | -17 | -23.0 | -37.8 | +0.00 |
| 66 | 33.700 | 1011.0 | amb_today (bed, integrated) | traffic on the bridge today (shot 14) | -31 | -31.0 | -45.8 | +0.00 |
| 67 | 33.833 | 1015.0 | whoosh_xfade | crossfade into shot 14 | -19 | -25.0 | -39.8 | +0.00 |
| 68 | 34.100 | 1023.0 | carhorn | a car horn | -22 | -28.0 | -42.8 | +0.00 |
| 69 | 35.367 | 1061.0 | carhorn | another | -23 | -29.0 | -43.8 | +0.00 |
| 70 | 35.867 | 1076.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 71 | 35.967 | 1079.0 | rust | it is still in there | -17 | -23.0 | -37.8 | +0.00 |
| 72 | 37.000 | 1110.0 | amb_ending (bed, integrated) | the parade again (shot 15) | -30 | -30.0 | -44.8 | +0.00 |
| 73 | 37.133 | 1114.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.8 | +0.00 |
| 74 | 37.200 | 1116.0 | herd_end | the herd again | -15 | -21.0 | -35.8 | +0.00 |
| 75 | 38.133 | 1144.0 | cheer | they proved it | -20 | -26.0 | -40.8 | +0.00 |
| 76 | 39.467 | 1184.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.8 | +0.00 |
| 77 | 39.533 | 1186.0 | twang | a rusty wire springs out: '!' | -13 | -19.0 | -33.8 | +0.00 |
| 78 | 40.700 | 1221.0 | trumpet_small | one small worried toot | -15 | -21.0 | -35.8 | +0.00 |
