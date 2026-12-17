// jumbocut: the 42 s cut of jumbo. The world, cast, cameras and props are the parent's, posed on its own timeline
// (pstory.ts, parent frames); this file is the cut's timeline: each cut shot plays one parent shot through anchors
// [cut frame, parent frame], linear between them, so the words of the shorter voice land on the same pictures.
import type { LightName } from "../../engine/lights";
import * as P from "./pstory";

export const FPS = 30;
export const TOTAL = 1252;
const T = (f: number) => f / FPS;

// ---------------- key word frames (voice/jumbocut/words.json) ----------------
export const W = {
  twentyone: 0, elephants: 13, marched: 35, brooklyn: 54, toprove: 81, fall: 100, down: 106,
  thebridge1: 120, brand: 136, people: 167, trust: 183, so1884: 206, circus: 231, barnum: 280, out: 298, herd: 314,
  andat: 329, back: 344, sixt: 358, tons: 366, jumbo: 376,
  thousands: 396, held: 420, breath: 432, thebridge: 448, flinch: 475,
  because: 492, giant: 509, cable: 520, bundle: 548, fivet: 580, steel: 604, wires: 613,
  pull: 633, hair: 645, snaps: 661, pull2: 684, ponytail: 698, entire: 733, person: 744,
  but: 760, hiding: 780, crooked: 814, dealer: 825, slipped: 839, rotten: 854, wire: 861,
  but2: 878, sixtimes: 894, stronger: 914, withthe: 958, badwire: 963, still: 992, four: 1000,
  nobody: 1017, took: 1034, out2: 1063, still2: 1081, today: 1098,
  so: 1116, elephants3: 1126, prove: 1146, safe: 1167, rotten2: 1188, all: 1212,
};

// ---------------- shots: cut id -> parent shot ----------------
export type CutShot = { id: number; a: number; b: number; light: LightName; crowd: string; src: number; pool?: number };
export const SHOTS: CutShot[] = [
  { id: 1, a: 0, b: 118, light: "golden", crowd: "hook", src: 1 },
  { id: 2, a: 118, b: 160, light: "day", crowd: "setting", src: 2 },
  { id: 3, a: 160, b: 198, light: "day", crowd: "trust", src: 5 },
  { id: 4, a: 198, b: 291, light: "day", crowd: "barnum", src: 6 },
  { id: 5, a: 291, b: 327, light: "golden", crowd: "parade", src: 8 },
  { id: 6, a: 327, b: 391, light: "golden", crowd: "jumbo", src: 9 },
  { id: 7, a: 391, b: 446, light: "golden", crowd: "breath", src: 10 },
  { id: 8, a: 446, b: 490, light: "golden", crowd: "flinch", src: 11 },
  { id: 9, a: 490, b: 631, light: "day", crowd: "cable", src: 12 },
  { id: 10, a: 631, b: 758, light: "day", crowd: "hair", src: 13 },
  { id: 11, a: 758, b: 811, light: "night", crowd: "hiding", src: 15 },
  { id: 12, a: 811, b: 876, light: "day", crowd: "dealer", src: 16 },
  { id: 13, a: 876, b: 1015, light: "day", crowd: "roebling", src: 18, pool: 0.4 },
  { id: 14, a: 1015, b: 1114, light: "day", crowd: "today", src: 20 },
  { id: 15, a: 1114, b: TOTAL, light: "golden", crowd: "ending", src: 21 },
];
/** [cut frame, parent frame] anchors per cut shot */
const WARP: Record<number, [number, number][]> = {
  1: [[0, 0], [118, 118]],
  2: [[118, 118], [160, 160]],
  3: [[160, 384], [183, 404], [198, 419]],
  4: [[198, 420], [231, 438], [249, 449], [291, 486]],
  5: [[291, 691], [327, 727]],
  6: [[327, 759], [344, 775], [358, 789], [366, 795], [376, 804], [391, 819]],
  7: [[391, 819], [420, 844], [432, 853], [446, 866]],
  8: [[446, 866], [462, 881], [475, 892], [490, 907]],
  9: [[490, 907], [509, 922], [520, 931], [548, 955], [580, 985], [591, 995], [604, 1007], [613, 1015], [631, 1031]],
  10: [[631, 1031], [645, 1040], [661, 1055], [684, 1078], [698, 1090], [733, 1118], [744, 1128], [758, 1142]],
  11: [[758, 1238], [780, 1260], [811, 1284]],
  12: [[811, 1312], [825, 1324], [839, 1335], [854, 1348], [876, 1369]],
  13: [[876, 1534], [894, 1555], [914, 1569], [954, 1598], [958, 1602], [963, 1607], [1000, 1641], [1015, 1657]],
  14: [[1015, 1777], [1034, 1793], [1063, 1818], [1077, 1831], [1081, 1835], [1098, 1847], [1114, 1863]],
  15: [[1114, 1863], [1126, 1875], [1146, 1889], [1167, 1908], [1188, 1929], [1212, 1952], [1252, 1992]],
};
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 9: 8, 11: 8, 13: 8, 14: 8, 15: 10 };
export const FLASH_AT = 118;
/** the hard cuts inside shots (read by storyparse for the cut whooshes and QA) */
export const CUT_KEYS = [{ f: 77, cut: true }, { f: 245, cut: true }, { f: 355, cut: true }, { f: 545, cut: true }, { f: 681, cut: true }, { f: 955, cut: true },
  { f: 1076, cut: true }, { f: 1184, cut: true }];
/** the parent's camera kicks at these cut times (storyparse reads them for the audio) */
const KICKS: [number, number][] = [[T(W.marched), 0.3], [T(W.fall), 0.25], [T(W.sixt), 0.5], [T(W.tons), 0.5], [T(W.jumbo), 0.7],
  [T(W.snaps), 0.5], [T(W.entire), 0.5], [T(W.slipped), 0.3], [T(W.sixtimes), 0.3], [T(W.four), 0.35], [T(W.all), 0.35]];
void KICKS;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** outside its anchors a shot runs at normal speed (the crossfade handles) */
export const mapAt = (id: number, f: number) => {
  const w = WARP[id], src = SHOTS[id - 1].src, n = w.length - 1;
  if (f <= w[0][0]) return { id: src, f: w[0][1] + f - w[0][0] };
  if (f >= w[n][0]) return { id: src, f: w[n][1] + f - w[n][0] };
  let k = 0; while (f >= w[k + 1][0]) k++;
  const [a, pa] = w[k], [b, pb] = w[k + 1];
  return { id: src, f: pa + ((f - a) * (pb - pa)) / (b - a) };
};
export const dofAt = P.dofAt;
