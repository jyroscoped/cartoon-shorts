# 3. Creative forensics: first seconds, hold, format (2026-12-30; metrics as of 2026-12-15/17)

Sample: 27 released shorts with data (26 when libertycut is left out as a repeat of liberty). All final.mp4 files were present.
Contact sheets: sheet_01..10_*.jpg (0 / 0.5 / 1 / 2 / 3 s), phone_size_1s.png (1 s frame at 110 px), strip_high_hold.jpg, strip_low_hold.jpg.
Scripts: sheet.py, early.py (cuts, flash, words by 3 s), stats.py, strip.py.

LIMITS. Semi-blind: outcomes were known before the frames were viewed. All hand codes (deed, spent hook, odd, face) are mine, one coder,
made after seeing outcomes. About 15 features x 2 outcomes were tried with n = 26-27, so p values are descriptive and uncorrected.
apollo (223 views), kingfisher (351), trumpets (388), rotor (546) are small; libertycut was read at 8 h, weigh at 24 h.

## 1. Semi-blind pass
Face = tallest face at 1 s as % of frame height, by eye. Odd = strange thing visible by 1 s (1 yes, .5 partly or tiny). Flash = white flash, s.
| short | biggest thing 0-2 s | face | odd | motion / cuts | flash | spoken by 3.0 s |
|---|---|---|---|---|---|---|
| apollo | cabin, three men with dizzy faces; dim | 14 | .5 | slow push, cut 2.5 | 2.5 | full hook + "In April nineteen" |
| bigben | clock tower; cracked bell from 2 s | 0 | 0 | almost still, cut 1.9 | 4.3 | "...a bell that's been broken" |
| broughton | soldiers marching at the lens | 10 | .5 | strong, cut 2.4 | 3.2 | "...wreck a bridge, just by walking in time" |
| bus | empty Tower Bridge, no bus | 0 | 0 | almost still, cut 3.0 | 4.1 | "...one small design problem" |
| chariot | sailing wagon, horses enter at 2 s | 6 | 1 | steady, cut 4.0 | 5.3 | "...raced along a Dutch beach faster than" |
| chicago | brick shopfront, tiny men at jacks | 5 | .5 | steady, cut 4.1 | 5.5 | "Six thousand jacks, six hundred men, and a row of shops" |
| concorde | small plane in empty sky | 0 | 0 | least of all, cut 2.2 | 3.8 | "Thirty centimetres... could grow in the middle" |
| franklin | pond and trees, small man with spoon | 9 | .5 | slow; pond calms at 2 s | 4.1 | "...flattened the waves on a whole pond" |
| frogs | battery column; frog legs only at 3 s | 0 | 0 | slow push, cut 2.2 | 3.3 | full hook |
| gimli | sunset, tiny plane | 0 | .5 | very low | 6.3 | "...jet ran out of fuel" |
| honeymoon | waterfall, small couple | 6 | 0 | slow, cut 2.2 | 5.4 | "...packed a thermometer" |
| hovercraft | tree and empty water; man enters at 2 s | 0 | 0 | almost still | 3.7 | "...decides boats are" |
| kingfisher | empty tunnel mouth | 0 | 0 | slow | 3.6 | "...people kept hearing a boom" |
| liberty | copper-orange statue | 0 | 1 | tilt, cut 2.1 | 2.1 | full hook + "She was a gift from" |
| libertycut | the same shot | 0 | 1 | same | 2.1 | full hook + "She arrived from France" |
| magdeburg | horses, driver out of focus, face turned away | 9 | .5 | push | 3.9 | "...tug of war against absolutely" |
| monks | field, church, ring of tiny monks; close at 2 s | 3 | .5 | slow, cut ~2 | 2.5 | full hook |
| olympic | ship's side, rower's back | 3 | 0 | steady, cut 2.5 | 2.5 | full hook |
| pendulum | deadpan man, ball half out of frame | 18 | 0 | push, cut 2.1 | 2.1 | full hook + "In 1851" |
| rotor | sails and dock, small man | 8 | 0 | slow push | 3.9 | "...took the sails off" |
| shadow | old man standing | 11 | 0 | slow; Earth bubble at 2 s | 3.5 | "...measured the whole Earth. With a stick" |
| sledge | statue and crew; water pourer at 2 s | 8 | .5 | slow, cut 1.6 | 5.0 | "...smartest worker in a famous Egyptian" |
| trumpets | men waiting by a track | 9 | 0 | train enters at 1-2 s | 3.8 | "...and half a note proved a strange" |
| tudor | man with ice block on a ship | 10 | 1 | steady, cut 1.4 | 2.9 | full hook |
| wave | canal wave with a rider alongside | 5 | 1 | steady | 5.1 | "...chased one single wave" |
| weigh | diagram card of scales, white-grey | 0 | .5 | card, flash, then two sets in 3 s | 1.2 | full hook |
| whale | beach, whale, tiny crowd | 3 | 1 | almost still | 5.5 | "...a dead whale on its beach" |
| jumbo, jumbocut (v3) | elephant and ringmaster walking at us | 22 (elephant) | 1 | walking, cut 2.6 | 3.9 | "...the Brooklyn Bridge to prove it" |
| lawnchair (v3) | laughing man in flying chair | 15 | 1 | floating, cut ~2.3 | 2.5 | full hook |

