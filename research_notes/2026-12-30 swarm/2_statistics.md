# 2. Statistics (repo data to 2026-12-17 01:48 UTC; no live_metrics.csv existed when this was run)

Re-run: `python -B analyse.py <repo> live_metrics.csv` (prints every number below; last printout in `2_out.txt`).
Set used for quality: 26 feed-tested shorts (24 v1, 2 v2). libertycut is feed-tested too but is a 34 s cut, so it is kept apart.
Never feed-tested, excluded: balloon 6 views, pisa 8, dragons 9, aurora 3, microwave 5, vasa 2, pitch 2.
All p-values are two-sided permutation tests (20,000 shuffles) unless noted.

## a. Views
| metric (n=26) | min | q1 | median | q3 | max | sd |
|---|---|---|---|---|---|---|
| views | 223 | 990 | 1,049 | 1,156 | 1,289 | 285 |
| stayed % | 43.5 | 58.5 | 61.9 | 66.0 | 71.8 | 6.2 |
| avg % viewed | 39 | 58 | 65.5 | 73.5 | 99 | 14.4 |
| likes / 100 views | 0.4 | 2.2 | 2.9 | 4.0 | 5.0 | 1.2 |
| seconds watched per showing | 12 | 25 | 27 | 29 | 42 | 6.4 |

- The ceiling is real in this data: 23 of 27 lie between 897 and 1,289, none above 1,300. Four stopped lower: trumpets 388, rotor 546,
  kingfisher 351, apollo 223 (the last two were last read young). 0 breakouts in 27 still allows a true breakout rate of up to 11 % (95 % bound).
- **Nothing measured about quality predicts views.**

| Spearman with views | all 26 | full tests only (22) |
|---|---|---|
| stayed % | -0.04, p 0.84 | -0.12, p 0.58 |
| avg % viewed | -0.04, p 0.82 | +0.21, p 0.35 |
| likes / 100 views | +0.07, p 0.75 | +0.17, p 0.44 |
| engaged share | +0.01, p 0.94 | -0.14, p 0.55 |
| seconds per showing | -0.07, p 0.74 | +0.13, p 0.56 |
| publish order | -0.45, p 0.02 | -0.37, p 0.08 |

  Raw likes correlate (+0.62) only because more showings give more likes. At n=26 only |rho| >= 0.54 is found with 80 % power, so a weak link is not excluded.
- Engaged views / views is 0.90 x stayed % (sd 0.04, rho +0.91). So "views" includes people who swiped: it is close to a count of how often the short was SHOWN.
  It measures YouTube's allocation, not the viewers' verdict.
- Spacing: within 2 h of another publish 3 fed / 6 not; spaced 14 fed / 0 not (Fisher p 0.0008). The p overstates it: the bursts are really two
  events in the channel's first two days. 11 shorts have no publish time, among them pitch (2 views, a possible counterexample).

## b. Features (27 tests per metric, 54 in all)
| split | effect | raw p | Holm, own table | note |
|---|---|---|---|---|
| words/s ~ stayed % | rho +0.59 | 0.002 | 0.06 (pooled 0.12; v1 only 0.02) | range only 3.58-3.94; same in both halves (+0.65, +0.65) |
| doer vs static opening ~ stayed % | 65.5 vs 59.8, mean +4.9 (13/13) | 0.039 | 1.0 | labelled after the results; file labels only, v1: +3.2, p 0.14 |
| surprising-claim hook ~ stayed % | mean +6.3 (5/21) | 0.041 | 1.0 | noise level |
| story year ~ stayed % | rho -0.40 | 0.042 | 1.0 | noise level |
| duration ~ stayed % | rho -0.40 | 0.043 | 1.0 | same information as words/s |
| script words ~ avg % viewed | rho -0.49 | 0.010 | 0.27 (v1 only 0.04) | range 238-255 words: 10 words cannot plausibly cost 14 points |
| statement title ~ avg % viewed | mean +15.4 (5/21) | 0.028 | 0.73 | noise level |

