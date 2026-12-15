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
| 1 | jumbo | Why 21 Elephants Crossed the Brooklyn Bridge | JumboShort | short/jumbo | v3 | building |
| 2 | jumbocut | 21 Elephants vs the Brooklyn Bridge | JumbocutShort | short/jumbocut | v3-cut | todo |
| 3 | lawnchair | He Flew a Lawn Chair to 16,000 Feet | LawnchairShort | short/lawnchair | v3 | todo |
