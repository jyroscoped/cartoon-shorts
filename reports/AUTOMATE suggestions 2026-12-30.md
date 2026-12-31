# Suggestions for AUTOMATE.md, 2026-12-30

Status: sections **A and B applied** on 2026-12-30/31, as approved by the user. C, D and E are still proposals.
Difference in A3: the token may not read the processing status, so the script waits 30 minutes after the upload instead.
Evidence: six research reports in `research_notes/2026-12-30 swarm/`, YouTube Studio read on 2026-12-30.

## How the channel is doing

| | 12-16 | 12-30 |
|---|---|---|
| Views, last 28 days | 25.6K | 35.7K |
| Watch time | 181 h | 262 h |
| Subscribers | 16 | 25 |
| Best short ever | 1,296 | 1,301 |
| Views per day | 1,778 (12-02 to 12-16) | 882 (12-17 to 12-26), then 70 (12-27 to 12-29) |

The 28-day total rose because more shorts are out, not because the channel grew. All 49 uploaded shorts are public. Nothing
was published after 12-26, and views stopped within about two days.

1. **Quality went up and reach went down.** Shorts of 12-04 to 12-16: median 1,044 views, 61.7 % stayed. Shorts of 12-17 to
   12-26: 529 views, 65.8 % stayed. eddystone has the best numbers so far (76 % stayed, 95 % viewed) and got 903 views.
2. **No quality measure predicts views** (39 shorts with 100+ views). Rank correlation with views: stayed -0.20 (p 0.22),
   average viewed -0.09 (p 0.61). A weak link could still be hidden: only 0.45 or more is reliably found at this size.
3. **The internal look score predicts nothing we can measure:** stayed -0.16, viewed -0.14, views +0.04 (none significant).
4. **The later short of the day does better.** On 17 days with two or more shorts, the last beat the first 13 times, with
   about 2x the views (p 0.013, found after looking). Hour and order are mixed up: the 10:00 short is always also the first.
5. **About 1,000 views is normal for tiny channels.** Several similar small channels sit at 1.0-1.5K too. It is not a penalty.
6. **December is a muddy month.** YouTube has a thread titled "[FIXED] YouTube Shorts show 0 views or sudden drop in views".
   Its dates and scope could not be confirmed, and Christmas week overlaps the drop.

**What this means:** no script rule can be promised to raise views. The useful changes are fixing what is broken, making
less and publishing it steadily, and running a few tests that can give an answer.

## A. Fix now (rules that are wrong, missing or contradictory)

**A1. Stop building faster than you publish.** Four shorts are finished but not uploaded and four more are in the queue.
`docs/plan.md`, Batch mode, add before step 1:
> **Backlog cap (every mode).** COUNT is at most 6 minus the shorts that are finished or queued but not yet public. If that
> is 0 or less, plan nothing: catch up uploads, thumbnails and records, then end the run and say so.

**A2. Queue status must be `todo`.** Today's `BATCH.md` marks velcro, albatross and otis `approved by score`, but BATCH BUILD
takes "the first `todo` row", so a resumed run may find nothing to build. `docs/plan.md` step 3, add:
> Status is exactly one of `todo`, `building`, `building-2`, `done`, `failed`. Notes such as "approved by score" go above the table.

**A3. Set thumbnails through the API and check them.** 12 live shorts do not show the thumbnail we chose. YouTube's
`thumbnails.set` supports Shorts since 2026-11-03 with the permission the uploader already has. First add a `thumbnail <name>`
command to `scripts/youtube_upload.py`. Then replace the Studio part of AUTOMATE.md Phase 6 step 5 with:
> Set it with `python scripts/youtube_upload.py thumbnail <name>`, only after YouTube reports processing `succeeded`. Then open
> the public image and compare it with `out/<name>/thumbnail.jpg`. Write `thumb_source: frame` only if they match. Do not use
> Studio for thumbnails.

Keep the effort small: thumbnails brought about 66 clicks in 28 days, against 35.7K views.

**A4. "Private" now depends on our own code.** Since 2026-11-02 YouTube no longer forces uploads from unverified projects to
private, and an unset privacy status becomes **public**. The script does send `private`, but its last note says the opposite of
the new rule. AUTOMATE.md Phase 6 step 4, add:
> Every upload must send `privacyStatus: private` explicitly. Never remove it: YouTube's default is public. Stop if the reply is not `private`.

**A5. Guard uploads in code, not only in text.** `scripts/youtube_upload.py`: take a lock file before uploading, and refuse
after 10 uploads in 24 h. Overlapping runs on 12-14 made five duplicates.

**A6. One rule for Studio.** `docs/review.md` tells runs to read Studio; `docs/full-auto.md` and AUTOMATE.md say never touch it
except for thumbnails. Use this in all three:
> In Studio you may read any page. Never change anything there: no visibility, scheduling, details or comments.

(Until A3 is built, add "except the custom thumbnail of a private video".)

