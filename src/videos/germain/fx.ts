// Effect drawings for "She Solved Napoleon's Dancing Sand" (flat ink cards, no words or numerals) and the things people hold.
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
/** a smooth line through points */
const curve = (a: P2[]): P2[] => { const o: P2[] = []; for (let i = 0; i < a.length - 1; i++) { const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(a.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8, f = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); o.push([f(0), f(1)]); } } o.push(a[a.length - 1]); return o; };
/** a strip of confetti (100 x 100) */
export const fxConf = (p: Pen, c: string) => p.poly([[24, 30], [70, 20], [78, 66], [30, 78]], c, 8);
/** a soft glow (256 x 256): cat green or lamp yellow */
export const fxGlow = (p: Pen, rgb: string) => { const g = p.g.createRadialGradient(128, 128, 4, 128, 128, 126); g.addColorStop(0, `rgba(${rgb},0.55)`); g.addColorStop(0.35, `rgba(${rgb},0.22)`); g.addColorStop(1, `rgba(${rgb},0)`); p.g.fillStyle = g; p.g.fillRect(0, 0, 256, 256); };

/** a candle flame (120 x 200), k = flicker 0..2 */
export const fxFlame = (p: Pen, k: number) => { const d = [-5, 4, 0][k]; p.poly(curve([[60, 190], [24, 140], [40, 84], [60 + d, 18], [80, 84], [96, 140], [60, 190]]), "#ff9a2e", 8); p.poly(curve([[60, 180], [42, 144], [60 + d * 0.5, 76], [78, 144], [60, 180]]), "#fff0a0", 0); };
/** the fire in the hearth (400 x 300) */
export const fxFire = (p: Pen, k: number) => { for (const [x, h, c] of [[90, 150, "#f07a2e"], [310, 140, "#f07a2e"], [150, 210, "#ff9a2e"], [250, 200, "#ff9a2e"], [200, 250, "#ffb83a"]] as const) { const d = 14 * Math.sin(k * 2.1 + x); p.poly(curve([[x, 292], [x - 56, 230], [x - 30, 292 - h * 0.6], [x + d, 292 - h], [x + 34, 292 - h * 0.55], [x + 56, 230], [x, 292]]), c, 9); } p.poly(curve([[200, 290], [160, 244], [200 + 6 * Math.sin(k * 3), 160], [240, 244], [200, 290]]), "#fff0a0", 0); };
/** a winter coat on its hook (320 x 480) */
export const fxCoat = (p: Pen) => { p.stroke([[160, 6], [160, 60]], 12, "#c8a03a"); p.poly([[110, 56], [210, 56], [270, 130], [296, 330], [240, 346], [226, 220], [246, 460], [74, 460], [94, 220], [80, 346], [24, 330], [50, 130]], "#3f74b8", 12); p.stroke([[160, 90], [160, 456]], 8, "#2c5488"); p.poly([[100, 52], [220, 52], [244, 104], [160, 124], [76, 104]], "#fbf3e0", 10); for (const y of [180, 250, 320]) p.ell(182, y, 10, 10, "#f0c23a", 6); };
/** a girl's patchwork quilts up to the chin (600 x 560) */
export const fxQuilt = (p: Pen) => {
  const out: P2[] = curve([[40, 540], [56, 380], [120, 220], [210, 120], [300, 96], [390, 120], [480, 220], [544, 380], [560, 540]]), C = ["#d8452f", "#3f74b8", "#f0c23a", "#5f9a5a", "#8a5a9a", "#fbf0d8"];
  p.poly(out, "#c8503a", 14); p.clip(out, () => { for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) { const a = 6 + x * 84 + (y % 2) * 20, b = 90 + y * 78; p.poly([[a, b], [a + 84, b + 6], [a + 80, b + 82], [a - 4, b + 78]], C[(x * 2 + y * 5) % 6], 4); p.ell(a + 40, b + 42, 9, 9, C[(x + y + 3) % 6], 0); } });
  p.poly(out, null, 14); p.stroke(curve([[150, 196], [230, 176], [300, 190], [370, 176], [450, 196]]), 26); p.stroke(curve([[150, 196], [230, 176], [300, 190], [370, 176], [450, 196]]), 15, "#fbf0d8");
};
const scrib = (p: Pen, x: number, y: number, w: number, k: number, lw = 7, col = "#4a5a8a") => { const pts: P2[] = []; for (let i = 0; i <= 18; i++) pts.push([x + (w * i) / 18, y + 9 * Math.sin(i * 1.9 + k * 2.3) * (0.5 + 0.5 * Math.sin(i * 0.7 + k))]); p.stroke(pts, lw, col); };
/** a page of working (420 x 560): squiggles and a star figure; x = 0..1 a red cross slams on, ok = a green tick instead */
export const fxSheet = (p: Pen, x: number, k: number, ok = false) => {
  p.poly([[20, 24], [400, 14], [406, 540], [14, 546]], "#fdf6e2", 12); for (let i = 0; i < 4; i++) scrib(p, 52, 74 + i * 38, 300 - 60 * ((i + k) % 3), i + k); for (let i = 0; i < 3; i++) scrib(p, 52, 440 + i * 36, 310 - 70 * ((i + k) % 2), i + k + 5);
  p.ell(210, 318, 84, 84, "#dfe6f4", 8); for (let i = 0; i < 3 + k; i++) { const a = (i * Math.PI) / (3 + k); p.stroke([[210 - 78 * Math.cos(a), 318 - 78 * Math.sin(a)], [210 + 78 * Math.cos(a), 318 + 78 * Math.sin(a)]], 8, "#c8862a"); }
  if (x > 0.02) { const s = 1.3 - 0.3 * x, g = p.g; g.save(); g.translate(210, 290); g.scale(s, s); g.globalAlpha = x; if (ok) { p.stroke([[-120, 0], [-30, 96], [140, -130]], 66); p.stroke([[-120, 0], [-30, 96], [140, -130]], 44, "#4fae5a"); } else for (const q of [-1, 1]) { p.stroke([[-130 * q, -150], [130 * q, 150]], 62); } if (!ok) for (const q of [-1, 1]) p.stroke([[-130 * q, -150], [130 * q, 150]], 42, RED); g.restore(); }
};
/** the gold medal on its ribbon (300 x 400), with the star figure on it */
export const fxMedal = (p: Pen) => { p.poly([[70, 10], [130, 10], [176, 190], [124, 190]], "#3f74b8", 10); p.poly([[230, 10], [170, 10], [124, 190], [176, 190]], "#d8452f", 10); p.ell(150, 276, 108, 108, "#f0b83a", 13); p.ell(150, 276, 82, 82, "#ffd868", 6); for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3 + 0.5; p.stroke([[150 - 70 * Math.cos(a), 276 - 70 * Math.sin(a)], [150 + 70 * Math.cos(a), 276 + 70 * Math.sin(a)]], 13, "#a8702a"); } p.ell(118, 236, 22, 12, "rgba(255,255,255,0.7)", 0, 0, 360, -35); };
/** a small round portrait centred on (x, y), radius r: k >= 0 the men on the tower, k < 0 the women on the list */
export const portrait = (p: Pen, x: number, y: number, r: number, k: number, bg = "#f4e2b0") => {
  const g = p.g, u = r / 100; g.save(); g.translate(x, y); g.scale(u, u); p.ell(0, 0, 98, 98, bg, 10);
  const H = ["#3a2e2a", "#8a8078", "#6a4a34", "#c8bfb0", "#a8683c"][Math.abs(k) % 5], me = k === -6, HC = me ? "#6a4128" : H;
  if (k >= 0) { p.poly([[-70, 84], [-50, 50], [50, 50], [70, 84], [0, 100]], "#4a5068", 7); p.ell(0, 4, 42, 50, "#f0cda4", 8); if (k % 3 === 0) { p.poly([[-44, -28], [-34, -84], [34, -84], [44, -28]], "#3a3848", 8); p.stroke([[-62, -28], [62, -28]], 16, "#3a3848"); } else p.poly(curve([[-46, 0], [-50, -36], [0, -62], [50, -36], [46, 0], [20, -26], [-20, -26], [-46, 0]]), H, 7); if (k % 2) p.poly(curve([[-36, 22], [-30, 62], [0, 78], [30, 62], [36, 22], [0, 30], [-36, 22]]), H, 7); else p.stroke([[-26, 24], [0, 16], [26, 24]], 14, H); }
  else { p.poly([[-70, 84], [-46, 52], [46, 52], [70, 84], [0, 100]], ["#d2553f", "#3f8a8a", "#8a5a9a", "#5f9a5a", "#e0a83a"][me ? 0 : -k % 5], 7); p.ell(0, -56, 26, 22, HC, 7); if (me) p.stroke([[-36, -60], [36, -66]], 8, "#f0c23a"); p.ell(0, -4, 54, 58, HC, 7); p.ell(0, 8, 40, 46, ["#f0cda4", "#f5d6b4", "#c99067", "#f0cda4", "#8a5a3c"][me ? 0 : -k % 5], 7); p.poly(curve([[-40, 4], [-30, -34], [0, -42], [30, -34], [40, 4], [0, -18], [-40, 4]]), HC, 0); p.arc(0, 22, 15, 11, 15, 165, 7); }
  for (const s of [-1, 1]) p.ell(s * 16, 2, 5.5, 7.5, "#241726", 0); g.restore();
};
/** the long list of women (360 x 900): round portraits with squiggles; hers lights up (v 0..1) */
export const fxList = (p: Pen, v: number) => {
  p.poly([[24, 40], [336, 40], [332, 850], [28, 850]], "#fdf6e2", 12); for (const y of [40, 852]) { p.poly([[10, y - 26], [350, y - 26], [350, y + 26], [10, y + 26]], "#f0dcae", 11); }
  const K = [-2, -3, -4, -6, -5, -1]; K.forEach((k, i) => { const y = 142 + i * 126, me = i === 3; if (me && v > 0.02) p.poly([[36, y - 60], [324, y - 60], [324, y + 60], [36, y + 60]], `rgba(255,214,80,${0.85 * v})`, 0); portrait(p, 100, y, me ? 46 + 10 * v : 46, k); scrib(p, 168, y - 16, 140, i, 8); scrib(p, 168, y + 20, 100 + 12 * (i % 3), i + 4, 8); });
};
/** a beard that grows with the years (300 x 1000), L = 0..1 */
export const fxBeard = (p: Pen, L: number) => { const g = p.g, b = 130 + 520 * L, k = Math.min(1, L * 3), wob = (y: number, s: number) => 9 * k * Math.sin(y / 46 + s), R: P2[] = [], Q: P2[] = []; for (let i = 0; i <= 18; i++) { const u = i / 18, y = 46 + (b - 46) * u, w = (112 - 8 * u) * Math.sqrt(1 - u ** 3.2) * (0.72 + 0.28 * k); R.push([150 + w + wob(y, 0), y]); Q.unshift([150 - w + wob(y, 2), y]); } p.poly([[62, -6], [84, 34], [150, 52], [216, 34], [238, -6], ...R, ...Q], mixc(L), 13); g.save(); for (const x of [-62, -30, 2, 34, 64]) if (L > 0.08) p.stroke(Array.from({ length: 9 }, (_, i): P2 => { const y = 74 + ((b - 150 - Math.abs(x)) * i) / 9; return [150 + x * (1 - 0.3 * (i / 9)) + wob(y, 1), y]; }), 5, "rgba(100,90,110,0.45)"); g.restore(); p.stroke([[92, 40], [122, 24], [150, 34], [178, 24], [208, 40]], 32); p.stroke([[92, 40], [122, 24], [150, 34], [178, 24], [208, 40]], 20, mixc(L)); };
const mixc = (L: number) => { const a = Math.min(1, L * 1.6), c = (x: number, y: number) => Math.round(x + (y - x) * a); return `rgb(${c(106, 238)},${c(74, 232)},${c(52, 224)})`; };
/** a cobweb in a corner (300 x 300) */
export const fxWeb = (p: Pen) => { for (const a of [0, 30, 60, 90]) { const r = (a * Math.PI) / 180; p.stroke([[10, 10], [10 + 270 * Math.cos(r), 10 + 270 * Math.sin(r)]], 5, "#eef0f6"); } for (const d of [80, 150, 220]) p.stroke([0, 30, 60, 90].map((a): P2 => { const r = (a * Math.PI) / 180; return [10 + d * Math.cos(r), 10 + d * Math.sin(r)]; }), 4, "#eef0f6"); };
/** a music note for a singing plate (160 x 200) */
export const fxNote = (p: Pen, c: string) => { p.stroke([[104, 150], [104, 30], [140, 56]], 22); p.ell(76, 156, 34, 26, c, 10, 0, 360, -18); p.stroke([[104, 150], [104, 32], [138, 56]], 11, c); };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
/** a sheaf of papers */
export const papersH: Held = (p, x, y, u) => turned(p, x, y, -0.12, u, () => { for (const k of [2, 1, 0]) p.poly([[-26 + 3 * k, -50 - 3 * k], [26 + 3 * k, -50 - 3 * k], [26 + 3 * k, 18 - 3 * k], [-26 + 3 * k, 18 - 3 * k]], k ? "#e8dcc0" : "#fdf6e2", 2.8); for (const y2 of [-38, -28, -18, -8, 2]) p.stroke([[-18, y2], [12 + (y2 % 3) * 3, y2]], 2.6, "#4a5a8a"); });
/** a letter with a red seal */
export const letterH: Held = (p, x, y, u) => turned(p, x, y, -0.1, u, () => { p.poly([[-34, -44], [34, -44], [34, 2], [-34, 2]], "#fdf6e2", 3); p.stroke([[-32, -42], [0, -16], [32, -42]], 2.8); p.ell(0, -18, 8, 8, RED, 2.4); });
/** a quill */
export const quillH: Held = (p, x, y, u) => turned(p, x, y, 0.5, u, () => { p.stroke([[0, 20], [0, -16]], 3.6); p.poly([[0, -12], [-14, -20], [-10, -28], [-22, -38], [-16, -48], [-27, -62], [-18, -72], [-20, -90], [4, -112], [16, -84], [12, -70], [19, -56], [10, -44], [13, -28]], "#fbf6ea", 3); p.stroke([[0, -14], [1, -60], [3, -100]], 2.2, "#b9a98e"); });
/** a purse of prize money */
export const purseH: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-9, -6], [9, -6], [27, 18], [24, 42], [0, 50], [-24, 42], [-27, 18]], "#8a3a4a", 3); p.stroke([[-12, -4], [12, -4]], 7); p.stroke([[-12, -4], [12, -4]], 3.6, "#f0c23a"); p.ell(0, 24, 10, 10, "#f0c23a", 2.4); });
/** a candle in a holder, held up */
export const candleH = (k: number): Held => (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-7, -40], [7, -40], [7, -2], [-7, -2]], "#fbf6ea", 2.6); p.poly([[-16, -4], [16, -4], [11, 6], [-11, 6]], "#e0a83a", 2.6); const d = [-2, 2, 0][k]; p.poly([[0, -42], [-8, -52], [d, -72], [8, -52]], "#ffb02e", 2.2); });
/** a pinch of sand falling from the fingers */
export const sieveH: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-24, -16], [24, -16], [20, 4], [-20, 4]], "#c8935c", 3); p.stroke([[-20, -18], [20, -18]], 7, "#f4dca0"); });
export const medalH: Held = (p, x, y, u) => { const g = p.g; g.save(); g.translate(x - 30 * u, y - 6 * u); g.scale(0.2 * u, 0.2 * u); fxMedal(p); g.restore(); };
