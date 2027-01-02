# Batch of 2 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2027-01-01, second batch of the day)
Variant: v1 (default rules; the start line had no TEST-MODE)

**Backlog cap overridden by the user.** Ten finished shorts are private and the cap is 6, so the rule gave COUNT 0 (see the end of
`batches/2027-01-01.md`). Asked about it, the user chose "Build two anyway" on 2027-01-01. This run only; the rule stands.

## Phase 0: this machine
Unchanged since `batches/2026-12-15b.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed; one warning
(no git identity: commits use `-c user.name=Claude`). YouTube token ok.

## Phase R
Run: `analytics/reviews/2027-01-01.md`. Nothing confirmed and nothing `testing`, so no rule steers this batch.

## Phase 1: topics (suggest 5; score out of 10: visual / analogy / jokes / kit fit / freshness, average)
| Topic | Physics | Era, place | Vis | Ana | Jokes | Kit | Fresh | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Percy Shaw builds a cat's eyes into the road ([Wikipedia](https://en.wikipedia.org/wiki/Percy_Shaw), [Calderdale Museums](https://museums.calderdale.gov.uk/explore/famous-figures/percy-shaw)) | retroreflection | 1930s, Yorkshire | 9 | 9 | 10 | 9 | 8 | 9.0 | yes (catseye) |
| Sophie Germain explains Napoleon's dancing sand ([Wikipedia](https://en.wikipedia.org/wiki/Sophie_Germain), [SDSC](https://www.sdsc.edu/sciencewomen/germain.html)) | standing waves on a plate | 1809-1816, Paris | 9 | 9 | 8 | 7 | 9 | 8.4 | yes (germain) |
| Stapp rides a rocket sled ([Wikipedia](https://en.wikipedia.org/wiki/John_Stapp)) | deceleration | 1954, New Mexico | 9 | 8 | 8 | 7 | 8 | 8.0 | no: who coined Murphy's law is disputed |
| A ship engineer knocks over a spring and sells the Slinky ([Wikipedia](https://en.wikipedia.org/wiki/Slinky)) | waves in a spring | 1943, Philadelphia | 8 | 8 | 7 | 7 | 7 | 7.4 | no: little escalation |
| Ferris hangs 36 cars on a wheel of thin spokes ([Wikipedia](https://en.wikipedia.org/wiki/Ferris_Wheel_(1893))) | tension spokes | 1893, Chicago | 9 | 8 | 6 | 7 | 7 | 7.4 | no: few sourced jokes |

The two picks are 120 years and a country apart; the physics, sets and cast share nothing.

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Sentence 1 | Hook type | Title style | Ending | Words |
|---|---|---|---|---|---|---|
| catseye | The Cat That Lit Up the Road | One staring cat lit up the darkest roads on Earth. | surprising-claim | character | callback-twist | 256 |
| germain | She Solved Napoleon's Dancing Sand | Napoleon once offered a prize to anyone who could explain dancing sand. | surprising-claim | character | callback-twist | 260 |

Status: approved by score (FULL AUTO, auto mode) on 2027-01-01. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | catseye | The Cat That Lit Up the Road | CatseyeShort | short/catseye | done |
| 2 | germain | She Solved Napoleon's Dancing Sand | GermainShort | short/germain | done |

## Run summary (2027-01-01, second batch)
| Short | Length | Voice speed | Loudness | Look score (round 1, round 2) | QA | Upload | Thumbnail |
|---|---|---|---|---|---|---|---|
| catseye | 68.4 s | 3.83 w/s | -15.0 LUFS | 4.9, 5.8 | clean | private, 2027-01-01 | NOT set: frame 20, `out/catseye/thumbnail.jpg` |
| germain | 68.0 s | 3.92 w/s | -15.0 LUFS | 5.7, 6.0 | clean | private, 2027-01-01 | NOT set: frame 86, `out/germain/thumbnail.jpg` |

- catseye: the faults that look round 2 found were left in (listed in its `RESULT.md`). germain: most were fixed afterwards, judged by eye and not scored again.
- Backlog: twelve finished shorts are private, over the cap of 6. The next run builds nothing until at least seven of them are public.
- Thumbnails still to send, in this order: peigneur, pigeons, catseye, germain (`python scripts/youtube_upload.py thumbnail <name>`; stop at the first refusal). YouTube's limit (429) was hit about 20:10 PST on 2027-01-01.
