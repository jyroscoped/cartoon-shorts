// Effect drawings for "A Liner That Really Sucked" (flat ink cards, no words or numerals): thought bubbles, a red cross,
// wind streaks, a fat arrow, an invisible-rope dash line, swirl arrows, a gavel, a money bag, a tiny gap gauge, and the
// explainer cards (water squeezing through a narrow gap speeds up; a thumb on a garden hose; fast water pushes less;
// two ships from above with the water racing between and the sea shoving the small one in; a small ship and a big
// ship pulling; a calendar losing pages).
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

// ---------------- olympic world fx ----------------
/** a dashed "invisible rope" (600 x 200) drawn from left to right as u grows, with a hook at the end; t wiggles it */
export const fxRope = (p: Pen, u: number, t: number) => {
  const n = 18, pts: P2[] = [];
  for (let i = 0; i <= n * clamp01(u); i++) { const x = 40 + (520 * i) / n; pts.push([x, 100 + 26 * Math.sin(i * 0.7 + t * 6) * Math.sin((Math.PI * i) / n)]); }
  for (let i = 0; i + 1 < pts.length; i += 2) p.line([pts[i], pts[i + 1]], "#fff3b0", 14);
  if (u > 0.95) { const [x, y] = pts[pts.length - 1]; p.line([[x, y], [x + 26, y], [x + 30, y + 30], [x + 10, y + 40]], "#fff3b0", 12); }
};
/** swirl arrows (400 x 400) pulling inward, t turns them */
export const fxSwirl = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  for (let k = 0; k < 3; k++) {
    const pts: P2[] = [], b = t * 4 + (k * TAU) / 3;
    for (let i = 0; i <= 20; i++) { const a = b + i * 0.22, r = 170 - i * 6.5; pts.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); }
    p.line(pts, "#bfe3f5", 14);
    const e = pts[pts.length - 1], d = pts[pts.length - 2];
    arrow(p, d[0], d[1], e[0] + (e[0] - d[0]) * 2.4, e[1] + (e[1] - d[1]) * 2.4, 14, "#bfe3f5", 5);
  }
});
/** a judge's gavel (300 x 300), raised (a = 1) or struck (a = 0) */
export const fxGavel = (p: Pen, a: number) => {
  const g = p.g; g.save(); g.translate(170, 230); g.rotate(-0.9 * a);
  p.poly([[-12, 0], [12, 0], [12, -150], [-12, -150]], "#8a5a3a", 6);
  p.poly([[-60, -150], [60, -150], [60, -210], [-60, -210]], "#6a3a22", 7);
  g.restore();
  p.poly([[60, 250], [260, 250], [250, 280], [70, 280]], "#6a3a22", 6);
};
/** a money bag with coins (300 x 300), popping in */
export const fxMoney = (p: Pen, pop: number) => popIn(p, pop, 150, 200, () => {
  p.poly([[90, 120], [210, 120], [250, 230], [230, 270], [70, 270], [50, 230]], "#c9a46a", 8);
  p.poly([[110, 90], [190, 90], [170, 125], [130, 125]], "#b8904a", 7);
  p.ell(150, 205, 34, 34, BRASS, 6); p.ell(150, 205, 20, 20, null, 3);
  for (const [x, y] of [[60, 280], [100, 286], [220, 282]] as const) p.ell(x, y, 22, 10, BRASS, 5);
});
/** a tiny gap gauge (400 x 200): two hull edges and a double arrow between them, popping in */
export const fxGap = (p: Pen, pop: number) => popIn(p, pop, 200, 100, () => {
  p.poly([[30, 20], [150, 20], [150, 180], [30, 180]], "#262a34", 7);
  p.poly([[250, 20], [370, 20], [370, 180], [250, 180]], "#262a34", 7);
  arrow(p, 200, 100, 155, 100, 16, "#fff3b0", 4); arrow(p, 200, 100, 245, 100, 16, "#fff3b0", 4);
});

