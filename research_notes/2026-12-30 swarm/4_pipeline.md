# 4. Pipeline audit (local files only, read 2026-12-30 22:38-22:45 PST)

Sources: git log (all branches, 413 distinct commits), out/pipeline.log, batches/*.md, shorts/*/{RESULT.md,UPLOAD.json,features.json},
analytics/metrics.csv and reviews. Studio was not opened. **Nothing local records what happened on YouTube after 2026-12-16
17:48 PST**, so publishing figures stop there.

## 1. Throughput

| ISO week | finished (first RESULT.md commit) | uploaded (UPLOAD.json, PST) | made public | finished, not public at week end |
|---|---|---|---|---|
| W49 (12-01 to 12-06) | 19 | 19 | 15 | 4 |
| W50 (12-07 to 12-13) | 22 | 15 | 14 | 12 |
| W51 (12-14 to 12-16) | 12 | 15 | 5 seen, 5 more scheduled 12-17 to 12-20 | 19 |
| total | 53 | 49 | 34 | 19 (15 uploaded, 4 never uploaded) |

- 53 shorts in the 16 days 12-01 to 12-16 = 3.3 a day. The channel's own slot rule allows 2 a day (docs/test-mode.md:35-37).
- **Idle gap confirmed.** No commit, reflog entry or pipeline.log line between 12-16 19:11 PST and 12-30 22:28 PST (14 days).
  Also no commits on 12-11 and 12-12. Uploading benz, jumbo, jumbocut and lawnchair was allowed from 12-17 17:48;
  all four still have final.mp4 and thumbnail.jpg but no UPLOAD.json.
- The planned publish queue ran out on 12-27. Whether the user published the 12-21 to 12-27 slots needs Studio.
- Build time, 13 shorts with all phase markers in pipeline.log: median 81 min
  (voice 8, picture + sound 24, look checks 12, render + QA + deliver 40; medians of each part, so they do not add up exactly).
  AUTOMATE.md:205 says 72-157 min plus a 20-40 min render: pessimistic now.
- Lock held 124.7 h in total. Ten silent stretches of 2.4-27 h inside runs add up to about 65 h (upper bound: some hold real
  work). Only sledge ("resume after usage limit") has its cause in the log; frogs' RESULT.md also names a usage limit.

**Bottleneck: getting shorts out, not making them.** Production outran publishing in every week. A second limit sits behind it:
all 25 feed-tested shorts stopped under 1,300 views, so more volume of the same kind does not help either.

## 2. Failure log

| failure | count and cost | covered in instructions? | did it work? |
|---|---|---|---|
| Token expired (7-day Testing limit) | 13 shorts marked "token expired" across 3 batches (12-10, 12-13, 12-14); niagara waited 4.2 days. Sign-in 12-14 means expiry about 12-21, so probably expired again (inferred; not checked) | AUTOMATE.md:160-162, full-auto.md:57 | Build goes on, as intended. That is also how the backlog grew |
| uploadLimitExceeded | 6 refusals recorded 12-14 to 12-16, each after 10 uploads (12-14: 5 + 5 duplicates; 12-16: 8 + 2) | AUTOMATE.md:167-170 (added 12-16) | Rule untested; not enforced by the script |
| Duplicate uploads | 1 event, 5 extra private copies still on the channel on 12-16 (ids in reviews/2026-12-16.md) | AUTOMATE.md:163-166 | Prose only. youtube_upload.py writes UPLOAD.json only at the end and takes no lock |
| Chrome not connected | 2 plans without a review (12-06, 12-06b); 4 thumbnails missed (broughton, tudor, monks, trumpets) | review.md:20, AUTOMATE.md:187-190 | Yes, runs continue; the thumbnails were never caught up in the records |
| Studio kept the auto frame | 2 (hovercraft, pitch) | AUTOMATE.md:187 | Later saves worked (bus onward) |
| Thumbnail missing on uploaded shorts | 13 of the 15 uploads of 12-14/12-16 have no record of a set thumbnail (only goddard, eddystone do) | AUTOMATE.md:171-174 | Not followed so far |
| Late records | 5 RESULT.md files still say NOT uploaded although UPLOAD.json exists: flop, leviathan, niagara, niagaracut, walkie. Ten others got an appended "Update" line instead of a replacement | AUTOMATE.md:171-174 | Partly |
| Interrupted runs | see section 1; longest jumbo, 27 h between look checks and render | full-auto.md:30-34 | Yes: every interrupted short was finished |
| Stale lock | 0 takeovers logged | full-auto.md:20 | Never exercised. The lock holds no session id, so a run restarted within 4 h is refused by its own lock |
| Untracked leftovers | voice/ of 16 finished shorts is not committed on its own branch (only in this folder); also audio caches and .log files | AUTOMATE.md:69-71 and full-auto.md:15 say commit | Often not followed (jumbo, benz, mach did commit theirs) |
| Branch collisions | 1 workaround written (AUTOMATE.md:173); no collision found in git | yes | n/a |

