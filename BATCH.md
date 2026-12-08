# Batch of 2 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-07b)

## Phase 0: this machine
Unchanged since `batches/2026-12-07.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `REMOTION_TMP=C:/Users/danie/remotion-tmp`,
`REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b). `pipeline.sh preflight` passed (YouTube token 4.9 days old).

## Phase R
Not re-run: `analytics/reviews/2026-12-07.md` was written a few hours earlier the same day, 0 of 16 public shorts are
mature (first day-7 window 2026-12-09), nothing on the ladder. This batch varies hook type (number, year-opener) and
title style (statement, question) against the last batch (question, famous-thing-flaw; pun, character).

## Phase 1: topics (suggest 5, pick 2)
| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Concorde grows up to 30 cm in flight; flight engineers wedge their caps in the gap ([Wikipedia](https://en.wikipedia.org/wiki/Concorde)) | thermal expansion | 1976-2003, UK/France | 9 | 9 | 9 | 7 | 9 | 8.6 | yes |
| Flettner's rotor ship Buckau crosses the Atlantic on spinning towers ([Wikipedia](https://en.wikipedia.org/wiki/Rotor_ship), [DLR](https://www.dlr.de/en/media/publications/magazines/all-digital-magazines/dlrmagazine-177/a-voyage-of-rotating-cylinders)) | Magnus effect | 1924-26, Germany/Atlantic | 9 | 8 | 8 | 8 | 9 | 8.4 | yes |
| Newton buys a prism at Stourbridge Fair and splits sunlight ([Wikipedia](https://en.wikipedia.org/wiki/Opticks)) | refraction, dispersion | 1666, England | 8 | 7 | 7 | 7 | 8 | 7.4 | no: lower score |
| Tyndall makes a blue sky in a glass tube ([Wikipedia](https://en.wikipedia.org/wiki/Tyndall_effect)) | light scattering | 1869, England | 7 | 8 | 6 | 6 | 9 | 7.2 | no: lab-only, few jokes |
| Eiffel Tower grows in summer ([Tour Eiffel](https://www.toureiffel.paris/en/news/history-and-culture/why-does-eiffel-tower-change-size)) | thermal expansion | 1889, France | 8 | 9 | 6 | 7 | 8 | 7.6 | no: the 15 cm figure is disputed (official: a few mm), no lead person, same physics as concorde |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| concorde | Concorde Ate Their Hats | number | statement | callback-twist | 239 | 64.6 s |
| rotor | Can a Chimney Sail a Ship? | year-opener | question | callback-twist | 248 | 67.0 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-07. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | concorde | Concorde Ate Their Hats | ConcordeShort | short/concorde | done |
| 2 | rotor | Can a Chimney Sail a Ship? | RotorShort | short/rotor | building |
