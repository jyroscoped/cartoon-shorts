// Effect drawings for "He Jumped Backwards and Won" (flat ink cards, no words or numerals): a "!" bubble, puffs, a red
// cross, a newspaper with a sleeping figure, a gold medal, and the explainer cards (rolling face down lifts the whole
// body and its balance point over the bar; arching like a bridge keeps the balance point low, even under the bar; a towel
// over a washing line mostly hangs below it).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BRASS = "#e8b04a";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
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

// ---------------- small world fx ----------------
const BLUE = "#3f6fb5", SEA_C = "#4f93bf", ORANGE = "#e8792e";
/** a little cartoon boat (hull + cabin) centred at x, y, size k */
const boatIcon = (p: Pen, x: number, y: number, k: number, col = "#c8573a") => {
  p.poly([[x - 90 * k, y - 20 * k], [x + 90 * k, y - 20 * k], [x + 60 * k, y + 30 * k], [x - 70 * k, y + 30 * k]], col, 7);
  p.poly([[x - 30 * k, y - 20 * k], [x - 30 * k, y - 60 * k], [x + 30 * k, y - 60 * k], [x + 30 * k, y - 20 * k]], "#f4f1ea", 6);
};
const planeIcon = (p: Pen, x: number, y: number, k: number, col = "#9aa6b4") => {
  p.poly([[x - 100 * k, y], [x + 80 * k, y - 10 * k], [x + 110 * k, y + 5 * k], [x + 80 * k, y + 18 * k], [x - 100 * k, y + 14 * k]], col, 7);
  p.poly([[x - 10 * k, y + 4 * k], [x + 30 * k, y + 4 * k], [x - 20 * k, y + 80 * k], [x - 50 * k, y + 80 * k]], col, 6);
  p.poly([[x - 10 * k, y + 4 * k], [x + 30 * k, y + 4 * k], [x - 20 * k, y - 70 * k], [x - 50 * k, y - 70 * k]], col, 6);
  p.poly([[x - 100 * k, y], [x - 80 * k, y], [x - 110 * k, y - 40 * k], [x - 125 * k, y - 40 * k]], col, 6);
};
const waves = (p: Pen, x0: number, x1: number, y: number, amp: number, lam: number, col = SEA_C, w = 12, ph = 0) => {
  const pts: P2[] = [];
  for (let x = x0; x <= x1; x += 6) pts.push([x, y + amp * Math.sin(((x - x0) / lam + ph) * TAU)]);
  p.line(pts, col, w);
};
/** a thought bubble (500 x 420) popping in, with an icon: "hover" (a boat floating over the waves), "plane", "boat",
 *  "zzz" (a yawn: three z-shaped zigzags, not letters), "coin" (one lonely coin) */
