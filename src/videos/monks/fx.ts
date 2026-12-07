// Effect drawings for "Two Hundred Monks Jumped at Once" (flat ink cards, no words or numerals): an electric zap, a
// frizzled shock of hair with smoke, a Leyden jar to hold, a thought bubble with a crown struck out, a coil of wire, and
// the explainer cards (the jar as a bucket for electricity, the glass keeping it in; a wire from inside to outside and it
// all rushes out; a full garden hose: open the tap and water leaves the far end at once; the jar's descendants, little
// capacitors, inside a phone, a camera and a laptop).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", WATER = "#3f8fd6", GLASS = "#cfeef6", ZAP = "#fff07a", ORANGE = "#f08a2c", BLUE = "#3f6fb5";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const hsh = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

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
/** a jagged bolt from a to b (k kinks), yellow with an ink edge */
const bolt = (p: Pen, a: P2, b: P2, w: number, seed: number, k = 5) => {
  const pts: P2[] = [a];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (let i = 1; i < k; i++) { const u = i / k, o = (hsh(i, seed) - 0.5) * 0.35 * L; pts.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o]); }
  pts.push(b);
  p.line(pts, INK, w + 10, false); p.line(pts, ZAP, w, false);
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
/** the zap (500 x 500): a white-hot core and jagged bolts out to the edge, u = age 0..1 (shrinks and fades) */
export const fxZap = (p: Pen, u: number, seed: number) => {
  const k = 1 - u, n = 7;
  p.ell(250, 250, 70 * k + 10, 70 * k + 10, "#ffffff", 0);
  p.ell(250, 250, 110 * k + 14, 110 * k + 14, "rgba(255,240,120,0.45)", 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + seed * 0.7 + 0.4 * hsh(i, seed), r1 = 120 + 110 * k * (0.7 + 0.3 * hsh(i, seed + 3));
    bolt(p, [250 + 30 * Math.cos(a), 250 + 30 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)], 16 * k + 4, seed * 10 + i, 4);
  }
};
/** frizzled hair after a shock (400 x 300): spikes standing up round the top of the head, smoke wisps rising (t 0..1) */
export const fxFrizz = (p: Pen, col: string, t: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI + (i / 18) * Math.PI, r = i % 2 ? 110 : 165 + 15 * Math.sin(i * 2.1);
    pts.push([200 + r * Math.cos(a) * 1.1, 250 + r * Math.sin(a) * 0.9]);
  }
  p.poly(pts, col, 9);
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1, x = 150 + 50 * i + 20 * Math.sin(u * 6 + i), y = 120 - 110 * u;
    p.ell(x, y, 10 + 22 * u, 8 + 16 * u, `rgba(200,198,205,${0.45 * (1 - u) * u * 4})`, 0);
  }
};
/** a Leyden jar held in the hand (300 x 420): glass, water, cork, rod and ball; glow 0..1 lights the ball */
export const fxJar = (p: Pen, glow: number) => {
  if (glow > 0.02) p.ell(150, 60, 50 + 40 * glow, 50 + 40 * glow, `rgba(255,240,120,${0.5 * glow})`, 0);
  p.poly([[60, 170], [240, 170], [240, 400], [60, 400]], GLASS, 9);
  p.poly([[66, 260], [234, 260], [234, 394], [66, 394]], WATER, 0);
  p.line([[86, 190], [86, 380]], "rgba(255,255,255,0.8)", 12, false);
  p.poly([[90, 140], [210, 140], [200, 176], [100, 176]], "#b07a4a", 8);
  p.line([[150, 140], [150, 70]], "#e0aa48", 14);
  p.line([[156, 176], [168, 300]], "#c9983a", 5, false);
  p.ell(150, 60, 28, 28, glow > 0.5 ? "#fff07a" : "#e0aa48", 8);
};
/** a thought bubble: a crown, struck through with a red cross (400 x 400) */
export const fxNoCrown = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  for (const [x, y, r] of [[200, 170, 140], [100, 200, 70], [300, 200, 70], [150, 90, 60], [250, 90, 60]] as const) p.ell(x, y, r, r * 0.8, "#ffffff", 9);
  p.ell(200, 170, 135, 108, "#ffffff", 0);
  p.ell(70, 330, 22, 18, "#ffffff", 7); p.ell(40, 375, 13, 11, "#ffffff", 6);
  p.poly([[120, 230], [110, 120], [160, 170], [200, 100], [240, 170], [290, 120], [280, 230]], "#e8c45a", 8);
  for (const x of [110, 200, 290]) p.ell(x, x === 200 ? 100 : 120, 12, 12, RED, 5);
  p.line([[90, 100], [310, 250]], RED, 26); p.line([[310, 100], [90, 250]], RED, 26);
});
/** a coil of wire over the shoulder (300 x 300) */
export const fxCoil = (p: Pen) => {
  for (let i = 0; i < 5; i++) p.ell(150 + i * 4, 150 + i * 3, 100 - i * 3, 70 - i * 2, null, 7);
  p.line([[240, 180], [290, 270]], "#5a5e6a", 8);
};

// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
/** the jar in section (shared by cards 14-15): glass wall, water inside; `inn` warm sparks inside (0..1 of them), `outn`
 *  cool sparks on the outside of the glass, t jiggles them */
const jarSection = (p: Pen, cx: number, cy: number, inn: number, outn: number, t: number, wallGlow = 0) => {
  const W2 = 210, H2 = 330;
  if (wallGlow > 0.02) p.poly([[cx - W2 - 30, cy - H2 + 40], [cx + W2 + 30, cy - H2 + 40], [cx + W2 + 30, cy + H2 + 30], [cx - W2 - 30, cy + H2 + 30]], `rgba(140,220,255,${0.35 * wallGlow})`, 0);
  p.poly([[cx - W2, cy - H2 + 60], [cx + W2, cy - H2 + 60], [cx + W2, cy + H2], [cx - W2, cy + H2]], GLASS, 12);
  p.poly([[cx - W2 + 34, cy - H2 + 140], [cx + W2 - 34, cy - H2 + 140], [cx + W2 - 34, cy + H2 - 30], [cx - W2 + 34, cy + H2 - 30]], WATER, 6);
  p.poly([[cx - 90, cy - H2 + 10], [cx + 90, cy - H2 + 10], [cx + 80, cy - H2 + 66], [cx - 80, cy - H2 + 66]], "#b07a4a", 8);
  p.line([[cx, cy - H2 + 10], [cx, cy - H2 - 140]], "#e0aa48", 18);
  p.ell(cx, cy - H2 - 160, 40, 40, "#e0aa48", 9);
  const N = 22;
  for (let i = 0; i < Math.round(N * inn); i++) {
    const x = cx - W2 + 70 + (W2 * 2 - 140) * hsh(i, 1) + 12 * Math.sin(t * 6 + i), y = cy - H2 + 180 + (H2 * 2 - 260) * hsh(i, 2) + 12 * Math.cos(t * 5 + i);
    sparkle(p, x, y, 26, ORANGE);
  }
  for (let i = 0; i < Math.round(N * outn); i++) {
    const side = i % 2 ? 1 : -1, x = cx + side * (W2 + 40 + 10 * Math.sin(t * 5 + i)), y = cy - H2 + 140 + (H2 * 2 - 180) * hsh(i, 5);
    p.ell(x, y, 16, 16, BLUE, 5);
  }
};
/** line 14: a bucket for electricity: the jar fills with warm sparks (fill 0..1); at block, sparks bump against the
 *  glass and bounce back (little arrows turning round) */
export const fxBucketCard = (p: Pen, fill: number, block: number, t: number) => {
  card(p, "#f4ead2");
  // a little bucket beside the jar, filling with the same sparks
  const bx = 190, by = 1180;
  p.poly([[bx - 90, by - 120], [bx + 90, by - 120], [bx + 70, by + 60], [bx - 70, by + 60]], "#9aa6b4", 9);
  p.arc(bx, by - 120, 90, 60, 180, 360, 8, INK);
  for (let i = 0; i < Math.round(8 * fill); i++) sparkle(p, bx - 50 + 100 * hsh(i, 9), by - 70 + 110 * hsh(i, 8), 18, ORANGE);
  jarSection(p, 520, 640, fill, fill * 0.9, t, block);
  if (block > 0.02) for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1, y = 520 + i * 110, k = clamp01(block * 4 - i);
    if (k <= 0) continue;
    const x0 = 520 + side * 120, x1 = 520 + side * 190;
    arrow(p, x0, y, x0 + (x1 - x0) * k, y, 26, ORANGE, 5);
    if (k > 0.8) arrow(p, x1 - side * 10, y + 34, x0, y + 34, 22, "#f4b46a", 4);
  }
};
/** line 15: a wire from the rod round to the outside of the glass (wire 0..1 drawn); at rush the sparks stream out along
 *  it (the jar empties) with a bolt where it touches */
export const fxConnectCard = (p: Pen, wire: number, rush: number, t: number) => {
  card(p, "#e6eef4");
  const cx = 420, cy = 700;
  jarSection(p, cx, cy, 1 - rush, 1 - rush, t);
  const pts: P2[] = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([cx + 340 * Math.sin(u * Math.PI * 0.95), cy - 490 + 820 * u - 160 * Math.sin(u * Math.PI)]); }
  const n = Math.round(30 * wire);
  if (n > 1) { p.line(pts.slice(0, n + 1), "#5a5e6a", 16); }
  if (rush > 0.02 && rush < 1) for (let i = 0; i < 6; i++) {
    const u = (rush * 1.6 + i / 6) % 1, k = Math.round(u * 30), [x, y] = pts[Math.min(30, k)];
    sparkle(p, x, y, 30, ORANGE);
  }
  if (rush > 0.05 && rush < 0.9) bolt(p, pts[29], [cx + 230, cy + 280], 14, Math.floor(t * 12), 5);
};
/** line 16: a garden hose, already full, from a tap on the left wall to a nozzle on the right; tap 0..1 turns the handle
 *  and the push enters; water leaves the far end at once (gush 0..1) */
