// 2D effect drawings of "Mom Took the Car": thought bubbles with pictures, coins, the hatpin, a spark, the telegram, the
// very long list of fixes (pictures only), a bottle, and the three explainer cards (heat against push, the jammed piston,
// the engine in its jacket of water).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const TAU = Math.PI * 2;
const mixC = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};
const cross = (p: Pen, x: number, y: number, r: number, w = 26) => { for (const s of [-1, 1]) p.line([[x - r, y - s * r], [x + r, y + s * r]], INK, w + 14, false); for (const s of [-1, 1]) p.line([[x - r, y - s * r], [x + r, y + s * r]], "#e2453c", w, false); };
/** a little side view of the car, wheels on y, s = size of the rear wheel radius */
const carIcon = (p: Pen, x: number, y: number, s: number, ol = 6) => {
  p.poly([[x - s * 1.5, y - s * 1.7], [x + s * 0.9, y - s * 1.7], [x + s * 0.9, y - s * 0.75], [x - s * 1.5, y - s * 0.75]], "#2f7a5c", ol);
  p.poly([[x - s * 1.7, y - s * 2.3], [x - s * 1.35, y - s * 2.3], [x - s * 1.35, y - s * 1.95], [x + s * 0.9, y - s * 1.95], [x + s * 0.9, y - s * 1.65], [x - s * 1.7, y - s * 1.65]], "#b03a3e", ol);
  p.line([[x + s * 1.55, y - s * 0.6], [x + s * 1.35, y - s * 2.1], [x + s * 0.95, y - s * 2.15]], INK, ol * 1.4, false);
  for (const [wx, r] of [[x - s * 0.9, s], [x + s * 1.6, s * 0.68]] as const) { p.ell(wx, y - r, r, r, "#f4efe4", ol * 1.4); for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; p.line([[wx - r * 0.9 * Math.cos(a), y - r - r * 0.9 * Math.sin(a)], [wx + r * 0.9 * Math.cos(a), y - r + r * 0.9 * Math.sin(a)]], INK, ol * 0.5, false); } p.ell(wx, y - r, r * 0.16, r * 0.16, "#e8b548", ol * 0.5); }
};
const drop = (p: Pen, x: number, y: number, s: number, ol = 7, col = "#6fc0ee") => { p.poly([[x, y - 1.3 * s], [x + 0.62 * s, y - 0.1 * s], [x + 0.5 * s, y + 0.6 * s], [x, y + 0.88 * s], [x - 0.5 * s, y + 0.6 * s], [x - 0.62 * s, y - 0.1 * s]], col, ol); p.ell(x - 0.22 * s, y + 0.25 * s, 0.1 * s, 0.24 * s, "#e4f5fd", 0); };
/** a thought bubble (500 x 420): the car he is proud of, coins for it, a glass of water, the bottle of fuel */
export const fxSay = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 120, 380, () => {
  p.ell(110, 382, 17, 15, "#ffffff", 6); p.ell(150, 342, 26, 22, "#ffffff", 6);
  const b = 4 * Math.sin(t * 7); p.ell(270, 180, 222, 152, kind === "water" ? "#dff1fa" : "#fff6dc", 10);
  if (kind === "car") { carIcon(p, 262, 258 + b, 60, 7); sparkle(p, 420, 110, 24); sparkle(p, 128, 112, 20); }
  else if (kind === "water") { // a tall glass
    p.poly([[196, 76], [344, 76], [326, 284], [214, 284]], "#f6fcff", 10); p.poly([[203, 122 + b], [337, 122 - b], [324, 276], [216, 276]], "#58b4e6", 0); p.line([[203, 122 + b], [337, 122 - b]], "#e4f5fd", 10, false);
    p.poly([[196, 76], [344, 76], [326, 284], [214, 284]], null, 10); for (const [x, y] of [[240, 220], [290, 180], [264, 160]] as const) p.ell(x, y - b, 9, 9, "#d4eefa", 4);
  }
});
/** his snore: a bubble at the nose that swells and shrinks (200 x 200) */
export const fxSnore = (p: Pen, s: number) => { const r = 24 + 62 * s; p.ell(40 + r, 160 - r, r, r, "#bfe6f6", 7); p.ell(40 + r * 1.35, 160 - r * 1.35, r * 0.2, r * 0.26, "#ffffff", 0); };
/** an arm reaching forward to the steering crank (200 x 200) */
export const fxArm = (p: Pen, col: string) => { const a: P2[] = [[14, 66], [72, 150], [138, 136]]; p.line(a, INK, 24, false); p.line(a, col, 13, false); p.ell(146, 134, 13, 13, INK, 0); };
/** a straight arm with its hand at the right end (300 x 100), laid from a shoulder to whatever it holds */
export const fxReach = (p: Pen, col: string) => { const a: P2[] = [[16, 46], [150, 58], [276, 50]]; p.line(a, INK, 26, false); p.line(a, col, 14, false); p.ell(278, 50, 15, 15, INK, 0); };
/** today's driver behind the side window (200 x 200) */
export const fxDriver = (p: Pen) => { p.ell(100, 104, 70, 74, "#c88a5c", 10); p.poly([[30, 92], [40, 46], [84, 22], [134, 28], [168, 66], [170, 94], [120, 62], [66, 64]], "#2a2226", 8); p.ell(96, 104, 8, 12, INK, 0); p.ell(142, 104, 8, 12, INK, 0); p.poly([[92, 134], [148, 134], [138, 156], [104, 156]], "#ffffff", 6); };
/** one gold coin turning (120 x 120) */
export const fxCoin = (p: Pen, c: number) => { const w = Math.max(0.16, Math.abs(c)); p.ell(60, 60, 46 * w, 46, "#f0b840", 8); if (w > 0.4) p.ell(60, 60, 30 * w, 30, "#ffd76a", 5); };
/** her purse (300 x 300), open = 0..1 */
export const fxPurse = (p: Pen, open: number) => {
  p.poly([[60, 130], [240, 130], [274, 236], [232, 280], [68, 280], [26, 236]], "#8a5ab0", 10); p.arc(150, 130, 62, 70, 200, 340, 11, INK);
  p.poly([[52, 112 - 26 * open], [248, 112 - 26 * open], [248, 144], [52, 144]], "#e8b548", 9); p.ell(150, 104 - 26 * open, 17, 17, "#ffd76a", 7);
};
/** the hatpin (420 x 120): a pearl head, a long steel pin */
export const fxPin = (p: Pen, pop: number) => popIn(p, pop, 70, 60, () => { p.line([[60, 60], [400, 60]], INK, 18, false); p.line([[60, 60], [392, 60]], "#d4dce6", 9, false); p.ell(62, 60, 38, 38, "#f6dfe6", 9); p.ell(50, 47, 10, 8, "#ffffff", 0); });
/** a jagged spark (300 x 300) */
export const fxSpark = (p: Pen, r: number, a: number) => { const pts: P2[] = []; for (let k = 0; k < 18; k++) { const rr = (k % 2 ? 52 : 96 + 40 * Math.abs(Math.sin(k * 3.1 + a))) * r, b = (k / 18) * TAU + a; pts.push([150 + rr * Math.cos(b), 150 + rr * Math.sin(b)]); } p.poly(pts, "#ffe27a", 9); p.ell(150, 150, 34 * r, 34 * r, "#ffffff", 0); };
export const fxDrop = (p: Pen, pop: number) => popIn(p, pop, 100, 130, () => drop(p, 100, 125, 78, 10));
/** the telegram (400 x 320): a strip of dashes and a small picture of the car by two hills */
export const fxTelegram = (p: Pen) => {
  p.poly([[14, 22], [386, 12], [390, 300], [10, 308]], "#f7ecd0", 9); p.poly([[34, 40], [366, 33], [366, 60], [34, 66]], "#5f8fb8", 5);
  for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) p.line([[44 + j * 64, 96 + k * 27], [44 + j * 64 + (j + k) % 3 * 12 + 18, 95 + k * 27]], "#6a5a62", 9, false);
  carIcon(p, 196, 290, 34, 5); for (const [x, y] of [[8, 190], [392, 186]] as const) p.ell(x, y, 17, 17, INK, 0);
};
/** the list of things to fix (420 x 1300): a paper roll running down, one picture after another; u = how far it is unrolled */
export const fxList = (p: Pen, u: number) => {
  const L = 130 + 1090 * clamp01(u), g = p.g; p.poly([[40, 30], [380, 30], [384, L], [36, L]], "#fbf3dc", 10);
  g.save(); g.beginPath(); g.rect(44, 34, 332, Math.max(0, L - 44)); g.clip();
  for (let k = 0; k < 7; k++) {
    const y = 118 + k * 160, x = 128; p.ell(78, y, 15, 15, "#fbf3dc", 7); p.line([[212, y - 22], [346, y - 24]], "#8a7a76", 11, false); p.line([[212, y + 16], [306 + (k % 2) * 24, y + 14]], "#b4a69c", 11, false);
    const c = x + 24;
    if (k === 0) { p.poly(Array.from({ length: 20 }, (_, i): P2 => { const a = (i / 20) * TAU, r = i % 4 < 2 ? 50 : 36; return [c + r * Math.cos(a), y + r * Math.sin(a)]; }), "#9aa6b4", 7); p.ell(c, y, 13, 13, "#fbf3dc", 6); }
    else if (k === 1) { p.ell(c + 6, y, 44, 44, "#f4efe4", 10); p.poly([[c - 58, y - 30], [c - 36, y - 30], [c - 36, y + 30], [c - 58, y + 30]], "#8a4a2a", 7); }
    else if (k === 2) { p.line([[c - 44, y + 30], [c - 44, y - 10], [c + 6, y - 26], [c + 44, y - 26]], INK, 30, false); p.line([[c - 44, y + 30], [c - 44, y - 10], [c + 6, y - 26], [c + 44, y - 26]], "#d8743e", 17, false); }
    else if (k === 3) { p.poly([[c + 8, y - 56], [c - 30, y + 8], [c - 4, y + 8], [c - 12, y + 54], [c + 34, y - 12], [c + 6, y - 12]], "#ffd24a", 7); }
    else if (k === 4) drop(p, c, y + 4, 46, 7);
    else if (k === 5) { p.poly([[c - 58, y + 42], [c + 54, y + 42], [c + 54, y - 36]], "#8fae64", 7); carIcon(p, c - 8, y + 22, 15, 4); }
    else { for (const q of [-40, 40]) p.line([[c + q, y + 22], [c + q * 1.15, y + 54]], INK, 11, false); p.poly([[c - 56, y - 2], [c + 56, y - 2], [c + 56, y + 24], [c - 56, y + 24]], "#b03a3e", 7); p.poly([[c - 46, y - 52], [c + 46, y - 52], [c + 46, y - 6], [c - 46, y - 6]], "#d86a5a", 7); for (const q of [-20, 20]) p.ell(c + q, y - 30, 6, 6, "#ffe27a", 4); }
  }
  g.restore(); p.poly([[18, 12], [402, 12], [402, 48], [18, 48]], "#c89258", 9);
  p.poly([[30, L - 24], [390, L - 24], [390, L + 34], [30, L + 34]], "#efe2c0", 10); p.ell(390, L + 5, 14, 29, "#d8c69c", 8); p.ell(30, L + 5, 14, 29, "#d8c69c", 8);
};
/** a piece of shoe leather (300 x 200) */
export const fxHide = (p: Pen) => { p.poly([[30, 44], [110, 22], [190, 34], [272, 26], [280, 108], [262, 172], [176, 180], [96, 172], [24, 178], [18, 110]], "#a8582e", 10); for (const [x, y] of [[70, 70], [150, 60], [226, 72], [230, 140], [130, 140], [60, 138]] as const) p.ell(x, y, 5, 5, "#6a3018", 0); };
/** the brake up close (400 x 400): wheel rim, wooden block, the new strip of leather between them */
export const fxBrake = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 200, 186, 186, "#fff6dc", 12); const g = p.g; g.save(); g.beginPath(); g.arc(200, 200, 176, 0, TAU); g.clip();
  p.ell(392, 200, 214, 214, "#4a4656", 12); p.ell(392, 200, 166, 166, "#fff6dc", 10); for (const a of [-0.5, 0, 0.5]) p.line([[392 - 166 * Math.cos(a), 200 + 166 * Math.sin(a)], [380, 200]], "#d8c49a", 12);
  p.poly([[34, 116], [128, 116], [128, 284], [34, 284]], "#c89258", 12); for (const y of [156, 200, 244]) p.line([[46, y], [116, y - 4]], "#8a5a34", 6, false); p.poly([[128, 106], [166, 106], [160, 200], [166, 294], [128, 294]], "#a8482a", 12); for (const y of [134, 200, 266]) p.ell(146, y, 7, 7, "#f0c060", 4);
  g.restore(); p.ell(200, 200, 186, 186, null, 12);
});
/** a bottle of cleaning fluid (160 x 300) */
export const fxBottle = (p: Pen, pop: number, full = 1) => popIn(p, pop, 80, 200, () => {
  p.poly([[58, 20], [102, 20], [102, 96], [138, 134], [138, 286], [22, 286], [22, 134], [58, 96]], "#e4f2ea", 10); const y = 278 - 130 * full; if (full > 0.04) p.poly([[29, y], [131, y], [131, 279], [29, 279]], "#8fd07a", 0);
  p.poly([[52, 8], [108, 8], [108, 38], [52, 38]], "#b98552", 8); p.poly([[40, 176], [120, 176], [120, 236], [40, 236]], "#fffaf0", 6); p.poly([[80, 184], [94, 210], [80, 226], [66, 210]], "#e2703c", 4);
});

