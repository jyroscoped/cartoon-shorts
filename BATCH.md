# Batch of 2 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2027-01-01)
Variant: v1 (default rules; the start line had no TEST-MODE)

**Backlog cap overridden by the user.** Eight finished shorts are private and the cap is 6, so the rule gives COUNT 0 (see the
end of `batches/2026-12-30.md`). Asked about it, the user chose "Build two anyway" on 2027-01-01. This run only; the rule stands.

## Phase 0: this machine
Unchanged since `batches/2026-12-15b.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed; one warning
(no git identity: commits use `-c user.name=Claude`). YouTube token ok.

## Phase R
Run: `analytics/reviews/2026-12-31.md` (same night, nothing published since). Nothing confirmed and nothing `testing`, so no rule steers
this batch.

## Phase 1: topics (suggest 5; score out of 10: visual / analogy / jokes / kit fit / freshness, average)
| Topic | Physics | Era, place | Vis | Ana | Jokes | Kit | Fresh | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| An oil rig drains Lake Peigneur into a salt mine ([Wikipedia](https://en.wikipedia.org/wiki/Lake_Peigneur), [Damn Interesting](https://www.damninteresting.com/lake-peigneur-the-swirling-vortex-of-doom/)) | fresh water dissolves salt, runaway drain | 1980, Louisiana | 10 | 10 | 8 | 7 | 9 | 8.8 | yes (peigneur) |
| Penzias and Wilson blame two pigeons for the afterglow of the Big Bang ([APS](https://www.aps.org/apsnews/2002/07/discovery-cosmic-microwave-background), [Wikipedia](https://en.wikipedia.org/wiki/Discovery_of_cosmic_microwave_background_radiation)) | leftover heat radiation | 1964, New Jersey | 8 | 9 | 10 | 8 | 8 | 8.6 | yes (pigeons) |
| Stapp rides a rocket sled to test what a body can take ([Wikipedia](https://en.wikipedia.org/wiki/John_Stapp), [Air Force](https://www.aftc.af.mil/About-Us/History/On-This-Day-in-Test-History/Article-Display-Test-History/Article/2411198/december-10-1954-dr-john-stapp-testing-pioneer/)) | deceleration | 1954, New Mexico | 9 | 8 | 8 | 7 | 8 | 8.0 | no: lower score; who coined Murphy's law is disputed |
| Halley sits under the Thames in a bell refilled with barrels of air ([Science Museum](https://collection.sciencemuseumgroup.org.uk/objects/co2184)) | air compression under water | 1691, London | 8 | 9 | 8 | 5 | 8 | 7.6 | no: underwater sets are weak in the kit; accounts of the dive differ |
| Bentley photographs snowflakes ([Smithsonian](https://siarchives.si.edu/node/34179)) | ice crystal symmetry | 1885, Vermont | 7 | 7 | 7 | 8 | 8 | 7.4 | no: little visible cause and effect |

Both picks are 20th-century USA (16 years and 1,300 miles apart); the physics, sets and cast share nothing.

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Sentence 1 | Hook type | Title style | Ending | Words |
|---|---|---|---|---|---|---|
| peigneur | They Pulled the Plug on a Lake | An oil crew once pulled the plug on an entire lake. | surprising-claim | statement | callback-twist | 253 |
| pigeons | They Blamed the Pigeons | Two pigeons were once blamed for the sound of the Big Bang. | surprising-claim | character | callback-twist | 265 |

pigeons is 10 words over the 215-255 target; its voice must still fit 55-70 s.

Status: approved by score (FULL AUTO, auto mode) on 2027-01-01. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | peigneur | They Pulled the Plug on a Lake | PeigneurShort | short/peigneur | done |
| 2 | pigeons | They Blamed the Pigeons | PigeonsShort | short/pigeons | done |

## Run summary (2027-01-01)
| Short | Length | Voice speed | Loudness | Look score (round 1, round 2) | QA | Upload | Thumbnail |
|---|---|---|---|---|---|---|---|
| peigneur | 63.8 s | 4.06 w/s | -15.0 LUFS | 5.4, 5.9 | clean | private, 2027-01-01 | NOT set: frame 22, `out/peigneur/thumbnail.jpg` |
| pigeons | 68.0 s | 3.90 w/s | -15.0 LUFS | 7.1, 7.4 | clean | private, 2027-01-01 | NOT set: frame 882, `out/pigeons/thumbnail.jpg` |

- Both: the frames look round 2 called broken were fixed afterwards, judged by eye and not scored again. Details in each `RESULT.md`.
- Thumbnails were not tried: the limit of 2026-12-31 may still hold, and the ten older ones are scheduled for 19:07 PST on 2027-01-01.
  After that: `python scripts/youtube_upload.py thumbnail peigneur`, then `pigeons`; stop at the first refusal.
- Backlog: ten finished shorts are private, over the cap of 6. The next run builds nothing until at least five of them are public.
- 10 uploads went out within 24 h (8 on 2026-12-31 about 17:16 PST, 2 on 2027-01-01): none before 17:20 PST on 2027-01-01.

## Next run (FULL AUTO, COUNT 2, 2027-01-01 17:45 PST): nothing planned
- **Backlog cap:** ten finished shorts are private and the cap is 6, so COUNT 2 became 0. The earlier override was for that run only.
  Two new shorts fit once at least six of the ten are public (one fits at five).
- Uploads: nothing was waiting. Thumbnails: left to the two scheduled tasks at 19:07 and 20:07 PST.
- Phase R: `analytics/reviews/2027-01-01.md`. Nothing confirmed, no rule changed.
