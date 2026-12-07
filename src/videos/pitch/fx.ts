// Effect drawings for "Slower Than Watching Paint Dry" (flat ink cards, no words or numerals): thought bubbles (a sun
// and moon passing, a fish, a teacup), a cobweb, a snip, a teacup in the hand, the camera's red light, sweat and
// "zzz" zigzags, the prize (a little gold trophy), and the explainer cards (a block of pitch that shatters under a
// hammer; thick honey dripping, then a glacier creeping down a valley; a drop stretching while suns and moons race by).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BRASS = "#e8b04a", PITCH = "#2a2220", BLUE = "#3f6fb5";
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
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
const sun = (p: Pen, x: number, y: number, r: number) => {
  for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8; p.line([[x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]], "#f2b630", r * 0.18); }
  p.ell(x, y, r, r, "#ffd34a", 7);
};
const moon = (p: Pen, x: number, y: number, r: number, bg: string) => { p.ell(x, y, r, r, "#f4ecc8", 7); p.ell(x + r * 0.45, y - r * 0.25, r * 0.85, r * 0.85, bg, 0); };
const cup = (p: Pen, x: number, y: number, k: number) => {
  p.poly([[x - 40 * k, y - 30 * k], [x + 40 * k, y - 30 * k], [x + 30 * k, y + 40 * k], [x - 30 * k, y + 40 * k]], "#f4f1ea", 7 * k);
  p.arc(x + 44 * k, y, 18 * k, 20 * k, -90, 90, 8 * k, INK);
  p.ell(x, y - 30 * k, 40 * k, 9 * k, "#8a5a3a", 5 * k);
};
const fish = (p: Pen, x: number, y: number, k: number) => {
  p.ell(x, y, 70 * k, 34 * k, "#7ab0d8", 7 * k);
  p.poly([[x + 60 * k, y], [x + 110 * k, y - 34 * k], [x + 110 * k, y + 34 * k]], "#7ab0d8", 7 * k);
  p.ell(x - 38 * k, y - 8 * k, 7 * k, 7 * k, INK, 0);
};