// ---------------- the explainer cards (900 x 1400) ----------------
type Mouth = "flat" | "grin" | "strain" | "o";
const face = (p: Pen, x: number, y: number, s: number, m: Mouth, shut = false) => {
  for (const q of [-1, 1]) {
    if (shut) p.line([[x + q * 57 * s, y - 24 * s], [x + q * 27 * s, y - 8 * s], [x + q * 57 * s, y + 8 * s]], INK, 9 * s, false); // squeezed shut: > <
    else p.ell(x + q * 40 * s, y - 8 * s, 11 * s, 16 * s, INK, 0);
  }
  if (m === "flat") p.line([[x - 22 * s, y + 42 * s], [x + 22 * s, y + 42 * s]], INK, 9 * s, false);
  else if (m === "grin") p.poly([[x - 36 * s, y + 28 * s], [x + 36 * s, y + 28 * s], [x + 22 * s, y + 58 * s], [x - 22 * s, y + 58 * s]], "#ffffff", 8 * s);
  else if (m === "o") p.ell(x, y + 48 * s, 17 * s, 21 * s, "#7a2430", 8 * s);
  else p.line([[x - 40 * s, y + 46 * s], [x - 20 * s, y + 34 * s], [x, y + 46 * s], [x + 20 * s, y + 34 * s], [x + 40 * s, y + 46 * s]], INK, 9 * s, false);
};
const bg = (p: Pen, a: string, b: string) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 1400); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(-170, -400, 1240, 2200); };
const arrow = (p: Pen, x: number, y: number, a: number, L: number, w: number, col: string) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a); p.poly([[0, -w / 2], [L - w * 0.9, -w / 2], [L - w * 0.9, -w], [L, 0], [L - w * 0.9, w], [L - w * 0.9, w / 2], [0, w / 2]], col, 11); g.restore();
};
const flame = (p: Pen, x: number, y: number, s: number, col = "#ff7a2c") => { p.poly([[x, y - 92 * s], [x + 26 * s, y - 40 * s], [x + 44 * s, y - 56 * s], [x + 54 * s, y + 4 * s], [x + 28 * s, y + 42 * s], [x - 28 * s, y + 42 * s], [x - 54 * s, y + 4 * s], [x - 34 * s, y - 34 * s], [x - 18 * s, y - 26 * s]], col, 9 * Math.min(1, s)); p.poly([[x, y - 34 * s], [x + 22 * s, y + 8 * s], [x + 12 * s, y + 32 * s], [x - 12 * s, y + 32 * s], [x - 22 * s, y + 6 * s]], "#ffd24a", 0); };
/** 1: the engine throws out huge red arrows of heat all round and one small blue push; heat, push = 0..1 how far each is out */
export const fxHeat = (p: Pen, u: number, heat: number, push: number) => {
  bg(p, "#fff0cc", "#ffcf94"); const cx = 400, cy = 800, w = 1 + 0.05 * Math.sin(u * 40);
  const hk = ease(heat); if (hk > 0.02) { const AA = [-2.75, -2.2, -1.57, -0.95, -0.42]; AA.forEach((a, k) => { const L = (440 + 50 * (k % 2)) * hk * w; if (L > 150) arrow(p, cx + Math.cos(a) * 130, cy - 60 + Math.sin(a) * 110, a, L, 104, k % 2 ? "#ff7a2c" : "#ee4a2c"); }); }
  const pk = ease(push), L = 290 * pk; p.poly([[cx + 150, cy + 112], [cx + 220 + 40 * pk, cy + 112], [cx + 220 + 40 * pk, cy + 152], [cx + 150, cy + 152]], "#c4ced8", 10); if (L > 70) arrow(p, cx + 236 + 30 * pk, cy + 132, 0, L * 0.62, 44, "#3f8fd0");
  // the engine: a fat lying cylinder with ribs and a face
  for (const x of [-120, 120]) p.poly([[cx + x - 34, cy + 190], [cx + x + 34, cy + 190], [cx + x + 52, cy + 320], [cx + x - 52, cy + 320]], "#5c6678", 11);
  p.poly([[cx - 230, cy - 140], [cx + 170, cy - 140], [cx + 190, cy - 110], [cx + 190, cy + 190], [cx + 170, cy + 220], [cx - 230, cy + 220], [cx - 250, cy + 190], [cx - 250, cy - 110]], mixC("#a9b4c2", "#f0805a", 0.75 * hk), 14);
  for (const x of [-214, -184, 124, 154]) p.line([[cx + x, cy - 130], [cx + x, cy + 210]], INK, 9, false);
  face(p, cx - 30, cy + 20, 1.5, pk > 0.5 ? "strain" : "o", pk > 0.5); if (hk > 0.4) { drop(p, cx + 92, cy - 84 + 16 * Math.sin(u * 30), 30); drop(p, cx - 150, cy - 70 - 16 * Math.sin(u * 30), 26); }
  p.line([[-200, cy + 326], [1100, cy + 326]], INK, 13, false);
};
/** cut-open cylinder: wall, piston at k (0 down .. 1 up), both tinted by heat, the piston swollen by s */
const cut = (p: Pen, cx: number, top: number, heat: number, k: number, s: number, shut: boolean, m: Mouth) => {
  const wall = mixC("#8fa0b4", "#e8583a", heat), pis = mixC("#dfe6ee", "#ff8a4a", heat), H = 620, half = 190;
  p.poly([[cx - half, top], [cx + half, top], [cx + half, top + H], [cx - half, top + H]], mixC("#f4f8fb", "#ffdca8", heat), 0);
  const py = top + 300 - 190 * k, pw = half - 22 + 26 * s;
  p.line([[cx, py + 170], [cx, top + H + 110]], INK, 62, false); p.line([[cx, py + 170], [cx, top + H + 110]], "#7a8698", 40, false);
  p.poly([[cx - pw, py], [cx - pw + 14, py - 14], [cx + pw - 14, py - 14], [cx + pw, py], [cx + pw, py + 200], [cx - pw, py + 200]], pis, 13); for (const y of [28, 54]) p.line([[cx - pw + 8, py + y], [cx + pw - 8, py + y]], INK, 8, false);
  face(p, cx, py + 108, 1.25, m, shut);
  for (const q of [-1, 1]) p.poly([[cx + q * half, top - 60], [cx + q * (half + 74), top - 60], [cx + q * (half + 74), top + H], [cx + q * half, top + H]], wall, 13);
  p.poly([[cx - half - 74, top - 130], [cx + half + 74, top - 130], [cx + half + 74, top - 52], [cx - half - 74, top - 52]], wall, 13);
  return { py, pw };
};
/** 2: the heat stays inside; the metal swells and the piston jams */
export const fxJam = (p: Pen, u: number, heat: number, swell: number, jam: boolean, k: number) => {
  bg(p, mixC("#dcebf4", "#ffd9a8", heat), mixC("#b4cfe0", "#ff9a62", heat)); const sh = jam ? 9 * Math.sin(u * 160) * Math.exp(-u * 2) : 0, cx = 450 + sh;
  for (let i = 0; i < 6; i++) if (heat > 0.15 + i * 0.12 && !(jam && (i === 2 || i === 3))) flame(p, 110 + (i % 2) * 680, 420 + i * 125 + 12 * Math.sin(u * 30 + i), 0.75 + 0.25 * Math.sin(u * 22 + i * 2));
  const { py, pw } = cut(p, cx, 420, heat, k, swell, jam, jam ? "strain" : heat > 0.45 ? "o" : "grin");
  for (let i = 0; i < 4; i++) if (heat > 0.2 * i) flame(p, cx - 120 + i * 80, 388 + 8 * Math.sin(u * 34 + i) + 60, 0.62 * Math.min(1, heat * 1.5));
  if (swell > 0.2 && !jam) for (const q of [-1, 1]) { const g = p.g; g.save(); g.translate(cx + q * (pw - 100), py + 156); g.scale(q, 1); arrow(p, 0, 0, 0, 78, 26, "#ffffff"); g.restore(); }
  if (jam) { for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.5; p.line([[cx + q * (290 + 20 * Math.cos(a)), py + 90 + 70 * Math.sin(a) * 1.4], [cx + q * (290 + 78 * Math.cos(a)), py + 90 + 190 * Math.sin(a)]], INK, 14, false); } cross(p, cx, 1190, 72, 30); }
};
/** 3: the same cylinder wears a jacket of water with a collar and buttons; bubbles rise and the steam carries the heat off */
export const fxJacket = (p: Pen, u: number, wear: number, steam: number, k: number) => {
  bg(p, "#d4ecf6", "#8fcbe2"); const cx = 450, top = 560, heat = 0.75 * (1 - 0.8 * ease(steam)), w = ease(wear);
  // steam: clouds climbing out of the collar, each with a small flame riding on it
  const s = ease(steam); if (s > 0.02) for (let i = 0; i < 7; i++) { const v = (u * 1.1 + i / 7) % 1, x = cx + (i % 2 ? 1 : -1) * (150 + 130 * v * (0.6 + 0.4 * Math.sin(i * 5))), y = top - 90 - 440 * v, r = (46 + 58 * v) * s; for (const [dx, dy, rr] of [[-0.7, 0.15, 0.7], [0.72, 0.12, 0.72], [0, -0.2, 1]] as const) p.ell(x + dx * r, y + dy * r, rr * r, rr * r * 0.86, "#ffffff", 9); for (const [dx, dy, rr] of [[-0.6, 0.15, 0.6], [0.6, 0.12, 0.6], [0, -0.15, 0.88]] as const) p.ell(x + dx * r, y + dy * r, rr * r, rr * r * 0.8, "#ffffff", 0); flame(p, x, y - r * 0.05, 0.42 * s + 0.08); }
  // the jacket: water all round the cylinder, sleeves hanging, collar, buttons
  if (w > 0.02) {
    const o = 96 * w, L = cx - 264 - o, R = cx + 264 + o, y0 = top - 130, y1 = top + 640;
    for (const q of [-1, 1]) { const ex = q < 0 ? L : R; p.poly([[ex, y0 + 90], [ex + q * 74 * w, y0 + 150], [ex + q * 92 * w, y0 + 470], [ex + q * 8, y0 + 470], [ex, y0 + 260]], "#3f9ad0", 13); p.ell(ex + q * 48 * w, y0 + 492, 36 * w, 28 * w, "#2f7fb8", 11); }
    p.poly([[L + 30, y0], [R - 30, y0], [R, y0 + 40], [R, y1], [L, y1], [L, y0 + 40]], "#58b4e6", 14);
    for (let i = 0; i < 16; i++) { const q = i % 2 ? 1 : -1, v = (u * 1.6 + i / 16) % 1, x = cx + q * (264 + o * (0.3 + 0.45 * ((i * 0.37) % 1))), y = y1 - 30 - (y1 - y0 - 60) * v; if (w > 0.8) p.ell(x, y, 8 + 8 * v, 8 + 8 * v, "#d8f1fb", 5); }
  }
  cut(p, cx, top, heat, k, 0, false, s > 0.4 ? "grin" : w > 0.6 ? "flat" : "o");
  if (w > 0.6) { for (const q of [-1, 1]) p.poly([[cx + q * 10, top - 56], [cx + q * 190, top - 170], [cx + q * 230, top - 60], [cx + q * 96, top + 34]], "#2f7fb8", 12); p.ell(cx, top - 40, 22, 22, "#ffd24a", 9); for (let i = 0; i < 3; i++) p.ell(cx - 304, top + 130 + i * 150, 21, 21, "#ffd24a", 8); }
};
