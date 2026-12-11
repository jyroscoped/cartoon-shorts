// niagaracut: the 37 s cut of niagara. The world, cast, cameras and props are the parent's, posed on its own timeline
// (pstory.ts, parent frames); this file is the cut's timeline: each cut shot plays one parent shot from a chosen
// parent frame (mapAt), so the key words of the shorter voice land on the same pictures.
import type { LightName } from "../../engine/lights";
import * as P from "./pstory";

export const FPS = 30;
export const TOTAL = 1168;
const T = (f: number) => f / FPS;

// ---------------- key word frames (voice/niagaracut/words.json) ----------------
export const W = {
  the: 0, us: 2, army: 14, once: 23, switched: 28, off: 37, niagara: 40, falls: 49, not: 67, giant: 73,
  horseshoe: 85, falls2: 94, but: 112, its: 117, smaller: 120, neighbor: 130, american: 148, falls3: 162,
  rockfalls: 181, had: 195, piled: 198, boulders: 208, at: 222, base: 227, in: 246, places: 250, ten: 260,
  stories: 268, high: 279, cutting: 296, drop: 308, half: 319, was: 333, whole: 338, cliff: 346, crumbling: 354,
  nobody: 377, could: 390, see: 394, behind: 399, water: 409, so: 425, nineteen: 431, sixtynine: 441, army2: 473,
  corps: 482, of: 488, engineers: 491, dumped: 512, twentyeight: 523, thousand: 537, tons: 550, rock: 563, into: 572,
  river: 579, new: 595, dam: 600, pushed: 610, water2: 618, over: 628, to: 632, horseshoe2: 637, falls4: 648,
  and: 671, american2: 677, falls5: 690, slowed: 701, a: 715, trickle: 716, engineers2: 732, mapped: 748, every: 759,
  crack: 766, bare: 780, cliff2: 787, should: 805, they: 810, clear: 813, boulders2: 824, away: 836, years: 850,
  later: 856, answer: 868, came: 874, back: 880, leave: 896, them: 905, that: 916, pile: 920, probably: 934,
  holding: 946, cliff3: 959, up: 967, like: 982, books: 987, propping: 996, end: 1014, shelf: 1022, rocks: 1041,
  broke: 1056, niagara2: 1063, are: 1083, ones: 1090, keeping: 1098, it: 1107, standing: 1110,
};

// ---------------- shots: cut id -> parent shot, parent frame = cut frame + off ----------------
export type CutShot = { id: number; a: number; b: number; light: LightName; crowd: string; src: number; off: number; pool?: number };
const L = (src: number) => P.SHOTS[src - 1].light;
export const SHOTS: CutShot[] = [
  { id: 1, a: 0, b: 67, light: L(1), crowd: "hook", src: 1, off: 0 },
  { id: 2, a: 67, b: 178, light: L(2), crowd: "aerial", src: 2, off: 0 },
  { id: 3, a: 178, b: 200, light: L(5), crowd: "slab", src: 5, off: 129 },
  { id: 4, a: 200, b: 280, light: L(6), crowd: "talus", src: 6, off: 151 },
  { id: 5, a: 280, b: 333, light: L(7), crowd: "halfcard", src: 7, off: 147 },
  { id: 6, a: 333, b: 375, light: L(8), crowd: "worry", src: 8, off: 156 },
  { id: 7, a: 375, b: 423, light: L(9), crowd: "curtain", src: 9, off: 158 },
  { id: 8, a: 423, b: 505, light: L(10), crowd: "camp", src: 10, off: 177 },
  { id: 9, a: 505, b: 586, light: L(11), crowd: "trucks", src: 11, off: 229 },
  { id: 10, a: 586, b: 630, light: L(12), crowd: "damwide", src: 12, off: 217 },
  { id: 11, a: 630, b: 731, light: L(14), crowd: "swing", src: 14, off: 399 },
  { id: 12, a: 731, b: 799, light: L(16), crowd: "ropes", src: 16, off: 454 },
  { id: 13, a: 799, b: 850, light: L(17), crowd: "question", src: 17, off: 482 },
  { id: 14, a: 850, b: 914, light: L(18), crowd: "reportcard", src: 18, off: 484 },
  { id: 15, a: 914, b: 982, light: L(20), crowd: "prop", src: 20, off: 630 },
  { id: 16, a: 982, b: 1039, light: L(21), crowd: "bookscard", src: 21, off: 630 },
  { id: 17, a: 1039, b: TOTAL, light: L(24), crowd: "ending", src: 24, off: 884 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 5: 10, 6: 10, 8: 12, 11: 10, 14: 10, 16: 10, 17: 16 };
export const FLASH_AT = 67;
/** the hard cuts (read by storyparse for the cut whooshes and QA) */
export const CUT_KEYS = [{ f: 178, cut: true }, { f: 200, cut: true }, { f: 375, cut: true }, { f: 505, cut: true }, { f: 586, cut: true },
  { f: 731, cut: true }, { f: 799, cut: true }, { f: 914, cut: true }];
/** camera kicks in the parent's cameras, at these cut times (storyparse reads them for the audio) */
const KICKS: [number, number][] = [[T(W.switched), 0.3], [T(W.crumbling), 0.3], [T(W.dumped), 0.35], [T(W.trickle), 0.3],
  [T(W.crack), 0.25], [T(W.leave), 0.3], [T(W.standing), 0.3]];
void KICKS;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const mapAt = (id: number, f: number) => { const s = SHOTS[id - 1]; return { id: s.src, f: f + s.off }; };
export const dofAt = P.dofAt;