// ---------------- small world fx ----------------
/** a thought bubble (500 x 420) popping in, with an icon: "days" (a sun and a moon chasing round), "fish", "cup" */
export const fxBubble = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 250, 380, () => {
  p.ell(110, 380, 18, 16, "#ffffff", 6); p.ell(150, 340, 26, 22, "#ffffff", 6);
  p.ell(260, 180, 220, 150, "#ffffff", 9);
  if (kind === "days") { const a = t * TAU * 0.9; sun(p, 260 + 120 * Math.cos(a), 185 + 60 * Math.sin(a), 34); moon(p, 260 - 120 * Math.cos(a), 185 - 60 * Math.sin(a), 30, "#ffffff"); }
  else if (kind === "fish") fish(p, 250, 180, 1.2);
  else cup(p, 260, 185, 1.4);
});
/** a cobweb across a corner (500 x 500), u 0..1 spins it out */
export const fxWeb = (p: Pen, u: number) => {
  if (u < 0.02) return;
  const cx = 60, cy = 60, n = 7, col = "rgba(255,255,255,0.9)";
  for (let k = 0; k < n; k++) { const a = (k / (n - 1)) * (Math.PI / 2); p.line([[cx, cy], [cx + Math.cos(a) * 440 * u, cy + Math.sin(a) * 440 * u]], col, 4); }
  for (let r = 70; r < 440 * u; r += 60) { const pts: P2[] = []; for (let k = 0; k <= 16; k++) { const a = (k / 16) * (Math.PI / 2), rr = r * (0.92 + 0.08 * Math.cos(k * 1.7)); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.line(pts, col, 3); }
  if (u > 0.8) { p.ell(cx + 160, cy + 170, 16, 18, INK, 0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.line([[cx + 160 + s * 10, cy + 160 + i * 9], [cx + 160 + s * 32, cy + 150 + i * 14]], INK, 4); }
};
/** a pair of scissors snipping (400 x 300), u 0 open .. 1 shut */
export const fxSnip = (p: Pen, u: number) => {
  const a = 0.45 * (1 - clamp01(u));
  for (const s of [-1, 1]) {
    const g = p.g; g.save(); g.translate(200, 150); g.rotate(s * a);
    p.poly([[0, -10], [180, -4], [180, 4], [0, 10]], "#c9ced6", 6);
    p.ell(-70, s * 30, 40, 26, RED, 8); p.ell(-70, s * 30, 22, 13, null, 5);
    g.restore();
  }
};
/** a steaming teacup held out (300 x 300), t animates the steam */
export const fxCup = (p: Pen, t: number) => {
  cup(p, 150, 190, 1.4);
  for (let k = 0; k < 2; k++) { const pts: P2[] = []; for (let i = 0; i <= 10; i++) pts.push([130 + k * 40 + 10 * Math.sin(i * 0.9 + t * 6 + k), 130 - i * 9]); p.line(pts, "rgba(255,255,255,0.85)", 6); }
};
/** the red recording light (200 x 200), on or off */
export const fxRec = (p: Pen, on: boolean) => { p.ell(100, 100, 60, 60, on ? "rgba(255,80,80,0.35)" : "rgba(0,0,0,0)", 0); p.ell(100, 100, 30, 30, on ? "#ff3a3a" : "#4a2a2a", 6); };
/** sweat drops / a nervous bead (200 x 200) */
export const fxSweat = (p: Pen) => { p.poly([[100, 30], [130, 110], [100, 140], [70, 110]], "#bfe3f5", 6); };
/** the prize: a little gold trophy cup on a stand with a ribbon (400 x 500), popping in */
export const fxPrize = (p: Pen, pop: number) => popIn(p, pop, 200, 400, () => {
  p.poly([[120, 80], [280, 80], [260, 230], [200, 270], [140, 230]], BRASS, 9);
  for (const s of [-1, 1]) p.arc(200 + s * 95, 150, 40, 50, s < 0 ? 90 : -90, s < 0 ? 270 : 90, 12, INK);
  p.poly([[185, 270], [215, 270], [222, 360], [178, 360]], BRASS, 7);
  p.poly([[130, 360], [270, 360], [280, 420], [120, 420]], "#6a4a34", 8);
  p.poly([[160, 120], [180, 120], [175, 200], [158, 200]], "rgba(255,255,255,0.6)", 0);
  sparkle(p, 300, 70, 26); sparkle(p, 90, 120, 18);
});
/** cricket chirps for "nothing happens": two little curved tick-marks (300 x 200) */
export const fxChirp = (p: Pen, ph: number) => { for (let k = 0; k < 2; k++) p.arc(100 + 100 * k, 100, 30 + 10 * ph, 40 + 10 * ph, -60, 60, 7, "#f4ecc8"); };
/** a "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});

// ---------------- the explainer cards (900 x 1400) ----------------
/** lines 15-16: a block of pitch on a table looks solid; a hammer comes down and it shatters like glass. u: 0..1 the swing */
export const fxSolidCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[100, 960], [800, 960], [800, 1000], [100, 1000]], "#a8744a", 8);
  const hit = u >= 0.55;
  if (!hit) {
    p.poly([[290, 760], [610, 760], [640, 960], [260, 960]], PITCH, 10);
    p.poly([[320, 790], [420, 790], [400, 830], [320, 830]], "rgba(255,255,255,0.18)", 0);
  } else {
    const k = clamp01((u - 0.55) / 0.45);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (0.1 + 0.8 * hsh(i, 3)), d = 40 + 340 * k * (0.5 + hsh(i, 5)), x = 450 + Math.cos(a) * d, y = 880 + Math.sin(a) * d * 0.8 + 260 * k * k;
      const r = 40 + 50 * hsh(i, 7);
      p.poly([[x - r, y], [x - r * 0.2, y - r * 0.9], [x + r, y - r * 0.3], [x + r * 0.4, y + r * 0.6]], PITCH, 7);
    }
    sparkle(p, 450, 760, 90 * (1 - k) + 10, "#fff3b0");
  }
  // the hammer swinging down about its handle end (top right)
  const ang = -1.2 + 1.25 * clamp01(u / 0.55), g = p.g;
  g.save(); g.translate(760, 300); g.rotate(ang);
  p.poly([[-20, 0], [20, 0], [20, 440], [-20, 440]], "#c49a70", 7);
  p.poly([[-110, 430], [90, 430], [90, 520], [-110, 520]], "#7d8a96", 9);
  g.restore();
  void t;
};
/** line 17: thick honey drips slowly off a spoon (top), then a glacier creeps down a valley (bottom), u 0..1 */
export const fxLiquidCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  // top: a spoon and a long slow drip of dark syrup
  p.poly([[160, 220], [520, 250], [520, 270], [160, 250]], "#c9ced6", 7);
  p.ell(600, 270, 110, 50, "#c9ced6", 8);
  const dl = 60 + 220 * clamp01(u * 1.6);
  p.poly([[590, 300], [615, 300], [612, 300 + dl], [594, 300 + dl]], PITCH, 6);
  p.ell(603, 312 + dl, 26, 34, PITCH, 6);
  // bottom: a valley between two mountains, the glacier tongue creeping down it
  const k = clamp01((u - 0.45) / 0.55);
  if (k > 0) {
    p.poly([[70, 1300], [300, 720], [460, 1050], [620, 680], [830, 1300]], "#8a98a8", 9);
    for (const [x, y] of [[300, 720], [620, 680]] as const) p.poly([[x - 60, y + 110], [x, y], [x + 60, y + 110]], "#ffffff", 0);
    const tip = 900 + 280 * k;
    p.poly([[400, 940], [520, 940], [560 - 20 * k, tip], [470, tip + 40], [380 + 20 * k, tip]], "#dff2fb", 8);
    for (let i = 0; i < 3; i++) p.line([[430 + 30 * i, 980], [440 + 30 * i, tip - 30]], "#9fd0e8", 5);
    arrow(p, 700, 920, 700, 1020 + 30 * Math.sin(t * 2), 18, BLUE, 5);
  }
};
/** line 18: a drop stretching from a funnel while suns and moons race across the sky, u 0..1 */
export const fxDecadeCard = (p: Pen, u: number, t: number) => {
  card(p, "#1f2a4a");
  const a = t * TAU * 1.2;
  sun(p, 450 + 330 * Math.cos(a), 330 + 150 * Math.sin(a), 46);
  moon(p, 450 - 330 * Math.cos(a), 330 - 150 * Math.sin(a), 40, "#1f2a4a");
  p.poly([[300, 560], [600, 560], [475, 760], [425, 760]], "#cfe9f2", 8);
  p.poly([[330, 590], [570, 590], [470, 750], [430, 750]], PITCH, 0);
  p.poly([[436, 760], [464, 760], [464, 820], [436, 820]], "#cfe9f2", 6);
  const L = 40 + 380 * clamp01(u);
  p.poly([[440, 820], [460, 820], [456, 820 + L], [444, 820 + L]], PITCH, 5);
  p.ell(450, 850 + L, 38 + 10 * clamp01(u), 50 + 14 * clamp01(u), PITCH, 7);
  arrow(p, 680, 760, 680, 1000, 26, "#f2b630", 6);
};
export const person = (p: Pen, x: number, y: number, col: string, face = 1, arm = 0) => {
  p.poly([[x - 40, y + 30], [x + 40, y + 30], [x + 36, y + 170], [x - 36, y + 170]], col, 8);
  p.ell(x, y, 50, 50, "#ffe2c2", 8);
  p.ell(x + 16 * face, y - 6, 6, 6, INK, 0);
  p.line([[x - 18, y + 170], [x - 22, y + 250]], INK, 10); p.line([[x + 18, y + 170], [x + 22, y + 250]], INK, 10);
  p.line([[x + 30 * face, y + 60], [x + face * (60 + 20 * arm), y + 40 - 50 * arm]], INK, 10);
};
void RED;
