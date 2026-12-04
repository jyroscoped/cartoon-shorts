# Batch of 3 shorts (BATCH PLAN, MODE two-stops, 2026-12-03)

## Phase 0: this machine
Unchanged since `batches/2026-12-01.md` (Ryzen 5 4500U, 16 GB, integrated GPU, about 0.8 s/frame at 1440x2560).
`REMOTION_TMP=C:/Users/danie/remotion-tmp`, `REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b).

## Phase R
`analytics/reviews/2026-12-03b.md`: all 8 pipeline shorts are public, 0 of 8 mature. bigben 1,236 views, gimli 675,
whale 200 (all about 60 % stayed); balloon, pisa and batch 2 barely shown yet. No patterns, so no rule changes. This
batch keeps varying hook type, title style and ending type.

## Phase 1: topics (suggest 6, pick 3)
Scores out of 10: visual / analogy / jokes / kit fit / freshness.

| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Franklin calms a pond with a teaspoon of oil ([Founders Online](https://founders.archives.gov/documents/Franklin/01-20-02-0250)) | surface film, wind grip | 1770s, England | 8 | 8 | 8 | 9 | 8 | 8.2 | yes |
| Joule takes a thermometer on honeymoon to the waterfalls ([APS](https://www.aps.org/apsnews/2015/06/joule-mechanical-equivalent-heat)) | motion into heat | 1847, Alps (France) | 8 | 8 | 9 | 8 | 8 | 8.2 | yes |
| Egyptian water-pourer on the sledge was not a priest ([Univ. of Amsterdam](https://iop.uva.nl/content/news/2014/00/prl-egyptian-pyramids.html)) | sliding friction on wet sand | c. 1900 BC, Egypt | 9 | 9 | 7 | 7 | 8 | 8.0 | yes |
| Eratosthenes measures the Earth with a shadow ([Wikipedia](https://en.wikipedia.org/wiki/Eratosthenes)) | sun angles, geometry | c. 240 BC, Egypt | 9 | 8 | 6 | 7 | 6 | 7.2 | no: Egypt again, well known, accuracy disputed |
| Huygens' two clocks fall in step ([Wikipedia](https://en.wikipedia.org/wiki/Christiaan_Huygens)) | coupled oscillation | 1665, Netherlands | 7 | 7 | 7 | 6 | 8 | 7.0 | no: too close to the bridge (resonance) |
| Mpemba's ice cream freezes faster hot ([Wikipedia](https://en.wikipedia.org/wiki/Mpemba_effect)) | freezing of hot water | 1963, Tanzania | 7 | 5 | 8 | 6 | 8 | 6.8 | no: the physics is still disputed, no clean analogy |

The three picked differ in era (c. 1900 BC, 1770s, 1847), place (Egypt, England, the Alps) and mechanism (wet-sand
friction, surface film, mechanical heat), and repeat no topic or mechanism in `shorts/` or `batches/`.

## Phase 2: scripts (approved; each in `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| franklin | Can Oil Stop a Storm? | surprising-claim | question | number-fact | 252 | 68.1 s |
| honeymoon | A Thermometer for Two | year-opener | pun | absurd-fact | 245 | 66.2 s |
| sledge | The Water Boy Was Right | famous-thing-flaw | character | callback-twist | 251 | 67.8 s |

Status: approved by the user on 2026-12-03 (two-stops). Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | franklin | Can Oil Stop a Storm? | FranklinShort | short/franklin | done |
| 2 | honeymoon | A Thermometer for Two | HoneymoonShort | short/honeymoon | done |
| 3 | sledge | The Water Boy Was Right | SledgeShort | short/sledge | done |

## Run log: FULL AUTO, count 1 (2026-12-03)
| short | title | length | words/s | loudness / true peak | verifier overall r1 / r2 | QA | video (private) | branch |
|---|---|---|---|---|---|---|---|---|
| franklin | Can Oil Stop a Storm? | 68.0 s | 3.77 | -15.0 LUFS / -1.3 dBFS | 6.7 / 7.8 | clean; 10 planned card pop-ins flagged | https://youtube.com/shorts/KJFAjJ4aZps | short/franklin |


## Run log: FULL AUTO, count 3 (2026-12-04)
| short | title | length | words/s | loudness / true peak | verifier overall r1 / r2 | QA | video (private) | branch |
|---|---|---|---|---|---|---|---|---|
| honeymoon | A Thermometer for Two | 65.0 s | 3.88 | -15.0 LUFS / -1.4 dBFS | 5.0 / 5.9 | clean; 6 planned card pop-ins flagged | https://youtube.com/shorts/TQygnyUDNxA | short/honeymoon |
| sledge | The Water Boy Was Right | 66.5 s | 3.89 | -15.0 LUFS / -1.4 dBFS | 5.3 / 5.7 | clean; 3 planned pops (pose swap, 2 card settles) | https://youtube.com/shorts/HhZsETnszdY | short/sledge |

Batch complete. honeymoon and sledge finished below the verifier's 6 mark after round 2 (open fixes in each RESULT.md).
