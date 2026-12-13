// Effect drawings for "The Ship That Refused to Launch" (flat ink cards, no words or numerals): a "!" bubble, puffs,
// a red cross, a calendar shedding pages, a ribbon bow, thought bubbles, and the explainer cards (the ship over two
// football pitches; a ship sliding sideways down a slope into the water; two rough surfaces gripping at rest and skimming
// in motion; a fridge on a kitchen floor, the first push big, the slide easy; the Atlantic with a dashed cable line).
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

// ---------------- leviathan world fx ----------------
/** a wall calendar (400 x 400) shedding pages, popping in; t drives the flying pages */
export const fxCalIcon = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  const page = (x: number, y: number, rot: number, a = 1) => {
    const g = p.g; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot);
    p.poly([[-110, -130], [110, -130], [110, 130], [-110, 130]], "#ffffff", 8);
    p.poly([[-110, -130], [110, -130], [110, -80], [-110, -80]], RED, 8);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) p.poly([[-90 + i * 48, -60 + j * 60], [-56 + i * 48, -60 + j * 60], [-56 + i * 48, -20 + j * 60], [-90 + i * 48, -20 + j * 60]], "#f0ece0", 3);
    g.restore();
  };
  page(200, 210, 0);
  p.ell(150, 82, 9, 9, INK, 0); p.ell(250, 82, 9, 9, INK, 0);
  for (let k = 0; k < 3; k++) { const s = (t * 1.6 + k / 3) % 1; page(200 + 150 * s, 210 - 60 * s + 260 * s * s, 0.9 * s, 1 - s); }
});
/** a ribbon bow (400 x 300), popping in */
export const fxBow = (p: Pen, pop: number) => popIn(p, pop, 200, 150, () => {
  p.poly([[200, 150], [60, 60], [40, 150], [60, 240]], RED, 8);
  p.poly([[200, 150], [340, 60], [360, 150], [340, 240]], RED, 8);
  p.poly([[190, 150], [150, 290], [190, 270]], RED, 7); p.poly([[210, 150], [250, 290], [210, 270]], RED, 7);
  p.ell(200, 150, 34, 34, "#e84a4a", 7);
});
/** a big white splash (500 x 400), u = age 0..1 */
export const fxSplash = (p: Pen, u: number) => {
  const a = 1 - u, h = 60 + 300 * Math.sin(Math.PI * Math.min(1, u * 1.4));
  for (let k = -3; k <= 3; k++) {
    const x = 250 + k * 60 * (0.6 + u), w = 40 - Math.abs(k) * 6;
    p.poly([[x - w, 380], [x - w * 0.4, 380 - h * (1 - Math.abs(k) * 0.18)], [x + w * 0.4, 380 - h * (1 - Math.abs(k) * 0.18)], [x + w, 380]], `rgba(240,248,255,${a.toFixed(2)})`, 0);
  }
  for (let k = 0; k < 9; k++) { const x = 250 + 200 * Math.cos(k * 0.7) * (0.3 + u), y = 380 - h * 1.1 * Math.abs(Math.sin(k * 1.3 + 0.4)); p.ell(x, y, 16, 16, `rgba(240,248,255,${a.toFixed(2)})`, 0); }
};

