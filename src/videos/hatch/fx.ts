// Effect drawings for "Saved by Letting the Sea In" (flat ink cards, no words or numerals): air bubbles, little fish,
// a jet of sea water, a splash, sweat and shiver marks, a silt puff, thought bubbles (a saw, a hammer, a valve wheel with
// a jet, a spiral, two equal arrows, a clock), fat arrows pressing down, and the explainer cards (the sea pressing hard on
// the hatch while the air inside pushes back a little; a man pushing a door with a crowd leaning on the other side; the
// water coming in squeezing the air smaller so it pushes back harder; a crowd on both sides and the door swings open).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BRASS = "#e8b04a", SEA = "#3f8fb8", SEA_D = "#2a6a96", AIR = "#fff6d8";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const hsh = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
/** portrait explainer card 900 x 1400 */
const card = (p: Pen, bg = PAPER) => {
  p.poly([[30, 30], [870, 24], [876, 1370], [24, 1376]], bg, 12);
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], null, 3);
};
export const arrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, col: string, ol = 6) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(L * 0.45, w * 2.6);
  const c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number): P2 => [x0 + c * u - s * v, y0 + s * u + c * v];
  p.poly([P(0, -w / 2), P(L - h, -w / 2), P(L - h, -w * 1.25), P(L, 0), P(L - h, w * 1.25), P(L - h, w / 2), P(0, w / 2)], col, ol);
};
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};
// ---------------- small world fx ----------------
/** the "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** one air bubble: a pale ring with a glint */
const bub = (p: Pen, x: number, y: number, r: number, W = 1e9, H = 1e9) => {
  if (y - r < 3 || x - r < 3 || x + r > W - 3 || y + r > H - 3) return; // never cut by the sprite's edge
  p.ell(x, y, r, r, "rgba(225,255,250,0.45)", Math.max(2, r * 0.16));
  p.ell(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.18, "rgba(255,255,255,0.95)", 0);
};
/** a column of rising air bubbles (300 x 600), ph 0..1 loops; n bubbles; k = size */
export const fxBubbles = (p: Pen, ph: number, n = 9, k = 1) => {
  for (let i = 0; i < n; i++) {
    const v = (ph + i / n) % 1, x = 150 + 70 * Math.sin(i * 2.3 + v * 7) * (0.4 + v), y = 580 - 560 * v, r = k * (10 + 22 * hsh(i, 3)) * (0.7 + 0.5 * v);
    bub(p, x, y, r, 300, 600);
  }
};
/** a big burst of air (500 x 500): many bubbles bursting outward and up, u = age */
export const fxAirBurst = (p: Pen, u: number) => {
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (hsh(i, 1) - 0.5) * 2.2, d = 40 + 230 * u * (0.5 + hsh(i, 2)), r = (16 + 34 * hsh(i, 4)) * (1 - 0.4 * u);
    bub(p, 250 + d * Math.cos(a), 330 + d * Math.sin(a) - 120 * u, r, 500, 500);
  }
};
/** a little cartoon fish (300 x 200), facing right, tail wagging with ph */
export const fxFish = (p: Pen, ph: number, col: string) => {
  const w = Math.sin(ph * TAU) * 18;
  p.poly([[70, 100], [20, 60 + w], [30, 100], [20, 140 + w]], col, 7);
  p.ell(150, 100, 95, 58, col, 8);
  p.poly([[130, 50], [170, 22], [190, 52]], col, 6);
  p.ell(200, 88, 16, 16, "#ffffff", 5); p.ell(205, 88, 7, 7, INK, 0);
  p.line([[110, 70], [100, 130]], "rgba(0,0,0,0.25)", 6);
};
/** a jet of sea water bursting in (400 x 300): from the left edge fanning right, droplets; ph animates */
export const fxJet = (p: Pen, ph: number, k = 1) => {
  for (let i = 0; i < 7; i++) {
    const a = -0.35 + i * 0.11 + 0.04 * Math.sin(ph * TAU * 3 + i), L = (220 + 120 * hsh(i, 7)) * k;
    const pts: P2[] = []; for (let s = 0; s <= 10; s++) { const d = (L * s) / 10; pts.push([20 + d * Math.cos(a), 150 + d * Math.sin(a) + 0.0016 * d * d]); }
    p.line(pts, i % 2 ? "rgba(140,220,240,0.9)" : "rgba(235,252,255,0.95)", 18 - i);
  }
  for (let i = 0; i < 14; i++) { const v = (ph * 2 + i / 14) % 1, x = 60 + 320 * v * k, y = 150 + (hsh(i, 5) - 0.5) * 160 * v + 60 * v * v; p.ell(x, y, 9, 7, "rgba(200,245,255,0.95)", 3); }
};
/** a splash crown (500 x 400), u = age 0..1 */
export const fxSplash = (p: Pen, u: number) => {
  const h = 260 * Math.sin(Math.PI * clamp01(u * 1.2)), sp = 0.5 + 0.8 * u;
  for (let i = 0; i < 9; i++) {
    const x = 250 + (i - 4) * 46 * sp, top = 360 - h * (1 - Math.abs(i - 4) / 6);
    p.poly([[x - 26, 370], [x, top], [x + 26, 370]], "rgba(225,248,255,0.95)", 6);
    p.ell(x, top - 24 * u, 12, 14, "rgba(225,248,255,0.95)", 4);
  }
  p.ell(250, 370, 230 * sp, 30, "rgba(255,255,255,0.9)", 6);
};
/** sweat drops flying off (300 x 300), ph animates */
export const fxSweat = (p: Pen, ph: number) => {
  for (let i = 0; i < 3; i++) {
    const v = (ph + i / 3) % 1, x = 150 + (i - 1) * 70 + 40 * v * (i - 1), y = 120 - 40 * Math.sin(Math.PI * v) + 90 * v;
    p.poly([[x, y - 34], [x + 18, y + 4], [x, y + 18], [x - 18, y + 4]], "#bfe8ff", 5);
  }
};
/** shivering: zigzag shake lines either side and a little snowflake (300 x 300), ph animates */
export const fxShiver = (p: Pen, ph: number) => {
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
    const x = 150 + s * (90 + 26 * k), j = 6 * Math.sin(ph * TAU * 6 + k), pts: P2[] = [];
    for (let i = 0; i <= 6; i++) pts.push([x + (i % 2 ? 12 : -12) * s + j, 90 + i * 22]);
    p.line(pts, "#9fd8ff", 8);
  }
  for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3 + ph; p.line([[150 + 30 * Math.cos(a), 48 + 30 * Math.sin(a)], [150 - 30 * Math.cos(a), 48 - 30 * Math.sin(a)]], "#ffffff", 7); }
};
/** straining effort marks round a head (300 x 300): three bursting ticks */
export const fxStrain = (p: Pen, ph: number) => {
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k - 1) * 0.7, r0 = 70 + 8 * Math.sin(ph * TAU * 4 + k), r1 = r0 + 50;
    p.line([[150 + r0 * Math.cos(a), 170 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 170 + r1 * Math.sin(a)]], RED, 10);
  }
};
/** three fat arrows pressing down (600 x 600), popping in, nudging down with ph */
export const fxDown = (p: Pen, pop: number, ph: number) => popIn(p, pop, 300, 300, () => {
  const d = 14 * Math.sin(ph * TAU * 1.5);
  for (const [x, w, y0] of [[150, 70, 40], [300, 100, 10], [450, 70, 40]] as const) arrow(p, x, y0 + d, x, 560 + d, w, SEA_D, 9);
});

