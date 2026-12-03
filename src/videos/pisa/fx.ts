// Effect drawings for the Pisa short (flat ink cards): crossed swords for the hook, falling tools, the Pisan banner,
// a calendar of years, a banana, a tape for "40 cm", a snail, "+4000 YEARS", and the five diagrams (soft ground and a
// shallow foundation; the ground squeezes and firms up; weight over the base; leans -> sinks -> leans; two hundred
// years earlier).
import { Pen, INK, SKIN, fxBurst, fxPuff } from "./toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const MARBLE = "#f3efe6", CLAY = "#a07850", SAND = "#e2c48a", RED = "#d6323a", GREEN = "#4f9a52";

const card = (p: Pen) => {
  p.poly([[30, 30], [870, 24], [876, 870], [24, 876]], "#f6eedb", 12);
  p.poly([[60, 60], [840, 56], [844, 840], [56, 844]], null, 3);
};
const text = (p: Pen, s: string, x: number, y: number, size: number, col = INK) => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const arrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, col: string, w = 14) => {
  const a = Math.atan2(y1 - y0, x1 - x0), h = w * 2.4;
  p.line([[x0, y0], [x1 - Math.cos(a) * h * 0.6, y1 - Math.sin(a) * h * 0.6]], col, w);
  p.poly([[x1, y1], [x1 - h * Math.cos(a - 0.5), y1 - h * Math.sin(a - 0.5)], [x1 - h * Math.cos(a + 0.5), y1 - h * Math.sin(a + 0.5)]], col, 5);
};
/** a side-on cartoon tower (rows of arches) standing at (bx, by) bottom-centre, h tall, leaning ang degrees (to the right),
 *  curved = upper floors bend back */
export const towerIcon = (p: Pen, bx: number, by: number, h: number, ang: number, floors = 8, curve = 0, col = MARBLE) => {
  const g = p.g, fh = h / 8.6;
  g.save(); g.translate(bx, by);
  let x = 0, y = 0;
  for (let k = 0; k < floors; k++) {
    const a = rad(ang - (k >= 3 ? curve * (k - 2) * 1.6 : 0)), hh = k === 0 ? fh * 1.6 : fh, w = k === 7 ? fh * 1.3 : fh * 2;
    g.save(); g.translate(x, y); g.rotate(a);
    p.poly([[-w / 2, 0], [w / 2, 0], [w / 2, -hh], [-w / 2, -hh]], col, 6);
    for (let i = 0; i < 4; i++) { const cx = -w / 2 + (i + 0.5) * (w / 4); p.poly([[cx - w / 14, -4], [cx + w / 14, -4], [cx + w / 14, -hh * 0.55], [cx - w / 14, -hh * 0.55]], "#cfc6b6", 0); }
    p.stroke([[-w / 2 - 6, -hh], [w / 2 + 6, -hh]], 7);
    g.restore();
    x += Math.sin(a) * hh; y -= Math.cos(a) * hh;
  }
  g.restore();
};

