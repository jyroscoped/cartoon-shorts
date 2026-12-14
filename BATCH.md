# Batch of 5 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-13)
Variant: v1 (default rules; the start line had no TEST-MODE)

## Phase 0: this machine
Unchanged since `batches/2026-12-10.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed with
two warnings: no git identity (commits use `-c user.name=Claude`), and the YouTube token has expired, so uploads wait
until the user runs `python scripts/youtube_upload.py auth --no-browser` (a later `pending` run catches them up).

## Phase R
Run: `analytics/reviews/2026-12-13.md`. franklin 65.5 / chicago 57.0 / honeymoon 52.6 / wave 64.6 % stayed became
mature; 7 mature shorts with data (median 62.0 %), bar needs 8. Nothing on the ladder; no change made. No `watching`
or `candidate` patterns, so the batch simply varies hook type, title style and ending.

## Phase 1: topics (suggest 8; score out of 10: visual / analogy / jokes / kit fit / freshness, average)
| Topic | Physics | Era, place | Vis | Ana | Jokes | Kit | Fresh | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Brunel's Great Eastern sticks on her sideways launch for 3 months ([Wikipedia](https://en.wikipedia.org/wiki/SS_Great_Eastern), [Science Museum](https://blog.sciencemuseum.org.uk/getting-a-leviathan-off/)) | static vs sliding friction | 1857-58, London | 9 | 9 | 8 | 8 | 9 | 8.6 | yes (leviathan) |
| Fosbury goes over the bar backwards and wins Olympic gold ([History.com](https://www.history.com/this-day-in-history/october-20/fosbury-flops-to-an-olympic-record), [Wikipedia](https://en.wikipedia.org/wiki/Fosbury_flop)) | centre of mass | 1968, Mexico City / Oregon | 9 | 8 | 8 | 8 | 9 | 8.4 | yes (flop) |
| Roentgen's invisible rays and his wife's hand ([APS News](https://www.aps.org/apsnews/2001/11/1895-roentgens-discovery-xrays), [PBS](https://www.pbs.org/newshour/health/i-have-seen-my-death-how-the-world-discovered-the-x-ray)) | X-ray absorption | 1895, Wurzburg | 9 | 8 | 7 | 8 | 9 | 8.2 | yes (xray) |
| Edison's tinfoil phonograph says "Mary had a little lamb" ([NPS](https://www.nps.gov/edis/learn/historyculture/origins-of-sound-recording-thomas-edison.htm), [Rutgers](https://edison.rutgers.edu/life-of-edison/biographical-essays/tinfoil-phonograph/inventing-sound-recording)) | sound as vibration | 1877, New Jersey | 8 | 9 | 8 | 7 | 9 | 8.2 | yes (tinfoil) |
| Harrison's H4 watch loses 5 s in 81 days at sea; the Board won't pay ([RMG](https://www.rmg.co.uk/stories/time/harrisons-clocks-longitude-problem), [Linda Hall](https://www.lindahall.org/john-harrison/)) | Earth's rotation, time = longitude | 1761, Atlantic / Jamaica | 7 | 9 | 8 | 7 | 9 | 8.0 | yes (longitude) |
| Halley's diving bell, refilled with barrels of air ([Wikipedia](https://en.wikipedia.org/wiki/Diving_bell)) | air compression under water | 1691, England | 8 | 8 | 6 | 6 | 9 | 7.4 | no: lower score; underwater sets are weak in the kit |
| The Wrights build their own wind tunnel because the lift tables were wrong ([Wikipedia](https://en.wikipedia.org/wiki/Wright_brothers)) | lift | 1901, Ohio | 7 | 7 | 7 | 7 | 8 | 7.2 | no: lower score; USA already twice |
| Barnum marches 21 elephants over the Brooklyn Bridge ([Wikipedia](https://en.wikipedia.org/wiki/Brooklyn_Bridge)) | bridge load | 1884, New York | 9 | 7 | 9 | 7 | 5 | 7.4 | no: too close to broughton (soldiers on a bridge) |

Fizeau's spinning cog wheel was left out because it was already a candidate in `batches/2026-12-06b.md`.

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Sentence 1 | Hook type | Title style | Ending | Words | Est. at 3.7 w/s |
|---|---|---|---|---|---|---|---|
| leviathan | The Ship That Refused to Launch | The biggest ship in the world once refused to get wet. | surprising-claim | statement | callback-twist | 249 | 67.3 s |
| flop | He Jumped Backwards and Won | What if the best way over a bar was to go over it backwards? | question | character | number-fact | 249 | 67.3 s |
| tinfoil | Mary Had a Little Machine | In 1877, a machine spoke for the first time. | year-opener | pun | callback-twist | 252 | 68.1 s |
| xray | X Still Means Unknown | The first X-ray of a person showed a wedding ring floating on a skeleton. | surprising-claim | paradox | absurd-fact | 245 | 66.2 s |
| longitude | A Carpenter Beat the Astronomers | Five seconds. | number | character | number-fact | 240 | 64.9 s |

Every script follows the v1 beat formula (Luckily / Unluckily, "You see," analogy). Kept out of every script: deaths
(the Great Eastern launch injuries), and facts the sources disagree on (listed under each facts table).

Status: approved by score (FULL AUTO, auto mode) on 2026-12-13. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | leviathan | The Ship That Refused to Launch | LeviathanShort | short/leviathan | done (not uploaded: token expired) |
| 2 | flop | He Jumped Backwards and Won | FlopShort | short/flop | done (not uploaded: token expired) |
| 3 | tinfoil | Mary Had a Little Machine | TinfoilShort | short/tinfoil | done (not uploaded: token expired) |
| 4 | xray | X Still Means Unknown | XrayShort | short/xray | done (not uploaded: token expired) |
| 5 | longitude | A Carpenter Beat the Astronomers | LongitudeShort | short/longitude | done (not uploaded: token expired) |

## Summary (FULL AUTO, finished 2026-12-14)
| Short | Title | Length | Words/s | Loudness / true peak | Verifier overall (r1 / r2) | QA | Video | Branch |
|---|---|---|---|---|---|---|---|---|
| leviathan | The Ship That Refused to Launch | 63.0 s | 4.05 | -15.0 LUFS / -1.3 dBFS | 4.4 / 5.1 | clean; 8 pops, all planned | not uploaded (token expired) | short/leviathan |
| flop | He Jumped Backwards and Won | 62.7 s | 4.07 | -15.0 LUFS / -1.3 dBFS | 5.5 / 4.25 | clean; 10 pops planned; 38 held frames (card holds) | not uploaded (token expired) | short/flop |
| tinfoil | Mary Had a Little Machine | 67.5 s | 3.81 | -15.0 LUFS / -1.4 dBFS | 5.0 / 5.5 | clean; 8 pops, all planned | not uploaded (token expired) | short/tinfoil |
| xray | X Still Means Unknown | 67.0 s | 3.71 | -15.0 LUFS / -1.4 dBFS | 5.4 / 5.3 | clean; 11 pops, all planned | not uploaded (token expired) | short/xray |
| longitude | A Carpenter Beat the Astronomers | 67.5 s | 3.63 | -15.0 LUFS / -1.4 dBFS | 5.6 / 5.7 | clean after one fix (frozen street hold); 10 pops, all planned | not uploaded (token expired) | short/longitude |

Nothing was uploaded: the YouTube token expired before this batch (`invalid_grant`). To catch up, run
`python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then
`python scripts/youtube_upload.py pending`. That uploads every finished short still waiting, all private, including
the five above and any older ones (niagara, niagaracut, walkie). Then set each custom thumbnail in Studio from
`out/<name>/thumbnail.jpg` (the frames are listed in each `shorts/<name>/RESULT.md`).
The verifier scores stayed under 6 for every short. Golden hour, lighting and depth were the weakest areas
throughout; the fixes not done are listed in each RESULT.md.
