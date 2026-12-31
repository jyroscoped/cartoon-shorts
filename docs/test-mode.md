# TEST-MODE: the v3 rules (opt-in only)
Part of AUTOMATE.md. **Read and apply this file only when the user's start line ends with `TEST-MODE`**, for example
`Follow AUTOMATE.md in FULL AUTO mode. COUNT: 4. TEST-MODE.` Without that word on the start line, never read or apply
anything here: the default (v1) rules in AUTOMATE.md and `docs/*.md` run unchanged.

Where a rule here conflicts with AUTOMATE.md, `docs/plan.md`, `docs/review.md`, `docs/full-auto.md` or `~/kit/SKILL.md`,
this file wins for the TEST-MODE run only. Every rule not mentioned here stays as it is (look, mix, QA, private-only
uploads, safety stops, git workflow).

Why these rules: `reports/YouTube Shorts growth patterns.md` (research of 2026-12-08). In short: every short the feed
tested stopped at about 1,000-1,260 views with 52-67 % stayed; six shorts published in bursts were never tested; the
payoff lands at ~60 s while viewers leave at ~41 s; niche hits sell a familiar or high-stakes subject with a twist.

**v3 revision (2026-12-15,** `analytics/reviews/2026-12-15b.md`**).** The first v2 short (liberty) held its viewers far better
than v1 (91 % average viewed against a v1 median of 65 %) but more people swiped it away (57.9 % stayed against 62.0 %),
and it stopped at the same ~1,000 views. So v3 keeps what holds viewers (early payoff, a subject people know) and changes
what they see and hear first: sections 3, 4 and 5. These changes are a test built on 24 shorts, not a proven pattern.

## Variant label (every TEST-MODE short)
- Shorts planned in TEST-MODE from 2026-12-15 on are **variant v3**. **v2** is the earlier TEST-MODE (liberty, apollo,
  niagara, walkie and the cuts libertycut, niagaracut): never relabel those. Everything else is v1. Write
  `Variant: v3 (TEST-MODE)` in the header of `BATCH.md`, add a `variant` column to the queue table, and set
  `"variant": "v3"` in the `labels` of each short's `features.json` (v1 shorts: `"variant": "v1"`, or no label).
- **Mismatch rule.** (A line without TEST-MODE that reaches a `v3` row stops: that rule is in AUTOMATE.md and
  `docs/full-auto.md`.) A line **with** TEST-MODE that reaches a `v1` row builds it with the v1 content rules (its script is already approved) but
  uses the TEST-MODE title and publish-queue rules below; it stays labelled v1.

## 1. Publish queue and spacing (planning and after every upload)
Uploads stay PRIVATE through `scripts/youtube_upload.py`; you never publish, schedule or change visibility. You only
plan the slots; the user publishes by hand.
- Keep a `## Publish queue` table at the end of `BATCH.md`: `| slot (PT) | name | title | variant | status |`, status
  `waiting` / `published` (the user or a review marks published). After each upload add the short to the next free slot
  and write `PUBLISH_AT: <slot>` into `shorts/<name>/RESULT.md`.
- Slots: **10:00 PT and 18:00 PT** each day (8 h apart; 18:00 PT = 21:00 ET, inside the evening window the 2026
  timing studies favour). So never two shorts less than **8 h** apart, **at most 2 per calendar day (PT)**, never
  between 21:00 and 05:00 PT. Fill the slots in queue order; never use the verifier score to choose one.
- **Studio is the truth.** The user also schedules shorts in Studio, at times outside the two slots. Before writing or
  changing the queue, read Content > Shorts in Studio (read only; a scheduled row shows its time in the Visibility
  popup, close it without saving). Copy those shorts into the table at their Studio times with status
  `scheduled in Studio`, never move them, and put other shorts only in slots at least 8 h from every one of them. The
  limit of 2 per day counts them too. If Studio cannot be read, say so above the table.
- Already-private shorts from earlier batches (oldest first) go into the queue before new ones. Never queue a short
  in the same slot as another, and never suggest publishing several at once.
- Never delete and re-upload a short that stalled. Its story may come back later as a new cut with a new hook.
- End every run summary with the next 6 slots: "Publish exactly one short per slot: <slot> <name> ...".

## 2. How many shorts (planning)
The backlog cap in `docs/plan.md` applies (6 minus the shorts finished or queued but not yet public, no minimum). Use the
saved time on the hook step in section 4.

## 3. Topic scoring (replaces the Phase 1 scoring in `docs/plan.md`)
Research `suggest <COUNT + 3>` true stories as before (visible physical cause and effect, everyday analogy, twist), and
score each:
- **Appeal (0-10):** does the story hinge on something a 14-year-old US viewer already knows by name (a landmark,
  food, brand, body part, famous ship, war, everyday object) or on high stakes (risk of death, disaster, huge money, a
  race against time)? A known subject is a reason to keep watching, not a reason to stop scrolling, so it no longer
  counts double.
- **Action (0-10):** is the core of the story a person, crowd, animal or moving contraption **doing something strange you
  could film** (a wagon with a sail racing horses, 200 monks jumping at once, a man shipping ice to the tropics)? A thing
  that merely has a surprising property (a statue that changed colour, a plane that grows) scores 4 or less, unless the
  story has a doer who can carry the opening.
- **Hook test (pass/fail):** can the strange action be said in one sentence of at most 16 words that names who or what
  does it? Write that line in the table. Fail = rejected.
- Visual, analogy and kit fit (0-10) as before. **Rank = Appeal + Action + visual + analogy + kit fit.** Freshness and
  jokes are tiebreakers only. Reject a topic that scores under 6 on Action, or that needs more than 8 s of setup before
  the surprise makes sense.
