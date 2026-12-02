# Batch of 5 shorts (BATCH PLAN, MODE auto, 2026-12-01)

## Phase 0: this machine
AMD Ryzen 5 4500U (6 cores), 16 GB RAM, AMD Radeon integrated GPU (512 MB), 147 GB free on C:.
node 26.14.0, npm 11.21.3, Python 3.12.10 (`python`), ffmpeg 9.1, git 2.56.1. `npx tsc --noEmit` passes.
Kokoro model in `~/models/kokoro`; kit at `~/kit` (commit e3b817b). onnxruntime 1.32 crashes on import here, 1.20.1 works.
`REMOTION_TMP=C:/Users/danie/remotion-tmp`, `REMOTION_GL=angle`.
Speed test (VasaShort): preview stills at 0.5 scale 6.7 s each; 30 frames at 1440x2560 in 35 s including the bundle
(about 0.8 s/frame, so about 30 min for a 2,000-frame short).

## Phase 1: topics (suggest 8, pick 5)
Scores out of 10: visual / analogy / jokes / kit fit / freshness.

| Topic | Physics | Era, place | Vis | Ana | Jok | Kit | Fre | Avg | Picked |
|---|---|---|---|---|---|---|---|---|---|
| First balloon passengers: a sheep, a duck and a rooster ([Versailles](https://en.chateauversailles.fr/discover/history/key-dates/first-hot-air-balloon-flight)) | buoyancy of hot air | 1783, France | 9 | 9 | 9 | 9 | 8 | 8.8 | yes |
| Big Ben cracked by a too-heavy hammer ([Parliament](https://webtest.parliament.uk/about/living-heritage/building/palace/big-ben/building-clock-tower/constructing-the-most-accurate-clock-in-the-world)) | impact on brittle bronze | 1859, England | 8 | 8 | 8 | 9 | 8 | 8.2 | yes |
| The exploding whale of Florence, Oregon ([Wikipedia](https://en.wikipedia.org/wiki/Exploding_whale)) | explosions throw, not erase | 1970, USA | 10 | 8 | 9 | 7 | 7 | 8.2 | yes |
| Tower Bridge bus jump ([Tower Bridge](https://www.towerbridge.org.uk/stories/bus-jump)) | momentum over a gap | 1952, England | 9 | 7 | 8 | 9 | 7 | 8.0 | no: London again (Big Ben scores higher) |
| Leaning Tower of Pisa, saved by a war ([Wikipedia](https://en.wikipedia.org/wiki/Leaning_Tower_of_Pisa)) | soil settlement, weight over the base | 1173-2001, Italy | 9 | 8 | 7 | 9 | 6 | 7.8 | yes |
| Gimli Glider: pounds vs kilograms ([Wikipedia](https://en.wikipedia.org/wiki/Gimli_Glider)) | gliding, trading height for distance | 1983, Canada | 9 | 7 | 8 | 6 | 8 | 7.6 | yes |
| Project Habakkuk, the ice aircraft carrier ([Wikipedia](https://en.wikipedia.org/wiki/Project_Habakkuk)) | composite (pykrete) toughness | 1943, Canada | 7 | 7 | 8 | 7 | 9 | 7.6 | no: key anecdote (bullet ricochet) not sourced |
| Boston molasses flood ([Wikipedia](https://en.wikipedia.org/wiki/Great_Molasses_Flood)) | viscosity, cold syrup | 1919, USA | 8 | 9 | 3 | 7 | 7 | 6.8 | no: 21 deaths, no room for jokes |

The five picked differ in era (1173-2001, 1783, 1859, 1970, 1983), place (Italy, France, England, USA, Canada) and
mechanism (soil, buoyancy, brittle impact, explosion, gliding). The Bridge (resonance) and Vasa (centre of gravity)
mechanisms are not repeated.

## Phase 2: scripts (approved in auto mode, all facts sourced in each `shorts/<name>/SCRIPT.md`)
| Short | Words | Est. at 3.7 w/s |
|---|---|---|
| balloon | 251 | 67.8 s |
| bigben | 246 | 66.5 s |
| whale | 254 | 68.6 s |
| pisa | 252 | 68.1 s |
| gimli | 251 | 67.8 s |

## Queue
| # | name | title | composition | branch | status |
|---|---|---|---|---|---|
| 1 | balloon | The Sheep Who Flew First | BalloonShort | short/balloon | building |
| 2 | bigben | The Bong Is Broken | BigBenShort | short/bigben | todo |
| 3 | whale | Get a Whale of a Deal | WhaleShort | short/whale | todo |
| 4 | pisa | Saved by a War | PisaShort | short/pisa | todo |
| 5 | gimli | The Jet That Finished the Race | GimliShort | short/gimli | todo |