export const fxHoseCard = (p: Pen, tap: number, gush: number, t: number) => {
  card(p, "#e8f2e4");
  p.poly([[60, 1080], [840, 1080], [840, 1340], [60, 1340]], "#a8c87a", 0);
  // the wall and the tap
  p.poly([[60, 300], [220, 300], [220, 1080], [60, 1080]], "#d8b89a", 9);
  p.poly([[200, 520], [300, 520], [300, 580], [200, 580]], "#9aa6b4", 8);
  p.ell(250, 500, 40, 18, "#d6323a", 7, 0, 360, tap * 90);
  // the hose: a long loop across the lawn, full of water (the light blue line inside it)
  const pts: P2[] = [[300, 550], [380, 560], [440, 700], [380, 880], [300, 1000], [420, 1120], [620, 1120], [720, 980], [640, 820], [700, 700], [790, 690]];
  p.line(pts, "#3f9a4a", 46); p.line(pts, "#8ad0f0", 12, false);
  p.poly([[790, 670], [830, 676], [830, 704], [790, 710]], "#9aa6b4", 7);
  // the push going in at the tap
  if (tap > 0.05) arrow(p, 300, 470, 380, 470, 30, WATER, 6);
  // water from the far end, at once
  if (gush > 0.02) for (let i = 0; i < 9; i++) {
    const u = (t * 1.5 + i / 9) % 1, x = 830 + 160 * u * gush, y = 690 - 80 * u + 260 * u * u;
    p.ell(x, y, 16 * gush + 4, 12 * gush + 3, WATER, 4);
  }
};
/** line 19: the jar's descendants: a big jar at the top, and below a phone, a camera with its flash and a laptop, each
 *  with little capacitors (tiny jar shapes) popping in, n 0..1 */
export const fxGadgetCard = (p: Pen, n: number, t: number) => {
  card(p, "#efe6f4");
  const g = clamp01(n * 1.2);
  // the ancestor jar
  p.poly([[390, 200], [510, 200], [510, 360], [390, 360]], GLASS, 9);
  p.poly([[396, 260], [504, 260], [504, 354], [396, 354]], WATER, 0);
  p.poly([[410, 176], [490, 176], [484, 204], [416, 204]], "#b07a4a", 7);
  p.line([[450, 176], [450, 120]], "#e0aa48", 12); p.ell(450, 110, 20, 20, "#e0aa48", 7);
  for (const tx of [210, 450, 690]) arrow(p, 450 + (tx - 450) * 0.15, 400, tx, 560, 22, "#c9a0d8", 5);
  // the gadgets
  const cap = (x: number, y: number, s: number, k: number) => {
    if (k <= 0.02) return;
    popIn(p, k, x, y, () => { p.poly([[x - 16 * s, y - 24 * s], [x + 16 * s, y - 24 * s], [x + 16 * s, y + 24 * s], [x - 16 * s, y + 24 * s]], "#3a6ac8", 5); p.ell(x, y - 24 * s, 16 * s, 7 * s, "#9ab8f0", 4); });
  };
  // phone
  p.poly([[130, 600], [290, 600], [290, 900], [130, 900]], "#2b2730", 9); p.poly([[148, 630], [272, 630], [272, 860], [148, 860]], "#7fa8dc", 0);
  cap(180, 760, 1, clamp01(g * 3)); cap(240, 790, 1, clamp01(g * 3 - 0.6));
  // camera with a flash burst
  p.poly([[360, 680], [560, 680], [560, 840], [360, 840]], "#4a4e5a", 9); p.ell(460, 760, 52, 52, "#2b2730", 8); p.ell(460, 760, 30, 30, "#7fa8dc", 5);
  p.poly([[500, 650], [550, 650], [550, 684], [500, 684]], "#d8dde4", 6);
  if (g > 0.5) { const fl = 0.5 + 0.5 * Math.sin(t * 9); sparkle(p, 525, 630, 40 + 20 * fl, ZAP); }
  cap(400, 810, 0.8, clamp01(g * 3 - 1));
  // laptop
  p.poly([[610, 640], [800, 640], [800, 790], [610, 790]], "#4a4e5a", 9); p.poly([[624, 654], [786, 654], [786, 776], [624, 776]], "#a8d8b8", 0);
  p.poly([[590, 790], [820, 790], [840, 830], [570, 830]], "#6a6e7a", 8);
  cap(660, 720, 0.9, clamp01(g * 3 - 1.4)); cap(740, 720, 0.9, clamp01(g * 3 - 1.8));
  // a row of many more capacitors along the bottom at "every gadget"
  for (let i = 0; i < 9; i++) cap(130 + i * 80, 1100, 1.2, clamp01(n * 9 - 4.5 - i * 0.4));
};
