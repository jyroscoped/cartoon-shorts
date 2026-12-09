# TEST-MODE: the v2 rules (opt-in only)
Part of AUTOMATE.md. **Read and apply this file only when the user's start line ends with `TEST-MODE`**, for example
`Follow AUTOMATE.md in FULL AUTO mode. COUNT: 4. TEST-MODE.` Without that word on the start line, never read or apply
anything here: the default (v1) rules in AUTOMATE.md and `docs/*.md` run unchanged.

Where a rule here conflicts with AUTOMATE.md, `docs/plan.md`, `docs/review.md`, `docs/full-auto.md` or `~/kit/SKILL.md`,
this file wins for the TEST-MODE run only. Every rule not mentioned here stays as it is (look, mix, QA, private-only
uploads, safety stops, git workflow).

Why these rules: `reports/YouTube Shorts growth patterns.md` (research of 2026-12-08). In short: every short the feed
tested stopped at about 1,000-1,260 views with 52-67 % stayed; six shorts published in bursts were never tested; the
payoff lands at ~60 s while viewers leave at ~41 s; niche hits sell a familiar or high-stakes subject with a twist.

## Variant label (every TEST-MODE short)
- Shorts planned in TEST-MODE are **variant v2**; everything else is v1. Write `Variant: v2 (TEST-MODE)` in the header
  of `BATCH.md`, add a `variant` column to the queue table, and set `"variant": "v2"` in the `labels` of each short's
  `features.json` (v1 shorts: `"variant": "v1"`, or no label).
- **Mismatch rule.** A BATCH BUILD or FULL AUTO line **without** TEST-MODE that reaches a `v2` row stops: in BATCH BUILD
  tell the user "this row is v2: re-run with TEST-MODE"; in FULL AUTO end the run with that line in the summary. A line
  **with** TEST-MODE that reaches a `v1` row builds it with the v1 content rules (its script is already approved) but
  uses the v2 title and publish-queue rules below; it stays labelled v1.

## 1. Publish queue and spacing (planning and after every upload)
Uploads stay PRIVATE through `scripts/youtube_upload.py`; you never publish, schedule or change visibility. You only
plan the slots; the user publishes by hand.
- Keep a `## Publish queue` table at the end of `BATCH.md`: `| slot (PT) | name | title | variant | status |`, status
  `waiting` / `published` (the user or a review marks published). After each upload add the short to the next free slot
  and write `PUBLISH_AT: <slot>` into `shorts/<name>/RESULT.md`.
- Slots: **10:00 PT and 18:00 PT** each day (8 h apart; 18:00 PT = 21:00 ET, inside the evening window the 2026
  timing studies favour). So never two shorts less than **8 h** apart, **at most 2 per calendar day (PT)**, never
  between 21:00 and 05:00 PT. Put the strongest finished short (highest verifier overall) in the next
  Thursday, Friday or Saturday slot.
- Already-private shorts from earlier batches (oldest first) go into the queue before new ones. Never queue a short
  in the same slot as another, and never suggest publishing several at once.
- Never delete and re-upload a short that stalled. Its story may come back later as a new cut with a new hook.
- End every run summary with the next 6 slots: "Publish exactly one short per slot: <slot> <name> ...".

## 2. How many shorts (planning)
`COUNT` is capped at **6 minus the number of uploaded shorts still waiting in the publish queue**, with a floor of 2.
If the cap lowers COUNT, say so in `BATCH.md`. Use the saved time on the hook step in section 4.

## 3. Topic scoring (replaces the Phase 1 scoring in `docs/plan.md`)
Research `suggest <COUNT + 3>` true stories as before (visible physical cause and effect, everyday analogy, twist), and
score each:
- **Appeal (0-10):** does the story hinge on something a 14-year-old US viewer already knows by name (a landmark,
  food, brand, body part, famous ship, war, everyday object) or on high stakes (risk of death, disaster, huge money, a
  race against time)? Obscure inventors and unknown devices score low unless the stakes are huge.