/** two crossed swords popping (400 x 400), pop 0..1 */
export const fxSwords = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(200, 200); g.scale(pop, pop);
  p.ell(0, 0, 175, 175, "rgba(255,248,225,0.85)", 8);
  for (const s of [-1, 1]) {
    g.save(); g.rotate(s * 0.75);
    p.poly([[-14, -140], [14, -140], [14, 80], [-14, 80]], "#d9dde4", 10); p.poly([[0, -170], [14, -140], [-14, -140]], "#d9dde4", 10);
    p.poly([[-50, 80], [50, 80], [50, 100], [-50, 100]], "#c9a24a", 10); p.poly([[-13, 100], [13, 100], [13, 150], [-13, 150]], "#7a4f33", 10);
    g.restore();
  }
  g.restore();
};
/** a mason's hammer or chisel (300 x 300), kind 0/1 */
export const fxTool = (p: Pen, kind: number) => {
  if (kind === 0) { p.poly([[140, 60], [165, 60], [165, 260], [140, 260]], "#9a6a3e", 6); p.poly([[90, 40], [215, 40], [215, 95], [90, 95]], "#8a8f98", 7); }
  else { p.poly([[135, 40], [165, 40], [165, 200], [135, 200]], "#9a6a3e", 6); p.poly([[138, 200], [162, 200], [158, 270], [150, 285], [142, 270]], "#8a8f98", 6); }
};
/** the Pisan banner on a pole (300 x 500): red field, white cross; t = flutter */
export const fxFlag = (p: Pen, t: number) => {
  p.poly([[40, 30], [56, 30], [56, 490], [40, 490]], "#7a4f33", 5);
  const pts: P2[] = [];
  for (let i = 0; i <= 8; i++) pts.push([56 + i * 28, 50 + 12 * Math.sin(t * 6 + i * 0.8)]);
  for (let i = 8; i >= 0; i--) pts.push([56 + i * 28, 230 + 12 * Math.sin(t * 6 + i * 0.8)]);
  p.poly(pts, RED, 7);
  const w = (i: number) => 12 * Math.sin(t * 6 + i * 0.8);
  p.line([[100, 140 + w(1.6)], [260, 140 + w(7.3)]], "#f4f1ea", 22, false);
  p.line([[170, 60 + w(4)], [170, 220 + w(4)]], "#f4f1ea", 22, false);
};
/** a tear-off calendar (500 x 500): years passing; n = years shown, pop 0..1 */
export const fxCalendar = (p: Pen, n: number, pop: number, label = "YEARS") => {
  const g = p.g; g.save(); g.translate(250, 250); g.scale(pop, pop); g.translate(-250, -250);
  p.poly([[70, 90], [430, 90], [430, 440], [70, 440]], "#f6eedb", 10);
  p.poly([[70, 90], [430, 90], [430, 170], [70, 170]], RED, 10);
  for (const x of [140, 360]) p.ell(x, 90, 16, 28, "#8a8f98", 6);
  text(p, String(n), 250, 290, n >= 1000 ? 110 : 150);
  text(p, label, 250, 395, 52);
  g.restore();
};
/** a banana (400 x 300), pop 0..1 */
export const fxBanana = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(200, 150); g.scale(pop, pop); g.rotate(-0.2);
  const pts: P2[] = [];
  for (let i = 0; i <= 12; i++) { const a = rad(200 + i * 11.6); pts.push([150 * Math.cos(a), 30 + 150 * Math.sin(a) * 0.55]); }
  for (let i = 12; i >= 0; i--) { const a = rad(200 + i * 11.6); pts.push([120 * Math.cos(a), 30 + 120 * Math.sin(a) * 0.4 - 10]); }
  p.poly(pts, "#f2cf3a", 8);
  p.poly([[-150, -20], [-170, -36], [-158, -46], [-140, -28]], "#6a4a2a", 5);
  g.restore();
};
/** a tall see-through banana to lay over the tower (400 x 1000): bottom centre, leaning right, the top bending back */
export const fxBananaTall = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(200, 960); g.scale(pop, pop); g.translate(-200, -960);
  const cx = (s: number) => 150 + 210 * s - 150 * s * s, cy = (s: number) => 960 - 900 * s, wd = (s: number) => 16 + 70 * Math.sin(Math.PI * s);
  const L: P2[] = [], R: P2[] = [];
  for (let i = 0; i <= 24; i++) { const s = i / 24; L.push([cx(s) - wd(s), cy(s)]); R.push([cx(s) + wd(s), cy(s)]); }
  const mid: P2[] = []; for (let i = 0; i <= 24; i++) { const s = i / 24; mid.push([cx(s) + 60 * Math.sin(Math.PI * s), cy(s)]); }
  p.line(mid, "#f2cf3a", 34);
  p.poly([[cx(1) - 12, 66], [cx(1) + 12, 66], [cx(1) + 9, 24], [cx(1) - 9, 24]], "#6a4a2a", 7);
  p.ell(cx(0) + 2, 952, 12, 12, "#6a4a2a", 6);
  g.restore();
};
/** a plumb line (100 x 1000): a dashed red string straight down with a bob */
export const fxPlumb = (p: Pen, u: number) => {
  const yEnd = 40 + 880 * u;
  for (let y = 40; y < yEnd - 20; y += 50) p.stroke([[50, y], [50, Math.min(yEnd - 20, y + 30)]], 10, RED);
  p.stroke([[20, 40], [80, 40]], 12, RED);
  if (u > 0.98) p.poly([[50, 990], [80, 930], [50, 905], [20, 930]], RED, 7);
};
/** the 1990 lean as a dashed ghost outline (500 x 1000), leaning further right than the tower now, with a "1990" tag
 *  and an arrow from the old top back to the new one; k 0..1 = fade-in */