// ---------------- thought bubbles ----------------
/** a valve wheel (red handwheel) centred x, y, radius r, turned by a */
const valveIcon = (p: Pen, x: number, y: number, r: number, a: number) => {
  for (let k = 0; k < 4; k++) { const b = a + (k * Math.PI) / 4; p.line([[x - r * Math.cos(b), y - r * Math.sin(b)], [x + r * Math.cos(b), y + r * Math.sin(b)]], RED, r * 0.16); }
  p.ell(x, y, r, r, null, r * 0.2); p.g.strokeStyle = RED; p.ell(x, y, r * 0.9, r * 0.9, null, 0);
  const g = p.g; g.save(); g.lineWidth = r * 0.2; g.strokeStyle = RED; g.beginPath(); g.arc(x, y, r * 0.9, 0, TAU); g.stroke(); g.restore();
  p.ell(x, y, r * 0.22, r * 0.22, "#2b2f38", 4);
};
const sawIcon = (p: Pen, x: number, y: number) => {
  const pts: P2[] = [[x - 130, y - 30], [x + 90, y - 30]];
  for (let i = 0; i <= 11; i++) pts.push([x + 90 - i * 20, y + 30 + (i % 2 ? 14 : 0)]);
  p.poly(pts, "#c8d0d8", 6);
  p.poly([[x + 90, y - 44], [x + 160, y - 44], [x + 170, y + 40], [x + 90, y + 40]], "#b8784a", 6);
  p.ell(x + 128, y - 2, 18, 22, "#ffffff", 5);
};
const hammerIcon = (p: Pen, x: number, y: number) => {
  p.poly([[x - 12, y - 30], [x + 12, y - 30], [x + 16, y + 110], [x - 16, y + 110]], "#b8784a", 6);
  p.poly([[x - 90, y - 80], [x + 70, y - 80], [x + 70, y - 10], [x - 90, y - 10]], "#5a6270", 7);
  p.poly([[x - 90, y - 80], [x - 120, y - 64], [x - 120, y - 26], [x - 90, y - 10]], "#4a525e", 6);
};
const clockIcon = (p: Pen, x: number, y: number, r: number, t: number) => {
  p.ell(x, y, r, r, "#ffffff", 9);
  for (let k = 0; k < 12; k++) { const a = (k * TAU) / 12; p.line([[x + r * 0.78 * Math.cos(a), y + r * 0.78 * Math.sin(a)], [x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a)]], INK, 5); }
  const am = t * TAU * 1.2 - Math.PI / 2, ah = t * TAU * 0.1 - Math.PI / 2;
  p.line([[x, y], [x + r * 0.72 * Math.cos(am), y + r * 0.72 * Math.sin(am)]], INK, 9);
  p.line([[x, y], [x + r * 0.48 * Math.cos(ah), y + r * 0.48 * Math.sin(ah)]], RED, 12);
  p.ell(x, y, 10, 10, INK, 0);
};
/** a thought bubble (500 x 420) popping in, with an icon: "saw", "hammer", "valve" (a red valve wheel with a jet),
 *  "mad" (a spiral), "even" (a fat arrow down meeting a fat arrow up of the same size), "clock" (hands racing round) */
