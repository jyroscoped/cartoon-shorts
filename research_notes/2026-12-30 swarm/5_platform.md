# 5. Platform research (2026-12-30)

Grades: OFFICIAL (YouTube/Google page read directly unless noted) / DATASET (sample and method stated; all are vendors' observational samples) / VENDOR (claim without usable method) / ANECDOTE / INFERENCE (mine).
Text copies of the pages read: `5_raw/*.txt` in this folder.

## 1. New or missed

| Claim | Grade | Source |
|---|---|---|
| Shorts incident, December 2026. YouTube acknowledged on 21 Dec that new Shorts could show 0 views and that views and impressions dropped. It did not say whether delivery or only counting was hit. The Help thread is now titled "[FIXED]". Thread bodies did not load for me; wording comes from search extracts and press. | OFFICIAL (thread title), press for detail | [Help thread](https://support.google.com/youtube/thread/482113939?hl=en), [Storyboard18](https://www.storyboard18.com/digital/youtube-investigating-technical-glitch-affecting-shorts-view-counts-ws-l-117167.htm), [cut.pro](https://cut.pro/en/blog/youtube-shorts-zero-views-glitch-2026) |
| Creators date the start to 2, 8, 10 or 12 Dec, and some say it continued after the fix (one as late as 29 Dec). | ANECDOTE | [thread "since Dec 2"](https://support.google.com/youtube/thread/480325691/new-shorts-get-almost-no-shorts-feed-views-since-dec-2-2026?hl=en), [thread "since Dec 8"](https://support.google.com/youtube/thread/481602080/youtube-shorts-views-suddenly-dropped-to-nearly-zero-since-december-8-2026?hl=en) |
| No announced ranking change in December. Latest is the 1 Oct 2026 originality update. | VENDOR tracker, checked 23 Dec | [Monal Radar](https://monalradar.com/blog/youtube-algorithm-changes) |
| The October update concerns re-uploaded and remixed content of OTHER creators. "Template-based bulk changes" describes edits that do not make a borrowed clip original. | Press report of an official video; official post body did not load | [SEJ](https://www.searchenginejournal.com/youtube-original-shorts-reposted-clips-reach/591774/), [YouTube post](https://support.google.com/youtube/blog/470890423/prioritizing-original-content-on-shorts?hl=en) |
| Monetization policy now has "Generic or Repetitive Content", "Unsatisfying or Off-putting Content" and "AI Personas Related to Sensitive Topics". Not allowed: a "highly similar storyline template across multiple videos", "templated storylines", content that feels "interchangeable from video to video". Allowed: same intro/outro, a series, if each has a distinct storyline. AI tools are fine with original narrative. This is a monetization test, not a stated reach rule. | OFFICIAL | [Help 1311392](https://support.google.com/youtube/answer/1311392?hl=en) |
| Views: every start or replay counts for all formats (Aug 2026); TV co-views added 16 Nov 2026. Engaged views exclude loops and co-views. | OFFICIAL | [Analytics revision history](https://developers.google.com/youtube/analytics/revision_history), [Help 12220281](https://support.google.com/youtube/answer/12220281?hl=en) |
| AI disclosure is required only when content seems realistic. A fully animated video is a listed exemption; so are AI help with script, title, thumbnail, and cloning one's OWN voice. AI-generated music is listed as needing disclosure. Generic TTS narration is not mentioned either way. | OFFICIAL | [Help 14328491](https://support.google.com/youtube/answer/14328491?hl=en) |
| Labels for animated content or non-music AI audio may appear in the expanded description. A label does not change recommendation or earning. Auto-detection since May 2026 targets photorealistic AI. | OFFICIAL | same page; [YouTube blog](https://blog.youtube/news-and-events/improving-ai-labels-viewers-creators/) |
| Hashtags: more than 60 and all are ignored; up to three show by the title. Third-party guides still say 15. Tags: "Not important". | OFFICIAL | [Help 6390658](https://support.google.com/youtube/answer/6390658?hl=en), [Help 141805](https://support.google.com/youtube/answer/141805?hl=en) |
| Custom Shorts thumbnails are open to all creators and settable by API (section 4). | Press / OFFICIAL | [Social Media Today](https://socialmediatoday.com/news/youtube-enables-custom-shorts-thumbnails/875687), [Data API history](https://developers.google.com/youtube/v3/revision_history) |
| Studio's A/B tests exclude Shorts. Version testing for Shorts is reported for 2027. | VENDOR citing TechCrunch | [cut.pro](https://cut.pro/en/blog/youtube-video-ab-testing-retention-2026) |

## 2. The ~1,000-view plateau

**Official**
- Ranking inputs for Shorts ARE published: "% of viewers who chose to view, avg. view duration and avg. % viewed", then likes and post-watch surveys; plus topic interest, competition, seasonality. No weights. Shares, comments and subscriptions are named only as viewer-taste signals on the [general page](https://support.google.com/youtube/answer/16533387?hl=en). [Help 11914225, Shorts tab](https://support.google.com/youtube/answer/11914225?hl=en&co=YOUTUBE._YTVideoType%3Dshorts)
- Average % viewed and average duration are computed only "among those who stayed to watch". So stayed % and avg % viewed are separate stages. [Help 12220281](https://support.google.com/youtube/answer/12220281?hl=en)
- Relative watch time matters more for short videos. [Help 141805](https://support.google.com/youtube/answer/141805?hl=en)
- Seed audience: Sherman, 2023, "may get a lot more traffic or it may kind of taper off". Ritchie called these views "more like impression than traditional views"; Sherman called a new creator's early views "exploratory". Read through secondary transcripts. [OutlierKit](https://outlierkit.com/resources/youtube-shorts-algorithm/), [OnlineMarketing.de](https://onlinemarketing.de/social-media-marketing/warum-so-viele-shorts-nach-1-000-views-stagnieren)
- The Shorts feed "may tune up on the recency of content". [Help 16559651](https://support.google.com/youtube/answer/16559651?hl=en)

**Dataset** (selected, not random)
- 32,069 Shorts, 30+ days old: no pile-up below 1,000 (373 at 900-999, 411 at 1,000-1,099, 528 at 1,200-1,299). No universal 1,000 cap. [OverseerOS](https://www.overseeros.com/blog/youtube-shorts-stuck-at-10k-views)
- 2,261 Shorts from channels under 1,000 subs, 7-30 days old: median 115 views and 75th percentile 1,004 for channels with 1-99 subs; 1,141 and 2,145 for 100-999 subs. 120 (5.3 %) reached 10K. [OverseerOS](https://www.overseeros.com/blog/can-youtube-shorts-go-viral-with-under-1000-subscribers)
- 367,243 new channels: median Short 1,275-1,362 views at 30 days; 20.9 % of Shorts reached 10K, but only 48.0 % of channels had one among their first ten. If each try were independent it would be about 90 %, so breakouts cluster by channel. [vidIQ](https://vidiq.com/research/youtube-first-10-videos-study/) (the 90 % is my arithmetic)
- Pick-up later: 160 matched Shorts had a median 80.7 % of day-30 views by day 7; 21.3 % at least doubled between day 7 and day 30. [OverseerOS](https://www.overseeros.com/blog/youtube-shorts-views-after-7-days). After day 30, Shorts under 1,000 views gained a median of 1 view in about 8 days (n=1,546). [OverseerOS](https://www.overseeros.com/blog/do-youtube-shorts-get-views-after-30-days)
- Stayed %: the only traceable benchmark is Paddy Galloway, April 2023: 5,400 Shorts, 33 channels; best were usually 70-90 %, under 60 % rarely did well. Predates the view-count change; original thread not read. [Shortimize summary](https://www.shortimize.com/blog/youtube-shorts-retention-rate)

**Vendor / anecdote**: "seed = 1,000-3,000 people", "70 % unlocks", "85-95 % APV is good". No method given.

**Reading (INFERENCE)**: 1,000-1,260 views on a 16-subscriber channel is about the 75th percentile of the under-100-sub sample. It is a normal seed result, not evidence of a penalty.

## 3. Frequency, topic, backlog

| Claim | Grade | Source |
|---|---|---|
| "There is no minimum posting cadence." Growth in views across uploads "is not correlated with time between uploads". | OFFICIAL | [Shorts tab](https://support.google.com/youtube/answer/11914225?hl=en&co=YOUTUBE._YTVideoType%3Dshorts), [Help 141805](https://support.google.com/youtube/answer/141805?hl=en) |
| "Quality over quantity." One miss does not hurt, but "frequently sharing content that doesn't resonate, can, over time, affect your channel's overall performance." | OFFICIAL | [Help 16533387](https://support.google.com/youtube/answer/16533387?hl=en) |
| Spacing: 18,148 uploads. In 197 channels the median Short posted under 3 h after another got 0.82x the views of one posted 12-48 h after; 65.5 % of channels favoured the longer gap. Pooled medians: under 1 h 7,978, 12-24 h 21,530, 24-48 h 24,022. Observational. | DATASET | [OverseerOS](https://www.overseeros.com/blog/how-long-to-wait-between-youtube-shorts) |
| New channels: viewers are drawn to "demonstrated expertise or a clear niche"; a library of quality videos helps. New formats do not "confuse the algorithm". | OFFICIAL | [Help 16559651](https://support.google.com/youtube/answer/16559651?hl=en) |
| Private or unlisted time is neutral. No source discusses backlog size. | OFFICIAL (unlisted wording) | same page |
| Publish time is not known to affect long-term performance. | OFFICIAL | [Help 141805](https://support.google.com/youtube/answer/141805?hl=en) |

## 4. API mechanics (all OFFICIAL unless marked)

- **Private lock removed.** Since 2 Nov 2026 uploads from unverified API projects are no longer forced private, and an unspecified `privacyStatus` defaults to PUBLIC. [Data API history](https://developers.google.com/youtube/v3/revision_history); confirmed on the [audit page](https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits). The docstring in `scripts/youtube_upload.py` ("Videos from an API project YouTube has not audited stay private anyway") is out of date; the script does send `private` explicitly.
- **Quota.** `videos.insert` has its own bucket: 100 calls a day, 1 unit each. Everything else shares 10,000 units; `thumbnails.set` 50, `videos.update` 50, `videos.list` 1. Resets at midnight PT. [Quota table](https://developers.google.com/youtube/v3/determine_quota_cost)
- **`uploadLimitExceeded`** is the CHANNEL's daily limit, "entirely separate from your Google Cloud project's API quota". [Errors](https://developers.google.com/youtube/v3/docs/errors). It covers desktop, mobile and API together ([Help 57407](https://support.google.com/youtube/answer/57407?hl=en-GB)). No number is published. Advanced features (channel history, or ID/video verification) may raise it; otherwise wait 24 h ([Help 9890437](https://support.google.com/youtube/answer/9890437?hl=en)). ID verification is the user's step.
- **7-day token.** Applies to External projects in "Testing". Two ways out:
  - *Personal mode*: only the creating Google Account can use it; no verification, no 7-day expiry, no warning screen. Must be chosen when a NEW project is configured; an existing External project cannot switch. [Audience page](https://support.google.com/cloud/answer/15549945?hl=en). YouTube scopes are not mentioned; not tested.
  - *In production*, unverified: allowed under 100 users, who click through the warning. [Verification not needed](https://support.google.com/cloud/answer/13464323?hl=en). Sign in once more for a new token.
  - Tokens still die after 6 months unused or when revoked. [OAuth docs](https://developers.google.com/identity/protocols/oauth2)
- **`status.publishAt`** works only if the video is private and was never published. With `videos.update`, a past time publishes immediately. [Video resource](https://developers.google.com/youtube/v3/docs/videos). Rescheduling uses [`videos.update`](https://developers.google.com/youtube/v3/docs/videos/update), which needs `youtube` or `youtube.force-ssl`, not `youtube.upload`.
- **`thumbnails.set` supports Shorts since 3 Nov 2026** and accepts the `youtube.upload` scope the script already has. Call it only when `processingDetails.processingStatus` is `succeeded`. JPEG/PNG, up to 50 MiB. [Reference](https://developers.google.com/youtube/v3/docs/thumbnails/set). Reading that status uses `videos.list`; I did not check whether the upload scope alone allows it. Help recommends 9:16, 2160x3840. [Help 72431](https://support.google.com/youtube/answer/72431?hl=en)
- **Analytics API.** The query page asks for `youtube.readonly` as well as `yt-analytics.readonly`. [reports.query](https://developers.google.com/youtube/analytics/reference/reports/query)
  - Available: `views`, `engagedViews`, `averageViewDuration`, `averageViewPercentage`, `likes`, `shares`, `subscribersGained`; `creatorContentType=SHORTS`; traffic source `SHORTS`; per-video retention (`audienceWatchRatio`, `relativeRetentionPerformance`, `stoppedWatching`) in 100 steps, one video per call. [Metrics](https://developers.google.com/youtube/analytics/metrics), [channel reports](https://developers.google.com/youtube/analytics/channel_reports)
  - Not in the metrics list: stayed to watch, swiped away, shown in feed.
  - Proxy (INFERENCE): `engagedViews / views` for traffic source `SHORTS`. Loops and co-views inflate `views`, so it should read below Studio's stayed %. Calibrate on shorts with known Studio values first.
  - Data lags 48-72 h; Google points to `videos.list` for current counts. [Data model](https://developers.google.com/youtube/analytics/data_model)

## 5. Captions and sound

- No official or methodologically sound figure for sound-off viewing of Shorts was found. YouTube's 96 % sound-on claim is from 2016 and covers all of YouTube ([Nieman Lab](https://www.niemanlab.org/reading/youtube-takes-a-shot-at-facebook-our-audience-continues-to-watch-not-scroll-with-sound-on/), search extract). The 74-85 % sound-off figures are about Facebook ([Sprout](https://sproutsocial.com/insights/social-media-video-statistics/), search extract).
- Burned-in captions "15-25 % higher retention" and "17 % higher completion" are vendor claims without a traceable method. VENDOR, seen in search extracts only.
- So captions remain an open test, not a rule.

## 6. The 2026-12-08 research, checked

| Claim there | Verdict |
|---|---|
| "YouTube has not published Shorts ranking signals" (notes) | Wrong. Signals are published, weights are not (section 2). |
| 13 tests with no 10K hit happen "only about 5 %" of the time, so the channel is "consistently missing the upside" | Weak. It assumes independent tries. In the same vidIQ study 52 % of channels had no 10K Short in their first ten. |
| Bursts killed six shorts ("high confidence") | Confounded. All six went public 2-3 Dec, when creators elsewhere report new Shorts stopped getting feed views. Three from the same 2 Dec burst were tested, and singles from 4 Dec were too, so spacing is still plausible. The spacing dataset supports the rule independently. |
| "Nobody ... has studied Shorts published minutes apart" | Overstated. The OverseerOS study it cites has an under-1-hour group, and its pooled median (7,978) is the lowest of the nine groups. |
| Sherman's "10 short threshold" quote = no frequency penalty | Quote is cut. It ends "that you somehow unlock a secret": no bonus for volume. The no-penalty idea is better supported by Help pages. |
| October update demotes "template-based bulk changes", used against the channel's own script template | Misapplied. It is about altering other people's clips. The monetization policy is the right source for varying the template. |
| Views are final after about 12 h, so day 7 adds nothing | Fits this channel, not general: 21.3 % of a matched sample doubled after day 7. |
| Average view 41.5 s means the average viewer left before the payoff | Denominator missed: the average covers only viewers who stayed. |
| Unaudited API projects stay private (repo script note) | Obsolete since 2 Nov 2026. |
| Publish hour is a weak lever; private time is neutral; no official stayed % target | Hold. |

## 7. Not known
Seed size, thresholds and signal weights; whether the December incident cut delivery or only counts, and for which channels; whether a Short can get a second test and what triggers it; any current stayed % benchmark; effect of TTS voice, captions or backlog size on reach; the channel's exact daily upload limit.