## 2. What goes with staying (top 7 vs bottom 7)
Top: chariot, frogs, monks, shadow, sledge, kingfisher, broughton. Bottom: liberty, concorde, chicago, trumpets, honeymoon, libertycut, weigh.

**A. Sentence 1 reports an event** (someone or something did it), against a question, a noun list, or a state ("had", "has", "used to be").
Top 7: 7 of 7. Bottom 7: 2 of 7. All: 65.5 (15) vs 59.7 median (11, without libertycut); p about 0.05; same gap without the best and worst.
Counterexamples: honeymoon 52.6, trumpets 53.8, rotor 58.3 are events; tudor 65.8 is a question.
**B. Static opening picture.** Static in 2 of 7 top, 6 of 7 bottom. Medians 59.8 vs 65.5, p about 0.08.
Counterexamples: frogs 70.4, kingfisher 66.7, gimli 63.1 static; trumpets 53.8, rotor 58.3, magdeburg 59.7 with a doer.
Together: event + doer 65.8 (10), event + static 63.1 (5), no event + doer 60.3 (3), no event + static 58.5 (8). The cells suggest the sentence
matters at least as much as the picture, but the two overlap and the cells are small.
**C. The liberty pair.** Picture is identical for the first 2.5 s, sound the same over the 2.2 s checked (correlation 0.997), yet 57.8 vs 43.7 stayed.
Sampling error alone is about 2 points, and other shorts moved about 2 points or less after their first 6 h. So something other than those first
2.5 s moved stayed % by 14 points. Candidates: the audience had just seen that opening (40 h earlier), the day, or what follows 2.5 s. The data cannot separate them.
Consequence: a gap under about 14 points between two single shorts says little about their openings.

**No visible link with stayed % (rank correlation):** flash time +0.05, cuts in 30 s +0.04, longest gap between cuts +0.05, motion in first 2 s -0.18,
odd thing visible by 1 s +0.09, sentence length +0.02, proper nouns +0.12. Face size +0.24 (p 0.23) is weak.
Getting to the odd idea sooner did not help: weigh, liberty and pendulum say it by about 1.5 s and stayed 43.5 / 57.8 / 60.3; sledge is still
setting up at 3 s and stayed 66.7.

