# Batch of 3 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-04)

## Phase 0: this machine
Unchanged since `batches/2026-12-03.md` (Ryzen 5 4500U, 16 GB, integrated GPU, about 0.8 s/frame at 1440x2560).
`REMOTION_TMP=C:/Users/danie/remotion-tmp`, `REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b).

## Phase R
`analytics/reviews/2026-12-04.md`: 9 pipeline shorts public, 0 of 9 mature (franklin, honeymoon, sledge private).
The feed-tested trio has levelled off: bigben 1,181 / whale 1,148 / gimli 916 views, all 61-62 % stayed, average %
viewed 65 / 60 / 45. Pisa, balloon, batch 2 and vasa are still not shown in the Shorts feed. No patterns, so no rule
changes. This batch keeps varying hook type, title style and ending type (and differs from batch 3 on hook and title).

## Phase 1: topics (suggest 6, pick 3)
Scores out of 10: visual / analogy / jokes / kit fit / freshness. Kit fit favours outdoor town and water worlds
(vasa and franklin scored best with the verifier; the big desert and alpine sets of batch 3 scored below 6).

| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Chicago jacks up a hotel with the guests inside ([Wikipedia](https://en.wikipedia.org/wiki/Raising_of_Chicago)) | screw jack (mechanical advantage) | 1860, USA | 9 | 8 | 9 | 9 | 9 | 8.8 | yes |
| Guericke's horses can't pull apart an empty ball ([Physics Today](https://physicstoday.aip.org/backscatter/magdeburg-hemispheres)) | air pressure, vacuum | 1654, Germany | 9 | 9 | 8 | 8 | 8 | 8.4 | yes |
| Scott Russell chases a wave on horseback ([Wikipedia](https://en.wikipedia.org/wiki/John_Scott_Russell)) | solitary wave | 1834, Scotland | 8 | 6 | 8 | 9 | 9 | 8.0 | yes |
| Stevin's sailing wagon races horses on the beach ([Wikipedia](https://en.wikipedia.org/wiki/Simon_Stevin)) | wind on a sail | c. 1600, Netherlands | 8 | 7 | 6 | 9 | 8 | 7.6 | no: speed, date and passenger figures conflict, weak twist |
| Olympic sucks in HMS Hawke ([Wikipedia](https://en.wikipedia.org/wiki/Olympic%E2%80%93Hawke_collision)) | ship suction (Bernoulli) | 1911, England | 9 | 8 | 6 | 8 | 7 | 7.6 | no: the suction cause was disputed at the time; Titanic link |
| Perier carries a barometer up the Puy de Dome ([Wikipedia](https://en.wikipedia.org/wiki/Blaise_Pascal)) | air pressure with height | 1648, France | 7 | 8 | 7 | 5 | 7 | 6.8 | no: same mechanism as Guericke, mountain set |

The three picked differ in era (1654, 1834, 1860), place (Germany, Scotland, USA) and mechanism (vacuum and air
pressure, solitary wave, screw jack), and repeat no topic or mechanism in `shorts/` or `batches/`. All three are
outdoor town or water worlds: a town square, a canal with a towpath, a muddy street and a hotel.

## Phase 2: scripts (approved by score; each in `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| chicago | The Guests Never Noticed | number | statement | callback-twist | 250 | 67.6 s |
| magdeburg | Beaten by Nothing | question | paradox | number-fact | 249 | 67.3 s |
| wave | The Wave That Wouldn't Stop | year-opener | character | absurd-fact | 244 | 65.9 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-04. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | chicago | The Guests Never Noticed | ChicagoShort | short/chicago | done |
| 2 | magdeburg | Beaten by Nothing | MagdeburgShort | short/magdeburg | done |
| 3 | wave | The Wave That Wouldn't Stop | WaveShort | short/wave | done |

## Run log: FULL AUTO, count 3 (2026-12-04; honeymoon and sledge from the previous batch, then this plan)
| short | title | length | words/s | loudness / true peak | verifier overall r1 / r2 | QA | video (private) | branch |
|---|---|---|---|---|---|---|---|---|
| chicago | The Guests Never Noticed | 68.5 s | 3.76 | -15.0 LUFS / -1.4 dBFS | 5.6 / 5.75 | clean; 2 planned card settles flagged, 11 held frames (1 %) | https://youtube.com/shorts/monY92kaOBE | short/chicago |
| magdeburg | Beaten by Nothing | 68.9 s | 3.68 | -15.0 LUFS / -1.4 dBFS | 6.75 / - | clean; 6 planned pose swaps and card pops flagged, 0 held frames, 1 glitch fixed | https://youtube.com/shorts/T4_fyW1dBFg | short/magdeburg |

## Run log: FULL AUTO, count 1 (2026-12-04)
Built magdeburg (row above). wave is still `todo`.

## Run log: FULL AUTO, count 1 (2026-12-05): final summary, every row of this plan is done
| short | title | length | words/s | loudness / true peak | verifier overall r1 / r2 | QA | video (private) | branch |
|---|---|---|---|---|---|---|---|---|
| chicago | The Guests Never Noticed | 68.5 s | 3.76 | -15.0 LUFS / -1.4 dBFS | 5.6 / 5.75 | clean; 2 planned card settles flagged, 11 held frames (1 %) | https://youtube.com/shorts/monY92kaOBE | short/chicago |
| magdeburg | Beaten by Nothing | 68.9 s | 3.68 | -15.0 LUFS / -1.4 dBFS | 6.75 / - | clean; 6 planned pose swaps and card pops flagged, 0 held frames, 1 glitch fixed | https://youtube.com/shorts/T4_fyW1dBFg | short/magdeburg |
| wave | The Wave That Wouldn't Stop | 66.7 s | 3.73 | -15.0 LUFS / -1.4 dBFS | 6.25 / - | clean; 7 planned card animations flagged, 0 held frames, 1 glitch fixed | https://youtube.com/shorts/oKffddgf1ZQ | short/wave |
