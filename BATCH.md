# Batch of 3 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-15)
Variant: v1 (default rules; the start line had no TEST-MODE)

## Phase 0: this machine
Unchanged since `batches/2026-12-14.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed with one
warning (no git identity: commits use `-c user.name=Claude`). The YouTube sign-in works again (authorised 2026-12-14),
but the channel hit YouTube's upload limit that evening, so eight finished shorts (tinfoil, xray, longitude and the
whole 2026-12-14 batch) are still waiting; every upload step retries them oldest first.

## Phase R
Run: `analytics/reviews/2026-12-15.md`. trumpets (53.8 % stayed) became mature: 10 mature with data, median 61.0 %.
Nothing on the ladder; no change made. The batch varies hook type, title style and ending.

## Phase 1: topics (suggest 6; score out of 10: visual / analogy / jokes / kit fit / freshness, average)
| Topic | Physics | Era, place | Vis | Ana | Jokes | Kit | Fresh | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Goddard's rocket is mocked by the New York Times, which says sorry 49 years later ([NASA](https://www.nasa.gov/history/95-years-ago-goddards-first-liquid-fueled-rocket/), [Clark](https://www.clarku.edu/goddard/history/)) | action and reaction | 1920-1969, Massachusetts | 9 | 9 | 9 | 8 | 8 | 8.6 | yes (goddard) |
| Bertha Benz takes the first road trip without telling Karl ([Linda Hall](https://www.lindahall.org/about/news/scientist-of-the-day/bertha-benz/), [Wikipedia](https://en.wikipedia.org/wiki/Bertha_Benz)) | evaporative cooling | 1888, Germany | 9 | 8 | 9 | 9 | 7 | 8.4 | yes (benz) |
| Smeaton's Eddystone lighthouse outlives the rock under it ([Trinity House](https://trinityhouse.co.uk/lighthouses-and-lightvessels/eddystone-lighthouse), [Linda Hall](https://www.lindahall.org/experience/digital-exhibitions/centuries-of-civil-engineering/05-lighthouses/)) | interlocking stones share the load | 1759, England | 9 | 9 | 8 | 7 | 8 | 8.2 | yes (eddystone) |
| Otis has the rope of his own elevator cut ([ASME](https://www.asme.org/topics-resources/content/elisha-graves-otis)) | spring and ratchet brake | 1854, New York | 9 | 7 | 7 | 8 | 7 | 7.6 | no: lower score |
| The Slinky falls off a shelf and walks | wave along a spring | 1943, Philadelphia | 8 | 7 | 7 | 8 | 7 | 7.4 | no: lower score |
| Bentley photographs snowflakes nobody believed in | ice crystal symmetry | 1885, Vermont | 7 | 7 | 6 | 7 | 8 | 7.0 | no: lower score |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words |
|---|---|---|---|---|---|
| goddard | The Apology That Took 49 Years | year-opener | statement | number-fact | 254 |
| eddystone | The Lighthouse That Outlived Its Rock | surprising-claim | paradox | absurd-fact | 253 |
| benz | Mom Took the Car | question | character | callback-twist | 255 |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-15. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | goddard | The Apology That Took 49 Years | GoddardShort | short/goddard | done: `out/goddard/final.mp4`; NOT uploaded (YouTube upload limit); thumbnail frame 145 |
| 2 | eddystone | The Lighthouse That Outlived Its Rock | EddystoneShort | short/eddystone | done: `out/eddystone/final.mp4`; NOT uploaded (YouTube upload limit); thumbnail frame 1112 |
| 3 | benz | Mom Took the Car | BenzShort | short/benz | done: `out/benz/final.mp4`; NOT uploaded (YouTube upload limit); thumbnail frame 890 |

## Summary (batch finished 2026-12-15)
| # | short | title | length | words/s | loudness / true peak (QA) | verifier r1 / r2 | QA | thumbnail frame | link | branch |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | goddard | The Apology That Took 49 Years | 69.9 s | 3.66 | -15.0 LUFS / -1.3 dBFS | 6.0 / 6.4 | clean, 5 planned pops | 145 | not uploaded (limit) | short/goddard |
| 2 | eddystone | The Lighthouse That Outlived Its Rock | 68.2 s | 3.77 | -15.0 LUFS / -1.4 dBFS | 6.3 / not needed | clean, 4 planned pops | 1112 | not uploaded (limit) | short/eddystone |
| 3 | benz | Mom Took the Car | 66.7 s | 3.89 | -15.0 LUFS / -1.4 dBFS | 5.9 / 5.75 | clean, 0 pops | 890 | not uploaded (limit) | short/benz |

- Uploads: YouTube answered `uploadLimitExceeded` for all three on 2026-12-15 (last try 05:58 PT); nothing was sent. Once the limit resets run `python scripts/youtube_upload.py upload goddard`, then `eddystone`, then `benz` (all PRIVATE). Do not run `pending` before the scheduled retry of the eight older shorts (2026-12-16 00:08 PT) has finished: two runs at once made duplicates earlier.
- Thumbnails: none set yet, they need the uploaded video. Files: `out/<name>/thumbnail.jpg`.
- benz did not reach a mean of 6 in two rounds; the fixes after round 2 were not scored again. Weakest area: ink (5).
- `scripts/short_qa.py` now also lists flat-colour frames, after eddystone's first render had 13 that the black-frame check missed.
