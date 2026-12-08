# Batch of 3 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-08)

## Phase 0: this machine
Unchanged since `batches/2026-12-07b.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `REMOTION_TMP=C:/Users/danie/remotion-tmp`,
`REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b). `pipeline.sh preflight` passed (YouTube token 5.4 days old).

## Phase R
Not re-run: the last review (`analytics/reviews/2026-12-07.md`) found 0 of 16 public shorts mature, and the first
day-7 window opens 2026-12-09, so a review today could add no evidence; nothing on the ladder. This batch varies hook
type (famous-thing-flaw, question, surprising-claim) and title style (pun, paradox, character) against the last batch
(number, year-opener; statement, question).

## Phase 1: topics (suggest 6, pick 3)
| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Olympic's suction pulls HMS Hawke into her side; seven months later Titanic nearly hits the New York the same way ([Wikipedia](https://en.wikipedia.org/wiki/Olympic%E2%80%93Hawke_collision)) | ship suction (Bernoulli) | 1911, England | 9 | 9 | 8 | 8 | 9 | 8.6 | yes |
| Foucault's pendulum in the Pantheon: "You are invited to see the Earth turn" ([APS](https://aps.org/apsnews/2007/02/foucault-earth-rotates)) | Earth's rotation, inertia of a swing | 1851, France | 8 | 9 | 7 | 7 | 9 | 8.0 | yes |
| Eratosthenes measures the Earth with a stick's shadow, and gets called "Beta" ([APS](https://www.aps.org/apsnews/2006/06/eratosthenes-measures-earth)) | parallel sun rays on a curved Earth | c. 240 BC, Egypt | 8 | 9 | 7 | 7 | 8 | 7.8 | yes |
| Stevin's sailing wagon races horses on the beach ([Wikipedia](https://en.wikipedia.org/wiki/Simon_Stevin)) | wind force on a sail | 1600, Netherlands | 8 | 7 | 8 | 7 | 8 | 7.6 | no: lower score |
| Chladni's sand figures win a prize from Napoleon ([Wikipedia](https://en.wikipedia.org/wiki/Ernst_Chladni)) | vibration modes | 1809, France | 8 | 6 | 7 | 6 | 9 | 7.2 | no: lower score, France twice |
| Archimedes and the gold crown ([NYU](https://math.nyu.edu/Archimedes/Crown/CrownIntro.html)) | displacement, density | c. 250 BC, Sicily | 8 | 8 | 7 | 7 | 5 | 7.0 | no: close to balloon's buoyancy, ancient twice |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| olympic | A Liner That Really Sucked | famous-thing-flaw | pun | callback-twist | 251 | 67.8 s |
| pendulum | The Pendulum That Never Turned | question | paradox | callback-twist | 251 | 67.8 s |
| shadow | The Librarian Who Measured the World | surprising-claim | character | absurd-fact | 253 | 68.4 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-08. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | olympic | A Liner That Really Sucked | OlympicShort | short/olympic | done |
| 2 | pendulum | The Pendulum That Never Turned | PendulumShort | short/pendulum | done |
| 3 | shadow | The Librarian Who Measured the World | ShadowShort | short/shadow | done |

## Run summary (FULL AUTO, 2026-12-08)
| Short | Title | Length | Words/s | Loudness / true peak | Verifier overall (R1 / R2) | QA | Video | Branch |
|---|---|---|---|---|---|---|---|---|
| olympic | A Liner That Really Sucked | 67.0 s | 3.83 | -15.0 LUFS / -1.1 dBFS | 4.9 / 5.1 | pass; 8 pops, all planned | https://youtube.com/shorts/XHNjy6Au_s4 (private) | short/olympic |
| pendulum | The Pendulum That Never Turned | 68.0 s | 3.77 | -15.0 LUFS / -1.4 dBFS | 4.4 / 4.9 | pass; 6 pops, all planned (a museum flicker fixed) | https://youtube.com/shorts/p70sveXUeMw (private) | short/pendulum |
| shadow | The Librarian Who Measured the World | 64.8 s | 4.00 | -15.0 LUFS / -1.4 dBFS | 5.0 / 5.5 | pass; 12 pops, all planned (two early card switches fixed) | https://youtube.com/shorts/eAH1kmDJ_5k (private) | short/shadow |

All three are private, with a chosen thumbnail set in Studio and checked after a reload. None reached the verifier's 6 overall in two rounds. The weakest area every time was golden-hour colour (2-5), then flat day lighting and depth. That gap is in the shared engine (no bloom/AO, a pale golden grade), not in a single short.
