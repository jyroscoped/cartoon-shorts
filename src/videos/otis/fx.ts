// Effect drawings for "Going Down? Not This Time" (flat ink cards, no words or numerals): a fraying rope, a cobweb, arrows,
// birds, and the things people hold.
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
/** draw in a frame turned by `rot` (rad) about (x, y), scaled by s */
const turned = (p: Pen, x: number, y: number, rot: number, s: number, draw: () => void) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); draw(); g.restore(); };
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
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 44 + 50 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + 0.5 * u), 150 + dy * (0.6 + 0.5 * u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** the bad spot of an old rope (240 x 600): strands let go one by one, k = 0..5 gone */
export const fxFray = (p: Pen, k: number) => {
  for (const [y0, y1] of [[6, 190], [410, 594]] as const) { p.poly([[90, y0], [150, y0], [150, y1], [90, y1]], "#e2bd78", 10); for (let y = y0 + 20; y < y1 - 8; y += 34) p.stroke([[94, y + 14], [146, y - 8]], 7, "#8a6438"); }
  for (let i = 0; i < 6; i++) { const x = 97 + i * 9, gone = i % 2 ? i / 2 + 2.5 < k : i / 2 < k; if (!gone) { p.stroke([[x, 186], [x + 5 * Math.sin(i), 300], [x, 414]], 11); p.stroke([[x, 186], [x + 5 * Math.sin(i), 300], [x, 414]], 5.5, "#f0d498"); } else for (const [y, s] of [[188, 1], [412, -1]] as const) { const o = (i - 2.5) * 17, q: P2[] = [[x, y], [x + o * 0.6, y + s * 34], [x + o * 1.5, y + s * 44], [x + o * 2, y + s * 22]]; p.stroke(q, 11); p.stroke(q, 5.5, "#f0d498"); } }
};
/** a cobweb in a corner (400 x 400) */
export const fxWeb = (p: Pen) => { for (let k = 0; k < 5; k++) { const a = (k / 4) * Math.PI * 0.5; p.stroke([[20, 20], [20 + 350 * Math.cos(a), 20 + 350 * Math.sin(a)]], 7, "#8a8ca4"); } for (const r of [90, 170, 250, 325]) { const q: P2[] = []; for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI * 0.5, d = r * (0.86 + 0.14 * Math.abs(Math.cos(a * 4))); q.push([20 + d * Math.cos(a), 20 + d * Math.sin(a)]); } p.stroke(q, 6, "#8a8ca4"); } p.stroke([[215, 120], [215, 235]], 5, "#5a5c74"); p.ell(215, 262, 30, 34, "#4a4462", 8); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.stroke([[215 + s * 24, 252 + k * 12], [215 + s * 58, 238 + k * 22], [215 + s * 66, 262 + k * 22]], 6); p.ell(205, 256, 8, 9, "#ffffff", 3); p.ell(226, 256, 8, 9, "#ffffff", 3); };
/** a fat arrow pointing up (200 x 400), length by u */
export const fxArrow = (p: Pen, u: number, col = "#d8452f") => { const y = 360 - 300 * u; if (u > 0.05) p.poly([[72, 380], [128, 380], [128, y + 80], [180, y + 80], [100, y], [20, y + 80], [72, y + 80]], col, 12); };
export const fxBird = (p: Pen, w: number) => { p.stroke([[20, 60 - 34 * w], [70, 54 - 10 * w], [100, 72], [130, 54 - 10 * w], [180, 60 - 34 * w]], 12); };
/** the archer's bow side-on (700 x 900), the string drawn back to the right by u */
export const fxBow = (p: Pen, u: number) => { const x = 230 + 40 * u, tipY = 60 + 46 * u, tx = 330 + 60 * u, limb: P2[] = Array.from({ length: 21 }, (_, k) => { const t = k / 10 - 1; return [x + (tx - x) * Math.abs(t) ** 2.1, 450 + t * (450 - tipY)] as P2; }); const h: P2 = [tx + 230 * u, 450]; p.stroke([[tx, tipY], h, [tx, 900 - tipY]], 13); p.stroke([[tx, tipY], h, [tx, 900 - tipY]], 6, "#f0d498"); p.stroke(limb, 40); p.stroke(limb, 25, "#4f9ad6"); p.poly([[x - 18, 396], [x + 18, 396], [x + 18, 504], [x - 18, 504]], "#d8452f", 9); p.stroke([[h[0], 450], [70 + 40 * u, 450]], 17); p.stroke([[h[0], 450], [70 + 40 * u, 450]], 9, "#c98a4a"); p.poly([[84 + 40 * u, 426], [30 + 40 * u, 450], [84 + 40 * u, 474]], "#c8d2de", 8); for (const s of [-1, 1]) p.poly([[h[0] - 60, 450], [h[0] - 20, 450 + s * 26], [h[0] + 6, 450 + s * 26], [h[0] - 14, 450]], "#d8452f", 7); };
/** a beret on a head (400 x 200) */
export const fxBeret = (p: Pen, c: string) => { p.poly([[60, 150], [40, 104], [110, 52], [220, 34], [330, 66], [366, 118], [330, 152]], c, 12); p.stroke([[214, 36], [222, 10]], 13); };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
export const wrench = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[0, 10], [0, -34]], 12); p.stroke([[0, 9], [0, -33]], 7, "#b9c4d2"); p.poly([[-13, -34], [13, -34], [15, -52], [6, -52], [6, -42], [-6, -42], [-6, -52], [-15, -52]], "#b9c4d2", 2.8); });
/** the wagon spring under an arm: three blue leaves */
export const springH = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { for (const [w, dy] of [[62, 0], [44, -8], [25, -15]] as const) { const q: P2[] = Array.from({ length: 11 }, (_, k) => { const t = k / 5 - 1; return [t * w, dy + 17 * t * t - 6] as P2; }); p.stroke(q, 10.5); p.stroke(q, 6, "#4f9ad6"); } p.poly([[-6, -28], [6, -28], [6, 2], [-6, 2]], "#d8452f", 2.6); });
/** a long felling axe, blade to the left */
export const axe = (r: number, s = 1, m = 1): Held => (p, x, y, u) => turned(p, x, y, r, u * s, () => { const M = (a: P2[]) => a.map(([c, d]) => [c * m, d] as P2); p.stroke([[0, 32], [0, -76]], 10); p.stroke([[0, 31], [0, -75]], 5.8, "#e0a860"); p.poly(M([[5, -78], [5, -56], [-12, -56], [-32, -44], [-36, -68], [-32, -92], [-12, -78]]), "#dbe4ee", 3); p.poly(M([[5, -78], [5, -56], [-4, -56], [-4, -78]]), "#d8452f", 2.4); p.dot(0, 0, 7); p.dot(0, 24, 7); });
/** the wagon spring held up in both hands (420 x 160): three flat leaves, the longest at the bottom, like the one on the hoist */
export const fxSpring = (p: Pen) => { for (const [w, dy] of [[190, 62], [140, 42], [88, 24]] as const) { const q: P2[] = Array.from({ length: 17 }, (_, k) => { const t = (k / 8 - 1) * w; return [210 + t, 26 + dy + 44 * (t / 190) ** 2] as P2; }); p.stroke(q, 22); p.stroke(q, 14, "#4f9ad6"); } p.poly([[194, 34], [226, 34], [226, 104], [194, 104]], "#d8452f", 5); for (const s of [-1, 1]) p.dot(210 + s * 112, 106, 12); };
/** a limp end of rope with a frayed tip */
export const ropeEnd: Held = (p, x, y, u) => { const q: P2[] = [[x, y - 34 * u], [x + 1 * u, y - 10 * u], [x, y + 14 * u], [x + 7 * u, y + 36 * u], [x + 2 * u, y + 56 * u]]; p.stroke(q, 11 * u); p.stroke(q, 6.4 * u, "#e2bd78"); for (const s of [-1, 0, 1]) { p.stroke([[x, y - 32 * u], [x + s * 10 * u, y - 48 * u]], 5 * u); p.stroke([[x, y - 32 * u], [x + s * 10 * u, y - 47 * u]], 2.6 * u, "#f0d498"); } };
export const broom: Held = (p, x, y, u) => { p.stroke([[x, y - 46 * u], [x, y + 58 * u]], 7 * u); p.stroke([[x, y - 45 * u], [x, y + 57 * u]], 3.8 * u, "#c98a4a"); p.poly([[x - 7 * u, y + 56 * u], [x + 7 * u, y + 56 * u], [x + 17 * u, y + 84 * u], [x - 17 * u, y + 84 * u]], "#f0c65a", 2.8 * u); for (const s of [-1, 0, 1]) p.stroke([[x + s * 3 * u, y + 62 * u], [x + s * 9 * u, y + 82 * u]], 1.8 * u, "#a8742c"); };
export const hatH = (c: string, r = 0): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.poly([[-18, -44], [18, -44], [16, -6], [-16, -6]], c, 3); p.poly([[-16, -16], [16, -16], [16, -7], [-16, -7]], "#d8452f", 2.2); p.ell(0, -5, 29, 6, c, 3); });
export const parcel = (c: string): Held => (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-20, 2], [20, 2], [20, 30], [-20, 30]], c, 2.8); p.stroke([[0, 3], [0, 29]], 3.4, "#fbf0d8"); p.stroke([[-19, 15], [19, 15]], 3.4, "#fbf0d8"); p.stroke([[-6, -2], [0, 3], [6, -2]], 3); });
export const plankH = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => p.poly([[-80, -7], [80, -7], [80, 7], [-80, 7]], "#d9a566", 3));