- **Hook-in-10 (pass/fail):** can the core surprise be said in at most 10 words that name that subject? Write the
  10-word line in the table. Fail = rejected.
- Visual, analogy and kit fit (0-10) as before. **Rank = Appeal x 2 + visual + analogy + kit fit.** Freshness and
  jokes are tiebreakers only. Reject a topic that needs more than 8 s of setup before the surprise makes sense.
- "Never repeat" applies to the same story only: a new story on a subject or mechanism that already got tested is
  allowed. Era, place and mechanism should still vary inside a batch.
- Phase R patterns still steer only when `confirmed`, as in `analytics/PATTERNS.md`.

## 4. Script rules (replace the beat formula and length in `docs/plan.md` Phase 2)
- **Sentence 1** states the strange outcome or the stakes in **at most 10 words** (at most 2.5 s spoken) and names the
  concrete subject, e.g. "Big Ben's famous bong comes from a crack." It never opens with a year, a place or "In
  <year>"; a date may come in sentence 2. Write 3 candidate first sentences in `SCRIPT.md`; pick the one that is the
  shortest, most concrete and most surprising, and say why in one line.
- **Payoff by 60 %:** the answer to the hook (the core reveal) is spoken by about 60 % of the runtime (about 38 s of
  a 64 s short). The last 10 s add a second twist or consequence, not the first reveal.
- **No fixed phrases.** Beat roles stay (hook, setting, escalation, snap, reversal, physics analogy, consequence,
  ending), but "Luckily ... / Unluckily ..." and "You see," may each be used in at most 1 short in 3 of the batch.
  Consecutive shorts in a batch use different opening constructions and different ending types (callback-twist,
  absurd-fact, number-fact).
- Length stays 215-255 words / 55-70 s for the main version (the short cut is a test, section 7).
- Add to `features.json` labels: `"variant": "v2"`, `"hook_words": <n>`, `"payoff_s": <seconds>`.

## 5. First frame (Phase 4, story.ts and the first shot)
- Frame 0 is **already moving** and shows the hook's subject or the moment of crisis, with the lead reacting. Never an
  establishing wide shot, title card, slow fade-in or black. The establishing shot, if any, comes after the hook.
- The verifier in Phase 5 also gets the first-frame still (frame 0) and the hook timing: it fails the short (counts as
  an area below 5, so round 2 runs) if frame 0 does not show the subject or sentence 1 is longer than 2.5 s.
- Write `"first_frame_subject": "<what frame 0 shows>"` into `features.json` labels.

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
  same sentence 1. Add it to the queue right after its parent with `variant` `v2-cut`.
- Build it with `bash scripts/new_short.sh <name>cut <name>` (prev = its parent, not the last done row) so it reuses
  the parent's world, cast and hero; re-time `story.ts` to the new voice. Phases 3-6 as usual.
- In the publish queue, put the parent and its cut at least **24 h** apart, and alternate which goes first between
  pairs. Write `"variant": "v2-cut", "pair": "<parent name>"` into the cut's `features.json` labels.

## 8. Review additions (Phase R, `docs/review.md`)
- Also read every v2 short at **48 h** after publishing (views plateau by about 12 h) and log it as a normal
  `metrics.csv` row with note `48h`. A short **escaped** when its 48 h views are at least 2x the channel median.
- In `analytics/reviews/<date>.md` add a **v1 vs v2** table: median stayed %, median 48 h views, escaped count. For
  the cut pairs: both stayed %, average % viewed and 48 h views side by side.
- **Revert test (decided in advance):** once 8 v2 shorts (not counting cuts) are 48 h old, if v2's median stayed % and
  median 48 h views are **both** not above the v1 medians, write "v2 failed the revert test" in `PATTERNS.md` and tell
  the user to stop using TEST-MODE. If either is above, write "v2 passed" and recommend making v2 the default.
- The publish-spacing rule is distribution hygiene, not a content pattern: it does not need the PATTERNS.md ladder.
