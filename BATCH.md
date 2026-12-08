# Batch of 2 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-07)

## Phase 0: this machine
Unchanged since `batches/2026-12-06b.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `REMOTION_TMP=C:/Users/danie/remotion-tmp`,
`REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b). `pipeline.sh preflight` passed.

## Phase R
Done: `analytics/reviews/2026-12-07.md`. 0 of 16 public shorts mature (first day-7 window 2026-12-09), nothing on the
ladder. This batch keeps varying hook type (question, famous-thing-flaw) and title style (pun, character), neither
used in the last batch.

## Phase 1: topics (suggest 5, pick 2)
| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Queensland pitch drop: nine drops, nobody has seen one fall ([UQ](https://smp.uq.edu.au/pitch-drop-experiment)) | viscosity (very slow flow) | 1927, Australia | 8 | 9 | 9 | 8 | 9 | 8.6 | yes |
| Tower Bridge opens under a number 78 bus ([Tower Bridge](https://www.towerbridge.org.uk/stories/bus-jump)) | momentum, projectile motion | 1952, England | 10 | 8 | 8 | 7 | 7 | 8.0 | yes |
| Galvani's frog legs twitch, Volta builds a battery to prove him wrong ([Wikipedia](https://en.wikipedia.org/wiki/Luigi_Galvani)) | current in nerves, battery | 1780s, Italy | 8 | 7 | 8 | 7 | 8 | 7.6 | no: electric current again (monks) |
| Chladni's sand figures win a prize from Napoleon ([Wikipedia](https://en.wikipedia.org/wiki/Ernst_Chladni)) | vibration modes | 1787, Germany | 9 | 7 | 6 | 7 | 8 | 7.4 | no: close to resonance (broughton) |
| Oersted's compass twitches during a lecture ([APS](https://aps.org/apsnews/2008/07/1820-oersted-electromagnetism)) | electromagnetism | 1820, Denmark | 5 | 6 | 6 | 7 | 8 | 6.4 | no: tiny motion, accident story disputed |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| pitch | Slower Than Watching Paint Dry | question | pun | callback-twist | 247 | 66.8 s |
| bus | Albert Didn't Brake | famous-thing-flaw | character | callback-twist | 238 | 64.3 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-07. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | pitch | Slower Than Watching Paint Dry | PitchShort | short/pitch | done |
| 2 | bus | Albert Didn't Brake | BusShort | short/bus | done |

## Run summary (2026-12-07, FULL AUTO, count 2)
| short | duration | words/s | LUFS | true peak | QA | verifier R1 / R2 | YouTube (private) | thumbnail |
|---|---|---|---|---|---|---|---|---|
| pitch | 64.0 s | 3.97 | -15.0 | -1.4 dBFS | clean; 9 pops, all planned | 5.5 / 4.9 | https://youtube.com/shorts/LJ9tK_eZabg | NOT set (frame 1560, `out/pitch/thumbnail.jpg`; Studio kept the auto frame) |
| bus | 65.3 s | 3.75 | -15.0 | -1.4 dBFS | clean; 37 pops, all planned | 5.0 / 5.7 | https://youtube.com/shorts/wyPs5Ev_PIg | set in Studio (frame 1810) |
