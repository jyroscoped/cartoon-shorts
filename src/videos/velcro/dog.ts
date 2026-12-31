// The dog of "The Dog Behind Velcro": our own floppy-eared hound, drawn as a flat sprite in the same design space as the
// people (600 x 1000 units, paws at y = 975), sitting toward the lens or seen from the side facing right.
import { Pen, INK, mix } from "../../engine/toon";
type P2 = [number, number];
export type DogOpts = {
  view: "front" | "side"; phase?: number; wag?: number; burrs?: number; blink?: number; tilt?: number; scratch?: number;
  expr: "happy" | "calm" | "shock" | "fed" | "proud" | "pant"; nose?: boolean; ear?: number; old?: boolean;
};
const COAT = "#c9743a", DARK = "#8a4526", CREAM = "#fff0d8", OL = 10;
/** a burr: a prickly ball with little hooked spikes */
export const burr = (p: Pen, x: number, y: number, r: number, seed = 0, col = "#a88a3c") => {
  const n = 13; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + seed, c = Math.cos(a), s = Math.sin(a); p.stroke([[x + r * 0.6 * c, y + r * 0.6 * s], [x + r * 1.28 * c, y + r * 1.28 * s], [x + r * 1.34 * Math.cos(a + 0.24), y + r * 1.34 * Math.sin(a + 0.24)]], r * 0.17); }
  p.ell(x, y, r * 0.86, r * 0.82, col, r * 0.2);
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + seed; p.stroke([[x + r * 0.3 * Math.cos(a), y + r * 0.3 * Math.sin(a)], [x + r * 0.58 * Math.cos(a), y + r * 0.58 * Math.sin(a)]], r * 0.12, "#6a5220"); }
  p.ell(x - r * 0.28, y - r * 0.3, r * 0.2, r * 0.16, "#d8c070", 0);
};
const limb = (p: Pen, pts: P2[], w: number, c: string) => { p.stroke(pts, w + 2 * OL * 0.85); p.stroke(pts, w, c); };
const FRONT: [number, number, number][] = [[214, 640, 25], [262, 812, 27], [344, 858, 24], [392, 646, 23], [306, 612, 22], [352, 926, 24], [222, 906, 25], [352, 806, 21], [408, 738, 22], [196, 738, 21], [330, 600, 17], [250, 870, 19]];
const SIDE: [number, number, number][] = [[210, 770, 27], [300, 812, 25], [150, 822, 24], [372, 790, 25], [432, 640, 22], [258, 752, 20], [340, 752, 21], [118, 776, 20], [390, 860, 21], [200, 850, 22], [412, 720, 19], [180, 742, 18]];

const eye = (p: Pen, x: number, y: number, e: DogOpts["expr"], s: number, lid: number) => {
  if (e === "shock") { p.ell(x, y, 25, 27, "#ffffff", 6); p.dot(x + 2, y + 1, 8); return; }
  if (e === "happy" || lid > 0.7) { p.arc(x, y + 6, 15, 14, 200, 340, 8); return; }
  p.ell(x, y, 13, 15, INK, 0); p.dot(x - 4, y - 5, 4, "#ffffff");
  if (e === "fed") { p.poly([[x - 24, y - 26], [x + 24, y - 26], [x + 22, y - 5], [x - 22, y - 3]], COAT, 0); p.stroke([[x - 22, y - 3], [x + 22, y - 5]], 7); }
  if (e === "proud") p.stroke([[x - 16, y - 26 + 4 * s], [x + 16, y - 26 - 4 * s]], 7);
};