## 3. What goes with holding (% viewed)
**D. The gap is already there at 0:30.** Still watching at 0:30 tracks average % viewed at rho 0.98. liberty had 92.7 % left at 0:30, before its payoff
(about 34 s). So payoff position after 0:30 cannot be the main reason; 3-30 s is where to look.
**E. "Spent" first sentence.** Coded spent when sentence 1 already tells the outcome and the script then goes back to set it up (gimli, monks, whale,
broughton, shadow, trumpets, honeymoon, sledge, frogs, franklin, chariot): median 58 % viewed (11) vs 69 (15), p about 0.01. The highest spent
one is 66. Among unfamiliar subjects only: 57 vs 68. Counterexamples: weigh 39, magdeburg 59, tudor 62 leave it open and still lose people.
The most hindsight-prone code here.
Spent hooks stay better (66.1 vs 59.8), so there is a trade-off. Three shorts escape it: kingfisher (66.7/99), apollo (65.4/90), wave (64.6/91):
an event whose cause or outcome is open. Two of those three have few views.
**F. Familiar subject.** 75 vs 59 % viewed (7 vs 19), p about 0.01; no gain on stayed (59.8 vs 63.1). Counterexamples: wave 91 and kingfisher 99 unfamiliar; franklin 66, bigben 65 familiar.

**No visible link with hold:** cuts in 30 s (-0.03), longest gap (+0.08), sentence length (-0.01), short sentences (+0.11), proper nouns in the first 110 words (-0.08).
kingfisher holds 99 with a 12 s stretch of diagram cards; broughton has the most detected cuts and holds 53. Diagram cards mid-video are not shown to be dead stretches.
"Luckily / Unluckily / You see" is in wave, kingfisher and olympic (91, 99, 82), so the formula alone does not kill hold.
A shorter cut did not hold better: libertycut 71 vs liberty 91.
weigh, the worst on both: card opening, flash at 1.2 s, three sets in 3 s, then about 9 s on shyness before weighing starts (about 12 s). Several causes at once; none can be isolated.

## 4. Format, judged as a phone viewer (opinion unless stated)
- Sound off, the picture alone explains the oddity in roughly 6 of 27 (chariot, wave, tudor, whale, liberty, libertycut). Others need the voice. No short has captions or
  a text hook, so the effect is UNTESTED here. gimli has words on cards and holds 46, but that is no test of captions.
- Voice speed is 3.6-4.0 words/s in every short: no variation, so no evidence either way.
- Sameness: every short uses a full-white flash, all within 1.2-6.3 s, then a setting line. Flash time has no link with stayed, but there is no short without one to compare.
- Size: only apollo and pendulum show a face of 14 % of frame height or more at 1 s. At 110 px, gimli, concorde, hovercraft, kingfisher, monks and whale read as landscape.

## 5. v3 shorts and the four new scripts
| short | sentence 1 | verdict |
|---|---|---|
| jumbo | event, doer, 14 words | Opening fixed (large, moving, odd). Hook is spent ("to prove it wouldn't fall down"), then about 18 s of backstory before elephants return (about 22 s). Hold risk |
| jumbocut | same | Same first 5.3 s as jumbo: repeats the liberty / libertycut set-up |
| lawnchair | event, doer, 12 words, done by 2.3 s | Best opening made so far: big face, odd at frame 0. Rope snaps at about 19 s. How he gets down stays open |
| otis | "Early elevators had one small flaw." | Not fixed. A state, no doer, near copy of bus ("one small design problem", 59.2). The strange act (cut the rope) comes at about 27 s. The 12-15b plan had a better line: "Elisha Otis stood on an elevator and had the rope cut." |
| velcro | "What if the best idea of your life was stuck to your dog?" | Not fixed. Question, no event. "Velcro" is first said at about 58 s. 266 words, over the 255 limit |
| albatross | "In 1979, a man pedalled from England to France. Through the air." | Good: event, doer, outcome under threat until about 58 s. Needs the pilot's face and legs large, not the whole plane |
| blondin | "This man once cooked an omelette on a tightrope..." | Good event and doer. Same "This man..." build as lawnchair. Middle is a list of feats; the omelette is at about 30 s |
All four are labelled "script v1" and all four use "Luckily / Unluckily / You see". niagara and niagaracut also share their first 5.7 s.
Script times are estimates at 3.75 words/s.

## 6. Suggested tests (none of this is confirmed under the PATTERNS.md bar)
Test event + open outcome first. A text hook and a no-flash opening are cheap single-change tests. Do not change them in the same short.
