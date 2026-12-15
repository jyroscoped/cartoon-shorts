// Effect drawings for "Why 21 Elephants Crossed the Brooklyn Bridge" (flat ink cards, no words or numerals): bubbles,
// dust, sparkles, the money bag, the little model elephant, and the one hair / the whole ponytail.
import { Pen } from "../../engine/toon";
type P2 = [number, number];
const RED = "#d6323a";

export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};
/** the "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 10); p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7); p.ell(200, 270, 24, 24, RED, 7);
});
/** a "?" bubble (400 x 400) */
export const fxWhat = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#ffffff", 10); p.ell(200, 190, 150, 150, "#ffffff", 10);
  p.arc(200, 150, 52, 50, 180, 400, 26, RED); p.stroke([[226, 190], [204, 214], [202, 238]], 26, RED); p.ell(202, 280, 18, 18, RED, 6);
});
/** a red cross (no) or a green tick (yes) in a bubble (400 x 400) */
export const fxVerdict = (p: Pen, pop: number, yes: boolean) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#fffaf0", 10); p.ell(200, 190, 155, 155, "#fffaf0", 10);
  const ln = (q: P2[], c: string) => { p.stroke(q, 58); p.stroke(q, 38, c); };
  if (yes) ln([[128, 196], [184, 252], [280, 130]], "#3f9a4c"); else { ln([[135, 125], [265, 255]], RED); ln([[265, 125], [135, 255]], RED); }
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** a bag of money with a coin drawn on it (400 x 400) */
export const fxMoney = (p: Pen) => {
  p.poly([[150, 110], [128, 52], [172, 74], [200, 44], [228, 74], [272, 52], [250, 110]], "#c99a5c", 10);
  const b: P2[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2 - Math.PI / 2, k = 1 + 0.16 * Math.sin(a); b.push([200 + 138 * k * Math.cos(a), 240 + 128 * Math.sin(a)]); }
  p.poly(b, "#d9ab6c", 12); p.line([[142, 116], [258, 116]], "#8c3b3a", 16);
  p.ell(200, 252, 62, 62, "#f0c648", 9); p.ell(200, 252, 42, 42, null, 6); sparkle(p, 200, 252, 26, "#fff3b0");
};
/** one gold coin turning (160 x 160), k = -1..1 */
export const fxCoin = (p: Pen, k: number) => { p.ell(80, 80, 12 + 46 * Math.abs(k), 58, "#f0c648", 9); if (Math.abs(k) > 0.4) p.ell(80, 80, 34 * Math.abs(k), 38, null, 5); };
/** the little toy elephant that stands on the model (500 x 400, feet at y = 385) */
export const fxToy = (p: Pen, pop: number, col: string) => popIn(p, pop, 250, 385, () => {
  for (const x of [130, 300]) p.poly([[x, 220], [x + 62, 220], [x + 58, 385], [x + 4, 385]], "#85818f", 11);
  p.ell(225, 190, 150, 112, "#b4b1bc", 12); p.poly([[150, 100], [290, 92], [300, 200], [145, 205]], col, 9); p.line([[146, 200], [300, 196]], "#eab840", 12, false);
  p.line([[405, 190], [452, 250], [440, 320], [470, 345]], "#b4b1bc", 34); p.ell(372, 150, 76, 80, "#b4b1bc", 12); p.ell(318, 158, 46, 66, "#a19eab", 11); p.dot(396, 136, 10);
  p.line([[78, 180], [52, 250]], "#85818f", 10);
});
/** one hair from a head (x0, y0) to a hand (x1, y1) (1200 x 500). snap 0..1 = the break */
export const fxHair = (p: Pen, x0: number, y0: number, x1: number, y1: number, snap: number) => {
  if (snap <= 0) { p.stroke([[x0, y0], [x1, y1]], 9, "#6b3d22"); return; }
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, k = Math.min(1, snap);
  const curl = (ax: number, ay: number, dx: number, dy: number): P2[] => { const q: P2[] = []; for (let i = 0; i <= 18; i++) { const u = i / 18; q.push([ax + dx * u * (1 - 0.35 * k) + 34 * k * Math.sin(u * 8) * u, ay + dy * u + 110 * k * u * u + 22 * k * Math.cos(u * 8) * u]); } return q; };
  p.stroke(curl(x0, y0, mx - x0, my - y0), 9, "#6b3d22"); p.stroke(curl(x1, y1, mx - x1, my - y1), 9, "#6b3d22");
};
/** a thick plait from a head to a fist (1200 x 500); taut 0..1 */
export const fxTail = (p: Pen, x0: number, y0: number, x1: number, y1: number, taut: number) => {
  const q = (u: number): P2 => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 90 * (1 - taut) * Math.sin(Math.PI * u)];
  const n = 9, a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  for (let i = 0; i <= n; i++) { const [x, y] = q((i + 0.2) / (n + 0.6)); p.ell(x, y, 48, 44 - i * 1.4, i % 2 ? "#8a5230" : "#7a4526", 9, 0, 360, a + (i % 2 ? 24 : -24)); }
  const [bx, by] = q(0.95); p.ell(bx, by, 20, 40, RED, 8);
};
