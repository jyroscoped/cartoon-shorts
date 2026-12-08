# olympic - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/olympic/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,216,000 samples = 67.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-1.5 dBTP**, LRA 1.4 LU, max momentary -9.9 LUFS, max short-term -13.5 LUFS
- Stems: voice -14.7 LUFS, music -25.4 LUFS, sfx -39.2 LUFS (voice gain +5.98 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.5 dBTP): max gain reduction 6.78 dB, active (>0.1 dB) on 16.21 % of samples, >0.5 dB on 7.57 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.1 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.1 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -1.5 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-2.53 | -14.5 | -25.0 | -39.3 | -24.9 | 10.4 | 10.9 | 2.9 |
| docks (2-3) | 2.53-9.97 | -14.7 | -24.7 | -39.1 | -24.6 | 9.8 | 9.5 | 6.0 |
| solent (4-8) | 9.97-23.40 | -14.6 | -25.1 | -40.3 | -25.0 | 10.4 | 10.9 | 6.1 |
| crunch (9-11) | 23.40-31.70 | -14.2 | -25.2 | -38.9 | -25.0 | 10.8 | 10.8 | 6.2 |
| cards (12-16) | 31.70-45.83 | -14.6 | -26.4 | -40.6 | -26.3 | 11.6 | 11.4 | 7.2 |
| court (17-19) | 45.83-53.63 | -15.2 | -26.2 | -39.7 | -26.2 | 11.0 | 10.6 | 6.5 |
| april (20-22) | 53.63-61.93 | -14.5 | -25.0 | -37.8 | -24.9 | 10.3 | 9.9 | 6.1 |
| end (23) | 61.93-67.00 | -15.0 | -24.4 | -42.8 | -24.4 | 9.4 | 11.4 | 7.4 |

