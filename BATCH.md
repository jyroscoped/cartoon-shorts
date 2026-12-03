# Batch of 3 shorts (BATCH PLAN, MODE two-stops, 2026-12-02)

## Phase 0: this machine
Unchanged since `batches/2026-12-01.md` (Ryzen 5 4500U, 16 GB, integrated GPU, about 0.8 s/frame at 1440x2560).
`REMOTION_TMP=C:/Users/danie/remotion-tmp`, `REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b).

## Phase R
`analytics/reviews/2026-12-03.md`: 0 of 5 shorts mature (published 2026-12-02 21:38-21:45 PST). No patterns, so no
rule changes. This batch varies hook type, title style and ending type (see the review note).

## Phase 1: topics (suggest 6, pick 3)
Scores out of 10: visual / analogy / jokes / kit fit / freshness.

| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Zhang Heng's dragon seismoscope feels a quake nobody felt ([Wikipedia](https://en.wikipedia.org/wiki/Zhang_Heng)) | inertia (pendulum) | 132, China | 9 | 9 | 7 | 7 | 9 | 8.2 | yes |
| Carrington Event: telegraphs run on the aurora ([Wikipedia](https://en.wikipedia.org/wiki/Carrington_Event)) | induced current | 1859, England/USA | 9 | 7 | 8 | 8 | 8 | 8.0 | yes |
| Percy Spencer's melted candy bar -> microwave oven ([APS](https://www.aps.org/apsnews/2015/10/first-patent-for-microwave)) | dielectric heating | 1945, USA | 9 | 8 | 9 | 6 | 7 | 7.8 | yes: best jokes of the 7.8s |
| Shinkansen nose copied from a kingfisher ([Trellis](https://trellis.net/article/how-one-engineers-birdwatching-made-japans-bullet-train-better)) | tunnel pressure wave | 1990s, Japan | 9 | 9 | 6 | 7 | 8 | 7.8 | no: savings figures conflict (10/13/15 %), fewer jokes |
| Archimedes and the gold crown ([NYU](https://math.nyu.edu/Archimedes/Crown/CrownIntro.html)) | displacement, density | c. 250 BC, Sicily | 8 | 9 | 8 | 8 | 4 | 7.4 | no: very well known, and possibly a legend |
| Velcro from burrs on a dog ([WIPO](https://www.wipo.int/web/ip-advantage/w/stories/the-velcro-ip-story)) | hook friction | 1941, Switzerland | 7 | 8 | 6 | 8 | 6 | 7.0 | no: dates conflict (1941/1948), weak escalation |

The three picked differ in era (132, 1859, 1945), place (China, England/USA, USA) and mechanism (inertia, induction,
microwave heating), and repeat none of bridge, vasa, balloon, bigben, whale, pisa or gimli.

## Phase 2: scripts (approved; each in `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| dragons | The Dragon That Felt It First | question | character | absurd-fact | 253 | 68.4 s |
| aurora | Powered by the Sky | surprising-claim | statement | number-fact | 253 | 68.4 s |
| microwave | A Pocketful of Radar | number | pun | callback-twist | 254 | 68.6 s |

Status: approved by the user on 2026-12-02 (two-stops). Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | dragons | The Dragon That Felt It First | DragonsShort | short/dragons | done |
| 2 | aurora | Powered by the Sky | AuroraShort | short/aurora | done |
| 3 | microwave | A Pocketful of Radar | MicrowaveShort | short/microwave | done |

## Summary (FULL AUTO run, 2026-12-03)
| short | title | length | words/s | loudness / true peak | verifier overall R1 -> R2 | QA | video (private) | branch |
|---|---|---|---|---|---|---|---|---|
| dragons | The Dragon That Felt It First | 66.0 s | 3.92 | -15.0 LUFS / -1.4 dBTP | 5.3 -> 5.5 | clean: 0 black, 0 unplanned white, 0 frozen, 18 pops all planned | https://youtube.com/shorts/VqzqJMdqi1Y | short/dragons |
| aurora | Powered by the Sky | 68.0 s | 3.74 | -15.0 LUFS / -1.4 dBTP | 5.1 -> 6.1 | clean: 0 black, 0 unplanned white, 0 frozen, 27 pops all planned | https://youtube.com/shorts/5tATDdEpYe4 | short/aurora |
| microwave | A Pocketful of Radar | 64.0 s | 3.97 | -15.0 LUFS / -1.4 dBTP | 5.7 -> 5.9 | clean: 0 black, 0 unplanned white, 0 frozen, 28 pops all planned | https://youtube.com/shorts/Tyi1ITtuRM4 | short/microwave |

Verifier overall = mean of the area scores per round (see each `shorts/<name>/RESULT.md`). Weakest area in all three: lighting (5).