## 3. Instruction quality

### Contradictions
1. **Studio access.** AUTOMATE.md:158-159 "Studio is used for one thing only: setting the thumbnail" and full-auto.md:55 "never touch
   YouTube Studio except to set the custom thumbnail" against review.md:5 (read Studio every review) and test-mode.md:39 (read
   the schedule).
2. **Mismatch rule nobody can see.** test-mode.md:24-25 tells runs WITHOUT TEST-MODE to stop at a v3 row, but AUTOMATE.md:19 forbids
   those runs to read that file.
3. **Backlog control only in TEST-MODE.** The COUNT cap (test-mode.md:50) and publish queue (:29-47) do not exist for the default
   mode. v1 batches 12-13, 12-14 and 12-15 built 13 shorts while uploads were blocked.
4. **Queue order works against the test.** test-mode.md:44 puts oldest (v1) shorts first, so jumbo and lawnchair, the only two full v3
   shorts, got slots 12-24 and 12-27. The revert test (:128) needs 8 v3 shorts.
5. **"Strongest" = verifier score** (test-mode.md:37). Final verifier score has no useful link to results: rank correlation with
   stayed % -0.08, with average % viewed -0.34, with views +0.17 (n = 25).
6. "Never repeat a topic or mechanism" (plan.md:27-28) against "same story only" (test-mode.md:69): intended override, but the
   default is the stricter one and shrinks the topic pool.

### Stale
- review.md:41-43 "465 impressions, 2.8 % CTR ... because the pipeline sets no thumbnail": thumbnails are set since 12-05/07, and the
  12-16 check-up read 2,056 impressions at 2.2 %.
- AUTOMATE.md:122-123 "weakest verifier area (5/10) in every short of batch 2": over 50 first rounds lighting averages 4.8,
  still the lowest area.
- AUTOMATE.md:205-207 render cost is quoted for the old 1440x2560 size.
- full-auto.md:10 "BATCH ALL is an old name": can go.

### Dangling or ambiguous
- "No round 3 in the process" is cited (in various wordings) in 27 RESULT.md files, but no instruction file sets a maximum number of rounds.
- RESULT.md has no template (AUTOMATE.md:199 "QA table"). Result: short_features.py finds no verifier score in 10 of 53 shorts
  and no words/s in 28 of 53, so the learning step has holes.
- Queue status is `done` in the docs, but rows are written "done (not uploaded: token expired)" and similar. `pipeline.sh status`
  only prints 8-field rows (`NF==8`); rows with the variant column have 9, so it prints **nothing** for TEST-MODE batches (tested).
- Phase 5 fixes the areas, but hovercraft, condenser and stethoscope were scored on other area lists.
- `finished_not_uploaded()` sorts by folder modification time, which any later edit changes; "oldest first" is not guaranteed.

### Rules not followed
- plan.md:16 length 215-255 words: today's velcro has 266, albatross 256.
- AUTOMATE.md:140 fresh verifier: frogs was scored by its own builder (usage limit).

### ~/kit/SKILL.md (2,334 words) conflicts, covered by "this file wins" but costly to reconcile
- :24 and :76 export 1440x2560 `--scale 1.3333` (ours 1080x1920, scale 1). :45 and :83 copy templates/bridge (ours: shared engine,
  never copied). :79 deep Opus audit after the render (ours: none). :80 "update memory". :132-139 five sandboxes.
- Useful parts only: :82-128 look values, :143-166 gotchas and readability traps.

### Does FULL AUTO without TEST-MODE still write v1? Yes.
AUTOMATE.md:18-19 and plan.md:14. The case for v3 is a reason to test, not proof: the static-opening pattern is only "noted" (60.0 vs
65.7 % stayed, p about 0.10, labelled after seeing results), and no v3 short had been published by 12-16.

