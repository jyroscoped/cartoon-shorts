# Batch of 2 shorts + 1 cut (BATCH PLAN, FULL AUTO, MODE auto, TEST-MODE, 2026-12-15b)
Variant: v3 (TEST-MODE)

## Phase 0: this machine
Unchanged since `batches/2026-12-15.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed with one
warning (no git identity: commits use `-c user.name=Claude`).

Uploads at the start of the run: `pending` was NOT run. Eleven finished shorts are waiting on YouTube's upload limit and
two scheduled tasks already retry them (2026-12-16 00:08 and 01:30 PT); two upload runs at once made duplicates before.

## COUNT
Asked 2. TEST-MODE cap: 6 minus uploaded shorts still waiting, floor 2 -> COUNT stays 2. The first script also gets a
short cut (test-mode section 7), so 3 builds.

## Phase R
Used `analytics/reviews/2026-12-15b.md`, read in Studio less than an hour before this plan; Studio was not read again.
Nothing confirmed on the ladder; no change made. v3 tests pattern 1 (open on a doer).

## Phase 1: topics (suggest 5, TEST-MODE v3 scoring: Rank = Appeal + Action + Vis + Ana + Kit)
| Topic | Hook test (<= 16 words) | Physics | Era, place | App | Act | Vis | Ana | Kit | Rank | Picked |
|---|---|---|---|---|---|---|---|---|---|---|
| Barnum marches 21 elephants over the Brooklyn Bridge ([History.com](https://www.history.com/articles/brooklyn-bridge-elephant-procession-p-t-barnum-jumbo-1884), [Wikipedia](https://en.wikipedia.org/wiki/Brooklyn_Bridge)) | "Twenty-one elephants once marched across the Brooklyn Bridge to prove it wouldn't fall down." (14) pass | load shared by thousands of wires | 1884, New York | 9 | 10 | 9 | 9 | 7 | 44 | yes (+ cut) |
| Larry Walters flies a lawn chair under 42 weather balloons ([Smithsonian](https://airandspace.si.edu/collection-objects/chair-lawn-larry-walters/nasm_A20181388000), [Wikipedia](https://en.wikipedia.org/wiki/Lawnchair_Larry_flight)) | "This truck driver flew a lawn chair three miles into the sky." (12) pass | buoyancy | 1982, Los Angeles | 8 | 10 | 10 | 8 | 8 | 44 | yes |
| John Paul Stapp rides a rocket sled and stops in 1.4 s ([Wikipedia](https://en.wikipedia.org/wiki/John_Stapp)) | "A doctor strapped himself to a rocket to see if stopping would kill him." (14) pass | deceleration | 1954, New Mexico | 7 | 10 | 8 | 8 | 7 | 40 | no: lower rank |
| Otis has the rope of his own elevator cut ([ASME](https://www.asme.org/topics-resources/content/elisha-graves-otis)) | "Elisha Otis stood on an elevator and had the rope cut." (11) pass | spring and ratchet brake | 1854, New York | 8 | 9 | 8 | 7 | 8 | 40 | no: lower rank |
| Annie Edson Taylor goes over Niagara Falls in a barrel at 63 ([Wikipedia](https://en.wikipedia.org/wiki/Annie_Edson_Taylor)) | "A 63-year-old teacher went over Niagara Falls in a barrel." (11) pass | cushioning | 1901, Niagara Falls | 9 | 10 | 8 | 5 | 6 | 38 | no: weak analogy |

Same mechanism as an older short: lawnchair (buoyancy, balloon). v3 allows it: the story is new.

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Payoff at (words) |
|---|---|---|---|---|---|---|
| jumbo | Why 21 Elephants Crossed the Brooklyn Bridge | surprising-claim | question | callback-twist | 255 | 50 % (line 11) |
| jumbocut | 21 Elephants vs the Brooklyn Bridge | surprising-claim | statement | callback-twist | 148 | 49 % (line 7) |
| lawnchair | He Flew a Lawn Chair to 16,000 Feet | surprising-claim | statement | absurd-fact | 251 | 57 % (line 13) |

No "Luckily / Unluckily" or "You see," in any script. Openings differ ("Twenty-one elephants once marched" vs "This truck
driver flew"); endings differ (callback-twist vs absurd-fact).

Status: approved by score (FULL AUTO, auto mode) on 2026-12-15. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | variant | status |
|---|---|---|---|---|---|---|
| 1 | jumbo | Why 21 Elephants Crossed the Brooklyn Bridge | JumboShort | short/jumbo | v3 | done (not uploaded: upload limit) |
| 2 | jumbocut | 21 Elephants vs the Brooklyn Bridge | JumbocutShort | short/jumbocut | v3-cut | done (not uploaded: upload limit) |
| 3 | lawnchair | He Flew a Lawn Chair to 16,000 Feet | LawnchairShort | short/lawnchair | v3 | done (not uploaded: upload limit) |

## Publish queue
Corrected 2026-12-16: the first five are scheduled in Studio by the user at these times (set 2026-12-15); never move them.
The rest use 10:00 and 18:00 PT from 2026-12-21, so nothing is under 8 h apart or over 2 a day. jumbo (highest verifier
mean, 7.8) takes the next free Thursday slot. The rest stays private until the user publishes it by hand. If a short is not
uploaded by its slot, skip it.
| slot (PT) | name | title | variant | status |
|---|---|---|---|---|
| 2026-12-17 14:00 | niagaracut | Niagara Falls Was Switched Off Once | v2-cut | scheduled in Studio |
| 2026-12-18 08:00 | leviathan | The Ship That Refused to Launch | v1 | scheduled in Studio |
| 2026-12-18 16:00 | walkie | The London Skyscraper That Melted a Car | v2 | scheduled in Studio |
| 2026-12-19 15:00 | flop | He Jumped Backwards and Won | v1 | scheduled in Studio |
| 2026-12-20 12:00 | niagara | The Day the Army Switched Off Niagara Falls | v2 | scheduled in Studio |
| 2026-12-21 10:00 | tinfoil | Mary Had a Little Machine | v1 | waiting |
| 2026-12-21 18:00 | xray | X Still Means Unknown | v1 | waiting |
| 2026-12-22 10:00 | longitude | A Carpenter Beat the Astronomers | v1 | waiting |
| 2026-12-22 18:00 | mach | The Broom That Broke the Sound Barrier | v1 | waiting |
| 2026-12-23 10:00 | hatch | Saved by Letting the Sea In | v1 | waiting |
| 2026-12-23 18:00 | rubber | Goodyear's Bad Years | v1 | waiting |
| 2026-12-24 10:00 | jumbo | Why 21 Elephants Crossed the Brooklyn Bridge | v3 | waiting (not uploaded: upload limit) |
| 2026-12-24 18:00 | condenser | The Repairman Who Took a Walk | v1 | waiting |
| 2026-12-25 10:00 | stethoscope | Why Do Doctors Wear a Tube? | v1 | waiting |
| 2026-12-25 18:00 | goddard | The Apology That Took 49 Years | v1 | waiting |
| 2026-12-26 10:00 | eddystone | The Lighthouse That Outlived Its Rock | v1 | waiting |
| 2026-12-26 18:00 | benz | Mom Took the Car | v1 | waiting (not uploaded: upload limit) |
| 2026-12-27 10:00 | jumbocut | 21 Elephants vs the Brooklyn Bridge | v3-cut | waiting (not uploaded: upload limit) |
| 2026-12-27 18:00 | lawnchair | He Flew a Lawn Chair to 16,000 Feet | v3 | waiting (not uploaded: upload limit) |

Next 6 slots. Publish exactly one short per slot:
- 2026-12-17 14:00 niagaracut (already scheduled in Studio)
- 2026-12-18 08:00 leviathan (already scheduled in Studio)
- 2026-12-18 16:00 walkie (already scheduled in Studio)
- 2026-12-19 15:00 flop (already scheduled in Studio)
- 2026-12-20 12:00 niagara (already scheduled in Studio)
- 2026-12-21 10:00 tinfoil (publish by hand)

## Summary of the run (finished 2026-12-16)
| short | title | length | words/s | loudness / true peak (QA) | verifier | QA | thumbnail frame | link | branch |
|---|---|---|---|---|---|---|---|---|---|
| jumbo | Why 21 Elephants Crossed the Brooklyn Bridge | 66.4 s | 3.90 | -15.0 LUFS / -1.4 dBFS | r1 7.8, hook pass | clean | 800 | not uploaded | short/jumbo |
| jumbocut | 21 Elephants vs the Brooklyn Bridge | 41.7 s | 3.63 | -15.0 LUFS / -1.4 dBFS | r1 7.8, hook pass | clean, 1 planned pop | 1190 | not uploaded | short/jumbocut |
| lawnchair | He Flew a Lawn Chair to 16,000 Feet | 69.7 s | 3.65 | -15.0 LUFS / -1.3 dBFS | r1 7.2, hook fail, then pass after fixes | clean, 2 planned pops | 56 | not uploaded | short/lawnchair |

Uploads still open: YouTube refused with `uploadLimitExceeded` on 2026-12-16 about 17:48 PT. Not before 2026-12-17 17:48 PT,
one at a time, oldest first: benz, jumbo, jumbocut, lawnchair. Each then needs its thumbnail in Studio and its records.
