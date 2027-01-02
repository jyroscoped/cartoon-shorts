# What makes our shorts work: evidence log

Updated at every Phase R review (AUTOMATE.md), before a new batch is planned. Raw numbers are in `metrics.csv`, one
note per review in `reviews/`. What each short *is* (hook, title, era, mechanism...) is in `shorts/<name>/features.json`.

**Rule: observe first, change later.** Nothing here changes the scripts or AUTOMATE.md until a pattern reaches
`confirmed`. Until then it is only written down.

## What counts
- Only shorts made by this pipeline (they have `shorts/<name>/UPLOAD.json`). Not counted: "Top 5 Richest Rappers"
  (2024, made another way).
- Only **public** shorts. For stayed % and average % viewed a short counts as evidence once it has a reading at 48 h or
  later with **500+ views** (stayed % moves under 2 points after the first 200 views). A short under 500 views at 48 h
  counts from day 7 if it has 100+ views. Views are compared at 48 h. Always record the publish time and `age_h`.
  (Reviews up to 2026-12-30 used "mature" = 7 days public.)
- Primary metric: **stayed to watch %** (Studio "How viewers engaged": stayed vs swiped away). This is the Shorts feed's
  own signal.
- Secondary metrics: views at 48 h, average % viewed, likes per 100 views, subscribers gained.
- Thumbnail metric: **thumbnail click-through rate** (Advanced mode, "Thumbnail impressions" and "Thumbnail
  click-through rate"; one row per short per review in `thumbnails.csv`). It measures the places outside the Shorts
  feed (search, home, channel, subscriptions). Compare only shorts with 50+ thumbnail impressions. Why it matters and
  what a good thumbnail looks like: "Why thumbnails matter" in `docs/review.md`.

## Feature labels (fixed vocabulary for `features.json` "labels")
| label | values |
|---|---|
| hook_type | year-opener ("In 1983, ..."), surprising-claim ("The first passenger ... was a sheep"), famous-thing-flaw ("London's most famous sound ... broken"), question, number |
| title_style | pun, paradox, character, statement, question |
| ending_type | callback-twist, absurd-fact, number-fact |
| year / place / mechanism | the story's year (start), country, physics mechanism (one or two words) |
| danger_or_death | true if the story involves danger, war, explosions or deaths |
| animal_character | true if an animal is a main character |
| thumb_source | auto (YouTube-picked frame), frame (a frame we chose), custom (a designed image) |
| thumb_subject | face (character close-up), character (whole figure), object, scene |
| thumb_face_emotion | shock, fear, joy, anger, calm, none |
| thumb_text | none, or the number of words on it |
| thumb_palette | bright-contrast, warm, cool, dark, muted |
| variant | v1 (default rules; no label = v1), v2 (TEST-MODE before 2026-12-15), v3 (TEST-MODE from 2026-12-15, `docs/test-mode.md`), v2-cut / v3-cut (30-45 s cut of that parent) |
| opening_subject | doer (a person, crowd, animal or moving contraption is biggest in the first 2 s), static (a building, ship, aircraft, statue or landscape is) |

Automatic fields (from `scripts/short_features.py`): title words, hook words and seconds, script words, duration, words/s,
verifier overall per round. A new label may be added when a review suspects it matters. Backfill it for every short.

## Evidence ladder
| status | meaning | allowed effect |
|---|---|---|
| noted | an idea found by looking back over old data, in any amount | none: it can be picked for the next test |
| testing | named before the shorts are built, and alternated short by short | only the alternation itself |
| confirmed | meets the test bar below | implement it (see below) |
| rejected | the test reached 12 per side and missed the bar | none: keep what is simpler |
| implemented | changed in scripts/AUTOMATE.md (commit hash) | check the next batch that counts as evidence |
| kept / reverted | the next batch did (not) do better on the primary metric | revert if worse |

**Test bar (since 2026-12-30).** Test one feature at a time, named here before the shorts are built, alternated short by
short, **12 per side**. It is confirmed at a **mean stayed % gap of 4 points or more with one-sided p <= 0.10** (permutation
test on the means). Read the result once, at 12 per side, not at every review. Before confirming, check that publish hour,
publish day or one viral outlier does not explain it.
- Patterns found by looking back are only ideas for the next test, however large they look: narration speed against stayed %
  fell from a correlation of +0.59 (p 0.002) to +0.14 when 13 more shorts came in.
- Never change a rule because of one short, or one pair, unless the gap in stayed % is over 15 points and it repeats. liberty
  and libertycut open on the same sentence and stayed 57.8 % and 44.3 %.
- Why the old bar went (8 mature shorts, a 10-point gap in medians, 2 reviews, 2 batches): in simulation it noticed a real
  10-point effect only about half the time and a real 5-point effect about 5 % of the time. This one notices 5 points about
  65 % and 8 points about 94 % of the time, with about 6 % false alarms (`research_notes/2026-12-30 swarm/2_statistics.md`).

**Implementing a confirmed pattern.** Change one thing per batch, so the next batch shows whether it worked. Write the
rule into the right place (Phase 1 topic scoring, Phase 2 beat formula, title rules in `youtube_upload.py`, look
rules...), record the commit here, and set the status to `implemented`.

## Patterns
| # | pattern | feature | status | evidence (review: data) |
|---|---|---|---|---|
| 1 | Opening on a big static thing loses more viewers at the swipe than opening on a doer | opening_subject | noted (tested only in TEST-MODE v3) | 2026-12-15b: v1 stayed median 60.0 % (11 static) vs 65.7 % (12 doer), p about 0.10; under the 10-point bar; labelled after seeing the results. 2026-12-16: weigh (opens on a diagram card) 43.5 %: static 59.9 % (12) vs doer 65.7 % (12), still under the bar. 2026-12-30, mature only: 60.5 % (14) vs 65.6 % (15), still under the bar |
| 2 | Famous subjects hold viewers longer but do not stop the swipe | subject known by name | noted | 2026-12-15b: v1 average viewed median 75 % (5 famous) vs 60.5 % (18); stayed 59.8 vs 63.8 % |

## Reviews
| date | mature shorts | summary |
|---|---|---|
| 2026-12-03 | 0 of 5 | Baseline only. All five went public about 10 minutes before the review (2026-12-02 21:38-21:45 PST). See `reviews/2026-12-03.md`. |
| 2026-12-03 (16:44 UTC) | 0 of 8 | Batch 2 public since 08:07 PST. bigben 1,236 / gimli 675 / whale 200 views, all ~60 % stayed; balloon, pisa and batch 2 barely shown. Nothing new on the ladder. See `reviews/2026-12-03b.md`. |
| 2026-12-04 | 0 of 9 public | Batch 1 feed-tested trio flattened (bigben 1,181 / whale 1,148 / gimli 916, all 61-62 % stayed; avg % viewed 65 / 60 / 45). Six public shorts still not shown in the feed. Noted only; nothing on the ladder. See `reviews/2026-12-04.md`. |
| 2026-12-05 | 0 of 13 public | Feed tested franklin (65.5 % stayed), chicago (56.2 %), honeymoon (51.0 %, 6 h) and wave (10 min). Nothing mature, nothing on the ladder. See `reviews/2026-12-05.md`. |
| 2026-12-06 | - | Skipped: Chrome extension did not respond, Studio not read. See `reviews/2026-12-06.md`. |
| 2026-12-07 | 0 of 16 public | Ten shorts feed-tested (~1,000 views each, 52-67 % stayed); six published in the same minute as others still at 2-9 views (publish timing, noted only). Nothing on the ladder. See `reviews/2026-12-07.md`. |
| 2026-12-10 | 9 of 22 public (3 with data) | First mature shorts: bigben 62.0 / whale 60.0 / gimli 63.0 % stayed; the other six mature shorts were never shown. Feed-tested shorts still cap at ~1,000-1,260 views. All 12 private shorts now scheduled by the user. Nothing on the ladder. See `reviews/2026-12-10.md`. |
| 2026-12-13 | 13 of 28 public (7 with data) | franklin 65.5 / chicago 57.0 / honeymoon 52.6 / wave 64.6 % stayed join bigben / whale / gimli: median 62.0 %, all capped at ~1,000-1,260 views. Bar point 1 not met (7 < 8). Nothing on the ladder. See `reviews/2026-12-13.md`. |
| 2026-12-14 | 15 of 30 public (9 with data) | magdeburg 59.7 / sledge 66.7 % stayed: 9 mature with data, median 62.0 %, bar point 1 met. Every split (hook type, ending) differs by under 3 points. Nothing on the ladder. See `reviews/2026-12-14.md`. |
| 2026-12-15 | 16 of 31 public (10 with data) | trumpets 53.8 % stayed (388 views) became mature: 10 mature with data, median 61.0 %. Title and ending splits differ by under 3 points. Nothing on the ladder. See `reviews/2026-12-15.md`. |
| 2026-12-15b | all 24 feed-tested shorts read (not only mature) | TEST-MODE check: liberty (v2) 57.9 % stayed, 91 % viewed, 1,036 views against v1 medians 62.0 / 65 / 1,053. Two patterns noted; TEST-MODE revised to v3. See `reviews/2026-12-15b.md`. |
| 2026-12-16 | check-up, not a full review | weigh 43.5 % and libertycut 43.7 % stayed: the two lowest so far, both open on a static picture. apollo 65.4 % stayed and 90 % viewed, but only 223 views. Nothing confirmed. See `reviews/2026-12-16.md`. |
| 2026-12-30 | 43 of 49 public (36 with data) | Mature median 61.9 % stayed, 1,047 views; ceiling still ~1,300. Newer shorts get shown less (900+ views: 9 of 20 since 12-14, 16 of 20 before). 12 live thumbnails are not the ones we chose. Nothing confirmed. See `reviews/2026-12-30.md`. |
| 2026-12-31 | 45 of 49 public (40 count as evidence) | 19 h after the last review, nothing published in between, no short gained more than 2 views. First read with the 48 h rule: median 63.4 % stayed (the rise is the rule, not the shorts). Nothing confirmed. Backlog cap: 8 private, so no batch planned. See `reviews/2026-12-31.md`. |
| 2027-01-01 | no new ones | 24 h after the last review, nothing published in between, no new evidence. Backlog cap: 10 private, so no batch planned. See `reviews/2027-01-01.md`. |