const front = (p: Pen, o: DogOpts) => {
  const w = o.wag ?? 0, t = o.tilt ?? 0, sc = o.scratch, muz = o.old ? "#f6f2ea" : CREAM;
  if (sc === undefined) { // the scratching leg takes the tail's place
  limb(p, [[372, 925], [440, 905 - 14 * w], [486, 838 - 26 * w], [500 + 26 * w, 790 - 16 * w]], 26, COAT);
  p.dot(500 + 26 * w, 790 - 16 * w, 15, CREAM); }
  if (sc === undefined) p.ell(384, 926, 56, 47, COAT, OL); p.ell(216, 926, 56, 47, COAT, OL);
  p.poly([[236, 740], [364, 740], [398, 840], [392, 930], [350, 962], [250, 962], [208, 930], [202, 840]], COAT, OL);
  p.poly([[256, 750], [344, 750], [352, 840], [300, 902], [248, 840]], CREAM, 0); for (const [x, y] of [[270, 860], [300, 888], [330, 860]]) p.stroke([[x - 9, y - 12], [x, y], [x + 9, y - 12]], 5, "#dcc7a4");
  for (const s of [-1, 1]) { limb(p, [[300 + s * 46, 850], [300 + s * 48, 950]], 38, COAT); p.ell(300 + s * 50, 958, 33, 20, CREAM, OL * 0.9); for (const d of [-9, 7]) p.stroke([[300 + s * 50 + d, 956], [300 + s * 50 + d, 970]], 4.5); }
  p.poly([[238, 752], [362, 752], [366, 780], [300, 798], [234, 780]], "#d6323a", 8); p.ell(300, 800, 16, 17, "#f2c640", 7);
  const g = p.g; g.save(); g.translate(300, 745); g.rotate(t); g.translate(-300, -745);
  const er = o.ear ?? 0;
  p.poly([[236, 606], [364, 606], [404, 652], [408, 706], [372, 758], [300, 776], [228, 758], [192, 706], [196, 652]], COAT, OL);
  p.poly([[284, 606], [316, 606], [326, 690], [300, 700], [274, 690]], CREAM, 0);
  for (const s of [-1, 1]) p.poly([[300 + s * 62, 606], [300 + s * 98, 596 - 12 * er], [300 + s * (138 + 24 * er), 652 - 34 * er], [300 + s * (152 + 34 * er), 736 - 80 * er], [300 + s * (126 + 30 * er), 766 - 90 * er], [300 + s * (104 + 10 * er), 706 - 40 * er], [300 + s * 88, 660]], DARK, OL);
  p.ell(300, 726, 66, 46, muz, OL * 0.8);
  const open = o.expr === "happy" || o.expr === "pant" || o.expr === "shock";
  if (open) { p.poly([[262, 738], [338, 738], [326, 784], [300, 796], [274, 784]], "#7a2230", 7); if (o.expr !== "shock") p.poly([[282, 752], [320, 752], [322, 800], [302, 816], [283, 800]], "#f0808c", 6); }
  else if (o.expr === "fed") p.arc(300, 766, 30, 16, 200, 340, 7); else { p.arc(278, 740, 23, 16, 10, 170, 7); p.arc(322, 740, 23, 16, 10, 170, 7); }
  p.stroke([[300, 716], [300, 738]], 6); p.poly([[272, 694], [328, 694], [322, 716], [300, 726], [278, 716]], INK, 0); p.ell(290, 701, 8, 4, "#8a8498", 0);
  for (const s of [-1, 1]) eye(p, 300 + s * 50, 668, o.expr, s, o.blink ?? 0);
  if (o.nose) burr(p, 300, 700, 27, 0.4);
  FRONT.slice(0, o.burrs ?? 0).filter((b) => b[1] < 745).forEach(([x, y, r], k) => burr(p, x, y, r, k));
  g.restore();
  FRONT.slice(0, o.burrs ?? 0).filter((b) => b[1] >= 745).forEach(([x, y, r], k) => burr(p, x, y, r, k + 0.3));
  if (sc !== undefined) { p.ell(398, 916, 60, 50, COAT, OL); limb(p, [[420, 896], [474, 862], [482, 796], [424 + 12 * sc, 738 + 16 * sc]], 34, COAT); p.ell(400, 914, 48, 38, COAT, 0); p.ell(418 + 12 * sc, 730 + 16 * sc, 27, 21, CREAM, OL * 0.9); }
};

const side = (p: Pen, o: DogOpts) => {
  const ph = (o.phase ?? 0) * Math.PI * 2, w = o.wag ?? 0, go = o.phase === undefined ? 0 : 1, muz = o.old ? "#f6f2ea" : CREAM, up = go * 8 * Math.abs(Math.sin(ph));
  const leg = (x: number, a: number, c: string) => { const f = x + go * 46 * Math.sin(a), l = go * Math.max(0, 22 * Math.cos(a)); limb(p, [[x, 840 - up], [x + go * 14 * Math.sin(a) + 6, 905 - up], [f, 958 - l]], 32, c); p.ell(f + 9, 962 - l, 27, 14, CREAM, OL * 0.85); };
  leg(182, ph + Math.PI, DARK); leg(364, ph, DARK);
  const g = p.g; g.save(); g.translate(0, -up);
  limb(p, [[116, 790], [70, 748], [48 - 26 * w, 690], [52 - 58 * w, 640]], 24, COAT); p.dot(52 - 58 * w, 640, 14, CREAM);
  p.poly([[106, 800], [140, 750], [230, 738], [330, 738], [400, 720], [446, 760], [442, 830], [400, 878], [300, 880], [220, 868], [140, 880], [104, 846]], COAT, OL);
  p.poly([[196, 746], [322, 746], [336, 796], [286, 826], [212, 814]], DARK, 0); p.poly([[404, 800], [440, 790], [432, 838], [398, 868], [370, 862]], CREAM, 0);
  g.restore(); leg(150, ph, COAT); leg(398, ph + Math.PI, COAT); g.save(); g.translate(0, -up);
  g.translate(410, 730); g.rotate(o.tilt ?? 0); g.translate(-410, -730);
  p.poly([[356, 742], [384, 660], [476, 668], [452, 780]], COAT, OL); p.poly([[362, 748], [456, 762], [452, 790], [356, 774]], "#d6323a", 8);
  p.ell(452, 664, 78, 66, COAT, OL); const open = o.expr === "happy" || o.expr === "pant" || o.expr === "shock";
  if (open) { p.poly([[484, 700], [552, 706], [530, 746], [490, 738]], "#7a2230", 7); if (o.expr !== "shock") p.poly([[504, 716], [538, 716], [540, 768], [522, 778], [506, 766]], "#f0808c", 6); }
  p.ell(520, 684, 54, 31, muz, OL * 0.85); p.ell(566, 670, 17, 14, INK, 0); if (!open) p.arc(526, 690, 30, 18, 20, 130, 7);
  eye(p, 480, 648, o.expr, 1, o.blink ?? 0);
  const er = o.ear ?? 0; p.poly([[392, 616], [440, 612], [448, 670], [424 - 40 * er, 742 - 60 * er], [390 - 46 * er, 748 - 70 * er], [372 - 20 * er, 690 - 20 * er]], DARK, OL);
  SIDE.slice(0, o.burrs ?? 0).filter((b) => b[0] > 400).forEach(([x, y, r], k) => burr(p, x, y, r, k)); if (o.nose) burr(p, 566, 668, 24, 0.4);
  g.restore(); SIDE.slice(0, o.burrs ?? 0).filter((b) => b[0] <= 400).forEach(([x, y, r], k) => burr(p, x, y - up, r, k + 0.3));
};
export const drawDog = (p: Pen, o: DogOpts) => { p.rot = null; (o.view === "front" ? front : side)(p, o); void mix; };