### The run that started today (lock 22:28:52 PST)
- **Mode, inferred from its files:** FULL AUTO, v1 rules, probably COUNT 4. I did not see the start line. All four scripts (otis, velcro,
  albatross, blondin, written 22:33) are headed "script v1", carry no Variant line, and use "Luckily / Unluckily" and "You see,".
- BATCH.md is staged as moved to batches/2026-12-15b.md; no new BATCH.md yet. Voices exist for blondin and velcro. No new review,
  no UPLOAD.json and no log line besides "lock taken" as of 22:45; last file change seen 22:34.
- It is planning four more shorts while four finished ones are not uploaded.
- otis opens on "Early elevators had one small flaw." The 12-15b plan had a doer hook for the same story: "Elisha Otis stood on an
  elevator and had the rope cut."

## 4. Effort allocation

| topic of the instructions | words |
|---|---|
| Phase 6 render, QA, upload, thumbnail | 705 (upload 328, thumbnail 244) |
| Phase 4 build | 532 |
| review steps | 452, plus 332 on why thumbnails matter |
| session names | 321 |
| look checks | 133 |
| **topic + script (plan.md Phases 1-2)** | **166** |

- Of 4,848 words in the default files (all but test-mode.md), 3 % choose the story and write the script. Naming the session
  gets almost twice that. TEST-MODE adds 800 words on topic, script and first 3 seconds; a default run never reads them.
- Time: planning took about 3-6 min in most logged runs (lock taken to "plan done") against a median of 81 min per build.
  Look checks (12 min) are not the time sink; render and delivery (40 min) are.

## 5. Verifier

51 of 53 finished shorts have a round-1 row (none in vasa or libertycut). Some score fewer areas than others.

| area | round 1 mean | mean change in round 2 | raised / same / lowered |
|---|---|---|---|
| colour day | 6.2 | +0.11 | 9 / 23 / 5 |
| colour golden | 5.2 | +0.47 | 20 / 6 / 11 |
| lighting | 4.8 | +0.36 | 18 / 19 / 5 |
| ink | 6.4 | +0.15 | 11 / 24 / 4 |
| textures | 5.0 | +0.32 | 17 / 16 / 6 |
| characters | 6.1 | +0.38 | 19 / 18 / 5 |
| depth | 5.4 | +0.47 | 24 / 8 / 7 |
| composition | 5.0 | +0.46 | 22 / 17 / 3 |

- Round 2 raised the mean in 34 of 42 shorts, by 0.36 on average, and lowered it in 8 (whale, monks, pitch, niagara, flop, xray, mach,
  benz). Only 7 of 42 ended at 6 or more.
- Consistency is weak: the change has a standard deviation of 0.53; flop fell 5.5 to 4.25 after fixes; niagara got 4.0 while its cut
  with the same world got 4.9 and 5.0. A difference under about 1 point means little.
- Drift: final means by groups of ten in upload order: 6.5, 5.7, 5.3, 5.2, 6.1. Then the 12-15b batch scored 7.2-7.8 in round 1.
  The files do not show whether the look or the judging changed.
- 38 of 51 scored under 6 in round 1, so "only if below 6" means almost always.

## 6. Automation gaps

| by hand today | safe improvement |
|---|---|
| Sign-in about weekly | Google ties the 7-day refresh-token expiry to an external app in "Testing" (developers.google.com/identity/protocols/oauth2). Moving the app to "In production" should end it; that page does not say so outright. **User decision**; uploads stay private |
| Publishing / scheduling | youtube_upload.py already has `--publish-at` (private until the time, manual use). Letting runs use it changes the private-only rule and full-auto.md:55: **user decision** |
| Duplicate and limit protection | In youtube_upload.py: take out/upload.lock, count `uploadedAt` in the last 24 h across UPLOAD.json and stop at 10, exit 3 on uploadLimitExceeded. Keeps private-only |
| Late thumbnails and records | Let `pipeline.sh status` list uploaded shorts whose RESULT.md lacks "thumbnail set in Studio" or still says NOT uploaded |
| 5 duplicate private copies | User deletes them in Studio |
| Starting runs | A 14-day gap followed the last run. A scheduled review + catch-up run would help; **user decision** |

## Method notes
- Weeks use PST. Score areas were parsed from RESULT.md by script; "overall" is the mean of the areas parsed.
- `python scripts/short_features.py --help` was run once by mistake (the script has no help); it stopped with an error before writing
  anything. `git status` showed the same list before and after.