// ---------------- the explainer cards (900 x 1400) ----------------
const GRASS = "#7ab85a", HULL = "#262a34", WATER = "#4f93bf", FOAM = "#d8eef8";
/** a side view of the Great Eastern (centred x, y, length L) */
const shipSide = (p: Pen, x: number, y: number, L: number, k = 1) => {
  const H = L * 0.13 * k;
  p.poly([[x - L / 2, y - H], [x + L / 2 - 20, y - H], [x + L / 2, y - H * 0.3], [x + L / 2 - 30, y], [x - L / 2 + 40, y], [x - L / 2 - 8, y - H * 0.6]], HULL, 8);
  p.poly([[x - L / 2 + 30, y - H * 0.25], [x + L / 2 - 30, y - H * 0.25], [x + L / 2 - 34, y - 4], [x - L / 2 + 40, y - 4]], "#c8382e", 0);
  for (let i = 0; i < 5; i++) { const fx = x - L * 0.3 + i * L * 0.14; p.poly([[fx - 10, y - H], [fx + 10, y - H], [fx + 10, y - H - L * 0.09], [fx - 10, y - H - L * 0.09]], "#2e2f38", 6); }
  for (let i = 0; i < 6; i++) { const mx = x - L * 0.42 + i * L * 0.165; p.line([[mx, y - H], [mx, y - H - L * 0.2]], "#7a4a2a", 6); }
  p.ell(x - L * 0.1, y - H * 0.9, L * 0.05, L * 0.05, "#2e2f38", 6);
};
/** line 4: two football pitches end to end, then the ship laid over them; then a giant downward arrow (heavier) */
export const fxFieldsCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  for (let k = 0; k < 2; k++) {
    const y0 = 300 + k * 420, a = clamp01(u * 3 - k * 0.6);
    if (a <= 0) continue;
    p.poly([[170, y0], [730, y0], [730, y0 + 380], [170, y0 + 380]], GRASS, 8);
    p.line([[170, y0 + 190], [730, y0 + 190]], "#ffffff", 6, false); p.ell(450, y0 + 190, 60, 60, null, 6);
    p.poly([[380, y0], [520, y0], [520, y0 + 50], [380, y0 + 50]], null, 5); p.poly([[380, y0 + 330], [520, y0 + 330], [520, y0 + 380], [380, y0 + 380]], null, 5);
  }
  if (u > 0.4) {
    const g = p.g, k = clamp01((u - 0.4) * 4);
    g.save(); g.translate(450, 710); g.rotate(Math.PI / 2); g.scale(k, k);
    shipSide(p, 0, 70, 780);
    g.restore();
  }
  if (u > 0.75) arrow(p, 780, 240, 780, 240 + 900 * clamp01((u - 0.75) * 5), 60, ORANGE, 7);
  void t;
};
/** line 6: a side view across the river: the ship on a slope at the water's edge, sliding sideways down into it */
export const fxSideCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[60, 900], [380, 900], [840, 1160], [840, 1344], [56, 1344]], "#b89a72", 8);
  p.poly([[480, 960], [844, 960], [844, 1344], [480, 1344]], WATER, 0);
  waves(p, 480, 840, 960, 8, 80, FOAM, 8, t * 0.5);
  const s = clamp01((u - 0.35) * 1.8), x = 260 + 360 * s * s, y = 860 + 180 * s * s;
  const g = p.g; g.save(); g.translate(x, y); g.rotate(0.5 * (1 - s) * 0 + 0.05);
  // the hull seen end-on: a fat rounded block, funnel tops
  p.poly([[-120, -170], [120, -170], [130, -40], [90, 30], [-90, 30], [-130, -40]], HULL, 9);
  p.poly([[-126, -50], [126, -50], [90, 26], [-90, 26]], "#c8382e", 0);
  for (const fx of [-40, 40]) p.poly([[fx - 18, -170], [fx + 18, -170], [fx + 18, -290], [fx - 18, -290]], "#2e2f38", 6);
  g.restore();
  if (u > 0.15) arrow(p, 280, 650, 280 + 360 * clamp01((u - 0.15) * 3), 650 + 160 * clamp01((u - 0.15) * 3), 60, ORANGE, 7);
  if (u < 0.35) { cross(p, 450, 380, 0.7 * clamp01(u * 6)); }
};
/** line 14: two rough surfaces: at rest the bumps lock together (red lock marks); moving, the top block skims over */
export const fxGripCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  const teeth = (y: number, up: boolean, dx: number, _col: string) => {
    const pts: P2[] = [];
    for (let x = 80; x <= 820; x += 40) { pts.push([x + dx, y]); pts.push([x + 20 + dx, y + (up ? -26 : 26)]); }
    return pts;
  };
  // top panel: at rest, locked
  p.poly([[80, 580], [820, 580], [820, 640], [80, 640]], "#9a7050", 8);
  p.line(teeth(580, true, 0, ""), INK, 6);
  p.poly([[180, 300], [720, 300], [720, 560], [180, 560]], HULL, 9);
  p.line(teeth(566, false, 0, ""), INK, 6);
  if (u > 0.2) for (const x of [280, 450, 620]) p.ell(x, 575, 22, 22, RED, 5);
  // bottom panel: moving, lifted a little, gliding
  const g = p.g, mv = clamp01((u - 0.5) * 3), dx = 200 * ((t * 0.8) % 1) * mv;
  p.poly([[80, 1130], [820, 1130], [820, 1170], [80, 1170]], "#9a7050", 8);
  p.line(teeth(1130, true, 0, ""), INK, 6);
  if (u > 0.5) {
    g.save(); g.translate(dx - 100, -18);
    p.poly([[180, 850], [720, 850], [720, 1100], [180, 1100]], HULL, 9);
    p.line(teeth(1106, false, 0, "").filter(([x]) => x > 180 && x < 720), INK, 6);
    g.restore();
    for (const y of [900, 980, 1060]) p.line([[90, y], [160, y]], "#9aa6b4", 8);
  }
};
/** lines 15-16: a fridge on a kitchen floor: a big push arrow that barely moves it, then a small arrow and it glides */
export const fxFridgeCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf2f4");
  // the kitchen: a chequer floor, a counter, a window
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) p.poly([[60 + i * 87, 1000 + j * 85], [147 + i * 87, 1000 + j * 85], [147 + i * 87, 1085 + j * 85], [60 + i * 87, 1085 + j * 85]], (i + j) % 2 ? "#e8e0cc" : "#bcd0d8", 0);
  p.poly([[60, 700], [300, 700], [300, 1000], [60, 1000]], "#c99860", 7);
  p.poly([[560, 240], [800, 240], [800, 460], [560, 460]], "#bfe3f5", 8);
  // the fridge: stuck for the first push, then gliding
  const s = u < 0.45 ? 8 * Math.sin(u * 60) * clamp01(u * 4) * (u > 0.3 ? 1 : 0.4) : 340 * clamp01((u - 0.45) * 1.8);
  const x = 330 + s;
  p.poly([[x, 420], [x + 220, 420], [x + 220, 1000], [x, 1000]], "#f4f6f8", 9);
  p.line([[x, 640], [x + 220, 640]], INK, 6, false);
  p.poly([[x + 180, 480], [x + 196, 480], [x + 196, 590], [x + 180, 590]], "#9aa6b4", 4);
  p.poly([[x + 180, 680], [x + 196, 680], [x + 196, 820], [x + 180, 820]], "#9aa6b4", 4);
  // the push: a fat arrow at first, then a thin one
  const big = u < 0.45, w = big ? 90 * clamp01(u * 5) : 26;
  if (u > 0.05) arrow(p, x - 300, 720, x - 10, 720, w, big ? RED : ORANGE, big ? 8 : 5);
  if (!big) for (const yy of [880, 940]) p.line([[x - 140 - 40 * ((t * 3) % 1), yy], [x - 40, yy]], "#9aa6b4", 9);
  if (big && u > 0.25) for (let k = 0; k < 3; k++) p.ell(x - 20 - 30 * k, 980, 14, 14, "#e8b04a", 4);
};
/** line 20: the Atlantic: two coasts, the little ship crossing, a dashed cable drawn behind it */
export const fxMapCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], WATER, 0);
  p.poly([[56, 300], [260, 330], [300, 520], [240, 760], [280, 980], [180, 1200], [56, 1260]], GRASS, 8);
  p.poly([[844, 200], [660, 240], [620, 460], [700, 640], [640, 880], [700, 1100], [844, 1180]], GRASS, 8);
  const x0 = 290, y0 = 620, x1 = 640, y1 = 560, k = clamp01(u * 1.15), n = 22;
  for (let i = 0; i < n * k; i += 2) {
    const a = i / n, b = Math.min(k, (i + 1) / n);
    p.line([[x0 + (x1 - x0) * a, y0 + (y1 - y0) * a + 40 * Math.sin(Math.PI * a)], [x0 + (x1 - x0) * b, y0 + (y1 - y0) * b + 40 * Math.sin(Math.PI * b)]], "#fff3b0", 12, false);
  }
  const sx = x0 + (x1 - x0) * k, sy = y0 + (y1 - y0) * k + 40 * Math.sin(Math.PI * k) - 30;
  shipSide(p, sx, sy, 160);
  waves(p, 360, 560, 1000, 8, 70, FOAM, 8, t * 0.4);
};
