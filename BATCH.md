# Batch of 4 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-08b)

## Phase 0: this machine
Unchanged since `batches/2026-12-08.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `REMOTION_TMP=C:/Users/danie/remotion-tmp`,
`REMOTION_GL=angle`. Kit at `~/kit` (commit e3b817b). `pipeline.sh preflight` passed (YouTube token 6.1 days old:
expires within a day, uploads after that wait for `auth --no-browser`).

## Phase R
Not re-run: planned at 2026-12-08 22:59 PST, before the first day-7 window (batch 1 from 2026-12-09 21:40 PST), so
0 of 16 public shorts are mature and a review could add no evidence; nothing on the ladder. This batch varies hook
type (number, surprising-claim, question, year-opener) and title style (statement, paradox, question, pun) against
the last batch (famous-thing-flaw, question, surprising-claim; pun, paradox, character), and adds an animal-led story.

## Phase 1: topics (suggest 7, pick 4)
| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Nakatsu gives the bullet train a kingfisher's beak to stop the tunnel boom ([Trellis](https://trellis.net/article/how-one-engineers-birdwatching-made-japans-bullet-train-better?page=full)) | tunnel pressure wave (air squeezed by a piston) | 1990-97, Japan | 9 | 9 | 7 | 7 | 10 | 8.4 | yes |
| Galvani's frog legs kick on an iron railing; Volta builds the first battery to prove the frog wasn't electric ([Whipple Museum](https://www.whipplemuseum.cam.ac.uk/explore-whipple-collections/frogs/frogs-and-animal-electricity), [Wikipedia](https://en.wikipedia.org/wiki/Voltaic_pile)) | current from two metals (electrochemical cell) | 1791-1800, Italy | 9 | 8 | 9 | 7 | 9 | 8.4 | yes |
| Cavendish, too shy to talk to his housekeeper, weighs the Earth through a telescope in the wall ([Wikipedia](https://en.wikipedia.org/wiki/Henry_Cavendish)) | gravity between everyday objects (torsion balance) | 1797, England | 7 | 8 | 8 | 7 | 9 | 7.8 | yes |
| Stevin's sailing wagon races horses on the beach ([Wikipedia](https://en.wikipedia.org/wiki/Simon_Stevin)) | wind force on a sail | c. 1600, Netherlands | 8 | 7 | 8 | 7 | 8 | 7.6 | yes |
| Oersted's compass twitches during a lecture ([APS](https://aps.org/apsnews/2008/07/1820-oersted-electromagnetism)) | electromagnetism | 1820, Denmark | 6 | 7 | 7 | 7 | 9 | 7.2 | no: lower score, electricity twice |
| Huygens' two clocks fall in step ([Wikipedia](https://en.wikipedia.org/wiki/Christiaan_Huygens)) | coupled oscillation | 1665, Netherlands | 7 | 7 | 7 | 6 | 9 | 7.2 | no: lower score, Netherlands twice |
| Fresnel's ringed lens throws a lighthouse beam far out to sea ([Wikipedia](https://en.wikipedia.org/wiki/Fresnel_lens)) | refraction | 1823, France | 8 | 8 | 5 | 7 | 8 | 7.2 | no: lower score, few jokes |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|
| kingfisher | Fixed by a Bird | number | statement | callback-twist | 246 | 66.5 s |
| frogs | The Frog That Wasn't Electric | surprising-claim | paradox | callback-twist | 253 | 68.4 s |
| weigh | How Heavy Is the Earth? | question | question | callback-twist | 255 | 68.9 s |
| chariot | A Wagon Gone With the Wind | year-opener | pun | absurd-fact | 250 | 67.6 s |

Status: approved by score (FULL AUTO, auto mode) on 2026-12-08. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | kingfisher | Fixed by a Bird | KingfisherShort | short/kingfisher | done |
| 2 | frogs | The Frog That Wasn't Electric | FrogsShort | short/frogs | done |
| 3 | weigh | How Heavy Is the Earth? | WeighShort | short/weigh | done |
| 4 | chariot | A Wagon Gone With the Wind | ChariotShort | short/chariot | done |

## Summary (BATCH BUILD, FULL AUTO, finished 2026-12-09)
| # | name | duration | w/s | LUFS | true peak | QA | verifier r1 / r2 | upload (private) | thumbnail |
|---|---|---|---|---|---|---|---|---|---|
| 1 | kingfisher | 63.3 s | 3.99 | -15.0 | -1.4 dBFS | clean, 10 planned pops | 4.4 / 4.75 | https://youtube.com/shorts/50YyjrDfw_o | frame 445, set |
| 2 | frogs | 68.2 s | 3.81 | -15.0 | -1.4 dBFS | clean, 9 planned pops | 5.0 / 5.25 | https://youtube.com/shorts/lHGrMO3QIRU | frame 1725, set |
| 3 | weigh | 70.0 s | 3.72 | -15.0 | -1.4 dBFS | clean, 9 planned pops, 1 planned hold | 5.4 / 6.0 | https://youtube.com/shorts/INZEq1LrNiw | frame 1760, set |
| 4 | chariot | 64.8 s | 3.95 | -15.0 | -1.4 dBFS | clean, 0 pops | 4.6 / 5.4 | https://youtube.com/shorts/ZeNBBp2Naeg | frame 912, set |

Notes: `stash@{0}: On short/gimli: upload-step draft` is still in the stash (left alone). Untracked research files from
before the run were moved to `out/_untracked_backup/`. `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc`
and `voice/` stay untracked. Recurring verifier gaps across the batch: motivated light pools, foreground depth layers and
surface texture (engine-wide work for a later batch).
