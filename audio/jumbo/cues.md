# jumbo - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/jumbo/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,187,200 samples = 66.400 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.5 LU, max momentary -9.9 LUFS, max short-term -13.6 LUFS
- Stems: voice -14.6 LUFS, music -25.1 LUFS, sfx -37.1 LUFS (voice gain +6.22 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 7.57 dB, active (>0.1 dB) on 17.51 % of samples, >0.5 dB on 8.57 %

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
| hook (1) | 0.00-3.93 | -15.4 | -23.7 | -33.8 | -23.3 | 7.9 | 7.8 | 5.3 |
| setting (2) | 3.93-7.63 | -13.9 | -23.9 | -39.7 | -23.7 | 9.9 | 8.6 | 3.6 |
| stairs (3-4) | 7.63-12.80 | -14.4 | -27.4 | -41.7 | -27.2 | 12.9 | 12.3 | 8.8 |
| barnum (5-6) | 12.80-19.57 | -14.9 | -25.4 | -39.0 | -25.3 | 10.4 | 9.0 | 2.7 |
| office (7) | 19.57-22.10 | -13.4 | -24.4 | -35.8 | -24.2 | 10.8 | 8.7 | -0.7 |
| parade (8-9) | 22.10-27.30 | -14.3 | -24.1 | -33.7 | -23.7 | 9.4 | 8.2 | 4.1 |
| breath (10-11) | 27.30-30.23 | -13.9 | -24.5 | -37.6 | -24.5 | 10.6 | 8.3 | 1.7 |
| cable (12) | 30.23-34.37 | -15.2 | -26.6 | -40.5 | -26.5 | 11.3 | 11.0 | 8.0 |
| hair+share (13-14) | 34.37-41.27 | -14.9 | -25.9 | -37.8 | -25.9 | 11.0 | 11.2 | 6.6 |
| hiding (15) | 41.27-42.70 | -12.0 | -23.0 | -38.3 | -22.9 | 10.9 | 8.7 | 2.6 |
| dealer+test (16-17) | 42.70-49.60 | -14.4 | -24.9 | -38.0 | -25.2 | 10.8 | 10.5 | 6.6 |
| roebling (18) | 49.60-55.73 | -14.5 | -25.5 | -38.3 | -25.3 | 10.8 | 10.7 | 7.1 |
| adding (19) | 55.73-59.23 | -15.2 | -25.7 | -38.5 | -25.5 | 10.3 | 10.3 | 6.2 |
| today (20) | 59.23-62.10 | -14.3 | -25.3 | -40.4 | -25.2 | 10.9 | 12.6 | 7.3 |
| ending (21) | 62.10-66.40 | -14.6 | -24.2 | -36.0 | -24.4 | 9.8 | 10.9 | 4.5 |

## Music map (original circus galop, F major, 116 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, setting -10.0, panic -13.0, barnum -10.5, office -11.0, parade -10.0, breath -10.5, cable -11.5, hair -11.0, hiding -11.0, dealer -10.5, roebling -11.0, adding -10.5, today -11.0, ending -10.0. Applied section gains (dB): hook -12.0, setting -10.1, panic -7.1, barnum -9.2, office -5.1, parade -12.0, breath -4.3, cable -11.3, hair -9.7, hiding -4.7, dealer -5.2, roebling -10.2, adding -9.0, today -10.3, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: the galop at full tilt on fife and horn over oom-pah, cymbal on 'marched', a diminished stab on 'fall', a roll into the flash |
| 3.98 | 119 | setting: the tune slow on soft horn over pads, glock on 'longest' |
| 7.73 | 232 | panic: low minor pads only, two soft horn notes over the empty stairs |
| 14.05 | 422 | Barnum: the tune on pluck, then fife and a march from 'five thousand', glock on 'star' |
| 19.62 | 588 | office: a stiff tuba, a falling stab on 'no', silence, a roll and a bright chord on 'yes' |
| 22.12 | 664 | parade: the full band, then the tune deep in the tuba for Jumbo, timpani on 'six', 'tons', 'Jumbo' |
| 27.40 | 822 | breath: a quiet drum tremble, full silence, then the tune strolling on pluck; a warm chord after 'flinch' |
| 30.33 | 910 | cable: vibes, then a climbing pluck run while the wires appear |
| 34.42 | 1032 | hair: tiptoe pluck cut dead on 'snaps', lower and fuller for the ponytail with a hit on 'entire'; musicbox for the shared load, a sagging tuba on 'thin' |
| 41.32 | 1240 | hiding: a night pad and one sour low chord |
| 42.75 | 1282 | dealer and test: the tune sneaking in minor on pluck, a sour stab on 'rotten', a light beat for the test, silence on 'five were good', low minor pads for 'woven in' |
| 49.70 | 1491 | Roebling: bars 5-6 noble on soft horn, glock on 'stronger', a minor shade for the bad wire, warm again on 'four' |
| 55.76 | 1673 | adding: bars 7-8 on pluck over a light march, a pause for the crook, a chord on 'pay' |
| 59.33 | 1780 | today: the tune on musicbox, an open C7 under 'still up there' |
| 62.13 | 1864 | ending: bars 7-8 with the full band, silence for 'Rotten wire', a two-note button after 'all' |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.6 LUFS integrated). Events also feed a short open-air echo.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_hook (bed, integrated) | sunset crowd on the bridge (hook) | -29 | -29.0 | -43.6 | +0.00 |
| 2 | 0.000 | 0.0 | herd_hook | the herd is already marching | -13 | -19.0 | -33.6 | +0.00 |
| 3 | 0.367 | 11.0 | trumpet | the first elephant calls | -17 | -23.0 | -37.6 | +0.00 |
| 4 | 1.133 | 34.0 | stomp | marched: one big step | -13 | -19.0 | -33.6 | +0.00 |
| 5 | 2.567 | 77.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 6 | 2.633 | 79.0 | cheer | people cheer | -23 | -29.0 | -43.6 | +0.00 |
| 7 | 3.267 | 98.0 | creak | 'fall down'?: the deck creaks | -17 | -23.0 | -37.6 | +0.00 |
| 8 | 3.800 | 114.0 | amb_harbour (bed, integrated) | the East River, 1883 (shot 2) | -30 | -30.0 | -44.6 | +0.00 |
| 9 | 3.933 | 118.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.6 | +0.00 |
| 10 | 4.133 | 124.0 | gull | a gull | -22 | -28.0 | -42.6 | +0.00 |
| 11 | 4.467 | 134.0 | ferry | a ferry toots | -20 | -26.0 | -40.6 | +0.00 |
| 12 | 5.767 | 173.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 13 | 5.800 | 174.0 | chime | longest on Earth: a sparkle | -18 | -24.0 | -38.6 | +0.00 |
| 14 | 7.500 | 225.0 | amb_stairs (bed, integrated) | the crowd on the stairs (shot 3) | -30 | -30.0 | -44.6 | +0.00 |
| 15 | 7.633 | 229.0 | whoosh_xfade | crossfade into shot 3 | -19 | -25.0 | -39.6 | +0.00 |
| 16 | 8.567 | 257.0 | thud | someone falls | -17 | -23.0 | -37.6 | +0.00 |
| 17 | 9.633 | 289.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 18 | 9.667 | 290.0 | gasp | the crowd: a gasp | -19 | -25.0 | -39.6 | +0.00 |
| 19 | 9.867 | 296.0 | amb_quiet (bed, integrated) | only wind on the empty stairs (shots 3-4) | -33 | -33.0 | -47.6 | +0.00 |
| 20 | 10.567 | 317.0 | whoosh_xfade | crossfade into shot 4 | -19 | -25.0 | -39.6 | +0.00 |
| 21 | 12.667 | 380.0 | amb_trust (bed, integrated) | uneasy people at the tower (shot 5) | -32 | -32.0 | -46.6 | +0.00 |
| 22 | 13.167 | 395.0 | murmur | uneasy 'ooh' | -22 | -28.0 | -42.6 | +0.00 |
| 23 | 13.400 | 402.0 | pop | a '?' pops up | -19 | -25.0 | -39.6 | +0.00 |
| 24 | 13.867 | 416.0 | amb_circus (bed, integrated) | the circus ground (shot 6) | -31 | -31.0 | -45.6 | +0.00 |
| 25 | 14.000 | 420.0 | whoosh_xfade | crossfade into shot 6 | -19 | -25.0 | -39.6 | +0.00 |
| 26 | 14.367 | 431.0 | cheer | the circus | -22 | -28.0 | -42.6 | +0.00 |
| 27 | 14.867 | 446.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 28 | 14.900 | 447.0 | sparkle | Barnum: a sparkle | -18 | -24.0 | -38.6 | +0.00 |
| 29 | 17.000 | 510.0 | coins | five thousand dollars | -16 | -22.0 | -36.6 | +0.00 |
| 30 | 17.600 | 528.0 | bag | the money bag lands | -17 | -23.0 | -37.6 | +0.00 |
| 31 | 17.967 | 539.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 32 | 18.300 | 549.0 | sparkle | his star elephant | -18 | -24.0 | -38.6 | +0.00 |
| 33 | 18.733 | 562.0 | rumble | a happy rumble | -17 | -23.0 | -37.6 | +0.00 |
| 34 | 19.433 | 583.0 | amb_office (bed, integrated) | the bridge company's office (shot 7) | -34 | -34.0 | -48.6 | +0.00 |
| 35 | 20.500 | 615.0 | no | no: two low knocks | -13 | -19.0 | -33.6 | +0.00 |
| 36 | 20.567 | 617.0 | pop | the cross pops | -17 | -23.0 | -37.6 | +0.00 |
| 37 | 20.967 | 629.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 38 | 21.633 | 649.0 | chime | yes: the tick | -15 | -21.0 | -35.6 | +0.00 |
| 39 | 21.733 | 652.0 | laugh | the bosses beam | -22 | -28.0 | -42.6 | +0.00 |
| 40 | 21.967 | 659.0 | amb_parade (bed, integrated) | the evening parade (shots 8-9) | -29 | -29.0 | -43.6 | +0.00 |
| 41 | 22.100 | 663.0 | whoosh_xfade | crossfade into shot 8 | -19 | -25.0 | -39.6 | +0.00 |
| 42 | 22.233 | 667.0 | herd_parade | twenty elephants come out | -13 | -19.0 | -33.6 | +0.00 |
| 43 | 23.567 | 707.0 | trumpet | trumpet | -17 | -23.0 | -37.6 | +0.00 |
| 44 | 24.000 | 720.0 | cheer | the crowd | -22 | -28.0 | -42.6 | +0.00 |
| 45 | 24.233 | 727.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 46 | 24.267 | 728.0 | camels | seventeen camels and their bells | -15 | -21.0 | -35.6 | +0.00 |
| 47 | 25.767 | 773.0 | step | Jumbo: a step | -13 | -19.0 | -33.6 | +0.00 |
| 48 | 26.200 | 786.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 49 | 26.267 | 788.0 | step | six | -11 | -17.0 | -31.6 | +0.00 |
| 50 | 26.467 | 794.0 | step | tons | -10 | -16.0 | -30.6 | +0.00 |
| 51 | 26.767 | 803.0 | trumpet_big | JUMBO | -12 | -18.0 | -32.6 | +0.00 |
| 52 | 27.167 | 815.0 | amb_breath (bed, integrated) | everyone holds their breath (shot 10) | -36 | -36.0 | -50.6 | +0.00 |
| 53 | 28.067 | 842.0 | breath | one big breath in | -17 | -23.0 | -37.6 | +0.00 |
| 54 | 28.567 | 857.0 | creak | one tiny creak | -22 | -28.0 | -42.6 | +0.00 |
| 55 | 28.733 | 862.0 | amb_parade2 (bed, integrated) | the bridge at sunset (shot 11) | -30 | -30.0 | -44.6 | +0.00 |
| 56 | 28.933 | 868.0 | herd_hold | the herd simply walks on | -16 | -22.0 | -36.6 | +0.00 |
| 57 | 29.700 | 891.0 | cheer | it holds! | -18 | -24.0 | -38.6 | +0.00 |
| 58 | 30.100 | 903.0 | amb_cable (bed, integrated) | up at the cable (shot 12) | -34 | -34.0 | -48.6 | +0.00 |
| 59 | 30.233 | 907.0 | whoosh_xfade | crossfade into shot 12 | -19 | -25.0 | -39.6 | +0.00 |
| 60 | 30.967 | 929.0 | ting | one giant cable | -18 | -24.0 | -38.6 | +0.00 |
| 61 | 31.700 | 951.0 | wires | it opens into thousands of wires | -17 | -23.0 | -37.6 | +0.00 |
| 62 | 31.733 | 952.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 63 | 33.500 | 1005.0 | ting | steel | -18 | -24.0 | -38.6 | +0.00 |
| 64 | 34.233 | 1027.0 | amb_circus2 (bed, integrated) | the circus ground (shots 13-14) | -32 | -32.0 | -46.6 | +0.00 |
| 65 | 34.367 | 1031.0 | stretch | one hair stretches | -20 | -26.0 | -40.6 | +0.00 |
| 66 | 35.133 | 1054.0 | snap | it snaps | -11 | -17.0 | -31.6 | +0.00 |
| 67 | 35.833 | 1075.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 68 | 35.867 | 1076.0 | stretch | pulling the ponytail | -19 | -25.0 | -39.6 | +0.00 |
| 69 | 37.233 | 1117.0 | yank | the entire person | -14 | -20.0 | -34.6 | +0.00 |
| 70 | 37.733 | 1132.0 | thud | a soft landing | -18 | -24.0 | -38.6 | +0.00 |
| 71 | 38.567 | 1157.0 | twang | wires take the load | -17 | -23.0 | -37.6 | +0.00 |
| 72 | 38.867 | 1166.0 | ting | a tiny share | -20 | -26.0 | -40.6 | +0.00 |
| 73 | 40.067 | 1202.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 74 | 40.167 | 1205.0 | rumble | Jumbo is comfortable | -18 | -24.0 | -38.6 | +0.00 |
| 75 | 40.833 | 1225.0 | squash | spread thin | -14 | -20.0 | -34.6 | +0.00 |
| 76 | 41.133 | 1234.0 | amb_night (bed, integrated) | the bridge at night (shot 15) | -31 | -31.0 | -45.6 | +0.00 |
| 77 | 41.267 | 1238.0 | whoosh_xfade | crossfade into shot 15 | -19 | -25.0 | -39.6 | +0.00 |
| 78 | 41.933 | 1258.0 | rust | a rusty wire pokes out | -15 | -21.0 | -35.6 | +0.00 |
| 79 | 42.567 | 1277.0 | amb_yard (bed, integrated) | the wire yard (shots 16-17) | -32 | -32.0 | -46.6 | +0.00 |
| 80 | 42.700 | 1281.0 | whoosh_xfade | crossfade into shot 16 | -19 | -25.0 | -39.6 | +0.00 |
| 81 | 43.733 | 1312.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 82 | 44.067 | 1322.0 | pop | the dealer | -20 | -26.0 | -40.6 | +0.00 |
| 83 | 44.433 | 1333.0 | slip | the rolls swap | -17 | -23.0 | -37.6 | +0.00 |
| 84 | 44.900 | 1347.0 | rust | rotten | -15 | -21.0 | -35.6 | +0.00 |
| 85 | 46.167 | 1385.0 | twang | a wire on the test bench | -18 | -24.0 | -38.6 | +0.00 |
| 86 | 46.467 | 1394.0 | rolls | eighty rolls | -16 | -22.0 | -36.6 | +0.00 |
| 87 | 47.300 | 1419.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 88 | 47.333 | 1420.0 | fall | nearly all turn bad | -18 | -24.0 | -38.6 | +0.00 |
| 89 | 47.400 | 1422.0 | good | a good one | -19 | -25.0 | -39.6 | +0.00 |
| 90 | 47.500 | 1425.0 | good | a good one | -19 | -25.0 | -39.6 | +0.00 |
| 91 | 47.600 | 1428.0 | good | a good one | -19 | -25.0 | -39.6 | +0.00 |
| 92 | 47.700 | 1431.0 | good | a good one | -19 | -25.0 | -39.6 | +0.00 |
| 93 | 47.800 | 1434.0 | good | a good one | -19 | -25.0 | -39.6 | +0.00 |
| 94 | 48.333 | 1450.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 95 | 48.933 | 1468.0 | wires | woven into the cable | -16 | -22.0 | -36.6 | +0.00 |
| 96 | 49.467 | 1484.0 | amb_study (bed, integrated) | Roebling's study: a clock (shot 18) | -34 | -34.0 | -48.6 | +0.00 |
| 97 | 49.600 | 1488.0 | whoosh_xfade | crossfade into shot 18 | -19 | -25.0 | -39.6 | +0.00 |
| 98 | 50.167 | 1505.0 | sparkle | Roebling: a sparkle | -18 | -24.0 | -38.6 | +0.00 |
| 99 | 51.000 | 1530.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 100 | 51.800 | 1554.0 | ting | six times | -17 | -23.0 | -37.6 | +0.00 |
| 101 | 51.833 | 1555.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.6 | +0.00 |
| 102 | 51.933 | 1558.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.6 | +0.00 |
| 103 | 52.033 | 1561.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.6 | +0.00 |
| 104 | 52.133 | 1564.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.6 | +0.00 |
| 105 | 52.233 | 1567.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.6 | +0.00 |
| 106 | 52.333 | 1570.0 | toy | a toy elephant joins the model | -18 | -24.0 | -38.6 | +0.00 |
| 107 | 53.300 | 1599.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 108 | 53.500 | 1605.0 | rust | the cables turn to rust | -17 | -23.0 | -37.6 | +0.00 |
| 109 | 54.667 | 1640.0 | chime | still four times | -17 | -23.0 | -37.6 | +0.00 |
| 110 | 55.600 | 1668.0 | amb_works (bed, integrated) | the works by the river (shot 19) | -32 | -32.0 | -46.6 | +0.00 |
| 111 | 56.067 | 1682.0 | wires | new wires slide on | -16 | -22.0 | -36.6 | +0.00 |
| 112 | 56.767 | 1703.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 113 | 57.433 | 1723.0 | clamp | the cable is closed | -15 | -21.0 | -35.6 | +0.00 |
| 114 | 58.233 | 1747.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 115 | 58.767 | 1763.0 | coins | the crook pays | -15 | -21.0 | -35.6 | +0.00 |
| 116 | 59.100 | 1773.0 | amb_today (bed, integrated) | traffic on the bridge today (shot 20) | -31 | -31.0 | -45.6 | +0.00 |
| 117 | 59.233 | 1777.0 | whoosh_xfade | crossfade into shot 20 | -19 | -25.0 | -39.6 | +0.00 |
| 118 | 59.467 | 1784.0 | carhorn | a car horn | -22 | -28.0 | -42.6 | +0.00 |
| 119 | 60.533 | 1816.0 | carhorn | another | -23 | -29.0 | -43.6 | +0.00 |
| 120 | 61.000 | 1830.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 121 | 61.100 | 1833.0 | rust | it is still in there | -17 | -23.0 | -37.6 | +0.00 |
| 122 | 61.967 | 1859.0 | amb_ending (bed, integrated) | the parade again (shot 21) | -30 | -30.0 | -44.6 | +0.00 |
| 123 | 62.100 | 1863.0 | whoosh_xfade | crossfade into shot 21 | -19 | -25.0 | -39.6 | +0.00 |
| 124 | 62.167 | 1865.0 | herd_end | the herd again | -15 | -21.0 | -35.6 | +0.00 |
| 125 | 62.900 | 1887.0 | cheer | they proved it | -20 | -26.0 | -40.6 | +0.00 |
| 126 | 64.167 | 1925.0 | whoosh_cut | camera cut accent | -20 | -26.0 | -40.6 | +0.00 |
| 127 | 64.233 | 1927.0 | twang | a rusty wire springs out: '!' | -13 | -19.0 | -33.6 | +0.00 |
| 128 | 65.367 | 1961.0 | trumpet_small | one small worried toot | -15 | -21.0 | -35.6 | +0.00 |
