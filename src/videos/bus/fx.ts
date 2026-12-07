// Effect drawings for "Albert Didn't Brake" (flat ink cards, no words or numerals): the bell's ring lines, a "!" bubble,
// sweat, dizzy stars, thought bubbles (a crossed-out bridge, a deck chair in the sun), a medal, and the explainer cards
// (a moving bus keeps moving; a bike off a kerb does not drop straight down; forward and down make an arc; faster
// means further).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BRASS = "#e8b04a", BLUE = "#3f6fb5", BUSRED = "#c8262e", CREAM = "#efe3c2", GLASS = "#bcd6e4", GREEN = "#4a8a4a";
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
/** dashed polyline */
const dashes = (p: Pen, pts: P2[], w: number, col: string, on = 26, gap = 18) => {
  let acc = 0, draw = true, cur: P2[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    let t = 0;
    while (t < L) {
      const left = (draw ? on : gap) - acc, step = Math.min(left, L - t);
      t += step; acc += step;
      const q: P2 = [x0 + ((x1 - x0) * t) / L, y0 + ((y1 - y0) * t) / L];
      if (draw) cur.push(q);
      if (acc >= (draw ? on : gap) - 1e-6) { if (draw && cur.length > 1) p.line(cur, col, w); draw = !draw; acc = 0; cur = [q]; }
    }
  }
  if (draw && cur.length > 1) p.line(cur, col, w);
};
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** a little side-view double-decker (about 300 x 200 at k = 1, origin = its bottom middle), facing right */
export const busIcon = (p: Pen, x: number, y: number, k: number, tilt = 0) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(tilt); g.scale(k, k);
  p.poly([[-150, -10], [150, -10], [150, -200], [-140, -200], [-150, -190]], BUSRED, 8);
  p.poly([[-150, -102], [150, -102], [150, -114], [-150, -114]], CREAM, 0);
  for (let i = 0; i < 5; i++) { p.poly([[-130 + i * 54, -180], [-86 + i * 54, -180], [-86 + i * 54, -128], [-130 + i * 54, -128]], GLASS, 5); p.poly([[-130 + i * 54, -88], [-86 + i * 54, -88], [-86 + i * 54, -40], [-130 + i * 54, -40]], GLASS, 5); }
  for (const wx of [-90, 95]) { p.ell(wx, -8, 30, 30, "#2a2a30", 7); p.ell(wx, -8, 12, 12, "#c9ced6", 0); }
  g.restore();
};

// ---------------- small world fx ----------------
/** the bell ringing: curved ring lines either side (400 x 300), ph animates them outward */
export const fxRing = (p: Pen, ph: number) => {
  for (let k = 0; k < 3; k++) {
    const r = 40 + 40 * k + 30 * ph, a = 0.95 * (1 - (k + ph) / 3.2);
    for (const s of [-1, 1]) p.arc(200, 150, r, r, s < 0 ? 140 : -40, s < 0 ? 220 : 40, 8, `rgba(255,243,176,${Math.max(0, a)})`);
  }
};
/** a "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});
/** sweat drop (200 x 200) */
export const fxSweat = (p: Pen) => { p.poly([[100, 30], [130, 110], [100, 140], [70, 110]], "#bfe3f5", 6); };
/** dizzy stars circling (400 x 200), ph 0..1 */
export const fxStars = (p: Pen, ph: number) => {
  for (let k = 0; k < 3; k++) { const a = ph * TAU + (k * TAU) / 3; sparkle(p, 200 + 140 * Math.cos(a), 100 + 50 * Math.sin(a), 30, "#ffd34a"); }
};
/** a speed streak behind something fast (600 x 200) */
export const fxSpeed = (p: Pen) => { for (let k = 0; k < 4; k++) p.line([[40 + 40 * (k % 2), 40 + 40 * k], [560, 40 + 40 * k]], "rgba(255,255,255,0.85)", 10); };
/** a round gold medal on a red ribbon (300 x 400), popping in */
export const fxMedal = (p: Pen, pop: number) => popIn(p, pop, 150, 260, () => {
  p.poly([[90, 20], [140, 20], [170, 200], [120, 200]], RED, 7); p.poly([[210, 20], [160, 20], [130, 200], [180, 200]], BLUE, 7);
  p.ell(150, 270, 100, 100, BRASS, 9); p.ell(150, 270, 66, 66, null, 5);
  sparkle(p, 150, 270, 40, "#fff3b0"); sparkle(p, 250, 170, 22);
});
/** a thought bubble (500 x 420) popping in: "bridge" (the two towers with a red cross over them) or "sun" (a deck
 *  chair under a sun) */