// ---------------- the explainer cards (900 x 1400) ----------------
const WATER = "#4f93bf", FOAM = "#d8eef8";
/** water streaks flowing left to right between y0 and y1; speed k, phase t */
const streaks = (p: Pen, x0: number, x1: number, ys: number[], t: number, k: number, len = 60, col = FOAM) => {
  ys.forEach((y, i) => {
    for (let j = 0; j < 8; j++) {
      const x = x0 + (((j / 8 + t * 0.35 * k + i * 0.13) % 1) * (x1 - x0));
      p.line([[x, y], [Math.min(x1, x + len * k), y]], col, 10, false);
    }
  });
};
/** line 12: a channel that narrows: the water speeds up through the narrow part */
export const fxGapCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const top = (x: number) => 380 + 210 * Math.exp(-(((x - 450) / 150) ** 2)) * clamp01(u * 1.6);
  const bot = (x: number) => 1020 - 210 * Math.exp(-(((x - 450) / 150) ** 2)) * clamp01(u * 1.6);
  const tp: P2[] = [], bp: P2[] = [];
  for (let x = 60; x <= 840; x += 20) { tp.push([x, top(x)]); bp.push([x, bot(x)]); }
  p.poly([...tp, [840, 380], [840, 260], [60, 260], [60, 380]], "#9aa6b4", 8);
  p.poly([...bp, [840, 1020], [840, 1140], [60, 1140], [60, 1020]], "#9aa6b4", 8);
  p.poly([...tp, ...bp.slice().reverse()], WATER, 0);
  for (let i = 0; i < 6; i++) {
    const v = (i + 0.5) / 6;
    for (let j = 0; j < 10; j++) {
      const s = ((j / 10 + t * 0.25) % 1), x = 60 + s * 780, h = bot(x) - top(x), w = 1 + 1.6 * (1 - h / 640) * clamp01(u * 1.6);
      const y = top(x) + v * h;
      p.line([[x, y], [Math.min(840, x + 40 * w), y]], FOAM, 9, false);
    }
  }
  if (u > 0.55) arrow(p, 330, 700, 330 + 260 * clamp01((u - 0.55) * 3), 700, 50, ORANGE, 7);
};
/** line 13: a garden hose: the water flops out, then a thumb over the end and it shoots far */
export const fxHoseCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6f2e0");
  p.poly([[60, 1080], [840, 1080], [844, 1340], [56, 1344]], "#7ab85a", 0);
  const pts: P2[] = [[60, 980], [180, 1000], [250, 900], [200, 760], [290, 700]];
  p.line(pts, "#3a8a4a", 40);
  p.poly([[280, 680], [350, 680], [350, 720], [280, 720]], BRASS, 7);
  const thumb = u > 0.35;
  if (!thumb) {
    // a lazy arc that falls close by
    const arc: P2[] = []; for (let i = 0; i <= 14; i++) { const s = i / 14; arc.push([350 + 160 * s, 700 + 380 * s * s]); }
    for (let k = 0; k < 3; k++) p.line(arc.map(([x, y], i) => [x + k * 6, y + Math.sin(t * 20 + i + k) * 4] as P2), "#7ec8f0", 14, false);
  } else {
    const r = clamp01((u - 0.35) * 4);
    const arc: P2[] = []; for (let i = 0; i <= 20; i++) { const s = i / 20; arc.push([350 + 480 * s * r, 700 - 60 * s * r + 260 * (s * r) ** 2]); }
    p.line(arc, "#7ec8f0", 12, false);
    for (let k = 0; k < 4; k++) { const s = ((t * 2 + k / 4) % 1) * r; p.line([[350 + 480 * s, 700 - 60 * s + 260 * s * s], [380 + 480 * s, 700 - 60 * s + 260 * s * s]], "#ffffff", 6, false); }
    p.ell(338, 676, 34, 26, "#f5c9a0", 7);
    p.poly([[300, 680], [372, 680], [372, 640], [300, 640]], "#f5c9a0", 7);
  }
};
/** line 14: a block with slow water on one side and fast water on the other: the slow side pushes harder */
export const fxLessCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[60, 300], [380, 300], [380, 1100], [60, 1100]], WATER, 0);
  p.poly([[520, 300], [840, 300], [840, 1100], [520, 1100]], WATER, 0);
  const dx = 40 * clamp01((u - 0.5) * 3);
  streaks(p, 70, 370, [380, 560, 740, 920], t, 0.4, 40);
  streaks(p, 530, 830, [360, 470, 580, 690, 800, 910, 1020], t, 2.4, 70);
  p.poly([[390 + dx, 280], [510 + dx, 280], [510 + dx, 1120], [390 + dx, 1120]], "#8e97a2", 9);
  for (const y of [480, 700, 920]) arrow(p, 240, y, 380 + dx, y, 46 * clamp01(u * 2), RED, 6);
  for (const y of [480, 700, 920]) arrow(p, 700, y, 520 + dx, y, 14 * clamp01(u * 2), RED, 4);
};
/** a ship from above: a long rounded shape, pointing right */
const shipTop = (p: Pen, x: number, y: number, L: number, B: number, col: string, rot = 0) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rot);
  p.poly([[-L / 2, -B / 2], [L / 2 - B, -B / 2], [L / 2, 0], [L / 2 - B, B / 2], [-L / 2, B / 2]], col, 8);
  g.restore();
};
/** line 15: two ships from above, the water racing between them, the sea shoving the small one in */
export const fxShipsCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], WATER, 0);
  const gy = 620 - 120 * clamp01((u - 0.55) * 2.2);
  shipTop(p, 450, 420, 700, 150, "#262a34");
  const g0 = 505, g1 = gy + 85;
  streaks(p, 70, 830, [0.25, 0.5, 0.75].map((k) => g0 + (g1 - g0) * k), t, 2.6, 80);
  streaks(p, 70, 830, [1120, 1240], t, 0.4, 40);
  shipTop(p, 520, gy + 140, 380, 90, "#8e97a2", -0.25 * clamp01((u - 0.55) * 2.2));
  if (u > 0.5) for (const x of [380, 560, 720]) arrow(p, x, 1260, x, gy + 220, 54 * clamp01((u - 0.5) * 4), RED, 7);
};
/** line 16: a small ship with a small pull, then a big ship with a big one */
export const fxBiggerCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], WATER, 0);
  streaks(p, 70, 830, [300, 900], t, 0.8, 40);
  shipTop(p, 450, 420, 360, 80, "#262a34");
  if (u > 0.05) arrow(p, 450, 560, 450, 480, 30 * clamp01(u * 4), ORANGE, 5);
  if (u > 0.45) {
    shipTop(p, 450, 1060, 760, 200, "#262a34");
    arrow(p, 450, 760, 450, 940, 90 * clamp01((u - 0.45) * 4), ORANGE, 8);
  }
};
/** line 18: a wall calendar losing pages (no numerals: blank grids) */
export const fxCalCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  const n = Math.floor(clamp01(u) * 3.99);
  const page = (x: number, y: number, rot: number, a = 1) => {
    const g = p.g; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot);
    p.poly([[-260, -320], [260, -320], [260, 320], [-260, 320]], "#ffffff", 9);
    p.poly([[-260, -320], [260, -320], [260, -200], [-260, -200]], RED, 9);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) p.poly([[-220 + i * 90, -170 + j * 115], [-150 + i * 90, -170 + j * 115], [-150 + i * 90, -90 + j * 115], [-220 + i * 90, -90 + j * 115]], "#f0ece0", 3);
    g.restore();
  };
  page(450, 720, 0);
  p.ell(330, 380, 16, 16, INK, 0); p.ell(570, 380, 16, 16, INK, 0);
  for (let k = 0; k < n; k++) { const s = (t * 1.5 + k * 0.3) % 1; page(450 + 300 * s + k * 40, 720 + 500 * s * s, 0.6 * s + k * 0.2, 1 - s); }
  void hsh;
};