export const fxBubble = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 250, 380, () => {
  p.ell(110, 380, 18, 16, "#ffffff", 6); p.ell(150, 340, 26, 22, "#ffffff", 6);
  p.ell(260, 180, 220, 150, "#ffffff", 9);
  if (kind === "saw") sawIcon(p, 240, 180);
  else if (kind === "hammer") hammerIcon(p, 260, 180);
  else if (kind === "valve") { valveIcon(p, 200, 180, 80, t * 2); for (let i = 0; i < 3; i++) { const v = (t * 1.5 + i / 3) % 1; p.ell(300 + 90 * v, 150 + 40 * v * v, 14, 11, "#8fd8f0", 4); } p.line([[290, 165], [400, 190]], "#8fd8f0", 14); }
  else if (kind === "mad") { const pts: P2[] = []; for (let i = 0; i <= 60; i++) { const a = i * 0.32 + t * 6, r = 4 + i * 1.7; pts.push([260 + r * Math.cos(a), 180 + r * Math.sin(a) * 0.85]); } p.line(pts, "#7a4aa8", 9); }
  else if (kind === "even") { arrow(p, 200, 60, 200, 168, 54, SEA_D, 7); arrow(p, 320, 300, 320, 192, 54, "#e8a03a", 7); p.line([[150, 180], [370, 180]], INK, 8); }
  else if (kind === "clock") clockIcon(p, 260, 180, 105, t);
});

