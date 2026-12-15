// 2D effect drawings of "The Lighthouse That Outlived Its Rock": thought bubbles with pictures, the builders' medal, a plan
// of the tower, a sweat drop, and the explainer card (a jigsaw piece whose neighbours all hold on to it).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};
/** the tower's outline, foot centre (x, y), height h */
const towerIcon = (p: Pen, x: number, y: number, h: number, ol = 8, col = "#f3e6cc") => {
  const pts: P2[] = [], n = 10, R = (v: number) => h * (0.085 + 0.17 * Math.exp(-v * 5));
  for (let k = 0; k <= n; k++) pts.push([x - R(k / n), y - (h * k) / n]);
  for (let k = n; k >= 0; k--) pts.push([x + R(k / n), y - (h * k) / n]);
  const bx = (w: number, y0: number, y1: number, c: string) => p.poly([[x - h * w, y - h * y0], [x + h * w, y - h * y0], [x + h * w, y - h * y1], [x - h * w, y - h * y1]], c, ol * 0.8);
  p.poly(pts, col, ol); bx(0.12, 1, 1.05, "#d8402f"); bx(0.065, 1.05, 1.18, "#ffd98a");
  p.poly([[x - h * 0.085, y - h * 1.18], [x + h * 0.085, y - h * 1.18], [x, y - h * 1.28]], "#d8402f", ol * 0.8);
};
/** a thought bubble (500 x 420): "storm" = a dark cloud with wind, rain and lightning; "oak" = the tree */
export const fxSay = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 120, 380, () => {
  p.ell(110, 382, 17, 15, "#ffffff", 6); p.ell(150, 342, 26, 22, "#ffffff", 6);
  const st = kind === "storm", b = 4 * Math.sin(t * 9); p.ell(270, 180, 222, 152, st ? "#a9bccb" : "#eaf6ea", 10);
  if (st) {
    for (const [x, y, r] of [[200, 110, 44], [260, 92, 56], [326, 112, 46]] as const) p.ell(x + b, y, r, r * 0.8, "#5c6a82", 7);
    for (const [x, y, r] of [[200, 114, 38], [260, 98, 50], [326, 116, 40]] as const) p.ell(x + b, y, r, r * 0.74, "#6f7f98", 0);
    for (let k = 0; k < 7; k++) { const u = (t * 2 + k * 0.37) % 1, x = 170 + k * 32 + 24 * u, y = 160 + 110 * u; p.line([[x, y], [x + 9, y + 34]], "#e8f4fc", 8, false); }
    p.poly([[222, 180], [248, 180], [232, 214], [256, 214], [212, 274], [222, 230], [202, 230]], "#ffd24a", 6);
  } else {
    p.poly([[236, 280], [256, 190], [284, 190], [304, 280]], "#8a5a3c", 8);
    for (const [x, y, r] of [[214, 150, 46], [270, 112, 58], [326, 150, 46]] as const) p.ell(x, y, r, r * 0.86, "#5f9a4a", 8);
    p.ell(270, 146, 62, 40, "#5f9a4a", 0);
  }
});
/** a builder's medal (400 x 400): a gold disc with the tower on it, hanging from a ribbon */
export const fxMedal = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[140, 8], [196, 8], [218, 120], [182, 120]], "#3f6fb5", 8); p.poly([[260, 8], [204, 8], [182, 120], [218, 120]], "#5a8ad0", 8);
  p.ell(200, 244, 138, 138, "#f0b840", 12); p.ell(200, 244, 112, 112, "#ffd76a", 7); towerIcon(p, 200, 322, 118, 7);
  p.line([[112, 326], [150, 314], [200, 326], [250, 314], [288, 326]], "#3f86a8", 12); p.arc(200, 244, 124, 124, 205, 250, 10, "#fff6d0");
});
/** a plan of the tower held open (400 x 500), drawn inside the shape of an oak's trunk */
export const fxPlan = (p: Pen) => {
  p.poly([[18, 22], [382, 14], [388, 480], [12, 486]], "#f8efd6", 9); towerIcon(p, 200, 440, 290, 8);
  p.line([[60, 442], [340, 438]], "#6a4a3a", 8);
  for (const s of [-1, 1]) p.line([[200 + s * 150, 440], [200 + s * 86, 380], [200 + s * 66, 280], [200 + s * 64, 190]], "#5f9a4a", 8);
  for (const [x, y] of [[20, 285], [382, 278]] as const) p.ell(x, y, 17, 17, INK, 0);
};
/** the sweat drop of somebody in trouble (200 x 260) */
export const fxDrop = (p: Pen, pop: number) => popIn(p, pop, 100, 130, () => { p.poly([[100, 24], [146, 130], [138, 182], [100, 206], [62, 182], [54, 130]], "#7cc2ee", 9); p.ell(82, 150, 10, 22, "#e4f4ff", 0); });

