# Batch of 2 shorts + 1 cut (BATCH PLAN, FULL AUTO, MODE auto, TEST-MODE, 2026-12-10)
Variant: v2 (TEST-MODE)

## Phase 0: this machine
Unchanged since `batches/2026-12-09.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed with
one warning: the YouTube token has expired, so uploads wait until the user runs
`python scripts/youtube_upload.py auth --no-browser` (a later `pending` run catches them up).

## COUNT
Asked 2. TEST-MODE cap: 6 minus uploaded shorts still waiting = 6 - 12 (all 12 private shorts are now scheduled by the
user in Studio, Dec 10-16) -> floor 2. COUNT stays 2; the first script also gets a short cut (test-mode section 7),
so 3 builds.

## Phase R
Run: `analytics/reviews/2026-12-10.md`. First mature shorts (9 of 22 public), but only bigben / whale / gimli have
stayed % (62.0 / 60.0 / 63.0); the six others were never shown in the feed. Nothing on the ladder; no change made.

## Phase 1: topics (suggest 5, TEST-MODE scoring: Rank = Appeal x 2 + Vis + Ana + Kit)
| Topic | 10-word hook | Physics | Era, place | App | Vis | Ana | Kit | Rank | Picked |
|---|---|---|---|---|---|---|---|---|---|
| The US Army dams off the American Falls to see if it is crumbling, then leaves the fallen rocks because they hold it up ([History.com](https://www.history.com/articles/niagara-falls-dewatering-1969), [CBC](https://www.cbc.ca/archives/when-the-u-s-turned-off-their-part-of-niagara-falls-1.5153072)) | "The US Army once switched off Niagara Falls." (8) | flow diversion (cofferdam), rock erosion and support | 1969, USA | 9 | 9 | 8 | 7 | 42 | yes (+ cut) |
| London's "Walkie-Talkie" tower focuses sunlight and melts a parked Jaguar ([New Atlas](https://newatlas.com/walkie-talkie-skyscraper-melts-jaguar/28917/), [Popular Science](https://www.popsci.com/science/article/2013-09/why-do-skyscrapers-melt-things/)) | "A London skyscraper melted a parked Jaguar." (7) | concave mirror, focused sunlight | 2013, UK | 8 | 9 | 9 | 7 | 41 | yes |
| The Slinky: a naval engineer drops a torsion spring and it walks ([Lemelson-MIT](https://lemelson.mit.edu/resources/richard-james), [Smithsonian](https://www.smithsonianmag.com/innovation/accidental-invention-slinky-180973016/)) | "The Slinky was invented by a falling ship part." (9) | spring waves | 1943, USA | 9 | 8 | 7 | 7 | 40 | no: the fall itself is anecdote ("as the story goes"), sources disagree on how it fell |
| The Great Wall's mortar is made with sticky rice ([National Geographic](https://www.nationalgeographic.com/history/article/100608-sticky-rice-mortar-china-science)) | "The Great Wall of China is glued with rice." (9) | starch-lime mortar | Ming era, China | 9 | 7 | 8 | 6 | 39 | no: the key study sampled Nanjing's city wall, not the Great Wall |
| NASA loses the Mars Climate Orbiter over pounds vs newtons | "NASA lost a Mars probe to a units mix-up." (9) | unit conversion, orbit | 1999, space | 8 | 7 | 8 | 6 | 37 | no: same mechanism as gimli (units mix-up); space just done (apollo) |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Sentence 1 | Hook type | Ending | Words | Est. at 3.9 w/s | Payoff at |
|---|---|---|---|---|---|---|---|
| niagara | The Day the Army Switched Off Niagara Falls | The US Army once switched off Niagara Falls. | surprising-claim | callback-twist | 254 | 65.1 s | 55 % |
| niagaracut | Niagara Falls Was Switched Off Once | (same) | surprising-claim | callback-twist | 135 | 34.6 s | 49 % (cut) |
| walkie | The London Skyscraper That Melted a Car | A London skyscraper melted a parked Jaguar. | surprising-claim | absurd-fact | 250 | 64.1 s | 55 % |

No "Luckily / Unluckily" or "You see," in any script. Openings differ ("The US Army once switched off X" vs
"A London skyscraper melted Y"); endings differ (callback-twist vs absurd-fact).

Status: approved by score (FULL AUTO, auto mode) on 2026-12-10. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | variant | status |
|---|---|---|---|---|---|---|
| 1 | niagara | The Day the Army Switched Off Niagara Falls | NiagaraShort | short/niagara | v2 | done |
| 2 | niagaracut | Niagara Falls Was Switched Off Once | NiagaracutShort | short/niagaracut | v2-cut | done |
| 3 | walkie | The London Skyscraper That Melted a Car | WalkieShort | short/walkie | v2 | done |

## Publish queue
Slots 10:00 and 18:00 PT, at most 2 a day. The user has scheduled every earlier private short in Studio through
2026-12-16 (their times, not this table's), so new shorts start on 2026-12-17.
| slot (PT) | name | title | variant | status |
|---|---|---|---|---|
| 2026-12-17 10:00 | niagaracut | Niagara Falls Was Switched Off Once | v2-cut | waiting (not uploaded: token expired) |
| 2026-12-17 18:00 | walkie | The London Skyscraper That Melted a Car | v2 | waiting (not uploaded: token expired) |
| 2026-12-18 10:00 | niagara | The Day the Army Switched Off Niagara Falls | v2 | waiting (not uploaded: token expired) |

## Summary (BATCH BUILD 2026-12-10, FULL AUTO, TEST-MODE v2)
| short | title | length | words/s | LUFS / true peak | verifier overall (r1 / r2) | QA | video | branch | upload |
|---|---|---|---|---|---|---|---|---|---|
| niagara | The Day the Army Switched Off Niagara Falls | 68.4 s | 3.79 | -15.0 / -1.4 dBFS | 4.5 / 4.0 (frame 0 fixed after r2, re-check PASS) | 0 black, 0 white, 0 frozen; 6 pops, all planned | `out/niagara/final.mp4` | short/niagara | NOT uploaded (token expired), thumbnail frame 10 |
| niagaracut | Niagara Falls Was Switched Off Once | 38.9 s | 3.60 | -15.0 / -1.4 dBFS | 4.9 / 5.0 | 0 black, 0 white, 0 frozen; 5 pops, all planned | `out/niagaracut/final.mp4` | short/niagaracut | NOT uploaded (token expired), thumbnail frame 10 |
| walkie | The London Skyscraper That Melted a Car | 64.3 s | 3.99 | -15.0 / -1.4 dBFS | 5.1 / 5.9 | 0 black, 0 white, 0 frozen; 10 pops, all planned | `out/walkie/final.mp4` | short/walkie | NOT uploaded (token expired), thumbnail frame 10 |

To upload: `python scripts/youtube_upload.py auth --no-browser` (open the link in Chrome), then
`python scripts/youtube_upload.py pending` (private uploads), then set each thumbnail in Studio from `out/<name>/thumbnail.jpg`.
