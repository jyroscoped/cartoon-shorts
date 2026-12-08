// Effect drawings for "The Pendulum That Never Turned" (flat ink cards, no words or numerals): thought bubbles (a
// pendulum, the Earth), a red cross, a clockwise arrow, an invitation card, dizzy swirls, a crack burst, and the
// explainer cards (a swinging ball keeps its swing while the turntable under it turns; a boy on an office chair from
// above, the yo-yo's swing staying put while the chair goes round; the Pantheon on a chair, then the chair is Paris on
// the turning Earth; the sand ring's line sweeping all the way round while the sun and moon go over).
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
/** a little Earth: blue disc, green blobs drifting with t, an axis */
const earthIcon = (p: Pen, x: number, y: number, k: number, t: number) => {
  p.ell(x, y, 110 * k, 110 * k, "#3f86c8", 8);
  const g = p.g; g.save(); g.beginPath(); g.arc(x, y, 104 * k, 0, TAU); g.clip();
  for (const [dx, dy, r] of [[-40, -30, 40], [30, 20, 34], [70, -50, 24], [-60, 50, 26]] as const) { const xx = x + ((dx + 220 * k * t + 330) % 330 - 165) * k; p.ell(xx, y + dy * k, r * k, r * k * 0.7, "#5aa04a", 0); }
  g.restore();
  p.ell(x, y, 110 * k, 110 * k, null, 8);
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
  else if (kind === "pend") { p.line([[260, 60], [300 + 40 * Math.sin(t * TAU), 230]], INK, 8); p.ell(300 + 40 * Math.sin(t * TAU), 250, 34, 34, BRASS, 7); p.line([[200, 300], [400, 300]], "#c9a46a", 10); }
  else if (kind === "earth") earthIcon(p, 260, 185, 0.9, t);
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

// ---------------- pendulum world fx ----------------
/** a clockwise curved arrow (400 x 400), popping in */
export const fxTurn = (p: Pen, pop: number, col = ORANGE) => popIn(p, pop, 200, 200, () => {
  const pts: P2[] = [];
  for (let i = 0; i <= 20; i++) { const a = -2.4 + i * 0.12; pts.push([200 + 140 * Math.cos(a), 200 + 140 * Math.sin(a)]); }
  p.line(pts, INK, 40); p.line(pts, col, 28);
  const e = pts[pts.length - 1], d = pts[pts.length - 3];
  arrow(p, d[0], d[1], e[0] + (e[0] - d[0]) * 1.6, e[1] + (e[1] - d[1]) * 1.6, 30, col, 7);
});
/** an invitation card (400 x 300) with a little Earth and a curved arrow round it, popping in, a wax seal */
export const fxInvite = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 150, () => {
  p.poly([[20, 30], [380, 22], [384, 280], [16, 286]], PAPER, 9);
  p.poly([[40, 50], [360, 46], [362, 262], [38, 266]], null, 3);
  earthIcon(p, 170, 155, 0.75, t);
  const pts: P2[] = []; for (let i = 0; i <= 14; i++) { const a = -2.6 + i * 0.16; pts.push([170 + 108 * Math.cos(a), 155 + 108 * Math.sin(a)]); }
  p.line(pts, ORANGE, 12);
  p.ell(310, 220, 34, 34, RED, 6); p.ell(310, 220, 18, 18, null, 3);
});
/** dizzy stars circling (300 x 200), t turns them */
export const fxDizzy = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) { const a = t * 5 + (k * TAU) / 3; sparkle(p, 150 + 110 * Math.cos(a), 100 + 40 * Math.sin(a), 30, "#fff3b0"); }
};
/** a hand with a red cross over it (400 x 400): "nobody touched it" */
export const fxNoHand = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[140, 330], [140, 180], [160, 170], [175, 185], [175, 110], [195, 100], [212, 112], [212, 95], [232, 88], [250, 100], [250, 115], [268, 110], [285, 122], [285, 250], [260, 330]], "#f5c9a0", 8);
  cross(p, 210, 210, 0.85);
});
/** a crack burst (400 x 400): jagged lines out from the middle and chips flying, u = age */
export const fxCrash = (p: Pen, u: number) => {
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + 0.3, r0 = 30, r1 = 60 + 140 * Math.min(1, u * 3);
    p.line([[200 + r0 * Math.cos(a), 200 + r0 * Math.sin(a)], [200 + (r0 + r1) * 0.5 * Math.cos(a + 0.12), 200 + (r0 + r1) * 0.5 * Math.sin(a + 0.12)], [200 + r1 * Math.cos(a), 200 + r1 * Math.sin(a)]], "#fff3b0", 12);
    const c = 80 + 220 * u; p.poly([[200 + c * Math.cos(a + 0.2), 200 + c * Math.sin(a + 0.2) + 160 * u * u], [212 + c * Math.cos(a + 0.2), 196 + c * Math.sin(a + 0.2) + 160 * u * u], [206 + c * Math.cos(a + 0.2), 214 + c * Math.sin(a + 0.2) + 160 * u * u]], "#e8e2d8", 4);
  }
};

