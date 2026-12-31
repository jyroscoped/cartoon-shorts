// Effect drawings for "He Pedalled a Plane to France" (flat ink cards, no words or numerals): gusts, air arrows, a prize
// chest in a thought, papers, a gull, and the things people hold.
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
/** a red cross (no) in a bubble (400 x 400) */
export const fxNo = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#fffaf0", 10); p.ell(200, 190, 155, 155, "#fffaf0", 10);
  const ln = (q: P2[], c: string) => { p.stroke(q, 58); p.stroke(q, 38, c); };
  ln([[135, 125], [265, 255]], RED); ln([[265, 125], [135, 255]], RED);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 44 + 50 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + 0.5 * u), 150 + dy * (0.6 + 0.5 * u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** a thought cloud with a chest of coins (700 x 700) */
export const fxChest = (p: Pen, pop: number, k: number) => popIn(p, pop, 350, 350, () => {
  p.ell(190, 610, 34, 28, "#fffdf6", 9); p.ell(140, 668, 18, 15, "#fffdf6", 8);
  for (const [x, y, r] of [[200, 250, 130], [330, 180, 140], [480, 210, 140], [540, 340, 130], [420, 450, 140], [260, 440, 140], [160, 370, 110]]) p.ell(x, y, r, r * 0.86, "#fffdf6", 11);
  p.ell(350, 320, 250, 190, "#fffdf6", 0);
  p.poly([[214, 236], [486, 236], [500, 190], [470, 150], [230, 150], [200, 190]], "#b5733c", 11); p.poly([[196, 318], [504, 318], [490, 470], [210, 470]], "#c98a4a", 11); for (const x of [250, 350, 450]) p.stroke([[x, 324], [x, 464]], 8, "#8a5230"); p.poly([[322, 318], [378, 318], [378, 372], [322, 372]], "#f0c648", 9);
  for (const [x, y] of [[230, 300], [280, 282], [334, 292], [388, 278], [442, 292], [474, 306], [306, 256], [362, 250], [416, 256]]) p.ell(x, y, 34, 26, "#ffd23f", 8);
  for (const [x, y] of [[190, 190], [524, 260], [350, 200]]) sparkle(p, x, y + 6 * Math.sin(k + x), 32, "#fff3b0");
});
/** a gust: long curling strokes to the left (900 x 300) */
export const fxGust = (p: Pen, u: number) => { const k = Math.sin(Math.PI * u); for (const [y, l, o] of [[70, 620, 0], [150, 760, 60], [230, 520, 160]]) { const x1 = 860 - o - 200 * u, x0 = x1 - l * (0.4 + 0.6 * k), q: P2[] = [[x1, y], [x0 + 70, y], [x0 + 20, y - 22], [x0 + 34, y - 52], [x0 + 72, y - 46]]; p.stroke(q, 20 * k + 1, "#3a6a8a"); p.stroke(q, 10 * k + 0.5, "#ffffff"); } };
/** a fat arrow pointing down (200 x 400), length by u */
export const fxDown = (p: Pen, u: number, col = "#2f78c8") => { const y = 60 + 300 * u; if (u > 0.05) p.poly([[72, 30], [128, 30], [128, y - 80], [180, y - 80], [100, y], [20, y - 80], [72, y - 80]], col, 12); };
/** speed lines (600 x 300) */
export const fxSpeed = (p: Pen, k: number) => { for (let i = 0; i < 6; i++) { const y = 30 + i * 46, x = 40 + ((i * 97 + k * 130) % 260); p.stroke([[x, y], [x + 230, y]], 12, "#fff6e0"); } };
/** a smoke of a broken radio, sparks (300 x 300) */
export const fxZap = (p: Pen, k: number) => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + k * 0.5, r = 70 + 40 * ((i + k) % 2), x = 150 + 34 * Math.cos(a), y = 150 + 34 * Math.sin(a), X = 150 + r * Math.cos(a), Y = 150 + r * Math.sin(a), m: P2 = [(x + X) / 2 + 12 * Math.sin(a), (y + Y) / 2 - 12 * Math.cos(a)]; p.stroke([[x, y], m, [X, Y]], 15); p.stroke([[x, y], m, [X, Y]], 7, "#ffe14a"); } };
/** our gull: facing right (400 x 300), wings up by w -1..1, or folded */
export const fxGull = (p: Pen, w: number, fold = false) => {
  if (!fold) p.poly([[190, 150], [150, 150 - 110 * w], [70, 140 - 130 * w], [130, 168]], "#c8d0da", 9);
  p.poly([[70, 176], [130, 142], [230, 132], [286, 150], [270, 186], [190, 206], [110, 200]], "#fdfdf8", 9); p.poly([[84, 172], [40, 168], [52, 190], [104, 194]], "#5a6070", 8); p.ell(288, 132, 40, 36, "#fdfdf8", 9); p.poly([[320, 124], [368, 138], [320, 150]], "#f2a02c", 8); p.dot(298, 126, 7);
  if (fold) { p.poly([[90, 168], [150, 146], [236, 156], [210, 184], [130, 192]], "#b8c2ce", 9); for (const x of [180, 206]) p.stroke([[x, 204], [x, 240], [x + 16, 242]], 8, "#f2a02c"); } else p.poly([[230, 150], [196, 146 - 130 * w], [110, 130 - 160 * w], [150, 172]], "#dfe5ec", 9);
};
/** a sheet of bills (200 x 240) */
export const fxBill = (p: Pen, v = 0) => { p.poly([[30, 24], [160, 14], [172, 214], [42, 226]], v % 2 ? "#ffe3dc" : "#fffaf0", 9); for (let k = 0; k < 5; k++) p.stroke([[54, 64 + k * 28], [140 - 24 * (k % 2), 58 + k * 28]], 7, "#8a8498"); p.poly([[60, 34], [104, 30], [105, 44], [61, 48]], "#d6323a", 0); };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
/** a long tube across the body, bent by b */
export const tube = (b: number): Held => (p, x, y, u) => { const q: P2[] = Array.from({ length: 13 }, (_, k) => { const t = k / 6 - 1; return [x + (t * 46 - 40) * u, y - 5 * u - b * (1 - t * t) * u] as P2; }); p.stroke(q, 9 * u); p.stroke(q, 5 * u, "#5a6478"); p.stroke(q.slice(2, 11).map(([a, c]) => [a, c - 1.4 * u] as P2), 1.3 * u, "#aab6cc"); };
/** a foam rib */
export const rib = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.poly([[-42, -4], [-30, -15], [-8, -20], [18, -15], [48, -3], [16, -4], [-10, -3], [-34, 2]], "#fff6df", 2.8); for (const X of [-22, 0, 20]) p.ell(X, -10, 4, 3.4, "#e8d8b0", 1.8); });
/** a drinking bottle, l = level 0..1 */
export const flask = (l: number, r = 0): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.poly([[-11, -44], [11, -44], [13, -34], [13, 10], [-13, 10], [-13, -34]], "#eef8ff", 2.8); if (l > 0.03 && r < -1.2) p.poly([[-10, -43], [10, -43], [12, -34], [12, -34 + 40 * l], [-12, -34 + 40 * l], [-12, -34]], "#4fb0ea", 0); else if (l > 0.03) p.poly([[-11, 8 - 40 * l], [11, 8 - 40 * l], [11, 8], [-11, 8]], "#4fb0ea", 0); p.poly([[-9, -54], [9, -54], [11, -44], [-11, -44]], "#e0452f", 2.6); p.poly([[-4, -62], [4, -62], [4, -54], [-4, -54]], "#fbfbf6", 2.2); });
export const pen: Held = (p, x, y, u) => turned(p, x, y, 0.5, u, () => { p.stroke([[0, 8], [0, -26]], 6); p.stroke([[0, 6], [0, -24]], 3.2, "#2f78c8"); });
export const iou: Held = (p, x, y, u) => turned(p, x, y, -0.05, u, () => { p.poly([[-20, -46], [20, -48], [22, 4], [-18, 6]], "#fffaf0", 2.8); for (let k = 0; k < 4; k++) p.stroke([[-12, -36 + k * 8], [12 - 5 * (k % 2), -37 + k * 8]], 1.9, "#8a8498"); p.stroke([[-10, -3], [-4, -8], [0, -2], [6, -8], [12, -4]], 2, "#2f5fb8"); });
/** a sack of prize money */
export const sack = (r = 0, s = 1): Held => (p, x, y, u) => turned(p, x, y, r, u * s, () => { p.poly([[-9, -4], [9, -4], [26, 20], [24, 42], [0, 50], [-24, 42], [-26, 20]], "#d8b06a", 3); p.poly([[-11, -14], [0, -8], [11, -14], [8, -3], [-8, -3]], "#e6c486", 2.6); p.stroke([[-9, -3], [9, -3]], 3.4, "#d6323a"); p.ell(0, 24, 10, 10, "#ffd23f", 2.4); p.stroke([[0, 19], [0, 29]], 2.2); });
export const camera: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-22, -22], [22, -22], [22, 8], [-22, 8]], "#4a4e5a", 2.8); p.poly([[-8, -30], [8, -30], [8, -22], [-8, -22]], "#6a7080", 2.4); p.ell(0, -7, 11, 11, "#cfd8e4", 2.6); p.ell(0, -7, 6, 6, "#3a6a9a", 1.8); p.poly([[11, -19], [18, -19], [18, -14], [11, -14]], "#fff3b0", 1.6); });
/** a hook on a long pole */
export const gaff = (h: number): Held => (p, x, y, u) => { p.stroke([[x - 6 * u, y + 60 * u], [x + 4 * u, y - h * u]], 6.4 * u); p.stroke([[x - 6 * u, y + 60 * u], [x + 4 * u, y - h * u]], 3.6 * u, "#c98a4a"); const a: P2[] = Array.from({ length: 12 }, (_, k) => { const t = Math.PI - (k / 11) * 3.6; return [x + (13 + 9 * Math.cos(t)) * u, y - (h + 6 + 9 * Math.sin(t)) * u] as P2; }); p.stroke(a, 6 * u); p.stroke(a, 3.2 * u, "#e0b04a"); };
/** goggles pushed on the forehead are drawn as a card over the face (400 x 200) */
export const fxGoggles = (p: Pen) => { p.stroke([[20, 96], [380, 96]], 26); p.stroke([[20, 96], [380, 96]], 14, "#8a5230"); for (const x of [140, 260]) { p.ell(x, 100, 56, 48, "#bfe4f6", 15); p.stroke([[x - 24, 86], [x - 6, 70]], 9, "#ffffff"); } };
export const fxShades = (p: Pen) => { p.stroke([[60, 84], [340, 84]], 15); for (const x of [138, 262]) { p.poly([[x - 54, 70], [x + 54, 70], [x + 42, 124], [x - 38, 124]], "#3a3a56", 12); p.stroke([[x - 30, 84], [x - 12, 106]], 8, "#9aa2c8"); } };
/** steam puffing out (300 x 300), k frame */
export const fxSteam = (p: Pen, k: number) => { for (let i = 0; i < 4; i++) { const u = ((k + i * 4) % 16) / 16, x = 60 + 200 * u, y = 200 - 120 * u - 20 * Math.sin(i * 2); p.g.globalAlpha = 1 - u; p.ell(x, y, 22 + 34 * u, 20 + 28 * u, "#ffffff", 8); p.g.globalAlpha = 1; } };
/** the boat's long pole with its hook, and the thick tow rope hanging from it (500 x 700) */
export const fxTow = (p: Pen) => {
  const rope: P2[] = Array.from({ length: 22 }, (_, k) => { const t = k / 21; return [206 + 250 * t - 190 * Math.sin(Math.PI * t) * (1 - 0.3 * t), 116 + 556 * t + 40 * Math.sin(Math.PI * t)] as P2; });
  p.stroke(rope, 34); p.stroke(rope, 20, "#f2d9a0"); for (let k = 1; k < 21; k++) { const [x, y] = rope[k]; p.stroke([[x - 7, y - 5], [x + 7, y + 5]], 5, "#b98f50"); }
  p.stroke([[384, 580], [206, 96]], 26); p.stroke([[384, 580], [206, 96]], 13, "#c98a4a");
  const h: P2[] = Array.from({ length: 14 }, (_, k) => { const t = 0.3 + (k / 13) * 3.9; return [172 + 40 * Math.cos(t), 84 - 40 * Math.sin(t)] as P2; }); p.stroke(h, 27); p.stroke(h, 14, "#b9c4d2");
};