export const fxBubble = (p: Pen, pop: number, kind: string) => popIn(p, pop, 250, 380, () => {
  p.ell(110, 380, 18, 16, "#ffffff", 6); p.ell(150, 340, 26, 22, "#ffffff", 6);
  p.ell(260, 180, 220, 150, "#ffffff", 9);
  if (kind === "bridge") {
    for (const x of [175, 345]) { p.poly([[x - 32, 270], [x + 32, 270], [x + 32, 130], [x, 95], [x - 32, 130]], "#d8cfbc", 6); p.poly([[x - 12, 270], [x + 12, 270], [x + 12, 230], [x, 215], [x - 12, 230]], "#3a4458", 0); }
    p.poly([[205, 140], [315, 140], [315, 152], [205, 152]], "#7f9fb8", 5);
    p.poly([[205, 225], [262, 225], [262, 235], [205, 235]], "#7f9fb8", 5);
    p.poly([[258, 225], [315, 196], [318, 206], [262, 236]], "#7f9fb8", 5);
    p.line([[140, 90], [380, 280]], RED, 22); p.line([[380, 90], [140, 280]], RED, 22);
  } else {
    p.ell(360, 110, 40, 40, "#ffd34a", 7);
    for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8; p.line([[360 + Math.cos(a) * 52, 110 + Math.sin(a) * 52], [360 + Math.cos(a) * 68, 110 + Math.sin(a) * 68]], "#f2b630", 7); }
    p.poly([[150, 260], [300, 260], [230, 150], [200, 150]], "#3f8ac8", 7);
    p.line([[160, 280], [240, 150]], "#8a5a3a", 9); p.line([[290, 280], [210, 150]], "#8a5a3a", 9);
  }
});

// ---------------- the explainer cards (900 x 1400) ----------------
/** "if you're moving in a bus, you keep moving": a bus rolling right with speed lines, a passenger inside sliding
 *  forward when it stops, the arrow of motion. u: 0..1 */
export const fxMoveCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[60, 900], [840, 900], [840, 1340], [60, 1340]], "#9a9aa4", 0);
  for (let x = ((t * 400) % 160) - 160; x < 900; x += 160) p.poly([[x, 1000], [x + 80, 1000], [x + 80, 1016], [x, 1016]], "#f4f1e6", 0);
  const bx = 250 + 350 * clamp01(u);
  for (let k = 0; k < 3; k++) p.line([[bx - 330 - 40 * k, 760 + 50 * k], [bx - 190, 760 + 50 * k]], "rgba(63,111,181,0.7)", 12);
  busIcon(p, bx, 910, 1.15);
  arrow(p, 160, 420, 740, 420, 50, BLUE, 7);
  // the passenger inside the bus keeps going too: a little figure leaning forward with its own arrow
  const px = bx + 20;
  p.ell(px, 700, 22, 22, "#ffe2c2", 5);
  arrow(p, px + 20, 640, px + 140, 640, 20, RED, 5);
};
/** "ride a bike off a kerb, you don't drop straight down": a kerb step, the rider leaving it, the real path curving
 *  forward and down, a crossed-out straight-down path. u: 0..1 the ride */