// ---------------- the explainer cards (900 x 1400) ----------------
/** a turntable seen from above at (cx, cy) radius r turned by angle a, with a marker so the turn reads */
const turntable = (p: Pen, cx: number, cy: number, r: number, a: number, col = "#c9a46a") => {
  p.ell(cx, cy, r, r, col, 10);
  p.ell(cx, cy, r * 0.12, r * 0.12, "#8a6a3e", 5);
  for (let k = 0; k < 4; k++) { const b = a + (k * TAU) / 4; p.line([[cx + r * 0.2 * Math.cos(b), cy + r * 0.2 * Math.sin(b)], [cx + r * 0.9 * Math.cos(b), cy + r * 0.9 * Math.sin(b)]], "#a8844e", 8, false); }
  p.ell(cx + r * 0.75 * Math.cos(a), cy + r * 0.75 * Math.sin(a), 30, 30, RED, 6);
};
/** line 13: a ball swinging over a turning table (seen from above): its swing stays one line */
export const fxKeepCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const cx = 450, cy = 760, r = 330, a = 0.9 * u;
  turntable(p, cx, cy, r, a);
  p.line([[cx - 300, cy - 120], [cx + 300, cy + 120]], "rgba(43,39,48,0.35)", 10, false);
  const s = Math.sin(t * TAU * 0.7), bx = cx + 280 * s * Math.cos(0.38), by = cy + 280 * s * Math.sin(0.38);
  p.ell(bx + 14, by + 18, 54, 44, "rgba(43,39,48,0.25)", 0);
  p.ell(bx, by, 56, 56, BRASS, 8);
  if (u > 0.3) { const k = clamp01((u - 0.3) * 3); arrow(p, cx - 150, 280, cx + 150 * (2 * k - 1), 280, 40 * k, ORANGE, 6); }
};
/** line 15: a boy on an office chair from above, turning; the yo-yo's swing line stays put */
export const fxChairCard = (p: Pen, u: number, t: number) => {
  card(p, "#f3efe6");
  const cx = 450, cy = 720, a = -1.2 * u;
  const g = p.g; g.save(); g.translate(cx, cy); g.rotate(a);
  p.poly([[-150, -130], [150, -130], [150, 130], [-150, 130]], "#3f6fb5", 10);
  p.poly([[-140, 130], [140, 130], [140, 190], [-140, 190]], "#2f5a98", 9);
  p.ell(0, -10, 95, 95, "#f08a2c", 8); p.ell(0, -10, 70, 70, "#f5c9a0", 6); p.ell(0, -40, 72, 44, "#e2453c", 6);
  p.line([[60, 40], [150, -160]], "#f08a2c", 26); p.ell(150, -170, 22, 22, "#f5c9a0", 5);
  g.restore();
  const hx = cx + 220 * Math.cos(a - 1.2), hy = cy + 220 * Math.sin(a - 1.2);
  p.line([[hx - 230, hy], [hx + 230, hy]], "rgba(214,50,58,0.35)", 12, false);
  const s = Math.sin(t * TAU * 0.7);
  p.ell(hx + 200 * s, hy, 34, 34, RED, 7);
  p.line([[hx, hy], [hx + 200 * s, hy]], "#ffffff", 5, false);
  if (u > 0.4) { const pts: P2[] = []; for (let i = 0; i <= 16; i++) { const b = -0.4 - i * 0.12; pts.push([cx + 300 * Math.cos(b), cy + 300 * Math.sin(b)]); } p.line(pts, ORANGE, 18); }
};
/** line 16: the Pantheon sits on a chair; then the chair becomes Paris on the turning Earth */
export const fxParisCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf1f8");
  if (u < 0.5) {
    p.poly([[300, 1060], [600, 1060], [600, 1110], [300, 1110]], "#3f6fb5", 9);
    p.line([[450, 1110], [450, 1240]], "#2b2d36", 18); p.line([[340, 1260], [560, 1260]], "#2b2d36", 16);
    p.poly([[320, 1060], [580, 1060], [580, 900], [320, 900]], "#f3ead8", 8);
    for (let k = 0; k < 5; k++) p.poly([[335 + k * 52, 900], [355 + k * 52, 900], [355 + k * 52, 1060], [335 + k * 52, 1060]], "#e6dbc4", 4);
    p.poly([[310, 900], [590, 900], [450, 840]], "#f3ead8", 7);
    p.ell(450, 800, 80, 70, "#9aa6b8", 7);
    turntable(p, 450, 1260, 0, 0);
  } else {
    const k = clamp01((u - 0.5) * 3);
    earthIcon(p, 450, 720, 2.6 * k + 0.01, t * 0.5);
    if (k > 0.6) { p.ell(470, 560, 22, 22, RED, 7); const pts: P2[] = []; for (let i = 0; i <= 18; i++) { const a = -2.8 + i * 0.16; pts.push([450 + 340 * Math.cos(a), 720 + 340 * Math.sin(a) * 0.35 - 200]); } p.line(pts, ORANGE, 16); }
  }
};
/** line 17: the sand ring from above, its line sweeping all the way round while the sun and moon cross the sky */
export const fxHoursCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  const cx = 450, cy = 820, r = 300, a = -u * TAU;
  p.ell(cx, cy, r + 20, r + 20, "#7a5236", 9); p.ell(cx, cy, r, r, "#e8cf98", 0);
  const n = Math.floor(u * 40);
  for (let k = 0; k <= n; k++) { const b = -(k / 40) * TAU; p.line([[cx - (r - 20) * Math.cos(b), cy - (r - 20) * Math.sin(b)], [cx + (r - 20) * Math.cos(b), cy + (r - 20) * Math.sin(b)]], "rgba(138,106,62,0.6)", 5, false); }
  p.line([[cx - r * Math.cos(a), cy - r * Math.sin(a)], [cx + r * Math.cos(a), cy + r * Math.sin(a)]], "#8a6a3e", 10, false);
  const sky = u * 1.35 * TAU;
  for (const [ph, col] of [[0, "#ffd24a"], [Math.PI, "#e8ecf4"]] as const) { const b = sky + ph; if (Math.sin(b) > -0.1) p.ell(450 - 330 * Math.cos(b), 400 - 220 * Math.sin(b), 54, 54, col, 7); }
  void t;
};
void hsh; void boatIcon; void planeIcon; void waves;
