# Batch of 4 shorts (BATCH PLAN, FULL AUTO, MODE auto, 2026-12-30)
Variant: v1 (default rules; the start line had no TEST-MODE)

## Phase 0: this machine
Unchanged since `batches/2026-12-15b.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed with two
warnings: no git identity (commits use `-c user.name=Claude`), and the YouTube token is expired or revoked, so uploads wait
until the user runs `python scripts/youtube_upload.py auth --no-browser`. Still waiting from earlier batches: benz, jumbo,
jumbocut, lawnchair (their publish queue is in `batches/2026-12-15b.md`).

## Phase R
Run: `analytics/reviews/2026-12-30.md`. 36 mature shorts with data, median 61.9 % stayed. Nothing confirmed, so no change
made. The batch again varies hook type, title style and ending. Thumbnails: check the live picture after setting one.

## Phase 1: topics (suggest 7; score out of 10: visual / analogy / jokes / kit fit / freshness, average)
| Topic | Physics | Era, place | Vis | Ana | Jokes | Kit | Fresh | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| Blondin cooks an omelette on a tightrope over the Niagara gorge ([Wikipedia](https://en.wikipedia.org/wiki/Charles_Blondin), [plus.maths](https://plus.maths.org/content/walking-tightrope)) | rotational inertia | 1859, Niagara | 10 | 9 | 10 | 7 | 8 | 8.8 | yes (blondin) |
| De Mestral's burr-covered dog leads to Velcro ([Wikipedia](https://en.wikipedia.org/wiki/George_de_Mestral), [APS](https://www.aps.org/apsnews/2004/02/death-george-mestral-velcro)) | hooks and loops, shared load | 1940s, Switzerland | 8 | 9 | 9 | 8 | 8 | 8.4 | yes (velcro) |
| Otis has his own elevator rope cut ([Wikipedia](https://en.wikipedia.org/wiki/Elisha_Otis), [PBS](https://www.pbs.org/wgbh/theymadeamerica/whomade/otis_hi.html)) | spring and ratchet brake | 1854, New York | 8 | 8 | 8 | 9 | 8 | 8.2 | yes (otis) |
| Slinky falls off a shelf ([Wikipedia](https://en.wikipedia.org/wiki/Slinky)) | springs, waves | 1943, Philadelphia | 8 | 8 | 8 | 8 | 8 | 8.0 | no: same decade as velcro, spring like otis |
| Allen pedals the Gossamer Albatross to France ([Wikipedia](https://en.wikipedia.org/wiki/MacCready_Gossamer_Albatross), [Caltech](https://magazine.caltech.edu/post/people-powered-flight)) | lift, wing loading | 1979, English Channel | 9 | 8 | 8 | 6 | 8 | 7.8 | yes (albatross) |
| Citicorp Center's hidden bolts ([Wikipedia](https://en.wikipedia.org/wiki/Citicorp_Center_engineering_crisis)) | wind load at the corners | 1978, New York | 8 | 7 | 6 | 9 | 8 | 7.6 | no: lower score; mostly secondary sources |
| Ferris's first wheel ([Wikipedia](https://en.wikipedia.org/wiki/Ferris_Wheel_(1893))) | tension spokes | 1893, Chicago | 9 | 7 | 7 | 7 | 7 | 7.4 | no: Chicago used before; the bicycle-wheel claim is unsourced |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Sentence 1 | Hook type | Title style | Ending | Words | Voice |
|---|---|---|---|---|---|---|---|
| blondin | Breakfast on a Tightrope | This man once cooked an omelette on a tightrope, high above the Niagara River. | surprising-claim | statement | callback-twist | 244 | 62.9 s |
| velcro | The Dog Behind Velcro | What if the best idea of your life was stuck to your dog? | question | character | callback-twist | 266 | 65.6 s |
| albatross | He Pedalled a Plane to France | In 1979, a man pedalled from England to France. Through the air. | year-opener | statement | absurd-fact | 256 | 65.6 s |
| otis | Going Down? Not This Time | Early elevators had one small flaw. | famous-thing-flaw | pun | callback-twist | 245 | 63.1 s |

velcro and albatross are a few words over the 215-255 target, but their voices fit 55-70 s.
Sources not opened directly (search excerpts only): the Smithsonian and SI Vault pages on Blondin, Time on MacCready.

Status: approved by score (FULL AUTO, auto mode) on 2026-12-30. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | blondin | Breakfast on a Tightrope | BlondinShort | short/blondin | done |
| 2 | velcro | The Dog Behind Velcro | VelcroShort | short/velcro | done |
| 3 | albatross | He Pedalled a Plane to France | AlbatrossShort | short/albatross | done |
| 4 | otis | Going Down? Not This Time | OtisShort | short/otis | done |

## Run summary (2026-12-31)
| Short | Length | Voice speed | Loudness | Look score (round 1, round 2) | QA | Upload | Thumbnail |
|---|---|---|---|---|---|---|---|
| blondin | 63.7 s | 3.88 w/s | -15.0 LUFS | 5.5, 6.1 | clean | private, 2026-12-31 | NOT set: frame 26, `out/blondin/thumbnail.jpg` |
| velcro | 66.5 s | 4.05 w/s | -15.0 LUFS | 6.6, 6.9 | clean | private, 2026-12-31 | NOT set: frame 60, `out/velcro/thumbnail.jpg` |
| albatross | 66.5 s | 3.90 w/s | -15.0 LUFS | 6.0, 6.6 | clean | private, 2026-12-31 | NOT set: frame 1648, `out/albatross/thumbnail.jpg` |
| otis | 64.0 s | 3.88 w/s | -15.0 LUFS | 6.4, 6.4 | clean | private, 2026-12-31 | NOT set: frame 884, `out/otis/thumbnail.jpg` |

- Uploads: all eight waiting shorts (benz, jumbo, jumbocut, lawnchair, blondin, velcro, albatross, otis) went up PRIVATE on 2026-12-31.
- Backlog: eight finished shorts are not public, over the cap of 6. This batch was planned before that rule.
- albatross and otis: the frames look round 2 called broken were fixed afterwards, judged by eye and not scored again. Details in each `RESULT.md`.
- Studio review: 12 public shorts show another thumbnail than the chosen one (flop, mach, niagara, niagaracut, walkie, longitude,
  hatch, rubber, condenser, stethoscope, tinfoil, xray). Ten were fixed on 2026-12-31 and show on the public channel page; tinfoil and xray were refused (429
  `uploadRateLimitExceeded`, again an hour later). Still to set: tinfoil, xray and the eight private ones.
- Duplicates: none. Studio's 57 shorts match the 57 `UPLOAD.json` records one to one.

## Next run (FULL AUTO, COUNT 2, 2026-12-31): nothing planned
- **Backlog cap:** eight finished shorts are private and the cap is 6, so COUNT 2 became 0. Two new shorts fit once at least
  four of the eight are public.
- The eight were uploaded PRIVATE on 2026-12-31. Links are in each `RESULT.md`.
- Phase R: `analytics/reviews/2026-12-31.md`. Nothing confirmed, no rule changed.
- Thumbnails: NOT set for the eight (and still wrong on tinfoil and xray). YouTube refused with 429 `uploadRateLimitExceeded` at 17:30
  and again at 18:32 PST on 2026-12-31, after taking ten. Try again a day later, stop at the first refusal.