- "Never repeat" applies to the same story only: a new story on a subject or mechanism that already got tested is
  allowed. Era, place and mechanism should still vary inside a batch.
- Phase R patterns still steer only when `confirmed`, as in `analytics/PATTERNS.md`.

## 4. Script rules (replace the beat formula and length in `docs/plan.md` Phase 2)
- **Sentence 1** shows **someone or something doing the strange thing**: a doer, a physical verb, and the odd object or
  result, e.g. "Two hundred monks once jumped at exactly the same moment." At most 16 words, with the strange action
  spoken within the first 3 s. It is not a description ("Lady Liberty used to be shiny penny brown"), a statistic
  ("Thirty centimetres.") or a fact about a famous place. Shorter is not better by itself: on our own shorts hook length
  (8-23 words) had no link to stayed %. A short date may open the sentence if the action still lands in 3 s. Write 3
  candidate first sentences in `SCRIPT.md`; pick the one with the strangest action you can picture, and say why in one
  line.
- **Payoff by 60 %:** the answer to the hook (the core reveal) is spoken by about 60 % of the runtime (about 38 s of
  a 64 s short). The last 10 s add a second twist or consequence, not the first reveal.
- **No fixed phrases.** Beat roles stay (hook, setting, escalation, snap, reversal, physics analogy, consequence,
  ending), but "Luckily ... / Unluckily ..." and "You see," may each be used in at most 1 short in 3 of the batch.
  Consecutive shorts in a batch use different opening constructions and different ending types (callback-twist,
  absurd-fact, number-fact).
- Length stays 215-255 words / 55-70 s for the main version (the short cut is a test, section 7).
- Add to `features.json` labels: `"variant": "v3"`, `"hook_words": <n>`, `"payoff_s": <seconds>`.

## 5. First 3 seconds (Phase 4, story.ts and the first shot)
- Frame 0 is **already moving** and shows the doer **in the middle of the strange action**. Never an establishing wide
  shot, title card, diagram card (scales, map, chart), slow fade-in or black. The establishing shot, if any, comes after the hook.
- **The biggest thing in frame for the first 2 s is the doer or the moving contraption**, readable at phone size (check
  the still at about 150 px wide). A building, ship, aircraft, statue, waterfall or landscape is the background, never
  the subject on its own. If the story is about a landmark, open on a person doing the strange thing to it, close up,
  with the landmark behind them.
- What is on screen matches sentence 1: the action is seen happening as it is said, not only described.
- The verifier in Phase 5 also gets stills at 0, 1 and 2 s and the hook timing. It fails the short (counts as an area
  below 5, so round 2 runs) if a static object, building or landscape dominates those stills, if the doer is not readable
  at 150 px wide, or if the strange action is spoken later than 3 s.
- Write `"first_frame_subject": "<what frame 0 shows>"` and `"opening_subject": "doer"` or `"static"` (what is biggest in
  the first 2 s) into `features.json` labels.

## 6. Title and metadata (Phase 6 step 4, before uploading)
Run `python scripts/youtube_upload.py meta <name>`, then edit `shorts/<name>/youtube.json` before the upload:
- **Title:** at most 50 characters, names the concrete subject (proper noun or familiar object) and states the twist or
  asks the question, e.g. "Why Big Ben's Bell Is Cracked", "A Sheep Flew Before Any Human". No pun-only title that hides
  the subject. **Remove the " #Shorts" suffix.** Update the `# "Title"` line of `SCRIPT.md` to match.
- **Description:** first line is a plain sentence restating the hook with the subject, year and place. Keep the
  originality line and the sources. The hashtag line may stay.
- **Tags:** keep the fixed ones and add 2-3 topic tags (subject, place, mechanism).

## 7. Length test: paired short cuts (A/B)
- In BATCH PLAN, for the first **1-2** scripts of the batch also write a **short cut**: folder `<name>cut`, its own
  `SCRIPT.md` with 110-150 words (hook, one escalation, payoff, ending button), target 30-45 s, same facts and sources,
  same sentence 1. Add it to the queue right after its parent with `variant` `v3-cut`.
- Build it with `bash scripts/new_short.sh <name>cut <name>` (prev = its parent, not the last done row) so it reuses
  the parent's world, cast and hero; re-time `story.ts` to the new voice. Phases 3-6 as usual.
- In the publish queue, put the parent and its cut at least **24 h** apart, and alternate which goes first between
  pairs. Write `"variant": "v3-cut", "pair": "<parent name>"` into the cut's `features.json` labels.

## 8. Review additions (Phase R, `docs/review.md`)
- Also read every v2 and v3 short at **48 h** after publishing (views plateau by about 12 h) and log it as a normal
  `metrics.csv` row with note `48h`. A short **escaped** when its 48 h views are at least 2x the channel median.
- In `analytics/reviews/<date>.md` add a **v1 vs v2 vs v3** table: median stayed %, median average % viewed, median 48 h views,
  escaped count. For
  the cut pairs: both stayed %, average % viewed and 48 h views side by side.
- **Revert test (decided in advance, repaired 2026-12-30):** judge v3 once 12 v3 shorts (no cuts) have a 48 h reading, on
  mean stayed %, with average % viewed second. Do not use views: they do not follow quality here, and the old test passed
  74 % of the time even with no effect. Compare with v1 shorts published since 2026-12-17, because stayed % has been rising
  over time without any rule change. v3 passes if its mean stayed % is at least 4 points higher with one-sided p <= 0.10
  (as in `analytics/PATTERNS.md`): recommend making v3 the default. If it is lower than v1, write "v3 failed the revert
  test" in `PATTERNS.md` and tell the user to stop using TEST-MODE. In between, write "undecided" and tell the user.
- The publish-spacing rule is distribution hygiene, not a content pattern: it does not need the PATTERNS.md ladder.
