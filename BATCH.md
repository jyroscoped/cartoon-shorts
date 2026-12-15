# Batch of 5 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-14)
Variant: v1 (default rules; the start line had no TEST-MODE)

## Phase 0: this machine
Unchanged since `batches/2026-12-13.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed with
two warnings: no git identity (commits use `-c user.name=Claude`), and the YouTube token is still expired, so uploads
wait until the user runs `python scripts/youtube_upload.py auth --no-browser` (a later `pending` run catches them up).

## Phase R
Run: `analytics/reviews/2026-12-14.md`. magdeburg 59.7 / sledge 66.7 % stayed became mature: 9 mature shorts with
data (median 62.0 %), bar point 1 met, but every split (hook type, ending) differs by under 3 points. Nothing on the
ladder; no change made. The batch again varies hook type, title style and ending.

## Phase 1: topics (suggest 8; score out of 10: visual / analogy / jokes / kit fit / freshness, average)
| Topic | Physics | Era, place | Vis | Ana | Jokes | Kit | Fresh | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Yeager breaks the sound barrier with cracked ribs and a sawn-off broom handle ([chuckyeager.com](https://chuckyeager.com/broken-ribs-before-breaking-the-sound-barrier), [APS](https://aps.org/publications/apsnews/202010/history.cfm)) | shock waves, speed of sound | 1947, California | 9 | 8 | 9 | 7 | 9 | 8.4 | yes (mach) |
| Bauer escapes his sunken submarine by flooding it ([Wikipedia](https://en.wikipedia.org/wiki/Wilhelm_Bauer), [DPMA](https://dpma.de/english/our_office/publications/milestones/greatinventors/wilhelmbauer/index.html)) | water pressure, compressed air | 1851, Kiel | 8 | 9 | 7 | 7 | 9 | 8.0 | yes (hatch) |
| Goodyear's rubber meets a hot stove after years of debt ([Lemelson-MIT](https://lemelson.mit.edu/resources/charles-goodyear), [Wikipedia](https://en.wikipedia.org/wiki/Charles_Goodyear)) | polymer cross-links | 1839, Massachusetts | 8 | 9 | 8 | 7 | 8 | 8.0 | yes (rubber) |
| Watt fixes a model engine and finds the condenser on a Sunday walk ([Wikipedia](https://en.wikipedia.org/wiki/James_Watt), [Glasgow](https://www.gla.ac.uk/events/jameswatt/jwanduofg)) | heat loss, condensation | 1765, Glasgow | 7 | 9 | 7 | 8 | 8 | 7.8 | yes (condenser) |
| Laennec rolls paper into the first stethoscope ([PBS](https://www.pbs.org/newshour/health/a-curious-inspiration-for-the-first-stethoscope), [Wikipedia](https://en.wikipedia.org/wiki/Ren%C3%A9_Laennec)) | sound channelled in a tube | 1816, Paris | 7 | 8 | 8 | 8 | 8 | 7.8 | yes (stethoscope) |
| Davy's safety lamp: a wire mesh stops the flame ([Wikipedia](https://en.wikipedia.org/wiki/Davy_lamp)) | heat conduction | 1815, England | 7 | 8 | 5 | 7 | 8 | 7.0 | no: lower score; mine explosions limit the jokes |
| Marconi's kite hears a signal across the Atlantic ([Wikipedia](https://en.wikipedia.org/wiki/Guglielmo_Marconi)) | radio reflected by the ionosphere | 1901, Newfoundland | 7 | 7 | 7 | 6 | 8 | 7.0 | no: lower score; whether he really heard it is disputed |
| Hero of Alexandria's temple doors open by fire ([Wikipedia](https://en.wikipedia.org/wiki/Hero_of_Alexandria)) | air expands when heated | ~60 AD, Alexandria | 8 | 8 | 7 | 6 | 8 | 7.4 | no: thin sources; heat mechanism close to condenser |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Sentence 1 | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|---|
| mach | The Broom That Broke the Sound Barrier | The first man to fly faster than sound needed a broom to do it. | surprising-claim | statement | callback-twist | 252 | 68.1 s |
| hatch | Saved by Letting the Sea In | How do you escape from a sunken submarine? | question | paradox | absurd-fact | 254 | 68.6 s |
| rubber | Goodyear's Bad Years | In 1839, a penniless inventor got his rubber too close to a hot stove, and changed the world. | year-opener | pun | absurd-fact | 238 | 64.3 s |
| condenser | The Repairman Who Took a Walk | The steam engine, which built the modern world, had one terrible habit. | famous-thing-flaw | character | callback-twist | 253 | 68.4 s |
| stethoscope | Why Do Doctors Wear a Tube? | Two hundred years. | number | question | number-fact | 241 | 65.1 s |

Every script follows the v1 beat formula (Luckily / Unluckily, "You see," analogy). Kept out of every script: facts the
sources disagree on (listed under each facts table), and Laennec's "children with a pin" retelling.

Status: approved by score (FULL AUTO, auto mode) on 2026-12-14. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | mach | The Broom That Broke the Sound Barrier | MachShort | short/mach | done (NOT uploaded: YouTube upload limit) |
| 2 | hatch | Saved by Letting the Sea In | HatchShort | short/hatch | done (NOT uploaded: YouTube upload limit) |
| 3 | rubber | Goodyear's Bad Years | RubberShort | short/rubber | done (NOT uploaded: YouTube upload limit) |
| 4 | condenser | The Repairman Who Took a Walk | CondenserShort | short/condenser | done (NOT uploaded: YouTube upload limit) |
| 5 | stethoscope | Why Do Doctors Wear a Tube? | StethoscopeShort | short/stethoscope | done (NOT uploaded: YouTube upload limit) |

## Summary (batch finished 2026-12-14)
| # | name | length | verifier r1 / r2 | thumbnail frame | final | upload |
|---|---|---|---|---|---|---|
| 1 | mach | 67.4 s | 5.5 / 4.9 | 1060 | `out/mach/final.mp4` | NOT uploaded: YouTube upload limit |
| 2 | hatch | 69.3 s | 5.4 / 5.4 | 900 | `out/hatch/final.mp4` | NOT uploaded: YouTube upload limit |
| 3 | rubber | 64.5 s | 5.5 / 5.9 | 995 | `out/rubber/final.mp4` | NOT uploaded: YouTube upload limit |
| 4 | condenser | 64.2 s | 4.7 / 5.5 | 1900 | `out/condenser/final.mp4` | NOT uploaded: YouTube upload limit |
| 5 | stethoscope | 68.0 s | 4.3 / 5.8 | 1850 | `out/stethoscope/final.mp4` | NOT uploaded: YouTube upload limit |

All five mixed to -15.0 LUFS with a -1.5 dBTP ceiling and at least 8.6 LU of voice margin in every section. Uploads waiting: the sign-in was approved on 2026-12-14, but YouTube's upload limit (`uploadLimitExceeded`) stopped the run before any of these five. Run `python scripts/youtube_upload.py pending` again after the limit resets; it uploads every finished short without an `UPLOAD.json`, oldest first, PRIVATE. It does not set thumbnails: set each `out/<name>/thumbnail.jpg` by hand. Per-short notes, and what the verifier asked for that was not done, are in each `shorts/<name>/RESULT.md`.