Everything else (story year ~ avg % viewed rho +0.43, p 0.03; other hook, title and ending types, danger, animal, hook words, real spoken hook seconds, title words, verifier) has raw p >= 0.03 and Holm p >= 0.7; most raw p > 0.2.
About 1.4 raw p < 0.05 per table are expected by chance; 5 and 4 were seen.
- Words/s is the best lead, with a doubt: pace of sentence 1 (rho +0.21, p 0.3) and of the first 10 s (+0.09, p 0.66) show nothing, and that is when people swipe.
- Famous subject (the review's post-hoc list, v1): avg % viewed 75 vs 59, mean +9.9, p 0.14; stayed -1.3, p 0.7. liberty and apollo (91, 90) agree but are v2.

Smallest true gap found with 80 % power (two-sided 5 %):
| group sizes | stayed % | avg % viewed |
|---|---|---|
| 3 vs 23 | 10.7 | 24.8 |
| 6 vs 20 | 8.1 | 18.8 |
| 13 vs 13 | 6.8 | 15.9 |
| 20 vs 20 | 5.5 | 12.8 |

## c. Verifier score
| score | stayed % | avg % viewed | likes/100 | views |
|---|---|---|---|---|
| round 1 | +0.03, p 0.90 | -0.39, p 0.05 | -0.33, p 0.10 | +0.18, p 0.39 |
| final | -0.09, p 0.65 | -0.34, p 0.09 | -0.27, p 0.18 | +0.19, p 0.36 |

No positive link with any audience outcome. The negative signs shrink when publish order is held constant (final vs avg % viewed: partial -0.21, p 0.32), because
scores fell over time (rho -0.60). Slope: -0.1 stayed points per verifier point, 95 % CI -3.3 to +3.0. Limits: only shipped shorts (final 4.6-8.0), so this does
not show that an ugly short would do fine; frogs was self-scored.

## d. Swipe vs hold
No trade-off: rho -0.06 (p 0.76). They are separate qualities. avg % viewed and "watching at 0:30" are the same measure (rho 0.98): log one.
Above both medians: kingfisher 66.7/99, wave 64.6/91, apollo 65.4/90, chariot 71.8/66, franklin 65.5/66. Below both: weigh, honeymoon, trumpets, magdeburg, whale.
Seconds watched per showing (stayed x % viewed x duration) ranks kingfisher 42, wave 39, apollo 38, liberty 35, olympic 33; weigh 12 is last.
80 % of its variation comes from % viewed.

## e. The clear-pattern bar
A 10-point median gap in a balanced split means one yes/no label explains 65 % of all variance between shorts.
| P(bar triggers) by true gap | 0 | 3 | 5 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|
| 4 vs 4 | 2 % | 8 % | 15 % | 32 % | 51 % | 66 % |
| 12 vs 12 | 0 % | 1 % | 5 % | 25 % | 50 % | 74 % |
| 40 vs 40 | 0 % | 0 % | 0 % | 12 % | 50 % | 89 % |
| **proposed rule**, 12 vs 12 | 6 % | 34 % | 65 % | 94 % | 99 % | 100 % |

It can trigger, but for a realistic 3-5 point effect MORE data makes that less likely, and it is loosest when data are few. On the real v1 data (15 splits) nothing meets it.
With shuffled labels at least one split meets it 3-10 % of the time. The simulation covers points 1-4; "2 reviews" is taken as met.

**Proposed rule**
1. One feature per test, named before the shorts are built, alternated short by short, 12 per side.
2. Confirmed = mean stayed % at least 4 points better in the predicted direction and one-sided p <= 0.10.
3. Choices that cost nothing (pace, opening type, title form): after 10 per side keep the side with the higher mean. With a true 5-point gap that is right 96 % of the time, with 3 points 86 %.
4. Splits found by looking through old data only nominate the next test.

Shorts per side for 80 % power (one-sided 10 %): 5 points 14, 6 points 10, 8 points 6; 3 points 39.

## f. Variants
| variant | n | stayed % | avg % viewed | views |
|---|---|---|---|---|
| v1 | 24 | 61.9 | 64 | 1,050 |
| v2 | 2 (liberty, apollo) | 61.6 | 90 | 636 |
| v2-cut | 1 (libertycut) | 43.7 | 71 | 941 |
| v3 | 0 public in this data | - | - | - |

v2 vs v1: avg % viewed +25.7, p 0.025 with n=2 (a lead); stayed -0.2.
**The revert test hardly tests.** v3 passes if EITHER median beats v1, and median views is a coin flip:
| 8 v3 shorts, true change in stayed % | passes as written | stayed % alone |
|---|---|---|
| -8 | 48 % | 0 % |
| -5 | 48 % | 1 % |
| 0 | 74 % | 50 % |
| +5 | 100 % | 99 % |

More v3 shorts do not repair it (24 shorts: 46 % at -5). v3 shorts needed for 80 % power against the 24 v1 shorts (one-sided 10 %): 5 points 11, 6 points 7, 4 points 22;
for avg % viewed a 10-point gain needs 12, 15 points 5.

## g. Noise
Binomial SE of stayed % is 1.5 points at ~1,000 showings (3.2 at 223). Sampling noise is 7 % of the variance between shorts; sd of true differences 6.0.
Two shorts differ for real above ~4.3 points. One short is measured well; the problem is that shorts differ for many reasons and there are few of them.
- Drift from the first reading with 200+ views to the last: at most 1.6 points (12 shorts). avg % viewed: at most 4 (5 shorts).
- liberty vs libertycut, same sentence 1 and same world: 57.8 vs 43.7 (z 6.3). Large differences can arise with the same first line. One pair, the cut only 8 h old.

## h. Data quality
- No opening_subject: apollo, weigh, libertycut (26 of 53 files). analyse.py fills weigh and libertycut from the 12-16 review; apollo = doer is my reading of "crew in the cabin".
- tudor: duration, words/s and verifier are empty in features.json but present in RESULT.md (different row format). chicago and others give "mean", not "overall": 10 files lack a round 1 score.
- wps is null in 28 of 53 files; recomputed here as words / duration for all.
- Labels outside the vocabulary: liberty and libertycut hook_type `surprising-fact`; liberty title_style `why-question`; monks title_style `number`; many free-text thumb_palette / thumb_subject values.
- hook_words label differs from the automatic count: xray 10 vs 14, flop 13 vs 14; hatch's automatic hook_words field holds the hook sentence and its label says 7 (the sentence has 8 words).
- 42 of 125 rows of public shorts have no age_h. Only 10 of 27 feed-tested shorts have a stayed % reading at 7-14 days; only 4 have one at 40-60 h.
- Views are sometimes Studio's rounded 1.0K (sledge, magdeburg, tudor appear to drop). Watch time for liberty implies 106 % viewed against 91 reported.
- The youngest last readings: libertycut 8 h, weigh 24 h, chariot 27 h, apollo 32 h, frogs 43 h, liberty 48 h.

## Hand checks against metrics.csv, features.json and RESULT.md
| short | views / stayed / % viewed | verifier r1, final | other | result |
|---|---|---|---|---|
| rotor | 546 / 58.3 / 68 | 5.1, 5.5 | doer, year-opener, 69.333 s | match |
| bigben | 1,239 / 62.0 / 65 | 6.0, 8.0 | static, famous-thing-flaw, 68.0 s | match |
| frogs | 1,289 / 70.4 / 54 | 5.0, 5.25 | static, paradox, 68.167 s | match |
| concorde | 1,053 / 57.6 / 75 | 4.3, 4.6 | static, number, 65.667 s | match |
| weigh | 897 / 43.5 / 39 | 5.4, 6.0 | no opening label, question, 70.0 s | match |
| tudor | 1,040 / 65.8 / 62 | 6.56 from the eight areas | duration 65.83 s from RESULT.md | match |