// ---------------- the explainer card (900 x 1400) ----------------
type Mouth = "flat" | "grin" | "strain";
const face = (p: Pen, x: number, y: number, s: number, m: Mouth, shut: boolean) => {
  for (const q of [-1, 1]) {
    if (shut) p.line([[x + q * 34 * s - 13 * s, y - 6 * s], [x + q * 34 * s + 13 * s, y - 6 * s]], INK, 9 * s, false);
    else p.ell(x + q * 34 * s, y - 8 * s, 9 * s, 13 * s, INK, 0);
  }
  if (m === "flat") p.line([[x - 18 * s, y + 34 * s], [x + 18 * s, y + 34 * s]], INK, 8 * s, false);
  else if (m === "grin") p.poly([[x - 28 * s, y + 24 * s], [x + 28 * s, y + 24 * s], [x + 18 * s, y + 46 * s], [x - 18 * s, y + 46 * s]], "#ffffff", 7 * s);
  else p.line([[x - 30 * s, y + 36 * s], [x - 15 * s, y + 27 * s], [x, y + 37 * s], [x + 15 * s, y + 27 * s], [x + 30 * s, y + 36 * s]], INK, 8 * s, false);
};
/** one jigsaw piece, side a, centred on (x, y); tabs t = [top, right, bottom, left], 1 = a tab */
const piece = (p: Pen, x: number, y: number, a: number, t: [number, number, number, number], col: string) => {
  const h = a / 2, pts: P2[] = [];
  const side = (c: P2, u: P2, n: P2, k: number) => { // from corner c along u, outward normal n
    pts.push(c);
    if (k) for (const [s, v] of [[0.4, 0], [0.37, 0.07], [0.32, 0.14], [0.35, 0.22], [0.43, 0.27], [0.57, 0.27], [0.65, 0.22], [0.68, 0.14], [0.63, 0.07], [0.6, 0]])
      pts.push([c[0] + u[0] * a * s + n[0] * a * v * k, c[1] + u[1] * a * s + n[1] * a * v * k]);
  };
  side([x - h, y - h], [1, 0], [0, -1], t[0]); side([x + h, y - h], [0, 1], [1, 0], t[1]); side([x + h, y + h], [-1, 0], [0, 1], t[2]); side([x - h, y + h], [0, -1], [-1, 0], t[3]);
  p.poly(pts, col, 10);
};
/** pull 0..1: the sea's watery arm tugs the middle stone; hold 0..1: its four neighbours grab it */
export const fxNeighbours = (p: Pen, u: number, pull: number, hold: number) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 1400);
  gr.addColorStop(0, "#bfe2ee"); gr.addColorStop(1, "#6fb4cc"); g.fillStyle = gr; g.fillRect(0, 0, 900, 1400);
  for (let k = 0; k < 7; k++) { const y = 16 * Math.sin(u * 4 + k); p.line([[40 + k * 130, 1240 + y], [100 + k * 130, 1216 + y], [160 + k * 130, 1240 + y]], "#eaf8fc", 14, false); }
  const a = 262, cx = 450, cy = 650, C = ["#ecd9b2", "#d8bd92", "#f3e6c8", "#d2b48a"], jx = pull * 7 * Math.sin(u * 46), jy = pull * 5 * Math.cos(u * 39), held = hold > 0.5;
  const pc = (i: number, j: number, c: string) => piece(p, cx + i * a, cy + j * a, a, [0, 0, 0, 0], c);
  for (const i of [-1, 1]) for (const j of [-1, 1]) pc(i, j, "#c6a880");
  pc(0, -1, C[1]); pc(0, 1, C[3]); pc(-1, 0, C[3]); pc(1, 0, C[1]);
  piece(p, cx + jx, cy + jy, a, [1, 1, 1, 1], held ? "#f6c45a" : "#f3e6c8");
  // the sea: a watery arm from below left that has hold of the middle stone
  const arm: P2[] = [[-40, 1330], [150, 1180], [300, 900], [cx - 70 + jx, cy + 96 + jy]];
  p.line(arm, INK, 92); p.line(arm, "#3f9ab8", 70, false); p.ell(cx - 64 + jx, cy + 86 + jy, 50, 44, "#3f9ab8", 10);
  for (const q of [-30, 0, 30]) p.ell(cx - 64 + q + jx, cy + 56 + jy, 17, 22, "#8fd0e4", 7);
  const m: Mouth = held ? "grin" : "flat";
  face(p, cx, cy - a - 40, 1, m, false); face(p, cx + 40, cy + a + 50, 1, m, false); face(p, cx - a - 30, cy - 20, 1, m, false); face(p, cx + a + 30, cy - 20, 1, m, false);
  face(p, cx + 20 + jx, cy - 34 + jy, 1.1, held ? "grin" : "strain", !held && pull > 0);
  // the neighbours' arms: two hands each, over the edge of the middle stone
  const k = ease(hold);
  if (k > 0.02) for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) for (const s of [-1, 1]) {
    const bx = cx + dx * a * 0.72 + (dy ? s * 98 : 0), by = cy + dy * a * 0.72 + (dx ? s * 98 : 0), ex = bx - dx * 92 * k, ey = by - dy * 92 * k;
    p.line([[bx, by], [ex, ey]], INK, 15); p.ell(ex, ey, 21, 21, INK, 0);
  }
  if (hold > 0.9) for (const [x, y] of [[90, 250], [810, 260], [800, 1080]] as const) sparkle(p, x, y, 42 + 8 * Math.sin(u * 12 + x));
};
