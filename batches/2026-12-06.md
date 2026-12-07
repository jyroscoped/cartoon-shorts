# Batch of 1 short (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-06)

## Phase 0: this machine
Unchanged since `batches/2026-12-05.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `REMOTION_TMP=C:/Users/danie/remotion-tmp`,
`REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b). `pipeline.sh preflight` passed.

## Phase R
Skipped: Claude in Chrome did not respond, Studio not read (`analytics/reviews/2026-12-06.md`). Last data
(2026-12-05): 0 of 13 public shorts mature, no patterns. This batch varies hook type (question) and title style
(character) from batch 5 (surprising-claim, pun).

## Phase 1: topics (suggest 4, pick 1)
| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Frederic Tudor ships New England pond ice to the tropics ([Wikipedia](https://en.wikipedia.org/wiki/Frederic_Tudor)) | insulation, heat flow | 1806, USA | 8 | 9 | 9 | 9 | 8 | 8.6 | yes |
| Olympic sucks in HMS Hawke ([Wikipedia](https://en.wikipedia.org/wiki/Olympic%E2%80%93Hawke_collision)) | ship suction (Bernoulli) | 1911, England | 9 | 7 | 7 | 8 | 7 | 7.6 | no: hard analogy |
| Stevin's sailing wagon races horses on the beach ([Wikipedia](https://en.wikipedia.org/wiki/Simon_Stevin)) | wind force on a sail | 1600, Netherlands | 9 | 8 | 7 | 8 | 7 | 7.8 | no: thin sources |
| Tower Bridge bus jump ([Tower Bridge](https://www.towerbridge.org.uk/stories/bus-jump)) | momentum over a gap | 1952, England | 10 | 7 | 8 | 7 | 7 | 7.8 | no: second bridge in a row |

## Phase 2: script (approved by score; `shorts/tudor/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| tudor | The Man Who Sold Winter | question | character | callback-twist | 254 | 68.6 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-06. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | tudor | The Man Who Sold Winter | TudorShort | short/tudor | done |

## Run log (2026-12-06, FULL AUTO, count 1)
| Short | Title | Length | Words/s | LUFS / true peak | Verifier r1 / r2 | QA | Video (private) | Branch |
|---|---|---|---|---|---|---|---|---|
| tudor | The Man Who Sold Winter | 65.8 s | 3.86 (voice 3.94) | -15.0 / -1.5 dBTP | 6.6 / not needed | black 0, white 0, frozen 0; all POPS planned (card pop-ins, crown swap) | https://youtube.com/shorts/_zV8hL_1e28 | short/tudor |

Notes: uploaded private only; the user publishes by hand. thumbnail NOT set: frame 70, file `out/tudor/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (Claude in Chrome was disconnected). Phase R review skipped for the same reason. Shared changes merged here: `src/engine/toon.ts` (iceblock and paper props), `scripts/tts_kokoro.py` (1806, 1815, 1833, Martinique), `scripts/align_words.py` (1806, 1815, 1833, martinique, tuscany, sawmills). Build leftovers outside `out/` (audio/pisa, voice/gimli_tts.log, scripts/__pycache__) were not touched or committed.
