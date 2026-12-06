# Batch of 1 short (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-05)

## Phase 0: this machine
Unchanged since `batches/2026-12-04.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `REMOTION_TMP=C:/Users/danie/remotion-tmp`,
`REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b). `pipeline.sh preflight` passed.

## Phase R
`analytics/reviews/2026-12-05.md`: 13 pipeline shorts public, 0 mature. The Shorts feed picked up franklin (65.5 %
stayed), chicago (56.2 %), honeymoon (51.0 %) and wave (first minutes). No patterns, so no rule changes. This batch
varies hook type (surprising-claim) and title style (pun) from batch 4.

## Phase 1: topics (suggest 4, pick 1)
| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Soldiers marching in step wreck the Broughton bridge ([Wikipedia](https://en.wikipedia.org/wiki/Broughton_Suspension_Bridge)) | resonance | 1831, England | 9 | 10 | 9 | 9 | 7 | 8.8 | yes |
| Frederic Tudor ships New England pond ice to the tropics ([Wikipedia](https://en.wikipedia.org/wiki/Frederic_Tudor)) | insulation, heat flow | 1806, USA | 8 | 8 | 8 | 9 | 8 | 8.2 | no: escalation is slower |
| Fresnel's ringed lens throws a lighthouse beam far out to sea ([Wikipedia](https://en.wikipedia.org/wiki/Fresnel_lens)) | refraction | 1823, France | 8 | 7 | 5 | 8 | 8 | 7.2 | no: few jokes |
| Galloping Gertie twists itself apart ([Wikipedia](https://en.wikipedia.org/wiki/Tacoma_Narrows_Bridge_(1940))) | aeroelastic flutter | 1940, USA | 10 | 6 | 6 | 7 | 5 | 6.8 | no: very well known, mechanism hard to explain |

## Phase 2: script (approved by score; `shorts/broughton/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| broughton | Left, Right, Splash | surprising-claim | pun | callback-twist | 251 | 67.8 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-05. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | broughton | Left, Right, Splash | BroughtonShort | short/broughton | done |

## Run log (2026-12-05, FULL AUTO, count 1)
| Short | Title | Length | Words/s | LUFS / true peak | Verifier r1 / r2 | QA | Video (private) | Branch |
|---|---|---|---|---|---|---|---|---|
| broughton | Left, Right, Splash | 66.3 s | 3.78 (voice 3.90) | -15.0 / -1.5 dBTP | 6.0 / not needed | black 0, white 0, frozen 0; one planned crossfade pop (1225) | https://youtube.com/shorts/U8OkBH0jJqI | short/broughton |

Notes: uploaded private only; the user publishes by hand. Shared changes merged here: `scripts/tts_kokoro.py` (1831, Broughton), `scripts/align_words.py` (1831, broughton, riflemen). Build leftovers outside `out/` (audio/pisa, voice/gimli_tts.log, scripts/__pycache__) were not touched or committed.