export const fxKerbCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  // pavement (high, left) and road (low)
  p.poly([[60, 760], [380, 760], [380, 1340], [60, 1340]], "#c9c2b0", 8);
  p.poly([[380, 1000], [840, 1000], [840, 1340], [380, 1340]], "#8a8a94", 8);
  // the true path: forward and down (parabola from the kerb edge)
  const path: P2[] = [];
  for (let i = 0; i <= 24; i++) { const s = i / 24; path.push([380 + 360 * s, 700 + 240 * s * s]); }
  dashes(p, path, 9, BLUE);
  // the wrong path: straight down from the kerb, crossed out
  dashes(p, [[390, 700], [390, 960]], 9, "#9aa0aa");
  p.line([[340, 790], [440, 890]], RED, 16); p.line([[440, 790], [340, 890]], RED, 16);
  // the rider: a bike (two wheels, a frame) and a body, moving along the path
  const s = clamp01(u * 1.2), x = s < 0.3 ? 120 + (380 - 120) * (s / 0.3) : 380 + 360 * ((s - 0.3) / 0.7), y = s < 0.3 ? 700 : 700 + 240 * ((s - 0.3) / 0.7) ** 2;
  const g = p.g; g.save(); g.translate(x, y); g.rotate(s < 0.3 ? 0 : 0.35 * ((s - 0.3) / 0.7));
  for (const wx of [-55, 55]) { p.ell(wx, 30, 36, 36, null, 8); p.ell(wx, 30, 6, 6, INK, 0); }
  p.line([[-55, 30], [0, -10], [55, 30], [-10, 30], [-55, 30]], GREEN, 9);
  p.line([[0, -10], [-20, -90]], "#f08a2c", 26);
  p.ell(-24, -130, 30, 30, "#ffe2c2", 6);
  p.line([[-20, -80], [45, -30]], INK, 9);
  g.restore();
  void t;
};
/** "you keep going forward while gravity pulls you down": a ball with a forward arrow and a down arrow, and the arc
 *  they make together, landing further along. u: 0..1 */
export const fxArcCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const k = clamp01(u * 1.25), x0 = 140, y0 = 420;
  // forward arrow, gravity arrow
  arrow(p, x0, y0 - 140, x0 + 360, y0 - 140, 40, BLUE, 7);
  arrow(p, 790, 300, 790, 600, 40, RED, 7);
  // the arc traced so far
  const pts: P2[] = [];
  for (let i = 0; i <= 30 * k; i++) { const s = i / 30; pts.push([x0 + 600 * s, y0 + 700 * s * s]); }
  if (pts.length > 1) p.line(pts, "#f2b630", 14);
  const s = k, bx = x0 + 600 * s, by = y0 + 700 * s * s;
  p.ell(bx, by, 46, 46, BUSRED, 8);
  p.ell(bx - 14, by - 14, 12, 12, "rgba(255,255,255,0.7)", 0);
  // the ground and the landing mark
  p.poly([[60, 1180], [840, 1180], [840, 1340], [60, 1340]], "#a8bc84", 8);
  if (k >= 0.99) { p.line([[690, 1150], [790, 1210]], RED, 12); p.line([[790, 1150], [690, 1210]], RED, 12); sparkle(p, 740, 1110, 40 + 6 * Math.sin(t * 8)); }
};
/** "the faster you go, the further you fly": two buses leave the same ledge over a gap, the slow one drops short into
 *  the gap, the fast one reaches the far side. u: 0..1 */
export const fxFastCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  // two ledges with water between them
  p.poly([[60, 760], [330, 760], [330, 1340], [60, 1340]], "#9a9aa4", 8);
  p.poly([[600, 900], [840, 900], [840, 1340], [600, 1340]], "#9a9aa4", 8);
  p.poly([[330, 1180], [600, 1180], [600, 1340], [330, 1340]], "#5f9fc8", 0);
  for (let i = 0; i < 4; i++) p.arc(380 + 60 * i, 1210, 22, 10, 200, 340, 5, "#e8f4fa");
  const k = clamp01(u * 1.2);
  // slow: short arc into the water
  const slow: P2[] = [], fast: P2[] = [];
  for (let i = 0; i <= 20; i++) { const s = i / 20; slow.push([330 + 120 * s, 740 + 420 * s * s]); fast.push([330 + 330 * s, 740 + 150 * s * s]); }
  dashes(p, slow, 8, "#9aa0aa"); dashes(p, fast, 10, "#f2b630");
  const ss = Math.min(1, k * 1.1), fs = k;
  busIcon(p, 330 + 120 * ss, 740 + 420 * ss * ss, 0.45, 0.6 * ss);
  if (ss >= 1) { p.ell(450, 1180, 60 + 10 * Math.sin(t * 6), 24, "rgba(255,255,255,0.85)", 0); }
  busIcon(p, 330 + 330 * fs, 740 + 150 * fs * fs, 0.55, 0.15 * fs);
  arrow(p, 130, 520, 330, 520, 24, "#9aa0aa", 5);
  arrow(p, 130, 400, 560, 400, 40, BLUE, 7);
  if (fs >= 1) sparkle(p, 700, 820, 44);
};
void RED; void BRASS; void INK;
