// Effect drawings for "The Cat That Lit Up the Road" (flat ink cards, no words or numerals) and the things people hold.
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
/** the cat (420 x 500, paws on y = 480). back: seen from behind; dark: only a shape and two lit eyes; glow 0..1: shining eyes;
 *  look: where it looks; face: calm, smug, sad, blink; w: tail swing -1..1 */
export type CatFace = "calm" | "smug" | "sad" | "blink" | "shock";
export const fxCat = (p: Pen, o: { back?: boolean; dark?: boolean; glow?: number; look?: number; face?: CatFace; w?: number }) => {
  const { back = false, dark = false, glow = 0, look = 0, face = "calm", w = 0 } = o, D = "#17172b", c = (x: string) => (dark ? D : x), fur = c("#e8903f"), st = c("#b9602a"), cream = c("#fbe6c4"), pink = c("#e88a86");
  const tail: P2[] = curve(back ? [[214, 436], [300, 456], [372, 430], [392, 350], [366 + 20 * w, 290], [384 + 22 * w, 236]] : [[300, 440], [372, 430], [392, 350], [366 + 20 * w, 290], [384 + 22 * w, 236]]);
  const drawTail = () => { p.stroke(tail, 50); p.stroke(tail, 32, fur); const e = tail[tail.length - 1]; p.ell(e[0], e[1], 15, 15, dark ? D : cream, 0); };
  if (!back) drawTail();
  p.poly([...curve([[132, 470], [102, 400], [114, 300], [150, 236]]), ...curve([[270, 236], [306, 300], [318, 400], [288, 470]])], fur, 13);
  p.ell(210, 300, 84, 70, fur, 0); if (!back && !dark) p.ell(210, 352, 50, 82, cream, 0);
  if (!dark) for (const s of [-1, 1]) for (const y of [320, 356, 392]) p.stroke([[210 + s * 98, y], [210 + s * 66, y + 8]], 13, st);
  for (const s of [-1, 1]) p.ell(210 + s * 44, 466, 38, 20, back ? fur : cream, 9);
  // head
  for (const s of [-1, 1]) { p.poly([[210 + s * 112, 130], [210 + s * 106, 22], [210 + s * 34, 74]], fur, 13); if (!back && !dark) p.poly([[210 + s * 96, 106], [210 + s * 94, 52], [210 + s * 54, 80]], pink, 0); }
  p.ell(210, 160, 124, 102, fur, 13); for (const s of [-1, 1]) p.poly([[210 + s * 100, 116], [210 + s * 98, 62], [210 + s * 50, 84]], back ? fur : dark ? D : pink, 0);
  if (!dark) for (const x of [-32, 0, 32]) p.stroke([[210 + x, back ? 84 : 70], [210 + x * 0.8, back ? 128 : 102]], 13, st);
  if (back) { if (!dark) for (const x of [-60, 60]) p.stroke([[210 + x, 130], [210 + x * 0.8, 170]], 13, st); drawTail(); return; }
  if (!dark) { p.ell(178, 210, 40, 30, cream, 0); p.ell(242, 210, 40, 30, cream, 0); }
  const lit = glow > 0.02, ec = lit ? "#f6ff9a" : "#9ad06a";
  for (const s of [-1, 1]) {
    const x = 210 + s * 52, y = 154, r = face === "shock" ? 36 : 31;
    if (face === "blink") { p.arc(x, y - 4, 26, 16, 20, 160, 11); continue; }
    p.ell(x, y, r, r + 3, ec, dark ? 0 : 9); if (lit) p.ell(x, y, r * 0.6, r * 0.65, "#ffffff", 0);
    p.ell(x + 10 * look, y, lit ? 5 : 8, lit ? 20 : 22, "#1d1626", 0);
    if (face === "smug" && !dark) { p.poly([[x - 42, y - 42], [x + 42, y - 42], [x + 38, y - 8], [x - 38, y - 8]], fur, 0); p.stroke([[x - 32, y - 8], [x + 32, y - 8]], 10); }
    if (face === "sad") p.stroke([[x - s * 34, y - 50], [x + s * 26, y - 36]], 10);
  }
  if (!dark) { p.poly([[196, 196], [224, 196], [210, 212]], "#d8605a", 6); if (face === "sad") p.arc(210, 242, 24, 14, 200, 340, 8); else { p.arc(194, 214, 17, 14, 10, 170, 8); p.arc(226, 214, 17, 14, 10, 170, 8); } for (const s of [-1, 1]) for (const k of [0, 1]) p.stroke([[210 + s * 70, 204 + k * 16], [210 + s * 142, 192 + k * 30]], 5); }
};
/** Percy seen from behind, from the seat up (400 x 480): cap, ears, shoulders */
export const fxBack = (p: Pen) => {
  p.poly([[40, 476], [56, 350], [120, 290], [200, 276], [280, 290], [344, 350], [360, 476]], "#4a7a5a", 13);
  p.stroke([[200, 300], [200, 470]], 8, "#38604a"); p.poly([[170, 250], [230, 250], [236, 304], [164, 304]], "#f0c49a", 9);
  for (const s of [-1, 1]) p.ell(200 + s * 104, 184, 22, 28, "#f0c49a", 10);
  p.ell(200, 180, 104, 96, "#f0c49a", 12); p.poly([[104, 176], [110, 214], [140, 250], [200, 262], [260, 250], [290, 214], [296, 176]], "#6a4a34", 0);
  p.poly([[84, 168], [92, 100], [140, 66], [200, 56], [260, 66], [308, 100], [316, 168], [200, 188]], "#8a6a4a", 13); p.ell(200, 62, 14, 10, "#6a4f38", 7);
};
/** a splat of mud (300 x 300) */
export const fxMud = (p: Pen, k: number, col = "#6a4a34") => { const pts: P2[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, r = 92 + 26 * Math.sin(4 * a + k * 1.9) + 14 * Math.sin(7 * a + k); pts.push([150 + r * Math.cos(a), 150 + r * 0.92 * Math.sin(a)]); } p.poly(pts, col, 10); p.ell(128, 118, 26, 15, "rgba(255,235,205,0.3)", 0); };
/** the light and the bead (900 x 620): light runs in (u), turns round in the mirror, and runs home (v) */
export const fxBead = (p: Pen, u: number, v: number, k: number) => {
  p.ell(640, 310, 226, 226, "#9fdcf2", 14); p.clip([[640, 60], [900, 60], [900, 560], [640, 560]], () => { p.ell(640, 310, 222, 222, "#9fdcf2", 0); });
  p.arc(640, 310, 226, 226, -62, 62, 58); p.arc(640, 310, 226, 226, -61, 61, 36, "#e6ecf0"); p.arc(640, 310, 232, 232, -50, -10, 9, "#ffffff");
  p.arc(640, 310, 176, 176, 200, 250, 20, "rgba(255,255,255,0.8)");
  const path: P2[] = [[10, 190], [452, 190], [846, 310], [452, 430], [10, 430]], L = [442, 412, 412, 442], run = (s0: number, s1: number) => { const o: P2[] = []; let s = 0; for (let i = 0; i < 4; i++) { const a = path[i], b = path[i + 1], e = s + L[i], x0 = Math.max(s0, s), x1 = Math.min(s1, e); if (x1 > x0) { const g = (x: number): P2 => [a[0] + ((b[0] - a[0]) * (x - s)) / L[i], a[1] + ((b[1] - a[1]) * (x - s)) / L[i]]; if (!o.length) o.push(g(x0)); o.push(g(x1)); } s = e; } return o; };
  const a = run(0, 854 * u), b = run(854, 854 + 854 * v);
  if (a.length > 1) { p.stroke(a, 38); p.stroke(a, 24, "#ffd84a"); p.stroke(a, 9, "#fffbe0"); } if (b.length > 1) { p.stroke(b, 38); p.stroke(b, 24, "#ffae2e"); p.stroke(b, 9, "#fff3c0"); }
  if (v > 0.02) { const r = 34 + 8 * (k % 2); p.poly(Array.from({ length: 16 }, (_, i): P2 => { const t = (i * Math.PI) / 8, q = i % 2 ? r * 0.45 : r * 1.5; return [838 + q * Math.cos(t), 310 + q * Math.sin(t)]; }), "#fffbe0", 7); }
  for (const [y, x, s, on] of [[190, 250, 1, u > 0.35], [430, 220, -1, v > 0.85]] as const) if (on) p.poly([[x - 30 * s, y - 50], [x + 46 * s, y], [x - 30 * s, y + 50]], s > 0 ? "#ffd84a" : "#ffae2e", 11);
};
/** a strip of confetti (100 x 100) */
export const fxConf = (p: Pen, c: string) => p.poly([[24, 30], [70, 20], [78, 66], [30, 78]], c, 8);
/** ha! laughter marks (200 x 200): short fat dashes */
export const fxHa = (p: Pen, k: number) => { for (const a of [-60, -25, 10]) { const r = (a * Math.PI) / 180, d = 50 + 8 * (k % 2); p.stroke([[40 + d * Math.cos(r), 130 + d * Math.sin(r)], [40 + (d + 56) * Math.cos(r), 130 + (d + 56) * Math.sin(r)]], 22); p.stroke([[40 + d * Math.cos(r), 130 + d * Math.sin(r)], [40 + (d + 56) * Math.cos(r), 130 + (d + 56) * Math.sin(r)]], 12, "#f0c23a"); } };
/** a light bulb of an idea (240 x 320) */
export const fxBulb = (p: Pen) => { p.ell(120, 120, 92, 96, "#ffe27a", 13); p.poly([[84, 200], [156, 200], [150, 262], [90, 262]], "#c8d2de", 11); for (const y of [222, 242]) p.stroke([[90, y], [150, y]], 7); p.stroke([[96, 124], [110, 160], [120, 118], [130, 160], [144, 124]], 9, "#e8792e"); p.ell(88, 82, 18, 24, "rgba(255,255,255,0.8)", 0); };
/** a soft glow (256 x 256): cat green or lamp yellow */
export const fxGlow = (p: Pen, rgb: string) => { const g = p.g.createRadialGradient(128, 128, 4, 128, 128, 126); g.addColorStop(0, `rgba(${rgb},0.55)`); g.addColorStop(0.35, `rgba(${rgb},0.22)`); g.addColorStop(1, `rgba(${rgb},0)`); p.g.fillStyle = g; p.g.fillRect(0, 0, 256, 256); };
/** a patch of mist (600 x 260) */
export const fxMist = (p: Pen) => { for (const [x, y, r] of [[150, 150, 120], [300, 130, 150], [450, 150, 120]]) { const g = p.g.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, "rgba(150,168,214,0.34)"); g.addColorStop(1, "rgba(150,168,214,0)"); p.g.fillStyle = g; p.g.fillRect(0, 0, 600, 260); } };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
/** a glass eye: a bead in a mirrored cup */
export const eyeH: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.ell(0, -14, 17, 17, "#d8e0e6", 3); p.ell(0, -14, 12, 12, "#e8ff8a", 2.2); p.ell(0, -14, 5, 5, "#ffffff", 0); });
export const torchH = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[-26, 0], [2, 0]], 17); p.stroke([[-25, 0], [1, 0]], 11, "#d8452f"); p.poly([[0, -12], [14, -18], [14, 18], [0, 12]], "#f0c23a", 3); });
export const pickH = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[0, 40], [0, -74]], 10); p.stroke([[0, 39], [0, -73]], 6, "#d8a468"); p.poly([[-50, -56], [-24, -72], [0, -76], [24, -72], [50, -56], [22, -62], [0, -64], [-22, -62]], "#8d98a4", 3); });
export const hammerH = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[0, 16], [0, -42]], 10); p.stroke([[0, 15], [0, -41]], 6, "#d8a468"); p.poly([[-20, -58], [20, -58], [20, -38], [-20, -38]], "#8d98a4", 3); });
/** the comedian's feather duster: three colours of fluff on a stick */
export const dusterH = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[0, 30], [0, -40]], 9); p.stroke([[0, 29], [0, -40]], 5, "#d8a468"); for (const [c, dx, dy] of [["#d8452f", -20, -52], ["#3f74b8", 20, -52], ["#fbf6ea", 0, -66], ["#3f74b8", -16, -78], ["#d8452f", 16, -80], ["#fbf6ea", 0, -92]] as const) p.ell(dx, dy, 19, 16, c, 2.6); });
/** a big hand-cranked pencil sharpener with its pencil */
export const sharpH = (a: number): Held => (p, x, y, u) => turned(p, x, y, 0, u, () => {
  p.poly([[-96, -46], [-26, -46], [-26, -24], [-96, -24]], "#f0c23a", 3); p.poly([[-96, -46], [-112, -46], [-112, -24], [-96, -24]], "#e88a86", 3); p.stroke([[-94, -35], [-28, -35]], 2.4, "#c8902a");
  p.poly([[-34, -66], [26, -66], [34, -35], [26, -4], [-34, -4]], "#3f9a8a", 3.4); p.ell(-2, -36, 17, 17, "#fbf6ea", 2.6); p.poly([[-26, -4], [20, -4], [28, 10], [-34, 10]], "#2f7468", 3);
  const c = Math.cos(a), s = Math.sin(a); p.stroke([[32, -35], [44, -35], [44 + 20 * s, -35 - 24 * c]], 8); p.stroke([[32, -35], [44, -35], [44 + 20 * s, -35 - 24 * c]], 4.5, "#c8d2de"); p.ell(50 + 20 * s, -35 - 24 * c, 8, 7, "#d8452f", 2.6);
});
export const fingers: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.ell(0, 0, 10, 10, "#f0c49a", 2.6); p.stroke([[-3, -6], [4, -28]], 8); p.stroke([[4, -6], [-4, -28]], 8); p.stroke([[-3, -6], [4, -27]], 4.6, "#f0c49a"); p.stroke([[4, -6], [-4, -27]], 4.6, "#f0c49a"); });

/** a pool of torchlight (400 x 400) */
export const fxPool = (p: Pen) => { const g = p.g.createRadialGradient(200, 200, 10, 200, 200, 196); g.addColorStop(0, "rgba(255,206,120,0.75)"); g.addColorStop(0.55, "rgba(255,190,110,0.4)"); g.addColorStop(1, "rgba(255,180,100,0)"); p.g.fillStyle = g; p.g.fillRect(0, 0, 400, 400); };