## Music map (original tune, D major, 112 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.5, docks -10.0, solent -10.5, crunch -11.0, explain -12.0, court -11.0, april -10.5, ending -10.0. Applied section gains (dB): hook -11.8, docks -11.7, solent -9.7, crunch -7.7, explain -12.0, court -9.4, april -9.3, ending -12.0.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.05 | 2 | hook: an F pad and walking plucks, the first bar on musicbox, a sour horn bend on 'rude', a roll into the flash |
| 2.58 | 77 | docks: the tune on horn over a light oom-pah, glock on 'Olympic', a stab and cymbal on 'biggest', fife joins as Smith steams out |
| 10.02 | 300 | solent: a drive and bars 5-8 on horn for the two ships, a low Gm stab on 'Hawke'; a creeping climb on 'closer and closer', a stab on 'steered', silence for 'It didn't listen'; an eerie climb as she slides, glock on 'invisible', quicker on 'swung', cut before 'crunch' |
| 23.44 | 703 | crunch: timpani, stab and cymbal on 'crunch', a hit on 'holes'; hopeful plucks on 'luckily', a falling stab on 'unluckily', a low thud on 'blamed', a horn sag on 'sucked' |
| 31.80 | 954 | explain: the tune on vibes over soft pads and a pluck under the cards, glock on 'gap', 'shoots' and 'less', a stab on 'shoved', a low hit on 'pull' |
| 45.88 | 1376 | court: a gavel hit on 'court', a falling stab on 'pay'; a ledger of plucks for the borrowed shaft, glock on 'shaft', a sag on 'delaying'; bars 5-6 on horn for April |
| 53.68 | 1610 | april: the tune softly on horn as the Titanic passes the New York, a hit and cymbal on 'snapped', a quick climb as it swings, silence for 'It missed by about a metre' |
| 62.07 | 1862 | ending: the tune home on horn and fife from 'shown everyone the trick', a stab and cymbal on 'again', a two-note button |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -14.7 LUFS integrated). Column sounds also get the camera-distance low-pass and more airfield reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_harbour (bed, integrated) | Southampton docks: lapping, gulls, a breeze | -31 | -31.0 | -45.7 | +0.00 |
| 2 | 0.000 | 0.0 | engines | the liner's engines, a deep throb | -27 | -33.0 | -47.7 | +0.00 |
| 3 | 0.133 | 4.0 | gull | a gull over the docks | -24 | -30.0 | -44.7 | +0.00 |
| 4 | 0.467 | 14.0 | oar | the rower's oars | -22 | -28.0 | -42.7 | +0.00 |
| 5 | 1.733 | 52.0 | slurp | the boat is pulled sideways: a sucking slide and a slap of water | -17 | -23.0 | -37.7 | +0.00 |
| 6 | 2.533 | 76.0 | flash | white flash out of the hook: whoosh + low boom | -9 | -15.0 | -29.7 | +0.00 |
| 7 | 2.533 | 76.0 | murmur | the quay crowd chattering | -27 | -33.0 | -47.7 | +0.00 |
| 8 | 3.067 | 92.0 | horn | the Olympic's deep horn | -17 | -23.0 | -37.7 | +0.00 |
| 9 | 5.133 | 154.0 | gasp | the crowd looks up and gasps | -19 | -25.0 | -39.7 | +0.00 |
| 10 | 5.133 | 154.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 11 | 5.733 | 172.0 | chime | a sparkle over the funnels | -24 | -30.0 | -44.7 | +0.00 |
| 12 | 7.567 | 227.0 | bell | the ship's bell | -22 | -28.0 | -42.7 | +0.00 |
| 13 | 8.433 | 253.0 | horn | the horn as she casts off | -18 | -24.0 | -38.7 | +0.00 |
| 14 | 8.433 | 253.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 15 | 9.133 | 274.0 | cheer | the crowd cheers her off | -21 | -27.0 | -41.7 | +0.00 |
| 16 | 9.833 | 295.0 | amb_sea (bed, integrated) | the Solent: open water | -30 | -30.0 | -44.7 | +0.00 |
| 17 | 9.967 | 299.0 | engines | engines at sea | -29 | -35.0 | -49.7 | +0.00 |
| 18 | 9.967 | 299.0 | whoosh_xfade | crossfade into shot 4 | -18 | -24.0 | -38.7 | +0.00 |
| 19 | 10.233 | 307.0 | bow_wave | the bow cutting a wave | -22 | -28.0 | -42.7 | +0.00 |
| 20 | 11.667 | 350.0 | horn | the cruiser's sharper whistle | -21 | -27.0 | -41.7 | +0.00 |
| 21 | 12.333 | 370.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 22 | 15.300 | 459.0 | swell | the water squeezing between the hulls | -20 | -26.0 | -40.7 | +0.00 |
| 23 | 15.933 | 478.0 | swell | and closer | -20 | -26.0 | -40.7 | +0.00 |
| 24 | 17.067 | 512.0 | wheel | the wheel spun hard: creaking spokes | -20 | -26.0 | -40.7 | +0.00 |
| 25 | 18.300 | 549.0 | boing | the red cross pops up | -18 | -24.0 | -38.7 | +0.00 |
| 26 | 19.000 | 570.0 | slide | the cruiser sliding sideways | -19 | -25.0 | -39.7 | +0.00 |
| 27 | 20.667 | 620.0 | rope | the invisible rope reels in | -20 | -26.0 | -40.7 | +0.00 |
| 28 | 21.767 | 653.0 | alarm | the alarm bell rings | -19 | -25.0 | -39.7 | +0.00 |
| 29 | 22.400 | 672.0 | gasp | the passengers gasp | -18 | -24.0 | -38.7 | +0.00 |
| 30 | 23.433 | 703.0 | crunch | the ram punches into the hull: a boom, tearing steel, a splash | -10 | -16.0 | -30.7 | +0.00 |
| 31 | 23.667 | 710.0 | debris | plates clanking down | -19 | -25.0 | -39.7 | +0.00 |
| 32 | 24.467 | 734.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 33 | 24.900 | 747.0 | clank | a last plate falls in the water | -20 | -26.0 | -40.7 | +0.00 |
| 34 | 26.967 | 809.0 | swell | the ships settle in the water | -21 | -27.0 | -41.7 | +0.00 |
| 35 | 27.367 | 821.0 | bubbles | bubbles at the waterline | -24 | -30.0 | -44.7 | +0.00 |
| 36 | 28.700 | 861.0 | harrumph | the commander points | -20 | -26.0 | -40.7 | +0.00 |
| 37 | 30.900 | 927.0 | suck | a big sucking slurp | -17 | -23.0 | -37.7 | +0.00 |
| 38 | 31.567 | 947.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 39 | 31.700 | 951.0 | whoosh_xfade | crossfade into shot 12 | -18 | -24.0 | -38.7 | +0.00 |
| 40 | 31.767 | 953.0 | pop | card 12 | -18 | -24.0 | -38.7 | +0.00 |
| 41 | 32.200 | 966.0 | flow | water flowing through the gap, speeding up | -24 | -30.0 | -44.7 | +0.00 |
| 42 | 34.133 | 1024.0 | zoom | the water speeds up | -20 | -26.0 | -40.7 | +0.00 |
| 43 | 34.800 | 1044.0 | whoosh_xfade | crossfade into shot 13 | -18 | -24.0 | -38.7 | +0.00 |
| 44 | 34.867 | 1046.0 | hose | the hose flopping out | -23 | -29.0 | -43.7 | +0.00 |
| 45 | 34.867 | 1046.0 | pop | card 13 | -18 | -24.0 | -38.7 | +0.00 |
| 46 | 35.267 | 1058.0 | spray | a thumb on the hose: the water shoots | -20 | -26.0 | -40.7 | +0.00 |
| 47 | 37.367 | 1121.0 | whoosh_xfade | crossfade into shot 14 | -18 | -24.0 | -38.7 | +0.00 |
| 48 | 37.433 | 1123.0 | pop | card 14 | -18 | -24.0 | -38.7 | +0.00 |
| 49 | 38.033 | 1141.0 | push | the slow side pushes | -20 | -26.0 | -40.7 | +0.00 |
| 50 | 38.367 | 1151.0 | pop | the little arrows | -22 | -28.0 | -42.7 | +0.00 |
| 51 | 39.933 | 1198.0 | whoosh_xfade | crossfade into shot 15 | -18 | -24.0 | -38.7 | +0.00 |
| 52 | 40.000 | 1200.0 | pop | card 15 | -18 | -24.0 | -38.7 | +0.00 |
| 53 | 41.000 | 1230.0 | rush | the water racing between | -19 | -25.0 | -39.7 | +0.00 |
| 54 | 43.167 | 1295.0 | shove | the sea shoves the small ship in | -18 | -24.0 | -38.7 | +0.00 |
| 55 | 44.100 | 1323.0 | whoosh_xfade | crossfade into shot 16 | -18 | -24.0 | -38.7 | +0.00 |
| 56 | 44.167 | 1325.0 | pop | card 16 | -18 | -24.0 | -38.7 | +0.00 |
| 57 | 44.167 | 1325.0 | pop | small pull | -21 | -27.0 | -41.7 | +0.00 |
| 58 | 44.933 | 1348.0 | boom | big pull | -18 | -24.0 | -38.7 | +0.00 |
| 59 | 45.700 | 1371.0 | amb_court (bed, integrated) | the courtroom: a quiet room, a clock | -34 | -34.0 | -48.7 | +0.00 |
| 60 | 45.833 | 1375.0 | whoosh_xfade | crossfade into shot 17 | -18 | -24.0 | -38.7 | +0.00 |
| 61 | 46.100 | 1383.0 | gavel | the gavel | -16 | -22.0 | -36.7 | +0.00 |
| 62 | 47.933 | 1438.0 | gavel | the gavel again | -15 | -21.0 | -35.7 | +0.00 |
| 63 | 48.067 | 1442.0 | coins | the money bag lands | -19 | -25.0 | -39.7 | +0.00 |
| 64 | 48.300 | 1449.0 | amb_yard (bed, integrated) | the shipyard: machinery and clanks | -31 | -31.0 | -45.7 | +0.00 |
| 65 | 48.433 | 1453.0 | whoosh_xfade | crossfade into shot 18 | -18 | -24.0 | -38.7 | +0.00 |
| 66 | 49.167 | 1475.0 | crane | the crane winching | -22 | -28.0 | -42.7 | +0.00 |
| 67 | 51.033 | 1531.0 | clank | the shaft set down | -19 | -25.0 | -39.7 | +0.00 |
| 68 | 51.767 | 1553.0 | amb_card (bed, integrated) | the explainer cards | -37 | -37.0 | -51.7 | +0.00 |
| 69 | 51.900 | 1557.0 | whoosh_xfade | crossfade into shot 19 | -18 | -24.0 | -38.7 | +0.00 |
| 70 | 51.967 | 1559.0 | pop | card 19 | -18 | -24.0 | -38.7 | +0.00 |
| 71 | 52.233 | 1567.0 | page | a calendar page torn off | -21 | -27.0 | -41.7 | +0.00 |
| 72 | 52.567 | 1577.0 | page | a calendar page torn off | -21 | -27.0 | -41.7 | +0.00 |
| 73 | 52.900 | 1587.0 | page | a calendar page torn off | -21 | -27.0 | -41.7 | +0.00 |
| 74 | 53.500 | 1605.0 | amb_harbour (bed, integrated) | Southampton docks: lapping, gulls, a breeze | -31 | -31.0 | -45.7 | +0.00 |
| 75 | 53.633 | 1609.0 | whoosh_xfade | crossfade into shot 20 | -18 | -24.0 | -38.7 | +0.00 |
| 76 | 53.733 | 1612.0 | gull | a gull | -25 | -31.0 | -45.7 | +0.00 |
| 77 | 54.167 | 1625.0 | horn | the Titanic's horn | -18 | -24.0 | -38.7 | +0.00 |
| 78 | 54.867 | 1646.0 | cheer | the crowd waves her off | -21 | -27.0 | -41.7 | +0.00 |
| 79 | 56.333 | 1690.0 | creak | the mooring ropes straining | -23 | -29.0 | -43.7 | +0.00 |
| 80 | 58.633 | 1759.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 81 | 59.067 | 1772.0 | snap | the ropes snap: whip cracks | -12 | -18.0 | -32.7 | +0.00 |
| 82 | 59.267 | 1778.0 | snap | another rope goes | -15 | -21.0 | -35.7 | +0.00 |
| 83 | 59.533 | 1786.0 | whoosh_cut | camera cut accent | -18 | -24.0 | -38.7 | +0.00 |
| 84 | 59.600 | 1788.0 | gasp | the quay gasps | -18 | -24.0 | -38.7 | +0.00 |
| 85 | 59.967 | 1799.0 | swell | the stern swinging through the water | -19 | -25.0 | -39.7 | +0.00 |
| 86 | 60.700 | 1821.0 | whoosh | the hull slides past | -18 | -24.0 | -38.7 | +0.00 |
| 87 | 61.400 | 1842.0 | phew | a relieved whistle | -22 | -28.0 | -42.7 | +0.00 |
| 88 | 61.800 | 1854.0 | amb_golden (bed, integrated) | the docks at golden hour | -33 | -33.0 | -47.7 | +0.00 |
| 89 | 61.933 | 1858.0 | engines | the liner's engines | -28 | -34.0 | -48.7 | +0.00 |
| 90 | 61.933 | 1858.0 | whoosh_xfade | crossfade into shot 23 | -18 | -24.0 | -38.7 | +0.00 |
| 91 | 62.200 | 1866.0 | gull | a gull | -25 | -31.0 | -45.7 | +0.00 |
| 92 | 65.000 | 1950.0 | bonk | the boat bonks the hull | -16 | -22.0 | -36.7 | +0.00 |