**A7. Move the mismatch rule.** The rule that stops a normal run at a `v3` row sits in `docs/test-mode.md`, which normal runs may
not read. Put it in BATCH BUILD step 1 and `docs/full-auto.md` step 5:
> If the row's `variant` is v3 and the start line lacks TEST-MODE, stop and say "re-run with TEST-MODE".

**A8. Small repairs.**
- `scripts/pipeline.sh` line 58: `NF==8` hides every row of a TEST-MODE queue (they have one more column). Use `NF>=8` and print `$(NF-1)`.
- RESULT.md still says "NOT uploaded" for flop, leviathan, niagara, niagaracut and walkie.
- `shorts/hatch/features.json`: the automatic `hook_words` field holds a sentence, not a number.
- `docs/review.md`, "Why thumbnails matter": the "first 28 days" numbers are out of date.

## B. Change how the channel learns

**B1. Replace the clear-pattern bar** (`analytics/PATTERNS.md`). A simulation shows that it notices a real 10-point effect only
about half the time, and a real 5-point effect about 5 % of the time.
> Test one feature at a time, named before the shorts are built, alternated short by short, 12 per side. Confirm it at a mean
> stayed % gap of 4 points or more with one-sided p <= 0.10. Patterns found by looking back are only ideas for the next test.

An example of why: up to 12-16 faster narration went with higher stayed % (correlation +0.59, p 0.002). With the new shorts
it fell to +0.14.

**B2. Never judge one short.** liberty and libertycut open on the same sentence and stayed 57.8 % and 44.3 %. Add:
> Never change a rule because of one short, or one pair, unless the gap in stayed % is over 15 points and it repeats.

**B3. Repair the v3 revert test** (`docs/test-mode.md` section 8). As written, v3 passes 74 % of the time even if it does nothing.
> Judge v3 after 12 v3 shorts (no cuts) on mean stayed %, with average % viewed second. Do not use views. Compare with v1
> shorts published since 2026-12-17, because stayed % has been rising over time without any rule change.

**B4. Read at 48 hours.** Stayed % hardly moves after the first 200 views. `docs/review.md`, add:
> A short with 500+ views at 48 h counts as evidence for stayed % and average % viewed. Always write the publish time and `age_h`.

**B5. Use the verifier to catch faults, not to rank.** AUTOMATE.md Phase 5:
> Two rounds at most. Round 2 runs only if an area is below 5 or something is visibly broken. Never use the score to choose a publish slot.

This also replaces "highest verifier overall" in `docs/test-mode.md` section 1.

## C. Tests, in this order

**C1. Publish slot (free, do it first).** Put this in AUTOMATE.md for every mode, replacing the two-a-day slots while it runs:
> Publish one short per day for 12 days, alternating 10:00 and 18:00 PT. Compare 48 h views. One short per day separates the
> hour from the order.

Six per side finds a 3x difference about 82 % of the time and a 2x difference about 56 %. It needs 12 shorts; 8 are finished or
queued. If there is no clear difference, keep one a day at 18:00.

**C2. Opening rules (v3), using shorts already made or planned.** v3 is still untested: no v3 short is public. Plan the next batches with
`TEST-MODE` until 12 v3 shorts are out; do not make it the default yet. Add to `docs/test-mode.md` section 4:
> Sentence 1 reports one strange event by one person or thing: who, a physical verb, the odd object. No question, list, year
> first, or "had / was / used to be" sentence. It must not reveal how the story ends. Write down the question it leaves open.

Support is modest. Shorts that open on a doer stayed 65.8 % against 60.0 % (p 0.057, not corrected). Event sentences did better
than questions or descriptions up to 12-16 (p about 0.05). On other channels, 0 of about 10 hits opened on a year or place.
In section 7 (short cuts), also replace "same sentence 1" with "a different first shot and sentence 1 from its parent".

**C3. Captions on half of a batch (your decision, D3).** All of the roughly 14 rival hits checked had them, but so did most flops.

## D. Decisions only you can make

| # | Decision | Recommendation |
|---|---|---|
| D1 | Let runs schedule publishing (`--publish-at` already exists), or keep publishing by hand | Allow it, only for the slots in C1. Publishing by hand left gaps after 12-26 |
| D2 | End the weekly YouTube sign-in | Make a new Google Cloud project in "Personal" mode; Google says those tokens skip the 7-day limit. Not tested with YouTube uploads |
| D3 | Break the "no captions" rule for a test | Yes, but after C1 and C2 |
| D4 | otis and velcro in today's queue | Rewrite their first sentences before they are built. otis: "Elisha Otis stood on an elevator and had the rope cut." |
| D5 | lawnchair's first sentence closely resembles a rival short's opener | Compare them before uploading |

## E. Leave alone
- The private-only uploader, resumable renders, one branch per short, the shared engine, the sound mix and QA, the sourced fact tables.
- Hook type, title style, ending type, narration speed and length: no reliable effect in our data.
- At least 8 hours between shorts, whenever you go back to two a day. Shorts released minutes apart in early December were mostly never shown.

Twelve sourced topic ideas for the next batch are in `research_notes/2026-12-30 swarm/6_niche.md`.
