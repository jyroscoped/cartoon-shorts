// Effect drawings for "They Pulled the Plug on a Lake" (flat ink cards, no words or numerals) and the things people hold.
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
  const k = (u < 0.2 ? 0.55 + 2.25 * u : 1 - ((u - 0.2) / 0.8) ** 1.6 * 0.94), sp = k * (0.8 + 0.25 * u), c = `rgb(${col})`, B = [[-44, 14, 40], [38, 8, 44], [0, -26, 50], [4, 22, 36]] as const;
  for (const [x, y, r] of B) p.ell(150 + x * sp, 150 + y * sp, r * k + 4, r * k * 0.9 + 4, "#2b2233", 0);
  for (const [x, y, r] of B) p.ell(150 + x * sp, 150 + y * sp, r * k, r * k * 0.9, c, 0);
};
/** the giant plug on its chain (600 x 900): ring at the top, black rubber below */
/** the drain it sits in (600 x 500, flat) */
export const fxDrain = (p: Pen) => { p.ell(300, 250, 284, 234, "#c8d2de", 14); p.ell(300, 250, 232, 190, "#17121c", 12); };
export const fxPlugAt = (p: Pen, cut: number) => { const g = p.g, pts: P2[] = [[0, -20], [600, -20]]; for (let k = 0; k <= 20; k++) { const x = 600 - 30 * k, e = Math.max(0, 1 - ((x - 300) / 262) ** 2); pts.push([x, cut - 46 + 46 * Math.sqrt(e)]); } g.save(); p.clip(pts, () => fxPlug(p)); g.restore(); };
export const fxPlug = (p: Pen) => { for (let k = 0; k < 7; k++) p.ell(300 + (k % 2 ? 5 : -5), 40 + k * 52, k % 2 ? 15 : 24, 34, k % 2 ? "#c8d2de" : "#e4eaf0", 9); p.ell(300, 420, 54, 54, null, 26); p.ell(300, 420, 54, 54, null, 10); p.poly([[70, 530], [530, 530], [480, 760], [120, 760]], "#4a4654", 14); p.ell(300, 760, 180, 44, "#3a3644", 14); p.ell(300, 530, 232, 66, "#6a6478", 14); p.ell(300, 522, 150, 36, "#857e94", 8); p.stroke([[120, 600], [150, 715]], 15, "#857e94"); };
/** churned water round a hull (600 x 400, flat) */
export const fxFoam = (p: Pen, k: number) => { for (const [g, c] of [[5, "#2b6a86"], [0, "#f2fbfd"]] as const) { for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + k * 0.1, r = 30 + 14 * ((i * 7 + k * 3) % 4) / 3; p.ell(300 + 242 * Math.cos(a), 200 + 138 * Math.sin(a), r + g, r * 0.9 + g, c, 0); } } p.ell(300, 200, 225, 120, "#f2fbfd", 0); };
/** a large pizza (600 x 600) */
export const fxPizza = (p: Pen) => { p.ell(300, 300, 284, 284, "#d99a4a", 14); p.ell(300, 300, 236, 236, "#ffd65a", 8); for (const [x, y] of [[210, 200], [370, 170], [420, 320], [300, 300], [190, 360], [320, 430], [250, 110], [455, 225]] as const) { p.ell(x, y, 38, 38, "#d8452f", 7); p.ell(x - 9, y - 9, 9, 9, "#f08a6a", 0); } for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4 + 0.2; p.stroke([[300 - 230 * Math.cos(a), 300 - 230 * Math.sin(a)], [300 + 230 * Math.cos(a), 300 + 230 * Math.sin(a)]], 6, "#b5742e"); } for (const [x, y] of [[150, 270], [270, 380], [380, 250], [300, 210]] as const) p.ell(x, y, 16, 10, "#5f9a4a", 5); };
/** a fish (400 x 240), dir +1 = facing right, w = tail wag -1..1 */
export const fxFish = (p: Pen, c: string, w: number, sad = false) => { p.poly([[110, 120], [20, 50 + 24 * w], [44, 120], [20, 190 + 24 * w]], c, 11); p.poly([[200, 62], [250, 16], [290, 66]], c, 10); p.ell(225, 120, 142, 72, c, 12); p.ell(240, 146, 100, 34, "rgba(255,255,255,0.4)", 0); p.ell(306, 100, 22, 22, "#ffffff", 8); p.dot(312, 100, 9); if (sad) p.arc(338, 158, 20, 14, 180, 360, 9); else p.arc(330, 128, 22, 16, 20, 150, 9); p.arc(262, 120, 20, 40, -70, 70, 8); };
/** a burst of water (600 x 500), u = 0..1: tapering jets that rise, lean out and fall, a pale layer behind, drops flying off */
export const fxSplash = (p: Pen, u: number) => {
  const h = Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.95));
  const layer = (jets: readonly (readonly [number, number, number])[], fill: string, lw: number) => {
    const pts: P2[] = [[40, 474]];
    for (const [x, k, w] of jets) {
      const top = 462 - 400 * k * h, lean = (x - 300) * (0.12 + 0.34 * u), at = (q: number, s: number): P2 => [x + lean * q * q + s * w * (1 - 0.68 * Math.pow(q, 0.8)), 458 + (top - 458) * q];
      for (let q = 0; q <= 6; q++) pts.push(at(q / 6, -1));
      pts.push([x + lean * 1.02 - w * 0.2, top - w * 0.24], [x + lean * 1.03 + w * 0.2, top - w * 0.24]);
      for (let q = 6; q >= 0; q--) pts.push(at(q / 6, 1));
    }
    pts.push([560, 474]); p.poly(pts, fill, lw);
  };
  layer([[150, 0.62, 48], [250, 0.86, 50], [352, 0.82, 50], [450, 0.58, 48]], "#9bd8ea", 5);
  layer([[105, 0.34, 45], [200, 0.6, 48], [300, 1, 50], [398, 0.56, 47], [494, 0.32, 46]], "#f2fbfd", 6);
  p.ell(300, 472, 268, 24, "#f2fbfd", 0);
  for (let k = 0; k < 8; k++) { const x = 300 + (k - 3.5) * (48 + 62 * u), y = 400 - 360 * h * (0.72 + 0.13 * (k % 3)), s = 9 + 4 * (k % 2); p.ell(x, Math.max(18, y), s, s * 1.35, "#d3f0f7", 4); }
};
/** two fat arrows chasing each other round a ring (800 x 800), turned by a */
export const fxLoop = (p: Pen, a: number) => turned(p, 400, 400, a, 0.92, () => { for (const [s, c] of [[0, "#d8452f"], [Math.PI, "#f0c23a"]] as const) turned(p, 0, 0, s, 1, () => { const o: P2[] = [], n: P2[] = []; for (let k = 0; k <= 16; k++) { const b = -0.15 - (k / 16) * 2.15; o.push([360 * Math.cos(b), 360 * Math.sin(b)]); n.push([278 * Math.cos(b), 278 * Math.sin(b)]); } const e = -2.3, e2 = -2.75; p.poly([...o, [412 * Math.cos(e), 412 * Math.sin(e)], [319 * Math.cos(e2), 319 * Math.sin(e2)], [226 * Math.cos(e), 226 * Math.sin(e)], ...n.reverse()], c, 13); }); });
/** a flat sheet of evidence: a photo, a folder, a glove (300 x 300) */
export const fxEvid = (p: Pen, k: number) => { if (k === 0) { p.poly([[40, 30], [250, 30], [250, 270], [40, 270]], "#fbf6ea", 10); p.poly([[64, 54], [226, 54], [226, 190], [64, 190]], "#8fcfe8", 7); p.poly([[120, 188], [150, 84], [180, 188]], "#f0c23a", 7); } else if (k === 1) { p.poly([[24, 70], [110, 70], [130, 96], [276, 96], [276, 250], [24, 250]], "#e0b26a", 10); p.poly([[50, 84], [244, 60], [256, 200], [60, 224]], "#fbf6ea", 7); p.poly([[24, 130], [276, 130], [276, 250], [24, 250]], "#f0c880", 10); } else { p.poly([[40, 40], [260, 40], [260, 260], [40, 260]], "#fbf6ea", 10); for (let q = 0; q < 5; q++) p.stroke([[70, 84 + q * 36], [q % 2 ? 190 : 230, 84 + q * 36]], 10, "#8a8ca4"); } };
/** a rubber duck (400 x 360) */
export const fxDuck = (p: Pen) => { p.poly([[60, 170], [30, 110], [110, 150]], "#f0c23a", 11); p.ell(190, 230, 150, 92, "#ffd84a", 13); p.ell(270, 110, 78, 78, "#ffd84a", 13); p.poly([[336, 96], [392, 118], [336, 146]], "#e8792e", 10); p.dot(292, 92, 11); p.arc(170, 225, 62, 40, 10, 170, 10); };
export const fxGull = (p: Pen, w: number) => { p.stroke([[20, 60 - 34 * w], [70, 54 - 10 * w], [100, 72], [130, 54 - 10 * w], [180, 60 - 34 * w]], 12); };
/** sound waves: three arcs opening to the left (300 x 300) */
export const fxWaves = (p: Pen, k: number) => { for (let q = 0; q < 3; q++) if (q <= k) p.arc(290, 150, 70 + q * 75, 60 + q * 62, 140, 220, 20, "#d8452f"); };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
export const wrench = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[0, 10], [0, -34]], 12); p.stroke([[0, 9], [0, -33]], 7, "#b9c4d2"); p.poly([[-13, -34], [13, -34], [15, -52], [6, -52], [6, -42], [-6, -42], [-6, -52], [-15, -52]], "#b9c4d2", 2.8); });
export const magnifier = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[0, 12], [0, -14]], 11); p.stroke([[0, 11], [0, -13]], 6, "#a8683c"); p.ell(0, -36, 22, 22, "#d8f0f8", 3); p.ell(0, -36, 22, 22, null, 7); p.ell(0, -36, 22, 22, null, 2.5); p.stroke([[-10, -42], [-4, -49]], 4, "#ffffff"); });
export const clipboard: Held = (p, x, y, u) => turned(p, x, y, -0.1, u, () => { p.poly([[-22, -34], [22, -34], [22, 24], [-22, 24]], "#a8683c", 2.8); p.poly([[-17, -27], [17, -27], [17, 19], [-17, 19]], "#fbf6ea", 1.8); p.poly([[-8, -38], [8, -38], [8, -29], [-8, -29]], "#c8d2de", 2); for (let k = 0; k < 4; k++) p.stroke([[-11, -18 + k * 9], [k % 2 ? 6 : 11, -18 + k * 9]], 2.6, "#8a8ca4"); });
export const phoneH: Held = (p, x, y, u) => turned(p, x, y, 0.2, u, () => { p.stroke([[0, -24], [0, 24]], 13); p.stroke([[0, -24], [0, 24]], 8, "#d8452f"); for (const s of [-1, 1]) p.ell(-4, s * 22, 11, 9, "#d8452f", 2.8); });
export const cup: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-12, -22], [12, -22], [9, 8], [-9, 8]], "#d8f0f8", 2.8); p.poly([[-11, -12], [11, -12], [9, 7], [-9, 7]], "#58b8dc", 1.6); });
/** an evidence bag, empty but for drips */
export const bagH: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-24, -2], [24, -2], [21, 54], [-21, 54]], "#e4f2f6", 2.8); p.poly([[-25, -6], [25, -6], [25, 5], [-25, 5]], "#d8452f", 2.6); p.poly([[-20, 40], [20, 40], [20, 53], [-20, 53]], "#58b8dc", 1.5); for (const d of [-10, 6]) p.ell(d, 66 + Math.abs(d), 3, 5, "#58b8dc", 1.6); });
export const poleH: Held = (p, x, y, u) => { p.stroke([[x, y - 118 * u], [x, y + 96 * u]], 9 * u); for (let k = 0; k < 11; k++) p.stroke([[x, y + (95 - k * 19.3) * u], [x, y + (95 - (k + 1) * 19.3) * u]], 5 * u, k % 2 ? "#d8452f" : "#fbf6ea"); };