export const fxBubble = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 250, 380, () => {
  p.ell(110, 380, 18, 16, "#ffffff", 6); p.ell(150, 340, 26, 22, "#ffffff", 6);
  p.ell(260, 180, 220, 150, "#ffffff", 9);
  if (kind === "hover") {
    waves(p, 90, 430, 270, 12, 90, SEA_C, 14, t);
    const y = 175 + 10 * Math.sin(t * TAU * 0.8);
    boatIcon(p, 260, y, 1.1);
    for (const x of [200, 260, 320]) arrow(p, x, y + 70, x, y + 40, 12, "#bfe3f5", 4);
  } else if (kind === "plane") planeIcon(p, 260, 175, 1.1);
  else if (kind === "boat") { waves(p, 100, 420, 240, 10, 90); boatIcon(p, 260, 200, 1.1); }
  else if (kind === "coin") { p.ell(260, 190, 46, 46, BRASS, 8); p.ell(260, 190, 28, 28, null, 4); }
  else for (let i = 0; i < 3; i++) { const x = 150 + i * 100, y = 230 - i * 50, k = 0.6 + 0.25 * i; p.line([[x - 30 * k, y - 30 * k], [x + 30 * k, y - 30 * k], [x - 30 * k, y + 30 * k], [x + 30 * k, y + 30 * k]], BLUE, 12 * k); }
});
/** a red cross over whatever (centred cx, cy, size k) */
const cross = (p: Pen, cx: number, cy: number, k: number) => {
  for (const s of [-1, 1]) p.poly([[cx - 120 * k, cy - s * 140 * k + s * 30 * k], [cx - 90 * k, cy - s * 140 * k], [cx + 120 * k, cy + s * 140 * k - s * 30 * k], [cx + 90 * k, cy + s * 140 * k]], RED, 6);
};
/** a big red cross (400 x 400), popping in */
export const fxCross = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => cross(p, 200, 200, 1.2));
/** wind streaks (600 x 300) blowing left to right, t animates, u 0..1 fades in */
export const fxWind = (p: Pen, t: number, u = 1) => {
  for (let i = 0; i < 5; i++) {
    const ph = (t * 0.9 + i * 0.37) % 1, y = 40 + 55 * i, x0 = -120 + 640 * ph, pts: P2[] = [];
    for (let k = 0; k <= 16; k++) { const x = x0 + k * 14; pts.push([x, y + 8 * Math.sin(k * 0.5 + i)]); }
    const g = p.g; g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 10;
    g.strokeStyle = `rgba(255,255,255,${(0.9 * u * Math.sin(Math.PI * ph)).toFixed(2)})`;
    g.beginPath(); pts.forEach(([x, yy], k) => (k ? g.lineTo(x, yy) : g.moveTo(x, yy))); g.stroke(); g.restore();
  }
};
/** a fat orange forward arrow (600 x 300), popping in */
export const fxFwd = (p: Pen, pop: number) => popIn(p, pop, 300, 150, () => arrow(p, 60, 150, 560, 150, 110, ORANGE, 9));

// ---------------- flop world fx ----------------
const GOLD = "#e8b04a", SKIN = "#f1d2b0", SHIRT = "#2f6fc0", BAR_R = "#d6323a";
/** a newspaper (400 x 400) popping in: a masthead stripe, grey text lines, a picture of a little figure asleep (no words) */
export const fxPaper = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[60, 40], [340, 30], [350, 370], [50, 380]], "#f4f1ea", 8);
  p.poly([[80, 60], [330, 54], [332, 100], [80, 106]], "#3a3a44", 0);
  for (let k = 0; k < 7; k++) p.line([[210, 130 + k * 30], [320, 128 + k * 30]], "#9aa4b0", 7, false);
  p.poly([[80, 130], [190, 128], [192, 250], [82, 252]], "#dfe8ee", 5);
  // a figure lying on its back, asleep: a bean with closed eyes and z-zigzags
  p.ell(110, 220, 22, 20, SKIN, 4); p.poly([[128, 214], [180, 210], [182, 232], [128, 236]], SHIRT, 4);
  p.line([[104, 218], [114, 218]], INK, 3, false);
  for (let i = 0; i < 2; i++) { const x = 140 + i * 22, y = 180 - i * 22; p.line([[x, y], [x + 14, y], [x, y + 14], [x + 14, y + 14]], "#3f6fb5", 4, false); }
  for (let k = 0; k < 5; k++) p.line([[80, 280 + k * 18], [190, 278 + k * 18]], "#9aa4b0", 6, false);
});
/** a gold medal on a ribbon (300 x 400), popping in */
export const fxMedal = (p: Pen, pop: number) => popIn(p, pop, 150, 200, () => {
  p.poly([[90, 20], [130, 20], [160, 220], [120, 220]], "#2f8a4a", 6);
  p.poly([[210, 20], [170, 20], [140, 220], [180, 220]], BAR_R, 6);
  p.ell(150, 280, 90, 90, GOLD, 9); p.ell(150, 280, 60, 60, null, 5);
  sparkle(p, 150, 280, 34, "#fff3b0");
});