// ---------------- the explainer cards (900 x 1400) ----------------
/** a tiny figure for the cards: x, y head centre, body colour, facing (1 right, -1 left), arms up when up */
const tiny = (p: Pen, x: number, y: number, col: string, face = 1, up = false, lean = 0) => {
  const g = p.g; g.save(); g.translate(x, y + 120); g.rotate(lean); g.translate(-x, -(y + 120));
  p.line([[x - 14, y + 120], [x - 18, y + 190]], INK, 9); p.line([[x + 14, y + 120], [x + 18, y + 190]], INK, 9);
  p.poly([[x - 32, y + 30], [x + 32, y + 30], [x + 28, y + 125], [x - 28, y + 125]], col, 7);
  if (up) for (const s of [-1, 1]) p.line([[x + s * 26, y + 40], [x + s * 34, y - 10], [x + s * 22, y - 52]], INK, 9);
  else p.line([[x + 24 * face, y + 50], [x + 70 * face, y + 50]], INK, 9);
  p.ell(x, y, 38, 38, "#ffe2c2", 7);
  p.ell(x + 13 * face, y - 5, 5, 5, INK, 0);
  g.restore();
};
/** the boat's iron top in section with the hatch lid in it, at y (x0..x1) */
const hullTop = (p: Pen, y: number, lidUp = 0) => {
  p.poly([[60, y], [370, y], [370, y + 46], [60, y + 46]], "#5a6a78", 7);
  p.poly([[530, y], [840, y], [840, y + 46], [530, y + 46]], "#5a6a78", 7);
  for (let x = 80; x < 370; x += 36) p.ell(x, y + 23, 6, 6, "#9aaab8", 0);
  for (let x = 550; x < 840; x += 36) p.ell(x, y + 23, 6, 6, "#9aaab8", 0);
  const g = p.g; g.save(); g.translate(530, y); g.rotate(-1.6 * lidUp); p.poly([[-160, -8], [0, -8], [0, 30], [-160, 30]], "#3a4654", 7); g.restore();
};
/** line 16-17: the sea pressing hard down on the hatch (big arrows, u1); the air inside pushing back a little (u2) */
export const fxPressCard = (p: Pen, u1: number, u2: number, t: number) => {
  card(p, "#eef4f4");
  p.poly([[60, 60], [840, 56], [840, 900], [60, 900]], SEA, 0);
  p.poly([[60, 60], [840, 56], [840, 150], [60, 150]], "#8fd0e8", 0);
  for (let i = 0; i < 5; i++) { const x = 120 + i * 170 + 30 * Math.sin(t + i); p.line([[x - 40, 120], [x, 108], [x + 40, 120]], "#ffffff", 6); }
  // a weed tuft, a fish
  p.line([[110, 900], [96, 800], [120, 720]], "#3f8a4a", 14); p.line([[790, 900], [804, 820], [784, 760]], "#5aa84e", 14);
  const fx = 640 + 40 * Math.sin(t * 0.6);
  p.ell(fx, 300, 50, 30, "#e8792e", 6); p.poly([[fx - 46, 300], [fx - 86, 276], [fx - 86, 324]], "#e8792e", 6); p.ell(fx + 24, 292, 6, 6, INK, 0);
  // inside the boat: warm air, the three tiny men under the hatch
  p.poly([[60, 946], [840, 946], [840, 1340], [60, 1340]], AIR, 0);
  for (let i = 0; i < 26; i++) p.ell(100 + hsh(i, 1) * 700, 980 + hsh(i, 2) * 320, 6, 6, "rgba(200,170,100,0.5)", 0);
  hullTop(p, 900);
  tiny(p, 330, 1080, "#5f8ec8", 1, true); tiny(p, 450, 1070, "#c89458", 1, true); tiny(p, 570, 1080, "#5a5a62", -1, true);
  const k1 = sm(u1), d = 10 * Math.sin(t * TAU * 1.4);
  if (k1 > 0.02) for (const [x, w] of [[300, 80], [450, 110], [600, 80]] as const) arrow(p, x, 200 + d, x, 200 + 640 * k1 + d, w * (0.6 + 0.4 * k1), SEA_D, 9);
  const k2 = sm(u2);
  if (k2 > 0.02) for (const x of [380, 520]) arrow(p, x, 1010, x, 1010 - 70 * k2, 28, "#e8a03a", 6);
};
/** line 18 / 20: a man pushing a door with a crowd leaning on the far side (u: the crowd arrives); both: a crowd on his
 *  side too, and the door swings open (swing 0..1) */