export const fxGhost = (p: Pen, k: number, ang: number) => {
  const g = p.g; g.save(); g.globalAlpha = k; g.translate(250, 980);
  const a = rad(ang), up: P2 = [Math.sin(a), -Math.cos(a)], H = 900, hw = 105;
  const c = (s: number, o: number): P2 => [up[0] * H * s + Math.cos(a) * o, up[1] * H * s + Math.sin(a) * o];
  for (const o of [-hw, hw]) for (let s = 0; s < 1; s += 0.06) p.stroke([c(s, o), c(Math.min(1, s + 0.035), o)], 9, RED);
  for (let o = -hw; o < hw; o += 40) p.stroke([c(1, o), c(1, Math.min(hw, o + 22))], 9, RED);
  const top = c(1, 0); text(p, "1990", top[0] - 40, top[1] - 40, 64, RED);
  g.restore();
};
/** a tape between two ticks showing "40 cm" (700 x 260), pop */
export const fxTape40 = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(350, 130); g.scale(pop, pop); g.translate(-350, -130);
  p.poly([[60, 150], [640, 150], [640, 200], [60, 200]], "#f2c230", 6);
  for (let x = 80; x < 640; x += 40) p.stroke([[x, 150], [x, x % 160 === 0 ? 180 : 168]], 4);
  arrow(p, 560, 100, 140, 100, RED, 12);
  p.poly([[230, 10], [470, 10], [470, 80], [230, 80]], "#ffffff", 6);
  text(p, "40 cm", 350, 46, 54);
  g.restore();
};
/** a snail (400 x 260), t = time (the shell bobs, the eyes wave) */
export const fxSnail = (p: Pen, t: number) => {
  const b = 4 * Math.sin(t * 3);
  p.poly([[40, 230], [330, 230], [360, 200], [300, 196], [80, 205]], "#c9b48e", 6);
  p.line([[300, 200], [320, 120 + b]], "#c9b48e", 12); p.line([[330, 204], [355, 130 - b]], "#c9b48e", 12);
  p.dot(320, 118 + b, 12); p.dot(355, 128 - b, 12);
  p.ell(170, 150 + b, 105, 95, "#d98a4a", 8);
  p.arc(170, 150 + b, 60, 55, 0, 300, 8); p.arc(180, 150 + b, 26, 24, 0, 300, 7);
};
/** "+4000 YEARS" banner (800 x 300), pop */
export const fxFuture = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(400, 150); g.scale(pop, pop); g.translate(-400, -150);
  p.poly([[20, 50], [780, 34], [790, 262], [10, 272]], "#2a5aa8", 10);
  text(p, "+4000 YEARS", 400, 154, 92, "#f4f1ea");
  g.restore();
};
/** a dent in the mattress (flat, 400 x 400), u 0..1 */
export const fxDent = (p: Pen, u: number) => {
  const g = p.g, gr = g.createRadialGradient(200, 200, 10, 200, 200, 180);
  gr.addColorStop(0, `rgba(40,40,70,${0.55 * u})`); gr.addColorStop(1, "rgba(40,40,70,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 400, 400);
};

// ---------------- the five diagrams (900 x 900 cards) ----------------
/** 1: soft clay and sand under the tower, the foundation only 3 m deep. st 0 = ground, 1 = layers, 2 = 3 m tag */
export const fxSoilCard = (p: Pen, st: number, u: number) => {
  card(p);
  p.poly([[60, 470], [840, 470], [840, 840], [60, 840]], SAND, 0);
  p.poly([[60, 600], [840, 600], [840, 840], [60, 840]], CLAY, 0);
  for (let i = 0; i < 70; i++) p.dot(80 + ((i * 97) % 740), 490 + ((i * 53) % 100), 5, "#c9a86a");
  for (let i = 0; i < 40; i++) p.stroke([[90 + ((i * 131) % 700), 640 + ((i * 37) % 180)], [130 + ((i * 131) % 700), 640 + ((i * 37) % 180)]], 4, "#7a5a3a");
  p.stroke([[60, 470], [840, 470]], 8);
  if (st >= 1) { text(p, "SAND", 170, 535, 46, "#7a5a3a"); text(p, "CLAY", 170, 720, 46, "#f6eedb"); }
  // the foundation slab and the tower's base
  p.poly([[300, 470], [600, 470], [600, 540], [300, 540]], "#bdb5a8", 7);
  towerIcon(p, 450, 470, 380, 2.5 * u, 3);
  if (st >= 2) {
    const k = Math.min(1, u * 2);
    p.stroke([[640, 470], [640, 470 + 70 * k]], 8, RED); p.stroke([[620, 470], [660, 470]], 8, RED); if (k >= 1) p.stroke([[620, 540], [660, 540]], 8, RED);
    text(p, "3 m", 740, 505, 56, RED);
  }
};
/** 2: while they're gone, the ground squeezes down and firms up (u 0..1) */
export const fxSqueezeCard = (p: Pen, u: number) => {
  card(p);
  const top = 420 + 60 * u;
  p.poly([[60, top], [840, top], [840, 840], [60, 840]], CLAY, 0);
  const n = 9, sp = 70 - 18 * u;
  for (let r = 0; r < 5; r++) for (let i = 0; i < n; i++) p.ell(150 + i * 75, top + 60 + r * sp, 28, 18 - 6 * u, "#c9a072", 4);
  p.stroke([[60, top], [840, top]], 8);
  towerIcon(p, 450, top, 300, 2.5, 3);
  for (const x of [260, 640]) arrow(p, x, top - 200, x, top - 40, "#3f6fb5", 14);
  if (u > 0.7) text(p, "FIRM", 450, 760, 70, "#f6eedb");
};
/** 3: a tower stays up while its weight sits over its base; st 1 = leaned too far, tipping */
export const fxWeightCard = (p: Pen, st: number, u: number) => {
  card(p);
  p.poly([[60, 700], [840, 700], [840, 840], [60, 840]], SAND, 0); p.stroke([[60, 700], [840, 700]], 8);
  const ang = st ? 6 + 16 * u : 6;
  towerIcon(p, 430, 700, 520, ang, 8, 0);
  const cx = 430 + Math.sin(rad(ang)) * 260, cy = 700 - Math.cos(rad(ang)) * 260;
  p.ell(cx, cy, 26, 26, RED, 7);
  for (let y = cy + 34; y < 690; y += 30) p.stroke([[cx, y], [cx, y + 16]], 7, RED);
  const inside = cx < 430 + 95;
  p.stroke([[335, 712], [525, 712]], 12, inside ? GREEN : RED);
  text(p, inside ? "OK" : "TIP!", 700, 220, 90, inside ? GREEN : RED);
};
/** 4: the more it leans, the more it sinks, and the more it leans: a loop of arrows (u = spin) */
export const fxLoopCard = (p: Pen, u: number) => {
  card(p);
  const g = p.g;
  text(p, "LEANS", 450, 125, 72); text(p, "SINKS", 450, 790, 72);
  g.save(); g.translate(450, 455); g.rotate(u * Math.PI * 2 * 0.12);
  for (const s of [0, 1]) {
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const a = rad(-60 + s * 180 + i * 8.5); pts.push([250 * Math.cos(a), 165 * Math.sin(a)]); }
    p.line(pts, s ? "#3f6fb5" : RED, 18);
    const [x1, y1] = pts[pts.length - 1], [x0, y0] = pts[pts.length - 2];
    arrow(p, x0, y0, x1 + (x1 - x0) * 1.5, y1 + (y1 - y0) * 1.5, s ? "#3f6fb5" : RED, 18);
  }
  g.restore();
  towerIcon(p, 450, 555, 190, 6 + 3 * Math.sin(u * 6), 8);
};
/** 5: two hundred years earlier: the tower after the fix matches the old drawing (st 1 = the overlay lands) */
export const fxThenCard = (p: Pen, st: number, u: number) => {
  card(p);
  p.poly([[60, 720], [840, 720], [840, 840], [60, 840]], SAND, 0); p.stroke([[60, 720], [840, 720]], 8);
  towerIcon(p, 300, 720, 520, 5.2, 8, 1, "#e9d9b8");
  const k = st ? u : 0, x = 600 - 300 * k, lab = 1 - Math.min(1, k / 0.35);
  p.g.globalAlpha = lab; text(p, "1800s", 300, 790, 50, "#7a5a3a"); text(p, "2001", x, 790, 50, "#3f6fb5"); p.g.globalAlpha = 1;
  towerIcon(p, x, 720, 520, 5.2, 8, 1, st && u > 0.95 ? "rgba(243,239,230,0.65)" : MARBLE);
  if (k > 0.9) { p.g.globalAlpha = Math.min(1, (k - 0.9) / 0.1); text(p, "2001 = 1800s", 450, 790, 54, "#3f6fb5"); p.g.globalAlpha = 1; }
  if (st && u > 0.95) text(p, "SAME!", 450, 150, 80, GREEN);
};
export { fxBurst, fxPuff, INK, SKIN };