// ---------------- the explainer cards (900 x 1400) ----------------
/** the bar and its standards on a card */
const barOn = (p: Pen, y: number) => {
  p.poly([[120, y - 340], [150, y - 340], [150, y + 360], [120, y + 360]], "#9aa4b0", 6);
  p.poly([[750, y - 340], [780, y - 340], [780, y + 360], [750, y + 360]], "#9aa4b0", 6);
  for (let k = 0; k < 8; k++) p.poly([[150 + k * 75, y - 10], [225 + k * 75, y - 10], [225 + k * 75, y + 10], [150 + k * 75, y + 10]], k % 2 ? BAR_R : "#f4f1ea", 4);
};
/** a jumper drawn as a curved bean body along a path of points, head at the start */
const bodyAlong = (p: Pen, pts: P2[], w = 70) => {
  p.line(pts, INK, w + 14, false); p.line(pts, SHIRT, w, false);
  const [hx, hy] = pts[0];
  p.ell(hx, hy, 56, 56, SKIN, 8);
};
/** the balance point: a gold dot with a ring */
const massDot = (p: Pen, x: number, y: number) => { p.ell(x, y, 30, 30, GOLD, 7); p.ell(x, y, 10, 10, INK, 0); };
/** lines 13-14: rolling face down, the whole body (and the gold balance point) has to go up above the bar */
export const fxMassCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const y = 820;
  barOn(p, y);
  const lift = 260 * smooth01(u * 1.6);
  const by = y + 200 - lift - 60;
  bodyAlong(p, [[250, by], [400, by - 10], [560, by], [700, by + 6]]);
  massDot(p, 470, by - 4);
  if (u > 0.5) arrow(p, 470, y + 330, 470, by + 70, 40 * smooth01((u - 0.5) * 4), ORANGE, 6);
  void t;
};
/** lines 15-16: arch like a bridge: the body bends round the bar, the balance point stays low, even under it */
export const fxArchCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const y = 760;
  barOn(p, y);
  const k = smooth01(u * 1.4), sag = 240 * k;
  const pts: P2[] = [];
  for (let i = 0; i <= 12; i++) { const s = i / 12, x = 230 + 440 * s; pts.push([x, y - 50 - (1 - 4 * (s - 0.5) * (s - 0.5)) * 30 + 4 * (s - 0.5) * (s - 0.5) * sag]); }
  bodyAlong(p, pts);
  const dotY = y - 40 + 160 * k;
  massDot(p, 450, dotY);
  if (k > 0.6) { p.line([[380, y + 60], [520, y + 60]], "#9aa4b0", 6, false); arrow(p, 600, dotY, 520, dotY, 20, ORANGE, 4); }
  void t;
};
/** lines 17-18: a towel thrown over a washing line: it goes over, but most of it hangs below the line */
export const fxTowelCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf2e4");
  p.poly([[100, 200], [130, 200], [130, 1300], [100, 1300]], "#8a6448", 6);
  p.poly([[770, 200], [800, 200], [800, 1300], [770, 1300]], "#8a6448", 6);
  const ly = 560;
  p.line([[115, ly], [450, ly + 30], [785, ly]], INK, 6, false);
  const k = smooth01(u * 1.6), sw = 0.08 * Math.sin(t * 2.4);
  // the towel falls from above the line to hang over it, both halves down
  const top = ly + 26 - 300 * (1 - k);
  const g = p.g; g.save(); g.translate(450, top); g.rotate(sw);
  p.poly([[-150, 0], [150, 0], [150, 420 * k + 60], [-150, 420 * k + 60]], "#e8792e", 8);
  for (let i = 0; i < 4; i++) p.line([[-150, 60 + i * 100 * k], [150, 60 + i * 100 * k]], "#f2a060", 10, false);
  g.restore();
  if (u > 0.6) { massDot(p, 450, ly + 220); p.line([[560, ly + 220], [700, ly + 220]], "#9aa4b0", 6, false); }
};
const smooth01 = (x: number) => { const v = clamp01(x); return v * v * (3 - 2 * v); };
