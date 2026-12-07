# Batch of 3 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-06, second run)

## Phase 0: this machine
Unchanged since `batches/2026-12-06.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `REMOTION_TMP=C:/Users/danie/remotion-tmp`,
`REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b). `pipeline.sh preflight` passed.

## Phase R
Skipped: Claude in Chrome disconnected (`tabs_context_mcp` failed), Studio not read (noted in
`analytics/reviews/2026-12-06.md`). Last data (2026-12-05): 0 of 13 public shorts mature, no patterns. This batch varies
hook type (surprising-claim, number, year-opener) and title style (statement, paradox, question).

## Phase 1: topics (suggest 6, pick 3)
| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Nollet shocks 180 guards and 200 monks with a Leyden jar ([Wikipedia](https://en.wikipedia.org/wiki/Jean-Antoine_Nollet)) | stored charge (capacitor), fast current | 1746, France | 9 | 8 | 9 | 8 | 9 | 8.6 | yes |
| Buys Ballot's trumpeters on a train prove the Doppler effect ([Physics Today](https://physicstoday.aip.org/features/the-fall-and-rise-of-the-doppler-effect)) | Doppler shift of sound | 1845, Netherlands | 9 | 9 | 8 | 8 | 9 | 8.6 | yes |
| Cockerell's cat-food-tin hovercraft ([Wikipedia](https://en.wikipedia.org/wiki/Christopher_Cockerell)) | air cushion, pressure over area | 1955, England | 9 | 8 | 8 | 8 | 9 | 8.4 | yes |
| Foucault's pendulum turns in the Pantheon ([Wikipedia](https://en.wikipedia.org/wiki/Foucault_pendulum)) | Earth's rotation | 1851, France | 8 | 6 | 6 | 8 | 8 | 7.2 | no: weak jokes, second France |
| Cavendish weighs the Earth from outside his shed ([Wikipedia](https://en.wikipedia.org/wiki/Cavendish_experiment)) | gravity (torsion balance) | 1798, England | 6 | 7 | 7 | 7 | 9 | 7.2 | no: tiny visible motion |
| Fizeau's spinning cogwheel times light ([Wikipedia](https://en.wikipedia.org/wiki/Fizeau%E2%80%93Foucault_apparatus)) | speed of light | 1849, France | 7 | 6 | 5 | 7 | 9 | 6.8 | no: hard analogy |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| monks | Two Hundred Monks Jumped at Once | surprising-claim | statement | callback-twist | 253 | 68.4 s |
| trumpets | Out of Tune on Purpose | number | paradox | callback-twist | 252 | 68.1 s |
| hovercraft | Is It a Boat or a Plane? | year-opener | question | callback-twist | 252 | 68.1 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-06. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | monks | Two Hundred Monks Jumped at Once | MonksShort | short/monks | done |
| 2 | trumpets | Out of Tune on Purpose | TrumpetsShort | short/trumpets | done |
| 3 | hovercraft | Is It a Boat or a Plane? | HovercraftShort | short/hovercraft | done |

## Batch summary (FULL AUTO, 2026-12-07)
| # | short | duration | w/s | LUFS | true peak | QA | verifier r1 / r2 (mean) | YouTube (private) | thumbnail |
|---|---|---|---|---|---|---|---|---|---|
| 1 | monks | 65.50 s | 3.93 | -15.0 | -1.5 dBTP | clean, POPS planned | 5.6 / 5.4 | GaxxDBau6Hc | NOT set: frame 1655 |
| 2 | trumpets | 68.03 s | 3.76 | -15.0 | -1.5 dBTP | clean, POPS planned | 5.0 / 5.4 | SipytSKuUWw | NOT set: frame 484 |
| 3 | hovercraft | 64.00 s | 4.00 | -15.0 | -1.5 dBTP | clean, POPS planned | 4.1 / 4.7 | VfJmxjlJmUQ | NOT set: frame 540 |

Thumbnails: set each in YouTube Studio: Content > Shorts > the short > Thumbnail > Upload file, using `out/<name>/thumbnail.jpg`.
