# Own channel performance and the current instructions that generate the shorts

Scope: the user's own channel (pipeline shorts only), data as of 2026-12-08, plus an inventory of the rules that
drive topic, script, title, thumbnail and publishing. Sources are repo files (paths relative to
`C:/Users/danie/OneDrive/Documents/local-ai-yt-shorts/`) and public YouTube watch / channel pages, read logged out
with curl on 2026-12-08 (no sign-in, nothing changed). Channel name, handle and id are left out on purpose.

## 1. Per-short performance: best, worst, medians

### Takeaway
Every short that the Shorts feed tested ended at roughly the same place, about 1,000-1,260 views, 52-67 % stayed to
watch, about 2-4 likes per 100 views and about 0-2 subscribers. Not one short was pushed past the first test pool.
The gap between "best" and "worst" tested short is tiny (about 1.2x in views, 15 points in stayed %). The real
split is binary: tested (~1K views) or never shown in the feed at all (2-9 views). The channel has 9 subscribers.

### Cited Findings
**Latest snapshot per short** (Studio = last row in `analytics/metrics.csv`, review 2026-12-07 20:42 UTC; "Public"
= logged-out watch page `viewCount` on 2026-12-08; avg view / avg % viewed from the 2026-12-06 review, the last one
that read the Engagement tab; publish times are from the watch pages' `publishDate`, PST)

| short | title (all end in " #Shorts") | published (PST) | public views 12-08 | Studio views 12-07 | stayed % | avg view s / % viewed | likes | subs |
|---|---|---|---|---|---|---|---|---|
| chicago | The Guests Never Noticed | Fri 12-04 12:45 | 1,258 | 1,262 | 56.8 | 47 / 69 | 52 | +1 |
| bigben | The Bong Is Broken | Wed 12-02 21:40 | 1,235 | 1,238 | 62.1 | 44 / 65 | 37 | +1 |
| franklin | Can Oil Stop a Storm? | Fri 12-04 07:56 | 1,230 | 1,231 | 65.6 | 45 / 66 | 31 | +1 |
| whale | Get a Whale of a Deal | Wed 12-02 21:44 | 1,162 | 1,165 | 60.1 | 39 / 56 | 22 | +2 |
| gimli | The Jet That Finished the Race | Wed 12-02 21:38 | 1,162 | 1,163 | 63.0 | 31 / 46 | 25 | 0 |
| magdeburg | Beaten by Nothing | Sun 12-06 15:28 | 1,056 | 958 | 58.9 | - | 20 | 0 |
| wave | The Wave That Wouldn't Stop | Sat 12-05 18:28 | 1,047 | 1,043 | 64.5 | - | 29 | 0 |
| honeymoon | A Thermometer for Two | Sat 12-05 12:50 | 1,029 | 1,027 | 52.5 | 38 / - | 25 | +1 |
| sledge | The Water Boy Was Right | Sun 12-06 20:50 | 1,023 | 962 | 67.2 | - | 23 | +1 |
| broughton | Left, Right, Splash | Mon 12-07 21:08 | 982 | private then | - | - | 25 | - |
| tudor | The Man Who Sold Winter | Tue 12-08 12:28 | 974 | private then | - | - | 38 | - |
| monks | Two Hundred Monks Jumped at Once | Tue 12-08 07:54 | 973 | private then | - | - | 12 | - |
| trumpets | Out of Tune on Purpose | Mon 12-07 07:58 | 377 | 261 (5 h) | 54.8 (5 h) | - | 3 (Studio) | 0 |
| dragons | The Dragon That Felt It First | Thu 12-03 08:07:54 | 9 | 9 | - | - | 0 | 0 |
| pisa | Saved by a War | Wed 12-02 21:45:37 | 8 | 8 | - | - | 0 | 0 |
| balloon | The Sheep Who Flew First | Wed 12-02 21:45:31 | 6 | 6 | - | - | 0 | 0 |
| microwave | A Pocketful of Radar | Thu 12-03 08:07:50 | 5 | 5 | - | - | 0 | 0 |
| aurora | Powered by the Sky | Thu 12-03 08:07:43 | 3 | 3 | - | - | 0 | 0 |
| vasa | The Warship That Stood Up | Thu 12-03 09:18:53 | 2 | 2 | - | - | 0 | 0 |

Sources: [metrics.csv](analytics/metrics.csv); [review 2026-12-07](analytics/reviews/2026-12-07.md);
[review 2026-12-05/06](analytics/reviews/2026-12-05.md); public pages e.g.
[bigben](https://www.youtube.com/shorts/G3BcqwVfzxw), [chicago](https://www.youtube.com/shorts/monY92kaOBE),
[franklin](https://www.youtube.com/shorts/KJFAjJ4aZps), [tudor](https://www.youtube.com/shorts/_zV8hL_1e28),
[trumpets](https://www.youtube.com/shorts/SipytSKuUWw), [vasa](https://www.youtube.com/shorts/fNX2nLijkOQ),
[pisa](https://www.youtube.com/shorts/bBMfRfOtFe8), [balloon](https://www.youtube.com/shorts/xRzUv8Q72HA).
Likes for broughton/tudor/monks are from the public page like-button text ("along with N other people"; for bigben
that text says 37, matching Studio's 37).

- Channel page (Shorts tab, logged out): **9 subscribers**, 19 shorts listed, all 19 pipeline shorts above (header
  says "19 videos") — [channel Shorts tab, read 2026-12-08](https://www.youtube.com/) (URL withheld for privacy).
- Still **private** (watch page returns `LOGIN_REQUIRED`): hovercraft (VfJmxjlJmUQ), bus (wyPs5Ev_PIg), concorde
  (XqC4CUvX1hY), olympic (XHNjy6Au_s4), pendulum (p70sveXUeMw), pitch (LJ9tK_eZabg), rotor (DFldYRYXKz0), shadow
  (eAH1kmDJ_5k) = 8 private. In production: kingfisher (building), frogs, weigh, chariot (todo) — [BATCH.md](BATCH.md).
  Total made: 31 folders in `shorts/` in 8 days (2026-12-01 to 12-08).
- **Medians (feed-tested shorts with Studio data, n=10, 12-07 snapshot):** stayed 61.1 % (range 52.5-67.2);
  views ~1,100 (public 12-08 median over the 13 tested shorts: 1,047; range 377-1,258); likes per 100 views ~2.4
  (range 1.1-4.1); subs 0-2 per short (~1 per 1,000 views). Avg view duration median ~41.5 s, avg % viewed median
  65 % (n=5: 46-69 %) on 64-69 s videos — [metrics.csv](analytics/metrics.csv).
- Views flatten after ~12 h: "bigben, whale and gimli each gained little since the 11 h review (views charts level
  off after the first ~12 h)" — [review 2026-12-04](analytics/reviews/2026-12-04.md). bigben 1,236 views at 11 h vs
  1,235 public at ~6 days — [metrics.csv](analytics/metrics.csv), [watch page](https://www.youtube.com/shorts/G3BcqwVfzxw).
- Traffic is almost all Shorts feed (86-98 % feed share in first reviews); honeymoon "feed 909 of first 941"; US
  67-78 % of views — [metrics.csv](analytics/metrics.csv).
- No short is "mature" (7 days public) yet; the evidence log has no patterns: "Patterns | (none yet)" —
  [PATTERNS.md](analytics/PATTERNS.md).

**Top vs bottom by stayed % (tested only; not mature, tiny n)**

| | short | stayed | hook_type | title_style | hook s | danger | animal |
|---|---|---|---|---|---|---|---|
| top | sledge | 67.2 | famous-thing-flaw | character | 4.6 | no | no |
| top | franklin | 65.6 | surprising-claim | question | 4.0 | no | no |
| top | wave | 64.5 | year-opener | character | 4.3 | no | no |
| top | gimli | 63.0 | year-opener | paradox | 6.1 | yes | no |
| mid | bigben | 62.1 | famous-thing-flaw | statement | 3.6 | no | no |
| mid | whale | 60.1 | year-opener | pun | 5.2 | yes | yes |
| mid | magdeburg | 58.9 | question | paradox | 3.5 | no | yes (horses) |
| bottom | chicago | 56.8 | number | statement | 5.3 | no | no |
| bottom | trumpets | 54.8 (5 h) | number | paradox | - | no | no |
| bottom | honeymoon | 52.5 | year-opener | pun | 4.4 | no | no |

Source: `shorts/<name>/features.json` labels (e.g. [sledge](shorts/sledge/features.json),
[chicago](shorts/chicago/features.json)) joined to [metrics.csv](analytics/metrics.csv).

- Duration 64.0-69.3 s and words/s 3.62-4.00 for **every** short; script words 238-254 for every short;
  ending_type "callback-twist" for 23 of 28 labelled shorts — `shorts/*/features.json`.
- Thumbnails: all YouTube-picked (`auto`) on public shorts; 773 thumbnail impressions, 2.6 % CTR overall in 28
  days; bigben 231 impressions / 4.3 %, most others 0 % — [review 2026-12-07](analytics/reviews/2026-12-07.md),
  [thumbnails.csv](analytics/thumbnails.csv). Custom thumbnail upload "said 'Changes saved' but kept the auto
  frame" for hovercraft and pitch ("custom thumbnails may need a verified channel") —
  [hovercraft RESULT](shorts/hovercraft/RESULT.md), [pitch RESULT](shorts/pitch/RESULT.md).

### Inferences
- The binding constraint is not which tested short is best but that **none escape the ~1K test pool**. At 52-67 %
  stayed and 46-69 % viewed on ~67 s videos, the average viewer leaves around 30-47 s, i.e. before the twist/
  callback ending that the formula saves for last; the feed evidently does not judge these good enough to expand.
- Weak signals worth testing (not evidence): both "number" hooks (chicago, trumpets) sit in the bottom three for
  stayed %; chicago nevertheless has the most views, likes and longest average view (so it holds people who stay).
  Pun titles (whale, honeymoon) are mid/bottom. Animal shorts are not better (whale, magdeburg below median; balloon
  never shown). Danger/death (gimli, whale) is not clearly better.
- Because length, pace, word count and ending type are fixed by the instructions, the data can never say whether a
  shorter (e.g. 25-40 s) short would hold a higher % viewed: there is zero variance on those features.
- Publish hour/day does not separate tested shorts: tested ones went out 07:54-21:44 PST, Wed-Tue.
- Likes ~2.4 % and subs ~0.1 % of views are low conversion; 9 subscribers after ~15K views total.

### Gaps
- No avg % viewed / retention curves for shorts after 12-06 (Engagement tab not read on 12-07); no per-short
  retention-curve shape (where people swipe).
- Studio stayed % for broughton, monks, tudor not yet recorded (public views only).
- No mature (day-7) data exists until 2026-12-09; all comparisons above are early and n is tiny.
- Trumpets' public count (377 at ~32 h) is low vs. peers (~970 within 10-24 h for monks/tudor/broughton); cause
  unknown (could be the content, the 5 h 54.8 % stayed, or a stalled test).

## 2. Why six public shorts sit at 2-9 views

### Takeaway
The six dead shorts (pisa, balloon, dragons, microwave, aurora, vasa) are explained best by **publish bursts**:
they were the 4th-9th shorts made public within ~12 hours on a brand-new channel. Every short published on its own
since 12-04 got a ~1K feed test. Titles/content of the dead six are not distinguishable from the tested ones.

### Cited Findings
- Exact public publish times (watch pages): gimli 21:38:53, bigben 21:40:47, whale 21:44:35, balloon 21:45:31,
  pisa 21:45:37 (Wed 12-02) — five shorts in under 7 minutes; the first three got tested, the last two (published
  6 s apart) did not. Then aurora 08:07:43, microwave 08:07:50, dragons 08:07:54 (Thu 12-03, three in 11 s) and vasa
  09:18:53 — none tested — [pisa](https://www.youtube.com/shorts/bBMfRfOtFe8),
  [balloon](https://www.youtube.com/shorts/xRzUv8Q72HA), [aurora](https://www.youtube.com/shorts/5tATDdEpYe4),
  [microwave](https://www.youtube.com/shorts/Tyi1ITtuRM4), [dragons](https://www.youtube.com/shorts/VqzqJMdqi1Y),
  [vasa](https://www.youtube.com/shorts/fNX2nLijkOQ).
- Daily public count: Wed 5 (3 tested), Thu 4 (0 tested), Fri 2 (2), Sat 2 (2), Sun 2 (2), Mon 2 (2; trumpets
  weaker), Tue 2 (2) — derived from the watch-page publish dates above and [metrics.csv](analytics/metrics.csv).
- Review notes: "The six shorts published in the same minute as others are still stuck at 2-9 views, which fits
  'publish one at a time'... Noted only" — [review 2026-12-07](analytics/reviews/2026-12-07.md). "all their views
  come from search or the channel page" — [review 2026-12-04](analytics/reviews/2026-12-04.md).
- The dead six do get some non-feed thumbnail impressions (14-72 each) but 0-1.4 % CTR — [thumbnails.csv](analytics/thumbnails.csv).
- Dead-six features overlap the tested ones (e.g. vasa and pisa are famous-thing-flaw like bigben and sledge; balloon
  is an animal "character" title like sledge/wave) — [features.json files](shorts/).
- Uploads are made by API as private, then the user makes them public by hand in Studio (that is how bursts
  happen) — [docs/full-auto.md](docs/full-auto.md), [youtube_upload.py](scripts/youtube_upload.py).

### Inferences
- Vasa was published alone (71 min after the Thursday trio), yet still not tested, so "same minute" is not the whole
  story; "more than ~3 new shorts within ~12 h on a new channel" fits all 19 cases. The tested shorts later were
  spaced 5-30 h apart.
- These six are effectively wasted; they could be candidates for a test of re-publishing (e.g. delete-and-reupload
  later, spaced) — that is a judgment for the writer, not tested here.
- Age is not the reason (the dead ones are the oldest), nor the hour (21:45 and 08:07 both worked for others).

### Gaps
- No YouTube-side confirmation of a per-day test cap; the burst explanation is an internal inference from 19 cases.
- Did the API upload with `notifySubscribers=False` or the private-then-public path affect testing? Not measurable here.

## 3. Inventory of the current instructions ("the prompt")

### Takeaway
The pipeline is driven by AUTOMATE.md + docs/plan.md (topic, script), docs/review.md + analytics/PATTERNS.md
(learning), scripts/youtube_upload.py (title/description/tags) and the cartoon-3d-short SKILL.md (beat formula).
Nearly all detailed rules concern visuals, audio and QA; the rules on topic appeal, hook, title, packaging and
publishing are thin or absent.

### Cited Findings
**Topic selection and scoring**
- "research 5 true stories with a visible physical cause and effect, a simple everyday analogy and a twist ending.
  Score each out of 10 on visual / analogy / jokes / kit fit / freshness ... In `auto` mode take the highest
  average." — [docs/plan.md](docs/plan.md).
- Batch: "suggest <COUNT + 3>: pick COUNT topics that differ in era, place and physics (no two shorts on the same
  mechanism) ... Never repeat a topic or mechanism already in shorts/*/SCRIPT.md or batches/*.md. Only
  confirmed/implemented patterns ... may steer the choice." — [docs/plan.md](docs/plan.md).
- Skill: "Pick one surprising true story with a physical cause and effect (it should be visual), plus a simple
  everyday analogy" — [SKILL.md](C:/Users/danie/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/rpm/396b5ef4/d62d7dd7/plugin_01D6VeeNTYXBR2iED1GJBxWT/skills/cartoon-3d-short/SKILL.md).
- Recent picks score high on "freshness" for obscure stories (Cavendish, Stevin's sailing wagon, Galvani frogs;
  Fresnel/Huygens/Oersted runners-up) — [BATCH.md](BATCH.md), [batches/2026-12-08.md](batches/2026-12-08.md).

**Hook / opening line**
- Skill: "Hook: the absurd fact in one line" — [SKILL.md](C:/Users/danie/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/rpm/396b5ef4/d62d7dd7/plugin_01D6VeeNTYXBR2iED1GJBxWT/skills/cartoon-3d-short/SKILL.md).
- Actual hooks are 10-23 words, 2.6-6.1 s spoken (e.g. gimli 23 words/6.1 s; chicago 20 words/5.3 s) —
  `shorts/*/features.json`. Visual: a white `FLASH_AT` after the hook — [AUTOMATE.md](AUTOMATE.md).
- Batches deliberately rotate hook_type and title_style "so the next reviews can test it" — [batches/2026-12-08.md](batches/2026-12-08.md).

**Beat structure**
- "Beat formula: hook / setting / 3-4 escalation beats / snap / 'Luckily ... / Unluckily ...' / 'You see,' physics
  analogy / consequence / callback twist. Never describe what the viewer already sees. No jokes about real deaths."
  — [docs/plan.md](docs/plan.md). Setting = "year, place, pride" — SKILL.md. Example line 2: "It's 1856, and
  Parliament wants a giant bell..." — [bigben SCRIPT](shorts/bigben/SCRIPT.md).

**Length, word count, voice, pacing**
- "Length: 215-255 words (at ~3.7 words/s = 58-69 s)" — [docs/plan.md](docs/plan.md); "55-70 s vertical" —
  [AUTOMATE.md](AUTOMATE.md).
- Voice: Kokoro TTS `am_michael`, speed picked for "55-70 s at 3.5-4.1 words/s (speed 1.33-1.36 ...)"; "One
  steady narrator"; "No captions or labels in the video. English only." — [AUTOMATE.md](AUTOMATE.md).
- Mix: music about -10 LU under voice, master -15 LUFS — [AUTOMATE.md](AUTOMATE.md).

**Ending**
- "Callback twist: the ending"; music "button on the last word" — SKILL.md, [AUTOMATE.md](AUTOMATE.md). No rule
  about loops / rewatch.

**Title**
- No title rules in plan.md or AUTOMATE.md beyond rotating `title_style` (pun, paradox, character, statement,
  question). The upload script takes the `# "Title"` from SCRIPT.md and appends " #Shorts", max 100 chars —
  [youtube_upload.py](scripts/youtube_upload.py). Titles are 3-7 words, usually without the famous noun (e.g.
  "Beaten by Nothing", "Powered by the Sky", "A Liner That Really Sucked", "Fixed by a Bird") —
  `shorts/*/features.json`.

**Description / hashtags / tags**
- Description = script line 1 + "A true story, animated. Story, characters, narration and music are original." +
  source links + "#Shorts #history #physics"; tags always `["shorts","history","physics","science","animation",
  <folder name>]`; category 27 Education; `selfDeclaredMadeForKids: False`; `notifySubscribers=False` —
  [youtube_upload.py](scripts/youtube_upload.py), [bigben youtube.json](shorts/bigben/youtube.json).

**Thumbnail**
- Pick "the best real frame of final.mp4 ... the lead's face, big, with a clear emotion, at the story's moment of
  tension; bold contrast; readable at about 150 px wide; subject inside the centre 4:5 area" and set it in Studio
  via Claude in Chrome; no generated images — [AUTOMATE.md](AUTOMATE.md) Phase 6 step 5,
  [docs/review.md](docs/review.md). Text optional, 2-4 words.

**Publish time, cadence, batch size**
- Uploads always private; "Never make a video public or unlisted, never schedule publishing ... The user publishes
  by hand." — [docs/full-auto.md](docs/full-auto.md). There is **no rule on when or how far apart to publish**.
- Batch size: start line `COUNT: 5`; actual batches 3-5 (10 batch files in 8 days) — [AUTOMATE.md](AUTOMATE.md),
  `batches/`. Cost ~1-2.5 h Claude work + 20-40 min render per short — [AUTOMATE.md](AUTOMATE.md).

**Quality gates / learning loop**
- Verifier scores only look: "colour day / colour golden / lighting / ink / textures / characters / depth /
  composition" (story added in practice) — [AUTOMATE.md](AUTOMATE.md). Latest batch overall 4.4-5.5, none reached 6
  — [batches/2026-12-08.md](batches/2026-12-08.md); batch 1 reached 6-8 — [batches/2026-12-01.md](batches/2026-12-01.md).
- Learning: "observe first, change later"; only day-7 data; a pattern needs 8+ mature shorts, 10-point stayed-%
  median gap (or 2x views), 2 consecutive reviews, 2 batches, robust to dropping best/worst; then "Change one thing
  per batch" — [PATTERNS.md](analytics/PATTERNS.md). Primary metric: stayed %.

### Inferences
- Topic scoring rewards production fit and obscurity ("kit fit", "freshness") and has no criterion for broad
  audience appeal, curiosity gap, recognisability or searchability; "never repeat a topic or mechanism" also blocks
  doubling down on what works.
- The formula front-loads context (setting line with year) and back-loads payoff (twist at 60+ s), while viewers
  leave around 30-47 s on average.
- Titles are written as clever puns/paradoxes that hide the subject; with ~98 % feed traffic titles matter less, but
  they make the dead six unfindable by search and do nothing for the non-feed surfaces.
- No captions/on-screen text is a deliberate style choice inherited from the kit ("default rules (the original
  author's; the user may change them)"), not a data-backed one.

### Gaps
- No instruction file records why the 55-70 s length or the no-captions rule were chosen beyond copying the
  reference ("bridge") short.
- Whether custom thumbnails actually show on public shorts is unverified (Studio silently kept auto frames twice).

## 4. Weaknesses / gaps in the instructions relative to the data

### Takeaway
The instructions optimise heavily for visual craft and uniformity, while the data says the problem is reach
(no expansion beyond ~1K) and distribution hygiene (bursts killed six shorts). The learning loop is too slow and
holds every lever fixed except hook/title style.

### Cited Findings
- All tested shorts plateau at 1.0-1.26K views regardless of hook/title style — section 1 table,
  [metrics.csv](analytics/metrics.csv).
- Six shorts lost to publish bursts; no cadence rule exists — section 2, [docs/full-auto.md](docs/full-auto.md).
- Production is ~31 shorts in 8 days, 8 still private, 4 more queued — [BATCH.md](BATCH.md), section 1.
- Evidence bar requires day-7 data and 10-point gaps while observed stayed % spans only 52.5-67.2 —
  [PATTERNS.md](analytics/PATTERNS.md), [metrics.csv](analytics/metrics.csv).
- Verifier quality has fallen to 4.4-5.5 in the newest batch — [batches/2026-12-08.md](batches/2026-12-08.md).

### Inferences
1. **No publishing rule**: add spacing (e.g. max 1-2 public per day, never two within hours) — the one lever with a
   clear in-house signal.
2. **Fixed length/pace**: 215-255 words / 55-70 s for every short means length can never be tested; avg view
   ~41 s suggests testing much shorter cuts.
3. **Hook is a narrated sentence of up to 6 s with no on-screen text**; nothing governs the first 1-2 s visually.
4. **Payoff at the end** (callback twist) is after most viewers have left; no loop design.
5. **Topic score lacks an audience-demand axis** and rewards obscurity; famous-anchor topics (Big Ben, Titanic,
   Concorde) are not prioritised even though famous-thing-flaw is the hook type of two of the top-5 tested shorts
   (sledge, bigben) — weak signal.
6. **Titles/descriptions/tags are generic** (fixed 6 tags, 3 hashtags, " #Shorts" suffix); no keyword rule.
7. **Learning loop is too slow/strict** for a channel at ~1K views per short: day-7 maturity, 8+ shorts, 10-point
   gaps — while 3-5 new shorts per day continue unchanged. Views (the variable that matters) are almost constant, so
   stayed % as sole primary metric may never separate.
8. **Throughput vs. quality**: many shorts per day, falling verifier scores, and a backlog of 8 private shorts that,
   if published in a burst, would repeat the dead-six problem.
9. **Thumbnails** matter little for a 90 %+ feed-traffic channel, yet consume Studio automation; custom ones may not
   even apply.

### Gaps
- No A/B evidence yet on any packaging change; all items above are proposals inferred from the internal data and
  should be cross-checked with external Shorts-growth research covered by other researchers.
