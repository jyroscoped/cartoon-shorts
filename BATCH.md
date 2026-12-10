# Batch of 2 shorts + 1 cut (BATCH PLAN, FULL AUTO, MODE auto, TEST-MODE, 2026-12-09)
Variant: v2 (TEST-MODE)

## Phase 0: this machine
Unchanged since `batches/2026-12-08b.md` (Ryzen 5 4500U, 16 GB, integrated GPU). `pipeline.sh preflight` passed
(YouTube token 6.7 days old: expires within a day; uploads after that wait for `auth --no-browser`).

## COUNT
Asked 3. TEST-MODE cap: 6 minus uploaded shorts still waiting = 6 - 12 (Studio on 2026-12-09: 8 scheduled by the user
for Dec 9-12, 4 private: kingfisher, frogs, weigh, chariot) -> floor 2. COUNT lowered to 2; the first script also gets
a short cut (test-mode section 7), so 3 builds.

## Phase R
Not re-run: 0 public shorts are mature yet (the first day-7 window opens 2026-12-09 21:40 PST, after this plan), and
the last review (2026-12-07) found nothing on the ladder. Studio's Shorts list was read (read-only) for the cap above.

## Phase 1: topics (suggest 5, TEST-MODE scoring: Rank = Appeal x 2 + Vis + Ana + Kit)
| Topic | 10-word hook | Physics | Era, place | App | Vis | Ana | Kit | Rank | Picked |
|---|---|---|---|---|---|---|---|---|---|
| The Statue of Liberty was copper-brown; the green patina that replaced it is armour, and in 1906 Congress nearly painted it ([NPS](https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm), [History.com](https://www.history.com/news/statue-of-liberty-green-color-change)) | "Lady Liberty used to be shiny penny brown." (8) | copper oxidation, protective patina | 1886-1906, USA | 9 | 9 | 9 | 7 | 43 | yes (+ cut) |
| Apollo 13: square filters, round holes; Houston's duct-tape adapter saves the crew from their own CO2 ([NASA ALSJ](https://www.nasa.gov/history/alsj/a13/a13_LIOH_Adapter.html), [NASA SP-350](https://www.nasa.gov/wp-content/uploads/static/history/SP-350/ch-13-3.html)) | "Apollo 13's crew was poisoning itself just by breathing." (9) | CO2 absorption (chemical filter) | 1970, space | 9 | 7 | 8 | 6 | 39 | yes |
| Archimedes catches a cheating goldsmith with a bathtub ([Wikipedia: Eureka](https://en.wikipedia.org/wiki/Eureka_(word))) | "A bathtub proved a king's golden crown was fake." (9) | buoyancy, displacement | c. 250 BC, Greece | 7 | 9 | 9 | 7 | 39 | no: the story is a later legend (Vitruvius), not a sourced true story |
| Hoover Dam: one solid pour would need 125 years to cool, so 582 miles of pipe were buried in it ([NRMCA](https://www.nrmca.org/america250/hoover-dam/), [ASCE](https://www.asce.org/about-civil-engineering/history-and-heritage/historic-landmarks/hoover-dam)) | "Hoover Dam's concrete would have needed 125 years to cool." (10) | heat of hydration, cooling | 1933-35, USA | 7 | 7 | 8 | 6 | 35 | no: lower rank; USA twice already |
| The Eiffel Tower grows in summer and leans away from the sun ([Tour Eiffel](https://www.toureiffel.paris/en/news/history-and-culture/why-does-eiffel-tower-change-size)) | "The Eiffel Tower grows taller every summer." (7) | thermal expansion | 1889, France | 9 | 8 | 9 | 7 | 42 | no: sources disagree on the size (a few mm vs 15 cm), and the story has no person or event |

## Phase 2: scripts (approved by score; `shorts/<name>/SCRIPT.md` with sourced facts)
| Short | Title | Sentence 1 | Hook type | Ending | Words | Est. at 3.8 w/s | Payoff at |
|---|---|---|---|---|---|---|---|
| liberty | Why the Statue of Liberty Turned Green | Lady Liberty used to be shiny penny brown. | surprising-claim (statement) | callback-twist | 253 | 66.6 s | 52 % |
| libertycut | The Statue of Liberty Wasn't Always Green | (same) | surprising-claim | callback-twist | 119 | 31.3 s | 70 % (cut) |
| apollo | How Duct Tape Saved Apollo 13 | Apollo 13's crew was poisoning itself just by breathing. | high stakes (surprising-claim) | number-fact | 251 | 66.1 s | 59 % |

No "Luckily / Unluckily" or "You see," in any script. Openings differ ("X used to be Y" vs "X was doing Y").

Status: approved by score (FULL AUTO, auto mode) on 2026-12-09. Ready for BATCH BUILD.

## Queue
| # | name | title | composition | branch | variant | status |
|---|---|---|---|---|---|---|
| 1 | liberty | Why the Statue of Liberty Turned Green | LibertyShort | short/liberty | v2 | done, https://youtube.com/shorts/xPwFwy4xMPY (private) |
| 2 | libertycut | The Statue of Liberty Wasn't Always Green | LibertycutShort | short/libertycut | v2-cut | done, https://youtube.com/shorts/vI757xpuJ0c (private) |
| 3 | apollo | How Duct Tape Saved Apollo 13 | ApolloShort | short/apollo | v2 | done, https://youtube.com/shorts/ahqwyIotLK8 (private) |

## Publish queue
Slots 10:00 and 18:00 PT, at most 2 a day. Starts on 2026-12-13 because the user already scheduled shorts through
2026-12-12 in Studio (their times are not in this table). weigh (highest verifier overall, 6.0) takes the next Thursday slot.
| slot (PT) | name | title | variant | status |
|---|---|---|---|---|
| 2026-12-13 10:00 | kingfisher | Fixed by a Bird | v1 | waiting |
| 2026-12-13 18:00 | frogs | The Frog That Wasn't Electric | v1 | waiting |
| 2026-12-14 10:00 | chariot | A Wagon Gone With the Wind | v1 | waiting |
| 2026-12-17 10:00 | weigh | How Heavy Is the Earth? | v1 | waiting |
| 2026-12-18 10:00 | liberty | Why the Statue of Liberty Turned Green | v2 | waiting |
| 2026-12-19 18:00 | libertycut | The Statue of Liberty Wasn't Always Green | v2-cut | waiting |
| 2026-12-20 10:00 | apollo | How Duct Tape Saved Apollo 13 | v2 | waiting |

## Summary (BATCH BUILD, FULL AUTO, TEST-MODE v2, finished 2026-12-09)
| # | name | variant | duration | w/s | LUFS | true peak | QA | verifier r1 / r2 | upload (private) | thumbnail |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | liberty | v2 | 65.8 s | 3.95 | -15.0 | -1.4 dBFS | clean, 20 planned pops | 5.0 / 5.75 | https://youtube.com/shorts/xPwFwy4xMPY | frame 708, set |
| 2 | libertycut | v2-cut | 33.6 s | 3.74 | -15.0 | -1.4 dBFS | clean, 23 planned pops | (liberty's look) | https://youtube.com/shorts/vI757xpuJ0c | frame 690, set |
| 3 | apollo | v2 | 64.5 s | 4.00 | -15.0 | -1.4 dBFS | clean, 8 planned pops | 4.9 / 5.5 | https://youtube.com/shorts/ahqwyIotLK8 | frame 1330, set |

Notes: all three are private; nothing was scheduled or published. `audio/pisa/`,
`scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` stay untracked. Recurring verifier gaps: motivated light
pools with bloom, surface wear textures, distinct supporting characters (engine-wide work for a later batch).

Publish exactly one short per slot: 2026-12-13 10:00 kingfisher, 2026-12-13 18:00 frogs, 2026-12-14 10:00 chariot,
2026-12-17 10:00 weigh, 2026-12-18 10:00 liberty, 2026-12-19 18:00 libertycut (then 2026-12-20 10:00 apollo).
