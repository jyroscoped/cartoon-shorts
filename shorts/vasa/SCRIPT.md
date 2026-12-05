# "The Warship That Stood Up" - script v2 (2026-12-02)
Format: vertical cartoon 3D short, 55-70 s at ~3.7 words/s, one steady narrator, no captions, English only.
Story, characters and wording are our own.
Lead: Vasa

## Facts (with sources)
| # | Fact | Source |
|---|---|---|
| 1 | Vasa, Swedish warship built 1626-1628 for King Gustav II Adolf, carried 64 cannons on two gun decks. | [Vasa (ship), Wikipedia](https://en.wikipedia.org/wiki/Vasa_(ship)); [Britannica](https://www.britannica.com/topic/Vasa-warship) |
| 2 | Too much weight high in the hull and too little ballast (about 120 t) made her top-heavy. | [Wikipedia](https://en.wikipedia.org/wiki/Vasa_(ship)); [Vasa Museum: disaster](https://www.vasamuseet.se/en/vasa-history/disaster) |
| 3 | Before sailing, a stability test at the quay: 30 men ran from side to side; after about 3 runs she rolled so much it was stopped for fear she would capsize. The voyage went ahead anyway. | [Wikipedia](https://en.wikipedia.org/wiki/Vasa_(ship)); [Discover Magazine](https://www.discovermagazine.com/the-vasa-warship-sank-after-only-25-minutes-of-sailing-taking-30-lives-with-47131) |
| 4 | 10 August 1628: crowds watched her leave; she fired a salute. A first gust heeled her and she righted; a stronger gust off Tegelviken pushed her over, water poured in through the open gunports and she sank after about 1,300 m, in about 32 m of water. About 30 people died. | [Vasa Museum: disaster](https://www.vasamuseet.se/en/vasa-history/disaster); [Wikipedia](https://en.wikipedia.org/wiki/Vasa_(ship)) |
| 5 | The king was away at war (in Prussia) and was not on board; the builders said the king had approved the main dimensions. | [Vasa Museum: inquest](https://www.vasamuseet.se/en/vasa-history/inquest); [Library of Congress blog](https://blogs.loc.gov/law/2024/08/visiting-the-vasa-pic-of-the-week/) |
| 6 | At the inquiry, shipbuilder Arendt de Groote's answer to why she sank was "Only God knows". Nobody was officially blamed or punished, and all those questioned were later promoted. | [Vasa Museum: inquest](https://www.vasamuseet.se/en/vasa-history/inquest) |
| 7 | Cold, brackish Baltic water has no shipworm, so the hull survived (about 95-98 % original). Raised in 1961 (333 years later). | [Wikipedia](https://en.wikipedia.org/wiki/Vasa_(ship)); [Vasa Museum timeline](https://www.vasamuseet.se/en/explore/vasa-history/timeline) |
| 8 | The Vasa Museum gets well over a million visitors a year (figures quoted 0.85-1.5 M depending on year; 45 M+ since 1961). | [Vasa Museum timeline](https://www.vasamuseet.se/en/explore/vasa-history/timeline); [USNI museum report](https://www.usni.org/magazines/naval-history-magazine/2010/april/museum-report) |

Kept out on purpose (sources conflict): exact ballast tonnage, who ran the test, the shipbuilder Hybertsson's death year, death toll beyond "about 30".
Tone rule: the jokes land on the king, the builders and the inquiry, never on the people who drowned (deaths are not mentioned as a gag).

## Beats
| Beat | Lines |
|---|---|
| Hook | 1 |
| Setting | 2-3 |
| Action (escalation x4) | 4-9 |
| Snap | 10 |
| Deadpan double line | 11-12 |
| Explanation (canoe analogy) | 13-15 |
| Consequence | 16-17 |
| Callback twist | 18-19 |

## Script
1. Sweden built the most powerful warship in the world, and it sank before it left the harbour.
2. It's 1628, and the king wants a ship that scares every navy in Europe.
3. So the builders stack sixty-four cannons on two decks, high above the water.
4. Before launch, the admiral has thirty sailors run across the deck as a test.
5. After three runs, the ship rolls so hard he stops them before it tips over at the dock.
6. Then everyone agrees it's probably fine.
7. Launch day: crowds cheer, the cannons fire a salute, and the sails fill.
8. A small gust, and the ship leans. It stands back up.
9. A second gust, and water pours in through the open gun hatches.
10. Thirteen hundred metres later, Europe's mightiest ship is on the bottom of the harbour.
11. Luckily, the king wasn't on board.
12. Unluckily, he's the one who approved the design.
13. You see, a boat stays upright when its heaviest weight sits low.
14. Ever stood up in a canoe? Sitting down you're fine, but stand up and the smallest wobble flips you over.
15. This ship was standing up.
16. At the inquiry, the builders said the king approved it, and the official answer was, "Only God knows."
17. Nobody was punished, and everyone they questioned got promoted.
18. Three hundred and thirty-three years later, they pulled it back up, almost perfectly preserved.
19. Today, over a million people a year come to see it, way more than ever saw it sail.

## Voice (Phase 4)
- Kokoro-82M (Apache-2.0, offline ONNX, model from the kokoro-onnx GitHub release), voice `am_michael`, speed 1.33,
  each line rendered on its own and joined with 0.12 s gaps: `python scripts/tts_kokoro.py SCRIPT.md voice am_michael 1.33 0.12`.
- 64.54 s, 242 words, 3.75 words/s. Exact line spans in `voice/lines.json`.
- Word timings: `python scripts/align_words.py voice/voice.wav SCRIPT.md voice/words.json voice/lines.json`
  (pocketsphinx forced alignment per line: 19/19 lines aligned, 0 fallback; hand-check: all 242 words in order and
  inside their line; only flags were 9 reduced "a" words of 30-50 ms, which is normal at this pace).