export const fxDoorCard = (p: Pen, u: number, both: number, swing: number, t: number) => {
  card(p, "#f2eadc");
  p.poly([[60, 1160], [840, 1160], [840, 1340], [60, 1340]], "#c8a07a", 0);
  p.line([[60, 1160], [840, 1160]], INK, 6);
  // the wall above the doorway (brick), the door frame, the door itself with two panels
  p.poly([[390, 60], [510, 60], [510, 360], [390, 360]], "#c8644a", 7);
  for (let y = 90; y < 360; y += 40) p.line([[390, y], [510, y]], "rgba(90,30,20,0.5)", 4);
  p.poly([[396, 350], [504, 350], [504, 372], [396, 372]], "#7a4a2a", 5);
  const op = sm(swing), dw = 90 * (1 - op) + 12;
  p.poly([[410, 360], [410 + dw, 360 - 30 * op], [410 + dw, 1160 + 20 * op], [410, 1160]], "#a8683e", 7);
  if (op < 0.5) for (const [y0, y1] of [[420, 720], [800, 1100]]) p.poly([[420, y0], [400 + dw, y0], [400 + dw, y1], [420, y1]], null, 4);
  p.ell(414, 420, 8, 14, "#3a3440", 3); p.ell(414, 1100, 8, 14, "#3a3440", 3);
  p.ell(410 + dw * 0.8, 760, 12, 12, BRASS, 4);
  const shove = 0.06 * Math.sin(t * TAU * 1.6);
  // our man on the left, pushing right
  const L = (x: number, y: number, col: string, k: number) => tiny(p, x, y, col, 1, false, 0.22 + shove * (k % 2 ? 1 : -1));
  L(300, 950, "#5f8ec8", 0);
  // the crowd on the right, leaning left onto the door
  const cr = sm(u * 1.4 - 0.1), cols = ["#c25a7a", "#5a8a4a", "#d9a441", "#7a4a8a", "#c8573a"];
  for (let i = 0; i < 5; i++) { const x = 600 + (i % 3) * 90 + (i > 2 ? 45 : 0) + 260 * (1 - cr), y = 950 - (i > 2 ? 60 : 0); if (cr > 0.02) tiny(p, x, y, cols[i], -1, false, -0.25 - shove); }
  if (cr > 0.5 && both < 0.5) for (const y of [700, 820, 940]) arrow(p, 700, y, 540, y, 40, RED, 6);
  // both: a crowd on our side too
  const bc = sm(both * 1.4);
  for (let i = 0; i < 4; i++) { const x = 200 - (i % 2) * 90 - 260 * (1 - bc), y = 950 - (i > 1 ? 60 : 0); if (bc > 0.02) L(x, y, cols[(i + 2) % 5], i + 1); }
  if (bc > 0.5 && op < 0.3) for (const y of [760, 900]) { arrow(p, 200, y, 360, y, 36, "#e8a03a", 6); arrow(p, 700, y, 540, y, 36, RED, 6); }
  if (op > 0.3) for (let k = 0; k < 3; k++) sparkle(p, 470 + 30 * k, 300 + 120 * k, 30 + 20 * op, "#fff3b0");
};
/** line 19: the water coming in squeezes the air into a smaller space, and the squeezed air pushes back harder */
export const fxSqueezeCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef4f4");
  // the sea above the hatch: the same big arrows the whole time
  p.poly([[60, 60], [840, 56], [840, 300], [60, 300]], SEA, 0);
  for (const x of [330, 450, 570]) arrow(p, x, 80, x, 280, 60, SEA_D, 7);
  hullTop(p, 300);
  // the boat's inside: water rising from the bottom, the air above it squeezed smaller
  const k = sm(u), wy = 1340 - 760 * k;
  p.poly([[60, 346], [840, 346], [840, wy], [60, wy]], AIR, 0);
  p.poly([[60, wy], [840, wy], [840, 1340], [60, 1340]], SEA, 0);
  for (let i = 0; i < 5; i++) { const x = 100 + i * 170 + 20 * Math.sin(t * 2 + i); p.line([[x - 40, wy + 10], [x, wy - 4], [x + 40, wy + 10]], "#bfe8f5", 6); }
  // the air, drawn as little dots crowding closer together as the space shrinks
  const n = 40, h = wy - 346;
  for (let i = 0; i < n; i++) { const x = 100 + hsh(i, 1) * 700 + 8 * Math.sin(t * 5 + i), y = 370 + hsh(i, 2) * (h - 50) + 6 * Math.cos(t * 4 + i); p.ell(x, y, 11, 11, "#e8a03a", 4); }
  // the push back: small arrows that grow as the air is squeezed
  const w = 26 + 34 * k, L = 70 + 110 * k;
  for (const x of [330, 450, 570]) arrow(p, x, 340 + L + 20, x, 360, w, "#e8a03a", 6);
  // the water pouring in from a valve on the side
  const jy = Math.max(wy - 60, 760);
  p.poly([[60, jy - 30], [110, jy - 30], [110, jy + 30], [60, jy + 30]], RED, 6);
  for (let i = 0; i < 4; i++) { const v = (t * 1.5 + i / 4) % 1; p.ell(130 + 120 * v, jy + 60 * v * v, 16, 12, "#bfe8f5", 4); }
};
export const person = (p: Pen, x: number, y: number, col: string, face = 1, arm = 0) => {
  p.poly([[x - 40, y + 30], [x + 40, y + 30], [x + 36, y + 170], [x - 36, y + 170]], col, 8);
  p.ell(x, y, 50, 50, "#ffe2c2", 8);
  p.ell(x + 16 * face, y - 6, 6, 6, INK, 0);
  p.line([[x - 18, y + 170], [x - 22, y + 250]], INK, 10); p.line([[x + 18, y + 170], [x + 22, y + 250]], INK, 10);
  p.line([[x + 30 * face, y + 60], [x + face * (60 + 20 * arm), y + 40 - 50 * arm]], INK, 10);
};
void PAPER;
