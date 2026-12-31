# Planning: topics, scripts, batch plan
Part of AUTOMATE.md: read AUTOMATE.md first. Used in two-stops/auto single runs (Phases 1-2) and in BATCH PLAN.
If (and only if) the start line ends with `TEST-MODE`, `docs/test-mode.md` replaces the topic scoring, beat formula,
title and COUNT rules below.

## Phase 1: topic (STOP in two-stops mode)
- If TOPIC is `suggest 5`: research 5 true stories with a visible physical cause and effect, a simple everyday
  analogy and a twist ending. Score each out of 10 on visual / analogy / jokes / kit fit / freshness, show a table
  with sources, recommend one. In `auto` mode take the highest average.

## Phase 2: script (STOP in two-stops mode)
- Under the `Format:` lines add `Lead: <last name>` (rules in "Session names", AUTOMATE.md), then retitle the session.
- Web-search real sources; write the facts table with links at the top of `SCRIPT.md`; leave out facts sources disagree on.
- Beat formula: hook / setting / 3-4 escalation beats / snap / "Luckily ... / Unluckily ..." / "You see," physics
  analogy / consequence / callback twist. Never describe what the viewer already sees. No jokes about real deaths.
- Length: 215-255 words (at ~3.7 words/s = 58-69 s). Print word count and estimated duration.

## Batch mode: several shorts back to back
One short uses a whole session's context, so a batch runs as a queue file plus one fresh session per short.

**Session A (planning, once):**
> Follow AUTOMATE.md in BATCH PLAN mode. COUNT: 5. MODE: two-stops.

Where branches and files live: "Where things live" in AUTOMATE.md.

**Backlog cap (every mode).** COUNT is at most 6 minus the shorts that are finished or queued but not yet public. If that
is 0 or less, still do Phase R, then plan nothing: catch up uploads, thumbnails and records, end the run and say so. If
the cap lowers COUNT, say so in `BATCH.md`.

1. Phase 0 once (AUTOMATE.md), then Phase R (`docs/review.md`). Then Phase 1 with `suggest <COUNT + 3>`: pick COUNT topics
   that differ in era, place and physics (no two shorts on the same mechanism), and show the table. Never repeat a
   topic or mechanism already in `shorts/*/SCRIPT.md` or `batches/*.md`. Only `confirmed`/`implemented` patterns in
   `analytics/PATTERNS.md` may steer the choice. If a pattern is `testing`, alternate that one feature
   short by short in the batch and keep the rest as usual.
2. Phase 2 for every chosen topic: write `shorts/<name>/SCRIPT.md` for each (facts + sources + script, word count).
   STOP once for all scripts together in `two-stops` mode (approve, edit, or swap a topic). `<name>` is one short
   lowercase word that is not already a folder in `shorts/`.
3. On `claude/cartoon-short`: if `BATCH.md` exists and every row is `done` or `failed`, `git mv` it to
   `batches/<its plan date>.md`. Write the new `BATCH.md`: Phase 0 notes, the topic table, a script table, and a
   queue with one row per short: `| # | name | title | composition | branch | status |`, status `todo`.
   Status is exactly one of `todo`, `building`, `building-2`, `done`, `failed` (a short note in brackets may follow `done`
   or `failed`). Notes such as "approved by score" go above the table, never in it: a build only takes `todo` rows.
   Commit and push.
